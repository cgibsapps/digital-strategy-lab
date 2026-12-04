import { escapeHtml } from '../utils/helpers.js';

export function renderStrategistBar(container, funnelData) {
    if (!container || !funnelData) return;

    const stagesMarkup = funnelData.stages.map(stage => `
        <div class="funnel-stage-card">
            <span class="funnel-step-tag">${escapeHtml(stage.step)}</span>
            <h4>${escapeHtml(stage.title)}</h4>
            <p>${escapeHtml(stage.detail)}</p>
            <div class="funnel-kpi">
                <strong>Primary KPI:</strong> ${escapeHtml(stage.kpi)}
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="strat-bar-header">
            <div>
                <p class="strat-eyebrow">Strategist Mode Active &bull; Full-Funnel Architecture</p>
                <h3>How This Citizen-Science Widget Converts Casual Visitors Into Long-Term Supporters</h3>
            </div>
            <span class="strat-context-pill">${escapeHtml(funnelData.contextSummary)}</span>
        </div>
        <div class="funnel-grid">
            ${stagesMarkup}
        </div>
    `;
}