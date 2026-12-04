export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function normalizeTitle(str = '') {
    return String(str)
        .toLowerCase()
        .replace(/\([^)]*\)/g, '')
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

export function buildTrackLinks(artistName, title, itunesMatch = null) {
    const query = encodeURIComponent(`${artistName} ${title}`);
    return {
        title,
        previewUrl: itunesMatch?.previewUrl || '',
        appleUrl: itunesMatch?.trackViewUrl || `https://music.apple.com/us/search?term=${query}`,
        spotifyUrl: `https://open.spotify.com/search/${query}`,
        youtubeUrl: `https://www.youtube.com/results?search_query=${query}`,
        bandcampUrl: `https://bandcamp.com/search?q=${query}`
    };
}

export function getFallbackAvatarSvg() {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>`;
}

export function buildListenerExportText({ seeds, artists, minNicheness = 0 }) {
    const lines = [
        'INDIE SIGNAL & SCOUT — MUSIC DISCOVERY LIST',
        `Seeds (${seeds.length}): ${seeds.map(s => s.chipLabel).join(', ')}`,
        `Minimum Nicheness Filter: ${minNicheness}+`,
        '==================================================',
        ''
    ];

    artists.forEach((artist, idx) => {
        lines.push(
            `${idx + 1}. ${artist.name} — ${artist.backingTier}`,
            `   Nicheness Score: ${artist.nichenessScore}/100 (${artist.nichenessTier})`,
            `   Label Receipt: ${artist.summaryLabel}`,
            `   Bandcamp Search: https://bandcamp.com/search?q=${encodeURIComponent(artist.name)}`,
            `   Top Tracks: ${artist.topTracks.map(t => t.title).join(' | ')}`,
            ''
        );
    });

    return lines.join('\n');
}

export function buildScoutBriefText({ seeds, artists, minNicheness = 0 }) {
    const lines = [
        'A&R / GROWTH SCOUTING BRIEF — INDIE SIGNAL & SCOUT',
        `Reference Taste Profile (${seeds.length} seeds): ${seeds.map(s => s.chipLabel).join(', ')}`,
        `Minimum Nicheness Filter: ${minNicheness}+`,
        '==================================================',
        ''
    ];

    artists.forEach((artist, idx) => {
        lines.push(
            `${idx + 1}. ${artist.name.toUpperCase()} ${artist.scout.isBreakout ? '[BREAKOUT SIGNAL]' : ''}`,
            `   Backing Tier: ${artist.backingTier}`,
            `   Verified Label Receipt: ${artist.summaryLabel}`,
            `   Nicheness Score: ${artist.nichenessScore}/100 (${artist.nichenessTier})`,
            `   Organic Traction: ${artist.listenerCount.toLocaleString()} LB listeners | ${artist.scout.listensPerListener} listens/fan | Matched ${artist.overlapCount}/${seeds.length} seeds`,
            `   Scout Takeaway: ${artist.scout.summary}`,
            `   Key Tracks: ${artist.topTracks.slice(0, 3).map(t => t.title).join(', ')}`,
            ''
        );
    });

    return lines.join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2000);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2000);
    }
}