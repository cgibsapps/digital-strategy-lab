export const STREAMING_PLATFORMS = {
    spotify: {
        id: 'spotify', label: 'Spotify ($11.99/mo)', subPrice: 11.99,
        avgPerStream: 0.0038, platformCutPct: 30,
        note: 'Largest user base; pro-rata pool + 1,000-stream minimum threshold per track per year.'
    },
    apple: {
        id: 'apple', label: 'Apple Music ($10.99/mo)', subPrice: 10.99,
        avgPerStream: 0.0076, platformCutPct: 30,
        note: 'No ad-supported free tier dilutes the pool, yielding roughly ~2x higher avg per-stream rate than Spotify.'
    },
    tidal: {
        id: 'tidal', label: 'Tidal ($10.99/mo)', subPrice: 10.99,
        avgPerStream: 0.0110, platformCutPct: 30,
        note: 'High-fidelity focus and smaller casual-radio base push estimated per-stream averages above $0.01.'
    },
    youtube: {
        id: 'youtube', label: 'YouTube Music ($10.99/mo)', subPrice: 10.99,
        avgPerStream: 0.0045, platformCutPct: 32,
        note: 'Blends subscription revenue with heavy ad-supported video plays across the broader YouTube ecosystem.'
    }
};
