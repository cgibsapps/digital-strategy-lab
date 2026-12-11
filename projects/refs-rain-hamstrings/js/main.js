import { LEAGUE_IMPACTS } from './data/impactData.js';
import { buildRealitySummary, copyToClipboard } from './utils/helpers.js';
import { renderGuessPanel } from './components/guessPanel.js';
import { renderRealityPanel } from './components/realityPanel.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialLeague = LEAGUE_IMPACTS[params.get('league')] ? params.get('league') : 'nfl';

const state = {
    leagueId: initialLeague,
    guesses: { refs: 30, injuries: 40, weather: 25 },
    revealed: true
};

const dom = {
    guessRoot: document.getElementById('guessPanelRoot'),
    realityRoot: document.getElementById('realityPanelRoot')
};

function renderAll() {
    renderGuessPanel(dom.guessRoot, state);
    renderRealityPanel(dom.realityRoot, state);
}

dom.guessRoot.addEventListener('click', (e) => {
    const sBtn = e.target.closest('[data-sport]');
    if (sBtn && LEAGUE_IMPACTS[sBtn.dataset.sport]) {
        state.leagueId = sBtn.dataset.sport;
        state.revealed = false;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reveal-reality"]')) {
        state.revealed = true;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-guesses"]')) {
        state.guesses = { refs: 30, injuries: 40, weather: 25 };
        renderAll();
    }
});

dom.guessRoot.addEventListener('input', (e) => {
    const key = e.target.dataset?.guessKey;
    if (!key) return;
    state.guesses[key] = Number(e.target.value);
    const valEl = document.getElementById(`val_${key}`);
    if (valEl) valEl.textContent = `${state.guesses[key]}%`;
    if (state.revealed) {
        renderRealityPanel(dom.realityRoot, state);
    }
});

dom.realityRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyRealityBtn');
    if (!btn) return;
    const lg = LEAGUE_IMPACTS[state.leagueId] || LEAGUE_IMPACTS.nfl;
    copyToClipboard(buildRealitySummary(lg, state.guesses), btn, 'Copy Perception vs. Reality Summary');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
