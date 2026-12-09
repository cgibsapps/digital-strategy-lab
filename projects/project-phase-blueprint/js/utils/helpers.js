import { STARTING_CONSTRAINTS, ASD_GATE_CHECKS } from '../data/blueprintData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function buildBlueprintSummary({ archetype, state }) {
    const activeConstraints = STARTING_CONSTRAINTS.filter(c => state.constraints[c.id]);
    const completedGates = ASD_GATE_CHECKS.filter(g => state.gateChecks[g.id]).length;

    const monthLines = archetype.months.flatMap((m, idx) => {
        const injected = activeConstraints.filter(c => c.monthIndex === idx);
        return [
            `${m.phase.toUpperCase()} — ${m.title}`,
            `  Objective: ${m.goal}`,
            ...m.deliverables.map(d => `  - ${d}`),
            ...injected.map(c => `  - [CONSTRAINT MITIGATION] ${c.task}`),
            `  Exit Gate: ${m.exitGate}`,
            ''
        ];
    });

    return [
        `90-DAY PROJECT PHASE STRATEGY BLUEPRINT — ${state.clientName.toUpperCase()}`,
        `Archetype: ${archetype.label} | Deal Tier: ${state.acv}`,
        `North Star Metric (NSM): ${state.nsmTarget}`,
        `Best Practices Active: ${archetype.bestPractices.join(' • ')}`,
        `AsD Goal-Approval Gate: ${completedGates}/${ASD_GATE_CHECKS.length} Complete`,
        '==================================================',
        '',
        'ACTIVE STARTING CONSTRAINTS:',
        ...(activeConstraints.length ? activeConstraints.map(c => `  • ${c.label}`) : ['  • Standard clean onboarding environment']),
        '',
        ...monthLines,
        'ASSOCIATE DIRECTOR (AsD) GOAL-APPROVAL CHECKLIST:',
        ...ASD_GATE_CHECKS.map(g => `  [${state.gateChecks[g.id] ? 'x' : ' '}] ${g.label}`)
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Blueprint ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
