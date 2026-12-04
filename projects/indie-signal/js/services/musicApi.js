import { classifyArtistBacking, calculateNichenessScore, evaluateScoutSignal } from '../utils/scoring.js';
import { buildTrackLinks, normalizeTitle } from '../utils/helpers.js';

const responseCache = new Map();
const popularityCache = new Map();
const itunesCache = new Map();
let mbQueueTail = Promise.resolve();
let lastMbRequestTime = 0;
const MB_MIN_INTERVAL_MS = 1100;

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function normalizeArtistKey(str = '') {
    return String(str)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Matches exact artist names and collaborations (e.g., "FLO & Missy Elliott")
 * without letting short names like "FLO" accidentally match "Flo Rida".
 */
function matchesArtistName(returnedName, targetName) {
    const normTarget = normalizeArtistKey(targetName);
    const normReturned = normalizeArtistKey(returnedName);
    if (!normTarget || !normReturned) return false;
    if (normReturned === normTarget) return true;

    const collaborators = String(returnedName)
        .split(/\s*(?:&|,|\bfeat\.?\b|\bft\.?\b|\bx\b|\/|\+)\s*/i)
        .map(part => normalizeArtistKey(part))
        .filter(Boolean);

    return collaborators.includes(normTarget);
}

async function fetchJsonCached(url) {
    if (responseCache.has(url)) return responseCache.get(url);
    const res = await fetch(url);
    const data = await res.json();
    if (res.ok) responseCache.set(url, data);
    return data;
}

/**
 * Enforces MusicBrainz's strict 1 request/second rate limit with 1 retry on 503.
 */
function fetchMusicBrainzPaced(url) {
    if (responseCache.has(url)) {
        return Promise.resolve(responseCache.get(url));
    }

    const task = mbQueueTail.then(async () => {
        const waitMs = Math.max(0, MB_MIN_INTERVAL_MS - (Date.now() - lastMbRequestTime));
        if (waitMs > 0) await sleep(waitMs);
        lastMbRequestTime = Date.now();

        let res = await fetch(url);
        if (res.status === 503 || res.status === 429) {
            await sleep(1500);
            lastMbRequestTime = Date.now();
            res = await fetch(url);
        }

        const data = await res.json();
        if (res.ok) responseCache.set(url, data);
        return data;
    });

    mbQueueTail = task.catch(() => {});
    return task;
}

/**
 * Fetches iTunes metadata directly from the visitor's browser via JSONP
 * (avoids Cloudflare Workers shared-IP 403/429 blocks), falling back to /api/music.
 */
function fetchItunesJsonp(artistName, timeoutMs = 4500) {
    return new Promise((resolve) => {
        const cbName = `__itunesCb_${Date.now()}_${Math.floor(Math.random() * 100000)}`;
        const script = document.createElement('script');
        let settled = false;

        const cleanup = () => {
            if (script.parentNode) script.parentNode.removeChild(script);
            delete window[cbName];
        };

        const timer = setTimeout(() => {
            if (settled) return;
            settled = true;
            cleanup();
            resolve(null);
        }, timeoutMs);

        window[cbName] = (data) => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            cleanup();
            resolve(data);
        };

        script.onerror = () => {
            if (settled) return;
            settled = true;
            clearTimeout(timer);
            cleanup();
            resolve(null);
        };

        script.src = `https://itunes.apple.com/search?term=${encodeURIComponent(artistName)}&media=music&entity=song&country=us&limit=15&callback=${cbName}`;
        script.async = true;
        document.head.appendChild(script);
    });
}

async function fetchItunesArtistSongs(artistName) {
    const key = normalizeArtistKey(artistName);
    if (itunesCache.has(key)) return itunesCache.get(key);

    let data = await fetchItunesJsonp(artistName);
    if (!data || !Array.isArray(data.results)) {
        data = await fetchJsonCached(`/api/music?action=itunes&q=${encodeURIComponent(artistName)}`).catch(() => ({ results: [] }));
    }

    const items = (data?.results || []).filter(item =>
        item.artistName && matchesArtistName(item.artistName, artistName)
    );

    itunesCache.set(key, items);
    return items;
}

