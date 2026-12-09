import { PIVOT_SCENARIOS } from '../data/pivotScenarios.js';
import { escapeHtml, calculatePivotOutcome } from '../utils/helpers.js';

export function renderPivotComparison(container, state) {
    if (!container) return;
    const sc = PIVOT_SCENARIOS[state.scenarioId] || PIVOT_SCENARIOS.upmarket;
    const out = calculatePivotOutcome(sc, state.shiftPct);
    const tileClass = out.status === 'green' ? 'good' : out.status === 'amber' ? 'warn' : 'bad';
    const badgeClass = out.status === 'green' ? 'badge-green' : out.status === 'amber' ? 'badge-amber' : 'badge-red';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="pivotCompHeading" class="panel-title">2. Original vs. Revised Strategy Impact</h2>
            <span class="badge ${badgeClass}">${escapeHtml(out.verdict)}</span>
        </div>

        <div class="kpi-compare-row">
            <div class="kpi-tile bad">
                <div class="kpi-lbl">If We Do Nothing</div>
                <div class="kpi-val">${sc.baselineNsmPct}% NSM</div>
                <div class="kpi-sub">Sticking blindly to kickoff plan</div>
            </div>
            <div class="kpi-tile ${tileClass}">
                <div class="kpi-lbl">Projected After Pivot</div>
                <div class="kpi-val">${out.projectedNsmPct}% NSM</div>
                <div class="kpi-sub">+${out.projectedNsmPct - sc.baselineNsmPct} pts recovery lift</div>
            </div>
            <div class="kpi-tile">
                <div class="kpi-lbl">Retainer Hours Split</div>
                <div class="kpi-val">${out.shiftedHours} / ${out.coreHours} hrs</div>
                <div class="kpi-sub">Pivot sprint vs. core equity defense</div>
            </div>
        </div>

        <div class="before-after-grid">
            <div class="plan-card">
                <h3>Before: Original Kickoff Strategy</h3>
                <p>${escapeHtml(sc.originalStrategy)}</p>
            </div>
            <div class="plan-card revised">
                <h3>After: Revised Living Strategy</h3>
                <p>${escapeHtml(sc.revisedStrategy)}</p>
            </div>
        </div>

        <div class="kpa-grid">
            <div class="kpa-col pause">
                <h3>Pause Immediately</h3>
                <ul>${sc.pause.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
            </div>
            <div class="kpa-col keep">
                <h3>Keep &amp; Defend (${out.coreHours} hrs)</h3>
                <ul>${sc.keep.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
            </div>
            <div class="kpa-col accel">
                <h3>Accelerate (${out.shiftedHours} hrs)</h3>
                <ul>${sc.accelerate.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
            </div>
        </div>
    `;
}
