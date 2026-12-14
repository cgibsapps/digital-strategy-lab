/**
 * Fetches morning-cached or freshly refreshed FanDuel + sharp odds & ESPN/NHL trends
 * from the auth-protected /api/parlay-slate Cloudflare Pages Function.
 * Falls back cleanly to buildFallbackSlate() so the Matrix engine never renders empty.
 */

import { buildFallbackSlate } from '../data/fallbackSlate.js';

export async function fetchMorningSlate({ refresh = false, extraSoccer = false } = {}) {
    const params = new URLSearchParams();
    if (refresh) params.set('refresh', '1');
    if (extraSoccer) params.set('extraSoccer', '1');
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
                return {
                    unauthorized: false,
                    ...data,
                    usedFallback: false
                };
            }
            // Live endpoint responded cleanly, but off-hours/no active games -> enrich with fallback demo slate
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
        // Network / static dev fallback
    }

    const fb = buildFallbackSlate();
    return {
        unauthorized: false,
        ...fb,
        usedFallback: true,
        fallbackReason: 'Live proxy offline — running on verified multi-sport snapshot.'
    };
}
