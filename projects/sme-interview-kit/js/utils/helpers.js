export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildInviteMessage({ smeName, topic, roleObj }) {
    return `Hey ${smeName}! We're writing a high-intent piece on "${topic}" and want it grounded in real ${roleObj.label.toLowerCase()} insight—zero generic fluff. No prep needed! Could we grab 15 minutes (or even better, I can drop 5 quick questions here for a 4-minute Slack voice memo)?`;
}

export function buildFullInterviewKit({ smeName, topic, stage, roleObj, questions }) {
    return [
        `15-MINUTE SME INTERVIEW GUIDE — ${topic.toUpperCase()}`,
        `Expert: ${smeName} (${roleObj.label}) | Stage: ${stage}`,
        `Editorial Focus: ${roleObj.angle}`,
        '==================================================',
        '',
        'QUICK SLACK / CALENDAR INVITE:',
        buildInviteMessage({ smeName, topic, roleObj }),
        '',
        '5 SHARP QUESTIONS (TARGET: 3 MINS EACH):',
        ...questions.flatMap(item => [
            `${item.tag}:`,
            `  Q: "${item.q}"`,
            `  (Why ask: ${item.why})`,
            ''
        ]),
        'RECORDING TIP:',
        'Record audio/transcript (or accept a 4-minute Slack voice note) so the expert never has to write paragraphs from scratch.'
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
