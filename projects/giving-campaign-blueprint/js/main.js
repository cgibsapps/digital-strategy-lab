import { CAMPAIGNS } from './data/campaigns.js';
import { buildBlueprintExport, copyToClipboard } from './utils/helpers.js';
import { renderCampaignControls } from './components/campaignControls.js';
import { renderWireframeView } from './components/wireframeView.js';
import { renderRationaleCard } from './components/rationaleCard.js';
import { renderAssetChecklist } from './components/assetChecklist.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialCampaign = CAMPAIGNS[params.get('campaign')] ? params.get('campaign') : 'foundersGala';

const state = {
    campaignId: initialCampaign,
    viewMode: params.get('view') === 'before' ? 'before' : 'hub',
    selectedModuleId: CAMPAIGNS[initialCampaign].modules[0].id,
    checkedAssets: { a1: true, a4: true }
};

const dom = {
    controlsRoot: document.getElementById('campaignControlsRoot'),
    wireframeRoot: document.getElementById('wireframeRoot'),
    rationaleRoot: document.getElementById('rationaleRoot'),
    checklistRoot: document.getElementById('assetChecklistRoot')
};

function renderAll() {
    const campaign = CAMPAIGNS[state.campaignId] || CAMPAIGNS.foundersGala;
    if (!campaign.modules.some(m => m.id === state.selectedModuleId)) {
        state.selectedModuleId = campaign.modules[0].id;
    }

    renderCampaignControls(dom.controlsRoot, state);
    renderWireframeView(dom.wireframeRoot, {
        campaign,
        viewMode: state.viewMode,
        selectedModuleId: state.selectedModuleId
    });
    renderRationaleCard(dom.rationaleRoot, {
        campaign,
        viewMode: state.viewMode,
        selectedModuleId: state.selectedModuleId
    });
    renderAssetChecklist(dom.checklistRoot, {
        campaign,
        checkedAssets: state.checkedAssets
    });
}

dom.controlsRoot.addEventListener('click', (e) => {
    const cBtn = e.target.closest('[data-campaign]');
    if (cBtn && CAMPAIGNS[cBtn.dataset.campaign]) {
        state.campaignId = cBtn.dataset.campaign;
        state.selectedModuleId = CAMPAIGNS[state.campaignId].modules[0].id;
        renderAll();
        return;
    }

    const vBtn = e.target.closest('[data-view]');
    if (vBtn) {
        state.viewMode = vBtn.dataset.view;
        renderAll();
    }
});

dom.wireframeRoot.addEventListener('click', (e) => {
    const modBtn = e.target.closest('[data-module]');
    if (!modBtn) return;
    state.selectedModuleId = modBtn.dataset.module;
    renderAll();
});

dom.checklistRoot.addEventListener('change', (e) => {
    const aid = e.target.dataset?.assetId;
    if (!aid) return;
    state.checkedAssets[aid] = e.target.checked;
    const campaign = CAMPAIGNS[state.campaignId] || CAMPAIGNS.foundersGala;
    renderAssetChecklist(dom.checklistRoot, { campaign, checkedAssets: state.checkedAssets });
});

dom.checklistRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyCampaignBpBtn');
    if (!btn) return;
    const campaign = CAMPAIGNS[state.campaignId] || CAMPAIGNS.foundersGala;
    copyToClipboard(buildBlueprintExport(campaign, state.checkedAssets), btn, 'Copy Campaign Blueprint & Asset Request');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
