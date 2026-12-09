export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildVendorTicketText(inc, state) {
    return [
        `[${inc.severityLabel.toUpperCase()}] ${inc.label}`,
        `Assigned Lane: ${inc.ownerLane}`,
        `Affected URL: ${state.url}`,
        `Environment: ${state.browserEnv}`,
        '==================================================',
        '',
        'OBSERVED ISSUE / SYMPTOM:',
        `  ${state.symptom}`,
        '',
        'STEPS TO REPRODUCE:',
        ...state.reproSteps.split(/\r?\n/).map(line => `  ${line}`),
        '',
        'BUSINESS / DONOR IMPACT:',
        `  ${inc.ownerSummary}`,
        '',
        'INTERIM WORKAROUND CURRENTLY ACTIVE:',
        `  ${state.workaround}`,
        '',
        `REQUESTED SLA / TARGET RESOLUTION: ${inc.eta}`
    ].join('\n');
}

export function buildLeadershipUpdateText(inc, state) {
    return [
        `Subject: Quick Status Update — ${inc.label} (${inc.severity === 'inhouse' ? 'Resolved' : 'Workaround Active'})`,
        '',
        'Hi Leadership Team,',
        '',
        `Wanted to share a proactive heads-up regarding ${state.url}.`,
        '',
        `WHAT HAPPENED (PLAIN ENGLISH):`,
        `• ${state.symptom}`,
        '',
        'HOW DONORS & ALUMNI ARE PROTECTED RIGHT NOW:',
        `• ${state.workaround}`,
        '',
        'NEXT STEP & TIMELINE:',
        inc.severity === 'inhouse'
            ? '• No outside escalation was needed — our team resolved this directly inside Drupal and verified it on desktop and mobile.'
            : `• We have sent a complete technical reproduction packet to ${inc.ownerLane} so their engineers can resolve it without back-and-forth. Estimated fix window: ${inc.eta}.`,
        '',
        'I will follow up as soon as the permanent fix is verified live.',
        '',
        'Best,',
        'DAR Digital & Web Strategy'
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
