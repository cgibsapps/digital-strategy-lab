export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function slugify(str = '') {
    return String(str).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'client';
}

export function buildMarkdownSop(playbook, vars) {
    const sections = playbook.sections(vars);
    const lines = [
        `# ${playbook.label}`,
        '',
        `**Agency:** ${vars.agencyName} | **Client:** ${vars.clientName} (\`${vars.domain}\`)`,
        `**Stack:** ${vars.hostName} • ${vars.builderName} | **Audience:** ${playbook.audience}`,
        `**Cadence:** ${playbook.cadence}`,
        '',
        `> ${playbook.summary(vars)}`,
        '',
        '---',
        ''
    ];

    sections.forEach(sec => {
        lines.push(`## ${sec.title}`, '');
        sec.steps.forEach((step, idx) => {
            lines.push(`${idx + 1}. ${step}`);
        });
        lines.push('');
    });

    return lines.join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Markdown ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
