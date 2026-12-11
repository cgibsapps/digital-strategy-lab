const previewCache = new Map();

function fetchItunesJsonp(term) {
    return new Promise((resolve) => {
        const cbName = `itunesCb_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
        const script = document.createElement('script');
        const timeout = setTimeout(() => {
            cleanup();
            resolve(null);
        }, 4500);

        function cleanup() {
            clearTimeout(timeout);
            try { delete window[cbName]; } catch { window[cbName] = undefined; }
            if (script.parentNode) script.parentNode.removeChild(script);
        }

        window[cbName] = (data) => {
            cleanup();
            const first = (data?.results || []).find(r => r.previewUrl);
            if (!first) {
                resolve(null);
                return;
            }
            resolve({
                trackTitle: first.trackName || '',
                previewUrl: first.previewUrl || '',
                artwork: (first.artworkUrl100 || '').replace('100x100bb', '400x400bb'),
                appleUrl: first.trackViewUrl || '',
                source: 'iTunes Preview'
            });
        };

        script.onerror = () => {
            cleanup();
            resolve(null);
        };

        script.src = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&media=music&entity=song&limit=5&callback=${cbName}`;
        document.body.appendChild(script);
    });
}

export async function lookupLivePreview(pick) {
    if (previewCache.has(pick.id)) {
        return previewCache.get(pick.id);
    }

    // 1. Try existing Cloudflare Pages Function (/api/music?action=deezer)
    try {
        const res = await fetch(`/api/music?action=deezer&q=${encodeURIComponent(pick.artist)}`);
        if (res.ok) {
            const data = await res.json();
            const tracks = Array.isArray(data?.tracks) ? data.tracks : [];
            const keyLower = pick.keyTrack.toLowerCase();
            const matched = tracks.find(t => t.previewUrl && t.title.toLowerCase().includes(keyLower))
                || tracks.find(t => t.previewUrl);
            if (matched) {
                const payload = {
                    trackTitle: matched.title || pick.keyTrack,
                    previewUrl: matched.previewUrl,
                    artwork: matched.cover || data?.artist?.picture || '',
                    appleUrl: '',
                    source: 'Live /api/music (Deezer)'
                };
                previewCache.set(pick.id, payload);
                return payload;
            }
        }
    } catch {
        // Static localhost fallback below
    }

    // 2. Graceful browser JSONP fallback via keyless iTunes Search
    const fallback = await fetchItunesJsonp(`${pick.artist} ${pick.keyTrack}`);
    if (fallback) {
        previewCache.set(pick.id, fallback);
        return fallback;
    }

    const empty = {
        trackTitle: pick.keyTrack,
        previewUrl: '',
        artwork: '',
        appleUrl: '',
        source: 'Offline Metadata Only'
    };
    previewCache.set(pick.id, empty);
    return empty;
}
