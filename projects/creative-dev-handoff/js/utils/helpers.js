import { HANDOFF_CHECKS } from '../data/handoffChecks.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildHandoffSpecSheet(readyMap) {
    const done = HANDOFF_CHECKS.filter(c => readyMap[c.id]).length;
    return [
        'CREATIVE-TO-DEV HANDOFF & RESPONSIVE SPEC SHEET',
        `Readiness Status: ${done}/${HANDOFF_CHECKS.length} Specs Verified (${Math.round((done / HANDOFF_CHECKS.length) * 100)}%)`,
        '==================================================',
        '',
        ...HANDOFF_CHECKS.map(c => [
            `[${readyMap[c.id] ? 'READY' : 'OPEN '}] ${c.title} (${c.category})`,
            `   Creative Spec: ${c.designerAction}`,
            `   Dev Execution: ${c.devAction}`,
            ''
        ].join('\n'))
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Spec Sheet ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
