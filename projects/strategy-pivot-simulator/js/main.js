import { PIVOT_SCENARIOS } from './data/pivotScenarios.js';
import { calculatePivotOutcome, buildRevisionProposal, copyToClipboard } from './utils/helpers.js';
import { renderPivotControls } from './components/pivotControls.js';
import { renderPivotComparison } from './components/pivotComparison.js';
import { renderPivotBrief } from './components/pivotBrief.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    scenarioId: PIVOT_SCENARIOS[params.get('scenario')] ? params.get('scenario') : 'upmarket',
    shiftPct: 60
};

const dom = {
    controlsRoot: document.getElementById('pivotControlsRoot'),
    compRoot: document.getElementById('pivotComparisonRoot'),
    briefRoot: document.getElementById('pivotBriefRoot')
};

function renderOutputsOnly() {
    renderPivotComparison(dom.compRoot, state);
    renderPivotBrief(dom.briefRoot, state);
}

function renderAll() {
    renderPivotControls(dom.controlsRoot, state);
    renderOutputsOnly();
}

dom.controlsRoot.addEventListener('click', (e) => {
    const scBtn = e.target.closest('[data-scenario]');
    if (scBtn && PIVOT_SCENARIOS[scBtn.dataset.scenario]) {
        state.scenarioId = scBtn.dataset.scenario;
        state.shiftPct = 60;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-pivot"]')) {
        state.shiftPct = 60;
        renderAll();
    }
});

dom.controlsRoot.addEventListener('input', (e) => {
    if (e.target.id !== 'shiftSlider') return;
    state.shiftPct = Number(e.target.value);
    const sc = PIVOT_SCENARIOS[state.scenarioId] || PIVOT_SCENARIOS.upmarket;
    const valEl = document.getElementById('shiftSliderVal');
    if (valEl) {
        valEl.textContent = `${state.shiftPct}% (${Math.round(sc.monthlyHours * state.shiftPct / 100)} hrs/mo)`;
    }
    renderOutputsOnly();
});

dom.briefRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyRevisionBtn');
    if (!btn) return;
    const sc = PIVOT_SCENARIOS[state.scenarioId] || PIVOT_SCENARIOS.upmarket;
    const out = calculatePivotOutcome(sc, state.shiftPct);
    copyToClipboard(buildRevisionProposal(sc, state.shiftPct, out), btn, 'Copy Strategy Revision Proposal');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
