/**
 * Unified 3-Layer Pairing API Client & Multi-Provider Keyless Search/Hydration Engine (v1.2)
 *
 * Production (Cloudflare Pages):
 *   Uses /api/pairing-search (Deezer + MusicBrainz + Open Library + Google Books + TMDB Multi +
 *   iTunes Movie/TV + Art Institute + The Met + Global Wikipedia Art) and /api/pairing-board,
 *   supplemented by browser iTunes JSONP for reliable 30s audio previews & artist hits.
 * Local Static Preview (python3 -m http.server):
 *   Runs Layer 1 (80 Curated Anchors) + full keyless client search across all 4 mediums:
 *   iTunes JSONP (Artists, Songs, Movies, TV), MusicBrainz Artists, Open Library (edition-ranked
 *   & noise-filtered), Google Books, Art Institute of Chicago, and Global Wikipedia Art/Cinema.
 */

import { ANCHOR_WORKS, ANCHOR_BY_ID } from '../data/anchor-graph.js';
import { buildBoardFromPool, projectTextToDna, normalizeDna, isFlatDefaultDna, extractDnaBridges, buildSignalsReadout, normalizePaletteSwatches } from './dnaEngine.js';

const HYDRATION_CACHE = new Map();
const SEARCH_CACHE = new Map();
const SEARCH_CACHE_TTL_MS = 5 * 60 * 1000;

const BOOK_NOISE_RE = /\b(study guide|summary of|cliffsnotes|sparknotes|bookcaps|workbook|coloring book|trivia quiz|test prep|flashcards|lesson plans|supersummary|litcharts|reading guide|development of the|rediscovering|handbook of|companion to|critical essays|literary criticism|history of .* film|introduction to|perspectives on|theory of|analysis of|encyclopedia of)\b/i;
const FINE_ART_TYPES_RE = /\b(painting|print|drawing|watercolor|photograph|sculpture|mural|fresco|etching|woodblock|lithograph|collage|pastel|mixed media|installation)\b/i;
const DECORATIVE_NOISE_RE = /\b(fragment|sherd|coin|snuff bottle|teapot|saucer|spoon|button|textile sample|costume|furniture|armor|weapon)\b/i;
const WIKI_ART_CATEGORY_REJECT_RE = /\b(style of|art movement|painting produced in|western painting|eastern painting|history of|list of|genre of|type of|form of|visual arts|painting in|art of|school of painting)\b/i;
const WIKI_ART_DESC_RE = /\b(painting by|oil on canvas|oil painting|watercolor by|mural by|fresco by|sculpture by|woodblock print|print by|photograph by|artwork by|painter|sculptor|visual artist|printmaker|photographer|illustrator|street artist|contemporary artist)\b/i;
const WIKI_FILM_DESC_RE = /\b(film|movie|television series|tv series|miniseries|anime|animated|documentary|sitcom|drama series|thriller|sci-fi|filmmaker|film director)\b/i;

let edgeApiStatus = 'unknown'; // 'unknown' | 'online' | 'local-only'
let jsonpSeq = 0;

function normalizeText(str = '') {
    return String(str)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6000) {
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

/**
 * Browser-side iTunes JSONP loader — runs from the visitor's own IP so it avoids
 * Cloudflare shared-IP throttling and browser CORS blocks.
 */
function fetchItunesJsonp(paramsObj, timeoutMs = 4500) {
    if (typeof document === 'undefined') return Promise.resolve(null);
    return new Promise(resolve => {
        const cbName = `__ptItunesCb_${Date.now()}_${++jsonpSeq}`;
        const params = new URLSearchParams({ ...paramsObj, country: 'us', callback: cbName });
        const script = document.createElement('script');
        let settled = false;

        const cleanup = (val) => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            try { delete window[cbName]; } catch { window[cbName] = undefined; }
            if (script.parentNode) script.parentNode.removeChild(script);
            resolve(val);
        };

        const timer = window.setTimeout(() => cleanup(null), timeoutMs);
        window[cbName] = (data) => cleanup(data || null);
        script.onerror = () => cleanup(null);
        script.async = true;
        script.src = `https://itunes.apple.com/search?${params.toString()}`;
        document.head.appendChild(script);
    });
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
        deezerEnabled: false,
        listenBrainzEnabled: true
    };
}

export function getEdgeStatus() {
    return edgeApiStatus;
}

