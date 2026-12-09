import { PIVOT_SCENARIOS } from '../data/pivotScenarios.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderPivotControls(container, state) {
    if (!container) return;
    const sc = PIVOT_SCENARIOS[state.scenarioId] || PIVOT_SCENARIOS.upmarket;

    const btns = Object.values(PIVOT_SCENARIOS).map(s => `
        <button
            type="button"
            class="chip-btn"
            data-scenario="${escapeHtml(s.id)}"
            aria-pressed="${state.scenarioId === s.id ? 'true' : 'false'}"
        >${escapeHtml(s.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="pivotCtrlHeading" class="panel-title">1. Select Mid-Contract Curveball &amp; Reallocate Hours</h2>
            <button type="button" class="btn-ghost" data-action="reset-pivot">Reset</button>
        </div>

        <div class="scenario-chips" role="group" aria-label="Mid-contract pivot scenarios">
            ${btns}
        </div>

        <div class="trigger-banner">
            <strong>Moment of Change (${escapeHtml(sc.client)}):</strong> ${escapeHtml(sc.trigger)}
        </div>

        <div class="slider-panel">
            <div class="slider-head">
                <label for="shiftSlider">Hours Shifted Into Revised Strategy (${sc.monthlyHours} hrs/mo retainer)</label>
                <span id="shiftSliderVal" style="color:var(--accent);">${state.shiftPct}% (${Math.round(sc.monthlyHours * state.shiftPct / 100)} hrs/mo)</span>
            </div>
            <input type="range" id="shiftSlider" min="15" max="85" step="5" value="${state.shiftPct}">
            <p style="font-size:0.76rem;color:var(--text-muted);margin:0.3rem 0 0;">
                Balance aggressive pivoting against keeping enough core hours to defend existing Page 1 rankings.
            </p>
        </div>
    `;
}
