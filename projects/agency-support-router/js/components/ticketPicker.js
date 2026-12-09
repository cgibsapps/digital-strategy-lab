import { SUPPORT_CASES } from '../data/supportCases.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderTicketPicker(container, state) {
    if (!container) return;
    const c = SUPPORT_CASES[state.caseId] || SUPPORT_CASES.formDown;

    const chips = Object.values(SUPPORT_CASES).map(item => `
        <button type="button" class="chip-btn" data-case="${escapeHtml(item.id)}" aria-pressed="${state.caseId === item.id ? 'true' : 'false'}">${escapeHtml(item.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="pickerHeading" class="panel-title">1. Incoming Client Support Email</h2>
            <button type="button" class="btn-ghost" data-action="reset-case">Reset Message</button>
        </div>

        <div class="email-chips" role="group" aria-label="Common vague client support emails">
            ${chips}
        </div>

        <div class="vague-email-box">
            <div class="vague-from">From: ${escapeHtml(c.sender)} &bull; Account: ${escapeHtml(c.clientName)}</div>
            <label for="rawEmailInput" class="sr-only">Editable client support email</label>
            <textarea id="rawEmailInput" class="field-textarea" rows="2">${escapeHtml(state.customEmail)}</textarea>
        </div>

        <div class="triage-strip">
            <div class="triage-tile">
                <div class="triage-lbl">Diagnosed Layer</div>
                <div class="triage-val">${escapeHtml(c.techLayer)}</div>
            </div>
            <div class="triage-tile">
                <div class="triage-lbl">Priority Tier</div>
                <div class="triage-val"><span class="badge ${escapeHtml(c.priorityClass)}">${escapeHtml(c.priority)}</span></div>
            </div>
            <div class="triage-tile">
                <div class="triage-lbl">Scope Ruling</div>
                <div class="triage-val">${escapeHtml(c.scopeRuling)}</div>
            </div>
            <div class="triage-tile">
                <div class="triage-lbl">Est. Effort</div>
                <div class="triage-val">${escapeHtml(c.effort)}</div>
            </div>
        </div>
    `;
}