// ---------------------------------------------------------------------------
// Relevance Scoring & Balanced Cross-Medium Merger
// ---------------------------------------------------------------------------
function scoreSearchRelevance(item, rawQuery) {
    const q = normalizeText(rawQuery);
    if (!q || !item?.title) return 0;

    const title = normalizeText(item.title);
    const creator = normalizeText(item.creator || '');
    const tokens = q.split(' ').filter(Boolean);
    const hay = `${title} ${creator} ${normalizeText(item.movement || '')} ${(item.tags || []).map(normalizeText).join(' ')}`;

    let score = 0;

    if (title === q) score += 115;
    else if (title.startsWith(q)) score += 78;
    else if (title.includes(q)) score += 50;

    if (creator === q) score += 98;
    else if (creator.startsWith(q)) score += 68;
    else if (creator.includes(q)) score += 44;

    if (item.entityKind === 'artist' && (title === q || title.startsWith(q))) {
        score += 24;
    }

    if (tokens.length > 0) {
        let matched = 0;
        for (const tok of tokens) {
            if (hay.includes(tok)) matched++;
        }
        if (matched === tokens.length) score += 36;
        else score += Math.round((matched / tokens.length) * 20);
    }

    if (item.sourceLabel === 'Curated Anchor') score += 12;
    score += Math.max(0, Math.min(24, Number(item._popBoost || 0)));
    if (item.imageUrl) score += 6;

    return score;
}

function mergeAndBalanceResults(anchors, liveList, rawQuery, mediumFilter = 'all') {
    const combined = [...anchors, ...liveList];
    const scored = [];
    const seen = new Set();

    for (const raw of combined) {
        if (!raw?.title || !raw?.medium) continue;
        if (mediumFilter !== 'all' && raw.medium !== mediumFilter) continue;

        const kind = raw.entityKind || 'work';
        const key = `${raw.medium}::${kind}::${normalizeText(raw.title)}::${kind === 'artist' ? '' : normalizeText(raw.creator || '').slice(0, 18)}`;
        if (seen.has(key)) continue;
        seen.add(key);

        const relScore = scoreSearchRelevance(raw, rawQuery);
        if (relScore < 18) continue;

        const clean = { ...raw, _relScore: relScore };
        delete clean._popBoost;
        scored.push(clean);
    }

    scored.sort((a, b) => b._relScore - a._relScore);

    if (mediumFilter !== 'all') {
        return scored.slice(0, 12).map(({ _relScore, ...rest }) => rest);
    }

    // Reserve up to 3 top relevant slots per medium in "All Mediums" so no medium starves another
    const maxTotal = 14;
    const byMed = { music: [], book: [], film: [], art: [] };
    for (const item of scored) {
        if (byMed[item.medium]) byMed[item.medium].push(item);
    }

    const picked = [];
    const pickedIds = new Set();

    for (let rank = 0; rank < 3; rank++) {
        const round = [];
        for (const m of ['music', 'book', 'film', 'art']) {
            if (byMed[m][rank]) round.push(byMed[m][rank]);
        }
        round.sort((a, b) => b._relScore - a._relScore);
        for (const item of round) {
            if (picked.length < maxTotal && !pickedIds.has(item.id)) {
                pickedIds.add(item.id);
                picked.push(item);
            }
        }
    }

    for (const item of scored) {
        if (picked.length >= maxTotal) break;
        if (!pickedIds.has(item.id)) {
            pickedIds.add(item.id);
            picked.push(item);
        }
    }

    picked.sort((a, b) => b._relScore - a._relScore);
    return picked.map(({ _relScore, ...rest }) => rest);
}

// ---------------------------------------------------------------------------
// Curated Layer 1 Anchor Search (accent-insensitive)
// ---------------------------------------------------------------------------
function searchCuratedAnchors(query, mediumFilter = 'all') {
    const q = normalizeText(query);
    if (!q) return [];
    const tokens = q.split(' ').filter(Boolean);

    return ANCHOR_WORKS
        .filter(w => mediumFilter === 'all' || w.medium === mediumFilter)
        .map(w => {
            const hay = normalizeText(`${w.title} ${w.creator} ${w.movement || ''} ${(w.tags || []).join(' ')}`);
            let score = 0;
            const normT = normalizeText(w.title);
            const normC = normalizeText(w.creator);
            if (normT === q) score += 100;
            else if (normT.startsWith(q)) score += 70;
            else if (normT.includes(q)) score += 45;
            if (normC === q) score += 80;
            else if (normC.includes(q)) score += 42;
            for (const tok of tokens) {
                if (hay.includes(tok)) score += 12;
            }
            return { work: w, score };
        })
        .filter(x => x.score >= 24)
        .sort((a, b) => b.score - a.score)
        .slice(0, 6)
        .map(x => ({
            ...x.work,
            entityKind: x.work.medium === 'music' ? 'song' : (x.work.medium === 'art' ? 'artwork' : x.work.medium),
            sourceLabel: 'Curated Anchor'
        }));
}

