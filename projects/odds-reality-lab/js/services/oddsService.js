import { SAMPLE_SLATES } from '../data/oddsData.js';

const ESPN_PATHS = {
    nfl: { sport: 'football', league: 'nfl' },
    nba: { sport: 'basketball', league: 'nba' },
    nhl: { sport: 'hockey', league: 'nhl' }
};

const cache = new Map();

function clampOdds(val) {
    if (!Number.isFinite(val)) return -110;
    const rounded = Math.round(val);
    if (rounded > -100 && rounded < 100) return rounded >= 0 ? 100 : -110;
    return Math.max(-1000, Math.min(1000, rounded));
}

function parseDirectEspnOdds(raw) {
    const events = Array.isArray(raw?.events) ? raw.events : [];
    const games = [];
    for (const ev of events.slice(0, 12)) {
        const comp = ev.competitions?.[0];
        const oddsObj = comp?.odds?.[0];
        const home = comp?.competitors?.find(c => c.homeAway === 'home');
        const away = comp?.competitors?.find(c => c.homeAway === 'away');
        if (!home || !away || !oddsObj) continue;

        const homeMl = Number(oddsObj.homeTeamOdds?.moneyLine);
        const awayMl = Number(oddsObj.awayTeamOdds?.moneyLine);
        if (!homeMl || !awayMl || Number.isNaN(homeMl) || Number.isNaN(awayMl)) continue;

        games.push({
            id: ev.id,
            matchup: `${away.team?.displayName || 'Away'} @ ${home.team?.displayName || 'Home'}`,
            homeTeam: home.team?.displayName || 'Home',
            awayTeam: away.team?.displayName || 'Away',
            homeOdds: clampOdds(homeMl),
            awayOdds: clampOdds(awayMl),
            spreadLabel: oddsObj.details || ''
        });
    }
    return games;
}

export async function fetchLeagueOdds(leagueId, { forceRefresh = false } = {}) {
    if (!forceRefresh && cache.has(leagueId)) {
        return cache.get(leagueId);
    }

    // Tier 1: Cloudflare Pages Function (/api/sports -> FanDuel via ODDS_API_KEY)
    try {
        const qs = forceRefresh ? '&refresh=1' : '';
        const res = await fetch(`/api/sports?action=odds&league=${encodeURIComponent(leagueId)}${qs}`);
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.games) && data.games.length > 0) {
                const payload = {
                    games: data.games,
                    sourceLabel: data.bookmaker || 'Live Odds Feed',
                    sourceMode: 'live'
                };
                cache.set(leagueId, payload);
                return payload;
            }
        }
    } catch {
        // Proceed to Tier 2 direct ESPN scoreboard fallback
    }

    // Tier 2: Direct browser CORS fetch to ESPN Scoreboard
    const meta = ESPN_PATHS[leagueId];
    if (meta) {
        try {
            const res = await fetch(`https://site.api.espn.com/apis/site/v2/sports/${meta.sport}/${meta.league}/scoreboard`);
            if (res.ok) {
                const raw = await res.json();
                const games = parseDirectEspnOdds(raw);
                if (games.length > 0) {
                    const payload = {
                        games,
                        sourceLabel: 'Live ESPN Scoreboard Lines (Direct)',
                        sourceMode: 'live'
                    };
                    cache.set(leagueId, payload);
                    return payload;
                }
            }
        } catch {
            // Fall through to hardcoded sample slate
        }
    }

    return {
        games: SAMPLE_SLATES[leagueId] || SAMPLE_SLATES.nfl,
        sourceLabel: 'Hardcoded FanDuel-Style Sample Slate (No Active Live Feed)',
        sourceMode: 'fallback'
    };
}
