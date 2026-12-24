/**
 * Shared Durable Open-Catalog Providers, Anti-Hallucination Hydrators & Native Graph Fallbacks
 * Covers: Open Library, TMDB v3, iTunes Search, Last.fm, Art Institute of Chicago,
 *         The Met Collection API, Wikipedia REST Summary, and Wikidata Lineage.
 * Zero TasteDive dependency.
 */

const USER_AGENT = 'ThePairingTable/1.0 (https://cgibsonlab.com/projects/the-pairing-table/)';

export const DNA_KEYS = [
    'luminosity', 'tempo', 'warmth', 'density',
    'reality', 'friction', 'texture', 'scale'
];

export function jsonResponse(payload, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
            ...extraHeaders
        }
    });
}

export async function safeFetchJson(url, timeoutMs = 5500, headers = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, {
            signal: controller.signal,
            headers: {
                'User-Agent': USER_AGENT,
                'Accept': 'application/json',
                ...headers
            }
        });
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

export function clampAxis(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 50;
    return Math.max(2, Math.min(98, Math.round(n)));
}

export function normalizeDna(raw = {}) {
    const out = {};
    for (const k of DNA_KEYS) out[k] = clampAxis(raw[k] ?? 50);
    return out;
}

// ---------------------------------------------------------------------------
// 1. BOOKS — Open Library API (No key required)
// ---------------------------------------------------------------------------
export async function searchOpenLibrary(query, limit = 4) {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${limit}&fields=key,title,author_name,first_publish_year,cover_i,subject,isbn`;
    const data = await safeFetchJson(url, 5500);
    if (!data?.docs?.length) return [];
    return data.docs.slice(0, limit).map(d => {
        const subjects = (d.subject || []).slice(0, 6);
        const slug = String(d.key || d.title).replace(/[^a-z0-9]/gi, '-').toLowerCase();
        return {
            id: `ol-${slug}`,
            medium: 'book',
            title: d.title,
            creator: (d.author_name && d.author_name[0]) || 'Unknown Author',
            year: d.first_publish_year || null,
            subLabel: subjects[0] ? `Book · ${subjects[0]}` : 'Book · Open Library',
            tags: subjects.map(s => String(s).toLowerCase()),
            essence: subjects.length ? `Explores ${subjects.slice(0, 3).join(', ').toLowerCase()}.` : 'Verified in the Open Library catalog.',
            imageUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '',
            externalUrl: d.key ? `https://openlibrary.org${d.key}` : '',
            sourceLabel: 'Open Library'
        };
    });
}

// ---------------------------------------------------------------------------
// 2. FILMS — TMDB v3 API (Free secret TMDB_API_KEY) + Wikipedia Fallback
// ---------------------------------------------------------------------------
export async function searchTmdbFilms(query, env, limit = 4) {
    const apiKey = env?.TMDB_API_KEY;
    if (!apiKey) return searchWikipediaCatalog(query, 'film', limit);

    const url = `https://api.themoviedb.org/3/search/movie?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`;
    const data = await safeFetchJson(url, 5500);
    if (!data?.results?.length) return searchWikipediaCatalog(query, 'film', Math.min(2, limit));

    return data.results.slice(0, limit).map(m => ({
        id: `tmdb-${m.id}`,
        tmdbId: m.id,
        medium: 'film',
        title: m.title,
        creator: m.release_date ? `Feature Film (${m.release_date.slice(0, 4)})` : 'Feature Film',
        year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
        subLabel: 'Film · TMDB Catalog',
        tags: [],
        essence: m.overview ? String(m.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : 'Verified in TMDB cinema catalog.',
        imageUrl: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : '',
        externalUrl: `https://www.themoviedb.org/movie/${m.id}`,
        sourceLabel: 'TMDB'
    }));
}

export async function getTmdbRecommendations(tmdbId, env, limit = 3) {
    const apiKey = env?.TMDB_API_KEY;
    if (!apiKey || !tmdbId) return [];
    const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/recommendations?api_key=${encodeURIComponent(apiKey)}&language=en-US&page=1`;
    const data = await safeFetchJson(url, 5000);
    if (!data?.results?.length) return [];
    return data.results.slice(0, limit).map(m => ({
        id: `tmdb-${m.id}`,
        tmdbId: m.id,
        medium: 'film',
        title: m.title,
        creator: m.release_date ? `Feature Film (${m.release_date.slice(0, 4)})` : 'Feature Film',
        year: m.release_date ? Number(m.release_date.slice(0, 4)) : null,
        subLabel: 'Film · TMDB Native Recommendations',
        tags: [],
        essence: m.overview ? String(m.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '',
        imageUrl: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : '',
        externalUrl: `https://www.themoviedb.org/movie/${m.id}`,
        sourceLabel: 'TMDB Graph'
    }));
}

