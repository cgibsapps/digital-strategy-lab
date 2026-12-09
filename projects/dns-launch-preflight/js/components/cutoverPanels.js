import { CUTOVER_STEPS } from '../data/dnsData.js';
import { escapeHtml, buildClientLaunchNotice } from '../utils/helpers.js';

export function renderCutoverPanels(checkContainer, noticeContainer, state) {
    const done = CUTOVER_STEPS.filter(s => state.checks[s.id]).length;
    const total = CUTOVER_STEPS.length;
    const badgeClass = done === total ? 'badge-green' : done >= 4 ? 'badge-amber' : 'badge-red';

    if (checkContainer) {
        checkContainer.innerHTML = `
            <div class="panel-title-row">
                <h2 id="cutoverHead" class="panel-title">3. Staging-to-Live Cutover Sequence</h2>
                <span class="badge ${badgeClass}">${done} / ${total} Complete</span>
            </div>
            <div class="check-stack">
                ${CUTOVER_STEPS.map(step => `
                    <label class="cutover-item">
                        <input type="checkbox" data-step="${escapeHtml(step.id)}" ${state.checks[step.id] ? 'checked' : ''}>
                        <span>
                            <span class="phase-tag">${escapeHtml(step.phase)}</span>
                            ${escapeHtml(step.label)}
                        </span>
                    </label>
                `).join('')}
            </div>
            <div style="margin-top:0.9rem;">
                <button type="button" class="btn-secondary" id="copyRunbookBtn">Copy Dev Cutover Runbook</button>
            </div>
        `;
    }

    if (noticeContainer) {
        noticeContainer.innerHTML = `
            <div class="panel-title-row">
                <h2 id="noticeHead" class="panel-title">4. AE Client Launch Notice</h2>
                <button type="button" class="btn-primary" id="copyLaunchNoticeBtn">Copy Client Launch Notice</button>
            </div>
            <p style="font-size:0.81rem;color:var(--text-muted);margin:-0.35rem 0 0.8rem;">
                Jargon-free email an Account Executive can send the client 24 hours before DNS cutover.
            </p>
            <pre class="output-pre">${escapeHtml(buildClientLaunchNotice(state))}</pre>
        `;
    }
}