// ---------------------------------------------------------------------------
// Local Keyless Client Providers (Work identically in local preview & as fallback)
// ---------------------------------------------------------------------------
async function searchItunesMusicClient(query, focused = false) {
    const [artistRes, songRes] = await Promise.all([
        fetchItunesJsonp({ term: query, media: 'music', entity: 'musicArtist', limit: focused ? '6' : '4' }),
        fetchItunesJsonp({ term: query, media: 'music', entity: 'song', limit: focused ? '6' : '4' })
    ]);

    const out = [];

    // 1. Musical Artists (first-class seeds!)
    for (const a of (artistRes?.results || [])) {
        if (!a?.artistName) continue;
        out.push({
            id: `itunes-artist-${a.artistId}`,
            medium: 'music',
            entityKind: 'artist',
            badgeLabel: 'ARTIST',
            title: a.artistName,
            creator: a.primaryGenreName ? `${a.primaryGenreName} Artist` : 'Musical Artist',
            year: null,
            subLabel: `${a.primaryGenreName || 'Music'} · Artist Catalog`,
            tags: [a.primaryGenreName, a.artistName].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: `Explore the sonic world, influences, and cross-media pairings around ${a.artistName}.`,
            imageUrl: '',
            itunesQuery: a.artistName,
            externalUrl: a.artistLinkUrl || '',
            sourceLabel: 'Apple Music Artist',
            _popBoost: 15
        });
    }

    // 2. Songs / Tracks (with 30s audio preview!)
    for (const r of (songRes?.results || [])) {
        if (!r?.trackName) continue;
        out.push({
            id: `itunes-${r.trackId}`,
            medium: 'music',
            entityKind: 'song',
            badgeLabel: 'SONG',
            title: r.trackName,
            creator: r.artistName,
            year: r.releaseDate ? Number(String(r.releaseDate).slice(0, 4)) : null,
            subLabel: `${r.primaryGenreName || 'Music'} · ${r.collectionName || 'Single'}`,
            tags: [r.primaryGenreName, r.artistName].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: `From ${r.collectionName || 'the catalog'} (${r.primaryGenreName || 'Music'}) with playable 30-second audio preview.`,
            imageUrl: r.artworkUrl100 ? r.artworkUrl100.replace('100x100bb', '600x600bb') : '',
            previewUrl: r.previewUrl || '',
            externalUrl: r.trackViewUrl || '',
            sourceLabel: 'iTunes Track',
            _popBoost: 12
        });
    }

    return out;
}

async function searchMusicBrainzClient(query, limit = 4) {
    const url = `https://musicbrainz.org/ws/2/artist/?query=${encodeURIComponent(query)}&limit=${limit}&fmt=json`;
    const data = await fetchJsonWithTimeout(url, {}, 4800);
    const artists = Array.isArray(data?.artists) ? data.artists : [];
    return artists
        .filter(a => a?.name && Number(a.score || 0) >= 65)
        .map(a => {
            const tags = (a.tags || []).slice(0, 5).map(t => String(t.name || '').toLowerCase()).filter(Boolean);
            const disamb = a.disambiguation ? ` · ${a.disambiguation}` : '';
            return {
                id: `mb-artist-${a.id}`,
                mbid: a.id,
                medium: 'music',
                entityKind: 'artist',
                badgeLabel: 'ARTIST',
                title: a.name,
                creator: a.country ? `Musical Artist (${a.country})` : 'Musical Artist',
                year: null,
                subLabel: `${a.type || 'Artist'}${disamb}`,
                tags: [...tags, a.name.toLowerCase()],
                essence: tags.length
                    ? `${a.type || 'Musical artist'} associated with ${tags.slice(0, 3).join(', ')}.`
                    : `${a.type || 'Musical artist'} verified in MusicBrainz.`,
                imageUrl: '',
                itunesQuery: a.name,
                externalUrl: `https://musicbrainz.org/artist/${a.id}`,
                sourceLabel: 'MusicBrainz',
                _popBoost: Math.min(16, Math.round((Number(a.score || 70) - 55) * 0.35))
            };
        });
}

async function searchOpenLibraryClient(query, limit = 6) {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${Math.max(10, limit * 2)}&fields=key,title,author_name,first_publish_year,cover_i,subject,subject_place,subject_time,subject_person,number_of_pages_median,first_sentence,isbn,edition_count`;
    const data = await fetchJsonWithTimeout(url, {}, 5200);
    if (!data?.docs?.length) return [];

    const wantsGuide = BOOK_NOISE_RE.test(query);
    return data.docs
        .filter(d => d?.title && (wantsGuide || !BOOK_NOISE_RE.test(d.title)))
        .map(d => {
            const idSlug = (d.key || d.title).replace(/[^a-z0-9]/gi, '-').toLowerCase();
            const subjects = (d.subject || []).slice(0, 6);
            const editions = Number(d.edition_count || 1);
            return {
                id: `ol-${idSlug}`,
                medium: 'book',
                entityKind: 'book',
                badgeLabel: 'BOOK',
                title: d.title,
                creator: (d.author_name && d.author_name[0]) || 'Unknown Author',
                year: d.first_publish_year || null,
                subLabel: subjects[0] ? `Book · ${subjects[0]}` : 'Book · Open Library',
                tags: subjects.map(s => String(s).toLowerCase()),
                essence: subjects.length ? `Explores ${subjects.slice(0, 3).join(', ').toLowerCase()}.` : 'Resolved live from the Open Library catalog.',
                imageUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '',
                externalUrl: d.key ? `https://openlibrary.org${d.key}` : '',
                sourceLabel: 'Open Library',
                _popBoost: Math.min(22, Math.round(Math.log10(editions + 1) * 9.5) + (d.cover_i ? 4 : 0))
            };
        });
}

