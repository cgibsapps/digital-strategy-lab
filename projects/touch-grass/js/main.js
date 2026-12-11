import { DURATIONS, WEATHERS, ENERGIES, SIDE_QUESTS } from './data/questsData.js';
import { formatSeconds, buildQuestExport, copyToClipboard } from './utils/helpers.js';
import { renderGrassControls } from './components/grassControls.js';
import { renderQuestCard } from './components/questCard.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const validDurs = new Set(DURATIONS.map(d => d.id));
const validWeathers = new Set(WEATHERS.map(w => w.id));
const validEnergies = new Set(ENERGIES.map(e => e.id));

const rawMin = Number(params.get('minutes'));

const state = {
    minutes: validDurs.has(rawMin) ? rawMin : 20,
    weather: validWeathers.has(params.get('weather')) ? params.get('weather') : 'sunny',
    energy: validEnergies.has(params.get('energy')) ? params.get('energy') : 'curious',
    activeQuestId: SIDE_QUESTS[0].id,
    remainingSeconds: 20 * 60,
    isRunning: false
};

let timerHandle = null;

const dom = {
    controlsRoot: document.getElementById('grassControlsRoot'),
    questRoot: document.getElementById('questCardRoot')
};

function stopTimer() {
    if (timerHandle) {
        clearInterval(timerHandle);
        timerHandle = null;
    }
    state.isRunning = false;
}

function scoreQuest(q) {
    let score = 0;
    if (q.weather === state.weather) score += 4;
    if (q.minutes === state.minutes) score += 3;
    if (q.energy === state.energy) score += 2;
    return score;
}

function pickQuest(forceNext = false) {
    stopTimer();
    const ranked = [...SIDE_QUESTS].sort((a, b) => scoreQuest(b) - scoreQuest(a));
    const bestScore = scoreQuest(ranked[0]);
    const topPool = ranked.filter(q => scoreQuest(q) >= Math.max(4, bestScore - 2));

    if (!forceNext) {
        state.activeQuestId = topPool[0].id;
    } else {
        const pool = topPool.length > 1 ? topPool : SIDE_QUESTS;
        const idx = pool.findIndex(q => q.id === state.activeQuestId);
        state.activeQuestId = pool[(idx + 1) % pool.length].id;
    }

    state.remainingSeconds = state.minutes * 60;
    renderAll();
}

function renderAll() {
    const quest = SIDE_QUESTS.find(q => q.id === state.activeQuestId) || SIDE_QUESTS[0];
    renderGrassControls(dom.controlsRoot, state);
    renderQuestCard(dom.questRoot, {
        quest,
        remainingSeconds: state.remainingSeconds,
        isRunning: state.isRunning
    });
}

dom.controlsRoot.addEventListener('click', (e) => {
    const mBtn = e.target.closest('[data-minutes]');
    if (mBtn) {
        state.minutes = Number(mBtn.dataset.minutes);
        pickQuest(false);
        return;
    }

    const wBtn = e.target.closest('[data-weather]');
    if (wBtn) {
        state.weather = wBtn.dataset.weather;
        pickQuest(false);
        return;
    }

    const eBtn = e.target.closest('[data-energy]');
    if (eBtn) {
        state.energy = eBtn.dataset.energy;
        pickQuest(false);
        return;
    }

    if (e.target.closest('[data-action="reroll-quest"]')) {
        pickQuest(true);
    }
});

dom.questRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reroll-quest"]')) {
        pickQuest(true);
        return;
    }

    if (e.target.closest('[data-action="toggle-timer"]')) {
        if (state.isRunning) {
            stopTimer();
            renderAll();
            return;
        }
        if (state.remainingSeconds <= 0) {
            state.remainingSeconds = state.minutes * 60;
        }
        state.isRunning = true;
        renderAll();
        timerHandle = setInterval(() => {
            state.remainingSeconds = Math.max(0, state.remainingSeconds - 1);
            const readout = document.getElementById('timerReadout');
            if (readout) {
                readout.textContent = formatSeconds(state.remainingSeconds);
            }
            if (state.remainingSeconds <= 0) {
                stopTimer();
                renderAll();
            }
        }, 1000);
        return;
    }

    if (e.target.closest('[data-action="reset-timer"]')) {
        stopTimer();
        state.remainingSeconds = state.minutes * 60;
        renderAll();
        return;
    }

    const copyBtn = e.target.closest('#copyQuestBtn');
    if (copyBtn) {
        const quest = SIDE_QUESTS.find(q => q.id === state.activeQuestId) || SIDE_QUESTS[0];
        copyToClipboard(buildQuestExport(quest), copyBtn, 'Copy Side-Quest Card');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => pickQuest(false), { once: true });
} else {
    pickQuest(false);
}
