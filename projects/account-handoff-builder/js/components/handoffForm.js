import { HANDOFF_PRESETS, READINESS_CHECKS } from '../data/handoffPresets.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderHandoffForm(container, state) {
    if (!container) return;
    const d = state.data;

    const presetBtns = Object.values(HANDOFF_PRESETS).map(p => `
        <button
            type="button"
            class="chip-btn"
            data-preset="${escapeHtml(p.id)}"
            aria-pressed="${state.presetId === p.id ? 'true' : 'false'}"
        >${escapeHtml(p.label)}</button>
    `).join('');

    const checksHtml = READINESS_CHECKS.map(item => `
        <label class="check-item">
            <input type="checkbox" data-check="${escapeHtml(item.id)}" ${d.checks[item.id] ? 'checked' : ''}>
            <span>${escapeHtml(item.label)}</span>
        </label>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="handoffFormHeading" class="panel-title">1. Capture Account Context</h2>
            <button type="button" class="btn-ghost" data-action="reset-handoff">Reset Sample</button>
        </div>

        <div class="preset-strip" role="group" aria-label="Account transition presets">
            ${presetBtns}
        </div>

        <div class="two-col">
            <div>
                <label class="field-label" for="hClient">Client Name</label>
                <input id="hClient" class="field-input" data-field="clientName" value="${escapeHtml(d.clientName)}">
            </div>
            <div>
                <label class="field-label" for="hMrr">Retainer &amp; Scope</label>
                <input id="hMrr" class="field-input" data-field="mrr" value="${escapeHtml(d.mrr)}">
            </div>
        </div>

        <div class="two-col">
            <div>
                <label class="field-label" for="hOut">Outgoing Strategist</label>
                <input id="hOut" class="field-input" data-field="outgoingLead" value="${escapeHtml(d.outgoingLead)}">
            </div>
            <div>
                <label class="field-label" for="hIn">Incoming Strategist</label>
                <input id="hIn" class="field-input" data-field="incomingLead" value="${escapeHtml(d.incomingLead)}">
            </div>
        </div>

        <div class="field-group">
            <label class="field-label" for="hPoc">Primary Client Contact</label>
            <input id="hPoc" class="field-input" data-field="primaryPoc" value="${escapeHtml(d.primaryPoc)}">
        </div>

        <div class="field-group">
            <label class="field-label" for="hNsm">North Star Goal &amp; Current Pacing</label>
            <input id="hNsm" class="field-input" data-field="nsmGoal" value="${escapeHtml(d.nsmGoal)}">
        </div>

        <div class="field-group">
            <label class="field-label" for="hQuirks">Stakeholder Quirks &amp; Preferences</label>
            <textarea id="hQuirks" class="field-textarea" rows="2" data-field="stakeholderQuirks">${escapeHtml(d.stakeholderQuirks)}</textarea>
        </div>

        <div class="field-group">
            <label class="field-label" for="hLandmines">Active Landmines (Things Never to Repeat)</label>
            <textarea id="hLandmines" class="field-textarea" rows="2" data-field="landmines">${escapeHtml(d.landmines)}</textarea>
        </div>

        <div class="field-group">
            <label class="field-label" for="hNext30">Next 30-Day Committed Deliverables</label>
            <textarea id="hNext30" class="field-textarea" rows="3" data-field="next30Days">${escapeHtml(d.next30Days)}</textarea>
        </div>

        <div class="checklist-box">
            <span class="field-label" style="margin-bottom:0;">Transition Readiness Checklist</span>
            <div class="checklist-grid">
                ${checksHtml}
            </div>
        </div>
    `;
}
