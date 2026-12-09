import { SOP_PLAYBOOKS } from './data/sopPlaybooks.js';
import { slugify, buildMarkdownSop, copyToClipboard } from './utils/helpers.js';
import { renderSopConfig } from './components/sopConfig.js';
import { renderSopOutput } from './components/sopOutput.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const DEFAULTS = {
    playbookId: SOP_PLAYBOOKS[params.get('playbook')] ? params.get('playbook') : 'gitChildTheme',
    viewMode: params.get('view') === 'markdown' ? 'markdown' : 'visual',
    vars: {
        agencyName: 'Oak Creative Studio',
        clientName: 'Triangle Hope Foundation',
        domain: 'trianglehopefoundation.org',
        hostName: 'Flywheel',
        builderName: 'Divi Child Theme'
    }
};

const state = {
    playbookId: DEFAULTS.playbookId,
    viewMode: DEFAULTS.viewMode,
    vars: { ...DEFAULTS.vars }
};

const dom = {
    configRoot: document.getElementById('sopConfigRoot'),
    outputRoot: document.getElementById('sopOutputRoot')
};

function renderAll() {
    renderSopConfig(dom.configRoot, state);
    renderSopOutput(dom.outputRoot, state);
}

dom.configRoot.addEventListener('click', (e) => {
    const pbBtn = e.target.closest('[data-pb]');
    if (pbBtn && SOP_PLAYBOOKS[pbBtn.dataset.pb]) {
        state.playbookId = pbBtn.dataset.pb;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-sop"]')) {
        state.vars = { ...DEFAULTS.vars };
        renderAll();
    }
});

dom.configRoot.addEventListener('input', (e) => {
    const key = e.target.dataset?.var;
    if (!key) return;
    state.vars[key] = e.target.value;
    renderSopOutput(dom.outputRoot, state);
});

dom.outputRoot.addEventListener('click', (e) => {
    const vBtn = e.target.closest('[data-view]');
    if (vBtn) {
        state.viewMode = vBtn.dataset.view;
        renderSopOutput(dom.outputRoot, state);
        return;
    }

    const copyBtn = e.target.closest('#copySopMdBtn');
    if (copyBtn) {
        const pb = SOP_PLAYBOOKS[state.playbookId] || SOP_PLAYBOOKS.gitChildTheme;
        const vars = { ...state.vars, clientSlug: slugify(state.vars.clientName) };
        copyToClipboard(buildMarkdownSop(pb, vars), copyBtn, 'Copy Markdown Playbook');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
