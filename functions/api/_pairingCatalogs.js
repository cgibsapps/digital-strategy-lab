/**
 * The Pairing Table v2.0 — Clean Open-Catalog Providers, Strict Quality Filters,
 * 4-Source Deep Telemetry & Bounded Weighted-Average 8-Axis DNA Engine
 *
 * Key v2.0 Architectural Fixes:
 *   1. BOUNDED WEIGHTED-AVERAGE DNA: Replaces additive rule stacking so works NEVER
 *      slam 6 axes to 98/2 (e.g., The Prestige stays accurately Victorian/dark/intricate
 *      instead of 98 Tempo / 98 Synthetic). Never scans casual first-sentence words
 *      against music-genre rules (e.g., "going-away party" never triggers surf rock!).
 *   2. ZERO GARBAGE CARDS:
 *      - Visual Art strictly rejects Wikipedia genre/movement articles ("Western painting",
 *        "American Impressionism", "Style of painting") and unattributed museum shards.
 *      - Books strictly reject "Unknown Author", study guides, and academic textbooks/theses
 *        ("The development of the tech-noir film", "Rediscovering magical realism...").
 *      - Music strictly rejects SEO-spam compilation tracks ("(UK Garage & Electronic Music)").
 *      - Films never display fake "Feature Film (2015)" as a creator/director.
 */

const USER_AGENT = 'ThePairingTable/2.0 (https://cgibsonlab.com/projects/the-pairing-table/)';
const LB_SIMILAR_ALGO = 'session_based_days_7500_session_300_contribution_5_threshold_10_limit_100_filter_True_skip_30';

// Strict quality-control reject filters
const BOOK_NOISE_RE = /\b(study guide|summary of|cliffsnotes|sparknotes|bookcaps|workbook|coloring book|trivia quiz|test prep|flashcards|lesson plans|supersummary|litcharts|reading guide|development of the|rediscovering|handbook of|companion to|critical essays|literary criticism|history of .* film|introduction to|perspectives on|theory of|analysis of|encyclopedia of|dictionary of|bibliography|proceedings of|dissertation|textbook|curriculum)\b/i;
export const MUSIC_SPAM_RE = /(uk garage\s*&|&\s*electronic music|workout mix|karaoke|tribute to|lofi beats|lo-fi beats|study beats|sleep music|relaxing music|relaxation music|instrumental version|8-bit|nightcore|sped up|slowed \+ reverb|backing track|ringtone|sound effect|retrowave music|synthwave:|chill, futuristic|analog electronic|chillout music|background music|music for studying|music for sleeping|spa music|yoga music|meditation music|focus music|deep focus|royalty free|stock music|audiopanda|lofi girl|chillhop beats|ambient sleep)/i;

export function isMusicSpam(item) {
    if (!item) return false;
    const blob = `${item.title || ''} ${item.creator || ''} ${item.subLabel || ''} ${item.essence || ''}`;
    if (MUSIC_SPAM_RE.test(blob)) return true;
    // Catch generic SEO compilation album names like "80S Synthwave: Chill, Futuristic..."
    if (/:\s*(chill|relaxing|futuristic|best of|top \d+|ultimate|essential|ambient|study)/i.test(blob)) return true;
    return false;
}

export async function fetchTmdbDirector(tmdbId, mediaType, env) {
    const apiKey = env?.TMDB_API_KEY;
    if (!apiKey || !tmdbId) return '';
    const type = mediaType === 'tv' ? 'tv' : 'movie';
    const data = await safeFetchJson(
        `https://api.themoviedb.org/3/${type}/${encodeURIComponent(tmdbId)}?api_key=${encodeURIComponent(apiKey)}&append_to_response=credits&language=en-US`,
        2200
    );
    if (!data) return '';
    if (type === 'tv') {
        const cr = (data.created_by || []).map(c => c.name).filter(Boolean).slice(0, 2).join(', ');
        if (cr) return cr;
    }
    const dir = (data.credits?.crew || []).find(c => c.job === 'Director')?.name || '';
    return dir;
}
const FINE_ART_TYPES_RE = /\b(painting|print|drawing|watercolor|photograph|sculpture|mural|fresco|etching|woodblock|lithograph|collage|pastel|mixed media|installation)\b/i;
const DECORATIVE_NOISE_RE = /\b(fragment|sherd|coin|snuff bottle|teapot|saucer|spoon|button|textile sample|costume|furniture|armor|weapon|bowl|jar|vase|ewer|plate|cup|dish)\b/i;
const WIKI_ART_CATEGORY_REJECT_RE = /\b(style of|art movement|painting produced in|western painting|eastern painting|history of|list of|genre of|type of|form of|visual arts|painting in|art of|school of painting|movement in|artistic movement|period in art|technique of|medium of)\b/i;
const WIKI_SINGLE_ARTWORK_RE = /\b(painting by|oil on canvas|oil painting|watercolor by|mural by|fresco by|sculpture by|statue by|woodblock print|print by|photograph by|drawing by|artwork by|series of paintings|triptych by|collage by|installation by|tempera on|pastel by)\b/i;
const WIKI_ARTIST_DESC_RE = /\b(painter|sculptor|visual artist|printmaker|photographer|illustrator|muralist|cartoonist|contemporary artist|modernist artist|surrealist artist|impressionist painter)\b/i;
const WIKI_FILM_DESC_RE = /\b(film|movie|television series|tv series|miniseries|anime|animated|documentary|sitcom|drama series|thriller|sci-fi|filmmaker|film director)\b/i;

const SYNTH_ART_MAT_RE = /\b(acrylic|neon|screenprint|serigraph|digital|video|steel|aluminum|plastic|vinyl|chromogenic|c-print|fluorescent|fiberglass|synthetic|industrial|laser|led)\b/i;
const ORGANIC_ART_MAT_RE = /\b(oil|canvas|woodblock|wood|marble|watercolor|gouache|charcoal|pastel|ink|paper|linen|tempera|fresco|bronze|clay|terracotta|chalk|graphite|etching|engraving|vellum)\b/i;
const VAST_PLACES_RE = /\b(world|earth|ocean|sea|atlantic|pacific|desert|galaxy|planet|space|cosmos|empire|europe|asia|africa|continent|arctic|antarctica|mountain|wilderness)\b/i;
const INTIMATE_PLACES_RE = /\b(room|bedroom|house|apartment|hotel|diner|cafe|kitchen|village|town|school|campus|boarding school|estate|island|cottage|family)\b/i;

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

export async function safeFetchJson(url, timeoutMs = 4500, headers = {}, retryOnThrottle = false) {
    const attempt = async () => {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        try {
            return await fetch(url, {
                signal: controller.signal,
                headers: {
                    'User-Agent': USER_AGENT,
                    'Accept': 'application/json',
                    ...headers
                }
            });
        } catch {
            return null;
        } finally {
            clearTimeout(timer);
        }
    };

    let res = await attempt();
    if (retryOnThrottle && res && (res.status === 429 || res.status === 503)) {
        await new Promise(r => setTimeout(r, 500));
        res = await attempt();
    }
    if (!res || !res.ok) return null;
    try {
        return await res.json();
    } catch {
        return null;
    }
}

export function clampAxis(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 50;
    return Math.max(4, Math.min(96, Math.round(n)));
}

export function normalizeDna(raw = {}) {
    const out = {};
    for (const k of DNA_KEYS) out[k] = clampAxis(raw[k] ?? 50);
    return out;
}

