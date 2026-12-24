/**
 * Shared Durable Open-Catalog Providers, 4-Source Deep Telemetry Extractors,
 * Measured-Signal 8-Axis DNA Scorer, Anti-Hallucination Hydrators & Graph Fallbacks (v1.5)
 *
 * Deep Telemetry Pulled Per Medium ($0/mo):
 *   MUSIC:  Deezer (/track/{id} ISRC, BPM, gain, duration, explicit, year + /album/{id} genres + /artist/{id}/related)
 *           + ReccoBeats (/v1/track?ids={isrc} + /v1/audio-features -> valence, energy, danceability, acousticness,
 *             instrumentalness, speechiness, liveness, loudness, tempo, mode + /v1/track/recommendation)
 *           + MusicBrainz tags
 *   ART:    Art Institute of Chicago (color HSL h/l/s, colorfulness, dimensions_detail height_cm x width_cm,
 *             material_titles, technique_titles, subject_titles, style_titles, description)
 *           + The Met (measurements Height x Width cm, tags, medium, period, culture, department)
 *           + Global Wikipedia Art Archive
 *   BOOKS:  Open Library (number_of_pages_median, first_sentence, subject_place, subject_time, subject_person,
 *             edition_count + /works/{key}.json description & full subjects)
 *           + Google Books (pageCount, maturityRating, categories, description, ratingsCount)
 *   FILM:   TMDB (/movie/{id} & /tv/{id} with append_to_response=keywords,credits -> runtime, budget, genres,
 *             keywords, tagline, Director, Original Music Composer, production_countries)
 *           + Keyless iTunes Movie/TV (trackTimeMillis runtime, contentAdvisoryRating, Director, Genre, longDescription)
 *           + Wikipedia Cinema
 */

const USER_AGENT = 'ThePairingTable/1.6 (https://cgibsonlab.com/projects/the-pairing-table/)';
const LB_SIMILAR_ALGO = 'session_based_days_7500_session_300_contribution_5_threshold_10_limit_100_filter_True_skip_30';

const BOOK_NOISE_RE = /\b(study guide|summary of|cliffsnotes|sparknotes|bookcaps|workbook|coloring book|trivia quiz|test prep|flashcards|lesson plans|supersummary|litcharts|reading guide)\b/i;
const FINE_ART_TYPES_RE = /\b(painting|print|drawing|watercolor|photograph|sculpture|mural|fresco|etching|woodblock|lithograph|collage|pastel|mixed media|installation)\b/i;
const DECORATIVE_NOISE_RE = /\b(fragment|sherd|coin|snuff bottle|teapot|saucer|spoon|button|textile sample|costume|furniture|armor|weapon)\b/i;
const WIKI_ART_DESC_RE = /\b(painting|artwork|sculpture|mural|fresco|woodblock|print|photograph|installation|painter|sculptor|visual artist|printmaker|illustrator|cartoonist|photographer|street artist|contemporary artist|modernist|surrealist|impressionist|renaissance artist|baroque artist|architect)\b/i;
const WIKI_FILM_DESC_RE = /\b(film|movie|television series|tv series|miniseries|anime|animated|documentary|sitcom|drama series|thriller|sci-fi|filmmaker|film director)\b/i;

const SYNTH_ART_MAT_RE = /\b(acrylic|neon|screenprint|serigraph|digital|video|steel|aluminum|plastic|vinyl|chromogenic|c-print|fluorescent|fiberglass|synthetic|industrial|laser|led)\b/i;
const ORGANIC_ART_MAT_RE = /\b(oil|canvas|woodblock|wood|marble|watercolor|gouache|charcoal|pastel|ink|paper|linen|tempera|fresco|bronze|clay|terracotta|chalk|graphite|etching|engraving|vellum)\b/i;
const VAST_PLACES_RE = /\b(world|earth|ocean|sea|atlantic|pacific|desert|galaxy|planet|space|cosmos|empire|europe|asia|africa|america|continent|arctic|antarctica|mountain|wilderness)\b/i;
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

export async function safeFetchJson(url, timeoutMs = 5200, headers = {}, retryOnThrottle = false) {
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
        await new Promise(r => setTimeout(r, 550));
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
    return Math.max(2, Math.min(98, Math.round(n)));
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

// ---------------------------------------------------------------------------
// Relevance Scoring & Balanced Cross-Medium Merger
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
// 1. MUSIC — Deezer + ReccoBeats DSP Audio Features + MusicBrainz + ListenBrainz + iTunes
// ---------------------------------------------------------------------------
export async function searchDeezerMusic(query, limit = 6, includeAlbums = false) {
    const tasks = [
        safeFetchJson(`https://api.deezer.com/search/artist?q=${encodeURIComponent(query)}&limit=${Math.min(6, limit)}`, 4800),
        safeFetchJson(`https://api.deezer.com/search/track?q=${encodeURIComponent(query)}&limit=${Math.min(6, limit)}`, 4800)
    ];
    if (includeAlbums) {
        tasks.push(safeFetchJson(`https://api.deezer.com/search/album?q=${encodeURIComponent(query)}&limit=3`, 4800));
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
            subLabel: albums ? `Musical Artist · ${albums} releases on Deezer` : 'Musical Artist · Deezer Catalog',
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
        const rank = Number(t.rank || 0);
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
            title: t.title_short || t.title,
            creator: t.artist?.name || 'Unknown Artist',
            year: null,
            subLabel: `Song · ${t.album?.title || 'Single'}`,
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
            subLabel: `Album · ${al.nb_tracks ? `${al.nb_tracks} tracks` : 'Deezer Catalog'}`,
            tags: [al.artist?.name, 'album'].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: `Album by ${al.artist?.name || 'Unknown Artist'} (${al.nb_tracks || 'full'} tracks).`,
            imageUrl: al.cover_big || al.cover_medium || '',
            externalUrl: al.link || '',
            sourceLabel: 'Deezer Album',
            _popBoost: 10
        });
    }

    return out;
}

/**
 * Keyless ReccoBeats DSP Audio Features lookup via ISRC(s) from Deezer!
 * Returns averaged or single-track { reccoId, valence, energy, danceability, acousticness,
 * instrumentalness, speechiness, liveness, loudness, tempo, mode, key }.
 */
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

    // Step 1: Resolve ISRCs -> ReccoBeats Track UUIDs (supports batch CSV)
    const idsParam = cleanIsrcs.join(',');
    const trackRes = await safeFetchJson(`https://api.reccobeats.com/v1/track?ids=${encodeURIComponent(idsParam)}`, 2400);
    const resolvedTracks = extractList(trackRes);
    const reccoIds = resolvedTracks.map(t => t?.id).filter(Boolean);

    // Step 2: Fetch Audio Features (prefer resolved ReccoBeats UUIDs, fallback to direct ISRCs)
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
 * ReccoBeats Audio-Feature-Steered Track Recommendations!
 * Translates target 8-axis DNA directly into ReccoBeats DSP targets (valence, energy,
 * acousticness, tempo, mode) so BOTH Echo AND Counterpoint pull mathematically steered songs.
 */
export async function getReccoBeatsSteeredMusic(reccoSeedId, targetDna, limit = 5, excludeTitles = []) {
    if (!reccoSeedId) return [];
    const d = normalizeDna(targetDna);
    const excludeSet = new Set((excludeTitles || []).map(t => normalizeText(t)));

    const targetValence = Math.max(0.05, Math.min(0.95, ((d.luminosity * 0.55 + d.warmth * 0.45) / 100))).toFixed(2);
    const targetEnergy = Math.max(0.05, Math.min(0.95, ((d.tempo * 0.5 + d.friction * 0.3 + d.density * 0.2) / 100))).toFixed(2);
    const targetAcoustic = Math.max(0.03, Math.min(0.97, ((100 - d.texture) / 100))).toFixed(2);
    const targetTempo = Math.round(58 + (d.tempo / 100) * 116);

    const url = `https://api.reccobeats.com/v1/track/recommendation?size=${Math.min(12, limit + 5)}&seeds=${encodeURIComponent(reccoSeedId)}&valence=${targetValence}&energy=${targetEnergy}&acousticness=${targetAcoustic}&tempo=${targetTempo}`;
    const res = await safeFetchJson(url, 4200);
    const list = Array.isArray(res) ? res : (Array.isArray(res?.content) ? res.content : []);
    if (!list.length) return [];

    // Hydrate ReccoBeats recommended track titles via Deezer for instant cover art & playable 30s MP3!
    const candidates = list
        .filter(t => t?.trackTitle && !excludeSet.has(normalizeText(t.trackTitle)))
        .slice(0, limit + 1);

    const hydrated = await Promise.all(candidates.map(async t => {
        const artistName = Array.isArray(t.artists) && t.artists[0]?.name ? t.artists[0].name : '';
        const q = `${t.trackTitle} ${artistName}`.trim();
        const dz = await searchDeezerMusic(q, 2, false);
        const song = dz.find(x => x.entityKind === 'song');
        if (song) {
            return {
                ...song,
                sourceLabel: 'ReccoBeats DSP + Deezer'
            };
        }
        return null;
    }));

    return hydrated.filter(Boolean).slice(0, limit);
}

export async function searchMusicBrainzArtists(query, limit = 5) {
    const url = `https://musicbrainz.org/ws/2/artist/?query=${encodeURIComponent(query)}&limit=${limit}&fmt=json`;
    const data = await safeFetchJson(url, 4800, {}, true);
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
                    : `${a.type || 'Musical artist'} verified in the MusicBrainz encyclopedia.`,
                imageUrl: '',
                externalUrl: `https://musicbrainz.org/artist/${a.id}`,
                sourceLabel: 'MusicBrainz',
                _popBoost: Math.min(16, Math.round((Number(a.score || 70) - 55) * 0.35))
            };
        });
}