/**
 * Fetches ListenBrainz popularity for up to 100+ artist MBIDs in a single POST,
 * caching each artist individually so threshold re-searches are near-instant.
 */
async function fetchPopularityBatch(mbids) {
    const missing = mbids.filter(id => !popularityCache.has(id));

    if (missing.length > 0) {
        const res = await fetch('/api/music?action=popularity', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ artist_mbids: missing })
        });
        const popArray = res.ok ? await res.json() : [];

        const returnedIds = new Set();
        if (Array.isArray(popArray)) {
            popArray.forEach(item => {
                if (!item?.artist_mbid) return;
                returnedIds.add(item.artist_mbid);
                popularityCache.set(item.artist_mbid, {
                    total_user_count: Number(item.total_user_count || 0),
                    total_listen_count: Number(item.total_listen_count || 0)
                });
            });
        }

        missing.forEach(id => {
            if (!returnedIds.has(id)) {
                popularityCache.set(id, { total_user_count: 0, total_listen_count: 0 });
            }
        });
    }

    const resultMap = new Map();
    mbids.forEach(id => {
        resultMap.set(id, popularityCache.get(id) || { total_user_count: 0, total_listen_count: 0 });
    });
    return resultMap;
}

export async function searchMusicBrainz(query, mode = 'artist') {
    const url = `/api/music?action=search&type=${encodeURIComponent(mode)}&q=${encodeURIComponent(query)}`;
    const data = await fetchMusicBrainzPaced(url);

    if (mode === 'song') {
        return (data.recordings || []).slice(0, 7).map(rec => {
            const credit = rec['artist-credit']?.[0];
            const artistName = credit?.name || credit?.artist?.name || 'Unknown Artist';
            const artistMbid = credit?.artist?.id || '';
            const year = rec['first-release-date'] ? rec['first-release-date'].slice(0, 4) : '';
            return {
                display: `${rec.title} — ${artistName}${year ? ` (${year})` : ''}`,
                sub: 'Song → Artist Seed',
                name: artistName,
                mbid: artistMbid,
                chipLabel: `${rec.title} (${artistName})`,
                kind: 'song'
            };
        }).filter(item => item.mbid);
    }

    return (data.artists || []).slice(0, 7).map(art => ({
        display: art.name,
        sub: art.disambiguation || art.country || 'Artist',
        name: art.name,
        mbid: art.id,
        chipLabel: art.name,
        kind: 'artist'
    }));
}

/**
 * Nicheness-aware discovery pipeline:
 * 1. Resolves missing MBIDs for all 1–10 seeds.
 * 2. Builds a wide overlap-ranked pool (up to 100 related artists) from ListenBrainz.
 * 3. Scores all ~100 candidates in ONE batched POST popularity call & filters by minNicheness.
 * 4. Enriches ONLY the top 5 qualifying winners (Deezer portraits/tracks, browser iTunes JSONP, ListenBrainz top tracks, paced MusicBrainz label audit).
 */
