import { SCOPING_FACTORS, CLIENT_PRESETS } from '../data/selectorData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderScopingControls(container, state) {
    if (!container) return;

    const presetBtns = Object.values(CLIENT_PRESETS).map(p => `
        <button type="button" class="chip-btn" data-preset="${escapeHtml(p.id)}" aria-pressed="${state.presetId === p.id ? 'true' : 'false'}">${escapeHtml(p.label)}</button>
    `).join('');

    const factorsHtml = SCOPING_FACTORS.map(fac => `
        <div class="factor-block">
            <span class="field-label">${escapeHtml(fac.label)}</span>
            <div class="factor-chips" role="group" aria-label="${escapeHtml(fac.label)}">
                ${fac.options.map(opt => `
                    <button
                        type="button"
                        class="chip-btn"
                        data-factor="${escapeHtml(fac.id)}"
                        data-val="${escapeHtml(opt.id)}"
                        aria-pressed="${state.factors[fac.id] === opt.id ? 'true' : 'false'}"
                    >${escapeHtml(opt.label)}</button>
                `).join('')}
            </div>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="scopingCtrlHeading" class="panel-title">1. Client Discovery Factors</h2>
            <button type="button" class="btn-ghost" data-action="reset-cms">Reset</button>
        </div>

        <div class="preset-strip" role="group" aria-label="Client scenario presets">
            ${presetBtns}
        </div>

        ${factorsHtml}
    `;
}
