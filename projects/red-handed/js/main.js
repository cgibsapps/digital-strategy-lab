/**
 * Red-Handed, Main Application Controller
 * Coordinates setup, live timers, press-and-hold privacy reveals,
 * Cloudflare KV / Workers AI link dispatch, and standalone ?d= / ?b= hydration.
 */

import { THEMES } from '../data/themes.js';
import {
    createGameState,
    generateCurrentTurn,
    resolveCurrentTurn,
    finalizeDiscovery,
    buildBoardPayload,
    generateSoloDetectiveCase,
    gradeSoloDeduction
} from './storyEngine.js';
import {
    saveRoomSession,
    loadRoomSession,
    buildRoomJoinUrl,
    createLiveRoom,
    joinLiveRoom,
    fetchLiveRoomView,
    startLiveRoom,
    submitLiveChoice,
    endLiveStory,
    castLiveVote,
    unsealLiveRoom
} from './roomClient.js';
import {
    dispatchAllLinks,
    hydrateIncomingRoute
} from './dossierBuilder.js';
import {
    renderSetupScreen,
    renderGmConfirmModal,
    renderHandoffScreen,
    renderActiveTurnScreen,
    renderOutcomeScreen,
    renderDispatchScreen,
    renderCastBoardModal,
    renderBoardScreen,
    renderStandaloneDossierScreen,
    renderTourModal,
    renderOfflineVaultScreen,
    renderSoloDetectiveScreen,
    renderMultiDeviceScreen,
    formatClock
} from './ui.js';

const appRoot = document.getElementById('appRoot');
const modalRoot = document.getElementById('modalRoot');
const toastEl = document.getElementById('rhToast');

// Detect ?embed=true for smooth cgibsonlab.com iframe integration
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const app = {
    view: 'setup', // 'setup' | 'handoff' | 'turn' | 'outcome' | 'dispatch' | 'board' | 'dossier' | 'error'
    setup: {
        playMode: 'one-phone', // 'one-phone' | 'offline' | 'multi-device' | 'solo-detective'
        joinCodeRaw: '',
        playerCount: 6,
        players: Array.from({ length: 20 }, () => ({ name: '', detail: '' })),
        hostMode: 'playing', // 'playing' | 'gm'
        hostPlayerIndex: 0,
        rosterOpen: false,
        themeCategory: 'All',
        themeId: THEMES[0].id,
        durationMinutes: 20,
        murderTone: 'theme-dependent', // 'theme-dependent' | 'noir'
        customPlacesRaw: '',
        groupNotes: '',
        stealthRed: true,
        aiPolishEnabled: true
    },
    game: null,
    currentTurn: null,
    lastOutcome: null,
    dispatch: null,
    boardPayload: null,
    standaloneDossier: null,
    hostDossierForBoard: null,
    errorMessage: '',
    // Timers
    gameSecondsLeft: 0,
    gameTimerId: null,
    debateSeconds: 600,
    debateRunning: false,
    debateTimerId: null,
    // Modals & Interactive UI flags
    showGmConfirm: false,
    showCastModal: false,
    tourStep: -1,
    gmStripVisible: false,
    hostPeekVisible: false,
    dossierNotesVisible: false,
    selectedDispatchPlayerId: null,
    collectedPlayerIds: new Set(),
    selectedSuspectId: null,
    boardRevealed: false,
    scratchpadMarks: {},
    // Offline Vault sub-state
    offlineVaultStage: 'list', // 'list' | 'lock' | 'read'
    offlineVaultPlayerId: null,
    // Solo Detective state
    soloCase: null,
    soloVeracity: {},
    soloAccusedId: null,
    soloShowHint: false,
    soloResult: null,
    // Multi-Device Live Room state
    room: {
        roomCode: '',
        token: '',
        joinUrl: '',
        stage: '', // '' | 'join' | 'active'
        view: null,
        error: '',
        joinName: '',
        joinDetail: '',
        pollId: null
    }
};

