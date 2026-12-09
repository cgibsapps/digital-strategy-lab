import { CAMPAIGN_PRESETS } from '../data/campaignPresets.js';
import { escapeHtml, buildThreeCampaignAssets } from '../utils/helpers.js';

export function renderCgAssets(container, state) {
    if (!container) return;
    const preset = CAMPAIGN_PRESETS[state.presetId] || CAMPAIGN_PRESETS.cloudAgentOverhead;
    const assets = buildThreeCampaignAssets(state);

    const cardsHtml = assets.map(a => `
        <article class="asset-card">
            <span class="badge badge-blue">${escapeHtml(a.stage)}</span>
            <h3>${escapeHtml(a.title)}</h3>
            <p><strong>Format:</strong> ${escapeHtml(a.format)}</p>
            <p>${escapeHtml(a.angle)}</p>
            <div class="asset-meta">
                <div><strong>Owners:</strong> ${escapeHtml(a.owner)}</div>
                <div style="margin-top:0.2rem;"><strong>KPI:</strong> ${escapeHtml(a.kpi)}</div>
            </div>
        </article>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="cgAssetsHeading" class="panel-title">3. Multi-Asset Campaign Pack: ${escapeHtml(preset.campaignName)}</h2>
            </div>
            <button type="button" class="btn-primary" id="copyCampaignBriefBtn">Copy Campaign &amp; Creative Brief</button>
        </div>

        <div class="assets-grid">
            ${cardsHtml}
        </div>
    `;
}
