import { CLICK_EVENTS, escapeHtml } from '../utils/journeyEngine.js';

export function renderJourneyControls(container, state) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="jCtrlHead" class="panel-title">1. Simulate Subscriber State &amp; Website Click Events</h2>
            <button type="button" class="btn-ghost" data-action="reset-journey">Reset Defaults</button>
        </div>

        <div class="profile-grid">
            <div>
                <label class="field-label" for="tierSelect">Subscriber Lifecycle Stage</label>
                <select id="tierSelect" class="field-select">
                    <option value="free" ${state.tier === 'free' ? 'selected' : ''}>Free Newsletter Reader</option>
                    <option value="paid" ${state.tier === 'paid' ? 'selected' : ''}>Paid Digital + Print Member</option>
                    <option value="renewal" ${state.tier === 'renewal' ? 'selected' : ''}>At-Risk Renewal (14 Days Left)</option>
                </select>
            </div>

            <div>
                <label class="field-label" for="capRange">Emails Sent Last 7 Days: <strong id="capVal" style="color:var(--accent);">${state.emailsLast7d}</strong> (Cap = 4)</label>
                <input id="capRange" type="range" min="0" max="6" step="1" value="${state.emailsLast7d}" style="width:100%;accent-color:var(--accent);">
            </div>

            <div style="font-size:0.78rem;color:var(--text-muted);padding-top:1.25rem;">
                Setting <strong>4+ emails in 7 days</strong> triggers automatic suppression on promo/batch sends (except Checkout Recovery).
            </div>
        </div>

        <span class="field-label">Toggle Real-Time Website Click Signals (From UTM Attribution)</span>
        <div class="events-row" role="group" aria-label="Simulated website click events">
            ${CLICK_EVENTS.map(ev => `
                <button type="button" class="chip-btn" data-event="${escapeHtml(ev.id)}" aria-pressed="${state.events.includes(ev.id) ? 'true' : 'false'}">${escapeHtml(ev.label)}</button>
            `).join('')}
        </div>
    `;
}

export function renderJourneyOutput(container, { state, res }) {
    if (!container || !res) return;

    const statusBadge = res.isSuppressed
        ? '<span class="badge badge-amber">SUPPRESSED BY FREQUENCY CAP (4+ Sends in 7d)</span>'
        : `<span class="badge badge-green">SEND CLEARED &bull; ${escapeHtml(res.priority)}</span>`;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="jOutHead" class="panel-title">2. Active Canvas Branch, Guardrails &amp; Live Liquid Output</h2>
            <button type="button" class="btn-primary" id="copyJourneyBtn">Copy Journey &amp; Liquid Spec</button>
        </div>

        <div class="journey-flow">
            <div class="flow-node is-active">
                <span class="badge badge-blue">Step 1: Trigger</span>
                <h3>Website Click Signal</h3>
                <div>${state.events.length ? escapeHtml(state.events.join(', ')) : 'Scheduled weekly batch'}</div>
            </div>
            <div class="flow-node ${res.isSuppressed ? 'is-suppressed' : 'is-active'}">
                <span class="badge ${res.isSuppressed ? 'badge-amber' : 'badge-green'}">Step 2: Guardrail</span>
                <h3>Frequency Cap Check</h3>
                <div>${res.isSuppressed ? 'Held back (4+ emails in 7d) to prevent list fatigue.' : `Passed (${state.emailsLast7d}/4 weekly cap).`}</div>
            </div>
            <div class="flow-node ${res.isSuppressed ? '' : 'is-active'}">
                <span class="badge badge-slate">Step 3: Branch</span>
                <h3>${escapeHtml(res.branchName)}</h3>
                <div>${escapeHtml(res.delay)}</div>
            </div>
            <div class="flow-node ${res.isSuppressed ? '' : 'is-active'}">
                <span class="badge badge-blue">Step 4: Attribution</span>
                <h3>UTM &amp; Targeting Loop</h3>
                <div><code>utm_campaign=${escapeHtml(res.utmCampaign)}</code></div>
            </div>
        </div>

        <div style="margin-bottom:0.9rem;">${statusBadge}</div>

        <div class="split-preview">
            <div class="rendered-email-box">
                <span class="field-label">Rendered Subscriber Experience</span>
                <div style="font-size:0.8rem;color:var(--text-muted);margin-bottom:0.45rem;"><strong>Subject:</strong> ${escapeHtml(res.subject)}</div>
                <h3 style="font-size:1.08rem;margin:0 0 0.4rem;color:var(--text-primary);">${escapeHtml(res.headline)}</h3>
                <p style="font-size:0.84rem;color:var(--text-muted);line-height:1.5;margin:0 0 0.85rem;">${escapeHtml(res.offerText)}</p>
                <span class="btn-primary" style="display:inline-block;pointer-events:none;font-size:0.8rem;">${escapeHtml(res.ctaLabel)}</span>
            </div>

            <div>
                <span class="field-label">Live Braze Liquid Personalization Logic</span>
                <pre class="liquid-pre">${escapeHtml(res.liquidCode)}</pre>
            </div>
        </div>
    `;
}
