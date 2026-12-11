import { evaluateJourney, buildJourneySpecExport, copyToClipboard } from './utils/journeyEngine.js';
import { renderJourneyControls, renderJourneyOutput } from './components/journeyViews.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    tier: 'free',
    emailsLast7d: 2,
    events: ['wildlife', 'paywall']
};

const dom = {
    ctrlRoot: document.getElementById('journeyCtrlRoot'),
    outRoot: document.getElementById('journeyOutRoot')
};

function renderAll() {
    const res = evaluateJourney(state);
    renderJourneyControls(dom.ctrlRoot, state);
    renderJourneyOutput(dom.outRoot, { state, res });
}

dom.ctrlRoot.addEventListener('change', (e) => {
    if (e.target.id === 'tierSelect') {
        state.tier = e.target.value;
        renderAll();
    }
});

dom.ctrlRoot.addEventListener('input', (e) => {
    if (e.target.id === 'capRange') {
        state.emailsLast7d = Number(e.target.value);
        const el = document.getElementById('capVal');
        if (el) el.textContent = String(state.emailsLast7d);
        renderJourneyOutput(dom.outRoot, { state, res: evaluateJourney(state) });
    }
});

dom.ctrlRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reset-journey"]')) {
        state.tier = 'free';
        state.emailsLast7d = 2;
        state.events = ['wildlife', 'paywall'];
        renderAll();
        return;
    }

    const evBtn = e.target.closest('[data-event]');
    if (evBtn) {
        const id = evBtn.dataset.event;
        state.events = state.events.includes(id)
            ? state.events.filter(x => x !== id)
            : [...state.events, id];
        renderAll();
    }
});

dom.outRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyJourneyBtn');
    if (!btn) return;
    const res = evaluateJourney(state);
    copyToClipboard(buildJourneySpecExport(state, res), btn, 'Copy Journey & Liquid Spec');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
