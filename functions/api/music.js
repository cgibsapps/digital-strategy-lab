const USER_AGENT = 'IndieSignalScout/1.2 (https://cgibsonlab.com)';
const SIMILAR_ALGORITHM = 'session_based_days_7500_session_300_contribution_5_threshold_10_limit_100_filter_True_skip_30';

export async function onRequest(context) {
    const url = new URL(context.request.url);
    const action = url.searchParams.get('action') || 'search';
    const query = (url.searchParams.get('q') || '').trim();
    const type = url.searchParams.get('type') || 'artist';
    const mbid = (url.searchParams.get('mbid') || '').trim();
    const mbidsParam = (url.searchParams.get('mbids') || '').trim();

    const corsHeaders = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': 'public, max-age=3600'
    };

    try {
        // 1. Search Artists or Songs (Recordings) via MusicBrainz
        if (action === 'search') {
            if (!query) return jsonResponse({ results: [] }, 200, corsHeaders);

            const endpoint = type === 'song'
                ? `https://musicbrainz.org/ws/2/recording/?query=${encodeURIComponent(query)}&limit=8&fmt=json`
                : `https://musicbrainz.org/ws/2/artist/?query=${encodeURIComponent(query)}&limit=8&fmt=json`;

            const res = await fetchWithRetry(endpoint, {
                headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' }
            });
            if (!res.ok) return jsonResponse({ error: `MusicBrainz ${res.status}`, status: res.status }, res.status, corsHeaders);
            return jsonResponse(await res.json(), 200, corsHeaders);
        }

        // 2. Similar Artists via ListenBrainz Labs
        if (action === 'similar') {
            if (!mbid) return jsonResponse({ error: 'Missing mbid' }, 400, corsHeaders);
            const lbUrl = `https://labs.api.listenbrainz.org/similar-artists/json?artist_mbids=${encodeURIComponent(mbid)}&algorithm=${SIMILAR_ALGORITHM}`;
            const res = await fetchWithRetry(lbUrl, {
                headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' }
            });
            if (!res.ok) return jsonResponse([], 200, corsHeaders);
            return jsonResponse(await res.json(), 200, corsHeaders);
        }

        // 3. Batched Artist Popularity via ListenBrainz (Supports POST up to 1000 MBIDs)
        if (action === 'popularity') {
            let mbidList = [];

            if (context.request.method === 'POST') {
                const body = await context.request.json().catch(() => ({}));
                if (Array.isArray(body.artist_mbids)) {
                    mbidList = body.artist_mbids.map(id => String(id).trim()).filter(Boolean);
                }
            } else {
                mbidList = (mbidsParam || mbid)
                    .split(',')
                    .map(id => id.trim())
                    .filter(Boolean);
            }

            mbidList = [...new Set(mbidList)].slice(0, 1000);
            if (mbidList.length === 0) return jsonResponse([], 200, corsHeaders);

            const res = await fetchWithRetry('https://api.listenbrainz.org/1/popularity/artist', {
                method: 'POST',
                headers: {
                    'User-Agent': USER_AGENT,
                    'Content-Type': 'application/json',
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ artist_mbids: mbidList })
            });

            if (!res.ok) return jsonResponse([], 200, corsHeaders);
            return jsonResponse(await res.json(), 200, corsHeaders);
        }

        // 4. Top Recordings for an Artist via ListenBrainz
        if (action === 'toptracks') {
            if (!mbid) return jsonResponse([], 200, corsHeaders);
            const res = await fetchWithRetry(
                `https://api.listenbrainz.org/1/popularity/top-recordings-for-artist/${encodeURIComponent(mbid)}`,
                { headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' } }
            );
            if (!res.ok) return jsonResponse([], 200, corsHeaders);
            return jsonResponse(await res.json(), 200, corsHeaders);
        }

        // 5. Recent Official Releases & Label Metadata via MusicBrainz (Sorted Newest-First)
        if (action === 'labels') {
            if (!mbid) return jsonResponse({ error: 'Missing mbid' }, 400, corsHeaders);
            const mbUrl = `https://musicbrainz.org/ws/2/release?artist=${encodeURIComponent(mbid)}&inc=labels&status=official&limit=25&fmt=json`;
            const res = await fetchWithRetry(mbUrl, {
                headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' }
            });
            if (!res.ok) return jsonResponse({ error: `MusicBrainz ${res.status}`, status: res.status }, res.status, corsHeaders);

            const raw = await res.json();
            const recentReleases = sortAndDedupeRecentReleases(raw.releases || []).slice(0, 5);
            return jsonResponse({ releases: recentReleases }, 200, corsHeaders);
        }

        // 6. Artist Portrait, Top 5 Tracks & 30s MP3 Previews via Deezer Public API (Keyless)
        if (action === 'deezer') {
            if (!query) return jsonResponse({ artist: null, tracks: [] }, 200, corsHeaders);

            const searchUrl = `https://api.deezer.com/search/artist?q=${encodeURIComponent(query)}&limit=8`;
            const searchRes = await fetchWithRetry(searchUrl, {
                headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' }
            });
            if (!searchRes.ok) {
                return jsonResponse({ artist: null, tracks: [], _upstreamStatus: searchRes.status }, 200, corsHeaders);
            }

            const searchData = await searchRes.json();
            const candidates = Array.isArray(searchData.data) ? searchData.data : [];
            const matchedArtist = pickBestDeezerArtist(candidates, query);

            if (!matchedArtist) {
                return jsonResponse({ artist: null, tracks: [] }, 200, corsHeaders);
            }

            const topUrl = `https://api.deezer.com/artist/${matchedArtist.id}/top?limit=8`;
            const topRes = await fetchWithRetry(topUrl, {
                headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' }
            });
            const topData = topRes.ok ? await topRes.json() : { data: [] };

            const tracks = (Array.isArray(topData.data) ? topData.data : []).map(t => ({
                title: t.title || t.title_short || '',
                previewUrl: t.preview || '',
                cover: t.album?.cover_medium || t.album?.cover_big || ''
            })).filter(t => t.title);

            return jsonResponse({
                artist: {
                    id: matchedArtist.id,
                    name: matchedArtist.name,
                    picture: matchedArtist.picture_medium || matchedArtist.picture_big || '',
                    fans: Number(matchedArtist.nb_fan || 0)
                },
                tracks
            }, 200, corsHeaders);
        }

        // 7. Server-side iTunes Fallback (Browser JSONP is primary to avoid shared-IP blocks)
        if (action === 'itunes') {
            if (!query) return jsonResponse({ results: [] }, 200, corsHeaders);
            const itunesUrl = `https://itunes.apple.com/search?term=${encodeURIComponent(query)}&media=music&entity=song&country=us&limit=15`;
            const res = await fetch(itunesUrl, {
                headers: { 'User-Agent': USER_AGENT, 'Accept': 'application/json' }
            });
            if (!res.ok) {
                return jsonResponse({ results: [], _upstreamStatus: res.status }, 200, corsHeaders);
            }
            return jsonResponse(await res.json(), 200, corsHeaders);
        }

        return jsonResponse({ error: 'Invalid action' }, 400, corsHeaders);
    } catch (err) {
        return jsonResponse({ error: err.message }, 500, corsHeaders);
    }
}

