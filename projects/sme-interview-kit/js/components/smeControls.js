import { SME_ROLES, FUNNEL_STAGES } from '../data/smeTemplates.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderSmeControls(container, state) {
    if (!container) return;

    const roleBtns = Object.values(SME_ROLES).map(r => `
        <button
            type="button"
            class="chip-btn"
            data-role="${escapeHtml(r.id)}"
            aria-pressed="${state.roleId === r.id ? 'true' : 'false'}"
        >${escapeHtml(r.label)}</button>
    `).join('');

    const stageBtns = FUNNEL_STAGES.map(s => `
        <button
            type="button"
            class="chip-btn"
            data-stage="${escapeHtml(s.id)}"
            aria-pressed="${state.stage === s.id ? 'true' : 'false'}"
        >${escapeHtml(s.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="smeControlsHeading" class="panel-title">1. Configure Topic &amp; Expert</h2>
            <button type="button" class="btn-ghost" data-action="reset-sme">Reset Defaults</button>
        </div>

        <div class="controls-top-grid">
            <div>
                <label class="field-label" for="topicInput">Article / Page Topic</label>
                <input id="topicInput" class="field-input" data-field="topic" value="${escapeHtml(state.topic)}" placeholder="e.g., Agentless Cloud Security vs. Legacy Agents">
            </div>
            <div>
                <label class="field-label" for="smeNameInput">Expert First Name</label>
                <input id="smeNameInput" class="field-input" data-field="smeName" value="${escapeHtml(state.smeName)}" placeholder="e.g., Jordan">
            </div>
            <div>
                <label class="field-label" for="deadlineInput">Target Review Deadline</label>
                <input id="deadlineInput" class="field-input" data-field="deadline" value="${escapeHtml(state.deadline)}" placeholder="e.g., Thursday">
            </div>
        </div>

        <div class="chip-row" role="group" aria-label="Expert Role">
            <span class="chip-row-label">Expert Role</span>
            ${roleBtns}
        </div>

        <div class="chip-row" role="group" aria-label="Buyer Funnel Stage">
            <span class="chip-row-label">Content Stage</span>
            ${stageBtns}
        </div>
    `;
}