async function searchGoogleBooksClient(query, limit = 4) {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&printType=books&maxResults=${limit + 2}`;
    const data = await fetchJsonWithTimeout(url, {}, 4800);
    const items = Array.isArray(data?.items) ? data.items : [];
    const wantsGuide = BOOK_NOISE_RE.test(query);

    return items
        .map(v => v?.volumeInfo)
        .filter(info => info?.title && (wantsGuide || !BOOK_NOISE_RE.test(info.title)))
        .slice(0, limit)
        .map((info, idx) => {
            const thumb = (info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '').replace(/^http:/, 'https:');
            const cats = Array.isArray(info.categories) ? info.categories : [];
            const yearMatch = String(info.publishedDate || '').match(/\b(1[5-9]\d{2}|20[0-2]\d)\b/);
            return {
                id: `gb-${normalizeText(info.title).replace(/\s+/g, '-').slice(0, 32)}-${idx}`,
                medium: 'book',
                entityKind: 'book',
                badgeLabel: 'BOOK',
                title: info.title,
                creator: Array.isArray(info.authors) && info.authors.length ? info.authors[0] : 'Unknown Author',
                year: yearMatch ? Number(yearMatch[1]) : null,
                subLabel: cats[0] ? `Book · ${cats[0]}` : 'Book · Google Books',
                tags: cats.map(c => String(c).toLowerCase()),
                essence: info.description
                    ? String(info.description).replace(/<[^>]+>/g, '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 220)
                    : 'Verified in Google Books.',
                imageUrl: thumb,
                externalUrl: info.infoLink || '',
                sourceLabel: 'Google Books',
                _popBoost: thumb ? 13 : 8
            };
        });
}

async function searchItunesFilmsClient(query, focused = false) {
    const [movieRes, tvRes] = await Promise.all([
        fetchItunesJsonp({ term: query, media: 'movie', entity: 'movie', limit: focused ? '6' : '4' }),
        fetchItunesJsonp({ term: query, media: 'tvShow', entity: 'tvSeason', limit: focused ? '3' : '2' })
    ]);

    const out = [];
    for (const m of (movieRes?.results || [])) {
        if (!m?.trackName) continue;
        out.push({
            id: `it-film-${m.trackId}`,
            runtimeMin: m.trackTimeMillis ? Math.round(Number(m.trackTimeMillis) / 60000) : null,
            contentRating: m.contentAdvisoryRating || '',
            medium: 'film',
            entityKind: 'film',
            badgeLabel: 'FILM',
            title: m.trackName,
            creator: m.artistName || 'Feature Film',
            year: m.releaseDate ? Number(String(m.releaseDate).slice(0, 4)) : null,
            subLabel: `${m.primaryGenreName || 'Film'} · Feature Film`,
            tags: [m.primaryGenreName, m.artistName].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: (m.shortDescription || m.longDescription || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') || `Directed by ${m.artistName || 'featured filmmaker'}.`,
            imageUrl: m.artworkUrl100 ? m.artworkUrl100.replace('100x100bb', '600x600bb') : '',
            externalUrl: m.trackViewUrl || '',
            sourceLabel: 'Apple Film',
            _popBoost: 15
        });
    }

    for (const tv of (tvRes?.results || [])) {
        const showTitle = tv.artistName || tv.collectionName;
        if (!showTitle) continue;
        out.push({
            id: `it-tv-${tv.artistId || tv.collectionId}`,
            medium: 'film',
            entityKind: 'tv',
            badgeLabel: 'TV',
            title: showTitle,
            creator: `${tv.primaryGenreName || 'Television'} Series`,
            year: tv.releaseDate ? Number(String(tv.releaseDate).slice(0, 4)) : null,
            subLabel: `${tv.primaryGenreName || 'TV'} · Television Series`,
            tags: [tv.primaryGenreName, 'television'].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: (tv.longDescription || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') || 'Television series from the Apple TV catalog.',
            imageUrl: tv.artworkUrl100 ? tv.artworkUrl100.replace('100x100bb', '600x600bb') : '',
            externalUrl: tv.collectionViewUrl || tv.artistViewUrl || '',
            sourceLabel: 'Apple TV',
            _popBoost: 12
        });
    }
    return out;
}

async function searchArtInstituteClient(query, limit = 4) {
    const fields = 'id,title,artist_title,date_end,date_display,image_id,is_public_domain,is_boosted,artwork_type_title,medium_display,style_title,style_titles,classification_title,term_titles,subject_titles,material_titles,technique_titles,color,colorfulness,dimensions_detail,description';
    const url = `https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(query)}&limit=${limit + 2}&fields=${fields}`;
    const data = await fetchJsonWithTimeout(url, {}, 5200);
    if (!data?.data?.length) return [];

    const wantsDecorative = DECORATIVE_NOISE_RE.test(query);

    return data.data
        .filter(a => {
            if (!a?.title) return false;
            if (wantsDecorative) return true;
            if (!a.artist_title && DECORATIVE_NOISE_RE.test(`${a.artwork_type_title || ''} ${a.classification_title || ''} ${a.title}`)) return false;
            return true;
        })
        .slice(0, limit)
        .map(a => {
            const isPublic = Boolean(a.is_public_domain && a.image_id);
            const typeStr = `${a.artwork_type_title || ''} ${a.classification_title || ''} ${a.medium_display || ''}`;
            let popBoost = 4;
            if (a.is_boosted) popBoost += 10;
            if (FINE_ART_TYPES_RE.test(typeStr)) popBoost += 7;
            if (isPublic) popBoost += 3;

            return {
                id: `aic-${a.id}`,
                aicId: a.id,
                artColorHsl: a.color && Number.isFinite(Number(a.color.l)) ? { h: Number(a.color.h), l: Number(a.color.l), s: Number(a.color.s) } : null,
                colorfulness: Number.isFinite(Number(a.colorfulness)) ? Number(a.colorfulness) : null,
                dimensionsCm: Array.isArray(a.dimensions_detail) && a.dimensions_detail[0] && (a.dimensions_detail[0].height_cm || a.dimensions_detail[0].width_cm)
                    ? { heightCm: Math.round(Number(a.dimensions_detail[0].height_cm || 0)), widthCm: Math.round(Number(a.dimensions_detail[0].width_cm || 0)), maxCm: Math.max(Number(a.dimensions_detail[0].height_cm || 0), Number(a.dimensions_detail[0].width_cm || 0)) }
                    : null,
                materials: [...(a.material_titles || []), ...(a.technique_titles || []), a.medium_display].filter(Boolean).slice(0, 6).map(String),
                medium: 'art',
                entityKind: 'artwork',
                badgeLabel: 'ART',
                title: a.title,
                creator: a.artist_title || 'Art Institute Collection',
                year: a.date_end || null,
                subLabel: `${a.artwork_type_title || a.medium_display || 'Artwork'} · Art Institute of Chicago`,
                movement: a.style_title || '',
                tags: [...(a.term_titles || []).slice(0, 5), a.style_title, a.artwork_type_title].filter(Boolean).map(s => String(s).toLowerCase()),
                essence: a.style_title ? `${a.style_title} work (${a.date_display || a.date_end || 'Archival'}) in the Art Institute of Chicago.` : `Held in the Art Institute of Chicago collection (${a.date_display || 'Archival'}).`,
                imageUrl: isPublic ? `https://www.artic.edu/iiif/2/${a.image_id}/full/843,/0/default.jpg` : '',
                plaqueOnly: !isPublic,
                plaqueNote: isPublic ? '' : 'Protected museum artwork — displayed as an archival gallery plaque with direct catalog link.',
                museumUrl: `https://www.artic.edu/artworks/${a.id}`,
                sourceLabel: 'Art Institute',
                _popBoost: popBoost
            };
        });
}

