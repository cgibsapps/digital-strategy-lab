import { STAGES } from '../data/campaignsData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function detectCollisions(campaigns) {
    const map = new Map();
    const collisions = [];
    campaigns.forEach(c => {
        if (c.sendSlot.startsWith('Automated')) return;
        const key = `${c.sendSlot}|${c.segment}`;
        if (!map.has(key)) map.set(key, []);
        map.get(key).push(c);
    });
    map.forEach(group => {
        if (group.length > 1) {
            collisions.push({
                slot: group[0].sendSlot,
                segment: group[0].segment,
                ids: group.map(x => x.id)
            });
        }
    });
    return collisions;
}

export function nextStageId(curStage) {
    const idx = STAGES.findIndex(s => s.id === curStage);
    if (idx < 0 || idx >= STAGES.length - 1) return curStage;
    return STAGES[idx + 1].id;
}

export function buildStandupRecap(campaigns, collisions) {
    const ready = campaigns.filter(c => c.stage === 'ready');
    const blocked = campaigns.filter(c => c.blocked);
    const active = campaigns.filter(c => c.stage !== 'ready' && !c.blocked);

    return [
        'DAILY EMAIL OPS STANDUP RECAP (TEAMS / JIRA)',
        `Active Queue: ${campaigns.length} Campaigns | Ready to Send: ${ready.length} | Blocked: ${blocked.length} | Slot Collisions: ${collisions.length}`,
        '==================================================',
        '',
        'CLEARED / READY TO SEND:',
        ...(ready.length ? ready.map(c => `  • [${c.id}] ${c.title} — ${c.sendSlot} (${c.segment})`) : ['  • None yet']),
        '',
        'BLOCKED / NEEDS STAKEHOLDER INPUT:',
        ...(blocked.length ? blocked.map(c => `  • [${c.id}] ${c.title} (${c.stage.toUpperCase()}): ${c.blockerText}`) : ['  • Zero active blockers!']),
        '',
        'IN PROGRESS (ON TRACK):',
        ...active.map(c => `  • [${c.id}] ${c.title} — Stage: ${c.stage.toUpperCase()} (${c.sendSlot})`),
        ...(collisions.length ? [
            '',
            'AUDIENCE OVERLAP ALERT:',
            ...collisions.map(col => `  ! ${col.ids.join(' & ')} both target "${col.segment}" at ${col.slot} — recommend staggering send times or suppressing overlap.`)
        ] : []),
        '',
        '(Generated via cgibsonlab.com/projects/campaign-traffic-control/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Standup Recap ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}

export function buildCampaignsCsv(campaigns) {
    const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = ['Ticket ID', 'Title', 'Type', 'Stage', 'Send Slot', 'Audience Segment', 'Owner', 'Blocked', 'Latest Note'];
    const rows = campaigns.map(c => [
        c.id, c.title, c.type, c.stage, c.sendSlot, c.segment, c.owner, c.blocked ? 'YES' : 'NO', c.blockerText
    ].map(q).join(','));
    return [head.map(q).join(','), ...rows].join('\n');
}

export function triggerCsvDownload(csvText, filename = 'email-campaign-traffic-board.csv') {
    const blob = new Blob([csvText], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
