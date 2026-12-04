export function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildTriageBrief({ scenario, state, metrics }) {
    const inHouseItems = scenario.requests.filter(r => state.routes[r.id] === 'inhouse');
    const freelanceItems = scenario.requests.filter(r => state.routes[r.id] === 'freelance');
    const deferredItems = scenario.requests.filter(r => state.routes[r.id] === 'defer');

    const formatList = (items) => items.length
        ? items.map(r => `  • [${r.division}] ${r.title} (${r.baseHours}h prod)`).join('\n')
        : '  • None';

    return [
        'CONTENT OPS SPRINT TRIAGE & CAPACITY BRIEF',
        `Scenario: ${scenario.title}`,
        `Sprint Status: ${metrics.statusTitle} (${metrics.inHouseUtilization}% Internal Utilization)`,
        `Internal Bandwidth: ${metrics.inHouseLoad}h / ${state.internalHours}h available`,
        `Freelance / Vendor Pool: ${metrics.freelanceLoad}h / ${state.freelanceHours}h available`,
        `Governance Buffers: Legal Review = ${state.legalBuffer ? 'ACTIVE' : 'BYPASSED'} | Editorial & WCAG QA = ${state.qaBuffer ? 'ACTIVE' : 'BYPASSED'}`,
        '',
        `1. GREENLIT IN-HOUSE (${inHouseItems.length}):`,
        formatList(inHouseItems),
        '',
        `2. ROUTED TO FREELANCERS / VENDORS (${freelanceItems.length}):`,
        formatList(freelanceItems),
        '',
        `3. DEFERRED / SCOPED TO NEXT SPRINT (${deferredItems.length}):`,
        formatList(deferredItems),
        '',
        'KEY OPERATIONAL NOTES:',
        ...metrics.diagnostics.map(d => `  - ${d.title}: ${d.detail}`)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Brief ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2000);
    } catch (err) {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2000);
    }
}