export async function discoverRecommendedArtists(seeds, { minNicheness = 0, onProgress = () => {} } = {}) {
    // Step 1: Ensure every seed has a canonical MBID
    for (const seed of seeds) {
        if (!seed.mbid) {
            onProgress(`Resolving MusicBrainz ID for ${seed.name}...`);
            const matches = await searchMusicBrainz(seed.name, 'artist');
            if (matches[0]?.mbid) seed.mbid = matches[0].mbid;
        }
    }

    // Step 2: Query ListenBrainz similar artists across ALL 1–10 seeds
    onProgress(`Mapping ListenBrainz similarity graph across ${seeds.length} seed${seeds.length > 1 ? 's' : ''}...`);
    const seedMbids = new Set(seeds.map(s => s.mbid).filter(Boolean));
    const seedNames = new Set(seeds.map(s => normalizeArtistKey(s.name)));
    const candidateMap = new Map();

    await Promise.all(seeds.map(async (seed) => {
        if (!seed.mbid) return;
        const similar = await fetchJsonCached(`/api/music?action=similar&mbid=${encodeURIComponent(seed.mbid)}`).catch(() => []);
        if (!Array.isArray(similar)) return;

        similar.slice(0, 50).forEach(cand => {
            const mbid = cand.artist_mbid;
            const name = cand.name || cand.artist_name;
            if (!mbid || !name) return;
            if (seedMbids.has(mbid) || seedNames.has(normalizeArtistKey(name))) return;

            if (!candidateMap.has(mbid)) {
                candidateMap.set(mbid, {
                    mbid,
                    name,
                    overlapCount: 0,
                    matchedSeeds: [],
                    similarityScore: 0
                });
            }
            const entry = candidateMap.get(mbid);
            entry.overlapCount += 1;
            entry.matchedSeeds.push(seed.name);
            entry.similarityScore += Number(cand.score || 1);
        });
    }));

    const candidatePool = Array.from(candidateMap.values())
        .sort((a, b) => (b.overlapCount - a.overlapCount) || (b.similarityScore - a.similarityScore))
        .slice(0, 100);

    if (candidatePool.length === 0) {
        return {
            artists: [],
            meta: { poolScanned: 0, qualifyingCount: 0, minNicheness }
        };
    }

    // Step 3: Batch-score all candidates in ONE POST call, then filter by minNicheness
    onProgress(`Scoring Nicheness across ${candidatePool.length} related artists (filtering for ${minNicheness}+)...`);
    const popularityByMbid = await fetchPopularityBatch(candidatePool.map(c => c.mbid));

    const scoredPool = candidatePool.map(cand => {
        const popStats = popularityByMbid.get(cand.mbid) || { total_user_count: 0, total_listen_count: 0 };
        const nicheness = calculateNichenessScore(popStats.total_user_count, popStats.total_listen_count);
        return {
            ...cand,
            listenerCount: popStats.total_user_count,
            totalListens: popStats.total_listen_count,
            nicheness
        };
    });

    const qualifying = scoredPool.filter(c => c.nicheness.score >= minNicheness);

    const topWinners = qualifying
        .sort((a, b) =>
            (b.overlapCount - a.overlapCount) ||
            (Number(b.nicheness.hasLiveStats) - Number(a.nicheness.hasLiveStats)) ||
            (b.similarityScore - a.similarityScore)
        )
        .slice(0, 5);

    if (topWinners.length === 0) {
        return {
            artists: [],
            meta: { poolScanned: candidatePool.length, qualifyingCount: 0, minNicheness }
        };
    }

    // Step 4: Fetch Deezer artist portraits/top tracks + ListenBrainz top tracks + Browser iTunes JSONP
    onProgress(`Found ${qualifying.length} qualifying matches — loading artist portraits, top 5 tracks & previews...`);
    const [deezerResults, lbTrackResults, itunesResults] = await Promise.all([
        Promise.all(topWinners.map(c =>
            fetchJsonCached(`/api/music?action=deezer&q=${encodeURIComponent(c.name)}`).catch(() => ({ artist: null, tracks: [] }))
        )),
        Promise.all(topWinners.map(c =>
            fetchJsonCached(`/api/music?action=toptracks&mbid=${encodeURIComponent(c.mbid)}`).catch(() => [])
        )),
        Promise.all(topWinners.map(c => fetchItunesArtistSongs(c.name)))
    ]);

    // Step 5: Pace MusicBrainz release/label audits strictly at 1 req/sec for the 5 winners
    const enriched = [];
    for (let i = 0; i < topWinners.length; i += 1) {
        const cand = topWinners[i];
        onProgress(`Auditing recent official releases & label imprints (${i + 1}/${topWinners.length}): ${cand.name}...`);

        const labelsData = await fetchMusicBrainzPaced(`/api/music?action=labels&mbid=${encodeURIComponent(cand.mbid)}`).catch(() => ({ releases: [] }));
        const recentReleases = labelsData.releases || [];

        const deezer = deezerResults[i] || { artist: null, tracks: [] };
        const itunesItems = itunesResults[i] || [];
        const itunesCopyrights = [...new Set(itunesItems.map(item => item.copyright).filter(Boolean))];

        const backing = classifyArtistBacking(recentReleases, itunesCopyrights);
        const scout = evaluateScoutSignal({
            backing,
            nicheness: cand.nicheness,
            listenerCount: cand.listenerCount,
            totalListens: cand.totalListens,
            overlapCount: cand.overlapCount
        });

        const topTracks = buildTopFiveTracks(cand.name, lbTrackResults[i], deezer.tracks || [], itunesItems);

        // Portrait priority: Deezer artist photo -> iTunes album artwork -> Deezer track cover
        const itunesArt = itunesItems[0]?.artworkUrl100
            ? itunesItems[0].artworkUrl100.replace('100x100bb', '300x300bb')
            : '';
        const artwork = deezer.artist?.picture || itunesArt || deezer.tracks?.[0]?.cover || '';
        const genre = itunesItems[0]?.primaryGenreName || 'Independent / Alternative';

        enriched.push({
            mbid: cand.mbid,
            name: cand.name,
            overlapCount: cand.overlapCount,
            matchedSeeds: cand.matchedSeeds,
            artwork,
            genre,
            ...backing,
            nichenessScore: cand.nicheness.score,
            nichenessTier: cand.nicheness.tier,
            listenerCount: cand.listenerCount,
            totalListens: cand.totalListens,
            scout,
            topTracks
        });
    }

    return {
        artists: enriched,
        meta: {
            poolScanned: candidatePool.length,
            qualifyingCount: qualifying.length,
            minNicheness
        }
    };
}