async function searchWikipediaClient(query, mediumHint = 'art', limit = 3) {
    const queries = mediumHint === 'art' ? [query, `${query} painting`] : [`${query} film`, query];
    const seenTitles = new Set();
    const hits = [];

    for (const sq of queries) {
        if (hits.length >= limit + 2) break;
        const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(sq)}&srlimit=4&format=json&origin=*`;
        const data = await fetchJsonWithTimeout(searchUrl, {}, 4500);
        for (const h of (data?.query?.search || [])) {
            if (!seenTitles.has(h.title)) {
                seenTitles.add(h.title);
                hits.push(h);
            }
        }
    }
    if (!hits.length) return [];

    const enriched = await Promise.all(hits.slice(0, limit + 2).map(async h => {
        const summaryUrl = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(h.title.replace(/ /g, '_'))}`;
        const sum = await fetchJsonWithTimeout(summaryUrl, {}, 4200);
        if (!sum || sum.type === 'disambiguation') return null;

        const desc = String(sum.description || '');
        const extract = String(sum.extract || '');
        const combined = `${desc} ${extract.slice(0, 220)}`;

        if (mediumHint === 'art' && (WIKI_ART_CATEGORY_REJECT_RE.test(desc) || WIKI_ART_CATEGORY_REJECT_RE.test(sum.title || '') || !WIKI_ART_DESC_RE.test(combined))) return null;
        if (mediumHint === 'film' && !WIKI_FILM_DESC_RE.test(combined)) return null;

        const yearMatch = (desc + ' ' + extract).match(/\b(1[4-9]\d{2}|20[0-2]\d)\b/);
        const inferredYear = yearMatch ? Number(yearMatch[1]) : null;
        const isArt = mediumHint === 'art';
        const isVisualArtist = isArt && /\b(painter|sculptor|artist|printmaker|photographer|illustrator|architect)\b/i.test(desc) && !/\b(painting|sculpture|mural|fresco|artwork)\b/i.test(desc);
        const isTv = !isArt && /\b(television|tv series|miniseries|sitcom|anime)\b/i.test(desc);
        const byMatch = desc.match(/\bby\s+([A-Z][^,(]+)/);

        return {
            id: `wiki-${sum.pageid || h.pageid}`,
            medium: isArt ? 'art' : 'film',
            entityKind: isVisualArtist ? 'artist' : (isTv ? 'tv' : (isArt ? 'artwork' : 'film')),
            badgeLabel: isVisualArtist ? 'ARTIST' : (isTv ? 'TV' : (isArt ? 'ART' : 'FILM')),
            title: sum.title.replace(/\s*\((?:\d{4}\s+)?(?:film|TV series|painting|sculpture|artwork|artist|painter|novel|song)\)$/i, ''),
            creator: isVisualArtist ? (desc || 'Visual Artist') : (byMatch ? byMatch[1].trim() : (desc || (isArt ? 'Fine Art Catalog' : 'Cinema Catalog'))),
            year: isVisualArtist ? null : inferredYear,
            subLabel: desc || (isArt ? 'Visual Art · Global Archive' : 'Cinema · Global Archive'),
            tags: desc.toLowerCase().split(/[\s,\/]+/).filter(t => t.length > 3).slice(0, 5),
            essence: extract ? extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : 'Resolved live from Wikipedia archival summary.',
            imageUrl: sum.thumbnail?.source || '',
            plaqueOnly: isArt && !sum.thumbnail?.source,
            plaqueNote: isArt && !sum.thumbnail?.source ? 'Contemporary or protected artwork — displayed as an archival gallery plaque.' : '',
            externalUrl: sum.content_urls?.desktop?.page || '',
            museumUrl: isArt ? (sum.content_urls?.desktop?.page || '') : '',
            sourceLabel: isArt ? 'Global Art Archive' : 'Wikipedia Cinema',
            _popBoost: sum.thumbnail?.source ? 15 : 10
        };
    }));

    return enriched.filter(Boolean).slice(0, limit);
}

