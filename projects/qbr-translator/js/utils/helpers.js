export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildQbrSummaryText(scenario) {
    return [
        `EXECUTIVE QUARTERLY BUSINESS REVIEW (QBR) SUMMARY`,
        `Client: ${scenario.clientName} | ${scenario.quarter}`,
        `Headline Status: ${scenario.statusBadge}`,
        '==================================================',
        '',
        'EXECUTIVE TAKEAWAY:',
        scenario.executiveHeadline,
        scenario.executiveSub,
        '',
        'CORE REVENUE & NSM METRICS:',
        ...scenario.qbrKpis.map(k => `- ${k.label}: ${k.value} (${k.sub})`),
        '',
        'WHAT WORKED:',
        ...scenario.whatWorked.map(w => `  • ${w}`),
        '',
        'WHAT STALLED & WHY:',
        ...scenario.whatStalled.map(s => `  • ${s}`),
        '',
        'NEXT-QUARTER ACTION PLAN:',
        ...scenario.nextQuarterPlan.map((n, i) => `  ${i + 1}. ${n}`)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel, successLabel = 'Copied ✓') {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = successLabel;
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
