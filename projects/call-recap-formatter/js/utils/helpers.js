export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function splitLines(text = '') {
    return String(text)
        .split(/\r?\n/)
        .map(line => line.replace(/^[-*•]\s*/, '').trim())
        .filter(Boolean);
}

export function buildSlackRecap(data) {
    const wins = splitLines(data.wins);
    const blockers = splitLines(data.blockers);
    const clientActions = data.actions.filter(a => a.owner.toLowerCase().includes('client') && a.task.trim());
    const agencyActions = data.actions.filter(a => !a.owner.toLowerCase().includes('client') && a.task.trim());

    const lines = [
        `Hey ${data.pocName || 'team'}! Thanks for a great ${data.label.toLowerCase()} today (${data.callDate}). Here is our quick recap so nothing slips:`,
        '',
        `*North Star Pacing:* ${data.nsmStatus}`,
        '',
        '*Wins & Shipped Deliverables:*',
        ...(wins.length ? wins.map(w => `• ${w}`) : ['• No wins listed yet']),
        ''
    ];

    if (blockers.length) {
        lines.push('*Open Blockers / Needs Attention:*', ...blockers.map(b => `• ${b}`), '');
    }

    lines.push(
        `*Action Items — ${data.clientName} Team:*`,
        ...(clientActions.length
            ? clientActions.map(a => `• [ ] ${a.task} — *${a.owner}* (Due: ${a.due || 'TBD'})`)
            : ['• None needed from your side right now!']),
        '',
        '*Action Items — Agency Pod:*',
        ...(agencyActions.length
            ? agencyActions.map(a => `• [ ] ${a.task} — *${a.owner}* (Due: ${a.due || 'TBD'})`)
            : ['• None listed']),
        '',
        `*Next 14-Day Focus:* ${data.nextFocus}`,
        'All tasks are synced in Asana — drop a note here if anything shifts before our next call!'
    );

    return lines.join('\n');
}

export function buildEmailRecap(data) {
    const wins = splitLines(data.wins);
    const blockers = splitLines(data.blockers);
    const validActions = data.actions.filter(a => a.task.trim());

    return [
        `Subject: ${data.clientName} — ${data.label} Recap & Next Steps (${data.callDate})`,
        '',
        `Hi ${data.pocName || 'Team'},`,
        '',
        `Great connecting on our ${data.label.toLowerCase()}. Below is a concise summary of where we stand against our primary goal, what shipped, and the exact action items tracked in Asana.`,
        '',
        '1. GOAL & NSM PACING',
        `   ${data.nsmStatus}`,
        '',
        '2. COMPLETED WINS & DELIVERABLES',
        ...(wins.length ? wins.map(w => `   - ${w}`) : ['   - In progress']),
        '',
        '3. BLOCKERS & DEPENDENCIES',
        ...(blockers.length ? blockers.map(b => `   - ${b}`) : ['   - No active blockers']),
        '',
        '4. AGREED ACTION ITEMS (OWNER & DUE DATE)',
        ...(validActions.length
            ? validActions.map((a, i) => `   ${i + 1}. ${a.task} | Owner: ${a.owner} | Due: ${a.due || 'TBD'}`)
            : ['   - None']),
        '',
        '5. NEXT 14-DAY SPRINT FOCUS',
        `   ${data.nextFocus}`,
        '',
        'We will keep shipping deliverables proactively in Slack between now and our next call. Reply here or ping us in Slack if priorities shift.',
        '',
        'Best,',
        'Your Content & SEO Strategy Pod'
    ].join('\n');
}

export function buildAsanaExport(data) {
    const validActions = data.actions.filter(a => a.task.trim());
    const lines = [
        'Task Name,Assignee,Due Date,Section / Sprint,Notes'
    ];

    validActions.forEach(a => {
        const clean = (v) => `"${String(v || '').replace(/"/g, '""')}"`;
        const section = a.owner.toLowerCase().includes('client') ? 'Client Review / Dependency' : 'Agency Execution';
        lines.push([
            clean(`[${data.clientName}] ${a.task}`),
            clean(a.owner),
            clean(a.due || 'TBD'),
            clean(section),
            clean(`Logged from ${data.label} (${data.callDate})`)
        ].join(','));
    });

    return lines.join('\n');
}

export function buildAllFormatsBundle(data) {
    return [
        '=== 1. SHARED SLACK CHANNEL RECAP ===',
        buildSlackRecap(data),
        '',
        '=== 2. EXECUTIVE CLIENT EMAIL ===',
        buildEmailRecap(data),
        '',
        '=== 3. ASANA CSV IMPORT ===',
        buildAsanaExport(data)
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
