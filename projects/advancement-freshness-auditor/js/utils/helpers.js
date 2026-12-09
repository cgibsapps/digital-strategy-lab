export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildOwnerCheckInEmail(page) {
    const firstName = (page.owner || 'there').split(' ')[0];
    return [
        `Subject: Quick 5-Min Refresh Check — ${page.url}`,
        '',
        `Hi ${firstName},`,
        '',
        `During our proactive DAR website freshness and analytics review this week, I spotted a quick opportunity to sharpen "${page.url}" before alumni and donor traffic picks up.`,
        '',
        `WHAT WE NOTICED (${page.issueType}):`,
        `• ${page.finding}`,
        `• Current Snapshot: Last updated ${page.lastUpdated} | Bounce Rate: ${page.bounceRate} | Gift Clicks: ${page.giftClicks}`,
        '',
        'PROPOSED REFRESH (WE CAN HANDLE THE DRUPAL BUILD FOR YOU):',
        `• ${page.recommendedFix}`,
        '',
        'No need to rewrite the whole page — just reply with any updated dates, names, or stats (or say "looks good!") and I will update it in Drupal and send you a staging preview link.',
        '',
        'Best,',
        'DAR Digital & Web Strategy'
    ].join('\n');
}

export function buildAuditExport(pages) {
    const flagged = pages.filter(p => p.risk !== 'green');
    return [
        'ADVANCEMENT MULTI-SUBDOMAIN FRESHNESS & DONOR-FUNNEL AUDIT',
        `Pages Audited: ${pages.length} | Flagged for Action: ${flagged.length} (${pages.filter(p => p.risk === 'red').length} High Risk)`,
        '==================================================',
        '',
        ...flagged.map((p, i) => [
            `${i + 1}. [${p.risk.toUpperCase()} — ${p.issueType}] ${p.url}`,
            `   Owner: ${p.owner} | Last Updated: ${p.lastUpdated} | Bounce: ${p.bounceRate}`,
            `   Finding: ${p.finding}`,
            `   Action: ${p.recommendedFix}`,
            ''
        ].join('\n'))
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
