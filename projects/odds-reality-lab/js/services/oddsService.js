import { SAMPLE_SLATES } from '../data/oddsData.js';

const cache = new Map();

export async function fetchLeagueOdds(leagueId) {
    if (cache.has(leagueId)) {
        return cache.get(leagueId);
    }

    try {
        const res = await fetch(`/api/sports?action=odds&league=${encodeURIComponent(leagueId)}`);
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.games) && data.games.length > 0) {
                const payload = {
                    games: data.games,
                    sourceLabel: data.bookmaker || 'Live Feed'
                };
                cache.set(leagueId, payload);
                return payload;
            }
        }
    } catch {
        // Static localhost fallback
    }

    const fallback = {
        games: SAMPLE_SLATES[leagueId] || SAMPLE_SLATES.nfl,
        sourceLabel: 'FanDuel-Style Sample Slate (Set ODDS_API_KEY in Cloudflare for Live Lines)'
    };
    cache.set(leagueId, fallback);
    return fallback;
}
