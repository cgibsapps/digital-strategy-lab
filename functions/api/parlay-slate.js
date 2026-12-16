import {
    resolvePasswordConfig,
    verifySessionCookie,
    jsonResp
} from './_parlayAuthHelper.js';

/**
 * Auth-protected multi-sport FanDuel + sharp benchmark odds & ESPN/NHL trends proxy (v2.0).
 * - Per-sport PARLAY_KV caching (18h TTL per Eastern day) so:
 *     * Toggling Serie A & La Liga only spends 2 credits (not 7).
 *     * Clicking a single-sport refresh (?sport=NBA&refresh=1) only spends 1 credit.
 * - Saves a lightweight Morning Open snapshot per sport in PARLAY_KV so every refresh
 *   surfaces exact Line Movement (STEAM / DRIFT) and powers CLV tracking in Module 05.
 * - Requests includeLinks=true (0 extra credits) for direct FanDuel betslip/event links.
 * - Supports optional dedicated PARLAY_ODDS_API_KEY secret (falling back to ODDS_API_KEY).
 */

const SPORTS_CATALOG = [
    { id: 'NFL',    key: 'NFL',    oddsKey: 'americanfootball_nfl', espnSport: 'football',   espnLeague: 'nfl',                     isThreeWay: false, core: true },
    { id: 'NBA',    key: 'NBA',    oddsKey: 'basketball_nba',       espnSport: 'basketball', espnLeague: 'nba',                     isThreeWay: false, core: true },
    { id: 'NHL',    key: 'NHL',    oddsKey: 'icehockey_nhl',        espnSport: 'hockey',     espnLeague: 'nhl',                     isThreeWay: false, core: true },
    { id: 'NCAAB',  key: 'NCAAB',  oddsKey: 'basketball_ncaab',     espnSport: 'basketball', espnLeague: 'mens-college-basketball', isThreeWay: false, core: true },
    { id: 'EPL',    key: 'Soccer', oddsKey: 'soccer_epl',           espnSport: 'soccer',     espnLeague: 'eng.1',                   isThreeWay: true,  core: true,  subLeague: 'EPL' },
    { id: 'SERIEA', key: 'Soccer', oddsKey: 'soccer_italy_serie_a', espnSport: 'soccer',     espnLeague: 'ita.1',                   isThreeWay: true,  core: false, subLeague: 'Serie A' },
    { id: 'LALIGA', key: 'Soccer', oddsKey: 'soccer_spain_la_liga', espnSport: 'soccer',     espnLeague: 'esp.1',                   isThreeWay: true,  core: false, subLeague: 'La Liga' }
];

const BOOKMAKERS_PARAM = 'fanduel,pinnacle,draftkings,betmgm,caesars';
const SPORT_CACHE_TTL_SEC = 18 * 60 * 60; // 18h per Eastern day
const OPEN_SNAP_TTL_SEC = 26 * 60 * 60;   // 26h morning open snapshot for line movement & CLV
const REFRESH_LOCKOUT_MS = 15 * 60 * 1000; // 15-minute per-sport refresh guard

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

function getEasternDateKeyForIso(isoStr) {
    const ms = Date.parse(isoStr || '');
    if (!Number.isFinite(ms)) return '';
    try {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/New_York',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date(ms));
        const map = Object.fromEntries(parts.map(p => [p.type, p.value]));
        return `${map.year}-${map.month}-${map.day}`;
    } catch {
        return new Date(ms).toISOString().slice(0, 10);
    }
}

function getEspnDateRangeParam() {
    const start = getEasternDateKey(0).replace(/-/g, '');
    const end = getEasternDateKey(6).replace(/-/g, '');
    return `${start}-${end}`;
}

