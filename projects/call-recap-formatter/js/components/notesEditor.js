import { CALL_PRESETS } from '../data/presets.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderNotesEditor(container, state) {
    if (!container) return;

    const presetButtons = Object.values(CALL_PRESETS).map(p => `
        <button
            type="button"
            class="chip-btn"
            data-preset="${escapeHtml(p.id)}"
            aria-pressed="${state.presetId === p.id ? 'true' : 'false'}"
        >${escapeHtml(p.label)}</button>
    `).join('');

    const actionRows = state.data.actions.map((item, idx) => `
        <div class="action-row" data-action-idx="${idx}">
            <input
                type="text"
                class="field-input"
                aria-label="Action item description ${idx + 1}"
                placeholder="Action item..."
                data-action-field="task"
                data-idx="${idx}"
                value="${escapeHtml(item.task)}"
            >
            <input
                type="text"
                class="field-input"
                aria-label="Owner ${idx + 1}"
                placeholder="Owner"
                data-action-field="owner"
                data-idx="${idx}"
                value="${escapeHtml(item.owner)}"
            >
            <input
                type="text"
                class="field-input"
                aria-label="Due date ${idx + 1}"
                placeholder="Due date"
                data-action-field="due"
                data-idx="${idx}"
                value="${escapeHtml(item.due)}"
            >
            <button type="button" class="remove-btn" data-remove-idx="${idx}" aria-label="Remove action item ${idx + 1}">&times;</button>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="notesHeading" class="panel-title">1. Quick Rough Call Notes</h2>
            <button type="button" class="btn-ghost" data-action="reset-preset">Reset Sample</button>
        </div>

        <div class="preset-row" role="group" aria-label="Meeting type presets">
            ${presetButtons}
        </div>

        <div class="meta-grid">
            <div>
                <label class="field-label" for="clientNameInput">Client Account</label>
                <input id="clientNameInput" class="field-input" data-field="clientName" value="${escapeHtml(state.data.clientName)}">
            </div>
            <div>
                <label class="field-label" for="pocNameInput">Main Contact First Name</label>
                <input id="pocNameInput" class="field-input" data-field="pocName" value="${escapeHtml(state.data.pocName)}">
            </div>
        </div>

        <div class="meta-grid">
            <div>
                <label class="field-label" for="callDateInput">Meeting Date</label>
                <input id="callDateInput" class="field-input" data-field="callDate" value="${escapeHtml(state.data.callDate)}">
            </div>
            <div>
                <label class="field-label" for="nsmStatusInput">NSM / Goal Pacing</label>
                <input id="nsmStatusInput" class="field-input" data-field="nsmStatus" value="${escapeHtml(state.data.nsmStatus)}">
            </div>
        </div>

        <div class="form-block">
            <label class="field-label" for="winsInput">Wins &amp; Deliverables Shipped (one per line)</label>
            <textarea id="winsInput" class="field-textarea" rows="3" data-field="wins">${escapeHtml(state.data.wins)}</textarea>
        </div>

        <div class="form-block">
            <label class="field-label" for="blockersInput">Blockers or Waiting-On Items (one per line)</label>
            <textarea id="blockersInput" class="field-textarea" rows="2" data-field="blockers">${escapeHtml(state.data.blockers)}</textarea>
        </div>

        <div class="form-block">
            <label class="field-label" for="nextFocusInput">Next 14-Day Sprint Focus</label>
            <input id="nextFocusInput" class="field-input" data-field="nextFocus" value="${escapeHtml(state.data.nextFocus)}">
        </div>

        <div class="form-block" style="margin-bottom:0;">
            <div class="action-items-header">
                <span class="field-label" style="margin-bottom:0;">Action Items (Task &bull; Owner &bull; Due Date)</span>
                <button type="button" class="btn-secondary" data-action="add-item">+ Add Action Item</button>
            </div>
            <div id="actionItemsList">
                ${actionRows}
            </div>
        </div>
    `;
}
