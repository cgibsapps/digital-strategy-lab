export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildPlatformLinks(pick, appleUrl = '') {
    const q = encodeURIComponent(`${pick.artist} ${pick.album}`);
    return {
        bandcamp: `https://bandcamp.com/search?q=${encodeURIComponent(pick.artist)}`,
        spotify: `https://open.spotify.com/search/${q}`,
        youtube: `https://www.youtube.com/results?search_query=${encodeURIComponent(pick.artist + ' ' + pick.keyTrack)}`,
        apple: appleUrl || `https://music.apple.com/us/search?term=${q}`
    };
}

export function buildStaffPickExport(pick) {
    return [
        `INDIE LINER-NOTES STAFF PICK: ${pick.artist} — "${pick.album}" (${pick.year})`,
        `Start With Track: "${pick.keyTrack}" | Genre: ${pick.genre}`,
        `Label: ${pick.label}`,
        '',
        'LINER NOTES:',
        pick.linerNotes,
        '',
        `Listen on Bandcamp: https://bandcamp.com/search?q=${encodeURIComponent(pick.artist)}`,
        '(Pulled from cgibsonlab.com/projects/indie-listening-room/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Staff Pick ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
