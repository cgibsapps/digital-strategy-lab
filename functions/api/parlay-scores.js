import {
    resolvePasswordConfig,
    verifySessionCookie,
    jsonResp
} from './_parlayAuthHelper.js';

/**
 * Auth-gated, 0-Odds-API-Credit Live Scoreboard & Ticket Auto-Grader.
 * Queries keyless ESPN public Scoreboard endpoints ONLY for the leagues & date window
 * present in the user's open logged tickets, returning live scores and exact WIN/LOSS/DRAW status.
 */

const ALLOWED_PATHS = new Set([
    'football/nfl',
    'basketball/nba',
    'hockey/nhl',
    'basketball/mens-college-basketball',
    'soccer/eng.1',
    'soccer/ita.1',
    'soccer/esp.1'
]);

const SPORT_DEFAULT_PATH = {
    NFL: 'football/nfl',
    NBA: 'basketball/nba',
    NHL: 'hockey/nhl',
    NCAAB: 'basketball/mens-college-basketball',
    Soccer: 'soccer/eng.1'
};

function normName(s) {
    return String(s || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\b(fc|afc|cf|sc|ac|the|city|united|hotspur)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function teamsRoughMatch(a, b) {
    const na = normName(a);
    const nb = normName(b);
    if (!na || !nb) return false;
    if (na === nb || na.includes(nb) || nb.includes(na)) return true;
    const lastA = na.split(' ').pop();
    const lastB = nb.split(' ').pop();
    return Boolean(lastA && lastA === lastB && lastA.length >= 5);
}

function fmtDateYmd(ms) {
    try {
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/New_York',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(new Date(ms));
        const m = Object.fromEntries(parts.map(p => [p.type, p.value]));
        return `${m.year}${m.month}${m.day}`;
    } catch {
        return new Date(ms).toISOString().slice(0, 10).replace(/-/g, '');
    }
}

export async function onRequest(context) {
    const { request, env } = context;
    if (request.method.toUpperCase() !== 'POST') {
        return jsonResp({ error: 'POST required' }, 405);
    }

    const cfg = resolvePasswordConfig(env, request);
    const authed = cfg.password ? await verifySessionCookie(request, cfg.password) : false;
    if (!authed) {
        return jsonResp({ error: 'UNAUTHORIZED // SESSION REQUIRED' }, 401);
    }

    let body = {};
    try {
        body = await request.json();
    } catch {
        return jsonResp({ error: 'Malformed JSON body' }, 400);
    }

    const legs = Array.isArray(body.legs) ? body.legs : [];
    if (!legs.length) {
        return jsonResp({ syncedAt: new Date().toISOString(), results: {} }, 200);
    }

    // Group requested legs by ESPN sport/league path + compute compact date window
    const pathDates = new Map();
    for (const leg of legs) {
        const path = (leg.espnSport && leg.espnLeague && ALLOWED_PATHS.has(`${leg.espnSport}/${leg.espnLeague}`))
            ? `${leg.espnSport}/${leg.espnLeague}`
            : (SPORT_DEFAULT_PATH[leg.sport] || 'basketball/nba');

        const ms = Date.parse(leg.commenceTime || '') || Date.now();
        if (!pathDates.has(path)) {
            pathDates.set(path, { minMs: ms, maxMs: ms });
        } else {
            const cur = pathDates.get(path);
            cur.minMs = Math.min(cur.minMs, ms);
            cur.maxMs = Math.max(cur.maxMs, ms);
        }
    }

    // Fetch keyless ESPN scoreboards in parallel (cached 45s at edge so rapid clicks stay fast)
    const scoreboardByPath = new Map();
    await Promise.all(Array.from(pathDates.entries()).map(async ([path, win]) => {
        const startYmd = fmtDateYmd(win.minMs - 86400_000);
        const endYmd = fmtDateYmd(win.maxMs + 86400_000);
        const extra = path.includes('mens-college-basketball') ? '&groups=50&limit=150' : '&limit=60';
        const url = `https://site.api.espn.com/apis/site/v2/sports/${path}/scoreboard?dates=${startYmd}-${endYmd}${extra}`;
        try {
            const res = await fetch(url, {
                headers: { 'Accept': 'application/json' },
                cf: { cacheTtl: 45, cacheEverything: true }
            });
            if (!res.ok) return;
            const raw = await res.json();
            scoreboardByPath.set(path, Array.isArray(raw?.events) ? raw.events : []);
        } catch {
            scoreboardByPath.set(path, []);
        }
    }));

    const results = {};

    for (const leg of legs) {
        const key = leg.lookupKey || leg.gameId;
        if (!key || results[key]) continue;

        const path = (leg.espnSport && leg.espnLeague && ALLOWED_PATHS.has(`${leg.espnSport}/${leg.espnLeague}`))
            ? `${leg.espnSport}/${leg.espnLeague}`
            : (SPORT_DEFAULT_PATH[leg.sport] || 'basketball/nba');

        const events = scoreboardByPath.get(path) || [];
        let matchedEv = null;

        if (leg.espnEventId) {
            matchedEv = events.find(e => String(e.id) === String(leg.espnEventId)) || null;
        }
        if (!matchedEv && leg.homeTeam && leg.awayTeam) {
            matchedEv = events.find(e => {
                const comps = e.competitions?.[0]?.competitors || [];
                const h = comps.find(c => c.homeAway === 'home')?.team?.displayName || '';
                const a = comps.find(c => c.homeAway === 'away')?.team?.displayName || '';
                return (teamsRoughMatch(h, leg.homeTeam) && teamsRoughMatch(a, leg.awayTeam)) ||
                       (teamsRoughMatch(h, leg.awayTeam) && teamsRoughMatch(a, leg.homeTeam));
            }) || null;
        }

        if (!matchedEv) continue;

        const comp = matchedEv.competitions?.[0];
        const statusType = comp?.status?.type || {};
        const state = String(statusType.state || 'pre').toLowerCase(); // 'pre' | 'in' | 'post'
        const detail = String(statusType.shortDetail || statusType.description || '').trim();
        const home = comp?.competitors?.find(c => c.homeAway === 'home');
        const away = comp?.competitors?.find(c => c.homeAway === 'away');
        if (!home || !away) continue;

        const homeScore = Number(home.score);
        const awayScore = Number(away.score);
        const homeAbbr = home.team?.abbreviation || home.team?.shortDisplayName || 'HOME';
        const awayAbbr = away.team?.abbreviation || away.team?.shortDisplayName || 'AWAY';

        let winnerSide = null;
        if (state === 'post' && Number.isFinite(homeScore) && Number.isFinite(awayScore)) {
            if (home.winner === true || homeScore > awayScore) winnerSide = 'home';
            else if (away.winner === true || awayScore > homeScore) winnerSide = 'away';
            else winnerSide = 'draw';
        }

        results[key] = {
            state,
            detail,
            homeTeam: home.team?.displayName || '',
            awayTeam: away.team?.displayName || '',
            homeScore: Number.isFinite(homeScore) ? homeScore : null,
            awayScore: Number.isFinite(awayScore) ? awayScore : null,
            scoreLine: (state === 'in' || state === 'post')
                ? `${awayAbbr} ${awayScore} - ${homeAbbr} ${homeScore} (${detail})`
                : detail,
            winnerSide
        };
    }

    return jsonResp({
        syncedAt: new Date().toISOString(),
        matchedCount: Object.keys(results).length,
        results
    }, 200);
}
