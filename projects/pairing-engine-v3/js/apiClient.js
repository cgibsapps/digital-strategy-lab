/**
 * The Pairing Engine v3 — API Client, Live Search, Media Hydration & Feedback Logger
 */

import { V3_STARTER_CORPUS } from '../data/starter-corpus.js';
import { normalizeText, runLocalFourStageEngine } from './v3EngineClient.js';

const HYDRATION_CACHE = new Map();
let edgeStatus = 'unknown'; // 'unknown' | 'online' | 'local-only'
let jsonpSeq = 0;

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 8000) {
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

function fetchItunesJsonp(paramsObj, timeoutMs = 4200) {
    if (typeof document === 'undefined') return Promise.resolve(null);
    return new Promise(resolve => {
        const cbName = `__ptV3Itunes_${Date.now()}_${++jsonpSeq}`;
        const params = new URLSearchParams({ ...paramsObj, country: 'us', callback: cbName });
        const script = document.createElement('script');
        let done = false;
        const finish = (val) => {
            if (done) return;
            done = true;
            window.clearTimeout(timer);
            try { delete window[cbName]; } catch { window[cbName] = undefined; }
            if (script.parentNode) script.parentNode.removeChild(script);
            resolve(val);
        };
        const timer = window.setTimeout(() => finish(null), timeoutMs);
        window[cbName] = (d) => finish(d || null);
        script.onerror = () => finish(null);
        script.async = true;
        script.src = `https://itunes.apple.com/search?${params.toString()}`;
        document.head.appendChild(script);
    });
}

export async function checkV3Health() {
    const data = await fetchJsonWithTimeout('/api/v3-recommend?health=1', {}, 3000);
    if (data && data.ok) {
        edgeStatus = 'online';
        return data;
    }
    edgeStatus = 'local-only';
    return {
        ok: false,
        mode: 'local-keyless',
        aiBound: false,
        vectorizeBound: false,
        d1Bound: false
    };
}

export async function searchSeeds(query, mediumFilter = 'all') {
    const trimmed = String(query || '').trim();
    if (trimmed.length < 2) return [];

    const normQ = normalizeText(trimmed);
    const localHits = V3_STARTER_CORPUS
        .filter(w => (mediumFilter === 'all' || w.medium === mediumFilter))
        .filter(w => normalizeText(`${w.title} ${w.creator} ${w.movement || ''} ${(w.tags || []).join(' ')}`).includes(normQ))
        .slice(0, 5)
        .map(w => ({ ...w, sourceLabel: 'Verified Corpus' }));

    if (edgeStatus !== 'local-only') {
        const res = await fetchJsonWithTimeout(
            `/api/pairing-search?q=${encodeURIComponent(trimmed)}&medium=${encodeURIComponent(mediumFilter)}`,
            {},
            6000
        );
        if (res && res.ok && Array.isArray(res.results)) {
            edgeStatus = 'online';
            // Filter out 'art' results since v3 focuses on Book · Film · Music + 5-Color Swatch
            const filtered = res.results.filter(r => ['book', 'film', 'music'].includes(r.medium));
            return dedupeResults([...localHits, ...filtered]);
        }
    }

    // Keyless local search fallback (Open Library + iTunes Songs/Artists/Movies)
    const tasks = [];
    if (mediumFilter === 'all' || mediumFilter === 'book') {
        tasks.push(
            fetchJsonWithTimeout(`https://openlibrary.org/search.json?q=${encodeURIComponent(trimmed)}&limit=5&fields=key,title,author_name,first_publish_year,cover_i,subject`, {}, 4500)
                .then(d => (d?.docs || []).filter(x => x.title && x.author_name?.[0]).slice(0, 4).map(x => ({
                    id: `ol-${String(x.key || x.title).replace(/[^a-z0-9]/gi, '-').toLowerCase()}`,
                    medium: 'book',
                    title: x.title,
                    creator: x.author_name[0],
                    year: x.first_publish_year || null,
                    tags: (x.subject || []).slice(0, 5).map(s => String(s).toLowerCase()),
                    imageUrl: x.cover_i ? `https://covers.openlibrary.org/b/id/${x.cover_i}-L.jpg` : '',
                    sourceLabel: 'Open Library'
                })))
        );
    }
    if (mediumFilter === 'all' || mediumFilter === 'music') {
        tasks.push(
            fetchItunesJsonp({ term: trimmed, media: 'music', entity: 'song', limit: '5' })
                .then(d => (d?.results || []).map(r => ({
                    id: `it-${r.trackId}`,
                    medium: 'music',
                    title: r.trackName,
                    creator: r.artistName,
                    year: r.releaseDate ? Number(String(r.releaseDate).slice(0, 4)) : null,
                    tags: [r.primaryGenreName, r.artistName].filter(Boolean).map(s => String(s).toLowerCase()),
                    imageUrl: r.artworkUrl100 ? r.artworkUrl100.replace('100x100bb', '600x600bb') : '',
                    previewUrl: r.previewUrl || '',
                    sourceLabel: 'iTunes'
                })))
        );
    }
    if (mediumFilter === 'all' || mediumFilter === 'film') {
        tasks.push(
            fetchItunesJsonp({ term: trimmed, media: 'movie', entity: 'movie', limit: '4' })
                .then(d => (d?.results || []).map(m => ({
                    id: `it-film-${m.trackId}`,
                    medium: 'film',
                    title: m.trackName,
                    creator: m.artistName || '',
                    year: m.releaseDate ? Number(String(m.releaseDate).slice(0, 4)) : null,
                    tags: [m.primaryGenreName].filter(Boolean).map(s => String(s).toLowerCase()),
                    imageUrl: m.artworkUrl100 ? m.artworkUrl100.replace('100x100bb', '600x600bb') : '',
                    essence: (m.shortDescription || m.longDescription || '').slice(0, 220),
                    sourceLabel: 'Apple Film'
                })))
        );
    }

    const settled = await Promise.all(tasks);
    return dedupeResults([...localHits, ...settled.flat()]);
}

function dedupeResults(list) {
    const out = [];
    const seen = new Set();
    for (const item of list) {
        if (!item?.title) continue;
        const k = `${item.medium}::${normalizeText(item.title)}`;
        if (seen.has(k)) continue;
        seen.add(k);
        out.push(item);
    }
    return out.slice(0, 12);
}

export async function fetchV3Board({ seed, lens, discoverySpectrum, likedDocs, dislikedDocs, excludeTitles }) {
    if (edgeStatus !== 'local-only') {
        const res = await fetchJsonWithTimeout('/api/v3-recommend', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                seed,
                lens,
                discoverySpectrum,
                likedDocs,
                dislikedDocs,
                excludeTitles
            })
        }, 22000);

        if (res && res.ok && res.quadrants) {
            edgeStatus = 'online';
            return res;
        }
    }

    return runLocalFourStageEngine({
        seed,
        lens,
        discoverySpectrum,
        likedDocs,
        dislikedDocs,
        excludeTitles
    });
}

