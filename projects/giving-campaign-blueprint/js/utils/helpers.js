export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildBlueprintExport(campaign, checkedAssets) {
    const readyCount = campaign.assets.filter(a => checkedAssets[a.id]).length;
    return [
        `ADVANCEMENT CAMPAIGN & DONOR UX BLUEPRINT — ${campaign.label.toUpperCase()}`,
        `Target URL: https://${campaign.urlPath}`,
        `Primary Audience: ${campaign.audience}`,
        `Conversion Goal: ${campaign.goal}`,
        `Cross-Department Asset Readiness: ${readyCount}/${campaign.assets.length}`,
        '==================================================',
        '',
        'RECOMMENDED DONOR STORYTELLING MODULES:',
        ...campaign.modules.flatMap((m, i) => [
            `  ${i + 1}. ${m.title} (${m.slot})`,
            `     UX Rationale: ${m.whyWorks}`,
            `     Multi-Channel Reuse: ${m.reusability}`,
            `     Success KPI: ${m.kpi}`,
            ''
        ]),
        'CROSS-DEPARTMENT ASSET SOURCING CHECKLIST:',
        ...campaign.assets.map(a => `  [${checkedAssets[a.id] ? 'x' : ' '}] ${a.dept}: ${a.item}`)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Blueprint ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
