import {
    resolvePasswordConfig,
    verifySessionCookie,
    jsonResp
} from './_parlayAuthHelper.js';

/**
 * Auth-protected multi-sport FanDuel + sharp benchmark odds & ESPN/NHL trends proxy (v1.2).
 * - Reuses existing ODDS_API_KEY secret in Cloudflare Pages.
 * - Uses 5 core sports by default (5 credits/refresh: NFL, NBA, NHL, NCAAB, EPL).
 * - Optional ?extraSoccer=1 adds Serie A + La Liga (+2 credits).
 * - Matches every Odds API game to its keyless ESPN Scoreboard eventId, team IDs,
 *   home/away record splits, venue, and soccer L5 form string—enabling zero-hallucination
 *   on-demand matchup reports via /api/parlay-intel.
 * - Caches 18 hours per Eastern day in PARLAY_KV / Edge Cache with a 15-min refresh lockout.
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

function getEasternDateKey(offsetDays = 0) {
    try {
        const dt = new Date(Date.now() + offsetDays * 86400_000);
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/New_York',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(dt);
        const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
        return `${map.year}-${map.month}-${map.day}`;
    } catch {
        return new Date(Date.now() + offsetDays * 86400_000).toISOString().slice(0, 10);
    }
}

function getEspnDateRangeParam() {
    const start = getEasternDateKey(0).replace(/-/g, '');
    const end = getEasternDateKey(6).replace(/-/g, '');
    return `${start}-${end}`;
}

function normalizeTeamKey(name) {
    return String(name || '')
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\b(fc|afc|cf|sc|ac|as|us|rc|cd|ud|sd|ca|university|univ|state|st|the|city|united|hotspur|albion|wanderers|athletic|rovers|club)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function normalizeTeamStrict(name) {
    return String(name || '')
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function teamNamesMatch(nameA, nameB) {
    const sa = normalizeTeamStrict(nameA);
    const sb = normalizeTeamStrict(nameB);
    if (!sa || !sb) return false;
    if (sa === sb || sa.includes(sb) || sb.includes(sa)) return true;

    const na = normalizeTeamKey(nameA);
    const nb = normalizeTeamKey(nameB);
    if (!na || !nb) return false;
    if (na === nb || na.includes(nb) || nb.includes(na)) return true;

    const tokA = na.split(' ').filter(t => t.length >= 4);
    const tokB = nb.split(' ').filter(t => t.length >= 4);
    if (!tokA.length || !tokB.length) return false;

    const overlap = tokA.filter(t => tokB.includes(t));
    if (overlap.length >= 2) return true;
    // Match on distinctive last token (mascot / club root >= 5 chars)
    const lastA = tokA[tokA.length - 1];
    const lastB = tokB[tokB.length - 1];
    return Boolean(lastA && lastA === lastB && lastA.length >= 5);
}

function findTeamStats(teamName, statsMap) {
    if (!teamName || !statsMap) return null;
    const rawLower = String(teamName).toLowerCase().trim();
    if (statsMap.has(rawLower)) return statsMap.get(rawLower);

    const strict = normalizeTeamStrict(teamName);
    if (statsMap.has(strict)) return statsMap.get(strict);

    const norm = normalizeTeamKey(teamName);
    if (statsMap.has(norm)) return statsMap.get(norm);

    for (const [, val] of statsMap.entries()) {
        if (teamNamesMatch(teamName, val.name) || (val.shortName && teamNamesMatch(teamName, val.shortName))) {
            return val;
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
                const diffObj = getEspnStat(stats, ['differential', 'pointdifferential', 'goaldiff', 'diff']);
                const pfObj = getEspnStat(stats, ['avgpointsfor', 'pointsfor', 'pf']);
                const paObj = getEspnStat(stats, ['avgpointsagainst', 'pointsagainst', 'pa']);

                const gp = (wins ?? 0) + (losses ?? 0) + (ties ?? 0);
                const winPct = gp > 0 ? Number((((wins ?? 0) + (ties ?? 0) * 0.5) / gp).toFixed(3)) : null;

                const recordStr = overall || (wins !== null && losses !== null
                    ? (ties ? `${Math.round(wins)}-${Math.round(losses)}-${Math.round(ties)}` : `${Math.round(wins)}-${Math.round(losses)}`)
                    : '');

                const statObj = {
                    teamId: t.id ? String(t.id) : null,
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
                map.set(normalizeTeamStrict(fullName), statObj);
                map.set(normalizeTeamKey(fullName), statObj);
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
                teamId: null,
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
            map.set(normalizeTeamStrict(fullName), statObj);
            map.set(normalizeTeamKey(fullName), statObj);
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

function parseCompetitorRecords(records) {
    const out = { overall: '', home: '', away: '' };
    for (const r of (records || [])) {
        const type = String(r.type || r.name || '').toLowerCase();
        const summary = String(r.summary || '').trim();
        if (!summary) continue;
        if (type === 'total' || type === 'overall' || type === 'ytd') out.overall = summary;
        else if (type === 'home') out.home = summary;
        else if (type === 'road' || type === 'away') out.away = summary;
    }
    return out;
}

/**
 * Fetches ESPN keyless Scoreboard across today..+6 days to attach exact ESPN eventId,
 * team IDs, venue, soccer L5 form strings, and home/road record splits to every game.
 */
