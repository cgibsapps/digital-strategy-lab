import { READINESS_CHECKS } from '../data/handoffPresets.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function getReadinessStats(checks) {
    const total = READINESS_CHECKS.length;
    const completed = READINESS_CHECKS.filter(c => Boolean(checks[c.id])).length;
    const pct = Math.round((completed / total) * 100);
    const missing = READINESS_CHECKS.filter(c => !checks[c.id]).map(c => c.label);
    const level = pct >= 85 ? 'high' : pct >= 50 ? 'mid' : 'low';
    return { total, completed, pct, missing, level };
}

export function buildInternalBrief(data) {
    const stats = getReadinessStats(data.checks);
    return [
        `ZERO-DROP ACCOUNT HANDOFF BRIEF — ${data.clientName.toUpperCase()}`,
        `Retainer: ${data.mrr} | Readiness: ${stats.pct}% (${stats.completed}/${stats.total} verified)`,
        `Transition: ${data.outgoingLead} -> ${data.incomingLead}`,
        `Context: ${data.reason}`,
        '==================================================',
        '',
        `PRIMARY CLIENT STAKEHOLDER: ${data.primaryPoc}`,
        `NORTH STAR METRIC (NSM) & PACING: ${data.nsmGoal}`,
        `MEETING & SLACK CADENCE: ${data.cadence}`,
        '',
        'STAKEHOLDER QUIRKS & COMMUNICATION PREFERENCES:',
        data.stakeholderQuirks,
        '',
        'ACTIVE LANDMINES (WHAT TO AVOID):',
        data.landmines,
        '',
        'NEXT 30-DAY COMMITTED DELIVERABLES:',
        data.next30Days,
        '',
        'PRE-HANDOFF CHECKLIST:',
        ...READINESS_CHECKS.map(c => `  [${data.checks[c.id] ? 'x' : ' '}] ${c.label}`)
    ].join('\n');
}

export function buildClientIntroEmail(data) {
    const firstName = (data.primaryPoc || 'there').split(' ')[0];
    return [
        `Subject: Seamless Transition & Meet Your Lead Strategist (${data.incomingLead}) — ${data.clientName}`,
        '',
        `Hi ${firstName},`,
        '',
        `I wanted to share a quick, proactive update regarding our pod supporting ${data.clientName}. ${data.reason}, and I am excited to officially introduce ${data.incomingLead} as your day-to-day Account Strategist moving forward.`,
        '',
        `To make sure you experience zero disruption—and never have to repeat context you have already shared—${data.incomingLead} and I have completed a full internal transfer covering your North Star goal (${data.nsmGoal}), active Asana timelines, and communication preferences.`,
        '',
        'Nothing changes on your current 30-day roadmap:',
        data.next30Days,
        '',
        `${data.incomingLead} will join our next scheduled call alongside me so we can make the transition completely seamless, and they are already active in our shared Slack channel starting today.`,
        '',
        `Thank you again for being such a great partner — you are in fantastic hands with ${data.incomingLead}!`,
        '',
        'Warmly,',
        data.outgoingLead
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
