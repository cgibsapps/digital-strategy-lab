import {
    resolvePasswordConfig,
    verifySessionCookie,
    jsonResp
} from './_parlayAuthHelper.js';

/**
 * Auth-protected multi-sport FanDuel + sharp benchmark odds & ESPN/NHL trends proxy.
 * - Reuses existing ODDS_API_KEY secret in Cloudflare Pages.
 * - Uses 5 core sports by default (5 credits/refresh: NFL, NBA, NHL, NCAAB, EPL).
 * - Optional ?extraSoccer=1 adds Serie A + La Liga (+2 credits).
 * - Automatically caches per Eastern morning date (6-hour Edge Cache + optional PARLAY_KV).
 * - Passing ?refresh=1 forces a fresh FanDuel odds grab on demand.
 */

const CORE_SPORTS = [
    { key: 'NFL',    oddsKey: 'americanfootball_nfl', espnSport: 'football',   espnLeague: 'nfl',                     isThreeWay: false },
    { key: 'NBA',    oddsKey: 'basketball_nba',       espnSport: 'basketball', espnLeague: 'nba',                     isThreeWay: false },
    { key: 'NHL',    oddsKey: 'icehockey_nhl',        espnSport: 'hockey',     espnLeague: 'nhl',                     isThreeWay: false },
    { key: 'NCAAB',  oddsKey: 'basketball_ncaab',     espnSport: 'basketball', espnLeague: 'mens-college-basketball', isThreeWay: false },
    { key: 'Soccer', oddsKey: 'soccer_epl',           espnSport: 'soccer',     espnLeague: 'eng.1',                   isThreeWay: true, subLeague: 'EPL' }
];

const EXTRA_SOCCER_SPORTS = [
    { key: 'Soccer', oddsKey: 'soccer_italy_serie_a', espnSport: 'soccer',     espnLeague: 'ita.1',                   isThreeWay: true, subLeague: 'Serie A' },
    { key: 'Soccer', oddsKey: 'soccer_spain_la_liga', espnSport: 'soccer',     espnLeague: 'esp.1',                   isThreeWay: true, subLeague: 'La Liga' }
];

const BOOKMAKERS_PARAM = 'fanduel,pinnacle,draftkings,betmgm,caesars';
const EDGE_CACHE_TTL_SEC = 18 * 60 * 60; // 18 hours (true once-per-day morning cache across Eastern day)
const REFRESH_LOCKOUT_MS = 15 * 60 * 1000; // 15-minute server-side guard against duplicate manual refreshes

function getEasternDateKey() {
    try {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/New_York',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date());
        const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
        return `${map.year}-${map.month}-${map.day}`;
    } catch {
        return new Date().toISOString().slice(0, 10);
    }
}