async function fetchEspnScoreboardWindow(sportDef) {
    try {
        const range = getEspnDateRangeParam();
        const limitParam = sportDef.key === 'NCAAB' ? '&groups=50&limit=150' : '&limit=60';
        const url = `https://site.api.espn.com/apis/site/v2/sports/${sportDef.espnSport}/${sportDef.espnLeague}/scoreboard?dates=${range}${limitParam}`;
        const res = await fetch(url, {
            headers: { 'Accept': 'application/json' },
            cf: { cacheTtl: 1200, cacheEverything: true }
        });
        if (!res.ok) return [];
        const raw = await res.json();
        const events = Array.isArray(raw?.events) ? raw.events : [];

        return events.map(ev => {
            const comp = ev.competitions?.[0];
            const home = comp?.competitors?.find(c => c.homeAway === 'home');
            const away = comp?.competitors?.find(c => c.homeAway === 'away');
            if (!home || !away) return null;

            const venueObj = comp?.venue;
            const venueCity = [venueObj?.address?.city, venueObj?.address?.state || venueObj?.address?.country]
                .filter(Boolean)
                .join(', ');
            const venue = venueObj?.fullName
                ? (venueCity ? `${venueObj.fullName} (${venueCity})` : venueObj.fullName)
                : '';

            const headlineObj = comp?.headlines?.[0];
            const headline = String(headlineObj?.shortLinkText || headlineObj?.description || '').trim();

            return {
                eventId: String(ev.id || ''),
                date: ev.date || '',
                homeTeam: home.team?.displayName || home.team?.name || '',
                awayTeam: away.team?.displayName || away.team?.name || '',
                homeShort: home.team?.shortDisplayName || home.team?.name || '',
                awayShort: away.team?.shortDisplayName || away.team?.name || '',
                homeTeamId: home.team?.id ? String(home.team.id) : null,
                awayTeamId: away.team?.id ? String(away.team.id) : null,
                homeAbbr: home.team?.abbreviation || '',
                awayAbbr: away.team?.abbreviation || '',
                homeForm: String(home.form || '').trim(),
                awayForm: String(away.form || '').trim(),
                homeRecords: parseCompetitorRecords(home.records),
                awayRecords: parseCompetitorRecords(away.records),
                venue,
                headline,
                oddsObj: comp?.odds?.[0] || null
            };
        }).filter(Boolean);
    } catch {
        return [];
    }
}

function matchEspnEvent(oddsEvent, espnEvents) {
    if (!espnEvents || !espnEvents.length) return null;
    const evMs = Date.parse(oddsEvent.commence_time || '');

    let bestMatch = null;
    let bestDelta = Infinity;

    for (const ee of espnEvents) {
        const directMatch =
            (teamNamesMatch(oddsEvent.home_team, ee.homeTeam) || teamNamesMatch(oddsEvent.home_team, ee.homeShort)) &&
            (teamNamesMatch(oddsEvent.away_team, ee.awayTeam) || teamNamesMatch(oddsEvent.away_team, ee.awayShort));

        const swappedMatch = !directMatch &&
            (teamNamesMatch(oddsEvent.home_team, ee.awayTeam) || teamNamesMatch(oddsEvent.home_team, ee.awayShort)) &&
            (teamNamesMatch(oddsEvent.away_team, ee.homeTeam) || teamNamesMatch(oddsEvent.away_team, ee.homeShort));

        if (!directMatch && !swappedMatch) continue;

        const eeMs = Date.parse(ee.date || '');
        const delta = Number.isFinite(evMs) && Number.isFinite(eeMs) ? Math.abs(evMs - eeMs) : 0;
        if (delta <= 48 * 3600_000 && delta < bestDelta) {
            bestDelta = delta;
            bestMatch = { ee, swapped: swappedMatch };
        }
    }

    return bestMatch;
}

