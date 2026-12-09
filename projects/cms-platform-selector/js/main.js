import { CLIENT_PRESETS } from './data/selectorData.js';
import { scorePlatforms } from './utils/scoringEngine.js';
import { buildRecommendationBrief, copyToClipboard } from './utils/helpers.js';
import { renderScopingControls } from './components/scopingControls.js';
import { renderRecommendationView } from './components/recommendationView.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialPreset = CLIENT_PRESETS[params.get('preset')] ? params.get('preset') : 'growingNonprofit';

const state = {
    presetId: initialPreset,
    factors: { ...CLIENT_PRESETS[initialPreset].factors }
};

const dom = {
    controlsRoot: document.getElementById('scopingControlsRoot'),
    recRoot: document.getElementById('recommendationRoot')
};

function renderAll() {
    const result = scorePlatforms(state.factors);
    renderScopingControls(dom.controlsRoot, state);
    renderRecommendationView(dom.recRoot, result);
}

dom.controlsRoot.addEventListener('click', (e) => {
    const pBtn = e.target.closest('[data-preset]');
    if (pBtn && CLIENT_PRESETS[pBtn.dataset.preset]) {
        state.presetId = pBtn.dataset.preset;
        state.factors = { ...CLIENT_PRESETS[state.presetId].factors };
        renderAll();
        return;
    }

    const fBtn = e.target.closest('[data-factor]');
    if (fBtn) {
        state.factors[fBtn.dataset.factor] = fBtn.dataset.val;
        state.presetId = 'custom';
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-cms"]')) {
        state.presetId = 'growingNonprofit';
        state.factors = { ...CLIENT_PRESETS.growingNonprofit.factors };
        renderAll();
    }
});

dom.recRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyCmsBriefBtn');
    if (!btn) return;
    const result = scorePlatforms(state.factors);
    copyToClipboard(buildRecommendationBrief(result), btn, 'Copy Client Recommendation Brief');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
