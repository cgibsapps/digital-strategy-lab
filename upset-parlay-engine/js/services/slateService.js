/**
 * Fetches per-sport KV-cached or freshly refreshed FanDuel + sharp odds & ESPN/NHL trends
 * from /api/parlay-slate. Supports full slate loads AND 1-credit single-sport refreshes.
 */

import { buildFallbackSlate } from '../data/fallbackSlate.js';

export async function fetchMorningSlate({ refresh = false, extraSoccer = false, sport = '' } = {}) {
    const params = new URLSearchParams();
    if (refresh) params.set('refresh', '1');
    if (extraSoccer) params.set('extraSoccer', '1');
    if (sport) params.set('sport', sport);
    const qs = params.toString() ? `?${params.toString()}` : '';

    try {
        const res = await fetch(`/api/parlay-slate${qs}`, {
            method: 'GET',
            credentials: 'same-origin',
            cache: 'no-store'
        });

        if (res.status === 401) {
            return { unauthorized: true };
        }

        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.games) && data.games.length >= 2) {
                return { unauthorized: false, ...data, usedFallback: false };
            }
            const fb = buildFallbackSlate();
            return {
                unauthorized: false,
                ...fb,
                keyConfigured: Boolean(data.keyConfigured),
                remainingCredits: data.remainingCredits ?? null,
                usedCredits: data.usedCredits ?? null,
                sportStatus: data.sportStatus || {},
                usedFallback: true,
                fallbackReason: data.keyConfigured
                    ? 'No upcoming live markets returned right now — loaded verified multi-sport snapshot.'
                    : 'ODDS_API_KEY not configured yet — loaded verified multi-sport FanDuel snapshot.'
            };
        }
    } catch {
        // Offline / local static fallback
    }

    const fb = buildFallbackSlate();
    return {
        unauthorized: false,
        ...fb,
        usedFallback: true,
        fallbackReason: 'Live proxy offline — running on verified multi-sport snapshot.'
    };
}