// ---------------------------------------------------------------------------
// Unified Search across Curated Graph + Edge Function + Browser JSONP Supplement
// ---------------------------------------------------------------------------
export async function searchWorks(query, mediumFilter = 'all') {
    const trimmed = String(query || '').trim();
    if (trimmed.length < 2) return [];

    const cacheKey = `${mediumFilter}::${normalizeText(trimmed)}`;
    const cached = SEARCH_CACHE.get(cacheKey);
    if (cached && (Date.now() - cached.ts) < SEARCH_CACHE_TTL_MS) {
        return cached.results;
    }

    const localAnchors = searchCuratedAnchors(trimmed, mediumFilter);
    const isFocused = mediumFilter !== 'all';

    // 1. Try Cloudflare Pages Edge Search (+ supplement Music with browser JSONP if Music filter is active)
    if (edgeApiStatus !== 'local-only') {
        const edgeUrl = `/api/pairing-search?q=${encodeURIComponent(trimmed)}&medium=${encodeURIComponent(mediumFilter)}`;
        const edgePromise = fetchJsonWithTimeout(edgeUrl, {}, 6500);
        // Run browser iTunes JSONP in parallel for Music so artists/songs ALWAYS appear even if upstream throttles
        const musicSupplementPromise = (mediumFilter === 'music' || mediumFilter === 'all')
            ? searchItunesMusicClient(trimmed, isFocused)
            : Promise.resolve([]);

        const [edgeRes, musicSupp] = await Promise.all([edgePromise, musicSupplementPromise]);
        if (edgeRes && edgeRes.ok && Array.isArray(edgeRes.results)) {
            edgeApiStatus = 'online';
            const merged = mergeAndBalanceResults(localAnchors, [...edgeRes.results, ...musicSupp], trimmed, mediumFilter);
            SEARCH_CACHE.set(cacheKey, { ts: Date.now(), results: merged });
            return merged;
        }
        if (edgeApiStatus === 'unknown') edgeApiStatus = 'local-only';
    }

    // 2. Full Keyless Local Search (runs live in local python http.server previews!)
    const tasks = [];
    if (mediumFilter === 'all' || mediumFilter === 'music') {
        tasks.push(searchItunesMusicClient(trimmed, isFocused));
        tasks.push(searchMusicBrainzClient(trimmed, isFocused ? 5 : 3));
    }
    if (mediumFilter === 'all' || mediumFilter === 'book') {
        tasks.push(searchOpenLibraryClient(trimmed, isFocused ? 8 : 4));
        tasks.push(searchGoogleBooksClient(trimmed, isFocused ? 5 : 3));
    }
    if (mediumFilter === 'all' || mediumFilter === 'film') {
        tasks.push(searchItunesFilmsClient(trimmed, isFocused));
        tasks.push(searchWikipediaClient(trimmed, 'film', isFocused ? 4 : 2));
    }
    if (mediumFilter === 'all' || mediumFilter === 'art') {
        tasks.push(searchArtInstituteClient(trimmed, isFocused ? 5 : 3));
        tasks.push(searchWikipediaClient(trimmed, 'art', isFocused ? 5 : 3));
    }

    const settled = await Promise.all(tasks);
    const liveResults = settled.flat();
    const merged = mergeAndBalanceResults(localAnchors, liveResults, trimmed, mediumFilter);
    SEARCH_CACHE.set(cacheKey, { ts: Date.now(), results: merged });
    return merged;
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

    // Music: fetch playable 30s preview + high-res sleeve via browser iTunes JSONP (unblocked!)
    if (work.medium === 'music' && (!work.previewUrl || !work.imageUrl)) {
        const q = work.itunesQuery || (work.entityKind === 'artist' ? work.title : `${work.creator} ${work.title}`);
        const data = await fetchItunesJsonp({ term: q, media: 'music', entity: 'song', limit: '3' }, 4200);
        const hit = data?.results?.find(r => r.previewUrl) || data?.results?.[0];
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

    // Films missing poster: try browser iTunes Movie JSONP first, then Wikipedia REST
    if (work.medium === 'film' && !work.imageUrl && !patch.imageUrl) {
        const mData = await fetchItunesJsonp({ term: work.tmdbQuery || work.title, media: 'movie', entity: 'movie', limit: '2' }, 4000);
        const mHit = mData?.results?.[0];
        if (mHit?.artworkUrl100) {
            patch.imageUrl = mHit.artworkUrl100.replace('100x100bb', '600x600bb');
        }
    }

    // Wikipedia REST Summary thumbnail (keyless & CORS-safe)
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
// Local Keyless Seed Enrichment (when running offline without Cloudflare Edge)
// ---------------------------------------------------------------------------
async function enrichSeedClientLocal(seed) {
    if (!seed?.title) return seed;
    const out = { ...seed, tags: Array.isArray(seed.tags) ? [...seed.tags] : [] };
    const hasRichText = out.essence && out.essence.length > 90 && !/Explore the sonic world|Paired directly from|Resolved live/i.test(out.essence);
    if (hasRichText && out.tags.length >= 3) return out;

    const tasks = [];
    if (out.medium === 'music') {
        const artistQ = out.entityKind === 'artist' ? out.title : (out.creator && out.creator !== 'User-Entered Title' ? out.creator : out.title);
        tasks.push(
            fetchJsonWithTimeout(`https://musicbrainz.org/ws/2/artist/?query=artist:${encodeURIComponent(artistQ)}&limit=1&fmt=json`, {}, 3600)
                .then(d => {
                    const a = d?.artists?.[0];
                    if (!a) return null;
                    const tags = (a.tags || []).sort((x, y) => Number(y.count || 0) - Number(x.count || 0)).slice(0, 6).map(t => String(t.name || '').toLowerCase()).filter(Boolean);
                    return { kind: 'mb', tags };
                })
        );
    }

    const wikiQ = out.medium === 'music' && out.entityKind === 'artist'
        ? `${out.title} musician`
        : `${out.title} ${out.medium === 'film' ? 'film' : (out.medium === 'book' ? 'novel' : '')}`.trim();

    tasks.push(
        fetchJsonWithTimeout(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(wikiQ)}&srlimit=1&format=json&origin=*`, {}, 3600)
            .then(async sr => {
                const hit = sr?.query?.search?.[0];
                if (!hit?.title) return null;
                const sum = await fetchJsonWithTimeout(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`, {}, 3600);
                if (!sum || sum.type === 'disambiguation') return null;
                return {
                    kind: 'wiki',
                    desc: String(sum.description || ''),
                    extract: String(sum.extract || ''),
                    thumb: sum.thumbnail?.source || ''
                };
            })
    );

    const settled = await Promise.all(tasks);
    for (const r of settled) {
        if (!r) continue;
        if (r.kind === 'mb') {
            for (const t of r.tags) {
                if (!out.tags.includes(t)) out.tags.push(t);
            }
            if (r.tags.length && /Artist Catalog|Deezer|Live 3-Layer/i.test(out.subLabel || '')) {
                out.subLabel = `${r.tags.slice(0, 3).join(' · ')} Artist`;
            }
        }
        if (r.kind === 'wiki') {
            const summary = r.extract ? r.extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '';
            if (summary && !hasRichText) out.essence = summary.slice(0, 260);
            if (r.desc && !out.movement) out.movement = r.desc;
            if (!out.imageUrl && r.thumb && !out.plaqueOnly) out.imageUrl = r.thumb;
            for (const w of r.desc.toLowerCase().split(/[\s,\/]+/).filter(x => x.length > 3).slice(0, 5)) {
                if (!out.tags.includes(w)) out.tags.push(w);
            }
        }
    }
    return out;
}

