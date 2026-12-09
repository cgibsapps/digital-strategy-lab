import { ANCHOR_CAMPAIGNS, CHANNELS } from '../data/multiplierData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderMultConfig(container, state) {
    if (!container) return;

    const anchorBtns = Object.values(ANCHOR_CAMPAIGNS).map(a => `
        <button
            type="button"
            class="chip-btn"
            data-anchor="${escapeHtml(a.id)}"
            aria-pressed="${state.anchorId === a.id ? 'true' : 'false'}"
        >${escapeHtml(a.label)}</button>
    `).join('');

    const channelChecks = CHANNELS.map(ch => `
        <label class="ch-check">
            <input type="checkbox" data-channel="${escapeHtml(ch.id)}" ${state.activeChannels[ch.id] ? 'checked' : ''}>
            <span>${escapeHtml(ch.label)}</span>
        </label>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="multConfigHeading" class="panel-title">1. Choose Anchor Content Hub &amp; Active Divisions</h2>
            <button type="button" class="btn-ghost" data-action="reset-mult">Enable All Channels</button>
        </div>

        <div class="anchor-row" role="group" aria-label="Anchor SEO campaign formats">
            ${anchorBtns}
        </div>

        <div class="channels-toggle-box">
            <span class="field-label" style="margin-bottom:0;">Active Client Channels (Unchecked Channels Automatically Surface as Cross-Sell Pitches)</span>
            <div class="channels-toggle-grid">
                ${channelChecks}
            </div>
        </div>
    `;
}