function sanitizeHttpsUrl(rawUrl) {
    const str = String(rawUrl || '').trim();
    if (!str) return null;
    try {
        const parsed = new URL(str);
        return parsed.protocol === 'https:' ? parsed.toString() : null;
    } catch {
        return null;
    }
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
        // Fallback to ESPN standings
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

function extractBookOddsAndLinks(bookmaker, homeTeam, awayTeam, isThreeWay) {
    if (!bookmaker) return null;
    const h2h = (bookmaker.markets || []).find(m => m.key === 'h2h');
    const outcomes = h2h?.outcomes || [];
    if (outcomes.length < 2) return null;

    const homeOut = outcomes.find(o => o.name === homeTeam);
    const awayOut = outcomes.find(o => o.name === awayTeam);
    const drawOut = isThreeWay ? outcomes.find(o => /^draw$/i.test(o.name)) : null;

    if (!homeOut || !awayOut) return null;
    if (isThreeWay && !drawOut) return null;

    const eventLink = sanitizeHttpsUrl(h2h?.link || bookmaker.link);

    return {
        odds: {
            home: Math.round(Number(homeOut.price)),
            away: Math.round(Number(awayOut.price)),
            draw: drawOut ? Math.round(Number(drawOut.price)) : null
        },
        links: {
            event: eventLink,
            home: sanitizeHttpsUrl(homeOut.link) || eventLink,
            away: sanitizeHttpsUrl(awayOut.link) || eventLink,
            draw: drawOut ? (sanitizeHttpsUrl(drawOut.link) || eventLink) : null
        }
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
        const parsed = extractBookOddsAndLinks(pin, homeTeam, awayTeam, isThreeWay);
        if (parsed) return { ...parsed.odds, source: 'Pinnacle' };
    }

    const others = (bookmakers || []).filter(b => b.key !== 'fanduel');
    const parsedList = others
        .map(b => extractBookOddsAndLinks(b, homeTeam, awayTeam, isThreeWay)?.odds)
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

        const parsedBook = extractBookOddsAndLinks(fallbackBook, ev.home_team, ev.away_team, sportDef.isThreeWay);
        if (!parsedBook) continue;

        const sharpOdds = buildSharpBenchmark(ev.bookmakers, ev.home_team, ev.away_team, sportDef.isThreeWay);
        const matched = matchEspnEvent(ev, espnEvents);
        const ee = matched?.ee || null;

        const espnHomeSide = matched?.swapped ? 'away' : 'home';
        const espnAwaySide = matched?.swapped ? 'home' : 'away';

        const homeStats = mergeTeamStats(findTeamStats(ev.home_team, statsMap), ee, espnHomeSide);
        const awayStats = mergeTeamStats(findTeamStats(ev.away_team, statsMap), ee, espnAwaySide);

        out.push({
            id: ev.id,
            sportId: sportDef.id,
            sport: sportDef.key,
            subLeague: sportDef.subLeague || sportDef.key,
            isThreeWay: sportDef.isThreeWay,
            commenceTime: ev.commence_time,
            homeTeam: ev.home_team,
            awayTeam: ev.away_team,
            bookmaker: fdBook ? 'FanDuel' : (fallbackBook.title || fallbackBook.key),
            odds: parsedBook.odds,
            links: parsedBook.links,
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
            sportId: sportDef.id,
            sport: sportDef.key,
            subLeague: sportDef.subLeague || sportDef.key,
            isThreeWay: sportDef.isThreeWay,
            commenceTime: ee.date || '',
            homeTeam: ee.homeTeam,
            awayTeam: ee.awayTeam,
            bookmaker: oddsObj.provider?.name || 'ESPN Consensus',
            odds: { home: Math.round(homeMl), away: Math.round(awayMl), draw: drawMl ? Math.round(drawMl) : null },
            links: { event: null, home: null, away: null, draw: null },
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

async function readCacheEntry(kv, edgeCache, origin, key) {
    if (kv) {
        try {
            const raw = await kv.get(key);
            if (raw) return { data: JSON.parse(raw), source: 'cloudflare-kv' };
        } catch {
            // Ignore KV error
        }
    }
    if (edgeCache) {
        try {
            const req = new Request(`${origin}/api/__cache/${key}`, { method: 'GET' });
            const res = await edgeCache.match(req);
            if (res) return { data: await res.json(), source: 'edge-cache' };
        } catch {
            // Ignore edge cache error
        }
    }
    return { data: null, source: null };
}

function writeCacheEntry(context, kv, edgeCache, origin, key, data, ttlSec) {
    if (kv) {
        try {
            context.waitUntil(kv.put(key, JSON.stringify(data), { expirationTtl: ttlSec }));
        } catch {
            // Ignore KV error
        }
    }
    if (edgeCache) {
        try {
            const req = new Request(`${origin}/api/__cache/${key}`, { method: 'GET' });
            const resp = new Response(JSON.stringify(data), {
                status: 200,
                headers: { 'Content-Type': 'application/json', 'Cache-Control': `public, max-age=${ttlSec}` }
            });
            context.waitUntil(edgeCache.put(req, resp));
        } catch {
            // Ignore edge cache error
        }
    }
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
    const targetSportParam = String(url.searchParams.get('sport') || '').trim().toUpperCase();
    const targetSportsSet = new Set(
        targetSportParam.split(',').map(s => s.trim()).filter(Boolean)
    );
    const dateKey = getEasternDateKey();

    const kv = env?.PARLAY_KV || null;
    const edgeCache = typeof caches !== 'undefined' ? caches.default : null;

    // Optional dedicated private API key (falls back cleanly to shared ODDS_API_KEY)
    const oddsKey = String(env?.PARLAY_ODDS_API_KEY || env?.ODDS_API_KEY || '').trim();
    const activeSports = SPORTS_CATALOG.filter(
        s => s.core || extraSoccer || targetSportsSet.has(s.id) || targetSportsSet.has(s.key.toUpperCase())
    );

    let remainingCredits = null;
    let usedCredits = null;
    let creditsSpentThisCall = 0;
    let lockedOutSports = [];
    let cacheHitSports = 0;
    let freshPullSports = 0;
    const sportStatus = {};
    const sportMeta = {};

    const results = await Promise.all(activeSports.map(async (sportDef) => {
        const sportCacheKey = `upe-sport-v3-${dateKey}-${sportDef.id}`;
        const openSnapKey = `upe-open-v3-${dateKey}-${sportDef.id}`;

        const wantsRefresh = forceRefresh && (targetSportsSet.size === 0 || targetSportsSet.has(sportDef.id) || targetSportsSet.has(sportDef.key.toUpperCase()));

        const [cachedRes, openSnapRes] = await Promise.all([
            readCacheEntry(kv, edgeCache, url.origin, sportCacheKey),
            readCacheEntry(kv, edgeCache, url.origin, openSnapKey)
        ]);

        const cached = cachedRes.data;
        let openMap = openSnapRes.data || {};

        // Serve from per-sport cache if not refreshing, OR if within 15-min lockout window
        if (cached) {
            const ageMs = Date.now() - (Date.parse(cached.fetchedAt || '') || 0);
            if (!wantsRefresh) {
                cacheHitSports++;
                if (cached.remainingCredits !== null && cached.remainingCredits !== undefined) {
                    remainingCredits = remainingCredits === null ? cached.remainingCredits : Math.min(remainingCredits, cached.remainingCredits);
                }
                sportStatus[sportDef.id] = `cached (${cached.games.length})`;
                sportMeta[sportDef.id] = { fetchedAt: cached.fetchedAt, source: cached.source, cache: cachedRes.source, count: cached.games.length };
                return attachMorningOdds(cached.games, openMap);
            }
            if (wantsRefresh && ageMs < REFRESH_LOCKOUT_MS) {
                cacheHitSports++;
                const waitMin = Math.max(1, Math.ceil((REFRESH_LOCKOUT_MS - ageMs) / 60000));
                lockedOutSports.push(`${sportDef.id} (~${waitMin}m)`);
                if (cached.remainingCredits !== null && cached.remainingCredits !== undefined) {
                    remainingCredits = remainingCredits === null ? cached.remainingCredits : Math.min(remainingCredits, cached.remainingCredits);
                }
                sportStatus[sportDef.id] = `locked <15m (${cached.games.length})`;
                sportMeta[sportDef.id] = { fetchedAt: cached.fetchedAt, source: cached.source, cache: `${cachedRes.source} (<15m)`, count: cached.games.length };
                return attachMorningOdds(cached.games, openMap);
            }
        }

        // Live fetch for THIS sport only (1 Odds API credit!)
        const [statsMap, espnEvents] = await Promise.all([
            fetchSportStandings(sportDef),
            fetchEspnScoreboardWindow(sportDef)
        ]);

        let games = [];
        let sportSource = 'empty';
        let localRem = null;

        if (oddsKey) {
            try {
                const oddsUrl = `https://api.the-odds-api.com/v4/sports/${encodeURIComponent(sportDef.oddsKey)}/odds/?apiKey=${encodeURIComponent(oddsKey)}&bookmakers=${BOOKMAKERS_PARAM}&markets=h2h&oddsFormat=american&dateFormat=iso&includeLinks=true`;
                const res = await fetch(oddsUrl, { headers: { 'Accept': 'application/json' } });

                const rem = res.headers.get('x-requests-remaining');
                const used = res.headers.get('x-requests-used');
                if (rem !== null) {
                    localRem = Number(rem);
                    remainingCredits = remainingCredits === null ? localRem : Math.min(remainingCredits, localRem);
                }
                if (used !== null) usedCredits = Number(used);

                if (res.ok) {
                    const events = await res.json();
                    const formatted = formatLiveGames(events, sportDef, statsMap, espnEvents);
                    if (formatted.length > 0) {
                        games = formatted;
                        sportSource = 'fanduel-live';
                        creditsSpentThisCall++;
                    } else {
                        sportSource = 'no-upcoming-games';
                    }
                } else {
                    sportSource = `odds-api-http-${res.status}`;
                }
            } catch {
                sportSource = 'odds-api-error';
            }
        }

        if (games.length === 0) {
            const espnGames = buildEspnFallbackGamesFromScoreboard(espnEvents, sportDef, statsMap);
            if (espnGames.length > 0) {
                games = espnGames;
                sportSource = 'espn-scoreboard';
            }
        }

        // Persist Morning Open Snapshot once per Eastern day (never overwrites existing open lines!)
        if (games.length > 0) {
            let openUpdated = false;
            for (const g of games) {
                if (!openMap[g.id]) {
                    openMap[g.id] = { ...g.odds, capturedAt: new Date().toISOString() };
                    openUpdated = true;
                }
            }
            if (openUpdated) {
                writeCacheEntry(context, kv, edgeCache, url.origin, openSnapKey, openMap, OPEN_SNAP_TTL_SEC);
            }
        }

        const fetchedAt = new Date().toISOString();
        const cacheEntry = {
            sportId: sportDef.id,
            source: sportSource,
            fetchedAt,
            remainingCredits: localRem,
            games
        };

        if (games.length > 0 || sportSource === 'no-upcoming-games') {
            writeCacheEntry(context, kv, edgeCache, url.origin, sportCacheKey, cacheEntry, SPORT_CACHE_TTL_SEC);
        }

        freshPullSports++;
        sportStatus[sportDef.id] = `${sportSource} (${games.length})`;
        sportMeta[sportDef.id] = { fetchedAt, source: sportSource, cache: null, count: games.length };
        return attachMorningOdds(games, openMap);
    }));

    const nowMs = Date.now();
    const allGames = results
        .flat()
        .filter(g => {
            const ms = Date.parse(g.commenceTime || '');
            return !Number.isFinite(ms) || ms > nowMs - 60_000;
        })
        .sort((a, b) => Date.parse(a.commenceTime || 0) - Date.parse(b.commenceTime || 0));

    // Attach accurate post-filter upcoming/today/future counts onto each sportMeta entry
    for (const sId of Object.keys(sportMeta)) {
        sportMeta[sId].upcomingCount = 0;
        sportMeta[sId].todayCount = 0;
        sportMeta[sId].futureCount = 0;
    }
    for (const g of allGames) {
        const sId = g.sportId || (g.subLeague === 'Serie A' ? 'SERIEA' : (g.subLeague === 'La Liga' ? 'LALIGA' : (g.sport === 'Soccer' ? 'EPL' : g.sport)));
        if (!sportMeta[sId]) continue;
        sportMeta[sId].upcomingCount += 1;
        const gDate = getEasternDateKeyForIso(g.commenceTime);
        if (gDate === dateKey) sportMeta[sId].todayCount += 1;
        else if (gDate > dateKey) sportMeta[sId].futureCount += 1;
    }

    // Compute true oldest & latest per-sport sync timestamps (never disguise morning caches as 'now')
    const syncTimestamps = Object.values(sportMeta)
        .map(m => Date.parse(m.fetchedAt || ''))
        .filter(Number.isFinite)
        .sort((a, b) => a - b);
    const oldestSyncedAt = syncTimestamps.length ? new Date(syncTimestamps[0]).toISOString() : new Date().toISOString();
    const latestSyncedAt = syncTimestamps.length ? new Date(syncTimestamps[syncTimestamps.length - 1]).toISOString() : new Date().toISOString();

    const hasLiveFanDuel = Object.values(sportMeta).some(m => m.source === 'fanduel-live');
    const hasEspn = Object.values(sportMeta).some(m => m.source === 'espn-scoreboard');
    const overallSource = hasLiveFanDuel ? 'fanduel-live' : (hasEspn ? 'espn-scoreboard' : 'snapshot-required');

    let cacheSummary = null;
    if (lockedOutSports.length > 0 && freshPullSports === 0) {
        cacheSummary = `lockout <15m (${lockedOutSports.join(', ')})`;
    } else if (freshPullSports === 0 && cacheHitSports > 0) {
        cacheSummary = kv ? 'cloudflare-kv (0 cr)' : 'edge-cache (0 cr)';
    } else if (freshPullSports > 0 && cacheHitSports > 0) {
        cacheSummary = `hybrid: ${freshPullSports} refreshed (${creditsSpentThisCall} cr), ${cacheHitSports} cached`;
    } else {
        cacheSummary = `fresh pull (${creditsSpentThisCall} cr)`;
    }

    return jsonResp({
        source: overallSource,
        servedFromCache: cacheSummary,
        dateKey,
        fetchedAt: latestSyncedAt,
        oldestSyncedAt,
        latestSyncedAt,
        keyConfigured: Boolean(oddsKey),
        dedicatedKeyActive: Boolean(env?.PARLAY_ODDS_API_KEY),
        remainingCredits,
        usedCredits,
        creditsSpentThisCall,
        creditsPerRefresh: activeSports.length,
        sportStatus,
        sportMeta,
        gameCount: allGames.length,
        games: allGames
    }, 200);
}

function attachMorningOdds(games, openMap) {
    if (!Array.isArray(games)) return [];
    return games.map(g => {
        const open = openMap?.[g.id] || null;
        return {
            ...g,
            morningOdds: open ? { home: open.home, away: open.away, draw: open.draw ?? null, capturedAt: open.capturedAt || null } : null
        };
    });
}