function normalizeTeamKey(name) {
    return String(name || '')
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\b(fc|afc|cf|sc|ac|university|state)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function findTeamStats(teamName, statsMap) {
    if (!teamName || !statsMap) return null;
    const rawLower = String(teamName).toLowerCase().trim();
    if (statsMap.has(rawLower)) return statsMap.get(rawLower);

    const norm = normalizeTeamKey(teamName);
    if (statsMap.has(norm)) return statsMap.get(norm);

    // Partial match on nickname or city token (e.g. "Wizards" inside "Washington Wizards")
    const tokens = norm.split(' ').filter(t => t.length >= 4);
    for (const [k, val] of statsMap.entries()) {
        if (k.includes(norm) || norm.includes(k)) return val;
        if (tokens.length && tokens.every(t => k.includes(t))) return val;
    }
    const lastToken = norm.split(' ').pop();
    if (lastToken && lastToken.length >= 5) {
        for (const [k, val] of statsMap.entries()) {
            if (k.endsWith(lastToken)) return val;
        }
    }
    return null;
}

function getEspnStat(stats, wantedList) {
    const wanted = wantedList.map(w => w.toLowerCase());
    for (const s of (stats || [])) {
        const n = String(s.name || '').toLowerCase();
        const t = String(s.type || '').toLowerCase();
        const a = String(s.abbreviation || '').toLowerCase();
        if (wanted.includes(n) || wanted.includes(t) || wanted.includes(a)) {
            if (s.displayValue !== undefined && s.displayValue !== '') {
                return { num: Number.isFinite(Number(s.value)) ? Number(s.value) : null, display: String(s.displayValue) };
            }
            if (s.summary) {
                return { num: null, display: String(s.summary) };
            }
        }
    }
    return { num: null, display: '' };
}

function parseEspnStandingsMap(raw, sportKey) {
    const map = new Map();
    function walk(node) {
        if (!node || typeof node !== 'object') return;
        if (node.standings && Array.isArray(node.standings.entries)) {
            for (const entry of node.standings.entries) {
                const t = entry.team || {};
                const fullName = t.displayName || t.shortDisplayName || t.name || '';
                if (!fullName) continue;

                const stats = entry.stats || [];
                const wins = getEspnStat(stats, ['wins', 'w']).num;
                const losses = getEspnStat(stats, ['losses', 'l']).num;
                const ties = getEspnStat(stats, ['ties', 'otlosses', 'draws', 'd', 'otl']).num;
                const overall = getEspnStat(stats, ['overall', 'total', 'record']).display;
                const homeRec = getEspnStat(stats, ['home', 'homerecord']).display;
                const awayRec = getEspnStat(stats, ['road', 'away', 'awayrecord']).display;
                const lastTen = getEspnStat(stats, ['last ten games', 'l10', 'last10']).display;
                const streak = getEspnStat(stats, ['streak', 'strk']).display;
                const diffObj = getEspnStat(stats, ['differential', 'pointdifferential', 'goaldiff', 'diff', 'avgpointsfor']);
                const pfObj = getEspnStat(stats, ['avgpointsfor', 'pointsfor', 'pf']);
                const paObj = getEspnStat(stats, ['avgpointsagainst', 'pointsagainst', 'pa']);

                const gp = (wins ?? 0) + (losses ?? 0) + (ties ?? 0);
                const winPct = gp > 0 ? Number((((wins ?? 0) + (ties ?? 0) * 0.5) / gp).toFixed(3)) : null;

                const recordStr = overall || (wins !== null && losses !== null
                    ? (ties ? `${Math.round(wins)}-${Math.round(losses)}-${Math.round(ties)}` : `${Math.round(wins)}-${Math.round(losses)}`)
                    : '');

                const statObj = {
                    name: fullName,
                    shortName: t.shortDisplayName || t.name || fullName,
                    abbr: t.abbreviation || '',
                    sport: sportKey,
                    record: recordStr,
                    homeRecord: homeRec,
                    awayRecord: awayRec,
                    lastTen,
                    streak,
                    diff: diffObj.num !== null ? Number(diffObj.num.toFixed(1)) : (diffObj.display || null),
                    pf: pfObj.num !== null ? Number(pfObj.num.toFixed(1)) : null,
                    pa: paObj.num !== null ? Number(paObj.num.toFixed(1)) : null,
                    winPct
                };

                map.set(fullName.toLowerCase(), statObj);
                map.set(normalizeTeamKey(fullName), statObj);
                if (t.name) map.set(normalizeTeamKey(t.name), statObj);
            }
        }
        if (Array.isArray(node.children)) {
            node.children.forEach(walk);
        }
    }
    walk(raw);
    return map;
}

async function fetchNhlOfficialStandings() {
    const map = new Map();
    try {
        const res = await fetch('https://api-web.nhle.com/v1/standings/now', {
            headers: { 'Accept': 'application/json' },
            cf: { cacheTtl: 1800, cacheEverything: true }
        });
        if (!res.ok) return map;
        const raw = await res.json();
        for (const s of (raw?.standings || [])) {
            const fullName = s.teamName?.default || '';
            if (!fullName) continue;
            const wins = Number(s.wins || 0);
            const losses = Number(s.losses || 0);
            const otl = Number(s.otLosses || 0);
            const gp = Number(s.gamesPlayed || (wins + losses + otl));
            const statObj = {
                name: fullName,
                shortName: s.teamCommonName?.default || fullName,
                abbr: s.teamAbbrev?.default || '',
                sport: 'NHL',
                record: `${wins}-${losses}-${otl}`,
                homeRecord: `${s.homeWins ?? 0}-${s.homeLosses ?? 0}-${s.homeOtLosses ?? 0}`,
                awayRecord: `${s.roadWins ?? 0}-${s.roadLosses ?? 0}-${s.roadOtLosses ?? 0}`,
                lastTen: `${s.l10Wins ?? 0}-${s.l10Losses ?? 0}-${s.l10OtLosses ?? 0}`,
                streak: s.streakCode && s.streakCount ? `${s.streakCode}${s.streakCount}` : '',
                diff: Number(s.goalDifferential ?? 0),
                pf: gp > 0 ? Number((Number(s.goalFor || 0) / gp).toFixed(2)) : null,
                pa: gp > 0 ? Number((Number(s.goalAgainst || 0) / gp).toFixed(2)) : null,
                winPct: gp > 0 ? Number((wins / gp).toFixed(3)) : null
            };
            map.set(fullName.toLowerCase(), statObj);
            map.set(normalizeTeamKey(fullName), statObj);
            if (statObj.shortName) map.set(normalizeTeamKey(statObj.shortName), statObj);
        }
    } catch {
        // Silent fallback to ESPN standings
    }
    return map;
}

async function fetchSportStandings(sportDef) {
    if (sportDef.key === 'NHL') {
        const nhlMap = await fetchNhlOfficialStandings();
        if (nhlMap.size > 0) return nhlMap;
    }
    try {
        const url = `https://site.api.espn.com/apis/v2/sports/${sportDef.espnSport}/${sportDef.espnLeague}/standings`;
        const res = await fetch(url, {
            headers: { 'Accept': 'application/json' },
            cf: { cacheTtl: 1800, cacheEverything: true }
        });
        if (!res.ok) return new Map();
        const raw = await res.json();
        return parseEspnStandingsMap(raw, sportDef.key);
    } catch {
        return new Map();
    }
}

function extractBookOdds(bookmaker, homeTeam, awayTeam, isThreeWay) {
    if (!bookmaker) return null;
    const h2h = (bookmaker.markets || []).find(m => m.key === 'h2h');
    const outcomes = h2h?.outcomes || [];
    if (outcomes.length < 2) return null;

    const homeOut = outcomes.find(o => o.name === homeTeam);
    const awayOut = outcomes.find(o => o.name === awayTeam);
    const drawOut = isThreeWay ? outcomes.find(o => /^draw$/i.test(o.name)) : null;

    if (!homeOut || !awayOut) return null;
    if (isThreeWay && !drawOut) return null;

    return {
        home: Math.round(Number(homeOut.price)),
        away: Math.round(Number(awayOut.price)),
        draw: drawOut ? Math.round(Number(drawOut.price)) : null
    };
}

function americanToProb(ml) {
    const n = Number(ml);
    if (!Number.isFinite(n) || n === 0) return 0.5;
    return n < 0 ? (-n) / (-n + 100) : 100 / (n + 100);
}

function probToAmerican(p) {
    const clamped = Math.max(0.01, Math.min(0.99, p));
    if (clamped >= 0.5) return Math.round(-100 * clamped / (1 - clamped));
    return Math.round(100 * (1 - clamped) / clamped);
}

function buildSharpBenchmark(bookmakers, homeTeam, awayTeam, isThreeWay) {
    // Prefer Pinnacle directly if available; otherwise average across sharp/major non-FanDuel books
    const pin = (bookmakers || []).find(b => b.key === 'pinnacle');
    if (pin) {
        const parsed = extractBookOdds(pin, homeTeam, awayTeam, isThreeWay);
        if (parsed) return { ...parsed, source: 'Pinnacle' };
    }

    const others = (bookmakers || []).filter(b => b.key !== 'fanduel');
    const parsedList = others
        .map(b => extractBookOdds(b, homeTeam, awayTeam, isThreeWay))
        .filter(Boolean);

    if (!parsedList.length) return null;

    const avgHomeP = parsedList.reduce((s, x) => s + americanToProb(x.home), 0) / parsedList.length;
    const avgAwayP = parsedList.reduce((s, x) => s + americanToProb(x.away), 0) / parsedList.length;
    const avgDrawP = isThreeWay
        ? parsedList.reduce((s, x) => s + americanToProb(x.draw), 0) / parsedList.length
        : null;

    return {
        home: probToAmerican(avgHomeP),
        away: probToAmerican(avgAwayP),
        draw: avgDrawP !== null ? probToAmerican(avgDrawP) : null,
        source: `${parsedList.length}-Book Consensus`
    };
}

function formatLiveGames(events, sportDef, statsMap) {
    if (!Array.isArray(events)) return [];
    const nowMs = Date.now();
    // Keep upcoming games within the next 6 days (skipping already-started events)
    const maxWindowMs = nowMs + 6 * 24 * 60 * 60 * 1000;
    const out = [];

    for (const ev of events) {
        const startMs = Date.parse(ev.commence_time || '');
        if (!Number.isFinite(startMs) || startMs <= nowMs - 60_000 || startMs > maxWindowMs) {
            continue;
        }

        const fdBook = (ev.bookmakers || []).find(b => b.key === 'fanduel');
        const fallbackBook = fdBook || (ev.bookmakers || [])[0];
        if (!fallbackBook) continue;

        const fdOdds = extractBookOdds(fallbackBook, ev.home_team, ev.away_team, sportDef.isThreeWay);
        if (!fdOdds) continue;

        const sharpOdds = buildSharpBenchmark(ev.bookmakers, ev.home_team, ev.away_team, sportDef.isThreeWay);
        const homeStats = findTeamStats(ev.home_team, statsMap);
        const awayStats = findTeamStats(ev.away_team, statsMap);

        out.push({
            id: ev.id,
            sport: sportDef.key,
            subLeague: sportDef.subLeague || sportDef.key,
            isThreeWay: sportDef.isThreeWay,
            commenceTime: ev.commence_time,
            homeTeam: ev.home_team,
            awayTeam: ev.away_team,
            bookmaker: fdBook ? 'FanDuel' : (fallbackBook.title || fallbackBook.key),
            odds: fdOdds,
            sharpOdds,
            homeStats,
            awayStats
        });
    }

    return out;
}

async function fetchEspnFallbackGames(sportDef, statsMap) {
    try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/${sportDef.espnSport}/${sportDef.espnLeague}/scoreboard`;
        const res = await fetch(url, {
            headers: { 'Accept': 'application/json' },
            cf: { cacheTtl: 1200, cacheEverything: true }
        });
        if (!res.ok) return [];
        const raw = await res.json();
        const nowMs = Date.now();
        const games = [];

        for (const ev of (raw?.events || []).slice(0, 14)) {
            const startMs = Date.parse(ev.date || '');
            if (Number.isFinite(startMs) && startMs <= nowMs - 60_000) continue;
            const comp = ev.competitions?.[0];
            const oddsObj = comp?.odds?.[0];
            const home = comp?.competitors?.find(c => c.homeAway === 'home');
            const away = comp?.competitors?.find(c => c.homeAway === 'away');
            if (!home || !away || !oddsObj) continue;

            const homeMl = Number(oddsObj.homeTeamOdds?.moneyLine);
            const awayMl = Number(oddsObj.awayTeamOdds?.moneyLine);
            const drawMl = sportDef.isThreeWay ? Number(oddsObj.drawOdds?.moneyLine) : null;
            if (!Number.isFinite(homeMl) || !Number.isFinite(awayMl) || homeMl === 0 || awayMl === 0) continue;
            if (sportDef.isThreeWay && (!Number.isFinite(drawMl) || drawMl === 0)) continue;

            const homeName = home.team?.displayName || 'Home';
            const awayName = away.team?.displayName || 'Away';

            games.push({
                id: `espn-${sportDef.espnLeague}-${ev.id}`,
                sport: sportDef.key,
                subLeague: sportDef.subLeague || sportDef.key,
                isThreeWay: sportDef.isThreeWay,
                commenceTime: ev.date || '',
                homeTeam: homeName,
                awayTeam: awayName,
                bookmaker: oddsObj.provider?.name || 'ESPN Consensus',
                odds: { home: Math.round(homeMl), away: Math.round(awayMl), draw: drawMl ? Math.round(drawMl) : null },
                sharpOdds: null,
                homeStats: findTeamStats(homeName, statsMap),
                awayStats: findTeamStats(awayName, statsMap)
            });
        }
        return games;
    } catch {
        return [];
    }
}

export async function onRequest(context) {
    const { request, env } = context;
    if (request.method.toUpperCase() !== 'GET') {
        return jsonResp({ error: 'Method Not Allowed' }, 405);
    }

    // 1. Enforce authentication before serving any odds data
    const cfg = resolvePasswordConfig(env, request);
    const authed = cfg.password ? await verifySessionCookie(request, cfg.password) : false;
    if (!authed) {
        return jsonResp({ error: 'UNAUTHORIZED // SESSION REQUIRED' }, 401);
    }

    const url = new URL(request.url);
    const forceRefresh = url.searchParams.get('refresh') === '1';
    const extraSoccer = url.searchParams.get('extraSoccer') === '1';
    const dateKey = getEasternDateKey();
    const cacheTag = `upe-slate-${dateKey}-${extraSoccer ? 'full' : 'core'}`;

    // 2. Check optional Cloudflare KV or Edge Cache (Morning Grab Caching)
    const kv = env?.PARLAY_KV || null;
    const edgeCache = typeof caches !== 'undefined' ? caches.default : null;
    const edgeCacheKey = new Request(`${url.origin}/api/__cache/${cacheTag}`, { method: 'GET' });

    // Read existing cached slate (KV first, then Edge Cache) for both normal loads AND 15-min refresh lockout
    let cachedPayload = null;
    let cachedSource = null;

    if (kv) {
        try {
            const kvRaw = await kv.get(cacheTag);
            if (kvRaw) {
                cachedPayload = JSON.parse(kvRaw);
                cachedSource = 'cloudflare-kv';
            }
        } catch {
            // Continue to Edge Cache / live fetch
        }
    }
    if (!cachedPayload && edgeCache) {
        try {
            const cached = await edgeCache.match(edgeCacheKey);
            if (cached) {
                cachedPayload = await cached.json();
                cachedSource = 'edge-morning-cache';
            }
        } catch {
            // Continue to live fetch
        }
    }

    if (cachedPayload) {
        const fetchedMs = Date.parse(cachedPayload.fetchedAt || '');
        const ageMs = Number.isFinite(fetchedMs) ? (Date.now() - fetchedMs) : Infinity;

        if (!forceRefresh) {
            return jsonResp({ ...cachedPayload, servedFromCache: cachedSource }, 200);
        }
        if (forceRefresh && ageMs < REFRESH_LOCKOUT_MS) {
            const waitMin = Math.max(1, Math.ceil((REFRESH_LOCKOUT_MS - ageMs) / 60000));
            return jsonResp({
                ...cachedPayload,
                servedFromCache: `${cachedSource} (fresh <15m; next live pull in ~${waitMin}m)`
            }, 200);
        }
    }

    // 3. Live Fetch across sports
    const activeSports = extraSoccer ? [...CORE_SPORTS, ...EXTRA_SOCCER_SPORTS] : CORE_SPORTS;
    const oddsKey = String(env?.ODDS_API_KEY || '').trim();

    let remainingCredits = null;
    let usedCredits = null;
    let liveSuccessCount = 0;
    let espnFallbackCount = 0;
    const sportStatus = {};

    // Fetch standings in parallel (keyless)
    const standingsResults = await Promise.all(activeSports.map(s => fetchSportStandings(s)));

    // Fetch odds in parallel
    const gameBatches = await Promise.all(activeSports.map(async (sportDef, idx) => {
        const statsMap = standingsResults[idx];

        if (oddsKey) {
            try {
                const oddsUrl = `https://api.the-odds-api.com/v4/sports/${encodeURIComponent(sportDef.oddsKey)}/odds/?apiKey=${encodeURIComponent(oddsKey)}&bookmakers=${BOOKMAKERS_PARAM}&markets=h2h&oddsFormat=american&dateFormat=iso`;
                const res = await fetch(oddsUrl, { headers: { 'Accept': 'application/json' } });

                const rem = res.headers.get('x-requests-remaining');
                const used = res.headers.get('x-requests-used');
                if (rem !== null) remainingCredits = Number(rem);
                if (used !== null) usedCredits = Number(used);

                if (res.ok) {
                    const events = await res.json();
                    const formatted = formatLiveGames(events, sportDef, statsMap);
                    if (formatted.length > 0) {
                        liveSuccessCount++;
                        sportStatus[sportDef.subLeague || sportDef.key] = `fanduel-live (${formatted.length})`;
                        return formatted;
                    }
                    sportStatus[sportDef.subLeague || sportDef.key] = 'no-upcoming-games';
                    return [];
                }
                sportStatus[sportDef.subLeague || sportDef.key] = `odds-api-http-${res.status}`;
            } catch {
                sportStatus[sportDef.subLeague || sportDef.key] = 'odds-api-error';
            }
        }

        // Graceful keyless ESPN Scoreboard fallback
        const espnGames = await fetchEspnFallbackGames(sportDef, statsMap);
        if (espnGames.length > 0) {
            espnFallbackCount++;
            sportStatus[sportDef.subLeague || sportDef.key] = `espn-fallback (${espnGames.length})`;
            return espnGames;
        }
        sportStatus[sportDef.subLeague || sportDef.key] = 'empty';
        return [];
    }));

    const allGames = gameBatches
        .flat()
        .sort((a, b) => Date.parse(a.commenceTime || 0) - Date.parse(b.commenceTime || 0));

    let source = 'snapshot-required';
    if (liveSuccessCount > 0) source = 'fanduel-live';
    else if (espnFallbackCount > 0) source = 'espn-scoreboard';

    const payload = {
        source,
        servedFromCache: null,
        dateKey,
        fetchedAt: new Date().toISOString(),
        keyConfigured: Boolean(oddsKey),
        remainingCredits,
        usedCredits,
        creditsPerRefresh: activeSports.length,
        sportStatus,
        gameCount: allGames.length,
        games: allGames
    };

    // 4. Persist non-empty live results to KV / Edge Cache so morning visits reuse the same grab
    if (allGames.length > 0) {
        if (kv) {
            try {
                context.waitUntil(kv.put(cacheTag, JSON.stringify(payload), { expirationTtl: EDGE_CACHE_TTL_SEC }));
            } catch {
                // Ignore KV errors
            }
        }
        if (edgeCache) {
            try {
                const toCache = new Response(JSON.stringify(payload), {
                    status: 200,
                    headers: {
                        'Content-Type': 'application/json',
                        'Cache-Control': `public, max-age=${EDGE_CACHE_TTL_SEC}`
                    }
                });
                context.waitUntil(edgeCache.put(edgeCacheKey, toCache));
            } catch {
                // Ignore local cache errors
            }
        }
    }

    return jsonResp(payload, 200);
}
