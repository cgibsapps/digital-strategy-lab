import { HANDOFF_CHECKS } from './data/handoffChecks.js';
import { buildHandoffSpecSheet, copyToClipboard } from './utils/helpers.js';
import { renderHandoffHeader } from './components/handoffHeader.js';
import { renderSpecList } from './components/specList.js';
import { renderVisualDemo } from './components/visualDemo.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    selectedId: HANDOFF_CHECKS.some(c => c.id === params.get('spec')) ? params.get('spec') : HANDOFF_CHECKS[0].id,
    readyMap: {
        fontWeights: true,
        heroFocalPoints: true
    }
};

const dom = {
    headerRoot: document.getElementById('handoffHeaderRoot'),
    listRoot: document.getElementById('specListRoot'),
    demoRoot: document.getElementById('visualDemoRoot')
};

function renderAll() {
    renderHandoffHeader(dom.headerRoot, state.readyMap);
    renderSpecList(dom.listRoot, state);
    renderVisualDemo(dom.demoRoot, state);
}

dom.headerRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="approve-all"]')) {
        HANDOFF_CHECKS.forEach(c => { state.readyMap[c.id] = true; });
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-all"]')) {
        state.readyMap = {};
        renderAll();
        return;
    }

    const copyBtn = e.target.closest('#copySpecBtn');
    if (copyBtn) {
        copyToClipboard(buildHandoffSpecSheet(state.readyMap), copyBtn, 'Copy Handoff Spec Sheet');
    }
});

dom.listRoot.addEventListener('click', (e) => {
    const rowBtn = e.target.closest('[data-spec-id]');
    if (!rowBtn) return;
    state.selectedId = rowBtn.dataset.specId;
    renderAll();
});

dom.demoRoot.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-toggle-ready]');
    if (!toggleBtn) return;
    const id = toggleBtn.dataset.toggleReady;
    state.readyMap[id] = !state.readyMap[id];
    renderAll();
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
