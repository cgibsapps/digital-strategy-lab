import { FUNNEL_LAYERS } from '../data/diagnosticData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildAsdHuddleBrief({ clientName, gauges, diag }) {
    const statusText = { green: 'HEALTHY', warn: 'SLIPPING', red: 'BROKEN' };
    const gaugeLines = FUNNEL_LAYERS.map(l => `  - ${l.name} (${l.metric}): ${statusText[gauges[l.id]]}`);

    return [
        `ASSOCIATE DIRECTOR (AsD) STRATEGY HUDDLE BRIEF — ${clientName.toUpperCase()}`,
        `Diagnosis: ${diag.badge}`,
        '==================================================',
        '',
        '1. FUNNEL HEALTH SNAPSHOT:',
        ...gaugeLines,
        '',
        '2. ROOT CAUSE ASSESSMENT:',
        `  ${diag.title}`,
        `  ${diag.rootCause}`,
        '',
        '3. TWO STRATEGIC OPTIONS:',
        `  • ${diag.optionA.title}${diag.optionA.recommended ? ' [RECOMMENDED]' : ''}`,
        `    ${diag.optionA.detail}`,
        `  • ${diag.optionB.title}${diag.optionB.recommended ? ' [RECOMMENDED]' : ''}`,
        `    ${diag.optionB.detail}`,
        '',
        '4. MY RECOMMENDATION:',
        `  ${diag.recommendation}`,
        '',
        '5. IMMEDIATE ASANA CORRECTIVE ACTIONS (PENDING AsD SIGN-OFF):',
        ...diag.asanaFixes.map((f, i) => `  ${i + 1}. ${f}`)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Huddle Brief ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
