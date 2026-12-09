import { ROADBLOCK_PRESETS } from './data/diagnosticData.js';
import { diagnoseFunnel } from './utils/diagnosticEngine.js';
import { buildAsdHuddleBrief, copyToClipboard } from './utils/helpers.js';
import { renderGaugeControls } from './components/gaugeControls.js';
import { renderDiagnosisCard } from './components/diagnosisCard.js';
import { renderAsdBrief } from './components/asdBrief.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialPreset = ROADBLOCK_PRESETS[params.get('preset')] ? params.get('preset') : 'croLeak';

function fromPreset(id) {
    const p = ROADBLOCK_PRESETS[id] || ROADBLOCK_PRESETS.croLeak;
    return {
        presetId: p.id,
        clientName: p.clientName,
        gauges: { ...p.gauges }
    };
}

const state = fromPreset(initialPreset);

const dom = {
    controlsRoot: document.getElementById('gaugeControlsRoot'),
    diagRoot: document.getElementById('diagnosisCardRoot'),
    briefRoot: document.getElementById('asdBriefRoot')
};

function renderAll() {
    const diag = diagnoseFunnel(state.gauges);
    renderGaugeControls(dom.controlsRoot, state);
    renderDiagnosisCard(dom.diagRoot, diag);
    renderAsdBrief(dom.briefRoot, { state, diag });
}

dom.controlsRoot.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn && ROADBLOCK_PRESETS[presetBtn.dataset.preset]) {
        Object.assign(state, fromPreset(presetBtn.dataset.preset));
        renderAll();
        return;
    }

    const triBtn = e.target.closest('[data-layer]');
    if (triBtn) {
        state.gauges[triBtn.dataset.layer] = triBtn.dataset.val;
        state.presetId = 'custom';
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-diag"]')) {
        Object.assign(state, fromPreset('croLeak'));
        renderAll();
    }
});

dom.briefRoot.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('#copyAsdBriefBtn');
    if (!copyBtn) return;
    const diag = diagnoseFunnel(state.gauges);
    const text = buildAsdHuddleBrief({
        clientName: state.clientName,
        gauges: state.gauges,
        diag
    });
    copyToClipboard(text, copyBtn, 'Copy AsD Strategy Huddle Brief');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
