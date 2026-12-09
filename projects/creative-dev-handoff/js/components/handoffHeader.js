import { HANDOFF_CHECKS } from '../data/handoffChecks.js';

export function renderHandoffHeader(container, readyMap) {
    if (!container) return;

    const total = HANDOFF_CHECKS.length;
    const done = HANDOFF_CHECKS.filter(c => readyMap[c.id]).length;
    const pct = Math.round((done / total) * 100);
    const level = pct === 100 ? 'high' : pct >= 55 ? 'mid' : 'low';
    const badgeClass = pct === 100 ? 'badge-green' : pct >= 55 ? 'badge-amber' : 'badge-red';

    container.innerHTML = `
        <div class="panel-title-row" style="margin-bottom:0.5rem;">
            <div>
                <h2 id="hoScoreHeading" class="panel-title">Handoff Readiness Score: ${done} / ${total} (${pct}%)</h2>
            </div>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
                <span class="badge ${badgeClass}">${pct === 100 ? '100% Cleared for Dev' : 'Pre-Build Review Open'}</span>
                <button type="button" class="btn-secondary" data-action="approve-all">Approve All 7 Specs</button>
                <button type="button" class="btn-ghost" data-action="reset-all">Reset</button>
                <button type="button" class="btn-primary" id="copySpecBtn">Copy Handoff Spec Sheet</button>
            </div>
        </div>
        <div class="meter-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
            <div class="meter-fill ${level}" style="width:${pct}%;"></div>
        </div>
    `;
}