const OFFLINE_SAVE_KEY = 'rh_offline_autosave_v1';

function saveOfflineSnapshot() {
    if (!app.game || app.game.playMode !== 'offline') return;
    try {
        localStorage.setItem(OFFLINE_SAVE_KEY, JSON.stringify({
            savedAt: Date.now(),
            view: app.view,
            gameSecondsLeft: app.gameSecondsLeft,
            game: app.game,
            currentTurn: app.currentTurn,
            lastOutcome: app.lastOutcome,
            dispatch: app.dispatch,
            boardPayload: app.boardPayload,
            collectedPlayerIds: Array.from(app.collectedPlayerIds || [])
        }));
    } catch { /* ignore */ }
}

function getSavedOfflineMeta() {
    try {
        const raw = localStorage.getItem(OFFLINE_SAVE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed?.game?.players) return null;
        return {
            themeName: parsed.game.themeName,
            themeIcon: parsed.game.themeIcon,
            playerCount: parsed.game.players.length,
            roundNumber: parsed.game.roundNumber || 1
        };
    } catch {
        return null;
    }
}

function clearOfflineSnapshot() {
    try { localStorage.removeItem(OFFLINE_SAVE_KEY); } catch { /* ignore */ }
}

function stopRoomPolling() {
    if (app.room.pollId) {
        clearInterval(app.room.pollId);
        app.room.pollId = null;
    }
}

function startRoomPolling() {
    stopRoomPolling();
    app.room.pollId = setInterval(async () => {
        if (app.view !== 'multi-room' || !app.room.roomCode) {
            stopRoomPolling();
            return;
        }
        if (document.hidden) return;
        const res = await fetchLiveRoomView(app.room.roomCode, app.room.token);
        if (res.ok && res.view) {
            const prevStamp = app.room.view?.updatedAt;
            const prevStatus = app.room.view?.status;
            const prevTurn = app.room.view?.turnNumber;
            app.room.view = res.view;
            app.room.error = '';
            if (prevStamp !== res.view.updatedAt || prevStatus !== res.view.status || prevTurn !== res.view.turnNumber) {
                render();
            }
        }
    }, 2600);
}

let toastTimeout = null;
function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-shown');
    clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => toastEl.classList.remove('is-shown'), 2600);
}

function stopGameTimer() {
    if (app.gameTimerId) {
        clearInterval(app.gameTimerId);
        app.gameTimerId = null;
    }
}

function startGameTimer() {
    stopGameTimer();
    app.gameTimerId = setInterval(() => {
        if (!app.game || app.game.status !== 'playing') {
            stopGameTimer();
            return;
        }
        app.gameSecondsLeft = Math.max(0, app.gameSecondsLeft - 1);
        const clockEl = document.getElementById('liveGameClock');
        if (clockEl) {
            clockEl.textContent = formatClock(app.gameSecondsLeft);
            clockEl.classList.toggle('is-urgent', app.gameSecondsLeft <= 60);
        }
        if (app.gameSecondsLeft <= 0) {
            stopGameTimer();
            triggerDiscoveryPhase();
        }
    }, 1000);
}

function stopDebateTimer() {
    if (app.debateTimerId) {
        clearInterval(app.debateTimerId);
        app.debateTimerId = null;
    }
    app.debateRunning = false;
}

function toggleDebateTimer() {
    if (app.debateRunning) {
        stopDebateTimer();
        render();
        return;
    }
    app.debateRunning = true;
    app.debateTimerId = setInterval(() => {
        app.debateSeconds = Math.max(0, app.debateSeconds - 1);
        const el = document.getElementById('debateClockDisplay');
        if (el) el.textContent = formatClock(app.debateSeconds);
        if (app.debateSeconds <= 0) {
            stopDebateTimer();
            showToast('Debate timer reached 00:00, time to lock in your accusation!');
            render();
        }
    }, 1000);
    render();
}