// ---------------------------------------------------------------------------
// 3. MUSIC — iTunes Search (No key, 30s audio previews) + Last.fm Native Graph
// ---------------------------------------------------------------------------
export async function searchItunesMusic(query, limit = 4) {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=${limit}`;
    const data = await safeFetchJson(url, 5000);
    if (!data?.results?.length) return [];
    return data.results.slice(0, limit).map(r => ({
        id: `itunes-${r.trackId}`,
        medium: 'music',
        title: r.trackName,
        creator: r.artistName,
        year: r.releaseDate ? Number(String(r.releaseDate).slice(0, 4)) : null,
        subLabel: `${r.primaryGenreName || 'Music'} · ${r.collectionName || 'Single'}`,
        tags: [r.primaryGenreName, r.artistName].filter(Boolean).map(s => String(s).toLowerCase()),
        essence: `From ${r.collectionName || 'the catalog'} (${r.primaryGenreName || 'Music'}) with 30-second audio preview.`,
        imageUrl: r.artworkUrl100 ? r.artworkUrl100.replace('100x100bb', '600x600bb') : '',
        previewUrl: r.previewUrl || '',
        externalUrl: r.trackViewUrl || '',
        sourceLabel: 'iTunes'
    }));
}

export async function getLastfmSimilarMusic(artist, track, env, limit = 3) {
    const apiKey = env?.LASTFM_API_KEY;
    if (!apiKey || !artist) return [];
    const method = track ? 'track.getsimilar' : 'artist.getsimilar';
    const q = track
        ? `artist=${encodeURIComponent(artist)}&track=${encodeURIComponent(track)}`
        : `artist=${encodeURIComponent(artist)}`;
    const url = `https://ws.audioscrobbler.com/2.0/?method=${method}&${q}&api_key=${encodeURIComponent(apiKey)}&limit=${limit}&format=json`;
    const data = await safeFetchJson(url, 5000);

    const rawTracks = data?.similartracks?.track || [];
    const rawArtists = data?.similarartists?.artist || [];
    const queries = rawTracks.length
        ? rawTracks.slice(0, limit).map(t => `${t.artist?.name || ''} ${t.name}`)
        : rawArtists.slice(0, limit).map(a => a.name);

    const hydrated = await Promise.all(queries.map(async qStr => {
        const hits = await searchItunesMusic(qStr, 1);
        return hits[0] ? { ...hits[0], sourceLabel: 'Last.fm + iTunes' } : null;
    }));
    return hydrated.filter(Boolean);
}

