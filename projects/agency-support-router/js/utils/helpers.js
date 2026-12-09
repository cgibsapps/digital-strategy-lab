export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildMondayTicket(c, customEmailText) {
    return [
        `[MONDAY.COM DEV TICKET] ${c.clientName} — ${c.techLayer}`,
        `Priority: ${c.priority} | Scope Ruling: ${c.scopeRuling}`,
        `Est. Dev Effort: ${c.effort} | Client Reporter: ${c.sender}`,
        '==================================================',
        '',
        'ORIGINAL CLIENT MESSAGE:',
        `  "${customEmailText.trim()}"`,
        '',
        'LIKELY TECHNICAL ROOT CAUSE:',
        `  ${c.devDiagnosis}`,
        '',
        'DEV ACTION CHECKLIST:',
        ...c.devChecklist.map(step => `  [ ] ${step}`)
    ].join('\n');
}

export function buildAeReply(c) {
    const firstName = (c.sender || 'there').split(' ')[0];
    return [
        `Hi ${firstName},`,
        '',
        `Thanks for flagging this right away! I have already looped in our WordPress development team (${c.priority.toLowerCase()}).`,
        '',
        'To help us resolve this as fast as possible on the first pass, could you share 3 quick details?',
        ...c.aeQuestions.map((q, i) => `  ${i + 1}. ${q}`),
        '',
        'We will keep you posted as soon as we verify everything on our end!',
        '',
        'Warmly,',
        'Your Account Executive'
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
