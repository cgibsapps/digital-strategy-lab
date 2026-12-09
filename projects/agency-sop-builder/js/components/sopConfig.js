import { SOP_PLAYBOOKS } from '../data/sopPlaybooks.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderSopConfig(container, state) {
    if (!container) return;

    const chips = Object.values(SOP_PLAYBOOKS).map(pb => `
        <button type="button" class="chip-btn" data-pb="${escapeHtml(pb.id)}" aria-pressed="${state.playbookId === pb.id ? 'true' : 'false'}">${escapeHtml(pb.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="sopCfgHeading" class="panel-title">1. Choose Playbook &amp; Customize Agency / Client Stack</h2>
            <button type="button" class="btn-ghost" data-action="reset-sop">Reset Defaults</button>
        </div>

        <div class="playbook-chips" role="group" aria-label="WordPress SOP playbooks">
            ${chips}
        </div>

        <div class="vars-grid">
            <div>
                <label class="field-label" for="sopAgency">Agency Name</label>
                <input id="sopAgency" class="field-input" data-var="agencyName" value="${escapeHtml(state.vars.agencyName)}">
            </div>
            <div>
                <label class="field-label" for="sopClient">Client Name</label>
                <input id="sopClient" class="field-input" data-var="clientName" value="${escapeHtml(state.vars.clientName)}">
            </div>
            <div>
                <label class="field-label" for="sopDomain">Client Domain</label>
                <input id="sopDomain" class="field-input" data-var="domain" value="${escapeHtml(state.vars.domain)}">
            </div>
            <div>
                <label class="field-label" for="sopHost">Hosting Provider</label>
                <input id="sopHost" class="field-input" data-var="hostName" value="${escapeHtml(state.vars.hostName)}">
            </div>
        </div>
    `;
}