// ---------------------------------------------------------------------------
// 4. VISUAL & FINE ART — Art Institute of Chicago + The Met + Wikipedia
// ---------------------------------------------------------------------------
export async function searchArtInstitute(query, limit = 3) {
    const fields = 'id,title,artist_title,date_end,date_display,image_id,is_public_domain,medium_display,style_title,classification_title,term_titles';
    const url = `https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(query)}&limit=${limit}&fields=${fields}`;
    const data = await safeFetchJson(url, 5500);
    if (!data?.data?.length) return [];
    return data.data.slice(0, limit).map(a => {
        const isPublic = Boolean(a.is_public_domain && a.image_id);
        return {
            id: `aic-${a.id}`,
            medium: 'art',
            title: a.title,
            creator: a.artist_title || 'Unknown Artist',
            year: a.date_end || null,
            subLabel: `${a.medium_display || a.classification_title || 'Artwork'} · Art Institute of Chicago`,
            movement: a.style_title || '',
            tags: [...(a.term_titles || []).slice(0, 5), a.style_title].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: a.style_title ? `${a.style_title} work (${a.date_display || a.date_end || 'Archival'}) at the Art Institute of Chicago.` : `Held in the Art Institute of Chicago (${a.date_display || 'Archival'}).`,
            imageUrl: isPublic ? `https://www.artic.edu/iiif/2/${a.image_id}/full/843,/0/default.jpg` : '',
            plaqueOnly: !isPublic,
            plaqueNote: isPublic ? '' : 'Protected museum artwork — displayed as an archival gallery plaque with direct catalog link.',
            museumUrl: `https://www.artic.edu/artworks/${a.id}`,
            sourceLabel: 'Art Institute'
        };
    });
}

export async function searchMetMuseum(query, limit = 2) {
    const searchUrl = `https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=${encodeURIComponent(query)}`;
    const data = await safeFetchJson(searchUrl, 4500);
    const ids = (data?.objectIDs || []).slice(0, limit);
    if (!ids.length) return [];

    const objects = await Promise.all(ids.map(id =>
        safeFetchJson(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`, 4500)
    ));

    return objects
        .filter(o => o && o.title)
        .map(o => {
            const isPublic = Boolean(o.isPublicDomain && (o.primaryImageSmall || o.primaryImage));
            return {
                id: `met-${o.objectID}`,
                medium: 'art',
                title: o.title,
                creator: o.artistDisplayName || o.culture || 'The Met Collection',
                year: Number(o.objectEndDate) || null,
                subLabel: `${o.medium || o.objectName || 'Artwork'} · The Met`,
                movement: o.period || o.department || '',
                tags: (o.tags || []).map(t => String(t.term || '').toLowerCase()).filter(Boolean).slice(0, 5),
                essence: `${o.department || 'Fine Art'} holding at The Metropolitan Museum of Art (${o.objectDate || 'Archival'}).`,
                imageUrl: isPublic ? (o.primaryImageSmall || o.primaryImage) : '',
                plaqueOnly: !isPublic,
                plaqueNote: isPublic ? '' : 'Displayed as an archival gallery plaque with direct link to The Met catalog.',
                museumUrl: o.objectURL || `https://www.metmuseum.org/art/collection/search/${o.objectID}`,
                sourceLabel: 'The Met'
            };
        });
}

export async function searchWikipediaCatalog(query, mediumHint = 'film', limit = 2) {
    const suffix = mediumHint === 'art' ? ' painting' : (mediumHint === 'film' ? ' film' : '');
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query + suffix)}&srlimit=${limit}&format=json`;
    const data = await safeFetchJson(searchUrl, 4500);
    const hits = data?.query?.search || [];
    if (!hits.length) return [];

    const enriched = await Promise.all(hits.slice(0, limit).map(async h => {
        const sum = await safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(h.title.replace(/ /g, '_'))}`, 4500);
        if (!sum || sum.type === 'disambiguation') return null;
        const desc = String(sum.description || '');
        const extract = String(sum.extract || '');
        const yearMatch = (desc + ' ' + extract).match(/\b(1[5-9]\d{2}|20[0-2]\d)\b/);
        const isArt = mediumHint === 'art' || /painting|sculpture|artwork|mural|print|photograph/i.test(desc);
        return {
            id: `wiki-${sum.pageid || h.pageid}`,
            medium: isArt ? 'art' : mediumHint,
            title: sum.title.replace(/\s*\((?:\d{4}\s+)?(?:film|painting|novel|song|artwork)\)$/i, ''),
            creator: desc || (isArt ? 'Fine Art Record' : 'Archival Catalog'),
            year: yearMatch ? Number(yearMatch[1]) : null,
            subLabel: desc || 'Wikipedia Archival Record',
            tags: desc.toLowerCase().split(/[\s,/]+/).filter(w => w.length > 3).slice(0, 5),
            essence: extract ? extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '',
            imageUrl: sum.thumbnail?.source || '',
            plaqueOnly: isArt && !sum.thumbnail?.source,
            plaqueNote: isArt && !sum.thumbnail?.source ? 'Contemporary or protected artwork — displayed as an archival gallery plaque.' : '',
            externalUrl: sum.content_urls?.desktop?.page || '',
            museumUrl: isArt ? (sum.content_urls?.desktop?.page || '') : '',
            sourceLabel: 'Wikipedia'
        };
    }));
    return enriched.filter(Boolean);
}

