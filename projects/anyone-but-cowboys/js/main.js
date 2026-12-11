import { QUIZ_FIELDS } from './data/nfl31Teams.js';
import { scoreAll31Teams, buildTransferCertificate, copyToClipboard } from './utils/nflMatcher.js';
import { renderCaseAgainst } from './components/caseAgainst.js';
import { renderQuizForm } from './components/quizForm.js';
import { renderNflResults } from './components/nflResults.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    zip: params.get('zip') || '20001',
    proximity: 'hometown',
    winning: 'rising',
    personality: 'sarcastic',
    hobby: 'arts',
    color1: 'red',
    color2: 'purple',
    era: 'millennial',
    animal: 'bird',
    weather: 'crisp',
    food: 'seafood',
    twoMin: 'pace'
};

const dom = {
    caseRoot: document.getElementById('caseAgainstRoot'),
    quizRoot: document.getElementById('quizFormRoot'),
    resRoot: document.getElementById('nflResultsRoot')
};

function renderAll() {
    const result = scoreAll31Teams(state);
    renderCaseAgainst(dom.caseRoot);
    renderQuizForm(dom.quizRoot, { state, location: result.location });
    renderNflResults(dom.resRoot, result);
}

function randomPick(list) {
    return list[Math.floor(Math.random() * list.length)].id;
}

dom.quizRoot.addEventListener('change', (e) => {
    const key = e.target.dataset?.qfield;
    if (!key) return;
    state[key] = e.target.value;
    renderAll();
});

dom.quizRoot.addEventListener('input', (e) => {
    if (e.target.dataset?.qfield !== 'zip') return;
    state.zip = e.target.value;
    const result = scoreAll31Teams(state);
    renderNflResults(dom.resRoot, result);
    // Re-render form only when crossing 5 digits so Texas Drift Alert appears cleanly without losing focus
    if (state.zip.replace(/\D/g, '').length === 5) {
        renderQuizForm(dom.quizRoot, { state, location: result.location });
        const zEl = document.getElementById('q_zip');
        if (zEl) { zEl.focus(); zEl.setSelectionRange(zEl.value.length, zEl.value.length); }
    }
});

dom.quizRoot.addEventListener('click', (e) => {
    if (!e.target.closest('[data-action="randomize-nfl"]')) return;
    state.proximity = randomPick(QUIZ_FIELDS.proximity);
    state.winning = randomPick(QUIZ_FIELDS.winning);
    state.personality = randomPick(QUIZ_FIELDS.personality);
    state.hobby = randomPick(QUIZ_FIELDS.hobby);
    state.color1 = randomPick(QUIZ_FIELDS.color);
    state.color2 = randomPick(QUIZ_FIELDS.color);
    state.era = randomPick(QUIZ_FIELDS.era);
    state.animal = randomPick(QUIZ_FIELDS.animal);
    state.weather = randomPick(QUIZ_FIELDS.weather);
    state.food = randomPick(QUIZ_FIELDS.food);
    state.twoMin = randomPick(QUIZ_FIELDS.twoMin);
    renderAll();
});

dom.resRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyCertBtn');
    if (!btn) return;
    const result = scoreAll31Teams(state);
    copyToClipboard(buildTransferCertificate(state, result), btn, 'Copy Official Fandom Transfer Certificate');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
