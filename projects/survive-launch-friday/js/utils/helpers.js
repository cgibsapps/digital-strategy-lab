export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function clampStat(val) {
    return Math.max(0, Math.min(100, val));
}

export function buildPostMortemCard(stats, ending, log) {
    return [
        `SURVIVE LAUNCH FRIDAY — POST-MORTEM BADGE`,
        `Outcome: ${ending.title} (${ending.badge})`,
        `Final Meters: Team Sanity ${stats.sanity}/100 | Site Uptime ${stats.uptime}/100 | Stakeholder Calm ${stats.calm}/100`,
        '==================================================',
        '',
        ending.summary,
        '',
        'DECISION LOG:',
        ...log.map((entry, idx) => `  ${idx + 1}. [${entry.time}] ${entry.choiceLabel}`),
        '',
        ending.lesson,
        'Play again at https://cgibsonlab.com/projects/survive-launch-friday/'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Post-Mortem ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
