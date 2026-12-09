import { CAMPAIGN_PRESETS } from '../data/campaignPresets.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderCgCompare(container, state) {
    if (!container) return;
    const p = CAMPAIGN_PRESETS[state.presetId] || CAMPAIGN_PRESETS.cloudAgentOverhead;

    const modes = [
        { id: 'both', label: 'Compare Side-by-Side' },
        { id: 'mql', label: 'Old MQL Trap' },
        { id: 'cgen', label: 'Customer Generation Playbook' }
    ];

    const modeBtns = modes.map(m => `
        <button type="button" class="chip-btn" data-view="${escapeHtml(m.id)}" aria-pressed="${state.viewMode === m.id ? 'true' : 'false'}">${escapeHtml(m.label)}</button>
    `).join('');

    const showMql = state.viewMode === 'both' || state.viewMode === 'mql';
    const showCgen = state.viewMode === 'both' || state.viewMode === 'cgen';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="cgCompareHeading" class="panel-title">2. Old MQL Trap vs. Customer Generation</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;" role="group" aria-label="Playbook display mode">
                ${modeBtns}
            </div>
        </div>

        <div class="playbook-grid ${state.viewMode !== 'both' ? 'single-col' : ''}">
            ${showMql ? `
                <article class="playbook-card mql">
                    <span class="badge badge-red">Avoid: Legacy MQL Chasing</span>
                    <h3>${escapeHtml(p.oldMql.headline)}</h3>
                    <ul class="playbook-points">
                        ${p.oldMql.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
                    </ul>
                    <div class="outcome-strip">${escapeHtml(p.oldMql.outcome)}</div>
                </article>
            ` : ''}

            ${showCgen ? `
                <article class="playbook-card cgen">
                    <span class="badge badge-green">Directive Best Practice: Customer Generation</span>
                    <h3>${escapeHtml(p.cgen.headline)}</h3>
                    <ul class="playbook-points">
                        ${p.cgen.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
                    </ul>
                    <div class="outcome-strip">${escapeHtml(p.cgen.outcome)}</div>
                </article>
            ` : ''}
        </div>
    `;
}
