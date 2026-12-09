import { CMS_MISTAKES } from './data/sandboxData.js';
import { resolveApprovalRoute, buildTrainingCheatSheet, copyToClipboard } from './utils/helpers.js';
import { renderEditorSimulator } from './components/editorSimulator.js';
import { renderOucRouter } from './components/oucRouter.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    fixedMap: {},
    router: {
        changeType: 'routine',
        brandTouch: 'no',
        visibility: 'dept'
    }
};

const dom = {
    simRoot: document.getElementById('sandboxSimulatorRoot'),
    routerRoot: document.getElementById('oucRouterRoot')
};

function renderAll() {
    renderEditorSimulator(dom.simRoot, state.fixedMap);
    renderOucRouter(dom.routerRoot, state.router);
}

dom.simRoot.addEventListener('click', (e) => {
    const fixBtn = e.target.closest('[data-toggle-fix]');
    if (fixBtn) {
        const id = fixBtn.dataset.toggleFix;
        state.fixedMap[id] = !state.fixedMap[id];
        renderEditorSimulator(dom.simRoot, state.fixedMap);
        return;
    }

    if (e.target.closest('[data-action="fix-all"]')) {
        CMS_MISTAKES.forEach(m => { state.fixedMap[m.id] = true; });
        renderEditorSimulator(dom.simRoot, state.fixedMap);
        return;
    }

    if (e.target.closest('[data-action="reset-all"]')) {
        state.fixedMap = {};
        renderEditorSimulator(dom.simRoot, state.fixedMap);
    }
});

dom.routerRoot.addEventListener('click', (e) => {
    const chip = e.target.closest('[data-rgroup]');
    if (chip) {
        state.router[chip.dataset.rgroup] = chip.dataset.rval;
        renderOucRouter(dom.routerRoot, state.router);
        return;
    }

    const copyBtn = e.target.closest('#copyGuideBtn');
    if (copyBtn) {
        const route = resolveApprovalRoute(state.router);
        copyToClipboard(buildTrainingCheatSheet(route), copyBtn, 'Copy Editor Training & Routing Guide');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