export async function sendV3Feedback(payload) {
    if (edgeStatus === 'local-only') {
        return { ok: true, persisted: false, mode: 'local-session' };
    }
    const res = await fetchJsonWithTimeout('/api/v3-feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
    }, 4500);
    return res || { ok: true, persisted: false, mode: 'session-only' };
}

export async function hydrateMedia(work) {
    if (!work) return work;
    const key = work.id || `${work.medium}::${work.title}`;
    if (HYDRATION_CACHE.has(key)) return { ...work, ...HYDRATION_CACHE.get(key) };

    const patch = {};
    if (work.medium === 'book' && !work.imageUrl && work.openLibraryIsbn) {
        patch.imageUrl = `https://covers.openlibrary.org/b/isbn/${work.openLibraryIsbn}-L.jpg?default=false`;
    }
    if (work.medium === 'music' && (!work.previewUrl || !work.imageUrl)) {
        const q = work.itunesQuery || `${work.creator || ''} ${work.title}`.trim();
        const data = await fetchItunesJsonp({ term: q, media: 'music', entity: 'song', limit: '3' });
        const hit = data?.results?.find(r => r.previewUrl) || data?.results?.[0];
        if (hit) {
            if (!work.imageUrl && hit.artworkUrl100) patch.imageUrl = hit.artworkUrl100.replace('100x100bb', '600x600bb');
            if (!work.previewUrl && hit.previewUrl) patch.previewUrl = hit.previewUrl;
        }
    }
    if (work.medium === 'film' && !work.imageUrl) {
        const data = await fetchItunesJsonp({ term: work.tmdbQuery || work.title, media: 'movie', entity: 'movie', limit: '2' });
        const hit = data?.results?.[0];
        if (hit?.artworkUrl100) patch.imageUrl = hit.artworkUrl100.replace('100x100bb', '600x600bb');
    }

    HYDRATION_CACHE.set(key, patch);
    return { ...work, ...patch };
}
