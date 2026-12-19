import { CHAMBERS } from './data/chambers.js';
import { shuffleOptions, computeProfile, buildMirrorExportText } from './services/psychometricEngine.js';
import { exportMindGamePdf } from './services/pdfExporter.js';
import { exportShareableSummaryCardPng } from './services/summaryCardExporter.js';
import { initAmbientCanvas } from './components/ambientCanvas.js';
import { renderIntro, renderChamber } from './components/chamberView.js';
import { renderObserverSidebar } from './components/observerSidebar.js';
import { renderMirrorResults } from './components/mirrorResults.js';
import { copyToClipboard } from './utils/helpers.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialUrlMode = (params.get('mode') || '').trim().toLowerCase();

const state = {
    stage: initialUrlMode === 'observer' || initialUrlMode === 'immersive' ? 'playing' : 'intro',
    mode: initialUrlMode === 'observer' ? 'observer' : 'immersive',
    chamberIndex: 0,
    shuffledMap: {},
    choices: [],
    latestChoice: null,
    awaitingAdvance: false,
    showWeights: false,
    pdfTheme: 'twilight' // 'twilight' | 'hybrid' | 'light'
};

const dom = {
    layout: document.getElementById('mindLayout'),
    mainRoot: document.getElementById('mindMainRoot'),
    sidebarRoot: document.getElementById('observerSidebarRoot'),
    modePillBtn: document.getElementById('navModeToggle'),
    canvas: document.getElementById('ambientCanvas')
};

const ambient = initAmbientCanvas(dom.canvas);

function getShuffledOptions(chamber) {
    if (!state.shuffledMap[chamber.id]) {
        state.shuffledMap[chamber.id] = shuffleOptions(chamber.options);
    }
    return state.shuffledMap[chamber.id];
}

function getTransitionBridgeForIndex(chamberIndex) {
    if (chamberIndex <= 0) return '';
    const prevChamber = CHAMBERS[chamberIndex - 1];
    if (!prevChamber) return '';
    const prevChoice = state.choices.find((c) => c.chamberId === prevChamber.id);
    return prevChoice?.option?.nextBridge || '';
}

function updateBackdropPalette() {
    if (state.stage === 'playing') {
        const ch = CHAMBERS[state.chamberIndex];
        if (ch) {
            document.documentElement.style.setProperty('--bg-1', ch.palette[0]);
            document.documentElement.style.setProperty('--bg-2', ch.palette[1]);
            document.documentElement.style.setProperty('--bg-3', ch.palette[2]);
            ambient.setAccent(ch.accent);
        }
    } else {
        document.documentElement.style.setProperty('--bg-1', '#0e0824');
        document.documentElement.style.setProperty('--bg-2', '#21114a');
        document.documentElement.style.setProperty('--bg-3', '#0e2d48');
        ambient.setAccent('#f0abfc');
    }
}

function render() {
    const showSidebar = state.mode === 'observer' && state.stage !== 'intro';
    dom.layout.classList.toggle('has-observer', showSidebar);
    dom.sidebarRoot.hidden = !showSidebar;

    if (dom.modePillBtn) {
        dom.modePillBtn.hidden = state.stage === 'intro';
        dom.modePillBtn.textContent =
            state.mode === 'observer' ? 'Observer Sidebar: ON' : 'Observer Sidebar: OFF';
        dom.modePillBtn.setAttribute('aria-pressed', state.mode === 'observer' ? 'true' : 'false');
    }

    updateBackdropPalette();
    const profile = computeProfile(state.choices, CHAMBERS);

    if (state.stage === 'intro') {
        renderIntro(dom.mainRoot, { totalChambers: CHAMBERS.length });
    } else if (state.stage === 'playing') {
        const chamber = CHAMBERS[state.chamberIndex];
        const existing = state.choices.find((c) => c.chamberId === chamber.id);
        const transitionBridge = getTransitionBridgeForIndex(state.chamberIndex);
        renderChamber(dom.mainRoot, {
            chamber,
            index: state.chamberIndex,
            total: CHAMBERS.length,
            options: getShuffledOptions(chamber),
            selectedOptionId: existing?.option?.id || null,
            showWeights: state.showWeights && state.mode === 'observer',
            awaitingAdvance: state.awaitingAdvance,
            mode: state.mode,
            transitionBridge
        });
    } else if (state.stage === 'results') {
        renderMirrorResults(dom.mainRoot, {
            profile,
            choices: state.choices,
            mode: state.mode,
            pdfTheme: state.pdfTheme
        });
    }

    if (showSidebar) {
        renderObserverSidebar(dom.sidebarRoot, {
            choices: state.choices,
            latestChoice: state.latestChoice,
            profile,
            showWeights: state.showWeights,
            stage: state.stage
        });
    }
}

