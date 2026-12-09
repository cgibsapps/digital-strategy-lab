export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildPmTicket(state, evalRes) {
    return [
        `[DAR WEB TICKET] ${state.projectTitle}`,
        `Requester: ${state.requester}`,
        `Deliverable Type: ${evalRes.typeObj.label} | Priority: ${evalRes.typeObj.priority}`,
        `Requested Launch: ${state.daysRequested} business day(s) | Recommended SLA: ${evalRes.minRealisticDays} business days`,
        `Intake Gate Status: ${evalRes.badge}`,
        '==================================================',
        '',
        `ASSET READINESS (${evalRes.readyCount}/${evalRes.applicableAssets.length}):`,
        ...evalRes.applicableAssets.map(a => `  [${state.assets[a.id] ? 'x' : ' '}] ${a.label}`),
        '',
        'PRODUCTION & QA CHECKLIST:',
        '  [ ] Build in Drupal using OUC-approved templates & brand palette',
        '  [ ] Compress event photography (<200KB) & add descriptive WCAG alt text',
        '  [ ] Verify giving/registration URL + GA4 campaign UTM parameters',
        '  [ ] Mobile preview (390px) & staging sign-off from requester'
    ].join('\n');
}

export function buildStakeholderReply(state, evalRes) {
    const firstName = (state.requester || 'there').split(' ')[0];

    if (evalRes.status === 'green') {
        return [
            `Hi ${firstName},`,
            '',
            `Thanks for sending over everything so cleanly for "${state.projectTitle}"! All required assets are ready and your ${state.daysRequested}-business-day target fits right inside our standard ${evalRes.typeObj.standardDays}-day production and accessibility QA window.`,
            '',
            `I have logged this in our project queue under ${evalRes.typeObj.priority}. I will share a Drupal staging preview link for your quick visual check at least 24 hours before we publish live.`,
            '',
            'Best,',
            'DAR Digital & Web Strategy'
        ].join('\n');
    }

    const missingLines = evalRes.missingAssets.map(a => `  • ${a.label}`);

    return [
        `Hi ${firstName},`,
        '',
        `Excited to help get "${state.projectTitle}" live for your team! I want to make sure the page looks sharp, works smoothly on mobile for alumni/donors, and passes accessibility checks.`,
        '',
        evalRes.hasMissing
            ? `To start our ${evalRes.typeObj.standardDays}-business-day build clock, could you send over these remaining items?\n${missingLines.join('\n')}`
            : `All of your assets look great! Normally a ${evalRes.typeObj.label} takes ${evalRes.typeObj.standardDays} business days for build and QA.`,
        '',
        evalRes.isRush
            ? `Since ${state.daysRequested} business day(s) is tighter than our standard ${evalRes.typeObj.standardDays}-day SLA, we have two great options:\n  1. Launch a clean, streamlined v1 page first (headline + verified link + core details) and layer extra storytelling blocks right after.\n  2. Aim for ${evalRes.minRealisticDays} business days once all final assets are in so we can deliver the full flagship layout without rushing QA.`
            : `As soon as those items land, we can lock in a smooth delivery within ${evalRes.minRealisticDays} business days and send you a staging preview link beforehand.`,
        '',
        'Let me know which option works best for your timeline!',
        '',
        'Best,',
        'DAR Digital & Web Strategy'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Output ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
