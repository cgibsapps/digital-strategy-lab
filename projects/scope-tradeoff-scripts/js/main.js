import { ASK_TYPES } from './data/scopeData.js';
import { generateThreeScripts, copyToClipboard } from './utils/helpers.js';
import { renderScopeConfig } from './components/scopeConfig.js';
import { renderScriptsGrid } from './components/scriptsGrid.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialAsk = ASK_TYPES[params.get('ask')] ? params.get('ask') : 'landingPage';

const state = {
    askType: initialAsk,
    bandwidth: 'tight',
    mood: 'warm',
    pocName: 'Maya',
    askText: ASK_TYPES[initialAsk].defaultAsk,
    swapDeliverable: 'our 2 planned Q4 comparison pages'
};

const dom = {
    configRoot: document.getElementById('scopeConfigRoot'),
    scriptsRoot: document.getElementById('scriptsGridRoot')
};

function renderAll() {
    renderScopeConfig(dom.configRoot, state);
    renderScriptsGrid(dom.scriptsRoot, state);
}

dom.configRoot.addEventListener('click', (e) => {
    const askBtn = e.target.closest('[data-ask]');
    if (askBtn && ASK_TYPES[askBtn.dataset.ask]) {
        state.askType = askBtn.dataset.ask;
        state.askText = ASK_TYPES[state.askType].defaultAsk;
        renderAll();
        return;
    }

    const bwBtn = e.target.closest('[data-bw]');
    if (bwBtn) {
        state.bandwidth = bwBtn.dataset.bw;
        renderAll();
        return;
    }

    const moodBtn = e.target.closest('[data-mood]');
    if (moodBtn) {
        state.mood = moodBtn.dataset.mood;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-scope"]')) {
        state.askType = 'landingPage';
        state.bandwidth = 'tight';
        state.mood = 'warm';
        state.pocName = 'Maya';
        state.askText = ASK_TYPES.landingPage.defaultAsk;
        state.swapDeliverable = 'our 2 planned Q4 comparison pages';
        renderAll();
    }
});

dom.configRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (!field) return;
    state[field] = e.target.value;
    renderScriptsGrid(dom.scriptsRoot, state);
});

dom.scriptsRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-copy-script]');
    if (!btn) return;
    const scripts = generateThreeScripts(state);
    const chosen = scripts.find(s => s.id === btn.dataset.copyScript);
    if (chosen) {
        copyToClipboard(chosen.text, btn, 'Copy Script');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
