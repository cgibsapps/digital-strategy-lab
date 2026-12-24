/**
 * Unified 3-Layer Pairing API Client & Keyless Local Hydration Engine
 *
 * Production (Cloudflare Pages):
 *   Uses /api/pairing-search and /api/pairing-board (KV Cache → Workers AI → Native APIs).
 * Local Static Preview (python3 -m http.server):
 *   Gracefully runs Layer 1 (Curated Anchor Graph) + Layer 3 (Keyless Open Library,
 *   Art Institute of Chicago, The Met, iTunes Search, and Wikipedia REST API).
 */

import { ANCHOR_WORKS, ANCHOR_BY_ID } from '../data/anchor-graph.js';
import { buildBoardFromPool, projectTextToDna, normalizeDna } from './dnaEngine.js';

const HYDRATION_CACHE = new Map();
let edgeApiStatus = 'unknown'; // 'unknown' | 'online' | 'local-only'

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6500) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetch(url, { ...options, signal: controller.signal });
        if (!res.ok) return null;
        const ct = res.headers.get('content-type') || '';
        if (!ct.includes('application/json') && !ct.includes('text/javascript')) return null;
        return await res.json();
    } catch {
        return null;
    } finally {
        clearTimeout(timer);
    }
}

export async function checkEdgeBackend() {
    const data = await fetchJsonWithTimeout('/api/pairing-board?health=1', {}, 2800);
    if (data && data.ok) {
        edgeApiStatus = 'online';
        return data;
    }
    edgeApiStatus = 'local-only';
    return {
        ok: false,
        mode: 'local-keyless',
        aiBound: false,
        kvBound: false,
        tmdbConfigured: false,
        listenBrainzEnabled: true
    };
}

export function getEdgeStatus() {
    return edgeApiStatus;
}

// ---------------------------------------------------------------------------
// Local Keyless Search Providers (Open Library, AIC, The Met, iTunes, Wikipedia)
// ---------------------------------------------------------------------------
function searchCuratedAnchors(query, mediumFilter = 'all') {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const tokens = q.split(/\s+/).filter(Boolean);

    return ANCHOR_WORKS
        .filter(w => mediumFilter === 'all' || w.medium === mediumFilter)
        .map(w => {
            const hay = `${w.title} ${w.creator} ${w.movement || ''} ${(w.tags || []).join(' ')}`.toLowerCase();
            let score = 0;
            if (w.title.toLowerCase() === q) score += 100;
            else if (w.title.toLowerCase().startsWith(q)) score += 70;
            else if (w.title.toLowerCase().includes(q)) score += 45;
            if (w.creator.toLowerCase().includes(q)) score += 38;
            for (const tok of tokens) {
                if (hay.includes(tok)) score += 12;
            }
            return { work: w, score };
        })
        .filter(x => x.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .map(x => ({
            ...x.work,
            sourceLabel: 'Curated Anchor'
        }));
}

async function searchOpenLibraryClient(query) {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=4&fields=key,title,author_name,first_publish_year,cover_i,subject,isbn`;
    const data = await fetchJsonWithTimeout(url, {}, 5500);
    if (!data?.docs?.length) return [];
    return data.docs.slice(0, 4).map(d => {
        const idSlug = (d.key || d.title).replace(/[^a-z0-9]/gi, '-').toLowerCase();
        const subjects = (d.subject || []).slice(0, 6);
        return {
            id: `ol-${idSlug}`,
            medium: 'book',
            title: d.title,
            creator: (d.author_name && d.author_name[0]) || 'Unknown Author',
            year: d.first_publish_year || null,
            subLabel: subjects[0] ? `Book · ${subjects[0]}` : 'Book · Open Library',
            tags: subjects.map(s => String(s).toLowerCase()),
            essence: subjects.length ? `Explores ${subjects.slice(0, 3).join(', ').toLowerCase()}.` : 'Resolved live from the Open Library catalog.',
            imageUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '',
            externalUrl: d.key ? `https://openlibrary.org${d.key}` : '',
            sourceLabel: 'Open Library'
        };
    });
}

