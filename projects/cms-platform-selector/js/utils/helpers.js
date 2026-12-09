export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildRecommendationBrief(result) {
    const w = result.winner;
    const runnerUp = result.ranked[1];
    return [
        'AGENCY CMS & WEBSITE BUILD-PATH RECOMMENDATION BRIEF',
        `Recommended Platform: ${w.label} (Fit Score: ${w.score}/100)`,
        `Hosting & Infrastructure: ${w.hosting}`,
        `Runner-Up Option: ${runnerUp.label} (${runnerUp.score}/100)`,
        '==================================================',
        '',
        'WHY THIS PLATFORM FITS BEST:',
        `  ${w.whyPick}`,
        '',
        'BEST FOR:',
        `  ${w.bestFor}`,
        '',
        'ONGOING CARE & MAINTENANCE GUIDANCE:',
        `  ${w.careNote}`,
        '',
        ...(result.warnings.length ? [
            'DISCOVERY SCOPE TRAPS TO ADDRESS BEFORE SIGNING:',
            ...result.warnings.map(warn => `  ! ${warn}`),
            ''
        ] : ['SCOPE CHECK: Clean alignment across budget, integrations, staff comfort, and launch timeline.'])
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Brief ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
