export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function calculatePivotOutcome(scenario, shiftPct) {
    const shiftedHours = Math.round(scenario.monthlyHours * (shiftPct / 100));
    const coreHours = scenario.monthlyHours - shiftedHours;
    // Sweet spot around 50-70% reallocation; over 80% slightly erodes core defense
    const effectiveness = shiftPct <= 70
        ? shiftPct / 65
        : Math.max(0.85, 1.08 - ((shiftPct - 70) / 100));
    const projectedNsmPct = Math.round(scenario.baselineNsmPct + (scenario.maxNsmLift * Math.min(1.08, effectiveness)));

    let status = 'green';
    let verdict = 'On Track to Exceed 100% NSM';
    if (projectedNsmPct < 90) {
        status = 'red';
        verdict = 'Under-Allocated — Still Behind Goal';
    } else if (projectedNsmPct < 100) {
        status = 'amber';
        verdict = 'Recovering — Push Reallocation Higher';
    }

    return { shiftedHours, coreHours, projectedNsmPct, status, verdict };
}

export function buildRevisionProposal(scenario, shiftPct, outcome) {
    return [
        `LIVING STRATEGY REVISION PROPOSAL — ${scenario.client.toUpperCase()}`,
        `Pivot Trigger: ${scenario.label}`,
        `Proposed Production Shift: ${shiftPct}% (${outcome.shiftedHours} of ${scenario.monthlyHours} monthly hrs) into Revised Priorities`,
        `Projected NSM Recovery: ${scenario.baselineNsmPct}% -> ${outcome.projectedNsmPct}% (${outcome.verdict})`,
        '==================================================',
        '',
        'WHY WE ARE REVISING STRATEGY NOW:',
        scenario.trigger,
        '',
        `ORIGINAL APPROACH: ${scenario.originalStrategy}`,
        `REVISED APPROACH: ${scenario.revisedStrategy}`,
        '',
        '1. PAUSE (FREE UP BANDWIDTH WITHOUT BURNOUT):',
        ...scenario.pause.map(p => `  - ${p}`),
        '',
        `2. KEEP (PROTECT CORE EQUITY — ${outcome.coreHours} HRS/MO):`,
        ...scenario.keep.map(k => `  - ${k}`),
        '',
        `3. ACCELERATE (NEW NSM DRIVERS — ${outcome.shiftedHours} HRS/MO):`,
        ...scenario.accelerate.map(a => `  - ${a}`),
        '',
        'NEXT STEP: Review with Associate Director, approve revised Asana sprint priorities, and present on Thursday\'s client call.'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Proposal ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
