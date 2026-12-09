export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildMonthlyCareReport(site) {
    const isResolved = site.status === 'green';
    return [
        `MONTHLY WEBSITE CARE PLAN & SECURITY REPORT — ${site.name.toUpperCase()}`,
        `Domain: https://${site.domain} | Managed Host: ${site.host}`,
        `Overall Health Status: ${isResolved ? 'HEALTHY & PROTECTED' : site.issueBadge.toUpperCase() + ' (IN PROGRESS)'}`,
        '==================================================',
        '',
        'THIS MONTH\'S PROACTIVE UPKEEP SUMMARY:',
        `• Site Uptime & Availability: ${site.uptimePct} (monitored 24/7)`,
        `• Automated Daily Backups: Verified & restorable (database + media files)`,
        `• Security & Malicious Login Attempts Blocked: ${site.threatsBlocked.toLocaleString('en-US')} automated threats deflected`,
        `• Safe Staging-Tested Updates Applied: ${site.pluginsUpdated} WordPress core, theme & plugin updates`,
        `• Server Stack: WordPress ${site.wpVersion} | PHP ${site.phpVersion} | ${site.builder}`,
        '',
        'CURRENT ENGINEERING NOTE:',
        isResolved
            ? '• All security patches, SSL certificates, and form tests passed cleanly after staging verification — zero downtime experienced.'
            : `• Actively resolving: ${site.issueDetail} Following our Backup -> Staging QA -> Production protocol so live visitors experience zero disruption.`,
        '',
        'Questions or have an upcoming campaign page to schedule? Reply here or ping your Account Executive anytime!'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Care Report ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