async function searchItunesMusicClient(query) {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&limit=4`;
    const data = await fetchJsonWithTimeout(url, {}, 5500);
    if (!data?.results?.length) return [];
    return data.results.slice(0, 4).map(r => ({
        id: `itunes-${r.trackId}`,
        medium: 'music',
        title: r.trackName,
        creator: r.artistName,
        year: r.releaseDate ? Number(String(r.releaseDate).slice(0, 4)) : null,
        subLabel: `${r.primaryGenreName || 'Music'} · ${r.collectionName || 'Single'}`,
        tags: [r.primaryGenreName, r.artistName].filter(Boolean).map(s => String(s).toLowerCase()),
        essence: `From ${r.collectionName || 'the catalog'} (${r.primaryGenreName || 'Music'}) with playable 30-second audio preview.`,
        imageUrl: r.artworkUrl100 ? r.artworkUrl100.replace('100x100bb', '600x600bb') : '',
        previewUrl: r.previewUrl || '',
        externalUrl: r.trackViewUrl || '',
        sourceLabel: 'iTunes Catalog'
    }));
}

async function searchArtInstituteClient(query) {
    const fields = 'id,title,artist_title,date_end,date_display,image_id,is_public_domain,medium_display,style_title,classification_title,term_titles';
    const url = `https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(query)}&limit=4&fields=${fields}`;
    const data = await fetchJsonWithTimeout(url, {}, 5500);
    if (!data?.data?.length) return [];
    return data.data.slice(0, 4).map(a => {
        const isPublic = Boolean(a.is_public_domain && a.image_id);
        return {
            id: `aic-${a.id}`,
            medium: 'art',
            title: a.title,
            creator: a.artist_title || 'Unknown Artist',
            year: a.date_end || null,
            subLabel: `${a.medium_display || a.classification_title || 'Artwork'} · Art Institute of Chicago`,
            movement: a.style_title || '',
            tags: [...(a.term_titles || []).slice(0, 5), a.style_title, a.classification_title].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: a.style_title ? `${a.style_title} work (${a.date_display || a.date_end || 'Archival'}) in the Art Institute of Chicago.` : `Held in the Art Institute of Chicago collection (${a.date_display || 'Archival'}).`,
            imageUrl: isPublic ? `https://www.artic.edu/iiif/2/${a.image_id}/full/843,/0/default.jpg` : '',
            plaqueOnly: !isPublic,
            plaqueNote: isPublic ? '' : 'Protected museum artwork — displayed as an archival gallery plaque with direct catalog link.',
            museumUrl: `https://www.artic.edu/artworks/${a.id}`,
            sourceLabel: 'Art Institute'
        };
    });
}

async function searchWikipediaFilmOrArtClient(query, mediumHint = 'film') {
    const suffix = mediumHint === 'film' ? ' film' : (mediumHint === 'art' ? ' painting' : '');
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query + suffix)}&srlimit=3&format=json&origin=*`;
    const data = await fetchJsonWithTimeout(searchUrl, {}, 5500);
    const hits = data?.query?.search || [];
    if (!hits.length) return [];

    const enriched = await Promise.all(hits.slice(0, 2).map(async h => {
        const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(h.title.replace(/ /g, '_'))}`;
        const sum = await fetchJsonWithTimeout(summaryUrl, {}, 4500);
        if (!sum || sum.type === 'disambiguation') return null;

        const desc = String(sum.description || '');
        const extract = String(sum.extract || '');
        const yearMatch = (desc + ' ' + extract).match(/\b(1[5-9]\d{2}|20[0-2]\d)\b/);
        const inferredYear = yearMatch ? Number(yearMatch[1]) : null;
        const isArt = mediumHint === 'art' || /painting|sculpture|artwork|mural|print|photograph/i.test(desc);

        return {
            id: `wiki-${sum.pageid || h.pageid}`,
            medium: isArt ? 'art' : 'film',
            title: sum.title.replace(/\s*\((?:\d{4}\s+)?(?:film|painting|novel|song|artwork)\)$/i, ''),
            creator: desc || (isArt ? 'Fine Art Catalog' : 'Cinema Catalog'),
            year: inferredYear,
            subLabel: desc || (isArt ? 'Visual Art · Archival Record' : 'Film · Encyclopedia Record'),
            tags: desc.toLowerCase().split(/[\s,/]+/).filter(t => t.length > 3).slice(0, 5),
            essence: extract ? extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : 'Resolved live from Wikipedia archival summary.',
            imageUrl: sum.thumbnail?.source || '',
            plaqueOnly: isArt && !sum.thumbnail?.source,
            externalUrl: sum.content_urls?.desktop?.page || '',
            museumUrl: isArt ? (sum.content_urls?.desktop?.page || '') : '',
            sourceLabel: 'Wikipedia Catalog'
        };
    }));

    return enriched.filter(Boolean);
}