function recordChoice(optionId) {
    const chamber = CHAMBERS[state.chamberIndex];
    const option = chamber.options.find((o) => o.id === optionId);
    if (!option) return;

    const entry = {
        chamberId: chamber.id,
        chamberNumber: chamber.number,
        chamberTitle: chamber.title,
        option
    };

    const existingIdx = state.choices.findIndex((c) => c.chamberId === chamber.id);
    if (existingIdx >= 0) {
        state.choices[existingIdx] = entry;
    } else {
        state.choices.push(entry);
    }
    state.latestChoice = entry;

    if (state.mode === 'observer') {
        state.awaitingAdvance = true;
        render();
        const card = dom.sidebarRoot.querySelector('.decoder-card');
        if (card) {
            card.classList.remove('flash-pop');
            void card.offsetWidth;
            card.classList.add('flash-pop');
        }
    } else {
        state.awaitingAdvance = false;
        render();
        setTimeout(() => {
            advanceChamber();
        }, 280);
    }
}

function advanceChamber() {
    state.awaitingAdvance = false;
    if (state.chamberIndex + 1 < CHAMBERS.length) {
        state.chamberIndex += 1;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        state.stage = 'results';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

function restartGame() {
    state.stage = 'intro';
    state.chamberIndex = 0;
    state.shuffledMap = {};
    state.choices = [];
    state.latestChoice = null;
    state.awaitingAdvance = false;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function simulateRestOfRun() {
    for (let i = state.chamberIndex; i < CHAMBERS.length; i++) {
        const ch = CHAMBERS[i];
        if (state.choices.some((c) => c.chamberId === ch.id)) continue;
        const pick = ch.options[Math.floor(Math.random() * ch.options.length)];
        const entry = {
            chamberId: ch.id,
            chamberNumber: ch.number,
            chamberTitle: ch.title,
            option: pick
        };
        state.choices.push(entry);
        state.latestChoice = entry;
    }
    state.stage = 'results';
    state.awaitingAdvance = false;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', (e) => {
    const startBtn = e.target.closest('[data-start-mode]');
    if (startBtn) {
        state.mode = startBtn.dataset.startMode;
        state.stage = 'playing';
        state.chamberIndex = 0;
        state.choices = [];
        state.latestChoice = null;
        state.awaitingAdvance = false;
        render();
        return;
    }

    const optBtn = e.target.closest('[data-choose-option]');
    if (optBtn) {
        recordChoice(optBtn.dataset.chooseOption);
        return;
    }

    const themeBtn = e.target.closest('[data-pdf-theme]');
    if (themeBtn) {
        state.pdfTheme = themeBtn.dataset.pdfTheme;
        // Lightweight pressed-state update without rebuilding the entire results DOM
        dom.mainRoot.querySelectorAll('[data-pdf-theme]').forEach((btn) => {
            const active = btn.dataset.pdfTheme === state.pdfTheme;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        return;
    }

    const pdfBtn = e.target.closest('#downloadPdfBtn');
    if (pdfBtn) {
        const statusNote = document.getElementById('exportStatusNote');
        const origLabel = pdfBtn.textContent;
        pdfBtn.disabled = true;
        pdfBtn.textContent = 'Generating PDF Dossier...';
        try {
            const profile = computeProfile(state.choices, CHAMBERS);
            const filename = exportMindGamePdf({
                profile,
                choices: state.choices,
                mode: state.mode,
                themeId: state.pdfTheme
            });
            pdfBtn.textContent = 'Downloaded PDF ✓';
            if (statusNote) statusNote.textContent = `Saved ${filename} locally.`;
        } catch (err) {
            pdfBtn.textContent = 'PDF Unavailable';
            if (statusNote) statusNote.textContent = err?.message || 'Could not generate PDF right now.';
        } finally {
            setTimeout(() => {
                pdfBtn.disabled = false;
                pdfBtn.textContent = origLabel;
            }, 2200);
        }
        return;
    }

    const pngBtn = e.target.closest('#downloadPngCardBtn');
    if (pngBtn) {
        const statusNote = document.getElementById('exportStatusNote');
        const origLabel = pngBtn.textContent;
        pngBtn.disabled = true;
        pngBtn.textContent = 'Rendering Keepsake Card...';
        try {
            const profile = computeProfile(state.choices, CHAMBERS);
            const filename = exportShareableSummaryCardPng(profile);
            pngBtn.textContent = 'Saved PNG Card ✓';
            if (statusNote) statusNote.textContent = `Saved ${filename} (1200x1500 purple keepsake card).`;
        } catch (err) {
            pngBtn.textContent = 'PNG Unavailable';
            if (statusNote) statusNote.textContent = err?.message || 'Could not render summary card.';
        } finally {
            setTimeout(() => {
                pngBtn.disabled = false;
                pngBtn.textContent = origLabel;
            }, 2200);
        }
        return;
    }

    const actionEl = e.target.closest('[data-action]');
    if (actionEl) {
        const act = actionEl.dataset.action;
        if (act === 'next-chamber') {
            advanceChamber();
        } else if (act === 'prev-chamber') {
            if (state.chamberIndex > 0) {
                state.chamberIndex -= 1;
                const ch = CHAMBERS[state.chamberIndex];
                const prevChoice = state.choices.find((c) => c.chamberId === ch.id);
                state.latestChoice = prevChoice || state.latestChoice;
                state.awaitingAdvance = Boolean(prevChoice && state.mode === 'observer');
                render();
            }
        } else if (act === 'toggle-mode') {
            state.mode = state.mode === 'observer' ? 'immersive' : 'observer';
            if (state.stage === 'playing') {
                const ch = CHAMBERS[state.chamberIndex];
                const existing = state.choices.find((c) => c.chamberId === ch.id);
                state.awaitingAdvance = Boolean(existing && state.mode === 'observer');
            }
            render();
        } else if (act === 'toggle-weights') {
            state.showWeights = !state.showWeights;
            render();
        } else if (act === 'simulate-rest') {
            simulateRestOfRun();
        } else if (act === 'restart-game') {
            restartGame();
        }
        return;
    }

    const copyBtn = e.target.closest('#copyMirrorBtn');
    if (copyBtn) {
        const profile = computeProfile(state.choices, CHAMBERS);
        const text = buildMirrorExportText(profile, state.choices, state.mode);
        copyToClipboard(text, copyBtn, 'Copy Plain-Text Dossier', 'Copied Plain-Text ✓');
    }
});

document.addEventListener('keydown', (e) => {
    if (state.stage !== 'playing') return;
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

    const key = e.key.toLowerCase();
    const map = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
    if (map[key] !== undefined) {
        const btns = dom.mainRoot.querySelectorAll('[data-choose-option]');
        const target = btns[map[key]];
        if (target) target.click();
    } else if (key === 'enter' && state.mode === 'observer' && state.awaitingAdvance) {
        advanceChamber();
    }
});

render();
