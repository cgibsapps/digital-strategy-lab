import { TOP_20_SPORTS } from './data/top20Sports.js';
import { matchSportsForTraits, buildMatchExport, copyToClipboard } from './utils/matcherEngine.js';
import { renderModeBar } from './components/modeBar.js';
import { renderSportsMain } from './components/sportsMain.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    mode: params.get('mode') === 'explorer' ? 'explorer' : 'matcher',
    selectedTraits: ['drama', 'noAds', 'engineering'],
    selectedSportId: TOP_20_SPORTS[0].id
};

const dom = {
    modeRoot: document.getElementById('modeBarRoot'),
    mainRoot: document.getElementById('sportsMainRoot')
};

function renderAll() {
    renderModeBar(dom.modeRoot, state.mode);
    renderSportsMain(dom.mainRoot, state);
}

dom.modeRoot.addEventListener('click', (e) => {
    const mBtn = e.target.closest('[data-mode]');
    if (!mBtn) return;
    state.mode = mBtn.dataset.mode;
    renderAll();
});

dom.mainRoot.addEventListener('click', (e) => {
    const tBtn = e.target.closest('[data-trait]');
    if (tBtn) {
        const id = tBtn.dataset.trait;
        if (state.selectedTraits.includes(id)) {
            if (state.selectedTraits.length > 1) {
                state.selectedTraits = state.selectedTraits.filter(x => x !== id);
            }
        } else {
            state.selectedTraits = [...state.selectedTraits, id];
        }
        renderSportsMain(dom.mainRoot, state);
        return;
    }

    const sBtn = e.target.closest('[data-sport-id]');
    if (sBtn) {
        state.selectedSportId = sBtn.dataset.sportId;
        renderSportsMain(dom.mainRoot, state);
        return;
    }

    const copyBtn = e.target.closest('#copySportsMatchBtn');
    if (copyBtn) {
        const top3 = matchSportsForTraits(state.selectedTraits);
        copyToClipboard(buildMatchExport(state.selectedTraits, top3), copyBtn, 'Copy My Sports Match Guide');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
