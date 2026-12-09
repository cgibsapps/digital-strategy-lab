import { INCIDENT_SCENARIOS } from '../data/incidents.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderEscalationConfig(container, state) {
    if (!container) return;
    const inc = INCIDENT_SCENARIOS[state.incidentId] || INCIDENT_SCENARIOS.givingFormEmbed;
    const badgeClass = inc.severity === 'p1' ? 'badge-red' : inc.severity === 'p2' ? 'badge-amber' : 'badge-green';

    const chips = Object.values(INCIDENT_SCENARIOS).map(item => `
        <button type="button" class="chip-btn" data-incident="${escapeHtml(item.id)}" aria-pressed="${state.incidentId === item.id ? 'true' : 'false'}">${escapeHtml(item.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="escConfigHeading" class="panel-title">1. Diagnose Ownership &amp; Capture Incident Details</h2>
            <button type="button" class="btn-ghost" data-action="reset-inc">Reset Sample</button>
        </div>

        <div class="incident-chips" role="group" aria-label="Common institutional web incidents">
            ${chips}
        </div>

        <div class="routing-banner sev-${escapeHtml(inc.severity)}">
            <div>
                <p class="routing-title">Ownership Lane: ${escapeHtml(inc.ownerLane)}</p>
                <p class="routing-desc">${escapeHtml(inc.ownerSummary)}</p>
            </div>
            <span class="badge ${badgeClass}">${escapeHtml(inc.severityLabel)}</span>
        </div>

        <div class="details-grid">
            <div>
                <label class="field-label" for="incUrl">Affected URL</label>
                <input id="incUrl" class="field-input" data-field="url" value="${escapeHtml(state.url)}">
            </div>
            <div>
                <label class="field-label" for="incEnv">Device / Browser Context</label>
                <input id="incEnv" class="field-input" data-field="browserEnv" value="${escapeHtml(state.browserEnv)}">
            </div>
            <div>
                <label class="field-label" for="incSymp">Observed Symptom</label>
                <textarea id="incSymp" class="field-textarea" rows="2" data-field="symptom">${escapeHtml(state.symptom)}</textarea>
            </div>
            <div>
                <label class="field-label" for="incWork">Temporary Donor / Alumni Workaround</label>
                <textarea id="incWork" class="field-textarea" rows="2" data-field="workaround">${escapeHtml(state.workaround)}</textarea>
            </div>
        </div>
    `;
}