/**
 * Unified Search across Curated Graph + Edge Function (or local keyless catalogs)
 */
export async function searchWorks(query, mediumFilter = 'all') {
    const trimmed = String(query || '').trim();
    if (trimmed.length < 2) return [];

    const localAnchors = searchCuratedAnchors(trimmed, mediumFilter);

    // 1. Try Cloudflare Pages Function if online or unknown
    if (edgeApiStatus !== 'local-only') {
        const edgeUrl = `/api/pairing-search?q=${encodeURIComponent(trimmed)}&medium=${encodeURIComponent(mediumFilter)}`;
        const edgeRes = await fetchJsonWithTimeout(edgeUrl, {}, 6500);
        if (edgeRes && edgeRes.ok && Array.isArray(edgeRes.results)) {
            edgeApiStatus = 'online';
            return mergeDeduplicatedResults(localAnchors, edgeRes.results);
        }
        if (edgeApiStatus === 'unknown') edgeApiStatus = 'local-only';
    }

    // 2. Local Keyless Fallback (runs live in any static browser preview)
    const tasks = [];
    if (mediumFilter === 'all' || mediumFilter === 'book') tasks.push(searchOpenLibraryClient(trimmed));
    if (mediumFilter === 'all' || mediumFilter === 'music') tasks.push(searchItunesMusicClient(trimmed));
    if (mediumFilter === 'all' || mediumFilter === 'art') tasks.push(searchArtInstituteClient(trimmed));
    if (mediumFilter === 'all' || mediumFilter === 'film') tasks.push(searchWikipediaFilmOrArtClient(trimmed, 'film'));
    if (mediumFilter === 'art') tasks.push(searchWikipediaFilmOrArtClient(trimmed, 'art'));

    const settled = await Promise.all(tasks);
    const liveResults = settled.flat();
    return mergeDeduplicatedResults(localAnchors, liveResults);
}

function mergeDeduplicatedResults(anchors, liveList) {
    const out = [];
    const seen = new Set();
    for (const item of [...anchors, ...liveList]) {
        if (!item?.title) continue;
        const key = `${item.medium}::${item.title.toLowerCase().replace(/[^a-z0-9]/g, '')}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(item);
    }
    return out.slice(0, 12);
}

// ---------------------------------------------------------------------------
// Live Card Hydration (fills real covers, posters, CC0 paintings & 30s audio!)
// ---------------------------------------------------------------------------
export async function hydrateWorkMedia(work) {
    if (!work) return work;
    const cacheKey = work.id || `${work.medium}::${work.title}`;
    if (HYDRATION_CACHE.has(cacheKey)) {
        return { ...work, ...HYDRATION_CACHE.get(cacheKey) };
    }

    const patch = {};

    // Books: deterministic Open Library cover URL by ISBN if no image yet
    if (work.medium === 'book' && !work.imageUrl && work.openLibraryIsbn) {
        patch.imageUrl = `https://covers.openlibrary.org/b/isbn/${work.openLibraryIsbn}-L.jpg?default=false`;
    }

    // Music: fetch playable 30s preview + high-res sleeve from keyless iTunes Search
    if (work.medium === 'music' && (!work.previewUrl || !work.imageUrl)) {
        const q = work.itunesQuery || `${work.creator} ${work.title}`;
        const data = await fetchJsonWithTimeout(
            `https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=2`,
            {},
            4500
        );
        const hit = data?.results?.[0];
        if (hit) {
            if (!work.imageUrl && hit.artworkUrl100) {
                patch.imageUrl = hit.artworkUrl100.replace('100x100bb', '600x600bb');
            }
            if (!work.previewUrl && hit.previewUrl) {
                patch.previewUrl = hit.previewUrl;
            }
            if (!work.externalUrl && hit.trackViewUrl) {
                patch.externalUrl = hit.trackViewUrl;
            }
        }
    }

    // Films (or Books/Art still missing imagery): Wikipedia REST Summary thumbnail (keyless & CORS-safe)
    if (!work.plaqueOnly && !work.imageUrl && !patch.imageUrl && work.wikiTitle) {
        const sum = await fetchJsonWithTimeout(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${work.wikiTitle}`,
            {},
            4500
        );
        if (sum?.thumbnail?.source) {
            patch.imageUrl = sum.thumbnail.source;
        }
        if (!work.externalUrl && sum?.content_urls?.desktop?.page) {
            patch.externalUrl = sum.content_urls.desktop.page;
        }
    }

    // Art with aicId & not plaqueOnly: Art Institute IIIF URL
    if (work.medium === 'art' && !work.plaqueOnly && !work.imageUrl && !patch.imageUrl && work.aicId) {
        const data = await fetchJsonWithTimeout(
            `https://api.artic.edu/api/v1/artworks/${work.aicId}?fields=id,image_id,is_public_domain`,
            {},
            4500
        );
        const art = data?.data;
        if (art?.is_public_domain && art?.image_id) {
            patch.imageUrl = `https://www.artic.edu/iiif/2/${art.image_id}/full/843,/0/default.jpg`;
        }
    }

    HYDRATION_CACHE.set(cacheKey, patch);
    return { ...work, ...patch };
}

