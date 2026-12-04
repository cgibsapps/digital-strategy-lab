import { classifyArtistBacking, calculateNichenessScore, evaluateScoutSignal } from '../utils/scoring.js';
import { buildTrackLinks, normalizeTitle } from '../utils/helpers.js';

const responseCache = new Map();
const popularityCache = new Map();
let mbQueueTail = Promise.resolve();
let lastMbRequestTime = 0;
const MB_MIN_INTERVAL_MS = 1100;

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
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
 * 4. Enriches ONLY the top 5 qualifying winners (tracks, previews, paced label audit).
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

    // Step 2: Query ListenBrainz similar artists across ALL 1–10 seeds (deeper slice for niche discovery)
    onProgress(`Mapping ListenBrainz similarity graph across ${seeds.length} seed${seeds.length > 1 ? 's' : ''}...`);
    const seedMbids = new Set(seeds.map(s => s.mbid).filter(Boolean));
    const seedNames = new Set(seeds.map(s => s.name.toLowerCase()));
    const candidateMap = new Map();

    await Promise.all(seeds.map(async (seed) => {
        if (!seed.mbid) return;
        const similar = await fetchJsonCached(`/api/music?action=similar&mbid=${encodeURIComponent(seed.mbid)}`).catch(() => []);
        if (!Array.isArray(similar)) return;

        similar.slice(0, 50).forEach(cand => {
            const mbid = cand.artist_mbid;
            const name = cand.name || cand.artist_name;
            if (!mbid || !name) return;
            if (seedMbids.has(mbid) || seedNames.has(name.toLowerCase())) return;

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

    // Prefer artists with verified ListenBrainz stats when scores tie, while keeping overlap rank primary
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

    // Step 4: Fetch Top 5 tracks + iTunes previews in parallel for ONLY the 5 qualifying winners
    onProgress(`Found ${qualifying.length} qualifying matches — loading top tracks & previews for top ${topWinners.length}...`);
    const [trackResults, itunesResults] = await Promise.all([
        Promise.all(topWinners.map(c =>
            fetchJsonCached(`/api/music?action=toptracks&mbid=${encodeURIComponent(c.mbid)}`).catch(() => [])
        )),
        Promise.all(topWinners.map(c =>
            fetchJsonCached(`/api/music?action=itunes&q=${encodeURIComponent(c.name)}`).catch(() => ({ results: [] }))
        ))
    ]);

    // Step 5: Pace MusicBrainz release/label audits strictly at 1 req/sec for the 5 winners
    const enriched = [];
    for (let i = 0; i < topWinners.length; i += 1) {
        const cand = topWinners[i];
        onProgress(`Auditing recent official releases & label imprints (${i + 1}/${topWinners.length}): ${cand.name}...`);

        const labelsData = await fetchMusicBrainzPaced(`/api/music?action=labels&mbid=${encodeURIComponent(cand.mbid)}`).catch(() => ({ releases: [] }));
        const recentReleases = labelsData.releases || [];

        const itunesItems = (itunesResults[i]?.results || []).filter(item =>
            item.artistName && item.artistName.toLowerCase().includes(cand.name.toLowerCase())
        );
        const itunesCopyrights = [...new Set(itunesItems.map(item => item.copyright).filter(Boolean))];

        const backing = classifyArtistBacking(recentReleases, itunesCopyrights);
        const scout = evaluateScoutSignal({
            backing,
            nicheness: cand.nicheness,
            listenerCount: cand.listenerCount,
            totalListens: cand.totalListens,
            overlapCount: cand.overlapCount
        });

        const topTracks = buildTopFiveTracks(cand.name, trackResults[i], itunesItems);
        const artwork = itunesItems[0]?.artworkUrl100
            ? itunesItems[0].artworkUrl100.replace('100x100bb', '300x300bb')
            : '';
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

function buildTopFiveTracks(artistName, lbRecordings, itunesItems) {
    const tracks = [];
    const seen = new Set();

    if (Array.isArray(lbRecordings)) {
        for (const rec of lbRecordings) {
            const title = rec.recording_name || rec.title;
            const norm = normalizeTitle(title);
            if (!title || !norm || seen.has(norm)) continue;
            seen.add(norm);

            const itunesMatch = itunesItems.find(it =>
                normalizeTitle(it.trackName).includes(norm) || norm.includes(normalizeTitle(it.trackName))
            );
            tracks.push(buildTrackLinks(artistName, title, itunesMatch));
            if (tracks.length === 5) return tracks;
        }
    }

    for (const it of itunesItems) {
        const norm = normalizeTitle(it.trackName);
        if (!it.trackName || !norm || seen.has(norm)) continue;
        seen.add(norm);
        tracks.push(buildTrackLinks(artistName, it.trackName, it));
        if (tracks.length === 5) break;
    }

    return tracks;
}