// ---------------------------------------------------------------------------
// 5. ANTI-HALLUCINATION VERIFIER & HYDRATOR (Step 3 of Waterfall)
// Cross-checks an AI-proposed candidate against live catalogs so real covers,
// posters, CC0 museum paintings, and 30s audio previews verify every card.
// ---------------------------------------------------------------------------
export async function verifyAndHydrateCandidate(candidate, env) {
    if (!candidate?.title || !candidate?.medium) return null;
    const query = `${candidate.title} ${candidate.creator || ''}`.trim();
    const medium = candidate.medium;

    let match = null;
    if (medium === 'book') {
        const hits = await searchOpenLibrary(query, 2);
        match = hits[0] || (await searchOpenLibrary(candidate.title, 1))[0] || null;
    } else if (medium === 'film') {
        const hits = await searchTmdbFilms(candidate.title, env, 2);
        match = hits[0] || null;
    } else if (medium === 'music') {
        const hits = await searchItunesMusic(query, 2);
        match = hits[0] || (await searchItunesMusic(candidate.title, 1))[0] || null;
    } else if (medium === 'art') {
        const [aicHits, metHits] = await Promise.all([
            searchArtInstitute(query, 1),
            searchMetMuseum(query, 1)
        ]);
        match = aicHits[0] || metHits[0] || (await searchWikipediaCatalog(query, 'art', 1))[0] || null;
    }

    // Strict hallucination guard: drop unverified non-art candidates if catalog returns nothing
    if (!match) {
        if (medium === 'art') {
            // Contemporary fine art can safely render as an Archival Gallery Plaque with Wikipedia link
            return {
                id: `plaque-${candidate.title.toLowerCase().replace(/[^a-z0-9]/g, '-').slice(0, 32)}`,
                medium: 'art',
                title: candidate.title,
                creator: candidate.creator || 'Visual Artist',
                year: candidate.year || null,
                subLabel: 'Fine Art · Archival Plaque',
                dna: normalizeDna(candidate.dna),
                rationale: candidate.rationale || '',
                matchScore: clampAxis(candidate.matchScore ?? 88),
                lineageRel: candidate.lineageRel || null,
                plaqueOnly: true,
                plaqueNote: 'Contemporary or archival artwork displayed as a museum gallery plaque.',
                museumUrl: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`,
                sourceLabel: 'Archival Plaque'
            };
        }
        return null;
    }

    return {
        ...match,
        title: match.title || candidate.title,
        creator: (match.creator && !match.creator.startsWith('Feature Film')) ? match.creator : (candidate.creator || match.creator),
        year: match.year || candidate.year || null,
        dna: normalizeDna(candidate.dna),
        rationale: candidate.rationale || match.essence,
        matchScore: clampAxis(candidate.matchScore ?? 90),
        lineageRel: candidate.lineageRel || null
    };
}