async function startActualGame() {
    const s = app.setup;
    const customPlaces = s.customPlacesRaw
        .split(/[\n,]+/)
        .map(x => x.trim())
        .filter(Boolean);

    // MODE 4: SOLO PLAYER DETECTIVE
    if (s.playMode === 'solo-detective') {
        app.soloCase = generateSoloDetectiveCase({
            themeId: s.themeId,
            murderTone: s.murderTone,
            customPlaces,
            groupNotes: s.groupNotes
        });
        app.soloVeracity = {};
        app.soloAccusedId = null;
        app.soloShowHint = false;
        app.soloResult = null;
        app.view = 'solo-detective';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }

    // MODE 3: EVERYONE ON THEIR OWN DEVICE (LIVE ROOM)
    if (s.playMode === 'multi-device') {
        const theme = THEMES.find(t => t.id === s.themeId) || THEMES[0];
        app.room.error = '';
        app.room.view = null;
        app.room.stage = 'active';
        app.view = 'multi-room';
        render();
        const res = await createLiveRoom({
            theme,
            hostMode: s.hostMode,
            hostName: (s.players[0]?.name || '').trim() || 'Host',
            hostDetail: (s.players[0]?.detail || '').trim(),
            durationMinutes: s.durationMinutes,
            murderTone: s.murderTone,
            stealthRed: s.stealthRed,
            customPlaces
        });
        if (!res.ok) {
            app.room.error = res.error || 'Could not create live room.';
            render();
            return;
        }
        app.room.roomCode = res.roomCode;
        app.room.token = res.token;
        app.room.joinUrl = buildRoomJoinUrl(res.roomCode);
        app.room.view = res.view;
        startRoomPolling();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }

    // MODE 1 (ONE PHONE) & MODE 2 (OFFLINE MODE)
    const activePlayers = s.players.slice(0, s.playerCount);
    const hostIndex = s.hostMode === 'playing'
        ? Math.min(s.hostPlayerIndex, s.playerCount - 1)
        : -1;
    const isOffline = s.playMode === 'offline';

    app.game = createGameState({
        playMode: s.playMode,
        themeId: s.themeId,
        players: activePlayers,
        durationMinutes: s.durationMinutes,
        murderTone: s.murderTone,
        hostMode: s.hostMode,
        hostPlayerIndex: hostIndex,
        stealthRed: s.stealthRed,
        aiPolishEnabled: isOffline ? false : s.aiPolishEnabled,
        customPlaces,
        groupNotes: s.groupNotes
    });

    app.gameSecondsLeft = s.durationMinutes * 60;
    app.dispatch = null;
    app.boardPayload = null;
    app.collectedPlayerIds = new Set();
    app.selectedSuspectId = null;
    app.boardRevealed = false;
    app.hostDossierForBoard = null;
    app.showGmConfirm = false;
    app.offlineVaultStage = 'list';
    app.offlineVaultPlayerId = null;
    app.view = 'handoff';
    if (isOffline) saveOfflineSnapshot();
    startGameTimer();
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function triggerDiscoveryPhase() {
    stopGameTimer();
    finalizeDiscovery(app.game);
    app.boardPayload = buildBoardPayload(app.game);

    if (app.game.playMode === 'offline') {
        app.dispatch = await dispatchAllLinks(app.game, app.boardPayload, { offlineOnly: true });
        app.offlineVaultStage = 'list';
        app.offlineVaultPlayerId = null;
        app.view = 'offline-vault';
        saveOfflineSnapshot();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
    }

    app.view = 'dispatch';
    app.dispatch = null;
    app.selectedDispatchPlayerId = app.game.players[0].id;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const result = await dispatchAllLinks(app.game, app.boardPayload);
    app.dispatch = result;
    render();
}

function render() {
    if (!appRoot) return;

    if (app.view === 'setup') {
        appRoot.innerHTML = renderSetupScreen(app.setup, getSavedOfflineMeta());
    } else if (app.view === 'handoff') {
        appRoot.innerHTML = renderHandoffScreen(app.game, app.gameSecondsLeft, app.gmStripVisible);
    } else if (app.view === 'turn') {
        appRoot.innerHTML = renderActiveTurnScreen(app.game, app.currentTurn, app.gameSecondsLeft);
    } else if (app.view === 'outcome') {
        appRoot.innerHTML = renderOutcomeScreen(app.game, app.lastOutcome, app.gameSecondsLeft);
    } else if (app.view === 'offline-vault') {
        appRoot.innerHTML = renderOfflineVaultScreen(app.game, app.dispatch, app);
    } else if (app.view === 'solo-detective') {
        appRoot.innerHTML = renderSoloDetectiveScreen(app.soloCase, app);
    } else if (app.view === 'multi-room') {
        appRoot.innerHTML = renderMultiDeviceScreen(app.room, app);
    } else if (app.view === 'dispatch') {
        appRoot.innerHTML = renderDispatchScreen(app.game, app.dispatch, app);
    } else if (app.view === 'board') {
        appRoot.innerHTML = renderBoardScreen(app.boardPayload, app, app.hostDossierForBoard);
    } else if (app.view === 'dossier') {
        appRoot.innerHTML = renderStandaloneDossierScreen(app.standaloneDossier, app);
    } else if (app.view === 'error') {
        appRoot.innerHTML = `
            <section class="rh-card error-card">
                <span class="badge-mono is-crimson">LINK UNAVAILABLE</span>
                <h2>Could Not Open Case Link</h2>
                <p class="muted-copy">${app.errorMessage}</p>
                <a class="rh-btn is-primary" href="${window.location.pathname}">Start a New Red-Handed Mystery</a>
            </section>
        `;
    }

    // Render active modal if any
    if (modalRoot) {
        if (app.showGmConfirm) {
            modalRoot.innerHTML = renderGmConfirmModal(app.setup);
        } else if (app.showCastModal && app.dispatch) {
            const hostPlayer = app.game?.hostMode === 'playing'
                ? app.game.players[app.game.hostPlayerIndex]
                : null;
            const hostDossier = hostPlayer
                ? app.dispatch.dossiers.find(d => d.playerId === hostPlayer.id)
                : null;
            modalRoot.innerHTML = renderCastBoardModal(app.dispatch.boardUrl, hostDossier);
        } else if (app.tourStep >= 0) {
            modalRoot.innerHTML = renderTourModal(app.tourStep);
        } else {
            modalRoot.innerHTML = '';
        }
    }
}

/* ============================================================================
   EVENT DELEGATION (Clicks, Inputs, Press-and-Hold Privacy Drawers)
   ============================================================================ */

document.addEventListener('click', async e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.dataset.action;

    if (action === 'open-tour') {
        app.tourStep = 0;
        render();
    } else if (action === 'next-tour') {
        app.tourStep += 1;
        render();
    } else if (action === 'close-tour') {
        app.tourStep = -1;
        render();
    } else if (action === 'step-players') {
        const delta = Number(btn.dataset.delta || 0);
        app.setup.playerCount = Math.max(4, Math.min(20, app.setup.playerCount + delta));
        if (app.setup.hostPlayerIndex >= app.setup.playerCount) {
            app.setup.hostPlayerIndex = 0;
        }
        render();
    } else if (action === 'set-host-mode') {
        app.setup.hostMode = btn.dataset.mode === 'gm' ? 'gm' : 'playing';
        render();
    } else if (action === 'set-host-slot') {
        app.setup.hostPlayerIndex = Number(btn.dataset.playerIdx || 0);
        render();
    } else if (action === 'toggle-roster') {
        // Native details toggles right after click
        setTimeout(() => {
            const det = btn.closest('details');
            app.setup.rosterOpen = Boolean(det?.open);
        }, 0);
    } else if (action === 'apply-quick-paste') {
        const input = document.getElementById('quickPasteNames');
        const raw = (input?.value || '').trim();
        if (!raw) return;
        const names = raw.split(/[\n,]+/).map(n => n.trim()).filter(Boolean).slice(0, 20);
        if (names.length >= 4) {
            app.setup.playerCount = names.length;
        }
        names.forEach((n, idx) => {
            app.setup.players[idx] = { ...(app.setup.players[idx] || { detail: '' }), name: n };
        });
        app.setup.rosterOpen = true;
        showToast(`Loaded ${names.length} player names.`);
        render();
    } else if (action === 'filter-theme-cat') {
        app.setup.themeCategory = btn.dataset.cat || 'All';
        render();
    } else if (action === 'select-theme') {
        app.setup.themeId = btn.dataset.themeId;
        render();
    } else if (action === 'random-theme') {
        const pick = THEMES[Math.floor(Math.random() * THEMES.length)];
        app.setup.themeId = pick.id;
        app.setup.themeCategory = 'All';
        showToast(`Theme locked: ${pick.name}`);
        render();
    } else if (action === 'set-duration') {
        app.setup.durationMinutes = Number(btn.dataset.mins || 20);
        render();
    } else if (action === 'set-murder-tone') {
        app.setup.murderTone = btn.dataset.tone === 'noir' ? 'noir' : 'theme-dependent';
        render();
    } else if (action === 'set-play-mode') {
        app.setup.playMode = btn.dataset.playMode || 'one-phone';
        render();
    } else if (action === 'open-join-room') {
        const code = (document.getElementById('joinRoomCodeInput')?.value || app.setup.joinCodeRaw || '').trim().toUpperCase();
        if (!/^[A-Z0-9]{4,8}$/.test(code)) {
            showToast('Enter a valid 5-letter room code.');
            return;
        }
        const savedToken = loadRoomSession(code);
        app.room.roomCode = code;
        app.room.token = savedToken;
        app.room.joinUrl = buildRoomJoinUrl(code);
        app.room.stage = savedToken ? 'active' : 'join';
        app.room.error = '';
        app.view = 'multi-room';
        render();
        const res = await fetchLiveRoomView(code, savedToken);
        if (res.ok && res.view) {
            app.room.view = res.view;
            if (!res.view.me && !res.view.isHost) app.room.stage = 'join';
            else { app.room.stage = 'active'; startRoomPolling(); }
        } else {
            app.room.error = res.error || 'Room not found.';
        }
        render();
    } else if (action === 'resume-offline') {
        try {
            const parsed = JSON.parse(localStorage.getItem(OFFLINE_SAVE_KEY) || 'null');
            if (parsed && parsed.game) {
                app.game = parsed.game;
                app.gameSecondsLeft = parsed.gameSecondsLeft || 600;
                app.currentTurn = parsed.currentTurn || null;
                app.lastOutcome = parsed.lastOutcome || null;
                app.dispatch = parsed.dispatch || null;
                app.boardPayload = parsed.boardPayload || null;
                app.collectedPlayerIds = new Set(parsed.collectedPlayerIds || []);
                app.offlineVaultStage = 'list';
                app.offlineVaultPlayerId = null;
                app.view = parsed.view || 'handoff';
                if (app.game.status === 'playing') startGameTimer();
                showToast('Resumed saved offline game.');
                render();
            }
        } catch {
            clearOfflineSnapshot();
            render();
        }
    } else if (action === 'discard-offline') {
        clearOfflineSnapshot();
        showToast('Saved offline game cleared.');
        render();
    } else if (action === 'offline-open-lock') {
        app.offlineVaultPlayerId = btn.dataset.playerId;
        app.offlineVaultStage = 'lock';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'offline-reveal-dossier') {
        app.offlineVaultStage = 'read';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'offline-back-vault') {
        app.offlineVaultStage = 'list';
        app.offlineVaultPlayerId = null;
        render();
    } else if (action === 'offline-finish-dossier') {
        const pid = btn.dataset.playerId;
        if (pid) app.collectedPlayerIds.add(pid);
        app.offlineVaultStage = 'list';
        app.offlineVaultPlayerId = null;
        saveOfflineSnapshot();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'solo-toggle-hint') {
        app.soloShowHint = !app.soloShowHint;
        render();
    } else if (action === 'solo-mark-veracity') {
        const sid = btn.dataset.suspectId;
        const ver = btn.dataset.veracity;
        app.soloVeracity[sid] = app.soloVeracity[sid] === ver ? '' : ver;
        render();
    } else if (action === 'solo-select-accused') {
        app.soloAccusedId = btn.dataset.suspectId;
        render();
    } else if (action === 'solo-submit') {
        if (!app.soloCase || !app.soloAccusedId) return;
        app.soloResult = gradeSoloDeduction(app.soloCase, app.soloAccusedId, app.soloVeracity);
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'solo-replay-new') {
        app.setup.playMode = 'solo-detective';
        startActualGame();
    } else if (action === 'multi-submit-join') {
        const name = (document.getElementById('joinPlayerNameInput')?.value || app.room.joinName || '').trim();
        const detail = (document.getElementById('joinPlayerDetailInput')?.value || app.room.joinDetail || '').trim();
        if (!name) {
            app.room.error = 'Please enter your name to join.';
            render();
            return;
        }
        app.room.joinName = name;
        app.room.joinDetail = detail;
        const res = await joinLiveRoom(app.room.roomCode, name, detail);
        if (!res.ok) {
            app.room.error = res.error || 'Could not join room.';
            render();
            return;
        }
        app.room.token = res.token;
        app.room.view = res.view;
        app.room.stage = 'active';
        app.room.error = '';
        startRoomPolling();
        render();
    } else if (action === 'multi-refresh') {
        const res = await fetchLiveRoomView(app.room.roomCode, app.room.token);
        if (res.ok && res.view) {
            app.room.view = res.view;
            showToast('Lobby synced.');
            render();
        }
    } else if (action === 'multi-start-game') {
        const res = await startLiveRoom(app.room.roomCode, app.room.token);
        if (res.ok && res.view) {
            app.room.view = res.view;
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            showToast(res.error || 'Could not start room.');
        }
    } else if (action === 'multi-pick-choice') {
        const key = btn.dataset.choiceKey;
        const res = await submitLiveChoice(app.room.roomCode, app.room.token, key);
        if (res.ok && res.view) {
            app.room.view = res.view;
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
            showToast(res.error || 'Could not submit choice.');
        }
    } else if (action === 'multi-end-story') {
        const ok = window.confirm('End the story phase now and move all devices to the Investigation Board?');
        if (!ok) return;
        const res = await endLiveStory(app.room.roomCode, app.room.token);
        if (res.ok && res.view) {
            app.room.view = res.view;
            render();
        }
    } else if (action === 'multi-vote') {
        const sid = btn.dataset.playerId;
        const res = await castLiveVote(app.room.roomCode, app.room.token, sid);
        if (res.ok && res.view) {
            app.room.view = res.view;
            showToast('Vote recorded.');
            render();
        }
    } else if (action === 'multi-unseal') {
        const res = await unsealLiveRoom(app.room.roomCode, app.room.token);
        if (res.ok && res.view) {
            app.room.view = res.view;
            render();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    } else if (action === 'launch-game') {
        if (app.setup.playMode !== 'solo-detective' && app.setup.hostMode === 'gm') {
            app.showGmConfirm = true;
            render();
        } else {
            startActualGame();
        }
    } else if (action === 'cancel-gm-confirm') {
        app.showGmConfirm = false;
        app.setup.hostMode = 'playing';
        render();
    } else if (action === 'confirm-gm-start') {
        startActualGame();
    } else if (action === 'reveal-turn') {
        app.gmStripVisible = false;
        app.currentTurn = generateCurrentTurn(app.game);
        app.view = 'turn';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'pick-choice') {
        const key = btn.dataset.choiceKey;
        app.lastOutcome = resolveCurrentTurn(app.game, key);
        app.view = 'outcome';
        saveOfflineSnapshot();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'clear-and-pass') {
        app.view = 'handoff';
        app.currentTurn = null;
        app.lastOutcome = null;
        saveOfflineSnapshot();
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'prompt-early-discovery') {
        const ok = window.confirm('End the pass-and-play phase now and generate everyone’s private dossier links?');
        if (ok) triggerDiscoveryPhase();
    } else if (action === 'select-dispatch-player') {
        app.selectedDispatchPlayerId = btn.dataset.playerId;
        render();
    } else if (action === 'mark-collected') {
        const pid = btn.dataset.playerId;
        app.collectedPlayerIds.add(pid);
        const nextUncollected = app.game.players.find(p => !app.collectedPlayerIds.has(p.id));
        if (nextUncollected) app.selectedDispatchPlayerId = nextUncollected.id;
        render();
    } else if (action === 'copy-player-link' || action === 'copy-board-link') {
        const url = btn.dataset.url;
        const label = btn.dataset.name ? `${btn.dataset.name}’s dossier link` : 'Public Board link';
        try {
            await navigator.clipboard.writeText(url);
            showToast(`Copied ${label}!`);
        } catch {
            showToast('Copy failed, long-press or scan QR instead.');
        }
    } else if (action === 'share-player-link') {
        const url = btn.dataset.url;
        const name = btn.dataset.name || 'Player';
        try {
            await navigator.share({
                title: `Red-Handed, ${name}’s Private Dossier`,
                text: `Here is your private evening dossier for Red-Handed (eyes only):`,
                url
            });
        } catch {
            // User canceled share sheet
        }
    } else if (action === 'open-board-shared') {
        const hostPlayer = app.game.players[app.game.hostPlayerIndex];
        app.hostDossierForBoard = app.dispatch.dossiers.find(d => d.playerId === hostPlayer.id) || null;
        app.view = 'board';
        app.debateSeconds = 600;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'open-board-gm') {
        app.hostDossierForBoard = null;
        app.view = 'board';
        app.debateSeconds = 600;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'open-board-cast') {
        app.showCastModal = true;
        render();
    } else if (action === 'close-cast-modal') {
        app.showCastModal = false;
        render();
    } else if (action === 'switch-to-host-dossier') {
        const hostPlayer = app.game.players[app.game.hostPlayerIndex];
        const hostDossier = app.dispatch.dossiers.find(d => d.playerId === hostPlayer.id);
        app.showCastModal = false;
        app.standaloneDossier = hostDossier;
        app.view = 'dossier';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'toggle-debate-timer') {
        toggleDebateTimer();
    } else if (action === 'set-debate-mins') {
        stopDebateTimer();
        app.debateSeconds = Number(btn.dataset.mins || 10) * 60;
        render();
    } else if (action === 'select-suspect') {
        app.selectedSuspectId = btn.dataset.playerId;
        render();
    } else if (action === 'unseal-truth') {
        if (!app.selectedSuspectId) return;
        stopDebateTimer();
        app.boardRevealed = true;
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'cycle-scratch') {
        const name = btn.dataset.name;
        const curr = app.scratchpadMarks[name] || '';
        const next = curr === '' ? 'cleared' : (curr === 'cleared' ? 'suspect' : '');
        app.scratchpadMarks[name] = next;
        render();
    } else if (action === 'new-game') {
        stopGameTimer();
        stopDebateTimer();
        stopRoomPolling();
        if (app.game?.playMode === 'offline' && app.boardRevealed) clearOfflineSnapshot();
        app.game = null;
        app.dispatch = null;
        app.boardPayload = null;
        app.hostDossierForBoard = null;
        app.boardRevealed = false;
        app.selectedSuspectId = null;
        app.view = 'setup';
        render();
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
});

// Live inputs (slider, roster fields, custom places, checkboxes)
document.addEventListener('input', e => {
    const t = e.target;
    if (t.id === 'playerCountSlider') {
        app.setup.playerCount = Number(t.value);
        if (app.setup.hostPlayerIndex >= app.setup.playerCount) app.setup.hostPlayerIndex = 0;
        render();
    } else if (t.dataset.playerIdx !== undefined && t.dataset.field) {
        const idx = Number(t.dataset.playerIdx);
        app.setup.players[idx] = {
            ...(app.setup.players[idx] || { name: '', detail: '' }),
            [t.dataset.field]: t.value
        };
    } else if (t.id === 'customPlacesInput') {
        app.setup.customPlacesRaw = t.value;
    } else if (t.id === 'groupNotesInput') {
        app.setup.groupNotes = t.value;
    } else if (t.id === 'multiHostNameInput') {
        app.setup.players[0] = { ...(app.setup.players[0] || { detail: '' }), name: t.value };
    } else if (t.id === 'multiHostDetailInput') {
        app.setup.players[0] = { ...(app.setup.players[0] || { name: '' }), detail: t.value };
    } else if (t.id === 'joinRoomCodeInput') {
        app.setup.joinCodeRaw = t.value.toUpperCase();
    } else if (t.id === 'joinPlayerNameInput') {
        app.room.joinName = t.value;
    } else if (t.id === 'joinPlayerDetailInput') {
        app.room.joinDetail = t.value;
    }
});

document.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'stealthRedToggle') {
        app.setup.stealthRed = t.checked;
    } else if (t.id === 'aiPolishToggle') {
        app.setup.aiPolishEnabled = t.checked;
    }
});