function mergeTeamStats(standingsStats, espnMeta, side) {
    const base = standingsStats ? { ...standingsStats } : null;
    if (!espnMeta) return base;

    const recs = side === 'home' ? espnMeta.homeRecords : espnMeta.awayRecords;
    const form = side === 'home' ? espnMeta.homeForm : espnMeta.awayForm;
    const teamId = side === 'home' ? espnMeta.homeTeamId : espnMeta.awayTeamId;
    const name = side === 'home' ? espnMeta.homeTeam : espnMeta.awayTeam;
    const abbr = side === 'home' ? espnMeta.homeAbbr : espnMeta.awayAbbr;

    if (!base) {
        if (!recs.overall && !form && !teamId) return null;
        return {
            teamId,
            name,
            abbr,
            record: recs.overall || '',
            homeRecord: recs.home || '',
            awayRecord: recs.away || '',
            lastFiveForm: form || '',
            lastTen: '',
            streak: '',
            diff: null
        };
    }

    if (!base.teamId && teamId) base.teamId = teamId;
    if (!base.record && recs.overall) base.record = recs.overall;
    if (!base.homeRecord && recs.home) base.homeRecord = recs.home;
    if (!base.awayRecord && recs.away) base.awayRecord = recs.away;
    if (form) base.lastFiveForm = form;
    return base;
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

function formatLiveGames(events, sportDef, statsMap, espnEvents) {
    if (!Array.isArray(events)) return [];
    const nowMs = Date.now();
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
        const matched = matchEspnEvent(ev, espnEvents);
        const ee = matched?.ee || null;

        // If neutral-site home/away flipped between books, map stats accurately to Odds API home/away
        const espnHomeSide = matched?.swapped ? 'away' : 'home';
        const espnAwaySide = matched?.swapped ? 'home' : 'away';

        const homeStats = mergeTeamStats(findTeamStats(ev.home_team, statsMap), ee, espnHomeSide);
        const awayStats = mergeTeamStats(findTeamStats(ev.away_team, statsMap), ee, espnAwaySide);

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
            awayStats,
            espn: {
                eventId: ee?.eventId || null,
                sport: sportDef.espnSport,
                league: sportDef.espnLeague,
                homeTeamId: (espnHomeSide === 'home' ? ee?.homeTeamId : ee?.awayTeamId) || homeStats?.teamId || null,
                awayTeamId: (espnAwaySide === 'away' ? ee?.awayTeamId : ee?.homeTeamId) || awayStats?.teamId || null,
                venue: ee?.venue || '',
                headline: ee?.headline || '',
                homeForm: (espnHomeSide === 'home' ? ee?.homeForm : ee?.awayForm) || '',
                awayForm: (espnAwaySide === 'away' ? ee?.awayForm : ee?.homeForm) || ''
            }
        });
    }

    return out;
}