function buildTopFiveTracks(artistName, lbRecordings, deezerTracks, itunesItems) {
    const tracks = [];
    const seen = new Set();

    const findMatchingItunes = (norm) => itunesItems.find(it => {
        const itNorm = normalizeTitle(it.trackName);
        return itNorm && (itNorm.includes(norm) || norm.includes(itNorm));
    });

    const findMatchingDeezer = (norm) => deezerTracks.find(dz => {
        const dzNorm = normalizeTitle(dz.title);
        return dzNorm && (dzNorm.includes(norm) || norm.includes(dzNorm));
    });

    // 1. Primary: ListenBrainz Top Recordings (enriched with Deezer/iTunes previews + Apple links)
    if (Array.isArray(lbRecordings)) {
        for (const rec of lbRecordings) {
            const title = rec.recording_name || rec.title;
            const norm = normalizeTitle(title);
            if (!title || !norm || seen.has(norm)) continue;
            seen.add(norm);

            const itMatch = findMatchingItunes(norm);
            const dzMatch = findMatchingDeezer(norm);
            tracks.push(buildTrackLinks(artistName, title, {
                previewUrl: dzMatch?.previewUrl || itMatch?.previewUrl || '',
                trackViewUrl: itMatch?.trackViewUrl || ''
            }));
            if (tracks.length === 5) return tracks;
        }
    }

    // 2. Secondary: Deezer Artist Top Tracks (reliable portraits + 30s MP3 previews)
    for (const dz of deezerTracks) {
        const norm = normalizeTitle(dz.title);
        if (!dz.title || !norm || seen.has(norm)) continue;
        seen.add(norm);

        const itMatch = findMatchingItunes(norm);
        tracks.push(buildTrackLinks(artistName, dz.title, {
            previewUrl: dz.previewUrl || itMatch?.previewUrl || '',
            trackViewUrl: itMatch?.trackViewUrl || ''
        }));
        if (tracks.length === 5) return tracks;
    }

    // 3. Tertiary: Browser-direct iTunes songs
    for (const it of itunesItems) {
        const norm = normalizeTitle(it.trackName);
        if (!it.trackName || !norm || seen.has(norm)) continue;
        seen.add(norm);
        tracks.push(buildTrackLinks(artistName, it.trackName, it));
        if (tracks.length === 5) break;
    }

    return tracks;
}