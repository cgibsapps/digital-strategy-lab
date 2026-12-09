import { INCIDENT_SCENARIOS } from '../data/incidents.js';
import { escapeHtml, buildVendorTicketText, buildLeadershipUpdateText } from '../utils/helpers.js';

export function renderDualOutputs(vendorContainer, execContainer, state) {
    const inc = INCIDENT_SCENARIOS[state.incidentId] || INCIDENT_SCENARIOS.givingFormEmbed;

    if (vendorContainer) {
        vendorContainer.innerHTML = `
            <div class="panel-title-row">
                <h2 id="vendorHead" class="panel-title">2A. Vendor / OUC Technical Ticket</h2>
                <button type="button" class="btn-primary" id="copyVendorTicketBtn">Copy Vendor Technical Ticket</button>
            </div>
            <p class="audience-note">Audience: External Drupal Vendor &amp; Central Comms (OUC) Engineers</p>
            <pre class="output-pre">${escapeHtml(buildVendorTicketText(inc, state))}</pre>
        `;
    }

    if (execContainer) {
        execContainer.innerHTML = `
            <div class="panel-title-row">
                <h2 id="execHead" class="panel-title">2B. Plain-English Leadership Update</h2>
                <button type="button" class="btn-primary" id="copyExecUpdateBtn">Copy Leadership Status Update</button>
            </div>
            <p class="audience-note">Audience: VP of Advancement, Annual Giving &amp; Event Directors</p>
            <pre class="output-pre">${escapeHtml(buildLeadershipUpdateText(inc, state))}</pre>
        `;
    }
}