// ---------------------------------------------------------------------------
// 3-Layer Board Fetcher (Layer 1 Anchor / KV → Layer 2 Workers AI → Layer 3 Fallback)
// ---------------------------------------------------------------------------
export async function fetchPairingBoard(seedWork, lens = 'echo', customDna = null, excludeTitles = []) {
    const isCustomTuned = Boolean(customDna);
    const knownAnchor = ANCHOR_BY_ID.get(seedWork.id);

    if (isCustomTuned) {
        const board = buildBoardFromPool(seedWork, lens, [], customDna, excludeTitles);
        return {
            ...board,
            palette: normalizePaletteSwatches(null, board.seed?.dna, lens),
        engineLayer: 'Custom Room Tuning · 8-Axis DNA',
            engineLayerCode: 'custom',
            cached: false
        };
    }

    if (knownAnchor && !seedWork.forceEdgeRefresh) {
        const board = buildBoardFromPool(knownAnchor, lens, [], null, excludeTitles);
        return {
            ...board,
            engineLayer: edgeApiStatus === 'online'
                ? 'Layer 1 · Curated DNA Anchor Graph (0 Neurons)'
                : 'Layer 1 · Curated DNA Anchor Graph (Local Mode)',
            palette: normalizePaletteSwatches(null, board.seed?.dna, lens),
        engineLayerCode: 'layer1-anchor',
            cached: true
        };
    }

    if (edgeApiStatus !== 'local-only') {
        const sanitizedSeed = { ...seedWork };
        delete sanitizedSeed.dna;
        delete sanitizedSeed.rationale;
        delete sanitizedSeed.bridges;
        delete sanitizedSeed.matchScore;
        delete sanitizedSeed.lineageRel;

        const res = await fetchJsonWithTimeout('/api/pairing-board', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ seed: sanitizedSeed, lens, excludeTitles })
        }, 26000);

        if (res && res.ok && res.quadrants) {
            edgeApiStatus = 'online';
            const rawSeed = res.seed || seedWork;
            // Guard against any flat-50 DNA slipping through from an older cache or fallback
            const safeSeedDna = isFlatDefaultDna(rawSeed.dna)
                ? projectTextToDna(rawSeed)
                : normalizeDna(rawSeed.dna);
            const cleanSeed = { ...rawSeed, dna: safeSeedDna };

            const localBackup = buildBoardFromPool(cleanSeed, lens, [], null, excludeTitles);
            const mergedQuadrants = {};

            for (const m of ['book', 'film', 'music']) {
                const edgeList = Array.isArray(res.quadrants[m]) ? res.quadrants[m] : [];
                const cleanedEdge = edgeList.map(item => {
                    const itemDna = isFlatDefaultDna(item.dna) ? projectTextToDna(item) : normalizeDna(item.dna);
                    return {
                        ...item,
                        dna: itemDna,
                        bridges: Array.isArray(item.bridges) && item.bridges.length
                            ? item.bridges
                            : extractDnaBridges(safeSeedDna, itemDna, lens)
                    };
                });
                const seen = new Set(cleanedEdge.map(x => normalizeText(x.title || '')));
                const extras = (localBackup.quadrants[m] || []).filter(x => !seen.has(normalizeText(x.title || '')));
                mergedQuadrants[m] = [...cleanedEdge, ...extras].slice(0, 4);
            }

            return {
                seed: cleanSeed,
                lens,
                quadrants: mergedQuadrants,
                palette: normalizePaletteSwatches(res.palette, cleanSeed.dna, lens),
                aiStatus: res.aiStatus || '',
                engineLayer: res.engineLayer || 'Layer 2 · Cloudflare Workers AI + Live Catalogs',
                engineLayerCode: res.engineLayerCode || 'layer2-ai',
                cached: Boolean(res.cached)
            };
        }
    }

    // Local Keyless Mode (or Edge timeout fallback): strip any inherited pivot DNA & recompute fresh!
    const cleanLocalSeed = { ...seedWork };
    delete cleanLocalSeed.dna;
    delete cleanLocalSeed.rationale;
    delete cleanLocalSeed.bridges;
    delete cleanLocalSeed.matchScore;
    delete cleanLocalSeed.lineageRel;
    if (cleanLocalSeed.essence && /Related sonic neighbor|Echoes .* through a shared|Holds .* sensibility|Acts as a /i.test(cleanLocalSeed.essence)) {
        cleanLocalSeed.essence = '';
    }

    const enrichedLocal = await enrichSeedClientLocal(cleanLocalSeed);
    const localReadout = buildSignalsReadout(enrichedLocal);
    const enrichedSeed = {
        ...enrichedLocal,
        telemetryLabel: enrichedLocal.telemetryLabel || localReadout || '',
        dna: projectTextToDna(enrichedLocal, { forceRecompute: true })
    };
    const board = buildBoardFromPool(enrichedSeed, lens, [], null, excludeTitles);
    return {
        ...board,
        palette: normalizePaletteSwatches(null, enrichedSeed.dna, lens),
        engineLayer: 'Layer 3 · Open Catalog DNA Projection (Local Keyless)',
        engineLayerCode: 'layer3-local',
        cached: false
    };
}
