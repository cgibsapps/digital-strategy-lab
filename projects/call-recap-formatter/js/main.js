import { CALL_PRESETS } from './data/presets.js';
import {
    buildSlackRecap,
    buildEmailRecap,
    buildAsanaExport,
    buildAllFormatsBundle,
    copyToClipboard
} from './utils/helpers.js';
import { renderNotesEditor } from './components/notesEditor.js';
import { renderFormattedOutput } from './components/formattedOutput.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function clonePreset(id) {
    const p = CALL_PRESETS[id] || CALL_PRESETS.biweekly;
    return {
        ...p,
        actions: p.actions.map(a => ({ ...a }))
    };
}

const initialPreset = CALL_PRESETS[params.get('preset')] ? params.get('preset') : 'biweekly';
const validTabs = new Set(['slack', 'email', 'asana']);

const state = {
    presetId: initialPreset,
    activeTab: validTabs.has(params.get('tab')) ? params.get('tab') : 'slack',
    data: clonePreset(initialPreset)
};

const dom = {
    editorRoot: document.getElementById('notesEditorRoot'),
    outputRoot: document.getElementById('formattedOutputRoot')
};

function renderAll() {
    renderNotesEditor(dom.editorRoot, state);
    renderFormattedOutput(dom.outputRoot, state);
}

function renderOutputOnly() {
    renderFormattedOutput(dom.outputRoot, state);
}

dom.editorRoot.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn && CALL_PRESETS[presetBtn.dataset.preset]) {
        state.presetId = presetBtn.dataset.preset;
        state.data = clonePreset(state.presetId);
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-preset"]')) {
        state.data = clonePreset(state.presetId);
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="add-item"]')) {
        state.data.actions.push({
            id: `item-${Date.now()}`,
            task: '',
            owner: 'Agency (Strategist)',
            due: 'Next Wed'
        });
        renderAll();
        return;
    }

    const remBtn = e.target.closest('[data-remove-idx]');
    if (remBtn) {
        const idx = Number(remBtn.dataset.removeIdx);
        state.data.actions.splice(idx, 1);
        renderAll();
    }
});

dom.editorRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (field) {
        state.data[field] = e.target.value;
        renderOutputOnly();
        return;
    }

    const actionField = e.target.dataset?.actionField;
    if (actionField !== undefined) {
        const idx = Number(e.target.dataset.idx);
        if (state.data.actions[idx]) {
            state.data.actions[idx][actionField] = e.target.value;
            renderOutputOnly();
        }
    }
});

dom.outputRoot.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn && validTabs.has(tabBtn.dataset.tab)) {
        state.activeTab = tabBtn.dataset.tab;
        renderOutputOnly();
        return;
    }

    const copyActiveBtn = e.target.closest('#copyActiveBtn');
    if (copyActiveBtn) {
        const text = state.activeTab === 'slack'
            ? buildSlackRecap(state.data)
            : state.activeTab === 'email'
                ? buildEmailRecap(state.data)
                : buildAsanaExport(state.data);
        copyToClipboard(text, copyActiveBtn, 'Copy Active Output', 'Copied ✓');
        return;
    }

    const copyAllBtn = e.target.closest('#copyAllBtn');
    if (copyAllBtn) {
        copyToClipboard(buildAllFormatsBundle(state.data), copyAllBtn, 'Copy All 3 Formats', 'Copied All 3 ✓');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