function buildEspnFallbackGamesFromScoreboard(espnEvents, sportDef, statsMap) {
    const nowMs = Date.now();
    const games = [];

    for (const ee of (espnEvents || []).slice(0, 14)) {
        const startMs = Date.parse(ee.date || '');
        if (Number.isFinite(startMs) && startMs <= nowMs - 60_000) continue;
        const oddsObj = ee.oddsObj;
        if (!oddsObj) continue;

        const homeMl = Number(oddsObj.homeTeamOdds?.moneyLine);
        const awayMl = Number(oddsObj.awayTeamOdds?.moneyLine);
        const drawMl = sportDef.isThreeWay ? Number(oddsObj.drawOdds?.moneyLine) : null;
        if (!Number.isFinite(homeMl) || !Number.isFinite(awayMl) || homeMl === 0 || awayMl === 0) continue;
        if (sportDef.isThreeWay && (!Number.isFinite(drawMl) || drawMl === 0)) continue;

        const homeStats = mergeTeamStats(findTeamStats(ee.homeTeam, statsMap), ee, 'home');
        const awayStats = mergeTeamStats(findTeamStats(ee.awayTeam, statsMap), ee, 'away');

        games.push({
            id: `espn-${sportDef.espnLeague}-${ee.eventId}`,
            sport: sportDef.key,
            subLeague: sportDef.subLeague || sportDef.key,
            isThreeWay: sportDef.isThreeWay,
            commenceTime: ee.date || '',
            homeTeam: ee.homeTeam,
            awayTeam: ee.awayTeam,
            bookmaker: oddsObj.provider?.name || 'ESPN Consensus',
            odds: { home: Math.round(homeMl), away: Math.round(awayMl), draw: drawMl ? Math.round(drawMl) : null },
            sharpOdds: null,
            homeStats,
            awayStats,
            espn: {
                eventId: ee.eventId || null,
                sport: sportDef.espnSport,
                league: sportDef.espnLeague,
                homeTeamId: ee.homeTeamId || homeStats?.teamId || null,
                awayTeamId: ee.awayTeamId || awayStats?.teamId || null,
                venue: ee.venue || '',
                headline: ee.headline || '',
                homeForm: ee.homeForm || '',
                awayForm: ee.awayForm || ''
            }
        });
    }
    return games;
}

export async function onRequest(context) {
    const { request, env } = context;
    if (request.method.toUpperCase() !== 'GET') {
        return jsonResp({ error: 'Method Not Allowed' }, 405);
    }

    const cfg = resolvePasswordConfig(env, request);
    const authed = cfg.password ? await verifySessionCookie(request, cfg.password) : false;
    if (!authed) {
        return jsonResp({ error: 'UNAUTHORIZED // SESSION REQUIRED' }, 401);
    }

    const url = new URL(request.url);
    const forceRefresh = url.searchParams.get('refresh') === '1';
    const extraSoccer = url.searchParams.get('extraSoccer') === '1';
    const dateKey = getEasternDateKey();
    // Versioned cache tag (v2) so upgraded ESPN scoreboard metadata loads cleanly on first visit
    const cacheTag = `upe-slate-v2-${dateKey}-${extraSoccer ? 'full' : 'core'}`;

    const kv = env?.PARLAY_KV || null;
    const edgeCache = typeof caches !== 'undefined' ? caches.default : null;
    const edgeCacheKey = new Request(`${url.origin}/api/__cache/${cacheTag}`, { method: 'GET' });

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

    const activeSports = extraSoccer ? [...CORE_SPORTS, ...EXTRA_SOCCER_SPORTS] : CORE_SPORTS;
    const oddsKey = String(env?.ODDS_API_KEY || '').trim();

    let remainingCredits = null;
    let usedCredits = null;
    let liveSuccessCount = 0;
    let espnFallbackCount = 0;
    let espnMatchedCount = 0;
    const sportStatus = {};

    // Fetch keyless standings + keyless ESPN 6-day scoreboards in parallel
    const [standingsResults, scoreboardResults] = await Promise.all([
        Promise.all(activeSports.map(s => fetchSportStandings(s))),
        Promise.all(activeSports.map(s => fetchEspnScoreboardWindow(s)))
    ]);

    const gameBatches = await Promise.all(activeSports.map(async (sportDef, idx) => {
        const statsMap = standingsResults[idx];
        const espnEvents = scoreboardResults[idx];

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
                    const formatted = formatLiveGames(events, sportDef, statsMap, espnEvents);
                    if (formatted.length > 0) {
                        liveSuccessCount++;
                        espnMatchedCount += formatted.filter(g => Boolean(g.espn?.eventId)).length;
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

        const espnGames = buildEspnFallbackGamesFromScoreboard(espnEvents, sportDef, statsMap);
        if (espnGames.length > 0) {
            espnFallbackCount++;
            espnMatchedCount += espnGames.length;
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
        espnMatchedCount,
        sportStatus,
        gameCount: allGames.length,
        games: allGames
    };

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
                // Ignore Edge cache errors
            }
        }
    }

    return jsonResp(payload, 200);
}
