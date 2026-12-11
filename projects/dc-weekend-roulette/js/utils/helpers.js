export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildFriendText(route) {
    return [
        `DC Weekend Plan: ${route.title}`,
        `Metro: ${route.metro}`,
        '',
        ...route.stops.map((s, i) => `${i + 1}. ${s.name} — ${s.note}`),
        '',
        'Down to meet around 11?',
        '(Spun via cgibsonlab.com/projects/dc-weekend-roulette/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Text Plan ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
