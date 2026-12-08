import { escapeHtml, getReadinessStats, buildInternalBrief, buildClientIntroEmail } from '../utils/helpers.js';

export function renderHandoffPreview(container, state) {
    if (!container) return;

    const stats = getReadinessStats(state.data.checks);
    const badgeClass = stats.level === 'high' ? 'badge-green' : stats.level === 'mid' ? 'badge-amber' : 'badge-red';
    const docText = state.activeTab === 'internal'
        ? buildInternalBrief(state.data)
        : buildClientIntroEmail(state.data);

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="handoffPreviewHeading" class="panel-title">2. Ready-to-Send Handoff Kit</h2>
            <span class="badge ${badgeClass}">${stats.pct}% Handoff Ready</span>
        </div>

        <div class="readiness-bar-wrap">
            <div class="readiness-head">
                <span>Transition Safety Gate</span>
                <span>${stats.completed} / ${stats.total} checks complete</span>
            </div>
            <div class="readiness-track" role="progressbar" aria-valuenow="${stats.pct}" aria-valuemin="0" aria-valuemax="100">
                <div class="readiness-fill ${stats.level}" style="width:${stats.pct}%;"></div>
            </div>
            ${stats.missing.length
                ? `<p style="font-size:0.77rem;color:var(--text-muted);margin:0.4rem 0 0;">Still open: ${escapeHtml(stats.missing.join(' • '))}</p>`
                : `<p style="font-size:0.77rem;color:var(--success);margin:0.4rem 0 0;font-weight:600;">All transition safeguards verified — clear to notify client!</p>`}
        </div>

        <div class="tab-strip" role="group" aria-label="Handoff document output">
            <button type="button" class="chip-btn" data-tab="internal" aria-pressed="${state.activeTab === 'internal' ? 'true' : 'false'}">1-Page Internal Brief</button>
            <button type="button" class="chip-btn" data-tab="client" aria-pressed="${state.activeTab === 'client' ? 'true' : 'false'}">Client Intro Email</button>
        </div>

        <pre class="output-pre">${escapeHtml(docText)}</pre>

        <div class="action-bar">
            <button type="button" class="btn-primary" id="copyHandoffBtn">Copy Active Document</button>
            <button type="button" class="btn-secondary" id="copyBothHandoffBtn">Copy Both Brief + Email</button>
        </div>
    `;
}