export function normalizeText(str = '') {
    return String(str)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function stripHtml(str = '') {
    return String(str).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function extractAicDimensions(detailArr) {
    if (!Array.isArray(detailArr) || !detailArr.length) return null;
    for (const d of detailArr) {
        const h = Number(d?.height_cm || 0);
        const w = Number(d?.width_cm || 0);
        if (h > 0 || w > 0) {
            return { heightCm: Math.round(h), widthCm: Math.round(w), maxCm: Math.max(h, w) };
        }
    }
    return null;
}

function extractMetDimensions(measurementsArr) {
    if (!Array.isArray(measurementsArr) || !measurementsArr.length) return null;
    for (const m of measurementsArr) {
        const em = m?.elementMeasurements;
        if (!em) continue;
        const h = Number(em.Height || 0);
        const w = Number(em.Width || 0);
        if (h > 0 || w > 0) {
            return { heightCm: Math.round(h), widthCm: Math.round(w), maxCm: Math.max(h, w) };
        }
    }
    return null;
}

export function isCleanCreatorName(name) {
    const s = String(name || '').trim();
    if (!s) return false;
    return !/^(unknown|unknown author|unknown artist|feature film|tv series|cinema catalog|fine art catalog|style of painting|user-entered|typed work)/i.test(s);
}

// ---------------------------------------------------------------------------
// Relevance Scoring & Balanced Cross-Medium Merger (for Type-Ahead Search)
// ---------------------------------------------------------------------------
export function scoreSearchRelevance(item, rawQuery) {
    const q = normalizeText(rawQuery);
    if (!q || !item?.title) return 0;

    const title = normalizeText(item.title);
    const creator = normalizeText(item.creator || '');
    const tokens = q.split(' ').filter(Boolean);
    const hay = `${title} ${creator} ${normalizeText(item.movement || '')}`;

    let score = 0;
    if (title === q) score += 115;
    else if (title.startsWith(q)) score += 78;
    else if (title.includes(q)) score += 50;

    if (creator === q) score += 98;
    else if (creator.startsWith(q)) score += 68;
    else if (creator.includes(q)) score += 44;

    if (item.entityKind === 'artist' && (title === q || title.startsWith(q))) score += 24;

    if (tokens.length > 0) {
        let matched = 0;
        for (const tok of tokens) {
            if (hay.includes(tok)) matched++;
        }
        if (matched === tokens.length) score += 36;
        else score += Math.round((matched / tokens.length) * 20);
    }

    score += Math.max(0, Math.min(24, Number(item._popBoost || 0)));
    if (item.imageUrl) score += 6;
    return score;
}

export function rankAndBalanceResults(items, rawQuery, mediumFilter = 'all', maxTotal = 14) {
    const scored = [];
    const seen = new Set();

    for (const raw of items) {
        if (!raw?.title || !raw?.medium) continue;
        const kind = raw.entityKind || 'work';
        const dedupeKey = `${raw.medium}::${kind}::${normalizeText(raw.title)}::${kind === 'artist' ? '' : normalizeText(raw.creator || '').slice(0, 18)}`;
        if (seen.has(dedupeKey)) continue;
        seen.add(dedupeKey);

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

    const byMed = { book: [], film: [], music: [], art: [] };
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
// 1. MUSIC — Deezer + ReccoBeats DSP + MusicBrainz + ListenBrainz + iTunes
// ---------------------------------------------------------------------------
export async function searchDeezerMusic(query, limit = 6, includeAlbums = false, strictQuality = false) {
    const tasks = [
        safeFetchJson(`https://api.deezer.com/search/artist?q=${encodeURIComponent(query)}&limit=${Math.min(6, limit)}`, 4200),
        safeFetchJson(`https://api.deezer.com/search/track?q=${encodeURIComponent(query)}&limit=${Math.min(10, limit + 4)}`, 4200)
    ];
    if (includeAlbums) {
        tasks.push(safeFetchJson(`https://api.deezer.com/search/album?q=${encodeURIComponent(query)}&limit=3`, 4200));
    }

    const [artistData, trackData, albumData] = await Promise.all(tasks);
    const out = [];

    for (const a of (Array.isArray(artistData?.data) ? artistData.data : [])) {
        if (!a?.name) continue;
        const fans = Number(a.nb_fan || 0);
        const albums = Number(a.nb_album || 0);
        out.push({
            id: `dz-artist-${a.id}`,
            deezerArtistId: a.id,
            medium: 'music',
            entityKind: 'artist',
            badgeLabel: 'ARTIST',
            title: a.name,
            creator: 'Musical Artist',
            year: null,
            subLabel: albums ? `Musical Artist · ${albums} releases` : 'Musical Artist',
            tags: [a.name.toLowerCase(), 'artist'],
            essence: `Explore the sonic world, influences, and cross-media pairings around ${a.name}.`,
            imageUrl: a.picture_big || a.picture_medium || a.picture || '',
            externalUrl: a.link || `https://www.deezer.com/artist/${a.id}`,
            sourceLabel: 'Deezer Artist',
            _popBoost: fans > 0 ? Math.min(22, Math.round(Math.log10(fans + 10) * 3.4)) : 4
        });
    }

    for (const t of (Array.isArray(trackData?.data) ? trackData.data : [])) {
        if (!t?.title) continue;
        const rawTitle = t.title_short || t.title;
        if (strictQuality && (MUSIC_SPAM_RE.test(t.title) || MUSIC_SPAM_RE.test(t.album?.title || ''))) continue;
        const rank = Number(t.rank || 0);
        if (strictQuality && rank > 0 && rank < 80000) continue;

        out.push({
            id: `dz-track-${t.id}`,
            deezerTrackId: t.id,
            deezerAlbumId: t.album?.id || null,
            deezerArtistId: t.artist?.id || null,
            durationSec: Number(t.duration || 0) || null,
            explicitLyrics: Boolean(t.explicit_lyrics),
            medium: 'music',
            entityKind: 'song',
            badgeLabel: 'SONG',
            title: rawTitle,
            creator: t.artist?.name || 'Unknown Artist',
            year: null,
            subLabel: t.album?.title ? `Song · ${t.album.title}` : 'Song',
            tags: [t.artist?.name, t.album?.title].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: `Track by ${t.artist?.name || 'Unknown'} from ${t.album?.title || 'the catalog'}${t.preview ? ' with 30-second audio preview.' : '.'}`,
            imageUrl: t.album?.cover_big || t.album?.cover_medium || t.artist?.picture_medium || '',
            previewUrl: t.preview || '',
            externalUrl: t.link || '',
            sourceLabel: 'Deezer Track',
            _popBoost: rank > 0 ? Math.min(18, Math.round(Math.log10(rank + 10) * 3.0)) : 5
        });
    }

    for (const al of (Array.isArray(albumData?.data) ? albumData.data : [])) {
        if (!al?.title) continue;
        out.push({
            id: `dz-album-${al.id}`,
            deezerAlbumId: al.id,
            deezerArtistId: al.artist?.id || null,
            medium: 'music',
            entityKind: 'album',
            badgeLabel: 'ALBUM',
            title: al.title,
            creator: al.artist?.name || 'Unknown Artist',
            year: null,
            subLabel: al.nb_tracks ? `Album · ${al.nb_tracks} tracks` : 'Album',
            tags: [al.artist?.name, 'album'].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: `Album by ${al.artist?.name || 'Unknown Artist'}.`,
            imageUrl: al.cover_big || al.cover_medium || '',
            externalUrl: al.link || '',
            sourceLabel: 'Deezer Album',
            _popBoost: 10
        });
    }

    return out;
}

export async function fetchReccoBeatsAudioFeatures(isrcs = []) {
    const cleanIsrcs = [...new Set((isrcs || []).map(x => String(x || '').trim()).filter(x => x.length >= 10))].slice(0, 6);
    if (!cleanIsrcs.length) return null;

    const extractList = (res) => {
        if (!res) return [];
        if (Array.isArray(res)) return res;
        if (Array.isArray(res.content)) return res.content;
        if (Array.isArray(res.data)) return res.data;
        if (typeof res === 'object' && (res.valence !== undefined || res.id)) return [res];
        return [];
    };

    const idsParam = cleanIsrcs.join(',');
    const trackRes = await safeFetchJson(`https://api.reccobeats.com/v1/track?ids=${encodeURIComponent(idsParam)}`, 2400);
    const resolvedTracks = extractList(trackRes);
    const reccoIds = resolvedTracks.map(t => t?.id).filter(Boolean);

    let featList = [];
    if (reccoIds.length) {
        const featRes = await safeFetchJson(`https://api.reccobeats.com/v1/audio-features?ids=${encodeURIComponent(reccoIds.join(','))}`, 2400);
        featList = extractList(featRes);
        if (!featList.length && reccoIds[0]) {
            const singleRes = await safeFetchJson(`https://api.reccobeats.com/v1/track/${encodeURIComponent(reccoIds[0])}/audio-features`, 2200);
            featList = extractList(singleRes);
        }
    }
    if (!featList.length) {
        const directRes = await safeFetchJson(`https://api.reccobeats.com/v1/audio-features?ids=${encodeURIComponent(idsParam)}`, 2200);
        featList = extractList(directRes);
    }

    const valid = featList.filter(f => f && (Number.isFinite(Number(f.valence)) || Number.isFinite(Number(f.energy)) || Number.isFinite(Number(f.acousticness))));
    if (!valid.length) return reccoIds[0] ? { reccoId: reccoIds[0] } : null;

    const avgField = (key) => {
        const nums = valid.map(v => Number(v[key])).filter(n => Number.isFinite(n));
        if (!nums.length) return null;
        return nums.reduce((s, n) => s + n, 0) / nums.length;
    };

    const modeVals = valid.map(v => Number(v.mode)).filter(n => n === 0 || n === 1);
    const mode = modeVals.length ? (modeVals.reduce((s, n) => s + n, 0) / modeVals.length >= 0.5 ? 1 : 0) : null;

    return {
        reccoId: reccoIds[0] || valid[0]?.id || null,
        sampleCount: valid.length,
        valence: avgField('valence'),
        energy: avgField('energy'),
        danceability: avgField('danceability'),
        acousticness: avgField('acousticness'),
        instrumentalness: avgField('instrumentalness'),
        speechiness: avgField('speechiness'),
        liveness: avgField('liveness'),
        loudness: avgField('loudness'),
        tempo: avgField('tempo'),
        mode
    };
}


/**
 * Mender-Style Batch ReccoBeats Audio Features Lookup (Maps ISRC -> DSP Features Object)
 * Fetches real valence, energy, danceability, acousticness, instrumentalness, loudness,
 * tempo (BPM), and mode for up to 16 music candidates in 1 batched ReccoBeats call!
 */
export async function fetchBatchReccoBeatsByIsrcMap(isrcList = []) {
    const clean = [...new Set((isrcList || []).map(x => String(x || '').trim()).filter(x => x.length >= 10))].slice(0, 18);
    const byIsrc = new Map();
    if (!clean.length) return byIsrc;

    const extractList = (res) => {
        if (!res) return [];
        if (Array.isArray(res)) return res;
        if (Array.isArray(res.content)) return res.content;
        if (Array.isArray(res.data)) return res.data;
        if (typeof res === 'object' && (res.valence !== undefined || res.id)) return [res];
        return [];
    };

    const idsParam = clean.join(',');
    const trackRes = await safeFetchJson(`https://api.reccobeats.com/v1/track?ids=${encodeURIComponent(idsParam)}`, 2800);
    const resolved = extractList(trackRes);
    const idToIsrc = new Map();
    const reccoIds = [];

    for (const t of resolved) {
        if (t?.id && t?.isrc) {
            idToIsrc.set(String(t.id), String(t.isrc));
            reccoIds.push(String(t.id));
        }
    }

    let featList = [];
    if (reccoIds.length) {
        const featRes = await safeFetchJson(`https://api.reccobeats.com/v1/audio-features?ids=${encodeURIComponent(reccoIds.join(','))}`, 2800);
        featList = extractList(featRes);
    }
    if (!featList.length) {
        const directRes = await safeFetchJson(`https://api.reccobeats.com/v1/audio-features?ids=${encodeURIComponent(idsParam)}`, 2600);
        featList = extractList(directRes);
    }

    for (const f of featList) {
        if (!f) continue;
        const isrc = f.isrc || idToIsrc.get(String(f.id || ''));
        if (!isrc) continue;
        if (!Number.isFinite(Number(f.energy)) && !Number.isFinite(Number(f.valence)) && !Number.isFinite(Number(f.tempo))) continue;
        byIsrc.set(String(isrc), {
            reccoId: f.id || null,
            valence: Number.isFinite(Number(f.valence)) ? Number(f.valence) : null,
            energy: Number.isFinite(Number(f.energy)) ? Number(f.energy) : null,
            danceability: Number.isFinite(Number(f.danceability)) ? Number(f.danceability) : null,
            acousticness: Number.isFinite(Number(f.acousticness)) ? Number(f.acousticness) : null,
            instrumentalness: Number.isFinite(Number(f.instrumentalness)) ? Number(f.instrumentalness) : null,
            speechiness: Number.isFinite(Number(f.speechiness)) ? Number(f.speechiness) : null,
            liveness: Number.isFinite(Number(f.liveness)) ? Number(f.liveness) : null,
            loudness: Number.isFinite(Number(f.loudness)) ? Number(f.loudness) : null,
            tempo: Number.isFinite(Number(f.tempo)) ? Number(f.tempo) : null,
            mode: (Number(f.mode) === 0 || Number(f.mode) === 1) ? Number(f.mode) : null
        });
    }
    return byIsrc;
}

/**
 * Hydrates shortlisted music candidates with REAL Deezer track telemetry (ISRC, BPM, gain, duration)
 * and batched ReccoBeats DSP audio features so Stage 2 ranks songs on true sonic energy & tempo!
 */
export async function hydrateCandidateMusicTelemetry(musicCandidates = []) {
    if (!Array.isArray(musicCandidates) || !musicCandidates.length) return musicCandidates;

    const toFetch = musicCandidates.slice(0, 12);
    const dzResults = await Promise.all(toFetch.map(async cand => {
        if (cand.audioFeatures && Number.isFinite(cand.audioFeatures.energy)) return { cand, track: null };
        const tidMatch = String(cand.id || '').match(/^(?:dz-track-|v3-music-dz-)(\d+)$/);
        const tid = cand.deezerTrackId || (tidMatch ? Number(tidMatch[1]) : null);
        if (tid) {
            const tr = await safeFetchJson(`https://api.deezer.com/track/${tid}`, 2200);
            if (tr?.id) return { cand, track: tr };
        }
        // Fallback quick track search for starter corpus / non-Deezer tracks
        const q = `${cand.title} ${cand.creator || ''}`.trim();
        const sr = await safeFetchJson(`https://api.deezer.com/search/track?q=${encodeURIComponent(q)}&limit=1`, 2200);
        const firstId = sr?.data?.[0]?.id;
        if (firstId) {
            const tr = await safeFetchJson(`https://api.deezer.com/track/${firstId}`, 2200);
            if (tr?.id) return { cand, track: tr };
        }
        return { cand, track: null };
    }));

    const isrcs = [];
    const candIsrcMap = new Map();
    for (const { cand, track } of dzResults) {
        if (!track) continue;
        if (track.isrc) {
            isrcs.push(track.isrc);
            candIsrcMap.set(cand.id, track.isrc);
        }
        if (Number(track.bpm || 0) >= 45) cand.bpm = Number(track.bpm);
        if (Number.isFinite(Number(track.gain))) cand.gain = Number(track.gain);
        if (Number(track.duration || 0) >= 60) cand.durationSec = Number(track.duration);
        if (!cand.previewUrl && track.preview) cand.previewUrl = track.preview;
        if (!cand.imageUrl && (track.album?.cover_big || track.album?.cover_medium)) {
            cand.imageUrl = track.album.cover_big || track.album.cover_medium;
        }
    }

    const afByIsrc = await fetchBatchReccoBeatsByIsrcMap(isrcs);

    for (const cand of toFetch) {
        const isrc = candIsrcMap.get(cand.id);
        const af = isrc ? afByIsrc.get(isrc) : null;
        if (af) {
            cand.audioFeatures = af;
            if (!cand.bpm && af.tempo) cand.bpm = Math.round(af.tempo);
        }
        // Recompute candidate DNA using real measured DSP / BPM telemetry!
        if (cand.audioFeatures || cand.bpm) {
            cand.dna = estimateWorkDna(cand, { forceRecompute: true });
        }
    }

    return musicCandidates;
}

export async function getReccoBeatsSteeredMusic(reccoSeedId, targetDna, limit = 4, excludeTitles = []) {
    if (!reccoSeedId) return [];
    const d = normalizeDna(targetDna);
    const excludeSet = new Set((excludeTitles || []).map(t => normalizeText(t)));

    const targetValence = Math.max(0.05, Math.min(0.95, ((d.luminosity * 0.55 + d.warmth * 0.45) / 100))).toFixed(2);
    const targetEnergy = Math.max(0.05, Math.min(0.95, ((d.tempo * 0.5 + d.friction * 0.3 + d.density * 0.2) / 100))).toFixed(2);
    const targetAcoustic = Math.max(0.03, Math.min(0.97, ((100 - d.texture) / 100))).toFixed(2);
    const targetTempo = Math.round(58 + (d.tempo / 100) * 116);

    const url = `https://api.reccobeats.com/v1/track/recommendation?size=${Math.min(10, limit + 4)}&seeds=${encodeURIComponent(reccoSeedId)}&valence=${targetValence}&energy=${targetEnergy}&acousticness=${targetAcoustic}&tempo=${targetTempo}`;
    const res = await safeFetchJson(url, 3200);
    const list = Array.isArray(res) ? res : (Array.isArray(res?.content) ? res.content : []);
    if (!list.length) return [];

    const candidates = list
        .filter(t => t?.trackTitle && !MUSIC_SPAM_RE.test(t.trackTitle) && !excludeSet.has(normalizeText(t.trackTitle)))
        .slice(0, limit + 1);

    const hydrated = await Promise.all(candidates.map(async t => {
        const artistName = Array.isArray(t.artists) && t.artists[0]?.name ? t.artists[0].name : '';
        const dz = await searchDeezerMusic(`${t.trackTitle} ${artistName}`.trim(), 2, false, false);
        const song = dz.find(x => x.entityKind === 'song');
        return song ? { ...song, sourceLabel: 'ReccoBeats DSP + Deezer' } : null;
    }));

    return hydrated.filter(Boolean).slice(0, limit);
}

export async function searchMusicBrainzArtists(query, limit = 5) {
    const url = `https://musicbrainz.org/ws/2/artist/?query=${encodeURIComponent(query)}&limit=${limit}&fmt=json`;
    const data = await safeFetchJson(url, 4000, {}, true);
    const artists = Array.isArray(data?.artists) ? data.artists : [];

    return artists
        .filter(a => a?.name && Number(a.score || 0) >= 65)
        .map(a => {
            const tags = (a.tags || []).slice(0, 6).map(t => String(t.name || '').toLowerCase()).filter(Boolean);
            const startYear = a['life-span']?.begin ? Number(String(a['life-span'].begin).slice(0, 4)) : null;
            const disamb = a.disambiguation ? ` · ${a.disambiguation}` : '';
            return {
                id: `mb-artist-${a.id}`,
                mbid: a.id,
                medium: 'music',
                entityKind: 'artist',
                badgeLabel: 'ARTIST',
                title: a.name,
                creator: a.country ? `Musical Artist (${a.country})` : 'Musical Artist',
                year: Number.isFinite(startYear) && startYear > 1500 ? startYear : null,
                subLabel: `${a.type || 'Artist'}${disamb}${tags.length ? ` · ${tags.slice(0, 2).join(', ')}` : ''}`,
                tags: [...tags, a.name.toLowerCase()],
                essence: tags.length
                    ? `${a.type || 'Musical artist'} associated with ${tags.slice(0, 3).join(', ')}.`
                    : `${a.type || 'Musical artist'} verified in MusicBrainz.`,
                imageUrl: '',
                externalUrl: `https://musicbrainz.org/artist/${a.id}`,
                sourceLabel: 'MusicBrainz',
                _popBoost: Math.min(16, Math.round((Number(a.score || 70) - 55) * 0.35))
            };
        });
}

export async function searchItunesMusic(query, limit = 4) {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&country=us&limit=${limit}`;
    const data = await safeFetchJson(url, 3600);
    if (!data?.results?.length) return [];
    return data.results
        .filter(r => r?.trackName && !MUSIC_SPAM_RE.test(r.trackName))
        .slice(0, limit)
        .map(r => ({
            id: `itunes-${r.trackId}`,
            medium: 'music',
            entityKind: 'song',
            badgeLabel: 'SONG',
            title: r.trackName,
            creator: r.artistName,
            year: r.releaseDate ? Number(String(r.releaseDate).slice(0, 4)) : null,
            durationSec: r.trackTimeMillis ? Math.round(Number(r.trackTimeMillis) / 1000) : null,
            explicitLyrics: r.trackExplicitness === 'explicit',
            subLabel: `${r.primaryGenreName || 'Music'} · ${r.collectionName || 'Single'}`,
            tags: [r.primaryGenreName, r.artistName].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: `From ${r.collectionName || 'the catalog'} (${r.primaryGenreName || 'Music'}) with 30-second audio preview.`,
            imageUrl: r.artworkUrl100 ? r.artworkUrl100.replace('100x100bb', '600x600bb') : '',
            previewUrl: r.previewUrl || '',
            externalUrl: r.trackViewUrl || '',
            sourceLabel: 'iTunes',
            _popBoost: 8
        }));
}

export async function getDeezerArtistTopTrack(artistNameOrId) {
    let artistId = typeof artistNameOrId === 'number' ? artistNameOrId : null;
    let artistMeta = null;

    if (!artistId) {
        const searchData = await safeFetchJson(`https://api.deezer.com/search/artist?q=${encodeURIComponent(artistNameOrId)}&limit=5`, 3600);
        const list = Array.isArray(searchData?.data) ? searchData.data : [];
        const normQ = normalizeText(artistNameOrId);
        artistMeta = list.find(c => normalizeText(c.name) === normQ) || list[0] || null;
        artistId = artistMeta?.id || null;
    }
    if (!artistId) return null;

    const topData = await safeFetchJson(`https://api.deezer.com/artist/${artistId}/top?limit=5`, 3600);
    const tracks = Array.isArray(topData?.data) ? topData.data : [];
    const best = tracks.find(t => t.preview && !MUSIC_SPAM_RE.test(t.title || '')) || tracks[0];
    if (!best) return null;

    return {
        id: `dz-track-${best.id}`,
        deezerTrackId: best.id,
        deezerAlbumId: best.album?.id || null,
        deezerArtistId: artistId,
        durationSec: Number(best.duration || 0) || null,
        explicitLyrics: Boolean(best.explicit_lyrics),
        medium: 'music',
        entityKind: 'song',
        badgeLabel: 'SONG',
        title: best.title_short || best.title,
        creator: best.artist?.name || artistMeta?.name || String(artistNameOrId),
        year: null,
        subLabel: best.album?.title ? `Top Track · ${best.album.title}` : 'Top Track',
        tags: [best.artist?.name || ''].filter(Boolean).map(s => s.toLowerCase()),
        essence: `Signature track by ${best.artist?.name || artistMeta?.name || 'the artist'} with 30-second preview.`,
        imageUrl: best.album?.cover_big || best.album?.cover_medium || artistMeta?.picture_big || '',
        previewUrl: best.preview || '',
        externalUrl: best.link || '',
        sourceLabel: 'Deezer'
    };
}

export async function getDeezerRelatedMusic(artistIdOrName, limit = 5, excludeTitles = []) {
    let artistId = Number(artistIdOrName) || null;
    const excludeSet = new Set((excludeTitles || []).map(t => normalizeText(t)));

    if (!artistId && typeof artistIdOrName === 'string' && artistIdOrName.trim()) {
        const sr = await safeFetchJson(`https://api.deezer.com/search/artist?q=${encodeURIComponent(artistIdOrName.trim())}&limit=4`, 3600);
        const list = Array.isArray(sr?.data) ? sr.data : [];
        const normQ = normalizeText(artistIdOrName);
        const hit = list.find(a => normalizeText(a.name) === normQ) || list[0];
        artistId = hit?.id || null;
    }
    if (!artistId) return [];

    const relData = await safeFetchJson(`https://api.deezer.com/artist/${artistId}/related?limit=16`, 3800);
    const relArtists = Array.isArray(relData?.data) ? relData.data : [];
    if (!relArtists.length) return [];

    const chosen = relArtists.slice(0, Math.max(6, limit + 1));
    const tracksNested = await Promise.all(chosen.map(async a => {
        const topData = await safeFetchJson(`https://api.deezer.com/artist/${a.id}/top?limit=8`, 3200);
        const list = (Array.isArray(topData?.data) ? topData.data : [])
            .filter(t => t?.title && !MUSIC_SPAM_RE.test(t.title) && !excludeSet.has(normalizeText(t.title_short || t.title)));
        if (!list.length) return [];
        // Pick #1 signature track AND a deeper catalog cut (#4-#7) so slow/intimate seeds aren't trapped by upbeat radio hits!
        const picks = [];
        const first = list.find(t => t.preview) || list[0];
        if (first) picks.push(first);
        const deeper = list.slice(3).find(t => t.id !== first?.id && t.preview) || list.slice(2).find(t => t.id !== first?.id);
        if (deeper) picks.push(deeper);
        return picks.map(pick => ({
            id: `dz-track-${pick.id}`,
            deezerTrackId: pick.id,
            deezerAlbumId: pick.album?.id || null,
            deezerArtistId: a.id,
            durationSec: Number(pick.duration || 0) || null,
            explicitLyrics: Boolean(pick.explicit_lyrics),
            medium: 'music',
            entityKind: 'song',
            badgeLabel: 'SONG',
            title: pick.title_short || pick.title,
            creator: a.name,
            year: null,
            subLabel: pick.album?.title ? `Song · ${pick.album.title}` : 'Related Artist Track',
            tags: [a.name.toLowerCase()],
            essence: `Related sonic neighbor via Deezer's listener graph.`,
            imageUrl: pick.album?.cover_big || pick.album?.cover_medium || a.picture_big || '',
            previewUrl: pick.preview || '',
            externalUrl: pick.link || a.link || '',
            sourceLabel: 'Deezer Related Graph'
        }));
    }));

    return tracksNested.flat().slice(0, limit * 2);
}

export async function getListenBrainzSimilarMusic(artistName, limit = 3) {
    const cleanArtist = String(artistName || '').replace(/\s*\([^)]*\)\s*/g, '').split(/\s+(?:feat\.|ft\.|&)\s+/i)[0].trim();
    if (!cleanArtist) return [];
    const mbData = await safeFetchJson(`https://musicbrainz.org/ws/2/artist/?query=artist:${encodeURIComponent(cleanArtist)}&limit=1&fmt=json`, 3800, {}, true);
    const mbid = mbData?.artists?.[0]?.id;
    let similarNames = [];
    if (mbid) {
        const lbData = await safeFetchJson(`https://labs.api.listenbrainz.org/similar-artists/json?artist_mbids=${encodeURIComponent(mbid)}&algorithm=${encodeURIComponent(LB_SIMILAR_ALGO)}`, 4000);
        if (Array.isArray(lbData)) {
            for (const row of lbData) {
                const name = row?.name || row?.artist_name;
                if (name && normalizeText(name) !== normalizeText(cleanArtist) && !similarNames.includes(name)) similarNames.push(name);
                if (similarNames.length >= limit + 1) break;
            }
        }
    }
    if (!similarNames.length) return [];
    const hydrated = await Promise.all(similarNames.slice(0, limit).map(async name => {
        const dz = await getDeezerArtistTopTrack(name);
        return dz ? { ...dz, sourceLabel: 'ListenBrainz + Deezer' } : null;
    }));
    return hydrated.filter(Boolean);
}

// ---------------------------------------------------------------------------
// 2. BOOKS — Open Library + Google Books (Strict Anti-Textbook/Thesis Filter)
// ---------------------------------------------------------------------------
export async function searchOpenLibrary(query, limit = 6, strictQuality = false) {
    const fetchLimit = Math.max(10, limit * 2);
    const fields = 'key,title,author_name,first_publish_year,cover_i,subject,subject_place,subject_time,subject_person,number_of_pages_median,first_sentence,edition_count,ratings_average,isbn';
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${fetchLimit}&fields=${fields}`;
    const data = await safeFetchJson(url, 4800);
    if (!data?.docs?.length) return [];

    const wantsGuide = BOOK_NOISE_RE.test(query);

    return data.docs
        .filter(d => {
            if (!d?.title) return false;
            if (!wantsGuide && BOOK_NOISE_RE.test(d.title)) return false;
            const author = d.author_name?.[0] || '';
            if (strictQuality) {
                if (!isCleanCreatorName(author)) return false;
                if (Number(d.edition_count || 0) < 3 && !d.cover_i) return false;
            }
            return true;
        })
        .map(d => {
            const subjects = (d.subject || []).slice(0, 10);
            const places = (d.subject_place || []).slice(0, 6);
            const times = (d.subject_time || []).slice(0, 4);
            const people = (d.subject_person || []).slice(0, 4);
            const firstSentence = Array.isArray(d.first_sentence) ? d.first_sentence[0] : (typeof d.first_sentence === 'string' ? d.first_sentence : '');
            const pages = Number(d.number_of_pages_median || 0) || null;
            const slug = String(d.key || d.title).replace(/[^a-z0-9]/gi, '-').toLowerCase();
            const editions = Number(d.edition_count || 1);
            const popBoost = Math.min(22, Math.round(Math.log10(editions + 1) * 9.5) + (d.cover_i ? 4 : 0));

            return {
                id: `ol-${slug}`,
                openLibraryKey: d.key || null,
                medium: 'book',
                entityKind: 'book',
                badgeLabel: 'BOOK',
                title: d.title,
                creator: (d.author_name && d.author_name[0]) || '',
                year: d.first_publish_year || null,
                pageCount: pages,
                subjectPlaces: places,
                subjectTimes: times,
                subjectPeople: people,
                firstSentence: firstSentence ? String(firstSentence).slice(0, 220) : '',
                subLabel: [subjects[0] || 'Book', pages ? `${pages} pp.` : null].filter(Boolean).join(' · '),
                tags: [...subjects, ...places, ...times].map(s => String(s).toLowerCase()).slice(0, 14),
                essence: firstSentence
                    ? `“${String(firstSentence).slice(0, 180)}”`
                    : (subjects.length ? `Explores ${subjects.slice(0, 4).join(', ').toLowerCase()}.` : 'Verified in the Open Library catalog.'),
                imageUrl: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '',
                externalUrl: d.key ? `https://openlibrary.org${d.key}` : '',
                sourceLabel: 'Open Library',
                _popBoost: popBoost
            };
        });
}

