import { CHANNELS } from '../data/multiplierData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildHolisticBriefText(anchor, activeChannels) {
    const activeList = CHANNELS.filter(c => activeChannels[c.id]);
    const crossSellList = CHANNELS.filter(c => !activeChannels[c.id]);

    return [
        `HOLISTIC CROSS-CHANNEL CAMPAIGN BRIEF — ${anchor.label.toUpperCase()}`,
        `Anchor Content & SEO Hub: ${anchor.hubTitle}`,
        `Primary SEO / AEO Goal: ${anchor.seoGoal}`,
        `Active Divisions Wired: Content & SEO + ${activeList.map(c => c.label).join(', ') || 'Standalone SEO'}`,
        '==================================================',
        '',
        'CORE ANCHOR ASSET DESCRIPTION:',
        `  ${anchor.hubDesc}`,
        '',
        'ACTIVE CROSS-CHANNEL MULTIPLIER SPOKES:',
        ...(activeList.length
            ? activeList.flatMap(c => {
                const sp = anchor.spokes[c.id];
                return [
                    `  • ${c.label} (${c.division}): ${sp.asset}`,
                    `    Play: ${sp.detail}`,
                    `    Shared KPI: ${sp.kpi}`
                ];
            })
            : ['  • Toggle channels above to wire sister divisions into this launch.']),
        '',
        ...(crossSellList.length ? [
            'ACCOUNT EXPANSION / CROSS-SELL OPPORTUNITIES (UNWIRED CHANNELS):',
            ...crossSellList.map(c => `  - Pitch ${c.label} (${c.division}): ${anchor.spokes[c.id].asset}`),
            ''
        ] : []),
        '4-WEEK SYNCHRONIZED ASANA PRODUCTION SEQUENCE:',
        ...anchor.timeline.map(w => `  ${w.week} — ${w.title}: ${w.items.join(' | ')}`)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Holistic Brief ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
