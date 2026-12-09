import { PIVOT_SCENARIOS } from '../data/pivotScenarios.js';
import { escapeHtml, calculatePivotOutcome, buildRevisionProposal } from '../utils/helpers.js';

export function renderPivotBrief(container, state) {
    if (!container) return;
    const sc = PIVOT_SCENARIOS[state.scenarioId] || PIVOT_SCENARIOS.upmarket;
    const out = calculatePivotOutcome(sc, state.shiftPct);
    const proposal = buildRevisionProposal(sc, state.shiftPct, out);

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="pivotBriefHeading" class="panel-title">3. Ready-to-Share Strategy Revision Proposal</h2>
            <button type="button" class="btn-primary" id="copyRevisionBtn">Copy Strategy Revision Proposal</button>
        </div>
        <pre class="output-pre">${escapeHtml(proposal)}</pre>
    `;
}
