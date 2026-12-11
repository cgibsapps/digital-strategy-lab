export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildRealitySummary(leagueObj, guesses) {
    return [
        `REFS, RAIN & HAMSTRINGS — PERCEPTION VS. REALITY (${leagueObj.label.toUpperCase()})`,
        '==================================================',
        ...leagueObj.factors.map(f => {
            const g = guesses[f.key];
            const diff = g - f.realityPct;
            const dir = diff > 0 ? `overestimated by +${diff} pts` : diff < 0 ? `underestimated by ${Math.abs(diff)} pts` : 'spot-on!';
            return [
                `• ${f.name}: Your Guess ${g}% | Avg Fan Perception ${f.fanPerception}% | League Data Reality ~${f.realityPct}% (${dir})`,
                `  Takeaway: ${f.headline}`,
                `  How Games Shift: ${f.howAffected}`,
                ''
            ].join('\n');
        }),
        '(Explore at cgibsonlab.com/projects/refs-rain-hamstrings/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Summary ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