// ---------------------------------------------------------------------------
// 3-Layer Board Fetcher (Layer 1 Anchor / KV → Layer 2 Workers AI → Layer 3 Fallback)
// ---------------------------------------------------------------------------
export async function fetchPairingBoard(seedWork, lens = 'echo', customDna = null) {
    const isCustomTuned = Boolean(customDna);
    const knownAnchor = ANCHOR_BY_ID.get(seedWork.id);

    // Custom "Tune the Room" adjustments run instantaneously client-side against the full graph
    if (isCustomTuned) {
        const board = buildBoardFromPool(seedWork, lens, [], customDna);
        return {
            ...board,
            engineLayer: 'Custom Room Tuning · 8-Axis DNA',
            engineLayerCode: 'custom',
            cached: false
        };
    }

    // Layer 1 Fast Path for curated anchors (instant 0ms response, 0 Neurons)
    if (knownAnchor && !seedWork.forceEdgeRefresh) {
        const board = buildBoardFromPool(knownAnchor, lens, []);
        return {
            ...board,
            engineLayer: edgeApiStatus === 'online'
                ? 'Layer 1 · Curated DNA Anchor Graph (0 Neurons)'
                : 'Layer 1 · Curated DNA Anchor Graph (Local Mode)',
            engineLayerCode: 'layer1-anchor',
            cached: true
        };
    }

    // Layer 2 & 3 on Cloudflare Pages Edge Function (/api/pairing-board)
    if (edgeApiStatus !== 'local-only') {
        const res = await fetchJsonWithTimeout('/api/pairing-board', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ seed: seedWork, lens })
        }, 14000);

        if (res && res.ok && res.quadrants) {
            edgeApiStatus = 'online';
            // Merge edge results with anchor graph backup runners-up so "Swap Alternative" always has 3-4 deep choices
            const localBackup = buildBoardFromPool(res.seed || seedWork, lens, []);
            const mergedQuadrants = {};
            for (const m of ['book', 'film', 'music', 'art']) {
                const edgeList = Array.isArray(res.quadrants[m]) ? res.quadrants[m] : [];
                const seen = new Set(edgeList.map(x => (x.title || '').toLowerCase()));
                const extras = (localBackup.quadrants[m] || []).filter(x => !seen.has((x.title || '').toLowerCase()));
                mergedQuadrants[m] = [...edgeList, ...extras].slice(0, 4);
            }
            return {
                seed: { ...(res.seed || seedWork), dna: normalizeDna((res.seed || seedWork).dna) },
                lens,
                quadrants: mergedQuadrants,
                engineLayer: res.engineLayer || 'Layer 2 · Cloudflare Workers AI + Live Catalogs',
                engineLayerCode: res.engineLayerCode || 'layer2-ai',
                cached: Boolean(res.cached)
            };
        }
    }

    // Layer 3 Local Keyless Fallback: project typed/external seed onto 8 DNA axes + pair live
    const enrichedSeed = {
        ...seedWork,
        dna: normalizeDna(projectTextToDna(seedWork))
    };
    const board = buildBoardFromPool(enrichedSeed, lens, []);
    return {
        ...board,
        engineLayer: 'Layer 3 · Open Catalog DNA Projection (Local Keyless)',
        engineLayerCode: 'layer3-local',
        cached: false
    };
}
