import { SPORTS_PROFILES } from './data/athleteData.js';
import { evaluateAthletePath, buildAthleteReport, copyToClipboard } from './utils/athleteMath.js';
import { renderContextControls } from './components/contextControls.js';
import { renderSacrificesCard } from './components/sacrificesCard.js';
import { renderOutcomeCard } from './components/outcomeCard.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function defaultState() {
    return {
        sportId: SPORTS_PROFILES[params.get('sport')] ? params.get('sport') : 'basketball',
        income: 'mid',
        geography: 'suburbHub',
        support: 'tightKnit',
        genetics: 'strong',
        access: 'yearRound',
        choices: {
            earlySpec: 'B',
            prepAcademy: 'B',
            playInjured: 'B',
            privateCoaching: 'A',
            collegeRoute: 'B',
            backupDegree: 'B'
        }
    };
}

let state = defaultState();

const dom = {
    ctxRoot: document.getElementById('athleteContextRoot'),
    sacRoot: document.getElementById('sacrificesRoot'),
    outRoot: document.getElementById('outcomeRoot')
};

function renderAll() {
    const res = evaluateAthletePath(state);
    renderContextControls(dom.ctxRoot, state);
    renderSacrificesCard(dom.sacRoot, state);
    renderOutcomeCard(dom.outRoot, res);
}

dom.ctxRoot.addEventListener('click', (e) => {
    const sBtn = e.target.closest('[data-sport]');
    if (sBtn && SPORTS_PROFILES[sBtn.dataset.sport]) {
        state.sportId = sBtn.dataset.sport;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-athlete"]')) {
        state = defaultState();
        renderAll();
    }
});

dom.ctxRoot.addEventListener('change', (e) => {
    const key = e.target.dataset?.ctx;
    if (!key) return;
    state[key] = e.target.value;
    renderAll();
});

dom.sacRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dec]');
    if (!btn) return;
    state.choices[btn.dataset.dec] = btn.dataset.pick;
    renderAll();
});

dom.outRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyAthleteBtn');
    if (!btn) return;
    const res = evaluateAthletePath(state);
    copyToClipboard(buildAthleteReport(state, res), btn, 'Copy Athlete Journey Report');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
