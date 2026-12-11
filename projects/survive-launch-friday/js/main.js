import { INITIAL_STATS, SCENES, evaluateEnding } from './data/storyData.js';
import { clampStat, buildPostMortemCard, copyToClipboard } from './utils/helpers.js';
import { renderMetersBar } from './components/metersBar.js';
import { renderSceneCard } from './components/sceneCard.js';
import { renderLogPanel } from './components/logPanel.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function createFreshState() {
    return {
        stepIndex: 0,
        stats: { ...INITIAL_STATS },
        flags: {},
        log: []
    };
}

let state = createFreshState();

const dom = {
    metersRoot: document.getElementById('metersRoot'),
    sceneRoot: document.getElementById('sceneRoot'),
    logRoot: document.getElementById('logRoot')
};

function renderAll() {
    renderMetersBar(dom.metersRoot, state.stats);
    renderSceneCard(dom.sceneRoot, state);
    renderLogPanel(dom.logRoot, state.log);
}

function restartGame() {
    state = createFreshState();
    renderAll();
}

dom.metersRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="restart-game"]')) {
        restartGame();
    }
});

dom.sceneRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="restart-game"]')) {
        restartGame();
        return;
    }

    const copyBtn = e.target.closest('#copyPostMortemBtn');
    if (copyBtn) {
        const ending = evaluateEnding(state.stats, state.flags);
        copyToClipboard(buildPostMortemCard(state.stats, ending, state.log), copyBtn, 'Copy Launch Post-Mortem Card');
        return;
    }

    const choiceBtn = e.target.closest('[data-choice-idx]');
    if (!choiceBtn) return;

    const scene = SCENES[state.stepIndex];
    if (!scene) return;
    const choice = scene.choices[Number(choiceBtn.dataset.choiceIdx)];
    if (!choice) return;

    state.stats.sanity = clampStat(state.stats.sanity + choice.delta.sanity);
    state.stats.uptime = clampStat(state.stats.uptime + choice.delta.uptime);
    state.stats.calm = clampStat(state.stats.calm + choice.delta.calm);
    if (choice.flag) {
        state.flags[choice.flag] = true;
    }

    state.log.push({
        time: scene.time.split('•')[0].trim(),
        sceneTitle: scene.title,
        choiceLabel: choice.label,
        outcome: choice.outcome,
        delta: choice.delta
    });

    state.stepIndex += 1;
    renderAll();
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
