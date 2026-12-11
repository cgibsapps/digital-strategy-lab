import { LEAGUES } from '../data/leaguesData.js';

const cache = new Map();

export async function fetchLeagueStandings(leagueId) {
    const cfg = LEAGUES[leagueId] || LEAGUES.nfl;
    if (cache.has(leagueId)) {
        return cache.get(leagueId);
    }

    try {
        const res = await fetch(`/api/sports?action=standings&league=${encodeURIComponent(leagueId)}`);
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.teams) && data.teams.length >= 8) {
                const payload = {
                    teams: data.teams,
                    sourceLabel: 'Live ESPN Standings (/api/sports)'
                };
                cache.set(leagueId, payload);
                return payload;
            }
        }
    } catch {
        // Static localhost fallback
    }

    const fallback = {
        teams: cfg.sampleTeams.map(t => ({ ...t })),
        sourceLabel: 'Mid-Season Reference Standings'
    };
    cache.set(leagueId, fallback);
    return fallback;
}