async function fetchWithRetry(targetUrl, options = {}) {
    let res = await fetch(targetUrl, options);
    if (res.status === 429 || res.status === 503) {
        await new Promise(resolve => setTimeout(resolve, 600));
        res = await fetch(targetUrl, options);
    }
    return res;
}

function normalizeName(str = '') {
    return String(str)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

function pickBestDeezerArtist(candidates, query) {
    if (!candidates.length) return null;
    const normQuery = normalizeName(query);

    // Prefer exact normalized name matches ranked by fan count (prevents "FLO" matching "Flo Rida")
    const exactMatches = candidates.filter(c => normalizeName(c.name) === normQuery);
    if (exactMatches.length > 0) {
        return exactMatches.sort((a, b) => Number(b.nb_fan || 0) - Number(a.nb_fan || 0))[0];
    }

    // Fallback: close match only if the query is reasonably specific
    if (normQuery.length >= 4) {
        const partial = candidates.find(c => normalizeName(c.name).includes(normQuery));
        if (partial) return partial;
    }

    return null;
}

function sortAndDedupeRecentReleases(releases) {
    const sorted = [...releases].sort((a, b) => normalizeDateKey(b.date) - normalizeDateKey(a.date));
    const seenTitles = new Set();
    const picked = [];

    for (const rel of sorted) {
        const title = (rel.title || '').trim();
        if (!title) continue;
        const key = title.toLowerCase();
        if (seenTitles.has(key)) continue;
        seenTitles.add(key);

        const labels = (rel['label-info'] || [])
            .map(li => li.label?.name)
            .filter(Boolean);

        picked.push({
            title,
            date: rel.date || 'Date unlisted',
            labels: [...new Set(labels)]
        });
    }
    return picked;
}

function normalizeDateKey(dateStr = '') {
    if (!dateStr) return 0;
    const parts = String(dateStr).split('-');
    const year = Number(parts[0]) || 0;
    const month = Number(parts[1]) || 1;
    const day = Number(parts[2]) || 1;
    return year * 10000 + month * 100 + day;
}

function jsonResponse(payload, status, headers) {
    return new Response(JSON.stringify(payload), { status, headers });
}