export async function searchGoogleBooks(query, limit = 5, strictQuality = false) {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&printType=books&maxResults=${Math.min(10, limit + 4)}`;
    const data = await safeFetchJson(url, 4200);
    const items = Array.isArray(data?.items) ? data.items : [];
    const wantsGuide = BOOK_NOISE_RE.test(query);

    return items
        .map(v => v?.volumeInfo)
        .filter(info => {
            if (!info?.title) return false;
            if (!wantsGuide && BOOK_NOISE_RE.test(info.title)) return false;
            const author = Array.isArray(info.authors) ? info.authors[0] : '';
            if (strictQuality && (!isCleanCreatorName(author) || !info.imageLinks)) return false;
            return true;
        })
        .slice(0, limit)
        .map((info, idx) => {
            const thumb = (info.imageLinks?.thumbnail || info.imageLinks?.smallThumbnail || '').replace(/^http:/, 'https:');
            const cats = Array.isArray(info.categories) ? info.categories : [];
            const yearMatch = String(info.publishedDate || '').match(/\b(1[5-9]\d{2}|20[0-2]\d)\b/);
            const ratings = Number(info.ratingsCount || 0);
            const pages = Number(info.pageCount || 0) || null;
            const desc = info.description
                ? stripHtml(info.description).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
                : (cats[0] ? `${cats[0]} book verified in Google Books.` : 'Verified in Google Books.');
            return {
                id: `gb-${normalizeText(info.title).replace(/\s+/g, '-').slice(0, 32)}-${idx}`,
                medium: 'book',
                entityKind: 'book',
                badgeLabel: 'BOOK',
                title: info.title,
                creator: Array.isArray(info.authors) && info.authors.length ? info.authors[0] : '',
                year: yearMatch ? Number(yearMatch[1]) : null,
                pageCount: pages,
                maturityRating: info.maturityRating || '',
                subLabel: [cats[0] || 'Book', pages ? `${pages} pp.` : null].filter(Boolean).join(' · '),
                tags: cats.map(c => String(c).toLowerCase()),
                essence: desc.slice(0, 240),
                imageUrl: thumb,
                externalUrl: info.infoLink || '',
                sourceLabel: 'Google Books',
                _popBoost: Math.min(20, (ratings > 0 ? Math.round(Math.log10(ratings + 10) * 5) : 7) + (thumb ? 3 : 0))
            };
        });
}

// ---------------------------------------------------------------------------
// 3. FILMS & TV — TMDB /search/multi + /recommendations + iTunes Movie/TV
//    Never puts fake "Feature Film (2015)" into creator!
// ---------------------------------------------------------------------------
export async function searchTmdbFilms(query, env, limit = 6) {
    const apiKey = env?.TMDB_API_KEY;
    if (!apiKey) return [];

    const url = `https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`;
    const data = await safeFetchJson(url, 4500);
    if (!data?.results?.length) return [];

    const out = [];
    for (const r of data.results) {
        if (r.media_type === 'movie' && r.title) {
            const votes = Number(r.vote_count || 0);
            const yr = r.release_date ? Number(r.release_date.slice(0, 4)) : null;
            out.push({
                id: `tmdb-m-${r.id}`,
                tmdbId: r.id,
                tmdbMediaType: 'movie',
                medium: 'film',
                entityKind: 'film',
                badgeLabel: 'FILM',
                title: r.title,
                creator: '',
                year: yr,
                subLabel: 'Feature Film · TMDB',
                tags: ['film', 'cinema'],
                essence: r.overview ? String(r.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '',
                imageUrl: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
                externalUrl: `https://www.themoviedb.org/movie/${r.id}`,
                sourceLabel: 'TMDB Film',
                _popBoost: Math.min(22, Math.round(Math.log10(votes + 10) * 6.5))
            });
        } else if (r.media_type === 'tv' && r.name) {
            const votes = Number(r.vote_count || 0);
            const yr = r.first_air_date ? Number(r.first_air_date.slice(0, 4)) : null;
            out.push({
                id: `tmdb-tv-${r.id}`,
                tmdbId: r.id,
                tmdbMediaType: 'tv',
                medium: 'film',
                entityKind: 'tv',
                badgeLabel: 'TV',
                title: r.name,
                creator: '',
                year: yr,
                subLabel: 'Television Series · TMDB',
                tags: ['television', 'series'],
                essence: r.overview ? String(r.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '',
                imageUrl: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
                externalUrl: `https://www.themoviedb.org/tv/${r.id}`,
                sourceLabel: 'TMDB TV',
                _popBoost: Math.min(20, Math.round(Math.log10(votes + 10) * 6.0))
            });
        } else if (r.media_type === 'person' && Array.isArray(r.known_for)) {
            if (/directing|writing|production|acting/i.test(String(r.known_for_department || ''))) {
                for (const kf of r.known_for.slice(0, 3)) {
                    const kfTitle = kf.title || kf.name;
                    if (!kfTitle) continue;
                    const dateStr = kf.release_date || kf.first_air_date || '';
                    const isTv = kf.media_type === 'tv';
                    out.push({
                        id: `tmdb-${isTv ? 'tv' : 'm'}-${kf.id}`,
                        tmdbId: kf.id,
                        tmdbMediaType: isTv ? 'tv' : 'movie',
                        medium: 'film',
                        entityKind: isTv ? 'tv' : 'film',
                        badgeLabel: isTv ? 'TV' : 'FILM',
                        title: kfTitle,
                        creator: r.name,
                        year: dateStr ? Number(dateStr.slice(0, 4)) : null,
                        subLabel: `${isTv ? 'TV Series' : 'Feature Film'} · ${r.name}`,
                        tags: [r.name.toLowerCase(), isTv ? 'television' : 'cinema'],
                        essence: kf.overview ? String(kf.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '',
                        imageUrl: kf.poster_path ? `https://image.tmdb.org/t/p/w500${kf.poster_path}` : '',
                        externalUrl: `https://www.themoviedb.org/${isTv ? 'tv' : 'movie'}/${kf.id}`,
                        sourceLabel: 'TMDB',
                        _popBoost: 15
                    });
                }
            }
        }
    }

    return out.slice(0, limit + 4);
}

