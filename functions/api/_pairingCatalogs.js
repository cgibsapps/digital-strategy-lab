/**
 * Shared Durable Open-Catalog Providers, Relevance Ranker, Anti-Hallucination Hydrators
 * & Native Graph Fallbacks (v1.2 — Universal Multi-Provider Search Upgrade)
 *
 * Music:      Deezer Public API (Artists, Songs, Albums + 30s Previews — unblocked on Cloudflare)
 *             + MusicBrainz Artists (429/503 retry) + ListenBrainz Similar Graph + iTunes fallback
 * Books:      Open Library (edition-ranked + study-guide noise filter) + Google Books keyless fallback
 * Films & TV: TMDB /search/multi (Movies, TV & Directors' known_for) + keyless iTunes Movie/TV + Wikipedia
 * Fine Art:   Art Institute of Chicago (fine-art boosted) + The Met (highlights first) +
 *             Global Wikipedia Fine Art & Visual Artist Search (Louvre, MoMA, Prado, Uffizi, Tate, modern art)
 *
 * Zero TasteDive dependency. Zero paid Last.fm Pro dependency.
 */

const USER_AGENT = 'ThePairingTable/1.2 (https://cgibsonlab.com/projects/the-pairing-table/)';
const LB_SIMILAR_ALGO = 'session_based_days_7500_session_300_contribution_5_threshold_10_limit_100_filter_True_skip_30';

const BOOK_NOISE_RE = /\b(study guide|summary of|cliffsnotes|sparknotes|bookcaps|workbook|coloring book|trivia quiz|test prep|flashcards|lesson plans|supersummary|litcharts|reading guide)\b/i;
const FINE_ART_TYPES_RE = /\b(painting|print|drawing|watercolor|photograph|sculpture|mural|fresco|etching|woodblock|lithograph|collage|pastel|mixed media|installation)\b/i;
const DECORATIVE_NOISE_RE = /\b(fragment|sherd|coin|snuff bottle|teapot|saucer|spoon|button|textile sample|costume|furniture|armor|weapon)\b/i;
const WIKI_ART_DESC_RE = /\b(painting|artwork|sculpture|mural|fresco|woodblock|print|photograph|installation|painter|sculptor|visual artist|printmaker|illustrator|cartoonist|photographer|street artist|contemporary artist|modernist|surrealist|impressionist|renaissance artist|baroque artist|architect)\b/i;
const WIKI_FILM_DESC_RE = /\b(film|movie|television series|tv series|miniseries|anime|animated|documentary|sitcom|drama series|thriller|sci-fi|filmmaker|film director)\b/i;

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