// Press-and-Hold Privacy Controls (Mouse + Touch Safe)
function setHoldTarget(target, visible) {
    if (target === 'gm-strip') {
        app.gmStripVisible = visible;
        document.getElementById('gmStripPanel')?.classList.toggle('is-visible', visible);
    } else if (target === 'host-dossier') {
        app.hostPeekVisible = visible;
        document.getElementById('hostPeekOverlay')?.classList.toggle('is-visible', visible);
    } else if (target === 'dossier-notes') {
        app.dossierNotesVisible = visible;
        document.getElementById('dossierNotesDrawer')?.classList.toggle('is-visible', visible);
    }
}

let activeHoldTarget = null;
document.addEventListener('pointerdown', e => {
    const btn = e.target.closest('[data-hold-target]');
    if (!btn) return;
    e.preventDefault();
    activeHoldTarget = btn.dataset.holdTarget;
    setHoldTarget(activeHoldTarget, true);
});

const releaseHold = () => {
    if (!activeHoldTarget) return;
    setHoldTarget(activeHoldTarget, false);
    activeHoldTarget = null;
};
document.addEventListener('pointerup', releaseHold);
document.addEventListener('pointercancel', releaseHold);
window.addEventListener('blur', releaseHold);

// Bootstrap: check if opened via ?d= / #d= (player dossier) or ?b= / #b= (public board)
async function boot() {
    const incoming = await hydrateIncomingRoute();
    if (incoming.route === 'room') {
        const code = incoming.roomCode;
        const savedToken = loadRoomSession(code);
        app.room.roomCode = code;
        app.room.token = savedToken;
        app.room.joinUrl = buildRoomJoinUrl(code);
        app.room.stage = savedToken ? 'active' : 'join';
        app.view = 'multi-room';
        render();
        const res = await fetchLiveRoomView(code, savedToken);
        if (res.ok && res.view) {
            app.room.view = res.view;
            if (!res.view.me && !res.view.isHost) app.room.stage = 'join';
            else { app.room.stage = 'active'; startRoomPolling(); }
        } else {
            app.room.error = res.error || 'Could not find this live room.';
        }
        render();
        return;
    } else if (incoming.route === 'dossier') {
        app.standaloneDossier = incoming.payload;
        app.view = 'dossier';
    } else if (incoming.route === 'board') {
        app.boardPayload = incoming.payload;
        app.view = 'board';
    } else if (incoming.route === 'error') {
        app.errorMessage = incoming.message;
        app.view = 'error';
    } else {
        app.view = 'setup';
    }
    render();
}

boot();