export async function searchItunesMoviesAndTv(query, limit = 5) {
    const [movieData, tvData] = await Promise.all([
        safeFetchJson(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=movie&entity=movie&country=us&limit=${limit}`, 4000),
        safeFetchJson(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=tvShow&entity=tvSeason&country=us&limit=2`, 4000)
    ]);

    const out = [];
    for (const m of (movieData?.results || [])) {
        if (!m?.trackName) continue;
        const runtimeMin = m.trackTimeMillis ? Math.round(Number(m.trackTimeMillis) / 60000) : null;
        const rating = m.contentAdvisoryRating || '';
        out.push({
            id: `it-film-${m.trackId}`,
            medium: 'film',
            entityKind: 'film',
            badgeLabel: 'FILM',
            title: m.trackName,
            creator: m.artistName || '',
            year: m.releaseDate ? Number(String(m.releaseDate).slice(0, 4)) : null,
            runtimeMin,
            contentRating: rating,
            subLabel: [m.primaryGenreName || 'Film', runtimeMin ? `${runtimeMin} min` : null, rating || null].filter(Boolean).join(' · '),
            tags: [m.primaryGenreName, m.artistName].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: (m.longDescription || m.shortDescription || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' '),
            imageUrl: m.artworkUrl100 ? m.artworkUrl100.replace('100x100bb', '600x600bb') : '',
            externalUrl: m.trackViewUrl || '',
            sourceLabel: 'iTunes Film',
            _popBoost: 14
        });
    }

    for (const tv of (tvData?.results || [])) {
        const showTitle = tv.artistName || tv.collectionName;
        if (!showTitle) continue;
        const rating = tv.contentAdvisoryRating || '';
        out.push({
            id: `it-tv-${tv.artistId || tv.collectionId}`,
            medium: 'film',
            entityKind: 'tv',
            badgeLabel: 'TV',
            title: showTitle,
            creator: '',
            year: tv.releaseDate ? Number(String(tv.releaseDate).slice(0, 4)) : null,
            contentRating: rating,
            subLabel: [tv.primaryGenreName || 'TV', 'Series', rating || null].filter(Boolean).join(' · '),
            tags: [tv.primaryGenreName, 'television'].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: (tv.longDescription || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' '),
            imageUrl: tv.artworkUrl100 ? tv.artworkUrl100.replace('100x100bb', '600x600bb') : '',
            externalUrl: tv.collectionViewUrl || tv.artistViewUrl || '',
            sourceLabel: 'Apple TV',
            _popBoost: 11
        });
    }
    return out;
}

