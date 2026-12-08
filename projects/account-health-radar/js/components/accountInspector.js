import { POC_LABELS, SLACK_LABELS } from '../data/accounts.js';
import { escapeHtml, formatCurrency, buildActionMemo } from '../utils/helpers.js';

export function renderAccountInspector(container, evalAcc) {
    if (!container || !evalAcc) return;

    const badgeClass = evalAcc.status === 'red' ? 'badge-red' : evalAcc.status === 'amber' ? 'badge-amber' : 'badge-green';

    const signalsHtml = evalAcc.signals.map(sig => `
        <span class="badge badge-${escapeHtml(sig.type)}">${escapeHtml(sig.text)}</span>
    `).join('');

    const stepsHtml = evalAcc.playbook.steps.map(step => `<li>${escapeHtml(step)}</li>`).join('');

    const pocOptions = Object.entries(POC_LABELS).map(([val, label]) => `
        <option value="${escapeHtml(val)}" ${evalAcc.pocStatus === val ? 'selected' : ''}>${escapeHtml(label)}</option>
    `).join('');

    const slackOptions = Object.entries(SLACK_LABELS).map(([val, label]) => `
        <option value="${escapeHtml(val)}" ${evalAcc.slackHealth === val ? 'selected' : ''}>${escapeHtml(label)}</option>
    `).join('');

    const memoText = buildActionMemo(evalAcc);

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="inspectorHeading" class="panel-title">3. Account Simulator &mdash; ${escapeHtml(evalAcc.name)}</h2>
                <p style="font-size:0.8rem;color:var(--text-muted);margin:0.2rem 0 0;">
                    ${escapeHtml(evalAcc.vertical)} &bull; ${formatCurrency(evalAcc.mrr)}/mo &bull; Services: ${escapeHtml(evalAcc.services.join(', '))}
                </p>
            </div>
            <span class="badge ${badgeClass}">${escapeHtml(evalAcc.statusLabel)}</span>
        </div>

        <div class="signals-list" aria-label="Detected account health signals">
            ${signalsHtml}
        </div>

        <div class="sim-controls-grid" aria-label="Simulate live account changes">
            <div class="sim-field">
                <label for="nsmSlider">
                    <span>NSM Goal Attainment</span>
                    <span id="nsmSliderVal">${evalAcc.nsmAttainment}%</span>
                </label>
                <input type="range" id="nsmSlider" data-sim="nsmAttainment" min="45" max="135" step="1" value="${evalAcc.nsmAttainment}">
            </div>

            <div class="sim-field">
                <label for="csatSlider">
                    <span>CSAT Score (1.0–5.0)</span>
                    <span id="csatSliderVal">${evalAcc.csat.toFixed(1)}</span>
                </label>
                <input type="range" id="csatSlider" data-sim="csat" min="2.5" max="5.0" step="0.1" value="${evalAcc.csat}">
            </div>

            <div class="sim-field">
                <label for="pocSelect">Primary Contact Status</label>
                <select id="pocSelect" data-sim="pocStatus">
                    ${pocOptions}
                </select>
            </div>

            <div class="sim-field">
                <label for="slackSelect">Shared Slack Engagement</label>
                <select id="slackSelect" data-sim="slackHealth">
                    ${slackOptions}
                </select>
            </div>
        </div>

        <div class="playbook-box status-${escapeHtml(evalAcc.status)}">
            <p class="playbook-eyebrow">${escapeHtml(evalAcc.playbook.type)}</p>
            <h3 class="playbook-title">${escapeHtml(evalAcc.playbook.title)}</h3>
            <p class="playbook-summary">${escapeHtml(evalAcc.playbook.summary)}</p>
            <ol class="playbook-steps">${stepsHtml}</ol>
        </div>

        <div class="panel-title-row" style="margin-bottom:0.55rem;">
            <span style="font-size:0.82rem;font-weight:700;color:var(--text-primary);">Ready-to-Send Leadership / Growth Memo</span>
            <button type="button" class="btn-primary" id="copyActionBriefBtn">Copy Action Brief</button>
        </div>
        <pre class="script-preview">${escapeHtml(memoText)}</pre>
    `;
}
