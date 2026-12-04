export function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildBriefingSummary({ activeChapterObj, metricMeta, rows, activeCtaObj }) {
    const wardLines = rows.map(
        w => `- ${w.ward} (${w.neighborhoods}): ${w.canopyPct}% canopy | +${w.heatDiffF.toFixed(1)}°F summer heat | ${w.imperviousPct}% paved`
    );

    return [
        'PLAIN-LANGUAGE CIVIC BRIEFING: DC URBAN TREE CANOPY & HEAT EQUITY',
        `Active Story Lens: ${activeChapterObj.step} — ${activeChapterObj.title}`,
        `Key Insight: ${activeChapterObj.headline}`,
        activeChapterObj.body,
        '',
        `Filtered Data Slice (${metricMeta.label}):`,
        ...wardLines,
        '',
        `Recommended Action (${activeCtaObj.label}): ${activeCtaObj.headline}`,
        activeCtaObj.copy
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel, successLabel = 'Copied ✓') {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = successLabel;
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2000);
    } catch (err) {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2000);
    }
}