export async function searchItunesMusic(query, limit = 4) {
    const url = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&country=us&limit=${limit}`;
    const data = await safeFetchJson(url, 4500);
    if (!data?.results?.length) return [];
    return data.results.slice(0, limit).map(r => ({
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
        const searchData = await safeFetchJson(`https://api.deezer.com/search/artist?q=${encodeURIComponent(artistNameOrId)}&limit=5`, 4500);
        const list = Array.isArray(searchData?.data) ? searchData.data : [];
        const normQ = normalizeText(artistNameOrId);
        artistMeta = list.find(c => normalizeText(c.name) === normQ) || list[0] || null;
        artistId = artistMeta?.id || null;
    }
    if (!artistId) return null;

    const topData = await safeFetchJson(`https://api.deezer.com/artist/${artistId}/top?limit=5`, 4500);
    const tracks = Array.isArray(topData?.data) ? topData.data : [];
    const best = tracks.find(t => t.preview) || tracks[0];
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
        subLabel: `Top Track · ${best.album?.title || 'Deezer'}`,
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
        const sr = await safeFetchJson(
            `https://api.deezer.com/search/artist?q=${encodeURIComponent(artistIdOrName.trim())}&limit=4`,
            4200
        );
        const list = Array.isArray(sr?.data) ? sr.data : [];
        const normQ = normalizeText(artistIdOrName);
        const hit = list.find(a => normalizeText(a.name) === normQ) || list[0];
        artistId = hit?.id || null;
    }
    if (!artistId) return [];

    const relData = await safeFetchJson(`https://api.deezer.com/artist/${artistId}/related?limit=16`, 4500);
    const relArtists = Array.isArray(relData?.data) ? relData.data : [];
    if (!relArtists.length) return [];

    const chosen = relArtists.slice(0, Math.max(5, limit + 2));
    const tracks = await Promise.all(chosen.map(async a => {
        const topData = await safeFetchJson(`https://api.deezer.com/artist/${a.id}/top?limit=5`, 4000);
        const list = Array.isArray(topData?.data) ? topData.data : [];
        const pick = list.find(t => t?.title && !excludeSet.has(normalizeText(t.title_short || t.title)) && t.preview)
            || list.find(t => t?.title && !excludeSet.has(normalizeText(t.title_short || t.title)))
            || list[0];
        if (!pick) return null;
        return {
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
            subLabel: `Related Artist Track · ${pick.album?.title || 'Deezer'}`,
            tags: [a.name.toLowerCase()],
            essence: `Related sonic neighbor via Deezer's listener graph (${pick.album?.title || 'Single'}).`,
            imageUrl: pick.album?.cover_big || pick.album?.cover_medium || a.picture_big || '',
            previewUrl: pick.preview || '',
            externalUrl: pick.link || a.link || '',
            sourceLabel: 'Deezer Related Graph'
        };
    }));

    return tracks.filter(Boolean).slice(0, limit);
}

export async function getListenBrainzSimilarMusic(artistName, limit = 3) {
    const cleanArtist = String(artistName || '')
        .replace(/\s*\([^)]*\)\s*/g, '')
        .split(/\s+(?:feat\.|ft\.|&)\s+/i)[0]
        .trim();
    if (!cleanArtist) return [];

    const mbUrl = `https://musicbrainz.org/ws/2/artist/?query=artist:${encodeURIComponent(cleanArtist)}&limit=1&fmt=json`;
    const mbData = await safeFetchJson(mbUrl, 4800, {}, true);
    const mbid = mbData?.artists?.[0]?.id;

    let similarNames = [];
    if (mbid) {
        const lbUrl = `https://labs.api.listenbrainz.org/similar-artists/json?artist_mbids=${encodeURIComponent(mbid)}&algorithm=${encodeURIComponent(LB_SIMILAR_ALGO)}`;
        const lbData = await safeFetchJson(lbUrl, 5200);
        if (Array.isArray(lbData)) {
            for (const row of lbData) {
                const name = row?.name || row?.artist_name;
                if (name && normalizeText(name) !== normalizeText(cleanArtist) && !similarNames.includes(name)) {
                    similarNames.push(name);
                }
                if (similarNames.length >= limit + 1) break;
            }
        }
    }

    if (!similarNames.length) {
        const dzTracks = await searchDeezerMusic(cleanArtist, limit, false);
        const songsOnly = dzTracks.filter(x => x.entityKind === 'song');
        return songsOnly.length ? songsOnly.slice(0, limit) : searchItunesMusic(cleanArtist, limit);
    }

    const hydrated = await Promise.all(similarNames.slice(0, limit).map(async name => {
        const dz = await getDeezerArtistTopTrack(name);
        if (dz) return { ...dz, sourceLabel: 'ListenBrainz + Deezer' };
        const it = await searchItunesMusic(name, 1);
        return it[0] ? { ...it[0], sourceLabel: 'ListenBrainz + iTunes' } : null;
    }));
    const valid = hydrated.filter(Boolean);
    return valid.length ? valid : searchItunesMusic(cleanArtist, limit);
}

