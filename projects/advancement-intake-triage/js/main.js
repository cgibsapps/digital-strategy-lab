import { INTAKE_PRESETS } from './data/intakeData.js';
import { evaluateIntake } from './utils/triageLogic.js';
import { buildPmTicket, buildStakeholderReply, copyToClipboard } from './utils/helpers.js';
import { renderIntakeForm } from './components/intakeForm.js';
import { renderIntakeResult } from './components/intakeResult.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialPreset = INTAKE_PRESETS[params.get('preset')] ? params.get('preset') : 'galaPanic';

function initFromPreset(id) {
    const p = INTAKE_PRESETS[id] || INTAKE_PRESETS.galaPanic;
    return {
        presetId: p.id,
        requester: p.requester,
        projectTitle: p.projectTitle,
        deliverableType: p.deliverableType,
        daysRequested: p.daysRequested,
        assets: { ...p.assets },
        activeTab: params.get('tab') === 'reply' ? 'reply' : 'ticket'
    };
}

const state = initFromPreset(initialPreset);

const dom = {
    formRoot: document.getElementById('intakeFormRoot'),
    resultRoot: document.getElementById('intakeResultRoot')
};

function renderAll() {
    renderIntakeForm(dom.formRoot, state);
    renderIntakeResult(dom.resultRoot, state);
}

dom.formRoot.addEventListener('click', (e) => {
    const pBtn = e.target.closest('[data-preset]');
    if (pBtn && INTAKE_PRESETS[pBtn.dataset.preset]) {
        const next = initFromPreset(pBtn.dataset.preset);
        Object.assign(state, next, { activeTab: state.activeTab });
        renderAll();
        return;
    }

    const tBtn = e.target.closest('[data-dtype]');
    if (tBtn) {
        state.deliverableType = tBtn.dataset.dtype;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-intake"]')) {
        Object.assign(state, initFromPreset(state.presetId));
        renderAll();
    }
});

dom.formRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (field) {
        state[field] = e.target.value;
        renderIntakeResult(dom.resultRoot, state);
        return;
    }

    if (e.target.id === 'daysRange') {
        state.daysRequested = Number(e.target.value);
        const valEl = document.getElementById('daysVal');
        if (valEl) {
            valEl.textContent = `${state.daysRequested} business day${state.daysRequested === 1 ? '' : 's'}`;
        }
        renderIntakeResult(dom.resultRoot, state);
    }
});

dom.formRoot.addEventListener('change', (e) => {
    const aid = e.target.dataset?.asset;
    if (!aid) return;
    state.assets[aid] = e.target.checked;
    renderIntakeResult(dom.resultRoot, state);
});

dom.resultRoot.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-tab]');
    if (tabBtn) {
        state.activeTab = tabBtn.dataset.tab;
        renderIntakeResult(dom.resultRoot, state);
        return;
    }

    const copyBtn = e.target.closest('#copyIntakeOutputBtn');
    if (copyBtn) {
        const ev = evaluateIntake(state);
        const text = state.activeTab === 'ticket'
            ? buildPmTicket(state, ev)
            : buildStakeholderReply(state, ev);
        copyToClipboard(text, copyBtn, 'Copy Active Output');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
