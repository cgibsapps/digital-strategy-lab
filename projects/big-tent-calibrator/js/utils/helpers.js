export function escapeHtml(str) {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildCreativeBrief({ themeObj, personaObj, channelMeta, execution, activeFunnel }) {
    return [
        'BIG TENT AUDIENCE & CHANNEL BRIEF',
        `Theme: ${themeObj.title}`,
        `Unifying Brand Anchor: ${themeObj.sharedAnchor}`,
        `Target Persona: ${personaObj.name} (${personaObj.subtitle})`,
        `Channel: ${channelMeta.label} (${channelMeta.formatLabel})`,
        `Funnel Stage: ${activeFunnel.label}`,
        '',
        `Emotional Hook: ${personaObj.emotionalHook}`,
        `Tone: ${personaObj.tone}`,
        `Guardrail: ${personaObj.guardrail}`,
        '',
        execution.subject ? execution.subject : null,
        `Headline: ${execution.headline}`,
        `Copy: ${execution.copy}`,
        `Call to Action: ${execution.cta}`,
        `Primary KPI: ${execution.kpi}`
    ].filter(Boolean).join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Brief ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2000);
    } catch (err) {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2000);
    }
}