import { CLIENT_ARCHETYPES, STARTING_CONSTRAINTS } from '../data/blueprintData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderBlueprintConfig(container, state) {
    if (!container) return;

    const presetBtns = Object.values(CLIENT_ARCHETYPES).map(a => `
        <button
            type="button"
            class="chip-btn"
            data-preset="${escapeHtml(a.id)}"
            aria-pressed="${state.presetId === a.id ? 'true' : 'false'}"
        >${escapeHtml(a.label)}</button>
    `).join('');

    const constraintHtml = STARTING_CONSTRAINTS.map(c => `
        <label class="constraint-toggle">
            <input type="checkbox" data-constraint="${escapeHtml(c.id)}" ${state.constraints[c.id] ? 'checked' : ''}>
            <span>${escapeHtml(c.label)}</span>
        </label>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="bpConfigHeading" class="panel-title">1. Client Onboarding Archetype &amp; Constraints</h2>
            <button type="button" class="btn-ghost" data-action="reset-bp">Reset Preset</button>
        </div>

        <div class="preset-row" role="group" aria-label="Client onboarding archetypes">
            ${presetBtns}
        </div>

        <div class="client-meta-grid">
            <div>
                <label class="field-label" for="bpClient">Client Name</label>
                <input id="bpClient" class="field-input" data-field="clientName" value="${escapeHtml(state.clientName)}">
            </div>
            <div>
                <label class="field-label" for="bpAcv">Average Contract Value</label>
                <input id="bpAcv" class="field-input" data-field="acv" value="${escapeHtml(state.acv)}">
            </div>
            <div>
                <label class="field-label" for="bpNsm">Target North Star Metric (NSM)</label>
                <input id="bpNsm" class="field-input" data-field="nsmTarget" value="${escapeHtml(state.nsmTarget)}">
            </div>
        </div>

        <div class="constraints-box">
            <span class="field-label" style="margin-bottom:0;">Toggle Real-World Starting Constraints (Injects Custom Month 1&ndash;2 Tasks)</span>
            <div class="constraints-grid">
                ${constraintHtml}
            </div>
        </div>
    `;
}