// ---------------------------------------------------------------------------
// 2. BOOKS — Open Library (Deep Fields + /works/{key}.json) + Google Books
// ---------------------------------------------------------------------------
export async function searchOpenLibrary(query, limit = 6) {
    const fetchLimit = Math.max(10, limit * 2);
    const fields = 'key,title,author_name,first_publish_year,cover_i,subject,subject_place,subject_time,subject_person,number_of_pages_median,first_sentence,edition_count,ratings_average,isbn';
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${fetchLimit}&fields=${fields}`;
    const data = await safeFetchJson(url, 5500);
    if (!data?.docs?.length) return [];

    const wantsGuide = BOOK_NOISE_RE.test(query);

    return data.docs
        .filter(d => d?.title && (wantsGuide || !BOOK_NOISE_RE.test(d.title)))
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
                creator: (d.author_name && d.author_name[0]) || 'Unknown Author',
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

export async function searchGoogleBooks(query, limit = 5) {
    const url = `https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent(query)}&printType=books&maxResults=${Math.min(8, limit + 2)}`;
    const data = await safeFetchJson(url, 4800);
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
            const ratings = Number(info.ratingsCount || 0);
            const pages = Number(info.pageCount || 0) || null;
            const maturity = info.maturityRating || '';
            const desc = info.description
                ? stripHtml(info.description).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
                : (cats[0] ? `${cats[0]} book verified in Google Books.` : 'Verified in Google Books.');
            return {
                id: `gb-${normalizeText(info.title).replace(/\s+/g, '-').slice(0, 32)}-${idx}`,
                medium: 'book',
                entityKind: 'book',
                badgeLabel: 'BOOK',
                title: info.title,
                creator: Array.isArray(info.authors) && info.authors.length ? info.authors[0] : 'Unknown Author',
                year: yearMatch ? Number(yearMatch[1]) : null,
                pageCount: pages,
                maturityRating: maturity,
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
// 3. FILMS & TV — TMDB /search/multi + /movie/{id}?append_to_response=keywords,credits
//                 + Keyless iTunes Movie/TV (Runtime & Advisory Rating!)
// ---------------------------------------------------------------------------
export async function searchTmdbFilms(query, env, limit = 6) {
    const apiKey = env?.TMDB_API_KEY;
    if (!apiKey) return [];

    const url = `https://api.themoviedb.org/3/search/multi?api_key=${encodeURIComponent(apiKey)}&query=${encodeURIComponent(query)}&include_adult=false&language=en-US&page=1`;
    const data = await safeFetchJson(url, 5000);
    if (!data?.results?.length) return [];

    const out = [];
    for (const r of data.results) {
        if (r.media_type === 'movie' && r.title) {
            const votes = Number(r.vote_count || 0);
            out.push({
                id: `tmdb-m-${r.id}`,
                tmdbId: r.id,
                tmdbMediaType: 'movie',
                medium: 'film',
                entityKind: 'film',
                badgeLabel: 'FILM',
                title: r.title,
                creator: r.release_date ? `Feature Film (${r.release_date.slice(0, 4)})` : 'Feature Film',
                year: r.release_date ? Number(r.release_date.slice(0, 4)) : null,
                subLabel: 'Film · TMDB Catalog',
                tags: ['film', 'cinema'],
                essence: r.overview ? String(r.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : 'Verified in TMDB cinema catalog.',
                imageUrl: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
                externalUrl: `https://www.themoviedb.org/movie/${r.id}`,
                sourceLabel: 'TMDB Film',
                _popBoost: Math.min(22, Math.round(Math.log10(votes + 10) * 6.5))
            });
        } else if (r.media_type === 'tv' && r.name) {
            const votes = Number(r.vote_count || 0);
            out.push({
                id: `tmdb-tv-${r.id}`,
                tmdbId: r.id,
                tmdbMediaType: 'tv',
                medium: 'film',
                entityKind: 'tv',
                badgeLabel: 'TV',
                title: r.name,
                creator: r.first_air_date ? `TV Series (${r.first_air_date.slice(0, 4)})` : 'TV Series',
                year: r.first_air_date ? Number(r.first_air_date.slice(0, 4)) : null,
                subLabel: 'Television Series · TMDB Catalog',
                tags: ['television', 'series'],
                essence: r.overview ? String(r.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : 'Verified television series in TMDB.',
                imageUrl: r.poster_path ? `https://image.tmdb.org/t/p/w500${r.poster_path}` : '',
                externalUrl: `https://www.themoviedb.org/tv/${r.id}`,
                sourceLabel: 'TMDB TV',
                _popBoost: Math.min(20, Math.round(Math.log10(votes + 10) * 6.0))
            });
        } else if (r.media_type === 'person' && Array.isArray(r.known_for)) {
            const dept = String(r.known_for_department || '');
            if (/directing|writing|production|acting/i.test(dept)) {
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
                        subLabel: `${isTv ? 'TV Series' : 'Film'} · ${r.name}`,
                        tags: [r.name.toLowerCase(), isTv ? 'television' : 'cinema'],
                        essence: kf.overview ? String(kf.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : `Signature work associated with ${r.name}.`,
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
        safeFetchJson(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=movie&entity=movie&country=us&limit=${limit}`, 4500),
        safeFetchJson(`https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=tvShow&entity=tvSeason&country=us&limit=2`, 4500)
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
            creator: m.artistName || 'Feature Film',
            year: m.releaseDate ? Number(String(m.releaseDate).slice(0, 4)) : null,
            runtimeMin,
            contentRating: rating,
            subLabel: [m.primaryGenreName || 'Film', runtimeMin ? `${runtimeMin} min` : null, rating || null].filter(Boolean).join(' · '),
            tags: [m.primaryGenreName, m.artistName].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: (m.longDescription || m.shortDescription || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') || `Directed by ${m.artistName || 'featured filmmaker'}.`,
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
            creator: `${tv.primaryGenreName || 'Television'} Series`,
            year: tv.releaseDate ? Number(String(tv.releaseDate).slice(0, 4)) : null,
            contentRating: rating,
            subLabel: [tv.primaryGenreName || 'TV', 'Series', rating || null].filter(Boolean).join(' · '),
            tags: [tv.primaryGenreName, 'television'].filter(Boolean).map(s => String(s).toLowerCase()),
            essence: (tv.longDescription || '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') || 'Television series from the Apple TV catalog.',
            imageUrl: tv.artworkUrl100 ? tv.artworkUrl100.replace('100x100bb', '600x600bb') : '',
            externalUrl: tv.collectionViewUrl || tv.artistViewUrl || '',
            sourceLabel: 'Apple TV',
            _popBoost: 11
        });
    }

    return out;
}

export async function getTmdbRecommendations(tmdbId, env, limit = 3) {
    const apiKey = env?.TMDB_API_KEY;
    if (!apiKey || !tmdbId) return [];
    const url = `https://api.themoviedb.org/3/movie/${encodeURIComponent(tmdbId)}/recommendations?api_key=${encodeURIComponent(apiKey)}&language=en-US&page=1`;
    const data = await safeFetchJson(url, 4800);
    if (!data?.results?.length) return [];
    return data.results.slice(0, limit).map(m => ({
        id: `tmdb-m-${m.id}`,
        tmdbId: m.id,
        tmdbMediaType: 'movie',
        medium: 'film',
        entityKind: 'film',
        badgeLabel: 'FILM',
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
// 4. VISUAL & FINE ART — Art Institute of Chicago (HSL Color, Colorfulness,
//    Physical Dimensions, Materials & Techniques) + The Met (Measurements & Tags)
// ---------------------------------------------------------------------------
export async function searchArtInstitute(query, limit = 4) {
    const fields = 'id,title,artist_title,date_end,date_display,image_id,is_public_domain,is_boosted,artwork_type_title,medium_display,style_title,style_titles,classification_title,term_titles,subject_titles,material_titles,technique_titles,color,colorfulness,dimensions_detail,description';
    const url = `https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(query)}&limit=${Math.max(6, limit + 2)}&fields=${fields}`;
    const data = await safeFetchJson(url, 5200);
    if (!data?.data?.length) return [];

    const wantsDecorative = DECORATIVE_NOISE_RE.test(query);

    return data.data
        .filter(a => {
            if (!a?.title) return false;
            if (wantsDecorative) return true;
            const kindBlob = `${a.artwork_type_title || ''} ${a.classification_title || ''} ${a.title}`;
            if (!a.artist_title && DECORATIVE_NOISE_RE.test(kindBlob)) return false;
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

export async function searchMetMuseum(query, limit = 3) {
    let data = await safeFetchJson(
        `https://collectionapi.metmuseum.org/public/collection/v1/search?isHighlight=true&hasImages=true&q=${encodeURIComponent(query)}`,
        4200
    );
    let ids = (data?.objectIDs || []).slice(0, limit + 1);

    if (!ids.length) {
        data = await safeFetchJson(
            `https://collectionapi.metmuseum.org/public/collection/v1/search?hasImages=true&q=${encodeURIComponent(query)}`,
            4200
        );
        ids = (data?.objectIDs || []).slice(0, limit);
    }
    if (!ids.length) return [];

    const objects = await Promise.all(ids.map(id =>
        safeFetchJson(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${id}`, 4200)
    ));

    return objects
        .filter(o => o && o.title)
        .map(o => {
            const isPublic = Boolean(o.isPublicDomain && (o.primaryImageSmall || o.primaryImage));
            const fineArtMatch = FINE_ART_TYPES_RE.test(`${o.objectName || ''} ${o.medium || ''} ${o.department || ''}`);
            const dims = extractMetDimensions(o.measurements);
            let popBoost = o.isHighlight ? 14 : 5;
            if (fineArtMatch) popBoost += 6;
            if (!o.artistDisplayName) popBoost -= 4;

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
                _popBoost: Math.max(0, popBoost)
            };
        });
}

export async function searchWikipediaCatalog(query, mediumHint = 'art', limit = 3) {
    const searchQueries = mediumHint === 'art'
        ? [query, `${query} painting`]
        : [`${query} film`, query];

    const seenTitles = new Set();
    const candidateTitles = [];

    for (const sq of searchQueries) {
        if (candidateTitles.length >= limit + 2) break;
        const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(sq)}&srlimit=4&format=json`;
        const data = await safeFetchJson(searchUrl, 4200);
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
            4200
        );
        if (!sum || sum.type === 'disambiguation') return null;

        const desc = String(sum.description || '');
        const extract = String(sum.extract || '');
        const combined = `${desc} ${extract.slice(0, 220)}`;

        if (mediumHint === 'art' && !WIKI_ART_DESC_RE.test(combined)) return null;
        if (mediumHint === 'film' && !WIKI_FILM_DESC_RE.test(combined)) return null;

        const yearMatch = (desc + ' ' + extract).match(/\b(1[4-9]\d{2}|20[0-2]\d)\b/);
        const inferredYear = yearMatch ? Number(yearMatch[1]) : null;
        const isArt = mediumHint === 'art';
        const isVisualArtist = isArt && /\b(painter|sculptor|artist|printmaker|photographer|illustrator|architect)\b/i.test(desc) && !/\b(painting|sculpture|mural|fresco|artwork)\b/i.test(desc);
        const isTv = !isArt && /\b(television|tv series|miniseries|sitcom|anime)\b/i.test(desc);
        const byMatch = desc.match(/\bby\s+([A-Z][^,(]+)/);
        const cleanCreator = isVisualArtist
            ? (desc || 'Visual Artist')
            : (byMatch ? byMatch[1].trim() : (desc || (isArt ? 'Fine Art Catalog' : 'Cinema Catalog')));

        return {
            id: `wiki-${sum.pageid || h.pageid}`,
            medium: isArt ? 'art' : 'film',
            entityKind: isVisualArtist ? 'artist' : (isTv ? 'tv' : (isArt ? 'artwork' : 'film')),
            badgeLabel: isVisualArtist ? 'ARTIST' : (isTv ? 'TV' : (isArt ? 'ART' : 'FILM')),
            title: sum.title.replace(/\s*\((?:\d{4}\s+)?(?:film|TV series|painting|sculpture|artwork|artist|painter|novel|song)\)$/i, ''),
            creator: cleanCreator,
            year: isVisualArtist ? null : inferredYear,
            subLabel: desc || (isArt ? 'Visual Art · Global Archive' : 'Cinema · Global Archive'),
            tags: desc.toLowerCase().split(/[\s,\/]+/).filter(w => w.length > 3).slice(0, 5),
            essence: extract ? extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '',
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
// 5. v1.5 MEASURED-TELEMETRY-FIRST 8-AXIS AESTHETIC DNA SCORER
//    Fuses real numeric, optical, acoustic & structural signals from all 4 mediums
//    with 100+ genre/movement rules — keeping the locked 8 axes razor-accurate.
// ---------------------------------------------------------------------------
const DNA_SIGNAL_RULES = [
    // Music Genres & Styles
    { terms: ['surf', 'surf rock', 'garage rock', 'garage', 'novelty', 'rockabilly', 'rock and roll', 'classic rock', '60s', '1960s', 'frantic', 'manic', 'goofy', 'silly', 'campy', 'camp', 'party', 'beach', 'rowdy', 'upbeat', 'slapstick', 'cartoon', 'cult'],
      delta: { luminosity: 30, tempo: 38, warmth: 18, density: 4, reality: 12, friction: -4, texture: -16, scale: -8 } },
    { terms: ['country', 'americana', 'bluegrass', 'nashville', 'folk rock', 'roots', 'alt-country', 'honky', 'outlaw country', 'southern rock'],
      delta: { luminosity: 22, tempo: 6, warmth: 26, density: -10, reality: -26, friction: -12, texture: -32, scale: -8 } },
    { terms: ['hip hop', 'hip-hop', 'rap', 'trap', 'boom bap', 'drill', 'grime', 'mc'],
      delta: { luminosity: -10, tempo: 24, warmth: 4, density: 18, reality: -16, friction: 22, texture: 24, scale: 14 } },
    { terms: ['r&b', 'rnb', 'neo-soul', 'neo soul', 'quiet storm', 'contemporary r&b', 'smooth soul'],
      delta: { luminosity: -18, tempo: -14, warmth: 26, density: 4, reality: 4, friction: -14, texture: 10, scale: -22 } },
    { terms: ['soul', 'motown', 'gospel', 'funk', 'disco', 'boogie', 'groove'],
      delta: { luminosity: 24, tempo: 18, warmth: 32, density: 14, reality: -12, friction: -22, texture: -12, scale: 6 } },
    { terms: ['jazz', 'bebop', 'hard bop', 'modal jazz', 'cool jazz', 'bossa nova', 'swing', 'saxophone', 'trumpet'],
      delta: { luminosity: -16, tempo: -12, warmth: 14, density: 14, reality: 8, friction: -10, texture: -30, scale: -18 } },
    { terms: ['metal', 'heavy metal', 'thrash', 'death metal', 'black metal', 'doom metal', 'sludge', 'hardcore', 'nu metal'],
      delta: { luminosity: -36, tempo: 36, warmth: -28, density: 30, reality: 16, friction: 42, texture: 22, scale: 28 } },
    { terms: ['punk', 'post-punk', 'emo', 'grunge', 'garage rock', 'noise rock', 'riot grrrl', 'ska'],
      delta: { luminosity: -14, tempo: 34, warmth: -8, density: 6, reality: -16, friction: 34, texture: 8, scale: -10 } },
    { terms: ['shoegaze', 'dream pop', 'ethereal', 'slowcore', 'ambient pop', 'chillwave', 'bedroom pop'],
      delta: { luminosity: -8, tempo: -24, warmth: 12, density: 18, reality: 34, friction: -8, texture: 26, scale: -8 } },
    { terms: ['psychedelic', 'psych rock', 'krautrock', 'space rock', 'stoner rock', 'acid'],
      delta: { luminosity: 8, tempo: 6, warmth: 10, density: 26, reality: 38, friction: 6, texture: 16, scale: 26 } },
    { terms: ['indie rock', 'indie pop', 'alternative rock', 'britpop', 'indie', 'jangle'],
      delta: { luminosity: 10, tempo: 12, warmth: 12, density: 4, reality: 4, friction: 6, texture: -6, scale: -10 } },
    { terms: ['electronic', 'synthwave', 'synth-pop', 'synthpop', 'techno', 'house', 'edm', 'club', 'hyperpop', 'electro', 'trance', 'dubstep', 'drum and bass', 'idm'],
      delta: { luminosity: -6, tempo: 30, warmth: -8, density: 16, reality: 22, friction: 10, texture: 42, scale: 14 } },
    { terms: ['ambient', 'drone', 'new age', 'minimalism', 'soundscape', 'meditation', 'chillout', 'lo-fi', 'lofi'],
      delta: { luminosity: 6, tempo: -38, warmth: 8, density: -28, reality: 28, friction: -28, texture: 14, scale: 18 } },
    { terms: ['classical', 'orchestral', 'symphony', 'baroque', 'chamber', 'concerto', 'opera', 'sonata', 'piano'],
      delta: { luminosity: 8, tempo: -16, warmth: 12, density: 22, reality: 10, friction: -8, texture: -36, scale: 26 } },
    { terms: ['folk', 'acoustic', 'singer-songwriter', 'celtic', 'ballad', 'chamber folk', 'troubadour'],
      delta: { luminosity: 10, tempo: -20, warmth: 24, density: -24, reality: -10, friction: -14, texture: -38, scale: -26 } },
    { terms: ['blues', 'delta blues', 'chicago blues', 'rhythm and blues'],
      delta: { luminosity: -18, tempo: -8, warmth: 16, density: -14, reality: -22, friction: 16, texture: -30, scale: -22 } },
    { terms: ['reggae', 'dub', 'rocksteady', 'afrobeat', 'afropop', 'highlife', 'dancehall', 'calypso', 'tropical'],
      delta: { luminosity: 30, tempo: 14, warmth: 28, density: 10, reality: 4, friction: -16, texture: -14, scale: 8 } },
    { terms: ['reggaeton', 'latin pop', 'salsa', 'bachata', 'cumbia', 'corrido', 'urbano', 'flamenco', 'tango', 'latin'],
      delta: { luminosity: 24, tempo: 26, warmth: 26, density: 16, reality: -8, friction: 4, texture: 12, scale: 8 } },
    { terms: ['pop', 'dance pop', 'bubblegum', 'teen pop', 'k-pop', 'kpop', 'j-pop', 'disco pop'],
      delta: { luminosity: 28, tempo: 26, warmth: 20, density: 14, reality: 6, friction: -16, texture: 32, scale: 12 } },

    // Film, TV & Literary Genres
    { terms: ['noir', 'neo-noir', 'detective', 'hardboiled', 'crime', 'gangster', 'mafia', 'heist', 'spy', 'espionage'],
      delta: { luminosity: -34, tempo: 8, warmth: -22, density: 8, reality: -18, friction: 28, texture: 6, scale: -6 } },
    { terms: ['horror', 'gothic', 'slasher', 'supernatural', 'occult', 'vampire', 'zombie', 'macabre', 'haunting', 'ghost'],
      delta: { luminosity: -38, tempo: 12, warmth: -32, density: 12, reality: 26, friction: 44, texture: -4, scale: 4 } },
    { terms: ['thriller', 'suspense', 'psychological', 'conspiracy', 'mystery', 'murder', 'dystopia', 'dystopian', 'paranoid'],
      delta: { luminosity: -24, tempo: 18, warmth: -24, density: 10, reality: 4, friction: 36, texture: 14, scale: 6 } },
    { terms: ['comedy', 'rom-com', 'romantic comedy', 'sitcom', 'farce', 'whimsical', 'feel-good', 'lighthearted', 'humor', 'humorous'],
      delta: { luminosity: 32, tempo: 20, warmth: 28, density: 4, reality: -4, friction: -28, texture: 4, scale: -16 } },
    { terms: ['satire', 'dark comedy', 'black comedy', 'absurdist', 'ironic', 'cynical'],
      delta: { luminosity: 4, tempo: 16, warmth: -22, density: 14, reality: 16, friction: 24, texture: 14, scale: 0 } },
    { terms: ['romance', 'love story', 'melodrama', 'heartbreak', 'longing', 'tender', 'intimate', 'family drama', 'coming-of-age', 'coming of age'],
      delta: { luminosity: 6, tempo: -14, warmth: 32, density: -4, reality: -12, friction: -4, texture: -18, scale: -26 } },
    { terms: ['sci-fi', 'science fiction', 'cyberpunk', 'space opera', 'futuristic', 'alien', 'time travel', 'robot', 'speculative'],
      delta: { luminosity: -10, tempo: 12, warmth: -12, density: 20, reality: 38, friction: 16, texture: 38, scale: 34 } },
    { terms: ['fantasy', 'magical realism', 'fairy tale', 'fable', 'myth', 'mythology', 'dragon', 'wizard', 'anime', 'ghibli', 'animated'],
      delta: { luminosity: 14, tempo: 10, warmth: 18, density: 26, reality: 42, friction: -2, texture: -12, scale: 28 } },
    { terms: ['action', 'adventure', 'superhero', 'martial arts', 'war', 'battle', 'western', 'chase', 'survival'],
      delta: { luminosity: 8, tempo: 36, warmth: -6, density: 18, reality: 4, friction: 28, texture: 12, scale: 34 } },
    { terms: ['documentary', 'memoir', 'biography', 'autobiography', 'history', 'historical', 'journalism', 'nonfiction', 'essay', 'true story', 'realism', 'slice of life'],
      delta: { luminosity: 4, tempo: -10, warmth: 8, density: 4, reality: -34, friction: 4, texture: -20, scale: 4 } },
    { terms: ['poetry', 'poems', 'pastoral', 'nature', 'botanical', 'garden', 'solarpunk', 'cozy', 'healing', 'restorative', 'tea', 'morning'],
      delta: { luminosity: 30, tempo: -26, warmth: 30, density: -18, reality: 4, friction: -32, texture: -32, scale: -16 } },
    { terms: ['epic', 'saga', 'empire', 'ocean', 'desert', 'cosmos', 'galaxy', 'century', 'generations', 'odyssey', 'world'],
      delta: { luminosity: 4, tempo: 4, warmth: 0, density: 22, reality: 14, friction: 12, texture: -8, scale: 40 } },

    // Visual & Fine Art Movements
    { terms: ['impressionism', 'impressionist', 'post-impressionism', 'pastel', 'water lilies', 'sunlit', 'plein air', 'landscape'],
      delta: { luminosity: 32, tempo: -18, warmth: 24, density: 12, reality: 12, friction: -28, texture: -32, scale: 14 } },
    { terms: ['surrealism', 'surrealist', 'dada', 'dreamlike', 'metaphysical', 'symbolism', 'magic realism'],
      delta: { luminosity: -4, tempo: -12, warmth: -10, density: 16, reality: 44, friction: 16, texture: 4, scale: 12 } },
    { terms: ['pop art', 'contemporary', 'graffiti', 'street art', 'neo-expressionism', 'screenprint', 'acrylic', 'neon', 'bold color'],
      delta: { luminosity: 24, tempo: 26, warmth: 4, density: 14, reality: 14, friction: 16, texture: 34, scale: 6 } },
    { terms: ['minimalism', 'minimalist', 'color field', 'monochrome', 'geometric abstraction', 'zen', 'spare'],
      delta: { luminosity: 6, tempo: -34, warmth: -8, density: -38, reality: 20, friction: -14, texture: -4, scale: 16 } },
    { terms: ['baroque', 'chiaroscuro', 'tenebrism', 'renaissance', 'oil on canvas', 'fresco', 'caravaggio', 'rembrandt'],
      delta: { luminosity: -22, tempo: -6, warmth: 4, density: 26, reality: -10, friction: 16, texture: -32, scale: 16 } },
    { terms: ['ukiyo-e', 'woodblock', 'cubism', 'futurism', 'expressionism', 'abstract expressionism', 'action painting'],
      delta: { luminosity: 4, tempo: 24, warmth: -4, density: 24, reality: 24, friction: 22, texture: -14, scale: 20 } },
    { terms: ['portrait', 'still life', 'interior', 'bedroom', 'cafe', 'diner', 'solitude', 'quiet', 'night', 'midnight', 'rain', 'shadow'],
      delta: { luminosity: -22, tempo: -20, warmth: -4, density: -12, reality: -12, friction: 8, texture: -10, scale: -28 } }
];

export function isFlatDefaultDna(dna) {
    if (!dna || typeof dna !== 'object') return true;
    const vals = DNA_KEYS.map(k => Number(dna[k]));
    if (vals.some(v => !Number.isFinite(v))) return true;
    const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
    const variance = vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length;
    const stdDev = Math.sqrt(variance);
    const allNear50 = vals.every(v => Math.abs(v - 50) <= 4);
    return allNear50 || stdDev < 4.5;
}

/**
 * Measured-Telemetry-First 8-Axis Aesthetic DNA Estimator (v1.5)
 * Uses real DSP audio features (Music), HSL color & physical dimensions (Art),
 * page counts/places/times/maturity (Books), and runtime/budget/keywords/ratings (Film/TV)
 * before blending with rich keyword/movement signals.
 */
export function estimateWorkDna(work, { forceRecompute = false } = {}) {
    if (!forceRecompute && work?.dna && !isFlatDefaultDna(work.dna)) {
        return normalizeDna(work.dna);
    }

    const base = {
        book:  { luminosity: 48, tempo: 42, warmth: 54, density: 56, reality: 42, friction: 44, texture: 24, scale: 48 },
        film:  { luminosity: 44, tempo: 52, warmth: 48, density: 54, reality: 44, friction: 48, texture: 46, scale: 54 },
        music: { luminosity: 48, tempo: 54, warmth: 56, density: 48, reality: 42, friction: 38, texture: 46, scale: 42 },
        art:   { luminosity: 54, tempo: 30, warmth: 50, density: 52, reality: 44, friction: 36, texture: 20, scale: 52 }
    }[work?.medium] || { luminosity: 48, tempo: 48, warmth: 50, density: 50, reality: 44, friction: 42, texture: 36, scale: 48 };

    const dna = { ...base };
    const blob = normalizeText([
        work?.title || '',
        work?.creator || '',
        work?.subLabel || '',
        work?.movement || '',
        work?.essence || '',
        work?.tagline || '',
        work?.firstSentence || '',
        work?.director || '',
        work?.composer || '',
        ...(work?.tags || []),
        ...(work?.materials || []),
        ...(work?.subjectPlaces || []),
        ...(work?.subjectTimes || []),
        ...(work?.subjectPeople || [])
    ].join(' '));

    let matchedRules = 0;
    for (const rule of DNA_SIGNAL_RULES) {
        let hits = 0;
        for (const term of rule.terms) {
            const normTerm = normalizeText(term);
            if (!normTerm) continue;
            if (normTerm.length <= 4) {
                const re = new RegExp(`(?:^| )${normTerm}(?: |$)`);
                if (re.test(blob)) hits++;
            } else if (blob.includes(normTerm)) {
                hits++;
            }
        }
        if (hits > 0) {
            matchedRules++;
            const mult = Math.min(1.45, 0.78 + hits * 0.32);
            for (const [k, d] of Object.entries(rule.delta)) {
                dna[k] = (dna[k] ?? 50) + d * mult;
            }
        }
    }

    let measuredSignalCount = 0;

    // -----------------------------------------------------------------------
    // A. MUSIC REAL DSP TELEMETRY (ReccoBeats Audio Features + Deezer BPM/Gain/Duration)
    // -----------------------------------------------------------------------
    const af = work?.audioFeatures;
    if (af && typeof af === 'object') {
        if (Number.isFinite(af.valence)) {
            measuredSignalCount++;
            const modeAdj = af.mode === 1 ? 8 : (af.mode === 0 ? -9 : 0);
            const valLum = clampAxis(af.valence * 88 + 6 + modeAdj);
            dna.luminosity = Math.round(dna.luminosity * 0.25 + valLum * 0.75);

            const ac = Number.isFinite(af.acousticness) ? af.acousticness : 0.45;
            const inst = Number.isFinite(af.instrumentalness) ? af.instrumentalness : 0.1;
            const warmTarget = clampAxis((af.valence * 0.55 + ac * 0.30 + (1 - inst) * 0.15) * 92 + 4 + (modeAdj * 0.5));
            dna.warmth = Math.round(dna.warmth * 0.30 + warmTarget * 0.70);
        }
        if (Number.isFinite(af.energy) || Number.isFinite(af.danceability) || Number.isFinite(af.tempo)) {
            measuredSignalCount++;
            const bpmVal = Number.isFinite(af.tempo) && af.tempo > 40 ? af.tempo : Number(work?.bpm || 0);
            const bpmNorm = bpmVal >= 45 ? Math.max(0, Math.min(1, (bpmVal - 55) / 120)) : 0.5;
            const en = Number.isFinite(af.energy) ? af.energy : bpmNorm;
            const da = Number.isFinite(af.danceability) ? af.danceability : en;
            const tempoTarget = clampAxis((en * 0.42 + bpmNorm * 0.36 + da * 0.22) * 92 + 4);
            dna.tempo = Math.round(dna.tempo * 0.22 + tempoTarget * 0.78);
        }
        if (Number.isFinite(af.acousticness)) {
            measuredSignalCount++;
            const synthTarget = clampAxis((1 - af.acousticness) * 92 + 4);
            dna.texture = Math.round(dna.texture * 0.20 + synthTarget * 0.80);
        }
        if (Number.isFinite(af.energy) && Number.isFinite(af.valence)) {
            measuredSignalCount++;
            const modeDark = af.mode === 0 ? 10 : -6;
            const expAdj = work?.explicitLyrics ? 10 : 0;
            const fricTarget = clampAxis((af.energy * (1 - af.valence * 0.85)) * 88 + 10 + modeDark + expAdj);
            dna.friction = Math.round(dna.friction * 0.28 + fricTarget * 0.72);
        }
        if (Number.isFinite(af.loudness) || Number.isFinite(af.speechiness)) {
            measuredSignalCount++;
            const loudNorm = Number.isFinite(af.loudness) ? Math.max(0, Math.min(1, (af.loudness + 24) / 20)) : 0.55;
            const sp = Number.isFinite(af.speechiness) ? Math.min(1, af.speechiness * 1.4) : 0.1;
            const en = Number.isFinite(af.energy) ? af.energy : loudNorm;
            const densTarget = clampAxis((loudNorm * 0.50 + en * 0.32 + sp * 0.18) * 90 + 5);
            dna.density = Math.round(dna.density * 0.35 + densTarget * 0.65);
        }
        if (Number.isFinite(af.instrumentalness) || Number.isFinite(af.liveness)) {
            const inst = Number.isFinite(af.instrumentalness) ? af.instrumentalness : 0;
            const live = Number.isFinite(af.liveness) ? af.liveness : 0.15;
            const dreamShift = Math.round(inst * 18 - (live > 0.5 ? 14 : 0));
            dna.reality = clampAxis(dna.reality + dreamShift);
        }
    } else {
        // Fallback to Deezer BPM + Gain when ReccoBeats doesn't index an obscure track
        const bpm = Number(work?.bpm || 0);
        if (bpm >= 45 && bpm <= 220) {
            measuredSignalCount++;
            const bpmScore = clampAxis(Math.round(((bpm - 56) / 120) * 86 + 10));
            dna.tempo = Math.round(dna.tempo * 0.25 + bpmScore * 0.75);
        }
        const gain = Number(work?.gain);
        if (Number.isFinite(gain) && gain < 0 && gain > -30) {
            measuredSignalCount++;
            const intensity = clampAxis(Math.round(((gain + 16) / 12) * 80 + 12));
            dna.density = Math.round(dna.density * 0.68 + intensity * 0.32);
            dna.friction = Math.round(dna.friction * 0.75 + intensity * 0.25);
        }
        if (work?.explicitLyrics === true) {
            dna.friction = clampAxis(dna.friction + 12);
        }
    }

    // Track duration scales musical scope (epic >5.5m vs intimate <2.8m)
    const durSec = Number(work?.durationSec || 0);
    if (durSec >= 60) {
        measuredSignalCount++;
        const durScale = clampAxis(Math.round(((durSec - 130) / 260) * 65 + 22));
        dna.scale = Math.round(dna.scale * 0.55 + durScale * 0.45);
    }

    // -----------------------------------------------------------------------
    // B. VISUAL ART REAL OPTICAL & PHYSICAL TELEMETRY (AIC HSL, Colorfulness, Dimensions, Materials)
    // -----------------------------------------------------------------------
    if (work?.artColorHsl && Number.isFinite(work.artColorHsl.l)) {
        measuredSignalCount += 2;
        const { h, l, s } = work.artColorHsl;
        // Measured Lightness directly drives Luminosity
        const lumFromOptical = clampAxis(Math.round(l * 0.96 + 2));
        dna.luminosity = Math.round(dna.luminosity * 0.28 + lumFromOptical * 0.72);

        // Measured Hue drives Warmth (Warm reds/oranges/golds 0–68° & 315–360° vs Cool cyans/blues 165–265°)
        let hueWarmth = 50;
        if (h <= 68 || h >= 315) hueWarmth = 78 + Math.min(14, s * 0.16);
        else if (h >= 165 && h <= 265) hueWarmth = 24 - Math.min(12, s * 0.14);
        else if (h > 68 && h < 165) hueWarmth = 56; // greens/earths
        else hueWarmth = 42; // violets/magentas
        dna.warmth = Math.round(dna.warmth * 0.38 + clampAxis(hueWarmth) * 0.62);
    }

    if (Number.isFinite(work?.colorfulness)) {
        measuredSignalCount++;
        const cfScore = clampAxis(Math.round(Math.min(100, work.colorfulness * 1.45)));
        dna.density = Math.round(dna.density * 0.55 + cfScore * 0.45);
    }

    if (work?.dimensionsCm && work.dimensionsCm.maxCm > 0) {
        measuredSignalCount++;
        // Log-scale physical canvas size: <35cm intimate etching/portrait -> 18, ~100cm -> 52, >260cm mural -> 90+
        const maxCm = work.dimensionsCm.maxCm;
        const physScale = clampAxis(Math.round((Math.log10(Math.max(12, maxCm)) - 1.15) * 62 + 16));
        dna.scale = Math.round(dna.scale * 0.32 + physScale * 0.68);
    }

    if (Array.isArray(work?.materials) && work.materials.length) {
        const matBlob = work.materials.join(' ');
        if (SYNTH_ART_MAT_RE.test(matBlob)) dna.texture = clampAxis(Math.max(dna.texture, 68) + 8);
        else if (ORGANIC_ART_MAT_RE.test(matBlob)) dna.texture = clampAxis(Math.min(dna.texture, 30) - 6);
    }

    // -----------------------------------------------------------------------
    // C. BOOK REAL STRUCTURAL TELEMETRY (Page Count, Places, Maturity Rating)
    // -----------------------------------------------------------------------
    const pages = Number(work?.pageCount || 0);
    if (pages >= 40) {
        measuredSignalCount++;
        const pageScore = clampAxis(Math.round(((pages - 110) / 520) * 76 + 14));
        dna.density = Math.round(dna.density * 0.52 + pageScore * 0.48);
        dna.scale = Math.round(dna.scale * 0.58 + pageScore * 0.42);
    }
    if (work?.maturityRating === 'MATURE') {
        dna.friction = clampAxis(dna.friction + 14);
    }
    if (Array.isArray(work?.subjectPlaces) && work.subjectPlaces.length) {
        const placeBlob = work.subjectPlaces.join(' ');
        if (VAST_PLACES_RE.test(placeBlob)) dna.scale = clampAxis(dna.scale + 16);
        else if (INTIMATE_PLACES_RE.test(placeBlob)) dna.scale = clampAxis(dna.scale - 14);
    }

    // -----------------------------------------------------------------------
    // D. FILM & TV REAL TELEMETRY (Runtime, Budget, Content Rating)
    // -----------------------------------------------------------------------
    const runtime = Number(work?.runtimeMin || 0);
    if (runtime >= 25) {
        measuredSignalCount++;
        if (runtime >= 145) {
            dna.scale = clampAxis(dna.scale + 14);
            dna.density = clampAxis(dna.density + 10);
            dna.tempo = clampAxis(dna.tempo - 8);
        } else if (runtime <= 96) {
            dna.density = clampAxis(dna.density - 8);
            dna.tempo = clampAxis(dna.tempo + 8);
        }
    }
    const budget = Number(work?.budgetUsd || 0);
    if (budget > 0) {
        measuredSignalCount++;
        if (budget >= 90000000) {
            dna.scale = clampAxis(dna.scale + 18);
            dna.texture = clampAxis(dna.texture + 14);
        } else if (budget <= 8000000) {
            dna.scale = clampAxis(dna.scale - 14);
            dna.texture = clampAxis(dna.texture - 12);
        }
    }
    if (work?.contentRating) {
        const cr = String(work.contentRating).toUpperCase();
        if (cr === 'R' || cr === 'NC-17' || cr === 'TV-MA') dna.friction = clampAxis(dna.friction + 14);
        else if (cr === 'G' || cr === 'TV-Y' || cr === 'TV-G') {
            dna.friction = clampAxis(dna.friction - 18);
            dna.luminosity = clampAxis(dna.luminosity + 12);
            dna.warmth = clampAxis(dna.warmth + 12);
        }
    }

    // Small deterministic fingerprint tie-breaker (shrinks as real measured telemetry grows!)
    const seedStr = `${work?.medium || ''}|${normalizeText(work?.title || '')}|${normalizeText(work?.creator || '')}`;
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    const amp = measuredSignalCount >= 3 ? 4 : (matchedRules === 0 ? 18 : 8);
    DNA_KEYS.forEach((k, idx) => {
        const nibble = ((h >>> ((idx * 4) % 28)) & 15) / 15;
        const offset = Math.round((nibble * 2 - 1) * amp);
        dna[k] = clampAxis(dna[k] + offset);
    });

    return normalizeDna(dna);
}

/**
 * Formats a concise human-readable "Signals Read" strip for the Seed Spotlight UI.
 */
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
// 6. FULL 4-SOURCE DEEP SEED ENRICHER (v1.5)
//    Pulls ALL available free deep fields for Books, Music, Film/TV, and Art!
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

    // -----------------------------------------------------------------------
    // A. MUSIC DEEP TELEMETRY (Deezer Track+ISRC+Album Genres -> ReccoBeats DSP + MusicBrainz)
    // -----------------------------------------------------------------------
    if (out.medium === 'music') {
        const trackIdMatch = String(out.id || '').match(/^dz-track-(\d+)$/);
        const artistIdMatch = String(out.id || '').match(/^dz-artist-(\d+)$/);
        const trackId = out.deezerTrackId || (trackIdMatch ? Number(trackIdMatch[1]) : null);
        const artistId = out.deezerArtistId || (artistIdMatch ? Number(artistIdMatch[1]) : null);

        tasks.push((async () => {
            let trackObj = null;
            const isrcs = [];

            if (trackId) {
                trackObj = await safeFetchJson(`https://api.deezer.com/track/${trackId}`, 2800);
                if (trackObj?.isrc) isrcs.push(trackObj.isrc);
            } else if (out.entityKind !== 'artist') {
                const q = out.creator && !/User-Entered|Musical Artist/i.test(out.creator)
                    ? `${out.title} ${out.creator}` : out.title;
                const sr = await safeFetchJson(`https://api.deezer.com/search/track?q=${encodeURIComponent(q)}&limit=1`, 4000);
                const firstId = sr?.data?.[0]?.id;
                if (firstId) {
                    trackObj = await safeFetchJson(`https://api.deezer.com/track/${firstId}`, 4000);
                    if (trackObj?.isrc) isrcs.push(trackObj.isrc);
                }
            } else {
                // Artist seed: pull top 3 tracks from Deezer so we can average their ReccoBeats DSP features!
                let aid = artistId;
                if (!aid) {
                    const asr = await safeFetchJson(`https://api.deezer.com/search/artist?q=${encodeURIComponent(out.title)}&limit=3`, 4000);
                    const normT = normalizeText(out.title);
                    const bestA = (asr?.data || []).find(a => normalizeText(a.name) === normT) || asr?.data?.[0];
                    aid = bestA?.id || null;
                }
                if (aid) {
                    const top = await safeFetchJson(`https://api.deezer.com/artist/${aid}/top?limit=3`, 4000);
                    const topList = Array.isArray(top?.data) ? top.data.slice(0, 3) : [];
                    const fullTracks = await Promise.all(
                        topList.map(t => safeFetchJson(`https://api.deezer.com/track/${t.id}`, 3600))
                    );
                    const validTracks = fullTracks.filter(Boolean);
                    trackObj = validTracks[0] || null;
                    for (const ft of validTracks) {
                        if (ft.isrc) isrcs.push(ft.isrc);
                    }
                    if (!trackObj) return { kind: 'dz', artistId: aid, genres: [] };
                }
            }

            if (!trackObj) return null;
            const albumId = trackObj.album?.id || out.deezerAlbumId;

            const [alb, recco] = await Promise.all([
                albumId ? safeFetchJson(`https://api.deezer.com/album/${albumId}`, 2500) : Promise.resolve(null),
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

        const artistName = out.entityKind === 'artist'
            ? out.title
            : (out.creator && !/User-Entered|Unknown/i.test(out.creator) ? out.creator : out.title);
        tasks.push(
            safeFetchJson(
                `https://musicbrainz.org/ws/2/artist/?query=artist:${encodeURIComponent(artistName)}&limit=1&fmt=json`,
                3800, {}, true
            ).then(data => {
                const a = data?.artists?.[0];
                if (!a) return null;
                const mbTags = (a.tags || [])
                    .sort((x, y) => Number(y.count || 0) - Number(x.count || 0))
                    .slice(0, 8)
                    .map(t => String(t.name || '').toLowerCase())
                    .filter(Boolean);
                return { kind: 'mb', mbid: a.id, tags: mbTags, area: a.area?.name || a.country || '' };
            })
        );
    }

    // -----------------------------------------------------------------------
    // B. BOOK DEEP TELEMETRY (Open Library Work JSON + Page Count/Places/Times + Google Books)
    // -----------------------------------------------------------------------
    if (out.medium === 'book') {
        tasks.push((async () => {
            let workKey = out.openLibraryKey;
            let olDoc = null;
            if (!workKey || !out.pageCount) {
                const q = `${out.title} ${out.creator && out.creator !== 'User-Entered Title' ? out.creator : ''}`.trim();
                const hits = await searchOpenLibrary(q, 2);
                olDoc = hits[0] || null;
                if (olDoc?.openLibraryKey && !workKey) workKey = olDoc.openLibraryKey;
            }
            let workJson = null;
            if (workKey && String(workKey).startsWith('/works/')) {
                workJson = await safeFetchJson(`https://openlibrary.org${workKey}.json`, 3800);
            }
            const gbHits = (!out.pageCount || !out.maturityRating)
                ? await searchGoogleBooks(`${out.title} ${out.creator && out.creator !== 'User-Entered Title' ? out.creator : ''}`.trim(), 1)
                : [];
            return { kind: 'book-deep', olDoc, workJson, gbDoc: gbHits[0] || null };
        })());
    }

    // -----------------------------------------------------------------------
    // C. FILM & TV DEEP TELEMETRY (TMDB append_to_response=keywords,credits + iTunes Runtime/Rating)
    // -----------------------------------------------------------------------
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

            let tmdbDetail = null;
            if (apiKey && tmdbId) {
                const detUrl = `https://api.themoviedb.org/3/${mediaType}/${encodeURIComponent(tmdbId)}?api_key=${encodeURIComponent(apiKey)}&append_to_response=keywords,credits&language=en-US`;
                tmdbDetail = await safeFetchJson(detUrl, 4200);
            }

            // Always grab iTunes Movie/TV if runtime or contentRating is still missing (100% keyless!)
            let itDoc = null;
            if (!out.runtimeMin || !out.contentRating) {
                const itHits = await searchItunesMoviesAndTv(out.title, 2);
                itDoc = itHits[0] || null;
            }
            return { kind: 'film-deep', tmdbDetail, mediaType, itDoc };
        })());
    }

    // -----------------------------------------------------------------------
    // D. VISUAL ART DEEP TELEMETRY (AIC HSL/Colorfulness/Dimensions + The Met Measurements)
    // -----------------------------------------------------------------------
    if (out.medium === 'art') {
        tasks.push((async () => {
            const aicIdMatch = String(out.id || '').match(/^aic-(\d+)$/);
            const metIdMatch = String(out.id || '').match(/^met-(\d+)$/);
            const aicId = out.aicId || (aicIdMatch ? Number(aicIdMatch[1]) : null);
            const metId = out.metId || (metIdMatch ? Number(metIdMatch[1]) : null);

            if (aicId && (!out.artColorHsl || !out.dimensionsCm)) {
                const fields = 'id,title,artist_title,date_end,style_title,style_titles,subject_titles,material_titles,technique_titles,medium_display,color,colorfulness,dimensions_detail,description';
                const res = await safeFetchJson(`https://api.artic.edu/api/v1/artworks/${aicId}?fields=${fields}`, 4000);
                if (res?.data) return { kind: 'art-aic', data: res.data };
            }
            if (metId && !out.dimensionsCm) {
                const obj = await safeFetchJson(`https://collectionapi.metmuseum.org/public/collection/v1/objects/${metId}`, 4000);
                if (obj?.title) return { kind: 'art-met', data: obj };
            }
            // If user picked a Wikipedia/typed art seed, check if AIC holds it to grab real HSL color & cm dimensions!
            if (!out.artColorHsl && out.entityKind !== 'artist') {
                const aicHits = await searchArtInstitute(`${out.title} ${out.creator && out.creator !== 'User-Entered Title' ? out.creator : ''}`.trim(), 1);
                if (aicHits[0] && normalizeText(aicHits[0].title).includes(normalizeText(out.title).slice(0, 12))) {
                    return { kind: 'art-hit', hit: aicHits[0] };
                }
            }
            return null;
        })());
    }

    // -----------------------------------------------------------------------
    // E. WIKIPEDIA CONTEXTUAL SUMMARY (All 4 Mediums)
    // -----------------------------------------------------------------------
    const wikiQuery = out.medium === 'music'
        ? (out.entityKind === 'artist'
            ? `${out.title} musician`
            : `${out.title} ${out.creator && !/User-Entered|Musical Artist/i.test(out.creator) ? out.creator : 'song'}`)
        : (out.medium === 'film' ? `${out.title} ${out.entityKind === 'tv' ? 'TV series' : 'film'}`
            : (out.medium === 'book' ? `${out.title} ${out.creator && out.creator !== 'User-Entered Title' ? out.creator : 'novel'}`
                : `${out.title} ${out.creator && out.creator !== 'User-Entered Title' ? out.creator : ''}`.trim()));

    tasks.push(
        safeFetchJson(
            `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(wikiQuery)}&srlimit=1&format=json`,
            3600
        ).then(async sr => {
            const hit = sr?.query?.search?.[0];
            if (!hit?.title) return null;
            const sum = await safeFetchJson(
                `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`,
                3600
            );
            if (!sum || sum.type === 'disambiguation') return null;
            return {
                kind: 'wiki',
                desc: String(sum.description || ''),
                extract: String(sum.extract || ''),
                thumb: sum.thumbnail?.source || '',
                pageUrl: sum.content_urls?.desktop?.page || ''
            };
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
            for (const t of r.tags) {
                if (!out.tags.includes(t)) out.tags.push(t);
            }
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
                const wDesc = typeof workJson.description === 'string'
                    ? workJson.description
                    : (workJson.description?.value || '');
                if (wDesc && !hasRichEssence) {
                    out.essence = stripHtml(wDesc).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 270);
                }
                for (const s of (workJson.subjects || []).slice(0, 12)) {
                    const sl = String(s).toLowerCase();
                    if (!out.tags.includes(sl)) out.tags.push(sl);
                }
                for (const p of (workJson.subject_places || []).slice(0, 6)) if (!out.subjectPlaces.includes(p)) out.subjectPlaces.push(p);
                for (const tm of (workJson.subject_times || []).slice(0, 4)) if (!out.subjectTimes.includes(tm)) out.subjectTimes.push(tm);
                for (const pe of (workJson.subject_people || []).slice(0, 4)) if (!out.subjectPeople.includes(pe)) out.subjectPeople.push(pe);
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
                if (tmdbDetail.overview && !hasRichEssence) {
                    out.essence = String(tmdbDetail.overview).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 270);
                }
                const genres = (tmdbDetail.genres || []).map(g => String(g.name || '').toLowerCase()).filter(Boolean);
                const kwArr = mediaType === 'tv'
                    ? (tmdbDetail.keywords?.results || [])
                    : (tmdbDetail.keywords?.keywords || []);
                const keywords = kwArr.map(k => String(k.name || '').toLowerCase()).filter(Boolean).slice(0, 12);
                for (const t of [...genres, ...keywords]) {
                    if (!out.tags.includes(t)) out.tags.push(t);
                }
                const crew = Array.isArray(tmdbDetail.credits?.crew) ? tmdbDetail.credits.crew : [];
                const dir = crew.find(c => c.job === 'Director');
                const comp = crew.find(c => /Original Music Composer|Composer/i.test(c.job || ''));
                if (dir?.name) {
                    out.director = dir.name;
                    if (!out.creator || /^(Feature Film|TV Series)/i.test(out.creator)) out.creator = dir.name;
                }
                if (comp?.name) out.composer = comp.name;
                if (Array.isArray(tmdbDetail.production_countries) && tmdbDetail.production_countries[0]?.name && !out.region) {
                    out.region = tmdbDetail.production_countries[0].name;
                }
            }
            if (itDoc) {
                if (!out.runtimeMin && itDoc.runtimeMin) out.runtimeMin = itDoc.runtimeMin;
                if (!out.contentRating && itDoc.contentRating) out.contentRating = itDoc.contentRating;
                if (!out.imageUrl && itDoc.imageUrl) out.imageUrl = itDoc.imageUrl;
                if ((!out.creator || /^(Feature Film|TV Series)/i.test(out.creator)) && itDoc.creator) out.creator = itDoc.creator;
                for (const tg of (itDoc.tags || [])) if (!out.tags.includes(tg)) out.tags.push(tg);
            }
        }

        if (r.kind === 'art-aic' && r.data) {
            const a = r.data;
            if (a.color && Number.isFinite(Number(a.color.l))) {
                out.artColorHsl = { h: Number(a.color.h), l: Number(a.color.l), s: Number(a.color.s) };
            }
            if (Number.isFinite(Number(a.colorfulness))) out.colorfulness = Number(a.colorfulness);
            const dims = extractAicDimensions(a.dimensions_detail);
            if (dims) out.dimensionsCm = dims;
            for (const m of [...(a.material_titles || []), ...(a.technique_titles || []), a.medium_display].filter(Boolean)) {
                if (!out.materials.includes(m)) out.materials.push(String(m));
            }
            for (const s of [...(a.subject_titles || []), ...(a.style_titles || [])].filter(Boolean)) {
                const sl = String(s).toLowerCase();
                if (!out.tags.includes(sl)) out.tags.push(sl);
            }
            if (a.style_title && !out.movement) out.movement = a.style_title;
            if (a.description && !hasRichEssence) {
                out.essence = stripHtml(a.description).split(/(?<=[.!?])\s+/).slice(0, 2).join(' ').slice(0, 260);
            }
        }

        if (r.kind === 'art-met' && r.data) {
            const o = r.data;
            const dims = extractMetDimensions(o.measurements);
            if (dims) out.dimensionsCm = dims;
            for (const m of [o.medium, o.objectName].filter(Boolean)) {
                if (!out.materials.includes(m)) out.materials.push(String(m));
            }
            for (const t of (o.tags || []).map(x => String(x.term || '').toLowerCase()).filter(Boolean)) {
                if (!out.tags.includes(t)) out.tags.push(t);
            }
        }

        if (r.kind === 'art-hit' && r.hit) {
            if (r.hit.artColorHsl) out.artColorHsl = r.hit.artColorHsl;
            if (Number.isFinite(r.hit.colorfulness)) out.colorfulness = r.hit.colorfulness;
            if (r.hit.dimensionsCm) out.dimensionsCm = r.hit.dimensionsCm;
            for (const m of (r.hit.materials || [])) if (!out.materials.includes(m)) out.materials.push(m);
            for (const t of (r.hit.tags || [])) if (!out.tags.includes(t)) out.tags.push(t);
        }

        if (r.kind === 'wiki') {
            const cleanExtract = r.extract ? r.extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '';
            if (cleanExtract && (!hasRichEssence && (!out.essence || out.essence.length < 90))) {
                out.essence = cleanExtract.slice(0, 270);
            }
            if (r.desc && !out.movement) out.movement = r.desc;
            if (!out.imageUrl && r.thumb && !out.plaqueOnly) out.imageUrl = r.thumb;
            if (!out.externalUrl && r.pageUrl) out.externalUrl = r.pageUrl;
            const descWords = r.desc.toLowerCase().split(/[\s,\/]+/).filter(w => w.length > 3).slice(0, 6);
            for (const w of descWords) {
                if (!out.tags.includes(w)) out.tags.push(w);
            }
        }
    }

    const readout = buildSignalsReadout(out);
    if (readout) out.telemetryLabel = readout;

    return out;
}

// ---------------------------------------------------------------------------
// 7. HIGH-DIVERSITY MULTI-FACETED QUERY COMPOSER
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
    const isIntimate = d.scale <= 40;

    let artPool = ['modernist painting', 'contemporary landscape painting', 'american oil painting'];
    if (isBright && isFast && !isTense) {
        artPool = ['roy lichtenstein pop art comic', 'keith haring dancing pop art', 'andy warhol colorful pop art', 'california surf pop art painting'];
    } else if (isBright && isWarm && isOrganic) {
        artPool = isIntimate
            ? ['dutch sunlit interior painting', 'bonnard intimate domestic painting', 'mary cassatt warm portrait', 'post impressionist still life']
            : ['monet impressionist garden painting', 'sorolla sunlit beach painting', 'california impressionism landscape', 'renoir summer picnic painting'];
    } else if (isDark && isTense) {
        artPool = isDreamy
            ? ['goya dark romanticism painting', 'symbolist nocturnal nightmare painting', 'francis bacon expressionist painting', 'odilon redon dream painting']
            : ['caravaggio chiaroscuro baroque painting', 'rembrandt dark dramatic portrait', 'film noir urban shadow photography', 'german expressionism woodcut'];
    } else if (isDark && isIntimate) {
        artPool = ['whistler nocturne painting', 'dutch candlelight interior painting', 'urban night jazz painting', 'moonlight solitary portrait'];
    } else if (isDreamy && isEpic) {
        artPool = ['turner sublime seascape painting', 'caspar david friedrich romantic landscape', 'hudson river school vast painting', 'surrealist desert horizon painting'];
    } else if (isDreamy) {
        artPool = ['magritte surrealism painting', 'chagall dreamlike painting', 'de chirico metaphysical painting', 'hilma af klint mystical abstract'];
    } else if (isBright && isSynth) {
        artPool = ['david hockney pool pop art', 'warhol bold color screenprint', 'roy lichtenstein pop art', 'hard edge geometric color field'];
    } else if (isFast && isTense) {
        artPool = ['futurism kinetic painting', 'basquiat neo expressionism', 'kandinsky dynamic abstract', 'jacob lawrence urban cubism'];
    } else if (isGrounded && isWarm) {
        artPool = ['andrew wyeth american rural painting', 'norman rockwell americana painting', 'thomas hart benton regionalism', 'diego rivera pastoral mural'];
    } else if (isSlow && isCalm) {
        artPool = ['agnes martin minimalist painting', 'mark rothko meditative color field', 'japanese sumi-e ink landscape', 'georgia okeeffe serene horizon'];
    } else if (isEpic) {
        artPool = ['albert bierstadt mountain painting', 'ivan aivazovsky storm ocean painting', 'epic historical fresco painting'];
    }

    let musicPool = ['indie alternative soul', 'modern chamber jazz', 'atmospheric folk rock'];
    if (isBright && isFast && isOrganic) {
        musicPool = ['1960s surf rock garage party', 'classic rockabilly upbeat guitar', 'garage punk fun dance'];
    } else if (isBright && isWarm && isOrganic) {
        musicPool = isFast
            ? ['americana folk rock sunshine', 'roots country golden road', 'bluegrass indie acoustic']
            : ['acoustic folk singer songwriter', 'bossa nova sunlit guitar', 'warm chamber folk acoustic'];
    } else if (isBright && isFast && isSynth) {
        musicPool = ['french house nu disco', 'synth pop upbeat neon', 'indietronica dance pop'];
    } else if (isBright && isWarm && isFast) {
        musicPool = ['classic motown soul funk', 'afrobeat horn groove', '70s warm disco soul'];
    } else if (isDark && isSynth && isFast) {
        musicPool = ['dark synthwave cyberpunk', 'industrial techno post-punk', 'uk garage dark electronic'];
    } else if (isDark && isSynth && !isFast) {
        musicPool = ['bristol trip hop midnight', 'dark ambient downtempo', 'minimal electronic nocturne'];
    } else if (isDark && isOrganic && isSlow) {
        musicPool = ['modal jazz midnight trumpet', 'slowcore nocturnal guitar', 'chamber cello melancholy'];
    } else if (isDark && isTense && isFast) {
        musicPool = ['post punk noise rock', '90s grunge alternative rock', 'hardcore punk garage'];
    } else if (isDreamy && isSlow) {
        musicPool = ['dream pop shoegaze reverb', 'ambient piano tape loops', 'ethereal psychedelic folk'];
    } else if (isCalm && isSlow) {
        musicPool = ['minimalist solo piano', 'modern classical ambient', 'japanese ambient quiet'];
    } else if (isWarm && isIntimate) {
        musicPool = ['neo soul quiet storm', 'intimate acoustic ballad', 'velvet jazz vocals'];
    }

    let bookPool = ['contemporary literary fiction', 'modern essays storytelling', 'character driven novel'];
    if (isBright && isWarm && isGrounded) {
        bookPool = isIntimate
            ? ['nature poetry pastoral essays', 'culinary travel memoir warmth', 'small town americana fiction']
            : ['generational family saga hope', 'sunlit mediterranean historical novel', 'road trip american fiction'];
    } else if (isDark && isTense && isSynth) {
        bookPool = ['cyberpunk neon thriller novel', 'near future dystopian sci-fi', 'tech noir detective fiction'];
    } else if (isDark && isTense) {
        bookPool = isDreamy
            ? ['gothic horror haunted novel', 'southern gothic dark mystery', 'weird fiction psychological dread']
            : ['hardboiled noir crime novel', 'espionage cold war thriller', 'dark academia campus mystery'];
    } else if (isDreamy && isWarm) {
        bookPool = ['latin american magical realism', 'cozy speculative fantasy fable', 'lyrical fairytale novel'];
    } else if (isDreamy && isEpic) {
        bookPool = ['literary science fiction epic', 'mythic fantasy worldbuilding', 'philosophical space odyssey novel'];
    } else if (isSlow && isIntimate) {
        bookPool = ['quiet japanese literary fiction', 'epistolary memory solitude novel', 'minimalist short stories'];
    } else if (isFast && isEpic) {
        bookPool = ['historical adventure maritime epic', 'high stakes heist thriller', 'wartime survival saga'];
    } else if (isBright && isCalm) {
        bookPool = ['whimsical european hotel fiction', 'solarpunk optimistic novella', 'botanical garden memoir'];
    } else if (isTense && isGrounded) {
        bookPool = ['sharp social satire novel', 'urban realism family conflict', 'investigative history nonfiction'];
    }

    let filmPool = ['independent character drama', 'international arthouse cinema', 'acclaimed prestige film'];
    if (isBright && isFast && !isTense) {
        filmPool = ['cult comedy surf rock film', 'edgar wright kinetic comedy', '1980s upbeat teen comedy', 'wes anderson colorful caper'];
    } else if (isBright && isWarm && isCalm) {
        filmPool = ['sunlit french romantic comedy', 'feel good culinary travel film', 'gentle poetic slice of life'];
    } else if (isDark && isSynth) {
        filmPool = ['neon cyberpunk sci-fi film', 'synthwave midnight thriller', 'retro futuristic noir'];
    } else if (isDark && isTense) {
        filmPool = isDreamy
            ? ['surreal psychological horror film', 'gothic mystery cinema', 'mind bending dark thriller']
            : ['neo noir crime detective film', 'korean social thriller cinema', 'gritty urban heist drama'];
    } else if (isDreamy && isWarm) {
        filmPool = ['hand drawn animated fantasy', 'magical realism cinema', 'whimsical storybook adventure'];
    } else if (isDreamy && isEpic) {
        filmPool = ['philosophical space sci-fi film', 'epic desert science fiction', 'visual poetry cinema'];
    } else if (isSlow && isIntimate) {
        filmPool = ['quiet indie romance drama', 'wong kar wai longing cinema', 'intimate portrait period drama'];
    } else if (isFast && isTense) {
        filmPool = ['kinetic action chase film', 'high energy crime caper', 'intense survival thriller'];
    } else if (isGrounded && isWarm) {
        filmPool = ['americana music road trip film', 'heartfelt coming of age drama', 'biographical folk drama'];
    } else if (isBright && isFast) {
        filmPool = ['wes anderson colorful caper', 'upbeat musical comedy film', 'vibrant summer neighborhood drama'];
    }

    let artQuery = pick(artPool);
    let musicQuery = pick(musicPool);
    let bookQuery = pick(bookPool);
    let filmQuery = pick(filmPool);

    const rawTags = Array.isArray(seed?.tags) ? seed.tags : [];
    const domainTag = rawTags.find(t => {
        const nt = normalizeText(t);
        return nt.length >= 4
            && !['artist', 'film', 'cinema', 'book', 'music', 'album', 'song', 'single', 'television', 'series', 'american', 'british', 'english'].includes(nt)
            && !normalizeText(seed?.title || '').includes(nt)
            && !normalizeText(seed?.creator || '').includes(nt);
    });

    if (lens === 'echo' && domainTag && seed.medium === 'music') {
        bookQuery = `${domainTag} ${bookQuery.split(' ').slice(0, 2).join(' ')}`;
        filmQuery = `${domainTag} ${filmQuery.split(' ').slice(0, 2).join(' ')}`;
    }

    return { bookQuery, filmQuery, musicQuery, artQuery, artPool, bookPool, filmPool, musicPool };
}

// ---------------------------------------------------------------------------
// 8. ANTI-HALLUCINATION VERIFIER & HYDRATOR (Step 3 of Waterfall — v1.5)
// ---------------------------------------------------------------------------
export async function verifyAndHydrateCandidate(candidate, env) {
    if (!candidate?.title || !candidate?.medium) return null;
    const query = `${candidate.title} ${candidate.creator || ''}`.trim();
    const medium = candidate.medium;

    let match = null;
    if (medium === 'book') {
        const olHits = await searchOpenLibrary(query, 3);
        const olRanked = rankAndBalanceResults(olHits, query, 'book', 2);
        match = olRanked[0] || (await searchGoogleBooks(query, 1))[0] || (await searchOpenLibrary(candidate.title, 1))[0] || null;
    } else if (medium === 'film') {
        const tmdbHits = await searchTmdbFilms(candidate.title, env, 3);
        match = tmdbHits[0]
            || (await searchItunesMoviesAndTv(candidate.title, 2))[0]
            || (await searchWikipediaCatalog(candidate.title, 'film', 1))[0]
            || null;
    } else if (medium === 'music') {
        const dzHits = await searchDeezerMusic(query, 4, false);
        const dzSongs = dzHits.filter(x => x.entityKind === 'song');
        match = dzSongs[0] || null;
        if (!match) {
            const itHits = await searchItunesMusic(query, 2);
            match = itHits[0] || null;
        }
        if (!match && candidate.creator) {
            const topT = await getDeezerArtistTopTrack(candidate.creator);
            if (topT) {
                match = { ...topT, title: candidate.title, creator: topT.creator || candidate.creator };
            }
        }
    } else if (medium === 'art') {
        const [aicHits, metHits] = await Promise.all([
            searchArtInstitute(query, 2),
            searchMetMuseum(query, 1)
        ]);
        const museumRanked = rankAndBalanceResults([...aicHits, ...metHits], query, 'art', 2);
        match = museumRanked[0] || (await searchWikipediaCatalog(query, 'art', 2))[0] || null;
    }

    const resolvedDna = isFlatDefaultDna(candidate.dna)
        ? estimateWorkDna({ ...match, ...candidate, medium })
        : normalizeDna(candidate.dna);

    if (!match) {
        if (medium === 'art') {
            return {
                id: `plaque-${normalizeText(candidate.title).replace(/\s+/g, '-').slice(0, 32)}`,
                medium: 'art',
                entityKind: 'artwork',
                title: candidate.title,
                creator: candidate.creator || 'Visual Artist',
                year: candidate.year || null,
                subLabel: 'Fine Art · Archival Plaque',
                dna: resolvedDna,
                rationale: candidate.rationale || '',
                matchScore: clampAxis(candidate.matchScore ?? 88),
                lineageRel: candidate.lineageRel || null,
                plaqueOnly: true,
                plaqueNote: 'Museum or contemporary artwork displayed as an archival gallery plaque.',
                museumUrl: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(query)}`,
                sourceLabel: 'Archival Plaque'
            };
        }
        return null;
    }

    return {
        ...match,
        title: match.title || candidate.title,
        creator: (match.creator && !match.creator.startsWith('Feature Film') && !match.creator.startsWith('TV Series'))
            ? match.creator
            : (candidate.creator || match.creator),
        year: match.year || candidate.year || null,
        dna: resolvedDna,
        rationale: candidate.rationale || match.essence,
        matchScore: clampAxis(candidate.matchScore ?? 90),
        lineageRel: candidate.lineageRel || null
    };
}