export async function safeFetchJson(url, timeoutMs = 5500, headers = {}, retryOnThrottle = false) {
    const attempt = async () => {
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
            return res;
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

/**
 * Unified cross-medium relevance scorer so exact matches, artist/author/director
 * queries, and iconic works always rise to the top of the search dropdown.
 */
export function scoreSearchRelevance(item, rawQuery) {
    const q = normalizeText(rawQuery);
    if (!q || !item?.title) return 0;

    const title = normalizeText(item.title);
    const creator = normalizeText(item.creator || '');
    const tokens = q.split(' ').filter(Boolean);
    const hay = `${title} ${creator} ${normalizeText(item.movement || '')}`;

    let score = 0;

    // Title matches
    if (title === q) score += 115;
    else if (title.startsWith(q)) score += 78;
    else if (title.includes(q)) score += 50;

    // Creator / Artist / Author / Director matches
    if (creator === q) score += 98;
    else if (creator.startsWith(q)) score += 68;
    else if (creator.includes(q)) score += 44;

    // Artist entity bonus when query closely matches an artist name
    if (item.entityKind === 'artist' && (title === q || title.startsWith(q))) {
        score += 24;
    }

    // Token coverage
    if (tokens.length > 0) {
        let matched = 0;
        for (const tok of tokens) {
            if (hay.includes(tok)) matched++;
        }
        if (matched === tokens.length) score += 36;
        else score += Math.round((matched / tokens.length) * 20);
    }

    // Popularity / authority tie-breaker (bounded 0..24)
    score += Math.max(0, Math.min(24, Number(item._popBoost || 0)));

    // Small quality bonus for verified artwork/cover
    if (item.imageUrl) score += 6;

    return score;
}

/**
 * Deduplicates and balances results across mediums so Books never starve Music/Art
 * in "All Mediums" mode, while keeping top relevance order in single-medium mode.
 */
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

    // Balanced interleaving in "All Mediums": guarantee up to 3 top slots per medium first
    const byMed = { book: [], film: [], music: [], art: [] };
    for (const item of scored) {
        if (byMed[item.medium]) byMed[item.medium].push(item);
    }

    const picked = [];
    const pickedIds = new Set();
    const PER_MED_RESERVE = 3;

    for (let rank = 0; rank < PER_MED_RESERVE; rank++) {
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

    // Fill any remaining slots with the highest-scoring leftovers
    for (const item of scored) {
        if (picked.length >= maxTotal) break;
        if (!pickedIds.has(item.id)) {
            pickedIds.add(item.id);
            picked.push(item);
        }
    }

    // Final sort by relevance while preserving all 4 mediums' guaranteed seats
    picked.sort((a, b) => b._relScore - a._relScore);
    return picked.map(({ _relScore, ...rest }) => rest);
}

// ---------------------------------------------------------------------------
// 1. MUSIC — Deezer Public API (Keyless, Unblocked on Cloudflare) +
//            MusicBrainz Artists + ListenBrainz Similar Graph + iTunes Fallback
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

    // 1A. Musical Artists (first-class seeds!)
    const artists = Array.isArray(artistData?.data) ? artistData.data : [];
    for (const a of artists) {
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

    // 1B. Songs / Tracks (with playable 30s MP3 preview!)
    const tracks = Array.isArray(trackData?.data) ? trackData.data : [];
    for (const t of tracks) {
        if (!t?.title) continue;
        const rank = Number(t.rank || 0);
        out.push({
            id: `dz-track-${t.id}`,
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

    // 1C. Albums (when Music filter is active)
    const albums = Array.isArray(albumData?.data) ? albumData.data : [];
    for (const al of albums) {
        if (!al?.title) continue;
        out.push({
            id: `dz-album-${al.id}`,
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

export async function searchMusicBrainzArtists(query, limit = 5) {
    const url = `https://musicbrainz.org/ws/2/artist/?query=${encodeURIComponent(query)}&limit=${limit}&fmt=json`;
    const data = await safeFetchJson(url, 4800, {}, true);
    const artists = Array.isArray(data?.artists) ? data.artists : [];

    return artists
        .filter(a => a?.name && Number(a.score || 0) >= 65)
        .map(a => {
            const tags = (a.tags || []).slice(0, 5).map(t => String(t.name || '').toLowerCase()).filter(Boolean);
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

/**
 * Keyless Music Similarity Graph (MusicBrainz → ListenBrainz Labs → Deezer/iTunes hydration)
 */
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
// 2. BOOKS — Open Library (Edition-Ranked & Noise-Filtered) + Google Books
// ---------------------------------------------------------------------------
export async function searchOpenLibrary(query, limit = 6) {
    const fetchLimit = Math.max(10, limit * 2);
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=${fetchLimit}&fields=key,title,author_name,first_publish_year,cover_i,subject,isbn,edition_count,ratings_average`;
    const data = await safeFetchJson(url, 5500);
    if (!data?.docs?.length) return [];

    const wantsGuide = BOOK_NOISE_RE.test(query);

    return data.docs
        .filter(d => d?.title && (wantsGuide || !BOOK_NOISE_RE.test(d.title)))
        .map(d => {
            const subjects = (d.subject || []).slice(0, 6);
            const slug = String(d.key || d.title).replace(/[^a-z0-9]/gi, '-').toLowerCase();
            const editions = Number(d.edition_count || 1);
            const popBoost = Math.min(22, Math.round(Math.log10(editions + 1) * 9.5) + (d.cover_i ? 4 : 0));
            return {
                id: `ol-${slug}`,
                medium: 'book',
                entityKind: 'book',
                badgeLabel: 'BOOK',
                title: d.title,
                creator: (d.author_name && d.author_name[0]) || 'Unknown Author',
                year: d.first_publish_year || null,
                subLabel: subjects[0] ? `Book · ${subjects[0]}` : 'Book · Open Library',
                tags: subjects.map(s => String(s).toLowerCase()),
                essence: subjects.length ? `Explores ${subjects.slice(0, 3).join(', ').toLowerCase()}.` : 'Verified in the Open Library catalog.',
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
            const desc = info.description
                ? String(info.description).replace(/<[^>]+>/g, '').split(/(?<=[.!?])\s+/).slice(0, 2).join(' ')
                : (cats[0] ? `${cats[0]} book verified in Google Books.` : 'Verified in Google Books.');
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
                essence: desc.slice(0, 240),
                imageUrl: thumb,
                externalUrl: info.infoLink || '',
                sourceLabel: 'Google Books',
                _popBoost: Math.min(20, (ratings > 0 ? Math.round(Math.log10(ratings + 10) * 5) : 7) + (thumb ? 3 : 0))
            };
        });
}

// ---------------------------------------------------------------------------
// 3. FILMS & TV — TMDB /search/multi (Movies, TV & Directors) +
//                 Keyless iTunes Movie/TV + Validated Wikipedia Cinema Fallback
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
            // Searching a director/filmmaker surfaces their signature films!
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
        out.push({
            id: `it-film-${m.trackId}`,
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
            sourceLabel: 'iTunes Film',
            _popBoost: 14
        });
    }

    for (const tv of (tvData?.results || [])) {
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
// 4. VISUAL & FINE ART — Art Institute of Chicago (Fine-Art Boosted) +
//                        The Met (Highlights First) + Global Wikipedia Art
// ---------------------------------------------------------------------------
export async function searchArtInstitute(query, limit = 4) {
    const fields = 'id,title,artist_title,date_end,date_display,image_id,is_public_domain,is_boosted,artwork_type_title,medium_display,style_title,classification_title,term_titles';
    const url = `https://api.artic.edu/api/v1/artworks/search?q=${encodeURIComponent(query)}&limit=${Math.max(6, limit + 2)}&fields=${fields}`;
    const data = await safeFetchJson(url, 5200);
    if (!data?.data?.length) return [];

    const wantsDecorative = DECORATIVE_NOISE_RE.test(query);

    return data.data
        .filter(a => {
            if (!a?.title) return false;
            if (wantsDecorative) return true;
            const kindBlob = `${a.artwork_type_title || ''} ${a.classification_title || ''} ${a.title}`;
            // Filter out unattributed decorative shards unless the artist or title directly matches
            if (!a.artist_title && DECORATIVE_NOISE_RE.test(kindBlob)) return false;
            return true;
        })
        .slice(0, limit + 2)
        .map(a => {
            const isPublic = Boolean(a.is_public_domain && a.image_id);
            const typeStr = `${a.artwork_type_title || ''} ${a.classification_title || ''} ${a.medium_display || ''}`;
            let popBoost = 4;
            if (a.is_boosted) popBoost += 10;
            if (FINE_ART_TYPES_RE.test(typeStr)) popBoost += 7;
            if (isPublic) popBoost += 3;
            if (!a.artist_title) popBoost -= 4;

            return {
                id: `aic-${a.id}`,
                medium: 'art',
                entityKind: 'artwork',
                badgeLabel: 'ART',
                title: a.title,
                creator: a.artist_title || 'Art Institute Collection',
                year: a.date_end || null,
                subLabel: `${a.artwork_type_title || a.medium_display || 'Artwork'} · Art Institute of Chicago`,
                movement: a.style_title || '',
                tags: [...(a.term_titles || []).slice(0, 5), a.style_title, a.artwork_type_title].filter(Boolean).map(s => String(s).toLowerCase()),
                essence: a.style_title
                    ? `${a.style_title} ${(a.artwork_type_title || 'work').toLowerCase()} (${a.date_display || a.date_end || 'Archival'}) at the Art Institute of Chicago.`
                    : `Held in the Art Institute of Chicago (${a.date_display || 'Archival'}).`,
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
    // Prefer iconic highlights first so random pottery fragments don't crowd out masterpieces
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
            let popBoost = o.isHighlight ? 14 : 5;
            if (fineArtMatch) popBoost += 6;
            if (!o.artistDisplayName) popBoost -= 4;

            return {
                id: `met-${o.objectID}`,
                medium: 'art',
                entityKind: 'artwork',
                badgeLabel: 'ART',
                title: o.title,
                creator: o.artistDisplayName || o.culture || 'The Met Collection',
                year: Number(o.objectEndDate) || null,
                subLabel: `${o.objectName || o.medium || 'Artwork'} · The Met`,
                movement: o.period || o.department || '',
                tags: (o.tags || []).map(t => String(t.term || '').toLowerCase()).filter(Boolean).slice(0, 5),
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

/**
 * Validated Global Wikipedia Catalog Lookup:
 * Covers global masterpieces (Louvre, MoMA, Prado, Uffizi, Tate, Rijksmuseum),
 * contemporary visual artists (Basquiat, Kusama, Kahlo, Warhol, Banksy),
 * and international/arthouse cinema.
 */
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

        // Strictly validate medium relevance so random Wikipedia topics don't leak into dropdown
        if (mediumHint === 'art' && !WIKI_ART_DESC_RE.test(combined)) return null;
        if (mediumHint === 'film' && !WIKI_FILM_DESC_RE.test(combined)) return null;

        const yearMatch = (desc + ' ' + extract).match(/\b(1[4-9]\d{2}|20[0-2]\d)\b/);
        const inferredYear = yearMatch ? Number(yearMatch[1]) : null;
        const isArt = mediumHint === 'art';
        const isVisualArtist = isArt && /\b(painter|sculptor|artist|printmaker|photographer|illustrator|architect)\b/i.test(desc) && !/\b(painting|sculpture|mural|fresco|artwork)\b/i.test(desc);
        const isTv = !isArt && /\b(television|tv series|miniseries|sitcom|anime)\b/i.test(desc);

        // Extract creator from descriptions like "1937 oil painting by Pablo Picasso"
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
// 5. v1.3 RICH 8-AXIS AESTHETIC DNA ESTIMATOR & SEED CONTEXT ENRICHER
//    Prevents flat 50s forever across every genre, art movement, film & book.
// ---------------------------------------------------------------------------
const DNA_SIGNAL_RULES = [
    // Music Genres & Styles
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
    { terms: ['folk', 'acoustic', 'singer-songwriter', 'americana', 'celtic', 'ballad', 'chamber folk', 'troubadour'],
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
    { terms: ['sci-fi', 'science fiction', 'cyberpunk', 'space opera', 'futuristic', 'alien', 'time travel', 'robot', 'ai', 'speculative'],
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

export function estimateWorkDna(work) {
    if (work?.dna && !isFlatDefaultDna(work.dna)) {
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
        ...(work?.tags || [])
    ].join(' '));

    let matchedRules = 0;
    for (const rule of DNA_SIGNAL_RULES) {
        let hits = 0;
        for (const term of rule.terms) {
            const normTerm = normalizeText(term);
            if (!normTerm) continue;
            // Word-boundary match for short tokens so "rap" doesn't match "graphic" or "pop" match "popular"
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

    // Deterministic artistic fingerprint spread so even rare works have distinct character (never flat 50s)
    const seedStr = `${work?.medium || ''}|${normalizeText(work?.title || '')}|${normalizeText(work?.creator || '')}`;
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    const amp = matchedRules === 0 ? 18 : 8;
    DNA_KEYS.forEach((k, idx) => {
        const nibble = ((h >>> ((idx * 4) % 28)) & 15) / 15; // 0..1
        const offset = Math.round((nibble * 2 - 1) * amp);
        dna[k] = clampAxis(dna[k] + offset);
    });

    return normalizeDna(dna);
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
        const w = weights?.[k] ?? 1.0;
        const a = clampAxis(dnaA[k]);
        const b = clampAxis(dnaB[k]);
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
    return Math.max(46, Math.min(98, Math.round((0.70 * euclidSim + 0.30 * cosSim) * 100)));
}

/**
 * Enriches sparse user-typed or search-selected seeds with live keyless metadata
 * (Wikipedia summary + MusicBrainz genre tags for music) BEFORE scoring DNA or calling AI.
 */
export async function enrichSeedContext(seed) {
    if (!seed?.title) return seed;
    const out = { ...seed, tags: Array.isArray(seed.tags) ? [...seed.tags] : [] };
    const hasRichEssence = out.essence && out.essence.length > 90 && !/Explore the sonic world|Paired directly from|Resolved live/i.test(out.essence);
    const hasRichTags = out.tags.length >= 3 && !out.tags.every(t => t === 'artist' || t === normalizeText(out.title));

    if (hasRichEssence && hasRichTags) return out;

    const tasks = [];

    // 1. MusicBrainz genre tags for musical artists / songs
    if (out.medium === 'music') {
        const artistName = out.entityKind === 'artist' ? out.title : (out.creator && out.creator !== 'User-Entered Title' ? out.creator : out.title);
        tasks.push(
            safeFetchJson(
                `https://musicbrainz.org/ws/2/artist/?query=artist:${encodeURIComponent(artistName)}&limit=1&fmt=json`,
                3800,
                {},
                true
            ).then(data => {
                const a = data?.artists?.[0];
                if (!a) return null;
                const mbTags = (a.tags || [])
                    .sort((x, y) => Number(y.count || 0) - Number(x.count || 0))
                    .slice(0, 6)
                    .map(t => String(t.name || '').toLowerCase())
                    .filter(Boolean);
                return { kind: 'mb', mbid: a.id, tags: mbTags, disamb: a.disambiguation || '' };
            })
        );
    }

    // 2. Wikipedia summary for real-world genre, movement, tone & historical description
    const wikiQuery = out.medium === 'music' && out.entityKind === 'artist'
        ? `${out.title} musician`
        : (out.medium === 'film' ? `${out.title} film`
            : (out.medium === 'book' ? `${out.title} ${out.creator && out.creator !== 'User-Entered Title' ? out.creator : 'novel'}`
                : `${out.title} ${out.creator && out.creator !== 'User-Entered Title' ? out.creator : ''}`.trim()));

    tasks.push(
        safeFetchJson(
            `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(wikiQuery)}&srlimit=1&format=json`,
            3800
        ).then(async sr => {
            const hit = sr?.query?.search?.[0];
            if (!hit?.title) return null;
            const sum = await safeFetchJson(
                `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(hit.title.replace(/ /g, '_'))}`,
                3800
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
        if (r.kind === 'mb') {
            if (r.mbid && !out.mbid) out.mbid = r.mbid;
            for (const t of r.tags) {
                if (!out.tags.includes(t)) out.tags.push(t);
            }
            if (r.tags.length && (!out.subLabel || /Deezer|Artist Catalog|Live 3-Layer/i.test(out.subLabel))) {
                out.subLabel = `${r.tags.slice(0, 3).join(' · ')} Artist`;
            }
        }
        if (r.kind === 'wiki') {
            const cleanExtract = r.extract ? r.extract.split(/(?<=[.!?])\s+/).slice(0, 2).join(' ') : '';
            if (cleanExtract && (!hasRichEssence || !out.essence)) {
                out.essence = cleanExtract.slice(0, 260);
            }
            if (r.desc && !out.movement) {
                out.movement = r.desc;
            }
            if (!out.imageUrl && r.thumb && !out.plaqueOnly) {
                out.imageUrl = r.thumb;
            }
            if (!out.externalUrl && r.pageUrl) {
                out.externalUrl = r.pageUrl;
            }
            const descWords = r.desc.toLowerCase().split(/[\s,\/]+/).filter(w => w.length > 3).slice(0, 5);
            for (const w of descWords) {
                if (!out.tags.includes(w)) out.tags.push(w);
            }
        }
    }

    return out;
}

/**
 * Translates an 8-axis Aesthetic DNA profile into authentic, medium-specific catalog search
 * queries so Layer 3 NEVER searches art museums for a singer's name or repeats the same 2 works.
 */
export function buildDnaMediumQueries(targetDna, seed, lens = 'echo') {
    const d = normalizeDna(targetDna);
    const isBright = d.luminosity >= 56;
    const isDark = d.luminosity <= 44;
    const isFast = d.tempo >= 58;
    const isSlow = d.tempo <= 42;
    const isWarm = d.warmth >= 56;
    const isCool = d.warmth <= 44;
    const isDreamy = d.reality >= 58;
    const isGrounded = d.reality <= 42;
    const isTense = d.friction >= 58;
    const isCalm = d.friction <= 42;
    const isSynth = d.texture >= 58;
    const isOrganic = d.texture <= 42;
    const isEpic = d.scale >= 60;
    const isIntimate = d.scale <= 40;

    // 1. Visual Art Query (real art-historical movements & subjects)
    let artQuery = 'modern painting';
    if (isBright && isWarm && isOrganic) artQuery = isIntimate ? 'impressionist interior sunlight painting' : 'impressionist landscape garden sunlight painting';
    else if (isDark && isTense) artQuery = isDreamy ? 'gothic dark surrealism painting' : 'chiaroscuro dramatic night baroque painting';
    else if (isDark && isIntimate) artQuery = 'nocturne city night solitude painting';
    else if (isDreamy && isEpic) artQuery = 'romanticism sublime surreal landscape painting';
    else if (isDreamy) artQuery = 'surrealism dream symbolist painting';
    else if (isBright && isSynth) artQuery = 'pop art color field vibrant modern painting';
    else if (isFast && isTense) artQuery = 'expressionism abstract dynamic painting';
    else if (isGrounded && isWarm) artQuery = 'american realism pastoral portrait painting';
    else if (isSlow && isCalm) artQuery = 'minimalist serene seascape watercolor painting';
    else if (isEpic) artQuery = 'landscape mountain storm romanticism painting';

    // 2. Music Query (real genres & sonic moods)
    let musicQuery = 'indie soul';
    if (isBright && isWarm && isOrganic) musicQuery = isFast ? 'americana folk rock sunshine' : 'acoustic folk chamber warmth';
    else if (isBright && isFast && isSynth) musicQuery = 'synth pop french house dance';
    else if (isBright && isWarm && isFast) musicQuery = 'classic soul funk groove';
    else if (isDark && isSynth && isFast) musicQuery = 'cyberpunk synthwave industrial electronic';
    else if (isDark && isSynth && !isFast) musicQuery = 'trip hop dark ambient electronic';
    else if (isDark && isOrganic && isSlow) musicQuery = 'cool jazz midnight piano trumpet';
    else if (isDark && isTense && isFast) musicQuery = 'post punk alternative dark rock';
    else if (isDreamy && isSlow) musicQuery = 'dream pop shoegaze ambient';
    else if (isCalm && isSlow) musicQuery = 'solo piano minimalist ambient';
    else if (isWarm && isIntimate) musicQuery = 'neo soul acoustic ballad';

    // 3. Book Query (real literary themes & movements)
    let bookQuery = 'literary fiction';
    if (isBright && isWarm && isGrounded) bookQuery = isIntimate ? 'pastoral memoir essay nature' : 'historical family saga hope';
    else if (isDark && isTense && isSynth) bookQuery = 'cyberpunk dystopian sci-fi thriller';
    else if (isDark && isTense) bookQuery = isDreamy ? 'gothic horror supernatural novel' : 'noir detective crime mystery';
    else if (isDreamy && isWarm) bookQuery = 'magical realism fable fantasy novel';
    else if (isDreamy && isEpic) bookQuery = 'speculative science fiction epic novel';
    else if (isSlow && isIntimate) bookQuery = 'quiet literary fiction memory solitude';
    else if (isFast && isEpic) bookQuery = 'adventure historical thriller epic';
    else if (isBright && isCalm) bookQuery = 'whimsical cozy fiction travel';
    else if (isTense && isGrounded) bookQuery = 'social satire contemporary drama novel';

    // 4. Film Query (cinema movements & tones)
    let filmQuery = 'drama';
    if (isBright && isWarm && isCalm) filmQuery = 'comedy romance sunlit family';
    else if (isDark && isSynth) filmQuery = 'sci-fi noir neon cyberpunk';
    else if (isDark && isTense) filmQuery = isDreamy ? 'psychological horror surreal' : 'neo-noir crime thriller';
    else if (isDreamy && isWarm) filmQuery = 'animated fantasy magical adventure';
    else if (isDreamy && isEpic) filmQuery = 'science fiction space odyssey';
    else if (isSlow && isIntimate) filmQuery = 'indie romance portrait quiet drama';
    else if (isFast && isTense) filmQuery = 'action thriller heist chase';
    else if (isGrounded && isWarm) filmQuery = 'biographical music road trip drama';
    else if (isBright && isFast) filmQuery = 'musical comedy adventure caper';

    // Blend in 1 clean domain-specific tag from the seed for Echo lens (when it's not just the seed's name)
    if (lens === 'echo' && Array.isArray(seed?.tags) && seed.tags.length) {
        const cleanGenre = seed.tags.find(t =>
            t.length >= 4 &&
            !['artist', 'film', 'cinema', 'book', 'music', 'album', 'song'].includes(t) &&
            !normalizeText(seed.title || '').includes(normalizeText(t))
        );
        if (cleanGenre && seed.medium !== 'art') {
            // Only append genre tag to book/music/film where it sharpens taste without breaking museum searches
            if (seed.medium === 'music') bookQuery = `${cleanGenre} ${bookQuery}`.split(' ').slice(0, 4).join(' ');
        }
    }

    return { bookQuery, filmQuery, musicQuery, artQuery };
}

// ---------------------------------------------------------------------------
// 6. ANTI-HALLUCINATION VERIFIER & HYDRATOR (Step 3 of Waterfall — v1.3)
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
        // 1) Deezer track search by "Title Artist"
        const dzHits = await searchDeezerMusic(query, 4, false);
        const dzSongs = dzHits.filter(x => x.entityKind === 'song');
        match = dzSongs[0] || null;
        // 2) Try iTunes track search
        if (!match) {
            const itHits = await searchItunesMusic(query, 2);
            match = itHits[0] || null;
        }
        // 3) Try Deezer top track for the proposed creator so real songs with alt punctuation aren't dropped
        if (!match && candidate.creator) {
            const topT = await getDeezerArtistTopTrack(candidate.creator);
            if (topT) {
                match = {
                    ...topT,
                    title: candidate.title,
                    creator: topT.creator || candidate.creator
                };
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

    // Estimate real DNA if AI omitted or returned flat 50s for this candidate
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
