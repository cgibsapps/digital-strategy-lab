/**
 * Cloudflare Pages Edge Function — Unified Cross-Media Type-Ahead Search (v1.2)
 * Route: GET /api/pairing-search?q=Khruangbin&medium=all
 *
 * Queries all 4 mediums in parallel with dedicated artist/author/director support,
 * relevance scoring, balanced per-medium slot reservations, and optional 10-min KV caching.
 */

import {
    jsonResponse,
    normalizeText,
    rankAndBalanceResults,
    searchOpenLibrary,
    searchGoogleBooks,
    searchTmdbFilms,
    searchItunesMoviesAndTv,
    searchDeezerMusic,
    searchMusicBrainzArtists,
    searchItunesMusic,
    searchArtInstitute,
    searchMetMuseum,
    searchWikipediaCatalog
} from './_pairingCatalogs.js';

const SEARCH_KV_TTL_SEC = 60 * 15; // 15 minutes

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    const q = String(url.searchParams.get('q') || '').trim();
    const medium = String(url.searchParams.get('medium') || 'all').trim().toLowerCase();

    if (q.length < 2) {
        return jsonResponse({ ok: true, results: [] });
    }

    const kv = context.env?.PAIRING_KV;
    const normQ = normalizeText(q);
    const kvKey = `pt:search:v3:${medium}:${normQ.slice(0, 64)}`;

    if (kv && normQ.length >= 2) {
        try {
            const cached = await kv.get(kvKey);
            if (cached) {
                return jsonResponse(JSON.parse(cached), 200, {
                    'Cache-Control': 'public, max-age=300'
                });
            }
        } catch { /* ignore KV read errors */ }
    }

    const isFocused = medium !== 'all';
    const tasks = [];

    // MUSIC: Deezer Artists + Songs (+ Albums when focused) + MusicBrainz Artists + iTunes backup
    if (medium === 'all' || medium === 'music') {
        tasks.push(searchDeezerMusic(q, isFocused ? 6 : 4, isFocused));
        tasks.push(searchMusicBrainzArtists(q, isFocused ? 5 : 3));
        if (isFocused) tasks.push(searchItunesMusic(q, 4));
    }

    // BOOKS: Open Library (edition-ranked & noise-filtered) + Google Books
    if (medium === 'all' || medium === 'book') {
        tasks.push(searchOpenLibrary(q, isFocused ? 8 : 4));
        tasks.push(searchGoogleBooks(q, isFocused ? 5 : 3));
    }

    // FILMS & TV: TMDB /search/multi (if key bound) + keyless iTunes Movie/TV + Wikipedia Cinema
    if (medium === 'all' || medium === 'film') {
        if (context.env?.TMDB_API_KEY) {
            tasks.push(searchTmdbFilms(q, context.env, isFocused ? 8 : 4));
        }
        tasks.push(searchItunesMoviesAndTv(q, isFocused ? 6 : 3));
        if (!context.env?.TMDB_API_KEY || isFocused) {
            tasks.push(searchWikipediaCatalog(q, 'film', isFocused ? 4 : 2));
        }
    }

    // VISUAL & FINE ART: AIC + The Met (Highlights first) + Global Wikipedia Art & Visual Artists
    if (medium === 'all' || medium === 'art') {
        tasks.push(searchArtInstitute(q, isFocused ? 5 : 3));
        tasks.push(searchMetMuseum(q, isFocused ? 3 : 2));
        tasks.push(searchWikipediaCatalog(q, 'art', isFocused ? 5 : 3));
    }

    const settled = await Promise.all(tasks);
    const flat = settled.flat();
    const results = rankAndBalanceResults(flat, q, medium, isFocused ? 12 : 14);

    const payload = {
        ok: true,
        query: q,
        medium,
        results
    };

    if (kv && results.length > 0) {
        try {
            await kv.put(kvKey, JSON.stringify(payload), { expirationTtl: SEARCH_KV_TTL_SEC });
        } catch { /* ignore KV write errors */ }
    }

    return jsonResponse(payload, 200, {
        'Cache-Control': 'public, max-age=300'
    });
}
