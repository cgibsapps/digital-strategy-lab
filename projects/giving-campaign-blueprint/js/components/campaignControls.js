import { CAMPAIGNS } from '../data/campaigns.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderCampaignControls(container, state) {
    if (!container) return;

    const campBtns = Object.values(CAMPAIGNS).map(c => `
        <button type="button" class="chip-btn" data-campaign="${escapeHtml(c.id)}" aria-pressed="${state.campaignId === c.id ? 'true' : 'false'}">${escapeHtml(c.label)}</button>
    `).join('');

    container.innerHTML = `
        <h2 id="campCtrlHeading" class="sr-only">Choose campaign and layout mode</h2>
        <div class="toolbar-stack">
            <div class="toolbar-line" role="group" aria-label="Advancement campaign presets">
                <span class="toolbar-lbl">Campaign Type</span>
                ${campBtns}
            </div>
            <div class="toolbar-line" role="group" aria-label="Page layout comparison mode">
                <span class="toolbar-lbl">Page Approach</span>
                <button type="button" class="chip-btn" data-view="before" aria-pressed="${state.viewMode === 'before' ? 'true' : 'false'}">Standard Event Page (Before)</button>
                <button type="button" class="chip-btn" data-view="hub" aria-pressed="${state.viewMode === 'hub' ? 'true' : 'false'}">Donor Storytelling Hub (Upgraded)</button>
            </div>
        </div>
    `;
}
