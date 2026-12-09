import { escapeHtml } from '../utils/helpers.js';

export function renderWireframeView(container, { campaign, viewMode, selectedModuleId }) {
    if (!container || !campaign) return;

    let bodyMarkup = '';
    if (viewMode === 'before') {
        bodyMarkup = `
            <div class="flat-flyer-box">
                <span class="badge badge-red" style="margin-bottom:0.5rem;">Typical Flat CMS Flyer</span>
                <h3>${escapeHtml(campaign.beforeFlyer.title)}</h3>
                <p>${escapeHtml(campaign.beforeFlyer.body)}</p>
                <div class="flat-issues">
                    <strong>Why Donors Bounce Here:</strong>
                    <ul>${campaign.beforeFlyer.flaws.map(f => `<li>${escapeHtml(f)}</li>`).join('')}</ul>
                </div>
            </div>
        `;
    } else {
        bodyMarkup = campaign.modules.map(mod => `
            <button
                type="button"
                class="wf-module-btn"
                data-module="${escapeHtml(mod.id)}"
                aria-pressed="${mod.id === selectedModuleId ? 'true' : 'false'}"
            >
                <div class="wf-mod-top">
                    <span class="wf-mod-title">${escapeHtml(mod.title)}</span>
                    <span class="badge badge-blue">${escapeHtml(mod.slot)}</span>
                </div>
                <p class="wf-mod-preview">${escapeHtml(mod.preview)}</p>
            </button>
        `).join('');
    }

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="wireframeHeading" class="panel-title">1. Interactive Page Wireframe</h2>
            <span class="badge ${viewMode === 'hub' ? 'badge-green' : 'badge-amber'}">
                ${viewMode === 'hub' ? 'Click Any Block to Inspect UX Logic' : 'Before Redesign'}
            </span>
        </div>

        <div class="wireframe-shell">
            <div class="browser-chrome">
                <span class="browser-dots" aria-hidden="true"><span></span><span></span><span></span></span>
                <span>https://${escapeHtml(campaign.urlPath)}</span>
            </div>
            <div class="wireframe-body">
                ${bodyMarkup}
            </div>
        </div>
    `;
}
