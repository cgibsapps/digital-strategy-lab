import { escapeHtml } from '../utils/helpers.js';

export function renderCommsGenerator(container, scenario) {
    if (!container || !scenario) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="commsHeading" class="panel-title">Proactive Client Communication &amp; Export Kit</h2>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
                <button type="button" class="btn-primary" id="copySlackBtn">Copy Bi-Weekly Slack Update</button>
                <button type="button" class="btn-secondary" id="copyQbrBtn">Copy Executive QBR Summary</button>
            </div>
        </div>

        <div class="comms-grid">
            <div>
                <p style="font-size:0.78rem;font-weight:700;text-transform:uppercase;color:var(--text-muted);margin:0 0 0.45rem;">
                    Ready-to-Send Shared Slack Channel Message (#client-growth)
                </p>
                <div class="slack-mock">${escapeHtml(scenario.slackUpdate)}</div>
            </div>

            <div class="cadence-box">
                <p style="font-size:0.78rem;font-weight:700;text-transform:uppercase;color:var(--accent);margin:0;">
                    Account Strategist Reporting Cadence
                </p>
                <ul class="cadence-list">
                    <li><strong>Weekly Slack Pulse:</strong> Ship finished deliverables as they are completed instead of holding everything for calls.</li>
                    <li><strong>Bi-Weekly Client Call:</strong> Lead with NSM progress, live Asana blockers, and the next 14-day sprint priorities.</li>
                    <li><strong>Monthly Report:</strong> Tie GA4, Search Console, and SEMrush trends directly to CRM pipeline conversion.</li>
                    <li><strong>Quarterly &amp; Bi-Annual Reviews:</strong> Zoom out to unit economics, Share of SERP gains, and budget expansion.</li>
                </ul>
            </div>
        </div>
    `;
}
