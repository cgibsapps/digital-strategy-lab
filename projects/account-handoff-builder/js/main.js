import { HANDOFF_PRESETS } from './data/handoffPresets.js';
import { buildInternalBrief, buildClientIntroEmail, copyToClipboard } from './utils/helpers.js';
import { renderHandoffForm } from './components/handoffForm.js';
import { renderHandoffPreview } from './components/handoffPreview.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function clonePreset(id) {
    const p = HANDOFF_PRESETS[id] || HANDOFF_PRESETS.promotion;
    return { ...p, checks: { ...p.checks } };
}

const initialPreset = HANDOFF_PRESETS[params.get('preset')] ? params.get('preset') : 'promotion';

const state = {
    presetId: initialPreset,
    activeTab: params.get('tab') === 'client' ? 'client' : 'internal',
    data: clonePreset(initialPreset)
};

const dom = {
    formRoot: document.getElementById('handoffFormRoot'),
    previewRoot: document.getElementById('handoffPreviewRoot')
};

function renderAll() {
    renderHandoffForm(dom.formRoot, state);
    renderHandoffPreview(dom.previewRoot, state);
}

dom.formRoot.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn && HANDOFF_PRESETS[presetBtn.dataset.preset]) {
        state.presetId = presetBtn.dataset.preset;
        state.data = clonePreset(state.presetId);
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-handoff"]')) {
        state.data = clonePreset(state.presetId);
        renderAll();
    }
});

dom.formRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (!field) return;
    state.data[field] = e.target.value;
    renderHandoffPreview(dom.previewRoot, state);
});

dom.formRoot.addEventListener('change', (e) => {
    const checkId = e.target.dataset?.check;
    if (!checkId) return;
    state.data.checks[checkId] = e.target.checked;
    renderHandoffPreview(dom.previewRoot, state);
});

dom.previewRoot.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
        state.activeTab = tabBtn.dataset.tab;
        renderHandoffPreview(dom.previewRoot, state);
        return;
    }

    const copyBtn = e.target.closest('#copyHandoffBtn');
    if (copyBtn) {
        const text = state.activeTab === 'internal'
            ? buildInternalBrief(state.data)
            : buildClientIntroEmail(state.data);
        copyToClipboard(text, copyBtn, 'Copy Active Document', 'Copied ✓');
        return;
    }

    const bothBtn = e.target.closest('#copyBothHandoffBtn');
    if (bothBtn) {
        const combined = [
            buildInternalBrief(state.data),
            '',
            '==================================================',
            '',
            buildClientIntroEmail(state.data)
        ].join('\n');
        copyToClipboard(combined, bothBtn, 'Copy Both Brief + Email', 'Copied Both ✓');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
