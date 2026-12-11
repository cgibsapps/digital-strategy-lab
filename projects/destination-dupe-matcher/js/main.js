import { rankAllDupes, buildDupeExport, copyToClipboard } from './utils/dupeMatcher.js';
import { renderDupeControls, renderDupeResults } from './components/dupeView.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    vibes: ['food', 'arts'],
    continent: 'All 6 Continents',
    budget: 'all',
    visibleCount: 6,
    strategistMode: false
};

const dom = {
    ctrlRoot: document.getElementById('dupeCtrlRoot'),
    outRoot: document.getElementById('dupeOutRoot')
};

function renderAll() {
    const { ranked, relaxedBudget } = rankAllDupes(state);
    renderDupeControls(dom.ctrlRoot, state);
    renderDupeResults(dom.outRoot, { state, ranked, relaxedBudget });
}

dom.ctrlRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reset-dupes"]')) {
        state.vibes = ['food', 'arts'];
        state.continent = 'All 6 Continents';
        state.budget = 'all';
        state.visibleCount = 6;
        renderAll();
        return;
    }

    const vBtn = e.target.closest('[data-vibe]');
    if (vBtn) {
        const id = vBtn.dataset.vibe;
        if (state.vibes.includes(id)) {
            if (state.vibes.length > 1) state.vibes = state.vibes.filter(x => x !== id);
        } else {
            state.vibes = [...state.vibes, id].slice(-4);
        }
        state.visibleCount = 6;
        renderAll();
        return;
    }

    const cBtn = e.target.closest('[data-continent]');
    if (cBtn) {
        state.continent = cBtn.dataset.continent;
        state.visibleCount = 6;
        renderAll();
        return;
    }

    const bBtn = e.target.closest('[data-budget]');
    if (bBtn) {
        state.budget = bBtn.dataset.budget;
        state.visibleCount = 6;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="toggle-strategist"]')) {
        state.strategistMode = !state.strategistMode;
        renderAll();
    }
});

dom.outRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="show-more"]')) {
        state.visibleCount += 6;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="show-less"]')) {
        state.visibleCount = 6;
        renderAll();
        return;
    }

    const btn = e.target.closest('#copyDupeBtn');
    if (!btn) return;
    const { ranked } = rankAllDupes(state);
    const visibleList = ranked.slice(0, state.visibleCount);
    copyToClipboard(buildDupeExport(state, visibleList), btn, 'Copy Dupe Shortlist');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
