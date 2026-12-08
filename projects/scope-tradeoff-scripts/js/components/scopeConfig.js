import { ASK_TYPES, BANDWIDTH_LEVELS, CLIENT_MOODS } from '../data/scopeData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderScopeConfig(container, state) {
    if (!container) return;

    const askBtns = Object.values(ASK_TYPES).map(a => `
        <button type="button" class="chip-btn" data-ask="${escapeHtml(a.id)}" aria-pressed="${state.askType === a.id ? 'true' : 'false'}">${escapeHtml(a.label)}</button>
    `).join('');

    const bwBtns = BANDWIDTH_LEVELS.map(b => `
        <button type="button" class="chip-btn" data-bw="${escapeHtml(b.id)}" aria-pressed="${state.bandwidth === b.id ? 'true' : 'false'}">${escapeHtml(b.label)}</button>
    `).join('');

    const moodBtns = CLIENT_MOODS.map(m => `
        <button type="button" class="chip-btn" data-mood="${escapeHtml(m.id)}" aria-pressed="${state.mood === m.id ? 'true' : 'false'}">${escapeHtml(m.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="scopeConfigHeading" class="panel-title">1. Describe the Unplanned Slack Request</h2>
            <button type="button" class="btn-ghost" data-action="reset-scope">Reset Defaults</button>
        </div>

        <div class="chip-group-row" role="group" aria-label="Request type">
            <span class="chip-group-label">Request Type</span>
            ${askBtns}
        </div>

        <div class="chip-group-row" role="group" aria-label="Remaining monthly bandwidth">
            <span class="chip-group-label">Retainer Bandwidth</span>
            ${bwBtns}
        </div>

        <div class="chip-group-row" role="group" aria-label="Client sentiment" style="margin-bottom:1.1rem;">
            <span class="chip-group-label">Client Sentiment</span>
            ${moodBtns}
        </div>

        <div class="input-row">
            <div>
                <label class="field-label" for="scPoc">Client First Name</label>
                <input id="scPoc" class="field-input" data-field="pocName" value="${escapeHtml(state.pocName)}">
            </div>
            <div>
                <label class="field-label" for="scAsk">Specific Extra Request</label>
                <input id="scAsk" class="field-input" data-field="askText" value="${escapeHtml(state.askText)}">
            </div>
            <div>
                <label class="field-label" for="scSwap">Planned Deliverable to Protect / Swap</label>
                <input id="scSwap" class="field-input" data-field="swapDeliverable" value="${escapeHtml(state.swapDeliverable)}">
            </div>
        </div>
    `;
}
