const FALLBACK_STATION = "Swangin' On Westheimer Radio";
const TOKEN_ENDPOINT = 'https://accounts.spotify.com/api/token';
const NOW_PLAYING_ENDPOINT = 'https://api.spotify.com/v1/me/player/currently-playing?additional_types=track,episode';

function jsonResponse(payload, status = 200, extraHeaders = {}) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*',
            'Cache-Control': 'public, max-age=25, s-maxage=30, stale-while-revalidate=30',
            ...extraHeaders
        }
    });
}

async function getSpotifyAccessToken(clientId, clientSecret, refreshToken) {
    const basicAuth = btoa(`${clientId}:${clientSecret}`);
    const body = new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: refreshToken
    });

    const res = await fetch(TOKEN_ENDPOINT, {
        method: 'POST',
        headers: {
            Authorization: `Basic ${basicAuth}`,
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: body.toString()
    });

    if (!res.ok) {
        return null;
    }

    const data = await res.json();
    return data?.access_token || null;
}

export async function onRequest(context) {
    const { request, env } = context;

    if (request.method === 'OPTIONS') {
        return new Response(null, {
            status: 204,
            headers: {
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, OPTIONS'
            }
        });
    }

    const clientId = env.SPOTIFY_CLIENT_ID;
    const clientSecret = env.SPOTIFY_CLIENT_SECRET;
    const refreshToken = env.SPOTIFY_REFRESH_TOKEN;

    if (!clientId || !clientSecret || !refreshToken) {
        return jsonResponse({
            isPlaying: false,
            configured: false,
            fallback: FALLBACK_STATION
        });
    }

    // Edge cache check (30s) so traffic bursts never trip Spotify rate limits
    const url = new URL(request.url);
    const bypassCache = url.searchParams.get('refresh') === '1';
    const cacheKey = new Request(url.origin + '/api/now-playing', { method: 'GET' });
    const cache = typeof caches !== 'undefined' ? caches.default : null;

    if (cache && !bypassCache) {
        try {
            const cached = await cache.match(cacheKey);
            if (cached) return cached;
        } catch {
            // Proceed to live fetch if cache lookup unavailable in local dev
        }
    }

    try {
        const accessToken = await getSpotifyAccessToken(clientId, clientSecret, refreshToken);
        if (!accessToken) {
            return jsonResponse({
                isPlaying: false,
                configured: true,
                fallback: FALLBACK_STATION
            });
        }

        const spRes = await fetch(NOW_PLAYING_ENDPOINT, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: 'application/json'
            }
        });

        // 204 = No active playback; anything other than 200 falls back cleanly
        if (spRes.status === 204 || !spRes.ok) {
            const fallbackRes = jsonResponse({
                isPlaying: false,
                configured: true,
                fallback: FALLBACK_STATION
            });
            if (cache) {
                try { context.waitUntil(cache.put(cacheKey, fallbackRes.clone())); } catch {}
            }
            return fallbackRes;
        }

        const data = await spRes.json();
        const isPlaying = Boolean(data?.is_playing);
        const item = data?.item;
        const playingType = data?.currently_playing_type;

        // Ignore paused playback or ads
        if (!isPlaying || !item || playingType === 'ad') {
            const idleRes = jsonResponse({
                isPlaying: false,
                configured: true,
                fallback: FALLBACK_STATION
            });
            if (cache) {
                try { context.waitUntil(cache.put(cacheKey, idleRes.clone())); } catch {}
            }
            return idleRes;
        }

        let title = item.name || '';
        let artist = '';
        if (item.type === 'episode') {
            artist = item.show?.name || 'Podcast';
        } else if (Array.isArray(item.artists)) {
            artist = item.artists.map(a => a.name).filter(Boolean).join(', ');
        }

        const spotifyUrl = item.external_urls?.spotify || '';

        if (!title) {
            return jsonResponse({
                isPlaying: false,
                configured: true,
                fallback: FALLBACK_STATION
            });
        }

        const liveRes = jsonResponse({
            isPlaying: true,
            configured: true,
            title,
            artist,
            url: spotifyUrl,
            type: item.type || 'track'
        });

        if (cache) {
            try { context.waitUntil(cache.put(cacheKey, liveRes.clone())); } catch {}
        }

        return liveRes;
    } catch {
        return jsonResponse({
            isPlaying: false,
            configured: true,
            fallback: FALLBACK_STATION
        });
    }
}
