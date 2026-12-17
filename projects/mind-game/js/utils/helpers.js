export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export async function copyToClipboard(text, btnEl, defaultLabel, successLabel = 'Copied ✓') {
    if (!text) return false;
    try {
        await navigator.clipboard.writeText(text);
        if (btnEl) {
            btnEl.textContent = successLabel;
            setTimeout(() => {
                btnEl.textContent = defaultLabel;
            }, 2200);
        }
        return true;
    } catch {
        if (btnEl) {
            btnEl.textContent = 'Copy Unavailable';
            setTimeout(() => {
                btnEl.textContent = defaultLabel;
            }, 2200);
        }
        return false;
    }
}
