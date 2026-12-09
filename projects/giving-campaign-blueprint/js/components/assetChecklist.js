import { escapeHtml } from '../utils/helpers.js';

export function renderAssetChecklist(container, { campaign, checkedAssets }) {
    if (!container || !campaign) return;

    const done = campaign.assets.filter(a => checkedAssets[a.id]).length;
    const total = campaign.assets.length;

    const cardsHtml = campaign.assets.map(a => `
        <label class="asset-check-card">
            <input type="checkbox" data-asset-id="${escapeHtml(a.id)}" ${checkedAssets[a.id] ? 'checked' : ''}>
            <span>
                <span class="asset-dept">${escapeHtml(a.dept)}</span>
                ${escapeHtml(a.item)}
            </span>
        </label>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="assetHead" class="panel-title">3. Cross-Department Asset Sourcing Checklist (${done}/${total} Gathered)</h2>
                <p style="font-size:0.8rem;color:var(--text-muted);margin:0.2rem 0 0;">Request photos, quotes, and verified fund links from campus partners 3&ndash;4 weeks before launch so builds never stall.</p>
            </div>
            <button type="button" class="btn-primary" id="copyCampaignBpBtn">Copy Campaign Blueprint &amp; Asset Request</button>
        </div>

        <div class="asset-grid">
            ${cardsHtml}
        </div>
    `;
}
