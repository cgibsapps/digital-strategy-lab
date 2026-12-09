import { CLIENT_ARCHETYPES } from './data/blueprintData.js';
import { buildBlueprintSummary, copyToClipboard } from './utils/helpers.js';
import { renderBlueprintConfig } from './components/blueprintConfig.js';
import { renderRoadmapOutput } from './components/roadmapOutput.js';
import { renderAsdGate } from './components/asdGate.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialPreset = CLIENT_ARCHETYPES[params.get('preset')] ? params.get('preset') : 'highTrafficLowLeads';

function createStateFromPreset(id) {
    const a = CLIENT_ARCHETYPES[id] || CLIENT_ARCHETYPES.highTrafficLowLeads;
    return {
        presetId: a.id,
        clientName: a.clientName,
        acv: a.acv,
        nsmTarget: a.nsmTarget,
        constraints: { ...a.defaultConstraints },
        gateChecks: {
            ga4Baseline: true,
            crmFunnel: true,
            serpGap: true,
            ltvCac: false,
            asdApproved: false
        }
    };
}

const state = createStateFromPreset(initialPreset);

const dom = {
    configRoot: document.getElementById('blueprintConfigRoot'),
    roadmapRoot: document.getElementById('roadmapOutputRoot'),
    asdRoot: document.getElementById('asdGateRoot')
};

function renderOutputsOnly() {
    renderRoadmapOutput(dom.roadmapRoot, state);
    renderAsdGate(dom.asdRoot, state);
}

function renderAll() {
    renderBlueprintConfig(dom.configRoot, state);
    renderOutputsOnly();
}

dom.configRoot.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn && CLIENT_ARCHETYPES[presetBtn.dataset.preset]) {
        Object.assign(state, createStateFromPreset(presetBtn.dataset.preset));
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-bp"]')) {
        Object.assign(state, createStateFromPreset(state.presetId));
        renderAll();
    }
});

dom.configRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (!field) return;
    state[field] = e.target.value;
    renderOutputsOnly();
});

dom.configRoot.addEventListener('change', (e) => {
    const cid = e.target.dataset?.constraint;
    if (!cid) return;
    state.constraints[cid] = e.target.checked;
    renderOutputsOnly();
});

dom.roadmapRoot.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('#copyBlueprintBtn');
    if (!copyBtn) return;
    const arch = CLIENT_ARCHETYPES[state.presetId] || CLIENT_ARCHETYPES.highTrafficLowLeads;
    const text = buildBlueprintSummary({ archetype: arch, state });
    copyToClipboard(text, copyBtn, 'Copy Initial Strategy Blueprint');
});

dom.asdRoot.addEventListener('change', (e) => {
    const gid = e.target.dataset?.gate;
    if (!gid) return;
    state.gateChecks[gid] = e.target.checked;
    renderAsdGate(dom.asdRoot, state);
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
