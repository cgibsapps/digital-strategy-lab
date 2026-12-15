/**
 * On-Demand Matchup Intel Client Service (v2.0)
 * Passes commenceTime so /api/parlay-intel calculates exact Rest Days & Back-to-Back flags
 * alongside L5 game logs, ATS records, weather, official injuries, H2H, and beat headlines.
 */

const intelCache = new Map();
const inFlight = new Map();

const SPORT_TO_ESPN = {
    NFL: { sport: 'football', league: 'nfl' },
    NBA: { sport: 'basketball', league: 'nba' },
    NHL: { sport: 'hockey', league: 'nhl' },
    NCAAB: { sport: 'basketball', league: 'mens-college-basketball' },
    Soccer: { sport: 'soccer', league: 'eng.1' }
};

function resolveEspnPath(game) {
    if (game?.espn?.sport && game?.espn?.league) {
        return { sport: game.espn.sport, league: game.espn.league };
    }
    if (game?.subLeague === 'Serie A') return { sport: 'soccer', league: 'ita.1' };
    if (game?.subLeague === 'La Liga') return { sport: 'soccer', league: 'esp.1' };
    return SPORT_TO_ESPN[game?.sport] || { sport: 'basketball', league: 'nba' };
}

function buildSnapshotIntel(game) {
    const hRec = game.homeStats?.record ? ` (${game.homeStats.record}${game.homeStats.homeRecord ? `, Home ${game.homeStats.homeRecord}` : ''})` : '';
    const aRec = game.awayStats?.record ? ` (${game.awayStats.record}${game.awayStats.awayRecord ? `, Road ${game.awayStats.awayRecord}` : ''})` : '';
    const hL10 = game.homeStats?.lastTen ? ` L10: ${game.homeStats.lastTen}.` : '';
    const aL10 = game.awayStats?.lastTen ? ` L10: ${game.awayStats.lastTen}.` : '';
    const customAngle = game.scouting?.upsetAngle || game.scouting?.tendency || '';

    return {
        source: 'demo-snapshot',
        servedFromCache: 'local-fallback',
        fetchedAt: new Date().toISOString(),
        venue: game.espn?.venue || '',
        weather: null,
        previewArticle: null,
        predictor: null,
        headToHead: [],
        home: {
            team: game.homeTeam,
            brief: `${game.homeTeam}${hRec}.${hL10} Connect live FanDuel/ESPN feed for live L5 scores, B2B rest flags, ATS, injuries, and wire headlines.`.trim(),
            lastFive: [],
            rest: null,
            ats: null,
            injuries: [],
            news: []
        },
        away: {
            team: game.awayTeam,
            brief: `${game.awayTeam}${aRec}.${aL10} ${customAngle}`.trim(),
            lastFive: [],
            rest: null,
            ats: null,
            injuries: [],
            news: []
        }
    };
}

export function getCachedIntel(gameId) {
    return intelCache.get(gameId) || null;
}

export function clearIntelCache() {
    intelCache.clear();
    inFlight.clear();
}

export async function fetchMatchupIntel(game) {
    if (!game || !game.id) return null;
    if (intelCache.has(game.id)) return intelCache.get(game.id);

    if (String(game.id).startsWith('snap-')) {
        const snap = buildSnapshotIntel(game);
        intelCache.set(game.id, snap);
        return snap;
    }

    if (inFlight.has(game.id)) return inFlight.get(game.id);

    const { sport, league } = resolveEspnPath(game);
    const params = new URLSearchParams({
        sport,
        league,
        homeTeam: game.homeTeam || '',
        awayTeam: game.awayTeam || ''
    });
    if (game.espn?.eventId) params.set('eventId', game.espn.eventId);
    if (game.espn?.homeTeamId) params.set('homeTeamId', game.espn.homeTeamId);
    if (game.espn?.awayTeamId) params.set('awayTeamId', game.espn.awayTeamId);
    if (game.commenceTime) params.set('commenceTime', game.commenceTime);

    const promise = (async () => {
        try {
            const res = await fetch(`/api/parlay-intel?${params.toString()}`, {
                method: 'GET',
                credentials: 'same-origin',
                cache: 'no-store'
            });
            if (res.ok) {
                const data = await res.json();
                intelCache.set(game.id, data);
                return data;
            }
            return {
                error: true,
                message: res.status === 401
                    ? 'Session expired — lock and re-authenticate to pull live ESPN intel.'
                    : `Live ESPN intel unavailable right now (HTTP ${res.status}).`
            };
        } catch {
            return {
                error: true,
                message: 'Unable to reach /api/parlay-intel.'
            };
        } finally {
            inFlight.delete(game.id);
        }
    })();

    inFlight.set(game.id, promise);
    return promise;
}
