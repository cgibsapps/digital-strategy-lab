import { evaluateIntake } from '../utils/triageLogic.js';
import { escapeHtml, buildPmTicket, buildStakeholderReply } from '../utils/helpers.js';

export function renderIntakeResult(container, state) {
    if (!container) return;

    const ev = evaluateIntake(state);
    const badgeClass = ev.status === 'green' ? 'badge-green' : ev.status === 'amber' ? 'badge-amber' : 'badge-red';
    const outputText = state.activeTab === 'ticket'
        ? buildPmTicket(state, ev)
        : buildStakeholderReply(state, ev);

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="intakeResultHeading" class="panel-title">2. Triage Decision &amp; Ready Outputs</h2>
            <span class="badge ${badgeClass}">${escapeHtml(ev.badge)}</span>
        </div>

        <div class="verdict-box st-${escapeHtml(ev.status)}">
            <h3>${escapeHtml(ev.title)}</h3>
            <p>${escapeHtml(ev.explanation)}</p>
        </div>

        <div class="sla-metrics">
            <div class="sla-card">
                <div class="sla-lbl">Requested vs. SLA</div>
                <div class="sla-val">${state.daysRequested}d / ${ev.typeObj.standardDays}d</div>
            </div>
            <div class="sla-card">
                <div class="sla-lbl">Assets Ready</div>
                <div class="sla-val">${ev.readyCount} / ${ev.applicableAssets.length}</div>
            </div>
            <div class="sla-card">
                <div class="sla-lbl">Realistic Delivery</div>
                <div class="sla-val">${ev.minRealisticDays} bus. days</div>
            </div>
        </div>

        ${ev.missingAssets.length ? `
            <div class="blockers-box">
                <strong>Missing Blockers Holding Production Clock:</strong>
                <ul>${ev.missingAssets.map(a => `<li>${escapeHtml(a.label)}</li>`).join('')}</ul>
            </div>
        ` : ''}

        <div class="tab-strip" role="group" aria-label="Output format tabs">
            <button type="button" class="chip-btn" data-tab="ticket" aria-pressed="${state.activeTab === 'ticket' ? 'true' : 'false'}">Project Management Ticket</button>
            <button type="button" class="chip-btn" data-tab="reply" aria-pressed="${state.activeTab === 'reply' ? 'true' : 'false'}">Polite Stakeholder Reply</button>
        </div>

        <pre class="output-pre">${escapeHtml(outputText)}</pre>

        <div class="export-bar">
            <button type="button" class="btn-primary" id="copyIntakeOutputBtn">Copy Active Output</button>
        </div>
    `;
}
