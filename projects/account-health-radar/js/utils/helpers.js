import { POC_LABELS, SLACK_LABELS } from '../data/accounts.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatCurrency(num) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0
    }).format(num);
}

export function buildActionMemo(evalAcc) {
    const header = evalAcc.status === 'green'
        ? `ACCOUNT EXPANSION & REFERRAL BRIEF — ${evalAcc.name.toUpperCase()}`
        : `INTERNAL LEADERSHIP ESCALATION BRIEF — ${evalAcc.name.toUpperCase()}`;

    return [
        header,
        `Status: ${evalAcc.statusLabel} | Retainer MRR: ${formatCurrency(evalAcc.mrr)}/mo | Renewal in ${evalAcc.renewalDays} days`,
        `NSM Progress: ${evalAcc.nsmAttainment}% (${evalAcc.nsmLabel}) | CSAT: ${evalAcc.csat.toFixed(1)} / 5.0`,
        `Contact Status: ${POC_LABELS[evalAcc.pocStatus]} | Slack Cadence: ${SLACK_LABELS[evalAcc.slackHealth]}`,
        `Active Services: ${evalAcc.services.join(', ')}`,
        '==================================================',
        '',
        'SITUATION SUMMARY:',
        evalAcc.playbook.summary,
        '',
        'RECOMMENDED NEXT STEPS:',
        ...evalAcc.playbook.steps.map((step, i) => `  ${i + 1}. ${step}`),
        '',
        evalAcc.status === 'green'
            ? `TARGET EXPANSION PATH: ${evalAcc.availableCrossSell}`
            : `ESTIMATED MRR AT RISK WITHOUT INTERVENTION: ${formatCurrency(evalAcc.mrrAtRisk)}/mo`
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Brief ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