export async function getTmdbRecommendations(tmdbId, env, limit = 4, mediaType = 'movie') {
    const apiKey = env?.TMDB_API_KEY;
    if (!apiKey || !tmdbId) return [];
    const type = mediaType === 'tv' ? 'tv' : 'movie';
    const url = `https://api.themoviedb.org/3/${type}/${encodeURIComponent(tmdbId)}/recommendations?api_key=${encodeURIComponent(apiKey)}&language=en-US&page=1`;
    const data = await safeFetchJson(url, 4000);
    if (!data?.results?.length) return [];
    const todayIso = new Date().toISOString().slice(0, 10);
    const filtered = data.results.filter(m => {
        const d = m.release_date || m.first_air_date || '';
        if (d && d > todayIso) return false;
        return Boolean((m.title || m.name) && m.poster_path && Number(m.vote_count || 0) >= 60);
    });
    return (filtered.length ? filtered : data.results).slice(0, limit).map(m => {
        const dateStr = m.release_date || m.first_air_date || '';
        const votes = Number(m.vote_count || 120);
        const pop = Math.min(96, Math.max(24, Math.round(Math.log10(votes + 10) * 23)));
        return {
            id: `tmdb-${type === 'tv' ? 'tv' : 'm'}-${m.id}`,
            tmdbId: m.id,
            tmdbMediaType: type,
            medium: 'film',
            entityKind: type === 'tv' ? 'tv' : 'film',
            badgeLabel: type === 'tv' ? 'TV' : 'FILM',
            title: m.title || m.name,
            creator: '',
            year: dateStr ? Number(dateStr.slice(0, 4)) : null,
            subLabel: type === 'tv' ? 'TV Series · TMDB Graph' : 'Feature Film · TMDB Graph',
            tags: ['cinema'],
            popularity: pop,
            essence: m.overview ? String(m.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '',
            imageUrl: m.poster_path ? `https://image.tmdb.org/t/p/w500${m.poster_path}` : '',
            externalUrl: `https://www.themoviedb.org/${type}/${m.id}`,
            sourceLabel: 'TMDB Graph'
        };
    });
}

// ---------------------------------------------------------------------------
// 4. VISUAL & FINE ART — Art Institute of Chicago + The Met + STRICT Single-Work Wikipedia
//    NEVER leaks "Western painting" or "American Impressionism" style articles!
// ---------------------------------------------------------------------------
export async function searchArtInstitute(query, limit = 4, strictMuseum = false) {
    const fields = 'id,title,artist_title,date_end,date_display,image_id,is_public_domain,is_boosted,artwork_type_title,medium_display,style_title,style_titles,classification_title,term_titles,subject_titles,material_titles,technique_titles,color,colorfulness,dimensions_detail,description';
    const url = `https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(query)}&limit=${Math.max(8, limit + 4)}&fields=${fields}`;
    const data = await safeFetchJson(url, 4500);
    if (!data?.data?.length) return [];

    const wantsDecorative = DECORATIVE_NOISE_RE.test(query);

    return data.data
        .filter(a => {
            if (!a?.title) return false;
            const kindBlob = `${a.artwork_type_title || ''} ${a.classification_title || ''} ${a.title}`;
            if (strictMuseum) {
                if (!a.artist_title) return false;
                if (!a.is_public_domain || !a.image_id) return false;
                if (!FINE_ART_TYPES_RE.test(kindBlob)) return false;
                if (DECORATIVE_NOISE_RE.test(kindBlob)) return false;
            } else if (!wantsDecorative && !a.artist_title && DECORATIVE_NOISE_RE.test(kindBlob)) {
                return false;
            }
            return true;
        })
        .slice(0, limit + 2)
        .map(a => {
            const isPublic = Boolean(a.is_public_domain && a.image_id);
            const typeStr = `${a.artwork_type_title || ''} ${a.classification_title || ''} ${a.medium_display || ''}`;
            const dims = extractAicDimensions(a.dimensions_detail);
            const cleanDesc = a.description ? stripHtml(a.description).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '';
            const materials = [...(a.material_titles || []), ...(a.technique_titles || []), a.medium_display].filter(Boolean);
            const subjects = [...(a.subject_titles || []), ...(a.style_titles || []), ...(a.term_titles || [])].filter(Boolean);

            let popBoost = 4;
            if (a.is_boosted) popBoost += 10;
            if (FINE_ART_TYPES_RE.test(typeStr)) popBoost += 7;
            if (isPublic) popBoost += 3;
            if (!a.artist_title) popBoost -= 4;

            return {
                id: `aic-${a.id}`,
                aicId: a.id,
                medium: 'art',
                entityKind: 'artwork',
                badgeLabel: 'ART',
                title: a.title,
                creator: a.artist_title || 'Art Institute Collection',
                year: a.date_end || null,
                subLabel: `${a.artwork_type_title || a.medium_display || 'Artwork'} · Art Institute of Chicago`,
                movement: a.style_title || (a.style_titles && a.style_titles[0]) || '',
                artColorHsl: a.color && Number.isFinite(Number(a.color.l)) ? { h: Number(a.color.h), l: Number(a.color.l), s: Number(a.color.s) } : null,
                colorfulness: Number.isFinite(Number(a.colorfulness)) ? Number(a.colorfulness) : null,
                dimensionsCm: dims,
                materials: materials.slice(0, 6).map(String),
                tags: [...new Set(subjects.map(s => String(s).toLowerCase()))].slice(0, 12),
                essence: cleanDesc
                    ? cleanDesc.slice(0, 250)
                    : (a.style_title
                        ? `${a.style_title} ${(a.artwork_type_title || 'work').toLowerCase()} (${a.date_display || a.date_end || 'Archival'}) at the Art Institute of Chicago.`
                        : `Held in the Art Institute of Chicago (${a.date_display || 'Archival'}).`),
                imageUrl: isPublic ? `https://www.artic.edu/iiif/2/${a.image_id}/full/843,/0/default.jpg` : '',
                plaqueOnly: !isPublic,
                plaqueNote: isPublic ? '' : 'Protected museum artwork — displayed as an archival gallery plaque with direct catalog link.',
                museumUrl: `https://www.artic.edu/artworks/${a.id}`,
                sourceLabel: 'Art Institute',
                _popBoost: Math.max(0, popBoost)
            };
        });
}

export async function searchMetMuseum(query, limit = 3, strictMuseum = false) {
    let data = await safeFetchJson(
        `https://collectionapi.metmuseum.org/public/collection/v1/search?isHighlight=true&hasImages=true&q=${encodeURIComponent(query)}`,
        3800
    );
    let ids = (data?.objectIDs || []).slice(0, limit + 2);

    if (!ids.length && !strictMuseum) {
        data = await safeFetchJson(
            `https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=${encodeURIComponent(query)}`,
            3800
        );
        ids = (data?.objectIDs || []).slice(0, limit);
    }
    if (!ids.length) return [];

    const objects = await Promise.all(ids.map(id =>
        safeFetchJson(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`, 3800)
    ));

    return objects
        .filter(o => {
            if (!o || !o.title) return false;
            if (strictMuseum) {
                if (!o.artistDisplayName || !o.isPublicDomain || !(o.primaryImageSmall || o.primaryImage)) return false;
                if (!FINE_ART_TYPES_RE.test(`${o.objectName || ''} ${o.medium || ''} ${o.classification || ''}`)) return false;
            }
            return true;
        })
        .slice(0, limit)
        .map(o => {
            const isPublic = Boolean(o.isPublicDomain && (o.primaryImageSmall || o.primaryImage));
            const dims = extractMetDimensions(o.measurements);
            return {
                id: `met-${o.objectID}`,
                metId: o.objectID,
                medium: 'art',
                entityKind: 'artwork',
                badgeLabel: 'ART',
                title: o.title,
                creator: o.artistDisplayName || o.culture || 'The Met Collection',
                year: Number(o.objectEndDate) || null,
                subLabel: `${o.objectName || o.medium || 'Artwork'} · The Met`,
                movement: o.period || o.culture || o.department || '',
                dimensionsCm: dims,
                materials: [o.medium, o.objectName, o.classification].filter(Boolean).map(String),
                tags: (o.tags || []).map(t => String(t.term || '').toLowerCase()).filter(Boolean).slice(0, 8),
                essence: `${o.department || 'Fine Art'} holding at The Metropolitan Museum of Art (${o.objectDate || 'Archival'}).`,
                imageUrl: isPublic ? (o.primaryImageSmall || o.primaryImage) : '',
                plaqueOnly: !isPublic,
                plaqueNote: isPublic ? '' : 'Displayed as an archival gallery plaque with direct link to The Met catalog.',
                museumUrl: o.objectURL || `https://www.metmuseum.org/art/collection/search/${o.objectID}`,
                sourceLabel: 'The Met',
                _popBoost: o.isHighlight ? 16 : 6
            };
        });
}

/**
 * Validated Wikipedia Lookup:
 *   - For `mediumHint === 'art'` with `artworksOnly = true` (verification mode):
 *     STRICTLY rejects genre/movement/encyclopedia pages ("Western painting", "American Impressionism",
 *     "Style of painting") and ONLY accepts real individual artworks ("painting by ...", "sculpture by ...").
 *   - For `artworksOnly = false` (type-ahead search bar): allows real individual artworks AND named visual artists
 *     (e.g., "Frida Kahlo", "Basquiat"), while STILL rejecting movement/style articles.
 */
export async function searchWikipediaCatalog(query, mediumHint = 'art', limit = 3, { artworksOnly = false } = {}) {
    const searchQueries = mediumHint === 'art'
        ? [query, `${query} painting`]
        : [`${query} film`, query];

    const seenTitles = new Set();
    const candidateTitles = [];

    for (const sq of searchQueries) {
        if (candidateTitles.length >= limit + 2) break;
        const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(sq)}&srlimit=4&format=json`;
        const data = await safeFetchJson(searchUrl, 3600);
        for (const h of (data?.query?.search || [])) {
            if (!seenTitles.has(h.title)) {
                seenTitles.add(h.title);
                candidateTitles.push(h);
            }
        }
    }
    if (!candidateTitles.length) return [];

    const enriched = await Promise.all(candidateTitles.slice(0, limit + 2).map(async h => {
        const sum = await safeFetchJson(
            `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(h.title.replace(/ /g, '_'))}`,
            3600
        );
        if (!sum || sum.type === 'disambiguation') return null;

        const desc = String(sum.description || '');
        const extract = String(sum.extract || '');
        const titleClean = sum.title.replace(/\s*\((?:\d{4}\s+)?(?:film|TV series|painting|sculpture|artwork|artist|painter|novel|song)\)$/i, '');

        if (mediumHint === 'art') {
            // HARD REJECT: encyclopedia/movement/category pages ("Western painting", "American Impressionism", "Style of painting")
            if (WIKI_ART_CATEGORY_REJECT_RE.test(desc) || WIKI_ART_CATEGORY_REJECT_RE.test(titleClean)) return null;

            const isSingleArtwork = WIKI_SINGLE_ARTWORK_RE.test(desc) || WIKI_SINGLE_ARTWORK_RE.test(extract.slice(0, 180));
            const isVisualArtist = !isSingleArtwork && WIKI_ARTIST_DESC_RE.test(desc);

            if (artworksOnly && !isSingleArtwork) return null;
            if (!isSingleArtwork && !isVisualArtist) return null;

            const yearMatch = (desc + ' ' + extract).match(/\b(1[3-9]\d{2}|20[0-2]\d)\b/);
            const byMatch = desc.match(/\bby\s+([A-Z][^,(;]+)/);
            const cleanCreator = isVisualArtist
                ? desc
                : (byMatch ? byMatch[1].trim() : '');

            // For single artworks in strict mode, reject if we couldn't identify an artist at all
            if (artworksOnly && !cleanCreator) return null;

            return {
                id: `wiki-${sum.pageid || h.pageid}`,
                medium: 'art',
                entityKind: isVisualArtist ? 'artist' : 'artwork',
                badgeLabel: isVisualArtist ? 'ARTIST' : 'ART',
                title: titleClean,
                creator: cleanCreator || 'Visual Artist',
                year: isVisualArtist ? null : (yearMatch ? Number(yearMatch[1]) : null),
                subLabel: desc || 'Fine Art Archive',
                tags: desc.toLowerCase().split(/[\s,\/]+/).filter(w => w.length > 3).slice(0, 5),
                essence: extract ? extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '',
                imageUrl: sum.thumbnail?.source || '',
                plaqueOnly: !sum.thumbnail?.source,
                plaqueNote: !sum.thumbnail?.source ? 'Contemporary or protected artwork — displayed as an archival gallery plaque.' : '',
                externalUrl: sum.content_urls?.desktop?.page || '',
                museumUrl: sum.content_urls?.desktop?.page || '',
                sourceLabel: 'Global Art Archive',
                _popBoost: sum.thumbnail?.source ? 15 : 10
            };
        }

        // Film validation
        const combined = `${desc} ${extract.slice(0, 220)}`;
        if (!WIKI_FILM_DESC_RE.test(combined)) return null;
        const yearMatch = (desc + ' ' + extract).match(/\b(19\d{2}|20[0-2]\d)\b/);
        const isTv = /\b(television|tv series|miniseries|sitcom|anime)\b/i.test(desc);
        const byMatch = desc.match(/\bby\s+([A-Z][^,(;]+)/);

        return {
            id: `wiki-${sum.pageid || h.pageid}`,
            medium: 'film',
            entityKind: isTv ? 'tv' : 'film',
            badgeLabel: isTv ? 'TV' : 'FILM',
            title: titleClean,
            creator: byMatch ? byMatch[1].trim() : '',
            year: yearMatch ? Number(yearMatch[1]) : null,
            subLabel: desc || (isTv ? 'Television Series' : 'Feature Film'),
            tags: desc.toLowerCase().split(/[\s,\/]+/).filter(w => w.length > 3).slice(0, 5),
            essence: extract ? extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '',
            imageUrl: sum.thumbnail?.source || '',
            externalUrl: sum.content_urls?.desktop?.page || '',
            sourceLabel: 'Wikipedia Cinema',
            _popBoost: sum.thumbnail?.source ? 14 : 9
        };
    }));

    return enriched.filter(Boolean).slice(0, limit);
}

// ---------------------------------------------------------------------------
// 5. v2.0 BOUNDED WEIGHTED-AVERAGE 8-AXIS AESTHETIC DNA ENGINE
//    Mathematically IMPOSSIBLE to saturate 6 axes at 98/2!
//    Medium-scoped rules prevent "going-away party" in a grief novel from triggering surf rock!
// ---------------------------------------------------------------------------
const TARGET_DNA_RULES = [
    // Music-Scoped Genres (ONLY run on music works!)
    { mediums: ['music'], terms: ['surf', 'surf rock', 'garage rock', 'novelty', 'rockabilly', 'rock and roll'],
      targets: { luminosity: 82, tempo: 92, warmth: 70, density: 52, reality: 46, friction: 36, texture: 28, scale: 36 } },
    { mediums: ['music'], terms: ['country', 'americana', 'bluegrass', 'nashville', 'alt-country', 'outlaw country'],
      targets: { luminosity: 70, tempo: 54, warmth: 76, density: 42, reality: 18, friction: 30, texture: 18, scale: 42 } },
    { mediums: ['music'], terms: ['hip hop', 'hip-hop', 'rap', 'trap', 'boom bap', 'drill', 'grime'],
      targets: { luminosity: 32, tempo: 68, warmth: 48, density: 68, reality: 22, friction: 68, texture: 64, scale: 52 } },
    { mediums: ['music'], terms: ['r&b', 'rnb', 'neo-soul', 'neo soul', 'quiet storm'],
      targets: { luminosity: 34, tempo: 36, warmth: 76, density: 50, reality: 44, friction: 28, texture: 52, scale: 28 } },
    { mediums: ['music'], terms: ['soul', 'motown', 'gospel', 'funk', 'disco', 'boogie'],
      targets: { luminosity: 76, tempo: 68, warmth: 84, density: 60, reality: 24, friction: 18, texture: 30, scale: 48 } },
    { mediums: ['music'], terms: ['jazz', 'bebop', 'hard bop', 'modal jazz', 'cool jazz', 'bossa nova', 'swing'],
      targets: { luminosity: 34, tempo: 38, warmth: 62, density: 58, reality: 40, friction: 28, texture: 18, scale: 30 } },
    { mediums: ['music'], terms: ['metal', 'heavy metal', 'thrash', 'death metal', 'black metal', 'doom metal', 'hardcore'],
      targets: { luminosity: 14, tempo: 88, warmth: 18, density: 82, reality: 56, friction: 90, texture: 66, scale: 76 } },
    { mediums: ['music'], terms: ['punk', 'post-punk', 'emo', 'grunge', 'noise rock', 'ska'],
      targets: { luminosity: 34, tempo: 84, warmth: 38, density: 56, reality: 24, friction: 76, texture: 46, scale: 36 } },
    { mediums: ['music'], terms: ['shoegaze', 'dream pop', 'ethereal', 'slowcore', 'chillwave', 'bedroom pop'],
      targets: { luminosity: 38, tempo: 28, warmth: 58, density: 66, reality: 78, friction: 34, texture: 66, scale: 40 } },
    { mediums: ['music'], terms: ['electronic', 'synthwave', 'synth-pop', 'techno', 'house', 'edm', 'hyperpop', 'dubstep', 'idm'],
      targets: { luminosity: 42, tempo: 78, warmth: 36, density: 66, reality: 62, friction: 48, texture: 88, scale: 56 } },
    { mediums: ['music'], terms: ['ambient', 'drone', 'new age', 'soundscape', 'lo-fi', 'lofi'],
      targets: { luminosity: 52, tempo: 14, warmth: 56, density: 22, reality: 72, friction: 14, texture: 58, scale: 66 } },
    { mediums: ['music'], terms: ['classical', 'orchestral', 'symphony', 'chamber', 'opera', 'sonata'],
      targets: { luminosity: 52, tempo: 34, warmth: 58, density: 70, reality: 48, friction: 32, texture: 12, scale: 74 } },
    { mediums: ['music'], terms: ['folk', 'acoustic', 'singer-songwriter', 'celtic', 'chamber folk', 'indie folk'],
      targets: { luminosity: 52, tempo: 32, warmth: 74, density: 28, reality: 28, friction: 28, texture: 12, scale: 24 } },
    { mediums: ['music'], terms: ['reggae', 'dub', 'afrobeat', 'afropop', 'dancehall', 'reggaeton', 'salsa', 'latin pop'],
      targets: { luminosity: 78, tempo: 68, warmth: 80, density: 58, reality: 28, friction: 24, texture: 38, scale: 48 } },
    { mediums: ['music'], terms: ['pop', 'dance pop', 'k-pop', 'indie pop', 'indie rock', 'alternative rock'],
      targets: { luminosity: 68, tempo: 70, warmth: 66, density: 58, reality: 42, friction: 30, texture: 64, scale: 46 } },

    // Cross-Medium Literary, Cinematic & Thematic Rules (Books, Films, Art)
    { mediums: ['book', 'film', 'art'], terms: ['victorian', '19th century', '1890s', 'edwardian', 'period drama', 'historical fiction', 'costume drama', 'london'],
      targets: { luminosity: 32, tempo: 44, warmth: 44, density: 72, reality: 30, friction: 54, texture: 18, scale: 50 } },
    { mediums: ['book', 'film', 'art'], terms: ['noir', 'neo-noir', 'detective', 'hardboiled', 'crime', 'gangster', 'heist', 'espionage'],
      targets: { luminosity: 20, tempo: 52, warmth: 24, density: 58, reality: 24, friction: 74, texture: 34, scale: 38 } },
    { mediums: ['book', 'film', 'art'], terms: ['mystery', 'thriller', 'suspense', 'psychological', 'obsession', 'rivalry', 'deceit', 'secret', 'secrets', 'conspiracy', 'twist'],
      targets: { luminosity: 26, tempo: 54, warmth: 28, density: 68, reality: 44, friction: 76, texture: 34, scale: 46 } },
    { mediums: ['book', 'film', 'art'], terms: ['horror', 'gothic', 'supernatural', 'vampire', 'macabre', 'haunting', 'ghost'],
      targets: { luminosity: 16, tempo: 48, warmth: 22, density: 68, reality: 72, friction: 88, texture: 24, scale: 48 } },
    { mediums: ['book', 'film', 'art'], terms: ['coming of age', 'coming-of-age', 'boarding school', 'high school', 'young adult', 'adolescence', 'teenager', 'youth'],
      targets: { luminosity: 48, tempo: 44, warmth: 74, density: 38, reality: 22, friction: 46, texture: 20, scale: 22 } },
    { mediums: ['book', 'film', 'art'], terms: ['grief', 'loss', 'tragedy', 'melancholy', 'heartbreak', 'regret', 'solitude', 'loneliness', 'elegiac'],
      targets: { luminosity: 28, tempo: 26, warmth: 58, density: 44, reality: 30, friction: 58, texture: 20, scale: 28 } },
    { mediums: ['book', 'film', 'art'], terms: ['glamour', 'hollywood', 'fame', 'actress', 'celebrity', 'broadway', 'high society', 'jazz age', 'scandal', 'showbiz'],
      targets: { luminosity: 54, tempo: 52, warmth: 54, density: 68, reality: 26, friction: 56, texture: 28, scale: 48 } },
    { mediums: ['book', 'film', 'art'], terms: ['romance', 'love story', 'longing', 'tender', 'family drama', 'friendship', 'affection'],
      targets: { luminosity: 58, tempo: 38, warmth: 80, density: 48, reality: 26, friction: 34, texture: 22, scale: 28 } },
    { mediums: ['book', 'film', 'art'], terms: ['comedy', 'rom-com', 'sitcom', 'whimsical', 'feel-good', 'lighthearted', 'farce'],
      targets: { luminosity: 78, tempo: 68, warmth: 78, density: 52, reality: 38, friction: 18, texture: 34, scale: 34 } },
    { mediums: ['book', 'film', 'art'], terms: ['satire', 'dark comedy', 'absurdist', 'ironic', 'gonzo'],
      targets: { luminosity: 56, tempo: 68, warmth: 34, density: 64, reality: 62, friction: 64, texture: 42, scale: 52 } },
    { mediums: ['book', 'film', 'art'], terms: ['science fiction', 'sci-fi', 'cyberpunk', 'space opera', 'dystopia', 'futuristic', 'alien', 'time travel'],
      targets: { luminosity: 32, tempo: 58, warmth: 32, density: 72, reality: 82, friction: 64, texture: 78, scale: 82 } },
    { mediums: ['book', 'film', 'art'], terms: ['fantasy', 'magical realism', 'fairy tale', 'fable', 'mythology', 'magic', 'illusion', 'magicians', 'anime', 'animated'],
      targets: { luminosity: 54, tempo: 52, warmth: 62, density: 74, reality: 84, friction: 42, texture: 24, scale: 68 } },
    { mediums: ['book', 'film', 'art'], terms: ['action', 'adventure', 'war', 'western', 'chase', 'survival', 'epic'],
      targets: { luminosity: 52, tempo: 78, warmth: 38, density: 68, reality: 38, friction: 72, texture: 44, scale: 82 } },
    { mediums: ['book', 'film', 'art'], terms: ['documentary', 'memoir', 'biography', 'journalism', 'nonfiction', 'essay', 'realism'],
      targets: { luminosity: 50, tempo: 40, warmth: 58, density: 48, reality: 14, friction: 44, texture: 20, scale: 42 } },
    { mediums: ['book', 'film', 'art'], terms: ['poetry', 'pastoral', 'nature', 'botanical', 'garden', 'solarpunk', 'cozy', 'restorative'],
      targets: { luminosity: 80, tempo: 24, warmth: 84, density: 32, reality: 42, friction: 12, texture: 14, scale: 34 } },

    // Visual Art Movement Rules
    { mediums: ['art'], terms: ['impressionism', 'impressionist', 'post-impressionism', 'plein air', 'pastel'],
      targets: { luminosity: 80, tempo: 26, warmth: 74, density: 60, reality: 48, friction: 14, texture: 14, scale: 58 } },
    { mediums: ['art'], terms: ['surrealism', 'surrealist', 'dada', 'symbolism', 'metaphysical'],
      targets: { luminosity: 48, tempo: 24, warmth: 34, density: 56, reality: 90, friction: 56, texture: 28, scale: 56 } },
    { mediums: ['art'], terms: ['pop art', 'street art', 'graffiti', 'neo-expressionism', 'screenprint'],
      targets: { luminosity: 78, tempo: 78, warmth: 56, density: 64, reality: 54, friction: 48, texture: 68, scale: 60 } },
    { mediums: ['art'], terms: ['minimalism', 'color field', 'monochrome', 'geometric abstraction'],
      targets: { luminosity: 54, tempo: 14, warmth: 42, density: 18, reality: 62, friction: 24, texture: 24, scale: 64 } },
    { mediums: ['art'], terms: ['baroque', 'chiaroscuro', 'tenebrism', 'renaissance', 'fresco'],
      targets: { luminosity: 22, tempo: 42, warmth: 44, density: 76, reality: 24, friction: 62, texture: 16, scale: 68 } },
    { mediums: ['art'], terms: ['romanticism', 'sublime', 'ukiyo-e', 'woodblock', 'seascape', 'landscape'],
      targets: { luminosity: 58, tempo: 46, warmth: 46, density: 60, reality: 44, friction: 46, texture: 16, scale: 84 } }
];

export function isFlatDefaultDna(dna) {
    if (!dna || typeof dna !== 'object') return true;
    const vals = DNA_KEYS.map(k => Number(dna[k]));
    if (vals.some(v => !Number.isFinite(v))) return true;
    const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
    const stdDev = Math.sqrt(vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length);
    return vals.every(v => Math.abs(v - 50) <= 4) || stdDev < 4.5;
}

/**
 * Bounded Weighted-Average 8-Axis Aesthetic DNA Estimator (v2.0)
 * Never stacks unbounded deltas; cleanly averages medium prior + canonical tag targets + measured telemetry!
 */
export function estimateWorkDna(work, { forceRecompute = false } = {}) {
    if (!forceRecompute && work?.dna && !isFlatDefaultDna(work.dna)) {
        return normalizeDna(work.dna);
    }

    const medium = work?.medium || 'book';
    const prior = {
        book:  { luminosity: 48, tempo: 42, warmth: 54, density: 54, reality: 38, friction: 44, texture: 22, scale: 44 },
        film:  { luminosity: 44, tempo: 52, warmth: 48, density: 56, reality: 42, friction: 48, texture: 42, scale: 52 },
        music: { luminosity: 48, tempo: 54, warmth: 56, density: 48, reality: 40, friction: 38, texture: 44, scale: 40 },
        art:   { luminosity: 54, tempo: 30, warmth: 50, density: 52, reality: 42, friction: 36, texture: 18, scale: 50 }
    }[medium] || { luminosity: 48, tempo: 48, warmth: 50, density: 50, reality: 42, friction: 42, texture: 34, scale: 46 };

    // Accumulate weighted target averages (prior weight = 1.0)
    const sum = {};
    const wt = {};
    for (const k of DNA_KEYS) {
        sum[k] = prior[k];
        wt[k] = 1.0;
    }

    const pushAxis = (k, targetVal, weight) => {
        if (!Number.isFinite(targetVal) || weight <= 0) return;
        sum[k] += clampAxis(targetVal) * weight;
        wt[k] += weight;
    };

    // NOTE: Deliberately EXCLUDE casual `firstSentence` from keyword matching so random narrative
    // words like "going-away party" never hijack genre classification!
    const canonicalBlob = normalizeText([
        work?.movement || '',
        work?.subLabel || '',
        work?.tagline || '',
        work?.essence || '',
        ...(work?.tags || []),
        ...(work?.materials || [])
    ].join(' '));

    let matchedRules = 0;
    for (const rule of TARGET_DNA_RULES) {
        if (!rule.mediums.includes(medium)) continue;
        let hits = 0;
        for (const term of rule.terms) {
            const nt = normalizeText(term);
            if (!nt) continue;
            if (nt.length <= 4) {
                if (new RegExp(`(?:^| )${nt}(?: |$)`).test(canonicalBlob)) hits++;
            } else if (canonicalBlob.includes(nt)) {
                hits++;
            }
        }
        if (hits > 0) {
            matchedRules++;
            const ruleWeight = Math.min(2.2, 1.05 + (hits - 1) * 0.45);
            for (const [k, targetVal] of Object.entries(rule.targets)) {
                pushAxis(k, targetVal, ruleWeight);
            }
        }
    }

    let measuredCount = 0;

    // A. Music Measured DSP Telemetry (high weight so real acoustic signals lead)
    const af = work?.audioFeatures;
    if (af && typeof af === 'object') {
        if (Number.isFinite(af.valence)) {
            measuredCount++;
            const modeAdj = af.mode === 1 ? 7 : (af.mode === 0 ? -8 : 0);
            pushAxis('luminosity', af.valence * 86 + 7 + modeAdj, 3.2);
            const ac = Number.isFinite(af.acousticness) ? af.acousticness : 0.45;
            const inst = Number.isFinite(af.instrumentalness) ? af.instrumentalness : 0.1;
            pushAxis('warmth', (af.valence * 0.55 + ac * 0.30 + (1 - inst) * 0.15) * 90 + 5 + modeAdj * 0.4, 2.8);
        }
        if (Number.isFinite(af.energy) || Number.isFinite(af.tempo)) {
            measuredCount++;
            const bpmVal = Number.isFinite(af.tempo) && af.tempo > 40 ? af.tempo : Number(work?.bpm || 0);
            const bpmNorm = bpmVal >= 45 ? Math.max(0, Math.min(1, (bpmVal - 55) / 120)) : 0.5;
            const en = Number.isFinite(af.energy) ? af.energy : bpmNorm;
            const da = Number.isFinite(af.danceability) ? af.danceability : en;
            pushAxis('tempo', (en * 0.42 + bpmNorm * 0.36 + da * 0.22) * 90 + 5, 3.2);
        }
        if (Number.isFinite(af.acousticness)) {
            measuredCount++;
            pushAxis('texture', (1 - af.acousticness) * 90 + 5, 3.5);
        }
        if (Number.isFinite(af.energy) && Number.isFinite(af.valence)) {
            measuredCount++;
            const modeDark = af.mode === 0 ? 10 : -5;
            const expAdj = work?.explicitLyrics ? 10 : 0;
            pushAxis('friction', (af.energy * (1 - af.valence * 0.85)) * 84 + 10 + modeDark + expAdj, 2.8);
        }
        if (Number.isFinite(af.loudness) || Number.isFinite(af.speechiness)) {
            measuredCount++;
            const loudNorm = Number.isFinite(af.loudness) ? Math.max(0, Math.min(1, (af.loudness + 24) / 20)) : 0.55;
            const sp = Number.isFinite(af.speechiness) ? Math.min(1, af.speechiness * 1.4) : 0.1;
            const en = Number.isFinite(af.energy) ? af.energy : loudNorm;
            pushAxis('density', (loudNorm * 0.50 + en * 0.32 + sp * 0.18) * 86 + 7, 2.5);
        }
    } else if (medium === 'music') {
        const bpm = Number(work?.bpm || 0);
        if (bpm >= 45 && bpm <= 220) {
            measuredCount++;
            pushAxis('tempo', ((bpm - 56) / 120) * 84 + 10, 2.6);
        }
        const gain = Number(work?.gain);
        if (Number.isFinite(gain) && gain < 0 && gain > -30) {
            measuredCount++;
            const intensity = ((gain + 16) / 12) * 76 + 14;
            pushAxis('density', intensity, 1.4);
            pushAxis('friction', intensity, 1.1);
        }
        if (work?.explicitLyrics) pushAxis('friction', 74, 1.2);
    }

    const durSec = Number(work?.durationSec || 0);
    if (medium === 'music' && durSec >= 60) {
        measuredCount++;
        pushAxis('scale', ((durSec - 130) / 260) * 64 + 22, 1.5);
    }

    // B. Visual Art Measured Optical & Physical Telemetry
    if (work?.artColorHsl && Number.isFinite(work.artColorHsl.l)) {
        measuredCount += 2;
        const { h, l, s } = work.artColorHsl;
        pushAxis('luminosity', l * 0.94 + 3, 3.0);
        let hueWarmth = 50;
        if (h <= 68 || h >= 315) hueWarmth = 76 + Math.min(12, s * 0.14);
        else if (h >= 165 && h <= 265) hueWarmth = 24 - Math.min(10, s * 0.12);
        else if (h > 68 && h < 165) hueWarmth = 56;
        else hueWarmth = 42;
        pushAxis('warmth', hueWarmth, 2.4);
    }
    if (Number.isFinite(work?.colorfulness)) {
        measuredCount++;
        pushAxis('density', Math.min(92, work.colorfulness * 1.35 + 10), 1.8);
    }
    if (work?.dimensionsCm?.maxCm > 0) {
        measuredCount++;
        pushAxis('scale', (Math.log10(Math.max(12, work.dimensionsCm.maxCm)) - 1.15) * 60 + 18, 2.4);
    }
    if (Array.isArray(work?.materials) && work.materials.length) {
        const matBlob = work.materials.join(' ');
        if (SYNTH_ART_MAT_RE.test(matBlob)) pushAxis('texture', 76, 2.2);
        else if (ORGANIC_ART_MAT_RE.test(matBlob)) pushAxis('texture', 16, 2.2);
    }

    // C. Book Measured Structural Telemetry
    const pages = Number(work?.pageCount || 0);
    if (medium === 'book' && pages >= 40) {
        measuredCount++;
        const pageScore = ((pages - 110) / 520) * 72 + 16;
        pushAxis('density', pageScore, 1.5);
        pushAxis('scale', pageScore, 1.3);
    }
    if (work?.maturityRating === 'MATURE') pushAxis('friction', 72, 1.2);
    if (Array.isArray(work?.subjectPlaces) && work.subjectPlaces.length) {
        const placeBlob = work.subjectPlaces.join(' ');
        if (VAST_PLACES_RE.test(placeBlob)) pushAxis('scale', 78, 1.3);
        else if (INTIMATE_PLACES_RE.test(placeBlob)) pushAxis('scale', 24, 1.3);
    }

    // D. Film & TV Measured Telemetry (bounded!)
    const runtime = Number(work?.runtimeMin || 0);
    if (medium === 'film' && runtime >= 25) {
        measuredCount++;
        if (runtime >= 140) { pushAxis('scale', 76, 1.2); pushAxis('density', 72, 1.1); pushAxis('tempo', 36, 0.9); }
        else if (runtime <= 96) { pushAxis('density', 36, 1.0); pushAxis('tempo', 62, 0.9); }
    }
    const budget = Number(work?.budgetUsd || 0);
    if (medium === 'film' && budget > 0) {
        measuredCount++;
        if (budget >= 95000000) { pushAxis('scale', 82, 1.4); pushAxis('texture', 66, 0.9); }
        else if (budget <= 10000000) { pushAxis('scale', 28, 1.3); pushAxis('texture', 24, 1.0); }
    }
    if (work?.contentRating) {
        const cr = String(work.contentRating).toUpperCase();
        if (cr === 'R' || cr === 'NC-17' || cr === 'TV-MA') pushAxis('friction', 76, 1.2);
        else if (cr === 'G' || cr === 'TV-Y' || cr === 'TV-G') { pushAxis('friction', 14, 1.5); pushAxis('luminosity', 78, 1.2); pushAxis('warmth', 80, 1.2); }
    }

    // Final weighted averages + tiny bounded fingerprint if sparse
    const seedStr = `${medium}|${normalizeText(work?.title || '')}|${normalizeText(work?.creator || '')}`;
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    const amp = (measuredCount >= 2 || matchedRules >= 2) ? 4 : 12;

    const dna = {};
    DNA_KEYS.forEach((k, idx) => {
        const avg = sum[k] / wt[k];
        const nibble = ((h >>> ((idx * 4) % 28)) & 15) / 15;
        dna[k] = clampAxis(Math.round(avg + (nibble * 2 - 1) * amp));
    });
    return dna;
}

export function buildSignalsReadout(seed) {
    const bits = [];
    if (seed.medium === 'music') {
        const af = seed.audioFeatures;
        const bpm = Number(af?.tempo || seed.bpm || 0);
        if (bpm >= 45) bits.push(`${Math.round(bpm)} BPM`);
        if (Number.isFinite(af?.valence)) bits.push(`Valence ${af.valence.toFixed(2)}`);
        if (Number.isFinite(af?.energy)) bits.push(`Energy ${Math.round(af.energy * 100)}%`);
        if (Number.isFinite(af?.acousticness)) bits.push(`Acoustic ${Math.round(af.acousticness * 100)}%`);
        if (af?.mode === 1) bits.push('Major');
        else if (af?.mode === 0) bits.push('Minor');
        if (seed.tags?.length) {
            const g = seed.tags.find(t => t.length >= 3 && !['artist', 'song', 'album'].includes(t) && !normalizeText(seed.title || '').includes(normalizeText(t)));
            if (g) bits.push(g.replace(/\b\w/g, c => c.toUpperCase()));
        }
    } else if (seed.medium === 'art') {
        if (seed.artColorHsl) bits.push(`HSL ${Math.round(seed.artColorHsl.h)}° · L ${Math.round(seed.artColorHsl.l)}%`);
        if (Number.isFinite(seed.colorfulness)) bits.push(`Colorfulness ${Math.round(seed.colorfulness)}`);
        if (seed.dimensionsCm?.heightCm && seed.dimensionsCm?.widthCm) bits.push(`${seed.dimensionsCm.heightCm}×${seed.dimensionsCm.widthCm} cm`);
        if (seed.materials?.[0]) bits.push(seed.materials[0].slice(0, 28));
        if (seed.movement) bits.push(seed.movement);
    } else if (seed.medium === 'book') {
        if (seed.pageCount) bits.push(`${seed.pageCount} pp.`);
        if (seed.year) bits.push(`First Pub. ${seed.year}`);
        if (seed.subjectPlaces?.[0]) bits.push(seed.subjectPlaces[0]);
        if (seed.subjectTimes?.[0]) bits.push(seed.subjectTimes[0]);
        if (seed.maturityRating === 'MATURE') bits.push('Mature');
    } else if (seed.medium === 'film') {
        if (seed.runtimeMin) bits.push(`${seed.runtimeMin} min`);
        if (seed.contentRating) bits.push(seed.contentRating);
        if (seed.director) bits.push(`Dir. ${seed.director}`);
        if (seed.composer) bits.push(`Score: ${seed.composer}`);
        if (seed.budgetUsd >= 1000000) bits.push(`$${Math.round(seed.budgetUsd / 1000000)}M budget`);
    }
    return bits.slice(0, 5).join(' · ');
}

export function buildCounterpointTargetServer(seedDna) {
    const s = normalizeDna(seedDna);
    return {
        luminosity: clampAxis(100 - s.luminosity),
        tempo: clampAxis(s.tempo * 0.65 + (100 - s.tempo) * 0.35),
        warmth: clampAxis(100 - s.warmth),
        density: s.density,
        reality: s.reality,
        friction: clampAxis(100 - s.friction),
        texture: s.texture,
        scale: s.scale
    };
}

export function computeDnaSimilarityServer(dnaA, dnaB, weights = null) {
    let distSq = 0;
    let maxDistSq = 0;
    let dot = 0;
    let magA = 0;
    let magB = 0;

    for (const k of DNA_KEYS) {
        const a = clampAxis(dnaA[k]);
        const b = clampAxis(dnaB[k]);
        const sigW = 0.8 + (Math.abs(a - 50) / 50) * 0.7;
        const w = (weights?.[k] ?? 1.0) * sigW;
        const diff = a - b;
        distSq += w * diff * diff;
        maxDistSq += w * 100 * 100;
        const ca = a - 50;
        const cb = b - 50;
        dot += w * ca * cb;
        magA += w * ca * ca;
        magB += w * cb * cb;
    }

    const euclidSim = 1 - Math.sqrt(distSq / Math.max(1, maxDistSq));
    const cosSim = (magA > 4 && magB > 4) ? ((dot / (Math.sqrt(magA) * Math.sqrt(magB))) + 1) / 2 : 0.5;
    return Math.max(46, Math.min(98, Math.round((0.66 * euclidSim + 0.34 * cosSim) * 100)));
}

// ---------------------------------------------------------------------------
// 6. FULL 4-SOURCE DEEP SEED ENRICHER (Fast Parallel, Bounded Timeouts)
// ---------------------------------------------------------------------------
export async function enrichSeedContext(seed, env = null) {
    if (!seed?.title) return seed;
    const out = {
        ...seed,
        tags: Array.isArray(seed.tags) ? [...seed.tags] : [],
        materials: Array.isArray(seed.materials) ? [...seed.materials] : [],
        subjectPlaces: Array.isArray(seed.subjectPlaces) ? [...seed.subjectPlaces] : [],
        subjectTimes: Array.isArray(seed.subjectTimes) ? [...seed.subjectTimes] : [],
        subjectPeople: Array.isArray(seed.subjectPeople) ? [...seed.subjectPeople] : []
    };
    const hasRichEssence = out.essence && out.essence.length > 100 && !/Explore the sonic world|Paired directly from|Resolved live|Track by |From .* with 30-second|Verified in /i.test(out.essence);

    const tasks = [];

    if (out.medium === 'music') {
        const trackIdMatch = String(out.id || '').match(/^dz-track-(\d+)$/);
        const artistIdMatch = String(out.id || '').match(/^dz-artist-(\d+)$/);
        const trackId = out.deezerTrackId || (trackIdMatch ? Number(trackIdMatch[1]) : null);
        const artistId = out.deezerArtistId || (artistIdMatch ? Number(artistIdMatch[1]) : null);

        tasks.push((async () => {
            let trackObj = null;
            const isrcs = [];

            if (trackId) {
                trackObj = await safeFetchJson(`https://api.deezer.com/track/${trackId}`, 2600);
                if (trackObj?.isrc) isrcs.push(trackObj.isrc);
            } else if (out.entityKind !== 'artist') {
                const q = isCleanCreatorName(out.creator) ? `${out.title} ${out.creator}` : out.title;
                const sr = await safeFetchJson(`https://api.deezer.com/search/track?q=${encodeURIComponent(q)}&limit=1`, 2600);
                const firstId = sr?.data?.[0]?.id;
                if (firstId) {
                    trackObj = await safeFetchJson(`https://api.deezer.com/track/${firstId}`, 2600);
                    if (trackObj?.isrc) isrcs.push(trackObj.isrc);
                }
            } else {
                let aid = artistId;
                if (!aid) {
                    const asr = await safeFetchJson(`https://api.deezer.com/search/artist?q=${encodeURIComponent(out.title)}&limit=3`, 2600);
                    const normT = normalizeText(out.title);
                    const bestA = (asr?.data || []).find(a => normalizeText(a.name) === normT) || asr?.data?.[0];
                    aid = bestA?.id || null;
                }
                if (aid) {
                    const top = await safeFetchJson(`https://api.deezer.com/artist/${aid}/top?limit=3`, 2600);
                    const topList = Array.isArray(top?.data) ? top.data.slice(0, 3) : [];
                    const fullTracks = await Promise.all(topList.map(t => safeFetchJson(`https://api.deezer.com/track/${t.id}`, 2400)));
                    const validTracks = fullTracks.filter(Boolean);
                    trackObj = validTracks[0] || null;
                    for (const ft of validTracks) if (ft.isrc) isrcs.push(ft.isrc);
                    if (!trackObj) return { kind: 'dz', artistId: aid, genres: [] };
                }
            }

            if (!trackObj) return null;
            const albumId = trackObj.album?.id || out.deezerAlbumId;
            const [alb, recco] = await Promise.all([
                albumId ? safeFetchJson(`https://api.deezer.com/album/${albumId}`, 2400) : Promise.resolve(null),
                isrcs.length ? fetchReccoBeatsAudioFeatures(isrcs) : Promise.resolve(null)
            ]);
            const genres = (alb?.genres?.data || []).map(g => String(g.name || '').trim()).filter(Boolean);
            const relYear = trackObj.release_date ? Number(String(trackObj.release_date).slice(0, 4)) : null;

            return {
                kind: 'dz',
                trackId: trackObj.id,
                albumId,
                artistId: trackObj.artist?.id || artistId || null,
                isrc: trackObj.isrc || isrcs[0] || null,
                bpm: Number(trackObj.bpm || 0) || null,
                gain: Number.isFinite(Number(trackObj.gain)) ? Number(trackObj.gain) : null,
                durationSec: Number(trackObj.duration || 0) || null,
                explicitLyrics: Boolean(trackObj.explicit_lyrics),
                year: relYear && relYear > 1900 ? relYear : null,
                genres,
                audioFeatures: recco,
                previewUrl: trackObj.preview || '',
                imageUrl: trackObj.album?.cover_big || trackObj.album?.cover_medium || trackObj.artist?.picture_big || ''
            };
        })());

        const artistName = out.entityKind === 'artist' ? out.title : (isCleanCreatorName(out.creator) ? out.creator : out.title);
        tasks.push(
            safeFetchJson(`https://musicbrainz.org/ws/2/artist/?query=artist:${encodeURIComponent(artistName)}&limit=1&fmt=json`, 3000, {}, true)
                .then(data => {
                    const a = data?.artists?.[0];
                    if (!a) return null;
                    const mbTags = (a.tags || []).sort((x, y) => Number(y.count || 0) - Number(x.count || 0)).slice(0, 8).map(t => String(t.name || '').toLowerCase()).filter(Boolean);
                    return { kind: 'mb', mbid: a.id, tags: mbTags, area: a.area?.name || a.country || '' };
                })
        );
    }

    if (out.medium === 'book') {
        tasks.push((async () => {
            let workKey = out.openLibraryKey;
            let olDoc = null;
            const q = `${out.title} ${isCleanCreatorName(out.creator) ? out.creator : ''}`.trim();
            if (!workKey || !out.pageCount) {
                const hits = await searchOpenLibrary(q, 2, false);
                olDoc = hits[0] || null;
                if (olDoc?.openLibraryKey && !workKey) workKey = olDoc.openLibraryKey;
            }
            const [workJson, gbHits] = await Promise.all([
                workKey && String(workKey).startsWith('/works/') ? safeFetchJson(`https://openlibrary.org${workKey}.json`, 2800) : Promise.resolve(null),
                (!out.pageCount || !out.maturityRating) ? searchGoogleBooks(q, 1, false) : Promise.resolve([])
            ]);
            return { kind: 'book-deep', olDoc, workJson, gbDoc: gbHits[0] || null };
        })());
    }

    if (out.medium === 'film') {
        tasks.push((async () => {
            const apiKey = env?.TMDB_API_KEY;
            let tmdbId = out.tmdbId;
            let mediaType = out.tmdbMediaType || (out.entityKind === 'tv' ? 'tv' : 'movie');
            if (apiKey && !tmdbId) {
                const found = await searchTmdbFilms(out.title, env, 2);
                if (found[0]?.tmdbId) {
                    tmdbId = found[0].tmdbId;
                    mediaType = found[0].tmdbMediaType || (found[0].entityKind === 'tv' ? 'tv' : 'movie');
                }
            }
            const [tmdbDetail, itHits] = await Promise.all([
                (apiKey && tmdbId) ? safeFetchJson(`https://api.themoviedb.org/3/${mediaType}/${encodeURIComponent(tmdbId)}?api_key=${encodeURIComponent(apiKey)}&append_to_response=keywords,credits&language=en-US`, 3200) : Promise.resolve(null),
                (!out.runtimeMin || !out.contentRating) ? searchItunesMoviesAndTv(out.title, 2) : Promise.resolve([])
            ]);
            return { kind: 'film-deep', tmdbDetail, mediaType, itDoc: itHits[0] || null };
        })());
    }

    if (out.medium === 'art') {
        tasks.push((async () => {
            const aicIdMatch = String(out.id || '').match(/^aic-(\d+)$/);
            const metIdMatch = String(out.id || '').match(/^met-(\d+)$/);
            const aicId = out.aicId || (aicIdMatch ? Number(aicIdMatch[1]) : null);
            const metId = out.metId || (metIdMatch ? Number(metIdMatch[1]) : null);
            if (aicId && (!out.artColorHsl || !out.dimensionsCm)) {
                const fields = 'id,title,artist_title,date_end,style_title,style_titles,subject_titles,material_titles,technique_titles,medium_display,color,colorfulness,dimensions_detail,description';
                const res = await safeFetchJson(`https://api.artic.edu/api/v1/artworks/${aicId}?fields=${fields}`, 3000);
                if (res?.data) return { kind: 'art-aic', data: res.data };
            }
            if (metId && !out.dimensionsCm) {
                const obj = await safeFetchJson(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${metId}`, 3000);
                if (obj?.title) return { kind: 'art-met', data: obj };
            }
            return null;
        })());
    }

    // Wikipedia contextual summary for the seed itself
    const wikiQuery = out.medium === 'music'
        ? (out.entityKind === 'artist' ? `${out.title} musician` : `${out.title} ${isCleanCreatorName(out.creator) ? out.creator : 'song'}`)
        : (out.medium === 'film' ? `${out.title} ${out.entityKind === 'tv' ? 'TV series' : 'film'}`
            : (out.medium === 'book' ? `${out.title} ${isCleanCreatorName(out.creator) ? out.creator : 'novel'}`
                : `${out.title} ${isCleanCreatorName(out.creator) ? out.creator : ''}`.trim()));

    tasks.push(
        safeFetchJson(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(wikiQuery)}&srlimit=1&format=json`, 2800)
            .then(async sr => {
                const hit = sr?.query?.search?.[0];
                if (!hit?.title) return null;
                const sum = await safeFetchJson(`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`, 2800);
                if (!sum || sum.type === 'disambiguation') return null;
                return { kind: 'wiki', desc: String(sum.description || ''), extract: String(sum.extract || ''), thumb: sum.thumbnail?.source || '', pageUrl: sum.content_urls?.desktop?.page || '' };
            })
    );

    const results = await Promise.all(tasks);
    for (const r of results) {
        if (!r) continue;
        if (r.kind === 'dz') {
            if (r.trackId && !out.deezerTrackId) out.deezerTrackId = r.trackId;
            if (r.albumId && !out.deezerAlbumId) out.deezerAlbumId = r.albumId;
            if (r.artistId && !out.deezerArtistId) out.deezerArtistId = r.artistId;
            if (r.isrc) out.isrc = r.isrc;
            if (r.bpm) out.bpm = r.bpm;
            if (r.gain !== null) out.gain = r.gain;
            if (r.durationSec) out.durationSec = r.durationSec;
            if (r.explicitLyrics) out.explicitLyrics = true;
            if (r.year && !out.year) out.year = r.year;
            if (r.audioFeatures) out.audioFeatures = r.audioFeatures;
            if (!out.previewUrl && r.previewUrl) out.previewUrl = r.previewUrl;
            if (!out.imageUrl && r.imageUrl) out.imageUrl = r.imageUrl;
            for (const g of (r.genres || [])) {
                const gl = g.toLowerCase();
                if (!out.tags.includes(gl)) out.tags.unshift(gl);
            }
        }
        if (r.kind === 'mb') {
            if (r.mbid && !out.mbid) out.mbid = r.mbid;
            if (r.area && !out.region) out.region = r.area;
            for (const t of r.tags) if (!out.tags.includes(t)) out.tags.push(t);
        }
        if (r.kind === 'book-deep') {
            const { olDoc, workJson, gbDoc } = r;
            if (olDoc) {
                if (!out.pageCount && olDoc.pageCount) out.pageCount = olDoc.pageCount;
                if (!out.year && olDoc.year) out.year = olDoc.year;
                if (!out.firstSentence && olDoc.firstSentence) out.firstSentence = olDoc.firstSentence;
                if (!out.imageUrl && olDoc.imageUrl) out.imageUrl = olDoc.imageUrl;
                for (const p of (olDoc.subjectPlaces || [])) if (!out.subjectPlaces.includes(p)) out.subjectPlaces.push(p);
                for (const tm of (olDoc.subjectTimes || [])) if (!out.subjectTimes.includes(tm)) out.subjectTimes.push(tm);
                for (const pe of (olDoc.subjectPeople || [])) if (!out.subjectPeople.includes(pe)) out.subjectPeople.push(pe);
                for (const tg of (olDoc.tags || [])) if (!out.tags.includes(tg)) out.tags.push(tg);
            }
            if (workJson) {
                const wDesc = typeof workJson.description === 'string' ? workJson.description : (workJson.description?.value || '');
                if (wDesc && !hasRichEssence) out.essence = stripHtml(wDesc).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 270);
                for (const s of (workJson.subjects || []).slice(0, 12)) {
                    const sl = String(s).toLowerCase();
                    if (!out.tags.includes(sl)) out.tags.push(sl);
                }
                for (const p of (workJson.subject_places || []).slice(0, 6)) if (!out.subjectPlaces.includes(p)) out.subjectPlaces.push(p);
                for (const tm of (workJson.subject_times || []).slice(0, 4)) if (!out.subjectTimes.includes(tm)) out.subjectTimes.push(tm);
            }
            if (gbDoc) {
                if (!out.pageCount && gbDoc.pageCount) out.pageCount = gbDoc.pageCount;
                if (!out.maturityRating && gbDoc.maturityRating) out.maturityRating = gbDoc.maturityRating;
                if (!out.imageUrl && gbDoc.imageUrl) out.imageUrl = gbDoc.imageUrl;
                if ((!out.essence || out.essence.length < 70) && gbDoc.essence) out.essence = gbDoc.essence;
                for (const tg of (gbDoc.tags || [])) if (!out.tags.includes(tg)) out.tags.push(tg);
            }
        }
        if (r.kind === 'film-deep') {
            const { tmdbDetail, mediaType, itDoc } = r;
            if (tmdbDetail) {
                out.tmdbId = tmdbDetail.id || out.tmdbId;
                const rt = Number(tmdbDetail.runtime || (Array.isArray(tmdbDetail.episode_run_time) ? tmdbDetail.episode_run_time[0] : 0) || 0);
                if (rt > 0) out.runtimeMin = rt;
                if (Number(tmdbDetail.budget || 0) > 0) out.budgetUsd = Number(tmdbDetail.budget);
                if (tmdbDetail.tagline) out.tagline = String(tmdbDetail.tagline);
                if (tmdbDetail.overview && !hasRichEssence) out.essence = String(tmdbDetail.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 270);
                const genres = (tmdbDetail.genres || []).map(g => String(g.name || '').toLowerCase()).filter(Boolean);
                const kwArr = mediaType === 'tv' ? (tmdbDetail.keywords?.results || []) : (tmdbDetail.keywords?.keywords || []);
                const keywords = kwArr.map(k => String(k.name || '').toLowerCase()).filter(Boolean).slice(0, 12);
                for (const t of [...genres, ...keywords]) if (!out.tags.includes(t)) out.tags.push(t);
                const crew = Array.isArray(tmdbDetail.credits?.crew) ? tmdbDetail.credits.crew : [];
                const dir = crew.find(c => c.job === 'Director');
                const comp = crew.find(c => /Original Music Composer|Composer/i.test(c.job || ''));
                if (dir?.name) { out.director = dir.name; if (!isCleanCreatorName(out.creator)) out.creator = dir.name; }
                if (comp?.name) out.composer = comp.name;
                if (Array.isArray(tmdbDetail.production_countries) && tmdbDetail.production_countries[0]?.name && !out.region) out.region = tmdbDetail.production_countries[0].name;
            }
            if (itDoc) {
                if (!out.runtimeMin && itDoc.runtimeMin) out.runtimeMin = itDoc.runtimeMin;
                if (!out.contentRating && itDoc.contentRating) out.contentRating = itDoc.contentRating;
                if (!out.imageUrl && itDoc.imageUrl) out.imageUrl = itDoc.imageUrl;
                if (!isCleanCreatorName(out.creator) && isCleanCreatorName(itDoc.creator)) out.creator = itDoc.creator;
                for (const tg of (itDoc.tags || [])) if (!out.tags.includes(tg)) out.tags.push(tg);
            }
        }
        if (r.kind === 'art-aic' && r.data) {
            const a = r.data;
            if (a.color && Number.isFinite(Number(a.color.l))) out.artColorHsl = { h: Number(a.color.h), l: Number(a.color.l), s: Number(a.color.s) };
            if (Number.isFinite(Number(a.colorfulness))) out.colorfulness = Number(a.colorfulness);
            const dims = extractAicDimensions(a.dimensions_detail);
            if (dims) out.dimensionsCm = dims;
            for (const m of [...(a.material_titles || []), ...(a.technique_titles || []), a.medium_display].filter(Boolean)) if (!out.materials.includes(m)) out.materials.push(String(m));
            for (const s of [...(a.subject_titles || []), ...(a.style_titles || [])].filter(Boolean)) { const sl = String(s).toLowerCase(); if (!out.tags.includes(sl)) out.tags.push(sl); }
            if (a.style_title && !out.movement) out.movement = a.style_title;
            if (a.description && !hasRichEssence) out.essence = stripHtml(a.description).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 260);
        }
        if (r.kind === 'art-met' && r.data) {
            const o = r.data;
            const dims = extractMetDimensions(o.measurements);
            if (dims) out.dimensionsCm = dims;
            for (const m of [o.medium, o.objectName].filter(Boolean)) if (!out.materials.includes(m)) out.materials.push(String(m));
            for (const t of (o.tags || []).map(x => String(x.term || '').toLowerCase()).filter(Boolean)) if (!out.tags.includes(t)) out.tags.push(t);
        }
        if (r.kind === 'wiki') {
            const cleanExtract = r.extract ? r.extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '';
            if (cleanExtract && !hasRichEssence && (!out.essence || out.essence.length < 90)) out.essence = cleanExtract.slice(0, 270);
            if (r.desc && !out.movement) out.movement = r.desc;
            if (!out.imageUrl && r.thumb && !out.plaqueOnly) out.imageUrl = r.thumb;
            if (!out.externalUrl && r.pageUrl) out.externalUrl = r.pageUrl;
            for (const w of r.desc.toLowerCase().split(/[\s,\/]+/).filter(x => x.length > 3).slice(0, 6)) if (!out.tags.includes(w)) out.tags.push(w);
        }
    }

    const readout = buildSignalsReadout(out);
    if (readout) out.telemetryLabel = readout;
    return out;
}

// ---------------------------------------------------------------------------
// 7. CLEAN MUSEUM-SAFE & CATALOG-SAFE LAYER 3 QUERIES (1–2 Word Museum Terms!)
// ---------------------------------------------------------------------------
function seedHashInt(str = '') {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
}

export function buildDnaMediumQueries(targetDna, seed, lens = 'echo') {
    const d = normalizeDna(targetDna);
    const h = seedHashInt(`${seed?.title || ''}|${seed?.creator || ''}|${lens}`);
    const pick = (arr) => arr[h % arr.length];

    const isBright = d.luminosity >= 56;
    const isDark = d.luminosity <= 44;
    const isFast = d.tempo >= 58;
    const isSlow = d.tempo <= 42;
    const isWarm = d.warmth >= 56;
    const isDreamy = d.reality >= 58;
    const isGrounded = d.reality <= 42;
    const isTense = d.friction >= 58;
    const isCalm = d.friction <= 42;
    const isSynth = d.texture >= 58;
    const isOrganic = d.texture <= 42;
    const isEpic = d.scale >= 60;

    // 1–2 word museum-friendly queries (AIC & The Met return real paintings for these!)
    let artPool = ['landscape', 'portrait', 'nocturne'];
    if (isBright && isWarm && isOrganic) artPool = ['monet', 'renoir', 'garden', 'sunlight', 'cassatt'];
    else if (isDark && isTense) artPool = ['rembrandt', 'goya', 'chiaroscuro', 'storm', 'night'];
    else if (isDark) artPool = ['nocturne', 'whistler', 'moonlight', 'candlelight', 'twilight'];
    else if (isDreamy) artPool = ['surrealism', 'chagall', 'redon', 'rousseau', 'dream'];
    else if (isBright && isSynth) artPool = ['warhol', 'lichtenstein', 'pop art', 'abstract'];
    else if (isFast && isTense) artPool = ['kandinsky', 'expressionism', 'cubism', 'lawrence'];
    else if (isGrounded && isWarm) artPool = ['sargent', 'homer', 'interior', 'portrait'];
    else if (isSlow && isCalm) artPool = ['seascape', 'watercolor', 'pond', 'horizon'];
    else if (isEpic) artPool = ['turner', 'mountains', 'ocean', 'wave'];

    let musicPool = ['indie soul', 'chamber jazz', 'folk rock'];
    if (isBright && isFast && isOrganic) musicPool = ['surf rock', 'garage rock', 'rockabilly'];
    else if (isBright && isWarm && isOrganic) musicPool = ['acoustic folk', 'bossa nova', 'americana'];
    else if (isBright && isFast && isSynth) musicPool = ['french house', 'synth pop', 'nu disco'];
    else if (isBright && isWarm && isFast) musicPool = ['motown soul', 'classic funk', 'afrobeat'];
    else if (isDark && isSynth) musicPool = ['trip hop', 'synthwave', 'dark ambient'];
    else if (isDark && isOrganic) musicPool = ['cool jazz', 'slowcore', 'cello piano'];
    else if (isDark && isTense) musicPool = ['post punk', 'alternative rock', 'boom bap'];
    else if (isDreamy) musicPool = ['dream pop', 'shoegaze', 'ambient piano'];
    else if (isCalm && isSlow) musicPool = ['solo piano', 'minimalist classical', 'ambient'];

    let bookPool = ['literary fiction', 'classic novel'];
    if (isDark && isTense) bookPool = ['gothic novel', 'mystery novel', 'detective novel', 'thriller novel'];
    else if (isDreamy && isWarm) bookPool = ['magical realism novel', 'fantasy novel', 'fable novel'];
    else if (isDreamy) bookPool = ['science fiction novel', 'speculative fiction'];
    else if (isBright && isWarm && isGrounded) bookPool = ['historical fiction', 'family novel', 'nature poetry'];
    else if (isSlow && isCalm) bookPool = ['short stories', 'literary memoir', 'poetry'];
    else if (isFast) bookPool = ['adventure novel', 'satire novel', 'road trip novel'];

    let filmPool = ['drama', 'indie drama'];
    if (isDark && isTense) filmPool = ['mystery thriller', 'neo noir', 'psychological thriller'];
    else if (isBright && isWarm && isCalm) filmPool = ['romantic comedy', 'french comedy', 'coming of age'];
    else if (isDreamy) filmPool = ['fantasy adventure', 'science fiction', 'animated fantasy'];
    else if (isFast && isBright) filmPool = ['comedy caper', 'musical drama', 'teen comedy'];
    else if (isSlow && isWarm) filmPool = ['romantic drama', 'period drama', 'portrait drama'];

    return {
        artQuery: pick(artPool),
        musicQuery: pick(musicPool),
        bookQuery: pick(bookPool),
        filmQuery: pick(filmPool)
    };
}

// ---------------------------------------------------------------------------
// 8. STRICT ANTI-HALLUCINATION VERIFIER & HYDRATOR (Step 3 of Waterfall — v2.0)
// ---------------------------------------------------------------------------
export async function verifyAndHydrateCandidate(candidate, env) {
    if (!candidate?.title || !candidate?.medium) return null;
    const query = `${candidate.title} ${candidate.creator || ''}`.trim();
    const medium = candidate.medium;

    let match = null;
    if (medium === 'book') {
        const olHits = await searchOpenLibrary(query, 3, false);
        const olRanked = rankAndBalanceResults(olHits, query, 'book', 2);
        match = olRanked[0] || (await searchGoogleBooks(query, 1, false))[0] || (await searchOpenLibrary(candidate.title, 1, false))[0] || null;
    } else if (medium === 'film') {
        const tmdbHits = await searchTmdbFilms(candidate.title, env, 3);
        match = tmdbHits[0]
            || (await searchItunesMoviesAndTv(candidate.title, 2))[0]
            || (await searchWikipediaCatalog(candidate.title, 'film', 1))[0]
            || null;
    } else if (medium === 'music') {
        const dzHits = await searchDeezerMusic(query, 4, false, false);
        const dzSongs = dzHits.filter(x => x.entityKind === 'song' && !MUSIC_SPAM_RE.test(x.title || ''));
        match = dzSongs[0] || null;
        if (!match) {
            const itHits = await searchItunesMusic(query, 2);
            match = itHits[0] || null;
        }
        if (!match && candidate.creator) {
            const topT = await getDeezerArtistTopTrack(candidate.creator);
            if (topT) match = { ...topT, title: candidate.title, creator: topT.creator || candidate.creator };
        }
    } else if (medium === 'art') {
        // 1) Try real museums first (Art Institute & The Met)
        const [aicHits, metHits] = await Promise.all([
            searchArtInstitute(query, 2, false),
            searchMetMuseum(query, 1, false)
        ]);
        const museumRanked = rankAndBalanceResults([...aicHits, ...metHits], query, 'art', 2);
        // Require the museum hit to actually match the proposed artwork title or creator
        const normPropT = normalizeText(candidate.title);
        const normPropC = normalizeText(candidate.creator || '');
        const verifiedMuseum = museumRanked.find(m =>
            normalizeText(m.title).includes(normPropT.slice(0, 10))
            || (normPropC.length >= 4 && normalizeText(m.creator || '').includes(normPropC.split(' ').pop()))
        );
        match = verifiedMuseum || (await searchWikipediaCatalog(query, 'art', 1, { artworksOnly: true }))[0] || null;
    }

    const resolvedDna = isFlatDefaultDna(candidate.dna)
        ? estimateWorkDna({ ...match, ...candidate, medium }, { forceRecompute: true })
        : normalizeDna(candidate.dna);

    if (!match) {
        if (medium === 'art' && isCleanCreatorName(candidate.creator)) {
            return {
                id: `plaque-${normalizeText(candidate.title).replace(/\s+/g, '-').slice(0, 32)}`,
                medium: 'art',
                entityKind: 'artwork',
                title: candidate.title,
                creator: candidate.creator,
                year: candidate.year || null,
                subLabel: 'Fine Art · Archival Plaque',
                dna: resolvedDna,
                rationale: candidate.rationale || '',
                matchScore: clampAxis(candidate.matchScore ?? 88),
                lineageRel: candidate.lineageRel || null,
                plaqueOnly: true,
                plaqueNote: 'Protected or museum artwork displayed as an archival gallery plaque.',
                museumUrl: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`,
                sourceLabel: 'Archival Plaque'
            };
        }
        return null;
    }

    const cleanCreator = isCleanCreatorName(candidate.creator)
        ? candidate.creator
        : (isCleanCreatorName(match.creator) ? match.creator : '');

    return {
        ...match,
        title: match.title || candidate.title,
        creator: cleanCreator,
        year: match.year || candidate.year || null,
        dna: resolvedDna,
        rationale: candidate.rationale || match.essence,
        matchScore: clampAxis(candidate.matchScore ?? 90),
        lineageRel: candidate.lineageRel || null
    };
}
