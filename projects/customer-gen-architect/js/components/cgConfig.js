import { CAMPAIGN_PRESETS } from '../data/campaignPresets.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderCgConfig(container, state) {
    if (!container) return;

    const presetBtns = Object.values(CAMPAIGN_PRESETS).map(p => `
        <button
            type="button"
            class="chip-btn"
            data-preset="${escapeHtml(p.id)}"
            aria-pressed="${state.presetId === p.id ? 'true' : 'false'}"
        >${escapeHtml(p.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="cgConfigHeading" class="panel-title">1. Anchor Ideation on Buyer Pain &amp; Competitor Flaws</h2>
            <button type="button" class="btn-ghost" data-action="reset-cg">Reset Sample</button>
        </div>

        <div class="chip-bar" role="group" aria-label="B2B buyer insight presets">
            ${presetBtns}
        </div>

        <div class="insight-grid">
            <div>
                <label class="field-label" for="cgIcp">Target ICP</label>
                <input id="cgIcp" class="field-input" data-field="icp" value="${escapeHtml(state.icp)}">
            </div>
            <div>
                <label class="field-label" for="cgPain">Buyer Pain Point</label>
                <textarea id="cgPain" class="field-textarea" rows="2" data-field="painPoint">${escapeHtml(state.painPoint)}</textarea>
            </div>
            <div>
                <label class="field-label" for="cgFlaw">Competitor Weakness</label>
                <textarea id="cgFlaw" class="field-textarea" rows="2" data-field="competitorFlaw">${escapeHtml(state.competitorFlaw)}</textarea>
            </div>
        </div>
    `;
}
