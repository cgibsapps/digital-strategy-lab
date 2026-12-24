/**
 * Cloudflare Pages Edge Function — Unified Cross-Media Type-Ahead Search
 * Route: GET /api/pairing-search?q=Nighthawks&medium=all
 * Merges Open Library, TMDB v3 (or Wikipedia), iTunes Search, Art Institute of Chicago & The Met.
 */

import {
    jsonResponse,
    searchOpenLibrary,
    searchTmdbFilms,
    searchItunesMusic,
    searchArtInstitute,
    searchMetMuseum,
    searchWikipediaCatalog
} from './_pairingCatalogs.js';

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    const q = String(url.searchParams.get('q') || '').trim();
    const medium = String(url.searchParams.get('medium') || 'all').trim().toLowerCase();

    if (q.length < 2) {
        return jsonResponse({ ok: true, results: [] });
    }

    const tasks = [];
    if (medium === 'all' || medium === 'book') tasks.push(searchOpenLibrary(q, medium === 'book' ? 6 : 3));
    if (medium === 'all' || medium === 'film') tasks.push(searchTmdbFilms(q, context.env, medium === 'film' ? 6 : 3));
    if (medium === 'all' || medium === 'music') tasks.push(searchItunesMusic(q, medium === 'music' ? 6 : 3));
    if (medium === 'all' || medium === 'art') {
        tasks.push(searchArtInstitute(q, medium === 'art' ? 4 : 2));
        tasks.push(searchMetMuseum(q, medium === 'art' ? 3 : 1));
        if (medium === 'art') tasks.push(searchWikipediaCatalog(q, 'art', 2));
    }

    const settled = await Promise.all(tasks);
    const merged = [];
    const seen = new Set();

    for (const item of settled.flat()) {
        if (!item?.title) continue;
        const key = `${item.medium}::${item.title.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
        if (seen.has(key)) continue;
        seen.add(key);
        merged.push(item);
    }

    return jsonResponse({
        ok: true,
        query: q,
        medium,
        results: merged.slice(0, 12)
    }, 200, {
        'Cache-Control': 'public, max-age=300'
    });
}
