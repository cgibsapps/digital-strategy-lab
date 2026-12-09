import { CAMPAIGN_PRESETS } from './data/campaignPresets.js';
import { buildThreeCampaignAssets, buildCampaignBriefText, copyToClipboard } from './utils/helpers.js';
import { renderCgConfig } from './components/cgConfig.js';
import { renderCgCompare } from './components/cgCompare.js';
import { renderCgAssets } from './components/cgAssets.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialPreset = CAMPAIGN_PRESETS[params.get('preset')] ? params.get('preset') : 'cloudAgentOverhead';
const validViews = new Set(['both', 'mql', 'cgen']);

function initFromPreset(id) {
    const p = CAMPAIGN_PRESETS[id] || CAMPAIGN_PRESETS.cloudAgentOverhead;
    return {
        presetId: p.id,
        viewMode: validViews.has(params.get('mode')) ? params.get('mode') : 'both',
        icp: p.icp,
        painPoint: p.painPoint,
        competitorFlaw: p.competitorFlaw
    };
}

const state = initFromPreset(initialPreset);

const dom = {
    configRoot: document.getElementById('cgConfigRoot'),
    compareRoot: document.getElementById('cgCompareRoot'),
    assetsRoot: document.getElementById('cgAssetsRoot')
};

function renderOutputsOnly() {
    renderCgCompare(dom.compareRoot, state);
    renderCgAssets(dom.assetsRoot, state);
}

function renderAll() {
    renderCgConfig(dom.configRoot, state);
    renderOutputsOnly();
}

dom.configRoot.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn && CAMPAIGN_PRESETS[presetBtn.dataset.preset]) {
        const next = initFromPreset(presetBtn.dataset.preset);
        state.presetId = next.presetId;
        state.icp = next.icp;
        state.painPoint = next.painPoint;
        state.competitorFlaw = next.competitorFlaw;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-cg"]')) {
        const next = initFromPreset(state.presetId);
        state.icp = next.icp;
        state.painPoint = next.painPoint;
        state.competitorFlaw = next.competitorFlaw;
        renderAll();
    }
});

dom.configRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (!field) return;
    state[field] = e.target.value;
    renderCgAssets(dom.assetsRoot, state);
});

dom.compareRoot.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-view]');
    if (viewBtn && validViews.has(viewBtn.dataset.view)) {
        state.viewMode = viewBtn.dataset.view;
        renderCgCompare(dom.compareRoot, state);
    }
});

dom.assetsRoot.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('#copyCampaignBriefBtn');
    if (!copyBtn) return;
    const preset = CAMPAIGN_PRESETS[state.presetId] || CAMPAIGN_PRESETS.cloudAgentOverhead;
    const assets = buildThreeCampaignAssets(state);
    copyToClipboard(buildCampaignBriefText(preset, state, assets), copyBtn, 'Copy Campaign & Creative Brief');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
