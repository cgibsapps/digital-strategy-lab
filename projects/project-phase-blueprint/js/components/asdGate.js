import { CLIENT_ARCHETYPES, ASD_GATE_CHECKS } from '../data/blueprintData.js';
import { escapeHtml, buildBlueprintSummary } from '../utils/helpers.js';

export function renderAsdGate(container, state) {
    if (!container) return;
    const arch = CLIENT_ARCHETYPES[state.presetId] || CLIENT_ARCHETYPES.highTrafficLowLeads;
    const done = ASD_GATE_CHECKS.filter(g => state.gateChecks[g.id]).length;
    const pct = Math.round((done / ASD_GATE_CHECKS.length) * 100);
    const badgeClass = pct === 100 ? 'badge-green' : pct >= 60 ? 'badge-amber' : 'badge-red';

    const listHtml = ASD_GATE_CHECKS.map(g => `
        <label class="gate-item">
            <input type="checkbox" data-gate="${escapeHtml(g.id)}" ${state.gateChecks[g.id] ? 'checked' : ''}>
            <span>${escapeHtml(g.label)}</span>
        </label>
    `).join('');

    const briefText = buildBlueprintSummary({ archetype: arch, state });

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="asdGateHeading" class="panel-title">3. Associate Director (AsD) Goal-Approval Gate &amp; Export Preview</h2>
            <span class="badge ${badgeClass}">${done}/${ASD_GATE_CHECKS.length} Approved (${pct}%)</span>
        </div>

        <div class="asd-grid">
            <div>
                <p style="font-size:0.83rem;color:var(--text-muted);margin:0 0 0.75rem;">
                    All client goals must be grounded in GA4, CRM, SEMrush, and Ahrefs data and approved by your Associate Director before presenting to the client together.
                </p>
                <div class="gate-progress-bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
                    <div class="gate-progress-fill ${pct === 100 ? 'done' : ''}" style="width:${pct}%;"></div>
                </div>
                <p style="font-size:0.78rem;font-weight:600;color:${pct === 100 ? 'var(--success)' : 'var(--text-muted)'};margin:0 0 0.85rem;">
                    ${pct === 100 ? '✓ Cleared to present goals jointly with Associate Director!' : 'Complete remaining data & AsD sign-off checks before client presentation.'}
                </p>
                <div class="gate-list">${listHtml}</div>
            </div>

            <div>
                <span class="field-label">Live Kickoff Blueprint Preview</span>
                <pre class="output-pre" style="max-height:310px;overflow-y:auto;">${escapeHtml(briefText)}</pre>
            </div>
        </div>
    `;
}
