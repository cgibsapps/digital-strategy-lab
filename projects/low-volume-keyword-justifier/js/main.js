import { KW_PRESETS } from './data/presets.js';
import { calculateKeywordMatchup, buildClientPitch, formatCurrency, copyToClipboard } from './utils/helpers.js';
import { renderKwControls } from './components/kwControls.js';
import { renderKwComparison } from './components/kwComparison.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialPreset = KW_PRESETS[params.get('preset')] ? params.get('preset') : 'midmarket';

const state = {
    presetId: initialPreset,
    inputs: { ...KW_PRESETS[initialPreset] }
};

const dom = {
    controlsRoot: document.getElementById('kwControlsRoot'),
    compRoot: document.getElementById('kwComparisonRoot')
};

function renderAll() {
    renderKwControls(dom.controlsRoot, state);
    renderKwComparison(dom.compRoot, state);
}

dom.controlsRoot.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn && KW_PRESETS[presetBtn.dataset.preset]) {
        state.presetId = presetBtn.dataset.preset;
        state.inputs = { ...KW_PRESETS[state.presetId] };
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-kw"]')) {
        state.inputs = { ...KW_PRESETS[state.presetId] };
        renderAll();
    }
});

dom.controlsRoot.addEventListener('input', (e) => {
    const textField = e.target.dataset?.text;
    if (textField) {
        state.inputs[textField] = e.target.value;
        renderKwComparison(dom.compRoot, state);
        return;
    }

    const numField = e.target.dataset?.num;
    if (numField) {
        const val = Number(e.target.value);
        state.inputs[numField] = val;
        const formatters = {
            acv: ['acvVal', (v) => formatCurrency(v)],
            bofuVol: ['bofuVolVal', (v) => `${v} / mo`],
            bofuConv: ['bofuConvVal', (v) => `${v}%`],
            tofuVol: ['tofuVolVal', (v) => `${v.toLocaleString('en-US')} / mo`]
        };
        if (formatters[numField]) {
            const [elId, fmt] = formatters[numField];
            const el = document.getElementById(elId);
            if (el) el.textContent = fmt(val);
        }
        renderKwComparison(dom.compRoot, state);
    }
});

dom.compRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyPitchBtn');
    if (!btn) return;
    const math = calculateKeywordMatchup(state.inputs);
    const pitch = buildClientPitch(state.inputs, math);
    copyToClipboard(pitch, btn, 'Copy 3-Sentence Client Pitch');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
