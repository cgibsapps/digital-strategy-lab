/**
 * Jeopardy Party Host & Live Scoresheet: Main Controller
 * Routes across:
 *   1. Host Dashboard (default)
 *   2. Player Phone View (?room=CODE)
 *   3. Spoiler Free TV / Projector Stage View (?stage=CODE)
 */

import {
    STORAGE_KEY,
    EMAIL_PREFS_KEY,
    EPISODE_PRESETS,
    PLAYER_COLORS,
    createFreshState,
    resizeRoster
} from './data/defaults.js';
import {
    BANK_TOTALS,
    DIFFICULTY_LABELS,
    getPresetThemeIds,
    dealBoardFromBank,
    resetSessionHistory,
    getSessionUsedCategoryIds
} from './data/themeBank.js';
import { getFallbackCluesForCategory, getRandomFinalJeopardy } from './data/fallbackClues.js';
import { computeGameAnalytics, formatCurrency } from './engine/scoringEngine.js';
import {
    getSoundMuted,
    toggleSoundMuted,
    playDailyDoubleChime,
    playUnlockCue,
    playBuzzInPing,
    playCorrectDing,
    playWrongBuzzer,
    playTimesUpBeeps,
    startFinalCountdownMusic,
    stopFinalCountdownMusic
} from './engine/soundEngine.js';
import {
    saveHostSession,
    loadHostSession,
    savePlayerSession,
    loadPlayerSession,
    createLiveRoom,
    syncHostRoom,
    pollHostRoom,
    pollStageRoom,
    pollPlayerRoom,
    joinLiveRoom,
    sendPlayerBuzz,
    submitPhoneDdWager,
    submitPhoneFinalJeopardy,
    generateCustomAiBoard
} from './engine/roomClient.js';
import {
    downloadBinaryPdf,
    buildPrintScorecardHtml,
    openMailtoEmail,
    openGmailCompose,
    copyRichEmailTable,
    buildEmailPlainBody,
    buildGroupChatRecap,
    downloadCsv,
    downloadExcelWorkbook,
    downloadMarkdown,
    downloadJsonBackup,
    downloadScoreboardPng,
    buildShareSnapshotUrl,
    parseShareSnapshotHash
} from './engine/exportEngine.js';
import { escapeHtml, renderScoreboardStrip } from './components/scoreboardStrip.js';
import { renderBoardView, renderClueModalContent } from './components/boardView.js';
import { renderTrackerView } from './components/trackerView.js';
import { renderStandingsView } from './components/standingsView.js';
import { renderGameBuilderModal, renderRoomLobbyModal } from './components/gameBuilderModal.js';
import { renderExportModal } from './components/exportModal.js';
import { renderPlayerView } from './components/playerView.js';
import { renderStageView } from './components/stageView.js';

const urlParams = new URLSearchParams(window.location.search);
const ROOM_PARAM = (urlParams.get('room') || '').trim().toUpperCase();
const STAGE_PARAM = (urlParams.get('stage') || '').trim().toUpperCase();
if (urlParams.get('embed') === 'true') {
    document.body.classList.add('is-embed');
}

let toastTimer = null;
function showToast(msg) {
    const el = document.getElementById('toastBanner');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    el.classList.add('is-visible');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        el.classList.remove('is-visible');
        setTimeout(() => { el.hidden = true; }, 220);
    }, 2800);
}

/* ============================================================================
   MODE 1: PLAYER PHONE CONTROLLER (?room=CODE)
   ============================================================================ */
if (ROOM_PARAM) {
    document.body.classList.add('is-player-mode');
    const hostShell = document.getElementById('hostShell');
    const altRoot = document.getElementById('altModeRoot');
    if (hostShell) hostShell.hidden = true;
    if (altRoot) altRoot.hidden = false;

    const saved = loadPlayerSession(ROOM_PARAM);
    const playerUi = {
        code: ROOM_PARAM,
        playerToken: saved?.playerToken || '',
        playerId: saved?.playerId || '',
        draftName: saved?.playerName || '',
        selectedSlotId: '',
        avatarColor: saved?.avatarColor || PLAYER_COLORS[0],
        joining: false,
        fjWager: 0,
        fjAnswer: '',
        lastBuzzKey: ''
    };

    let latestRoomData = null;

    async function refreshPlayer() {
        const data = await pollPlayerRoom(ROOM_PARAM, playerUi.playerToken);
        latestRoomData = data;
        // Avoid nuking user input while typing in join or wager form
        const activeId = document.activeElement?.id || '';
        const typingProtected = ['playerNameJoinInput', 'playerFjWager', 'playerFjAnswer', 'playerDdWagerInput'].includes(activeId);
        if (!typingProtected) {
            renderPlayerView(altRoot, latestRoomData, playerUi);
        }
    }

    altRoot.addEventListener('click', async (e) => {
        const target = e.target.closest('[data-action]');
        if (!target) return;
        const action = target.dataset.action;

        if (action === 'player-pick-slot') {
            playerUi.selectedSlotId = playerUi.selectedSlotId === target.dataset.slotId ? '' : target.dataset.slotId;
            renderPlayerView(altRoot, latestRoomData, playerUi);
        } else if (action === 'player-pick-color') {
            playerUi.avatarColor = target.dataset.color || PLAYER_COLORS[0];
            renderPlayerView(altRoot, latestRoomData, playerUi);
        } else if (action === 'player-buzz') {
            if (!playerUi.playerToken) return;
            target.disabled = true;
            playBuzzInPing();
            const res = await sendPlayerBuzz(ROOM_PARAM, playerUi.playerToken);
            if (res.ok) {
                showToast(res.rank === 1 ? 'You buzzed in FIRST!' : `You buzzed #${res.rank} (+${res.deltaMs}ms)`);
            } else if (res.error) {
                showToast(res.error);
            }
            await refreshPlayer();
        }
    });

    altRoot.addEventListener('input', (e) => {
        if (e.target.id === 'playerNameJoinInput') playerUi.draftName = e.target.value;
        if (e.target.id === 'playerFjWager') playerUi.fjWager = Number(e.target.value) || 0;
        if (e.target.id === 'playerFjAnswer') playerUi.fjAnswer = e.target.value;
    });

    altRoot.addEventListener('submit', async (e) => {
        if (e.target.id === 'playerJoinForm') {
            e.preventDefault();
            const nameVal = (document.getElementById('playerNameJoinInput')?.value || playerUi.draftName || '').trim();
            if (!nameVal) return;
            playerUi.joining = true;
            renderPlayerView(altRoot, latestRoomData, playerUi);
            try {
                const res = await joinLiveRoom(ROOM_PARAM, {
                    name: nameVal,
                    playerId: playerUi.selectedSlotId,
                    avatarColor: playerUi.avatarColor
                });
                playerUi.playerToken = res.playerToken;
                playerUi.playerId = res.playerId;
                playerUi.draftName = res.playerName;
                savePlayerSession(ROOM_PARAM, res);
                showToast(`Joined Room ${ROOM_PARAM} as ${res.playerName}!`);
            } catch (err) {
                showToast(err.message || 'Could not join room.');
            } finally {
                playerUi.joining = false;
                await refreshPlayer();
            }
        } else if (e.target.id === 'playerDdForm') {
            e.preventDefault();
            const wager = Number(document.getElementById('playerDdWagerInput')?.value) || 0;
            const res = await submitPhoneDdWager(ROOM_PARAM, playerUi.playerToken, wager);
            if (res.ok) showToast(`Sent Daily Double wager of ${formatCurrency(wager)}!`);
            else showToast(res.error || 'Could not send wager.');
            await refreshPlayer();
        } else if (e.target.id === 'playerFjForm') {
            e.preventDefault();
            const wager = Number(document.getElementById('playerFjWager')?.value) || 0;
            const answer = (document.getElementById('playerFjAnswer')?.value || '').trim();
            playerUi.fjWager = wager;
            playerUi.fjAnswer = answer;
            const res = await submitPhoneFinalJeopardy(ROOM_PARAM, playerUi.playerToken, wager, answer);
            if (res.ok) showToast('Final Jeopardy submission locked in!');
            else showToast(res.error || 'Could not submit Final Jeopardy.');
            await refreshPlayer();
        }
    });

    refreshPlayer();
    setInterval(() => {
        if (!document.hidden) refreshPlayer();
    }, 900);
}

/* ============================================================================
   MODE 2: TV / PROJECTOR STAGE VIEW CONTROLLER (?stage=CODE)
   ============================================================================ */
else if (STAGE_PARAM) {
    document.body.classList.add('is-stage-mode');
    const hostShell = document.getElementById('hostShell');
    const altRoot = document.getElementById('altModeRoot');
    if (hostShell) hostShell.hidden = true;
    if (altRoot) altRoot.hidden = false;

    let lastFirstBuzzKey = '';
    async function refreshStage() {
        const data = await pollStageRoom(STAGE_PARAM);
        if (data?.ok && data.buzzes && data.buzzes[0]) {
            const k = `${data.activeClue?.id}:${data.buzzGen}:${data.buzzes[0].playerId}`;
            if (k !== lastFirstBuzzKey) {
                lastFirstBuzzKey = k;
                playBuzzInPing();
            }
        }
        renderStageView(altRoot, data);
    }

    refreshStage();
    setInterval(() => {
        if (!document.hidden) refreshStage();
    }, 850);
}

/* ============================================================================
   MODE 3: HOST DASHBOARD & LIVE SCORESHEET (DEFAULT)
   ============================================================================ */
else {
    const MAX_UNDO = 50;
    let state = loadInitialState();
    let undoStack = [];
    let activeModal = null; // null | 'clue' | 'settings' | 'export' | 'bulkCats' | 'newGame' | 'builder' | 'lobby'
    let draftClue = null;

    const savedHost = loadHostSession();
    const liveRoom = {
        code: savedHost?.code || '',
        hostToken: savedHost?.hostToken || '',
        activeClueId: null,
        buzzGen: 1,
        buzzerOpen: false,
        buzzerOpenedAt: null,
        lockedOutPlayerIds: [],
        stageShowAnswer: false,
        stageShowFinalAnswer: false,
        finalPhase: 'idle',
        finalCountdownEnd: null,
        finalRevealedPlayerIds: [],
        buzzes: [],
        ddSubmission: null,
        fjSubmissions: {},
        lastBuzzPingKey: ''
    };

    const builderState = {
        mode: 'bank',
        title: 'Living Room Jeopardy Night',
        playerCount: state.players.length || 6,
        createLiveRoom: true,
        search: '',
        globalDifficulty: 'mixed',
        boardVibe: 'all',
        selectedThemeIds: getPresetThemeIds('random6'),
        themeDifficultyOverrides: {},
        aiDifficulty: 'mixed',
        aiTopicsText: '',
        isGenerating: false,
        statusMessage: ''
    };

    const uiState = {
        emailRecipients: loadSavedEmailRecipients(),
        exportPreviewTab: 'email',
        loadedFromHash: false
    };

    function loadSavedEmailRecipients() {
        try {
            return localStorage.getItem(EMAIL_PREFS_KEY) || '';
        } catch {
            return '';
        }
    }

    function saveEmailRecipients(val) {
        uiState.emailRecipients = val;
        try {
            localStorage.setItem(EMAIL_PREFS_KEY, val);
        } catch {
            // Ignore storage errors
        }
    }

    function loadInitialState() {
        if (window.location.hash && window.location.hash.startsWith('#game=')) {
            const parsed = parseShareSnapshotHash(window.location.hash, createFreshState);
            if (parsed) {
                uiState.loadedFromHash = true;
                return parsed;
            }
        }
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.players) && parsed.players.length >= 2 && Array.isArray(parsed.clues) && parsed.clues.length === 60) {
                    return parsed;
                }
            }
        } catch {
            // Fall back cleanly
        }
        return createFreshState('show5825', 6);
    }

    function buildSyncPayload() {
        const analytics = computeGameAnalytics(state);
        return {
            ...state,
            players: state.players.map((p, idx) => {
                const a = analytics.players[idx];
                return {
                    ...p,
                    liveScore: a ? a.totalScore : 0,
                    liveRank: a ? a.rank : 1,
                    liveTied: a ? a.tied : false,
                    liveCorrect: a ? a.correctCount : 0,
                    liveIncorrect: a ? a.incorrectCount : 0
                };
            })
        };
    }

    let syncDebounce = null;
    function pushHostSync(immediate = false) {
        if (!liveRoom.code || !liveRoom.hostToken) return;
        const doSync = () => {
            syncHostRoom(liveRoom.code, liveRoom.hostToken, buildSyncPayload(), {
                activeClueId: liveRoom.activeClueId,
                buzzGen: liveRoom.buzzGen,
                buzzerOpen: liveRoom.buzzerOpen,
                buzzerOpenedAt: liveRoom.buzzerOpenedAt,
                lockedOutPlayerIds: liveRoom.lockedOutPlayerIds,
                stageShowAnswer: liveRoom.stageShowAnswer,
                stageShowFinalAnswer: liveRoom.stageShowFinalAnswer,
                finalPhase: liveRoom.finalPhase,
                finalCountdownEnd: liveRoom.finalCountdownEnd,
                finalRevealedPlayerIds: liveRoom.finalRevealedPlayerIds
            }).catch(() => {});
        };
        if (immediate) {
            clearTimeout(syncDebounce);
            doSync();
        } else {
            clearTimeout(syncDebounce);
            syncDebounce = setTimeout(doSync, 140);
        }
    }

    function persistState(syncRoomNow = true) {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch {
            // Ignore private browsing quota errors
        }
        if (syncRoomNow) pushHostSync(false);
    }

    function pushUndo() {
        undoStack.push(JSON.stringify(state));
        if (undoStack.length > MAX_UNDO) undoStack.shift();
    }

    function undoLastChange() {
        if (!undoStack.length) {
            showToast('Nothing to undo yet.');
            return;
        }
        state = JSON.parse(undoStack.pop());
        persistState(true);
        renderAll();
        showToast('Last change undone.');
    }

    function syncHeaderControls(analytics) {
        const titleInput = document.getElementById('episodeTitleInput');
        const notesInput = document.getElementById('episodeNotesInput');
        if (titleInput && document.activeElement !== titleInput) titleInput.value = state.episodeTitle;
        if (notesInput && document.activeElement !== notesInput) notesInput.value = state.episodeNotes || '';

        const undoBtn = document.getElementById('undoBtn');
        if (undoBtn) {
            undoBtn.disabled = undoStack.length === 0;
            undoBtn.innerHTML = undoStack.length ? `Undo <span class="count-pill">${undoStack.length}</span>` : 'Undo';
        }

        const soundBtn = document.getElementById('soundToggleBtn');
        if (soundBtn) {
            const muted = getSoundMuted();
            soundBtn.textContent = muted ? 'Sound: Off' : 'Sound: On';
            soundBtn.setAttribute('aria-pressed', String(!muted));
        }

        const roomHeaderBtn = document.getElementById('roomHeaderBtn');
        if (roomHeaderBtn) {
            if (liveRoom.code) {
                const joined = state.players.filter(p => p.joined).length;
                roomHeaderBtn.textContent = `Room ${liveRoom.code} (${joined})`;
                roomHeaderBtn.classList.add('is-live-btn');
            } else {
                roomHeaderBtn.textContent = 'Live Room / QR';
                roomHeaderBtn.classList.remove('is-live-btn');
            }
        }

        const statsEl = document.getElementById('tabStatusReadout');
        if (statsEl) {
            statsEl.innerHTML = `Clues: <strong>${analytics.cluesPlayed}/60</strong> <span class="tab-sep">|</span> DDs: R1 ${analytics.r1DdCount}/1 &middot; R2 ${analytics.r2DdCount}/2`;
        }

        const hashBanner = document.getElementById('snapshotBanner');
        if (hashBanner) hashBanner.hidden = !uiState.loadedFromHash;
    }

    function renderAll() {
        const analytics = computeGameAnalytics(state);
        syncHeaderControls(analytics);

        document.querySelectorAll('[data-view-tab]').forEach(btn => {
            const active = btn.dataset.viewTab === state.activeTab;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-selected', String(active));
        });

        renderScoreboardStrip(document.getElementById('scoreboardStrip'), state, analytics, liveRoom);

        const viewRoot = document.getElementById('mainViewRoot');
        if (state.activeTab === 'board') {
            renderBoardView(viewRoot, state, analytics, liveRoom);
        } else if (state.activeTab === 'tracker') {
            renderTrackerView(viewRoot, state);
        } else {
            renderStandingsView(viewRoot, state, analytics, liveRoom);
        }
    }

    /* ========================================================================
       HOST LIVE POLLING LOOP (WHEN ROOM ACTIVE)
       ======================================================================== */
    async function pollLiveRoomUpdates() {
        if (!liveRoom.code || !liveRoom.hostToken || document.hidden) return;
        const data = await pollHostRoom(liveRoom.code, liveRoom.hostToken);
        if (!data || !data.ok) {
            if (data?.status === 404 || data?.status === 403) {
                // Expired or invalid room
                liveRoom.code = '';
                liveRoom.hostToken = '';
                saveHostSession(null);
                renderAll();
            }
            return;
        }

        // Sync joined players & names into host state
        let rosterChanged = false;
        if (Array.isArray(data.players)) {
            if (data.players.length > state.players.length) {
                resizeRoster(state, data.players.length);
                rosterChanged = true;
            }
            data.players.forEach((rp, idx) => {
                if (!state.players[idx]) return;
                if (rp.joined && !state.players[idx].joined) {
                    state.players[idx].joined = true;
                    if (rp.name && rp.name !== state.players[idx].name) {
                        state.players[idx].name = rp.name;
                    }
                    rosterChanged = true;
                    showToast(`${rp.name} joined on their phone!`);
                }
            });
        }

        // Sync phone buzzes
        const newBuzzes = Array.isArray(data.buzzes) ? data.buzzes : [];
        const buzzChanged = JSON.stringify(newBuzzes) !== JSON.stringify(liveRoom.buzzes);
        liveRoom.buzzes = newBuzzes;
        if (newBuzzes.length > 0 && liveRoom.activeClueId) {
            const firstKey = `${liveRoom.activeClueId}:${liveRoom.buzzGen}:${newBuzzes[0].playerId}`;
            if (firstKey !== liveRoom.lastBuzzPingKey) {
                liveRoom.lastBuzzPingKey = firstKey;
                playBuzzInPing();
            }
        }

        // Sync phone DD wager
        const ddChanged = JSON.stringify(data.ddSubmission) !== JSON.stringify(liveRoom.ddSubmission);
        liveRoom.ddSubmission = data.ddSubmission || null;

        // Sync phone Final Jeopardy submissions automatically into host entries
        const fjSubs = data.fjSubmissions || {};
        let fjChanged = JSON.stringify(fjSubs) !== JSON.stringify(liveRoom.fjSubmissions);
        liveRoom.fjSubmissions = fjSubs;
        if (fjChanged) {
            state.players.forEach((p, idx) => {
                const sub = fjSubs[p.id];
                if (sub && state.finalJeopardy.entries[idx]) {
                    state.finalJeopardy.entries[idx].wager = sub.wager;
                    if (sub.answer) state.finalJeopardy.entries[idx].answer = sub.answer;
                }
            });
            persistState(false);
        }

        if (activeModal === 'clue' && draftClue && (buzzChanged || ddChanged)) {
            // Preserve note/edit inputs if user isn't typing in them
            const activeTag = document.activeElement?.tagName;
            if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
                renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
            }
        } else if (activeModal === 'lobby' && rosterChanged) {
            renderRoomLobbyModal(document.getElementById('modalBody'), state, liveRoom);
        }

        if (rosterChanged || fjChanged) {
            const activeTag = document.activeElement?.tagName;
            if (activeTag !== 'INPUT' && activeTag !== 'TEXTAREA') {
                renderAll();
            }
        }
    }

    setInterval(pollLiveRoomUpdates, 900);

    /* ========================================================================
       MODAL SHELLS
       ======================================================================== */
    function openModalShell(kind, wide = false) {
        activeModal = kind;
        const backdrop = document.getElementById('modalBackdrop');
        const dialog = document.getElementById('modalDialog');
        if (!backdrop || !dialog) return;
        dialog.classList.toggle('is-wide', wide);
        backdrop.hidden = false;
        document.body.style.overflow = 'hidden';
    }

    function closeModalShell() {
        const wasClue = activeModal === 'clue';
        activeModal = null;
        draftClue = null;
        const backdrop = document.getElementById('modalBackdrop');
        if (backdrop) backdrop.hidden = true;
        document.body.style.overflow = '';

        if (wasClue && liveRoom.code) {
            liveRoom.activeClueId = null;
            liveRoom.buzzerOpen = false;
            liveRoom.stageShowAnswer = false;
            liveRoom.lockedOutPlayerIds = [];
            liveRoom.buzzes = [];
            liveRoom.ddSubmission = null;
            pushHostSync(true);
        }
    }

    function openClueModal(clueId) {
        const original = state.clues.find(c => c.id === clueId);
        if (!original) return;
        draftClue = JSON.parse(JSON.stringify(original));

        if (draftClue.isDailyDouble) {
            playDailyDoubleChime();
        }

        if (liveRoom.code) {
            liveRoom.activeClueId = clueId;
            liveRoom.buzzGen = (liveRoom.buzzGen || 1) + 1;
            liveRoom.buzzerOpen = Boolean(state.rules.instantBuzz && !draftClue.isDailyDouble);
            liveRoom.buzzerOpenedAt = liveRoom.buzzerOpen ? Date.now() : null;
            liveRoom.lockedOutPlayerIds = [];
            liveRoom.stageShowAnswer = false;
            liveRoom.buzzes = [];
            liveRoom.ddSubmission = null;
            liveRoom.lastBuzzPingKey = '';
            pushHostSync(true);
        }

        openModalShell('clue', true);
        renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
    }

    function openHowToPlayModal() {
        openModalShell('howto', true);
        const body = document.getElementById('modalBody');
        body.innerHTML = `
            <div class="export-modal-head">
                <div>
                    <h2>How to Play &amp; Host Guide</h2>
                    <p class="panel-sub">Everything you need to deal random trivia games from 30 preloaded themes, run phone buzzers, cast to a TV, or score a live episode.</p>
                </div>
                <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close How to Play">&times;</button>
            </div>

            <div class="guide-steps-grid">
                <div class="guide-step-card">
                    <span class="guide-step-num">1</span>
                    <h3>Pick Themes &amp; Difficulty</h3>
                    <p>Click <strong>Create Party Game</strong> and pick any of the <strong>${BANK_TOTALS.themeCount} preloaded themes</strong> (${BANK_TOTALS.clueCount.toLocaleString()} ready questions) plus your desired difficulty. Individual categories stay hidden until the board deals at random, and nothing repeats during your session.</p>
                </div>
                <div class="guide-step-card">
                    <span class="guide-step-num">2</span>
                    <h3>Optional Custom AI Mode</h3>
                    <p>Need inside jokes or a niche topic outside the 30 themes? Switch to <strong>Custom AI Topics</strong> inside Create Party Game. Workers AI writes 12 custom categories and 60 clues live in about 5 to 12 seconds.</p>
                </div>
                <div class="guide-step-card">
                    <span class="guide-step-num">3</span>
                    <h3>Connect Phones &amp; TV Stage</h3>
                    <p>Open <strong>Live Room / QR</strong> to share the Player Link (<code>?room=CODE</code>) so friends join and buzz in on their phones. Cast <strong>TV Stage View</strong> (<code>?stage=CODE</code>) onto a big screen with no answer spoilers.</p>
                </div>
                <div class="guide-step-card">
                    <span class="guide-step-num">4</span>
                    <h3>Read, Unlock &amp; Buzz</h3>
                    <p>Click any dollar tile to push the clue. Buzzers stay locked while you read aloud; press <strong>Spacebar</strong> or click <strong>Unlock Buzzers</strong> to open the millisecond queue (<code>#1 FIRST</code>, <code>+142ms</code>).</p>
                </div>
                <div class="guide-step-card">
                    <span class="guide-step-num">5</span>
                    <h3>Hover Answers &amp; Final Round</h3>
                    <p>Hover any tile or the gold answer bar inside a clue to peek privately. Open <strong>Standings &amp; Final Jeopardy!</strong> to collect secret phone wagers, play the 30 second music timer, and reveal answers on TV one by one.</p>
                </div>
                <div class="guide-step-card">
                    <span class="guide-step-num">6</span>
                    <h3>Rematches &amp; Exports</h3>
                    <p>Starting another game in the same session automatically skips categories you already played. Click <strong>Export &amp; Email</strong> anytime for PDF, Print, Mail, Gmail, Excel, CSV, JSON, or a Podium PNG card.</p>
                </div>
            </div>

            <div class="guide-shortcuts-bar">
                <strong>Host Shortcuts:</strong>
                <span><code>Space</code> Toggle buzzers</span>
                <span><code>Cmd/Ctrl + Z</code> Undo (up to 50 moves)</span>
                <span><code>Esc</code> Close dialog</span>
                <span><code>Show Clues</code> Grid hover answers</span>
            </div>

            <div class="modal-footer-actions">
                <button type="button" class="btn-outline" data-action="open-game-builder">Open 30 Theme Party Builder</button>
                <button type="button" class="btn-primary" data-action="close-modal">Got It, Back to Board</button>
            </div>
        `;
    }

    function openGameBuilder() {
        builderState.playerCount = state.players.length;
        builderState.isGenerating = false;
        openModalShell('builder', true);
        renderGameBuilderModal(document.getElementById('modalBody'), builderState);
    }

    function openRoomLobby() {
        openModalShell('lobby', true);
        renderRoomLobbyModal(document.getElementById('modalBody'), state, liveRoom);
    }

    function openExportHub() {
        openModalShell('export', true);
        renderExportModal(document.getElementById('modalBody'), state, uiState);
    }

    function openSettingsModal() {
        openModalShell('settings', false);
        const body = document.getElementById('modalBody');
        const r = state.rules;
        body.innerHTML = `
            <div class="export-modal-head">
                <div>
                    <h2>Game Rules, Roster &amp; Buzzers</h2>
                    <p class="panel-sub">Customize player count (2 to 8), buzzer lock behavior, scoring rules, and dollar rows.</p>
                </div>
                <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close Settings">&times;</button>
            </div>

            <div class="settings-stack">
                <label class="field-group">
                    <span>Number of Players or Teams (2 to 8)</span>
                    <select id="setPlayerCount" class="field-select">
                        ${[2, 3, 4, 5, 6, 7, 8].map(n => `<option value="${n}" ${state.players.length === n ? 'selected' : ''}>${n} Players / Teams</option>`).join('')}
                    </select>
                </label>

                <label class="toggle-row">
                    <input type="checkbox" id="setInstantBuzzToggle" ${r.instantBuzz ? 'checked' : ''}>
                    <div>
                        <strong>Instant Buzz Mode (Unlock buzzers immediately on clue click)</strong>
                        <small>Leave unchecked (default) to keep phone buzzers locked while you read aloud, then press Spacebar or click Unlock Buzzers.</small>
                    </div>
                </label>

                <label class="toggle-row">
                    <input type="checkbox" id="setDeductToggle" ${r.deductIncorrect ? 'checked' : ''}>
                    <div>
                        <strong>Deduct points for incorrect responses</strong>
                        <small>Standard rules subtract the clue value or Daily Double wager on wrong answers. Turn off for casual rounds.</small>
                    </div>
                </label>

                <label class="toggle-row">
                    <input type="checkbox" id="setAllowNegFinalToggle" ${r.allowNegativeInFinal ? 'checked' : ''}>
                    <div>
                        <strong>Allow players at or below $0 into Final Jeopardy</strong>
                        <small>Official rules eliminate non positive scores before Final Jeopardy. Enable this to grant a $1,000 grace wager ceiling.</small>
                    </div>
                </label>

                <div class="values-edit-grid">
                    <label class="field-group">
                        <span>Round 1 Values (5 comma separated numbers)</span>
                        <input type="text" id="setR1Values" class="field-input mono" value="${r.r1Values.join(', ')}">
                    </label>
                    <label class="field-group">
                        <span>Round 2 Values (5 comma separated numbers)</span>
                        <input type="text" id="setR2Values" class="field-input mono" value="${r.r2Values.join(', ')}">
                    </label>
                </div>
            </div>

            <div class="modal-footer-actions">
                <button type="button" class="btn-outline" data-action="restore-season26">Restore Season 26 Values</button>
                <div class="modal-footer-right">
                    <button type="button" class="btn-outline" data-action="close-modal">Cancel</button>
                    <button type="button" class="btn-primary" data-action="save-settings">Save Settings</button>
                </div>
            </div>
        `;
    }

    function openBulkCategoriesModal() {
        openModalShell('bulkCats', false);
        const body = document.getElementById('modalBody');
        body.innerHTML = `
            <div class="export-modal-head">
                <div>
                    <h2>Bulk Edit Categories</h2>
                    <p class="panel-sub">Paste 6 category names per round (one per line) to load any custom episode in seconds.</p>
                </div>
                <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close Bulk Categories">&times;</button>
            </div>
            <div class="bulk-cats-grid">
                <label class="field-group">
                    <span>Jeopardy! Round (6 lines)</span>
                    <textarea id="bulkR1Cats" class="field-textarea" rows="6">${escapeHtml(state.categories[1].join('\n'))}</textarea>
                </label>
                <label class="field-group">
                    <span>Double Jeopardy! (6 lines)</span>
                    <textarea id="bulkR2Cats" class="field-textarea" rows="6">${escapeHtml(state.categories[2].join('\n'))}</textarea>
                </label>
            </div>
            <div class="modal-footer-actions">
                <span></span>
                <div class="modal-footer-right">
                    <button type="button" class="btn-outline" data-action="close-modal">Cancel</button>
                    <button type="button" class="btn-primary" data-action="save-bulk-cats">Apply Categories</button>
                </div>
            </div>
        `;
    }

    function openNewGameModal() {
        openModalShell('newGame', false);
        const body = document.getElementById('modalBody');
        const usedCount = getSessionUsedCategoryIds().size;
        const presetCards = Object.values(EPISODE_PRESETS).map(pr => `
            <button type="button" class="preset-choice-card" data-action="load-preset" data-preset-id="${pr.id}">
                <strong>${escapeHtml(pr.label)}</strong>
                <span>${escapeHtml(pr.notes)}</span>
            </button>
        `).join('');

        body.innerHTML = `
            <div class="export-modal-head">
                <div>
                    <h2>New Game, Presets &amp; JSON Import</h2>
                    <p class="panel-sub">Deal a fresh random board from the 30 preloaded themes, switch to a TV episode scorecard, or load a saved JSON backup.</p>
                </div>
                <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close New Game">&times;</button>
            </div>

            <button type="button" class="preset-choice-card is-featured" data-action="open-game-builder">
                <strong>Create Party Game (${BANK_TOTALS.themeCount} Preloaded Themes, ${BANK_TOTALS.clueCount.toLocaleString()} Questions)</strong>
                <span>Pick themes and desired difficulty. Individual categories stay hidden and deal at random, with optional Custom AI topics if you want something niche.</span>
            </button>

            <button type="button" class="preset-choice-card" data-action="quick-deal-rematch">
                <strong>Quick Rematch: Deal 12 Fresh Random Categories Now</strong>
                <span>Uses your current theme and difficulty settings and skips all ${usedCount} categories already played during this session.</span>
            </button>

            <div class="preset-choice-list">${presetCards}</div>

            <div class="import-json-bar">
                <span>Have a saved JSON game file?</span>
                <label class="btn-outline btn-sm file-upload-label">
                    Load JSON File
                    <input type="file" id="importJsonInput" accept=".json,application/json" hidden>
                </label>
            </div>
        `;
    }

    function plantDailyDoubles(fresh) {
        const r1DdCol = Math.floor(Math.random() * 6);
        const r1DdRow = 1 + Math.floor(Math.random() * 4);
        const r1Dd = fresh.clues.find(c => c.round === 1 && c.catIndex === r1DdCol && c.rowIndex === r1DdRow);
        if (r1Dd) r1Dd.isDailyDouble = true;

        const r2Cols = [0, 1, 2, 3, 4, 5].sort(() => Math.random() - 0.5).slice(0, 2);
        r2Cols.forEach(col => {
            const row = 1 + Math.floor(Math.random() * 4);
            const dd = fresh.clues.find(c => c.round === 2 && c.catIndex === col && c.rowIndex === row);
            if (dd) dd.isDailyDouble = true;
        });
    }

    async function finishBoardLaunch(fresh, successMsg, shouldCreateRoom) {
        pushUndo();
        state = fresh;
        uiState.loadedFromHash = false;
        persistState(false);

        if (shouldCreateRoom) {
            builderState.statusMessage = 'Creating Live Multiplayer Room & QR Join Code...';
            if (activeModal === 'builder') {
                renderGameBuilderModal(document.getElementById('modalBody'), builderState);
            }
            try {
                const roomRes = await createLiveRoom(buildSyncPayload());
                liveRoom.code = roomRes.code;
                liveRoom.hostToken = roomRes.hostToken;
                liveRoom.activeClueId = null;
                liveRoom.buzzerOpen = false;
                liveRoom.finalPhase = 'idle';
                liveRoom.finalRevealedPlayerIds = [];
                saveHostSession({ code: roomRes.code, hostToken: roomRes.hostToken });
                builderState.isGenerating = false;
                renderAll();
                openRoomLobby();
                showToast(`${successMsg} Live Room ${roomRes.code} is open!`);
                return;
            } catch (err) {
                showToast(`${err.message} Board is ready in Local Host mode.`);
            }
        } else if (liveRoom.code && liveRoom.hostToken) {
            // If already connected to an active room during a rematch, sync the brand new board straight to phones and TV
            liveRoom.activeClueId = null;
            liveRoom.buzzerOpen = false;
            liveRoom.stageShowAnswer = false;
            liveRoom.stageShowFinalAnswer = false;
            liveRoom.finalPhase = 'idle';
            liveRoom.finalRevealedPlayerIds = [];
            liveRoom.buzzes = [];
            liveRoom.ddSubmission = null;
            liveRoom.fjSubmissions = {};
            pushHostSync(true);
        }

        builderState.isGenerating = false;
        closeModalShell();
        renderAll();
        showToast(successMsg);
    }

    async function launchPreloadedPartyGame(isQuickRematch = false) {
        if (!builderState.selectedThemeIds.length) {
            builderState.selectedThemeIds = getPresetThemeIds('random6');
        }
        builderState.isGenerating = true;
        builderState.statusMessage = 'Loading selected theme files and dealing 12 random hidden categories...';
        if (activeModal === 'builder') {
            renderGameBuilderModal(document.getElementById('modalBody'), builderState);
        }

        try {
            const dealt = await dealBoardFromBank({
                selectedThemeIds: builderState.selectedThemeIds,
                globalDifficulty: builderState.globalDifficulty,
                themeDifficultyOverrides: builderState.themeDifficultyOverrides,
                boardVibe: builderState.boardVibe
            });

            const fresh = createFreshState('blankCustom', isQuickRematch ? state.players.length : builderState.playerCount);
            if (isQuickRematch) {
                fresh.players.forEach((p, idx) => {
                    if (state.players[idx]) {
                        p.name = state.players[idx].name;
                        p.joined = state.players[idx].joined;
                        p.avatarColor = state.players[idx].avatarColor;
                    }
                });
            }

            const diffLabel = DIFFICULTY_LABELS[builderState.globalDifficulty] || 'Balanced Mix';
            fresh.episodeTitle = (builderState.title || 'Living Room Jeopardy Night').trim();
            fresh.episodeNotes = `Dealt randomly from ${dealt.stats.themesUsed.length} preloaded themes (${diffLabel}). Hover any tile to peek the answer.`;

            fresh.categories[1] = dealt.round1.map(c => c.shortName);
            fresh.categories[2] = dealt.round2.map(c => c.shortName);
            fresh.categoryMeta = {
                1: dealt.round1.map(c => ({
                    id: c.id,
                    fullName: c.fullName,
                    themeId: c.themeId,
                    themeName: c.themeName,
                    difficulty: c.difficulty,
                    style: c.style
                })),
                2: dealt.round2.map(c => ({
                    id: c.id,
                    fullName: c.fullName,
                    themeId: c.themeId,
                    themeName: c.themeName,
                    difficulty: c.difficulty,
                    style: c.style
                }))
            };

            [1, 2].forEach(round => {
                const roundCats = round === 1 ? dealt.round1 : dealt.round2;
                roundCats.forEach((cat, colIdx) => {
                    for (let rowIdx = 0; rowIdx < 5; rowIdx++) {
                        const clue = fresh.clues.find(c => c.round === round && c.catIndex === colIdx && c.rowIndex === rowIdx);
                        if (!clue || !cat.clues[rowIdx]) continue;
                        clue.question = cat.clues[rowIdx].question;
                        clue.answer = cat.clues[rowIdx].answer;
                    }
                });
            });

            plantDailyDoubles(fresh);

            if (dealt.finalJeopardy) {
                fresh.finalJeopardy.category = dealt.finalJeopardy.category;
                fresh.finalJeopardy.clueText = dealt.finalJeopardy.clueText;
                fresh.finalJeopardy.answer = dealt.finalJeopardy.answer;
            }

            let toastMsg = `Dealt 12 fresh random categories (${dealt.stats.sessionTotalPlayed} used this session).`;
            if (dealt.stats.recycledSession) {
                toastMsg = 'Dealt 12 categories (your selected themes ran out of unseen categories, so fresh clue sets were recycled).';
            } else if (dealt.stats.widenedDifficulty) {
                toastMsg = 'Dealt 12 fresh categories (widened to nearby difficulty levels inside your chosen themes to fill all 12 slots).';
            }

            const shouldCreateRoom = !isQuickRematch && builderState.createLiveRoom;
            await finishBoardLaunch(fresh, toastMsg, shouldCreateRoom);
        } catch (err) {
            builderState.isGenerating = false;
            if (activeModal === 'builder') {
                renderGameBuilderModal(document.getElementById('modalBody'), builderState);
            }
            showToast(err.message || 'Could not load preloaded theme files.');
        }
    }

    async function launchCustomAiPartyGame() {
        const topics = String(builderState.aiTopicsText || '')
            .split(/[\r\n,]+/)
            .map(s => s.trim())
            .filter(Boolean)
            .slice(0, 12);
        if (!topics.length) {
            showToast('Enter at least 1 custom topic first.');
            return;
        }

        builderState.isGenerating = true;
        builderState.statusMessage = 'Asking Cloudflare Workers AI (Llama 3.3 70B) to write 12 custom categories and 60 clues...';
        renderGameBuilderModal(document.getElementById('modalBody'), builderState);

        const fresh = createFreshState('blankCustom', builderState.playerCount);
        const diffTarget = builderState.aiDifficulty || 'mixed';
        fresh.episodeTitle = (builderState.title || 'Custom AI Jeopardy Night').trim();
        fresh.episodeNotes = `Custom AI board built from ${topics.length} custom topic${topics.length === 1 ? '' : 's'} (${DIFFICULTY_LABELS[diffTarget] || diffTarget}).`;

        const aiRes = await generateCustomAiBoard(topics, diffTarget, fresh.rules.r1Values, fresh.rules.r2Values);
        const usedFallback = new Set();
        let aiFilledCount = 0;

        for (let round = 1; round <= 2; round++) {
            const aiRound = round === 1 ? aiRes?.round1 : aiRes?.round2;
            const roundTitles = [];
            const roundMeta = [];

            for (let colIdx = 0; colIdx < 6; colIdx++) {
                const aiCat = aiRound?.[colIdx];
                const fallbackTitle = topics[((round - 1) * 6 + colIdx) % topics.length] || `Custom ${round}.${colIdx + 1}`;
                const title = (aiCat?.title || fallbackTitle).trim();
                const diff = aiCat?.difficulty || (diffTarget === 'mixed' ? (round === 1 ? 'medium' : 'hard') : diffTarget);
                roundTitles.push(title);
                roundMeta.push({ fullName: title, themeName: 'Custom AI', difficulty: diff, style: 'custom' });

                const fbClues = getFallbackCluesForCategory({ title, topic: 'Everyday Life & Wildcards', difficulty: diff, hint: title }, usedFallback);
                for (let rowIdx = 0; rowIdx < 5; rowIdx++) {
                    const clue = fresh.clues.find(c => c.round === round && c.catIndex === colIdx && c.rowIndex === rowIdx);
                    if (!clue) continue;
                    const aiItem = aiCat?.clues?.[rowIdx];
                    if (aiItem && aiItem.question && aiItem.answer) {
                        clue.question = aiItem.question;
                        clue.answer = aiItem.answer;
                        aiFilledCount++;
                    } else {
                        clue.question = fbClues[rowIdx].question;
                        clue.answer = fbClues[rowIdx].answer;
                    }
                }
            }
            fresh.categories[round] = roundTitles;
            fresh.categoryMeta[round] = roundMeta;
        }

        plantDailyDoubles(fresh);

        const fj = aiRes?.finalJeopardy || getRandomFinalJeopardy();
        fresh.finalJeopardy.category = fj.category;
        fresh.finalJeopardy.clueText = fj.clueText;
        fresh.finalJeopardy.answer = fj.answer;

        const msg = aiFilledCount >= 30
            ? `Workers AI wrote ${aiFilledCount} custom clues across 12 categories!`
            : 'Workers AI was unavailable offline, so local fallback clues filled the custom board.';
        await finishBoardLaunch(fresh, msg, builderState.createLiveRoom);
    }

    async function launchLiveRoomForCurrentBoard() {
        try {
            const roomRes = await createLiveRoom(buildSyncPayload());
            liveRoom.code = roomRes.code;
            liveRoom.hostToken = roomRes.hostToken;
            liveRoom.activeClueId = null;
            liveRoom.buzzerOpen = false;
            liveRoom.finalPhase = 'idle';
            liveRoom.finalRevealedPlayerIds = [];
            saveHostSession({ code: roomRes.code, hostToken: roomRes.hostToken });
            renderAll();
            openRoomLobby();
            showToast(`Live Room ${roomRes.code} is open!`);
        } catch (err) {
            showToast(err.message || 'Could not start live room.');
        }
    }

    /* ========================================================================
       HOST EVENT HANDLERS
       ======================================================================== */
    function bindHostEvents() {
        document.getElementById('episodeTitleInput')?.addEventListener('input', (e) => {
            state.episodeTitle = e.target.value;
            persistState(true);
        });
        document.getElementById('episodeNotesInput')?.addEventListener('input', (e) => {
            state.episodeNotes = e.target.value;
            persistState(true);
        });

        document.addEventListener('click', async (e) => {
            const target = e.target.closest('[data-action], [data-view-tab]');
            if (!target) {
                if (e.target.id === 'modalBackdrop') closeModalShell();
                return;
            }

            if (target.dataset.viewTab) {
                state.activeTab = target.dataset.viewTab;
                persistState(false);
                renderAll();
                return;
            }

            const action = target.dataset.action;

            switch (action) {
                case 'undo':
                    undoLastChange();
                    break;

                case 'toggle-sound': {
                    const muted = toggleSoundMuted();
                    renderAll();
                    showToast(muted ? 'Game show sound effects muted.' : 'Game show sound effects enabled.');
                    break;
                }

                case 'open-howto':
                    openHowToPlayModal();
                    break;

                case 'open-game-builder':
                    openGameBuilder();
                    break;

                case 'quick-deal-rematch':
                    await launchPreloadedPartyGame(true);
                    break;

                case 'open-room-lobby':
                    openRoomLobby();
                    break;

                case 'start-room-from-current':
                    await launchLiveRoomForCurrentBoard();
                    break;

                case 'disconnect-room':
                    liveRoom.code = '';
                    liveRoom.hostToken = '';
                    liveRoom.activeClueId = null;
                    liveRoom.buzzerOpen = false;
                    liveRoom.buzzes = [];
                    saveHostSession(null);
                    state.players.forEach(p => { p.joined = false; });
                    closeModalShell();
                    renderAll();
                    showToast('Disconnected from live room.');
                    break;

                case 'copy-text': {
                    const text = target.dataset.text || '';
                    await navigator.clipboard.writeText(text);
                    showToast(target.dataset.msg || 'Copied to clipboard!');
                    break;
                }

                case 'open-settings':
                    openSettingsModal();
                    break;

                case 'open-export-hub':
                    openExportHub();
                    break;

                case 'open-new-game':
                    openNewGameModal();
                    break;

                case 'open-bulk-cats':
                    openBulkCategoriesModal();
                    break;

                case 'close-modal':
                    closeModalShell();
                    break;

                case 'switch-round':
                    state.activeRound = Number(target.dataset.round) === 2 ? 2 : 1;
                    persistState(true);
                    renderAll();
                    break;

                case 'toggle-board-display':
                    state.boardDisplayMode = state.boardDisplayMode === 'clues' ? 'dollars' : 'clues';
                    persistState(false);
                    renderAll();
                    break;

                case 'switch-tab':
                    state.activeTab = target.dataset.tab || 'board';
                    persistState(false);
                    renderAll();
                    break;

                case 'prompt-adjust-player': {
                    const idx = Number(target.dataset.playerIdx);
                    const p = state.players[idx];
                    if (!p) break;
                    const val = window.prompt(`Enter point adjustment for ${p.name} (positive or negative number, example 400 or -600):`, '0');
                    if (val === null) break;
                    const parsed = Number(val.replace(/[^0-9.-]/g, ''));
                    if (!Number.isFinite(parsed) || parsed === 0) break;
                    pushUndo();
                    p.manualAdjustment = (Number(p.manualAdjustment) || 0) + Math.round(parsed);
                    persistState(true);
                    renderAll();
                    showToast(`Adjusted ${p.name} by ${formatCurrency(parsed, { showPlus: true })}.`);
                    break;
                }

                case 'open-clue':
                    openClueModal(target.dataset.clueId);
                    break;

                case 'toggle-edit-clue-fields': {
                    const drawer = document.getElementById('clueEditDrawer');
                    if (drawer) drawer.hidden = !drawer.hidden;
                    break;
                }

                case 'play-times-up':
                    playTimesUpBeeps();
                    break;

                // LIVE BUZZER CONTROLS
                case 'toggle-buzzers': {
                    if (!liveRoom.code) break;
                    liveRoom.buzzerOpen = !liveRoom.buzzerOpen;
                    if (liveRoom.buzzerOpen) {
                        liveRoom.buzzerOpenedAt = Date.now();
                        playUnlockCue();
                    }
                    pushHostSync(true);
                    renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                    break;
                }

                case 'reset-buzzers': {
                    if (!liveRoom.code) break;
                    liveRoom.buzzGen = (liveRoom.buzzGen || 1) + 1;
                    liveRoom.buzzes = [];
                    liveRoom.buzzerOpen = true;
                    liveRoom.buzzerOpenedAt = Date.now();
                    liveRoom.lastBuzzPingKey = '';
                    playUnlockCue();
                    pushHostSync(true);
                    renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                    break;
                }

                case 'toggle-stage-answer': {
                    if (!liveRoom.code) break;
                    liveRoom.stageShowAnswer = !liveRoom.stageShowAnswer;
                    pushHostSync(true);
                    renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                    break;
                }

                case 'buzz-award-correct': {
                    if (!draftClue) break;
                    const pIdx = Number(target.dataset.playerIdx);
                    if (pIdx >= 0 && pIdx < state.players.length) {
                        draftClue.responses[pIdx] = 1;
                        draftClue.tripleStumper = false;
                        playCorrectDing();
                        if (liveRoom.code) {
                            liveRoom.buzzerOpen = false;
                            liveRoom.stageShowAnswer = true;
                            pushHostSync(true);
                        }
                        renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                    }
                    break;
                }

                case 'buzz-mark-wrong': {
                    if (!draftClue) break;
                    const pIdx = Number(target.dataset.playerIdx);
                    const pId = target.dataset.playerId;
                    if (pIdx >= 0 && pIdx < state.players.length) {
                        draftClue.responses[pIdx] = -1;
                        playWrongBuzzer();
                        if (liveRoom.code && pId && !liveRoom.lockedOutPlayerIds.includes(pId)) {
                            liveRoom.lockedOutPlayerIds.push(pId);
                            // Reopen buzzers for remaining players if nobody else is queued
                            const remainingQueue = (liveRoom.buzzes || []).filter(b => !liveRoom.lockedOutPlayerIds.includes(b.playerId));
                            if (!remainingQueue.length) {
                                liveRoom.buzzGen = (liveRoom.buzzGen || 1) + 1;
                                liveRoom.buzzes = [];
                                liveRoom.buzzerOpen = true;
                                liveRoom.buzzerOpenedAt = Date.now();
                            }
                            pushHostSync(true);
                        }
                        renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                    }
                    break;
                }

                case 'apply-phone-dd': {
                    if (!draftClue) break;
                    draftClue.ddWager = Math.max(0, Number(target.dataset.wager) || 0);
                    renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                    showToast(`Applied phone wager of ${formatCurrency(draftClue.ddWager)}.`);
                    break;
                }

                case 'modal-resp': {
                    if (!draftClue) break;
                    const pIdx = Number(target.dataset.playerIdx);
                    const val = Number(target.dataset.val);
                    draftClue.responses[pIdx] = val;
                    if (val === 1) playCorrectDing();
                    else if (val === -1) playWrongBuzzer();
                    if (val !== 0) draftClue.tripleStumper = false;
                    renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                    break;
                }

                case 'set-true-dd': {
                    if (!draftClue) break;
                    draftClue.ddWager = Number(target.dataset.maxWager) || 0;
                    renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                    break;
                }

                case 'set-dd-result': {
                    if (!draftClue) break;
                    draftClue.ddCorrect = target.dataset.val === 'true';
                    if (draftClue.ddCorrect) playCorrectDing();
                    else playWrongBuzzer();
                    renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                    break;
                }

                case 'save-clue': {
                    if (!draftClue) break;
                    const noteEl = document.getElementById('clueNoteInput');
                    if (noteEl) draftClue.note = noteEl.value.trim();
                    const qEl = document.getElementById('clueQuestionEdit');
                    const aEl = document.getElementById('clueAnswerEdit');
                    if (qEl) draftClue.question = qEl.value.trim();
                    if (aEl) draftClue.answer = aEl.value.trim();
                    if (draftClue.isDailyDouble) {
                        const ddP = document.getElementById('clueDdPlayer');
                        const ddW = document.getElementById('clueDdWager');
                        draftClue.ddPlayerIndex = ddP ? Number(ddP.value) : (draftClue.ddPlayerIndex ?? 0);
                        draftClue.ddWager = ddW ? Math.max(0, Number(ddW.value) || 0) : draftClue.ddWager;
                        draftClue.responses = Array.from({ length: state.players.length }, () => 0);
                        draftClue.tripleStumper = false;
                    }
                    draftClue.played = true;

                    const idx = state.clues.findIndex(c => c.id === draftClue.id);
                    if (idx !== -1) {
                        pushUndo();
                        state.clues[idx] = draftClue;
                        persistState(false);
                    }
                    closeModalShell();
                    renderAll();
                    break;
                }

                case 'reset-clue': {
                    const idx = state.clues.findIndex(c => c.id === target.dataset.clueId);
                    if (idx !== -1) {
                        pushUndo();
                        const c = state.clues[idx];
                        c.played = false;
                        c.isDailyDouble = false;
                        c.ddPlayerIndex = null;
                        c.ddWager = 0;
                        c.ddCorrect = null;
                        c.responses = Array.from({ length: state.players.length }, () => 0);
                        c.tripleStumper = false;
                        c.note = '';
                        persistState(false);
                    }
                    closeModalShell();
                    renderAll();
                    showToast('Clue cleared back to unplayed.');
                    break;
                }

                // GAME BUILDER ACTIONS (30 THEME BANK + OPTIONAL CUSTOM AI)
                case 'builder-set-mode':
                    builderState.mode = target.dataset.mode === 'custom-ai' ? 'custom-ai' : 'bank';
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                    break;

                case 'builder-toggle-theme': {
                    const tid = target.dataset.themeId;
                    if (!tid) break;
                    const idx = builderState.selectedThemeIds.indexOf(tid);
                    if (idx !== -1) {
                        builderState.selectedThemeIds.splice(idx, 1);
                        delete builderState.themeDifficultyOverrides[tid];
                    } else {
                        builderState.selectedThemeIds.push(tid);
                    }
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                    break;
                }

                case 'builder-quick-themes': {
                    const preset = target.dataset.preset || 'random6';
                    builderState.selectedThemeIds = getPresetThemeIds(preset);
                    builderState.themeDifficultyOverrides = {};
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                    break;
                }

                case 'builder-clear-themes':
                    builderState.selectedThemeIds = [];
                    builderState.themeDifficultyOverrides = {};
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                    break;

                case 'builder-set-diff':
                    builderState.globalDifficulty = target.dataset.diff || 'mixed';
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                    break;

                case 'builder-set-vibe':
                    builderState.boardVibe = target.dataset.vibe || 'all';
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                    break;

                case 'builder-reset-session':
                    resetSessionHistory();
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                    showToast(`Session history cleared. All ${BANK_TOTALS.categoryCount} hidden categories are fresh again.`);
                    break;

                case 'builder-set-ai-diff':
                    builderState.aiDifficulty = target.dataset.diff || 'mixed';
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                    break;

                case 'builder-ai-preset': {
                    const preset = target.dataset.preset;
                    if (preset === 'hometown') {
                        builderState.aiTopicsText = [
                            'Washington DC Streets',
                            'Houston Food Icons',
                            'Savannah Historic Squares',
                            'Chapel Hill Basketball',
                            'Airport Layover Survival',
                            'Coffee Shop Orders'
                        ].join('\n');
                    } else if (preset === 'niche') {
                        builderState.aiTopicsText = [
                            '2000s NBA Draft Busts',
                            '90s Saturday Cartoons',
                            'Office Buzzword Translations',
                            'Classic Video Game Soundtracks',
                            'Discontinued Fast Food Items',
                            'Weird Sports Mascots'
                        ].join('\n');
                    } else {
                        builderState.aiTopicsText = '';
                    }
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                    break;
                }

                case 'builder-launch-bank':
                    await launchPreloadedPartyGame(false);
                    break;

                case 'builder-launch-ai':
                    await launchCustomAiPartyGame();
                    break;

                // TRACKER & FINAL JEOPARDY ACTIONS
                case 'set-tracker-filter':
                    state.trackerFilter = target.dataset.filter || 'all';
                    persistState(false);
                    renderAll();
                    break;

                case 'cycle-tracker-cell': {
                    const clue = state.clues.find(c => c.id === target.dataset.clueId);
                    const pIdx = Number(target.dataset.playerIdx);
                    if (!clue || clue.isDailyDouble) break;
                    pushUndo();
                    const cur = clue.responses[pIdx] || 0;
                    const next = cur === 0 ? 1 : (cur === 1 ? -1 : 0);
                    clue.responses[pIdx] = next;
                    clue.tripleStumper = false;
                    clue.played = clue.responses.some(r => r !== 0);
                    persistState(true);
                    renderAll();
                    break;
                }

                case 'toggle-hide-wagers':
                    state.hideFinalWagers = !state.hideFinalWagers;
                    persistState(false);
                    renderAll();
                    break;

                case 'set-final-phase': {
                    liveRoom.finalPhase = target.dataset.phase || 'wager';
                    liveRoom.activeClueId = null;
                    if (liveRoom.finalPhase !== 'clue') liveRoom.finalCountdownEnd = null;
                    pushHostSync(true);
                    renderAll();
                    showToast(`Final Jeopardy phase set to ${liveRoom.finalPhase.toUpperCase()}.`);
                    break;
                }

                case 'start-final-countdown': {
                    liveRoom.finalPhase = 'clue';
                    liveRoom.activeClueId = null;
                    liveRoom.finalCountdownEnd = Date.now() + 30000;
                    startFinalCountdownMusic(30);
                    pushHostSync(true);
                    renderAll();
                    showToast('Final Jeopardy 30 second countdown started!');
                    break;
                }

                case 'stop-final-music':
                    stopFinalCountdownMusic();
                    liveRoom.finalCountdownEnd = null;
                    pushHostSync(true);
                    showToast('Final Jeopardy countdown stopped.');
                    break;

                case 'reveal-final-answer':
                    liveRoom.stageShowFinalAnswer = true;
                    liveRoom.finalPhase = 'reveal';
                    pushHostSync(true);
                    showToast('Final Jeopardy answer revealed on TV Stage.');
                    break;

                case 'toggle-tv-fj-reveal': {
                    const pid = target.dataset.playerId;
                    if (!pid) break;
                    const idx = liveRoom.finalRevealedPlayerIds.indexOf(pid);
                    if (idx === -1) liveRoom.finalRevealedPlayerIds.push(pid);
                    else liveRoom.finalRevealedPlayerIds.splice(idx, 1);
                    pushHostSync(true);
                    renderAll();
                    break;
                }

                case 'set-fj-result': {
                    const pIdx = Number(target.dataset.playerIdx);
                    const val = target.dataset.val;
                    if (state.finalJeopardy.entries[pIdx]) {
                        pushUndo();
                        state.finalJeopardy.entries[pIdx].result = val;
                        if (val === 'correct') playCorrectDing();
                        else if (val === 'incorrect') playWrongBuzzer();
                        persistState(true);
                        renderAll();
                    }
                    break;
                }

                case 'restore-season26': {
                    const r1 = document.getElementById('setR1Values');
                    const r2 = document.getElementById('setR2Values');
                    if (r1) r1.value = '200, 400, 600, 800, 1000';
                    if (r2) r2.value = '400, 800, 1200, 1600, 2000';
                    break;
                }

                case 'save-settings': {
                    const count = Number(document.getElementById('setPlayerCount')?.value) || state.players.length;
                    const instantBuzz = Boolean(document.getElementById('setInstantBuzzToggle')?.checked);
                    const deduct = Boolean(document.getElementById('setDeductToggle')?.checked);
                    const allowNeg = Boolean(document.getElementById('setAllowNegFinalToggle')?.checked);
                    const parseVals = (str, fallback) => {
                        const nums = String(str || '').split(',').map(s => Math.max(0, Math.round(Number(s.trim())))).filter(n => Number.isFinite(n) && n > 0);
                        return nums.length === 5 ? nums : fallback;
                    };
                    const r1Vals = parseVals(document.getElementById('setR1Values')?.value, state.rules.r1Values);
                    const r2Vals = parseVals(document.getElementById('setR2Values')?.value, state.rules.r2Values);
                    pushUndo();
                    resizeRoster(state, count);
                    state.rules.instantBuzz = instantBuzz;
                    state.rules.deductIncorrect = deduct;
                    state.rules.allowNegativeInFinal = allowNeg;
                    state.rules.r1Values = r1Vals;
                    state.rules.r2Values = r2Vals;
                    state.clues.forEach(c => {
                        c.value = c.round === 1 ? r1Vals[c.rowIndex] : r2Vals[c.rowIndex];
                    });
                    persistState(true);
                    closeModalShell();
                    renderAll();
                    showToast('Settings updated.');
                    break;
                }

                case 'save-bulk-cats': {
                    const parseLines = (id, current) => {
                        const raw = document.getElementById(id)?.value || '';
                        const lines = raw.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
                        return current.map((fallback, i) => lines[i] || fallback);
                    };
                    pushUndo();
                    state.categories[1] = parseLines('bulkR1Cats', state.categories[1]);
                    state.categories[2] = parseLines('bulkR2Cats', state.categories[2]);
                    persistState(true);
                    closeModalShell();
                    renderAll();
                    showToast('Categories updated for both rounds.');
                    break;
                }

                case 'load-preset': {
                    const presetId = target.dataset.presetId;
                    pushUndo();
                    state = createFreshState(presetId, state.players.length);
                    uiState.loadedFromHash = false;
                    if (window.location.hash) {
                        history.replaceState(null, '', window.location.pathname + window.location.search);
                    }
                    persistState(true);
                    closeModalShell();
                    renderAll();
                    showToast(`Loaded ${EPISODE_PRESETS[presetId]?.label || 'episode preset'}.`);
                    break;
                }

                case 'save-snapshot-local':
                    uiState.loadedFromHash = false;
                    if (window.location.hash) {
                        history.replaceState(null, '', window.location.pathname + window.location.search);
                    }
                    persistState(true);
                    renderAll();
                    showToast('Saved shared snapshot to your browser.');
                    break;

                // EXPORTS
                case 'set-export-preview':
                    uiState.exportPreviewTab = target.dataset.tab || 'email';
                    renderExportModal(document.getElementById('modalBody'), state, uiState);
                    break;

                case 'quick-export-pdf':
                case 'export-pdf-download':
                    downloadBinaryPdf(state);
                    showToast('Downloaded official PDF scorecard.');
                    break;

                case 'export-print-pdf': {
                    const printRoot = document.getElementById('printScorecardRoot');
                    if (printRoot) printRoot.innerHTML = buildPrintScorecardHtml(state);
                    closeModalShell();
                    setTimeout(() => window.print(), 120);
                    break;
                }

                case 'export-mailto': {
                    const rec = document.getElementById('exportRecipientsInput')?.value || uiState.emailRecipients;
                    saveEmailRecipients(rec);
                    openMailtoEmail(state, rec);
                    showToast('Opened recap in your default mail app.');
                    break;
                }

                case 'export-gmail': {
                    const rec = document.getElementById('exportRecipientsInput')?.value || uiState.emailRecipients;
                    saveEmailRecipients(rec);
                    openGmailCompose(state, rec);
                    showToast('Opened Gmail compose window.');
                    break;
                }

                case 'copy-email-rich': {
                    const richWorked = await copyRichEmailTable(state);
                    showToast(richWorked ? 'Copied formatted HTML table (paste into Mail or Gmail).' : 'Copied email recap text.');
                    break;
                }

                case 'copy-email-plain':
                    await navigator.clipboard.writeText(buildEmailPlainBody(state));
                    showToast('Copied email recap to clipboard.');
                    break;

                case 'export-excel':
                    downloadExcelWorkbook(state);
                    showToast('Downloaded multi tab Excel workbook (.xls).');
                    break;

                case 'quick-export-csv':
                case 'export-csv':
                    downloadCsv(state);
                    showToast('Downloaded spreadsheet CSV.');
                    break;

                case 'export-markdown':
                    downloadMarkdown(state);
                    showToast('Downloaded Markdown recap (.md).');
                    break;

                case 'export-json':
                    downloadJsonBackup(state);
                    showToast('Downloaded JSON backup file.');
                    break;

                case 'export-png':
                    downloadScoreboardPng(state);
                    showToast('Downloaded podium card image (.png).');
                    break;

                case 'copy-chat-recap':
                    await navigator.clipboard.writeText(buildGroupChatRecap(state));
                    showToast('Copied group text recap to clipboard.');
                    break;

                case 'copy-share-link': {
                    const url = buildShareSnapshotUrl(state);
                    await navigator.clipboard.writeText(url);
                    showToast('Copied shareable snapshot link.');
                    break;
                }
            }
        });

        // Delegated Input Handlers
        document.addEventListener('input', (e) => {
            const el = e.target;
            const action = el.dataset.action;

            if (el.id === 'exportRecipientsInput') {
                saveEmailRecipients(el.value);
                return;
            }
            if (el.id === 'builderGameTitle') {
                builderState.title = el.value;
                return;
            }
            if (el.id === 'builderSearchInput') {
                builderState.search = el.value;
                const pos = el.selectionStart;
                renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                const nextIn = document.getElementById('builderSearchInput');
                if (nextIn) { nextIn.focus(); nextIn.setSelectionRange(pos, pos); }
                return;
            }
            if (el.id === 'builderAiTopicsInput') {
                builderState.aiTopicsText = el.value;
                const count = el.value.split(/[\r\n,]+/).map(s => s.trim()).filter(Boolean).slice(0, 12).length;
                const btn = document.querySelector('[data-action="builder-launch-ai"]');
                if (btn) btn.disabled = count < 1 || builderState.isGenerating;
                return;
            }
            if (el.id === 'clueDdWager' && draftClue) {
                draftClue.ddWager = Math.max(0, Number(el.value) || 0);
                const posBtn = document.querySelector('[data-action="set-dd-result"][data-val="true"]');
                const negBtn = document.querySelector('[data-action="set-dd-result"][data-val="false"]');
                if (posBtn) posBtn.textContent = `Correct (+${formatCurrency(draftClue.ddWager)})`;
                if (negBtn) negBtn.textContent = `Incorrect (${state.rules.deductIncorrect ? formatCurrency(-draftClue.ddWager) : '$0'})`;
                return;
            }

            if (action === 'rename-player') {
                const idx = Number(el.dataset.playerIdx);
                if (state.players[idx]) {
                    state.players[idx].name = el.value;
                    persistState(true);
                }
            } else if (action === 'rename-category') {
                const r = Number(el.dataset.round);
                const c = Number(el.dataset.catIdx);
                if (state.categories[r]) {
                    state.categories[r][c] = el.value;
                    persistState(true);
                }
            } else if (action === 'edit-clue-note') {
                const clue = state.clues.find(c => c.id === el.dataset.clueId);
                if (clue) { clue.note = el.value; persistState(true); }
            } else if (action === 'edit-fj-category') {
                state.finalJeopardy.category = el.value;
                persistState(true);
            } else if (action === 'edit-fj-clue') {
                state.finalJeopardy.clueText = el.value;
                persistState(true);
            } else if (action === 'edit-fj-official-answer') {
                state.finalJeopardy.answer = el.value;
                persistState(true);
            } else if (action === 'edit-fj-answer') {
                const idx = Number(el.dataset.playerIdx);
                if (state.finalJeopardy.entries[idx]) {
                    state.finalJeopardy.entries[idx].answer = el.value;
                    persistState(true);
                }
            } else if (action === 'edit-fj-wager') {
                const idx = Number(el.dataset.playerIdx);
                if (state.finalJeopardy.entries[idx]) {
                    state.finalJeopardy.entries[idx].wager = Math.max(0, Number(el.value) || 0);
                    persistState(true);
                    const analytics = computeGameAnalytics(state);
                    renderScoreboardStrip(document.getElementById('scoreboardStrip'), state, analytics, liveRoom);
                }
            }
        });

        // Delegated Change Handlers
        document.addEventListener('change', (e) => {
            const el = e.target;

            if (el.id === 'builderPlayerCount') {
                builderState.playerCount = Number(el.value) || 6;
                return;
            }
            if (el.id === 'builderCreateRoomToggle') {
                builderState.createLiveRoom = el.checked;
                return;
            }
            if (el.dataset.action === 'builder-theme-diff') {
                const tid = el.dataset.themeId;
                if (tid) {
                    if (el.value) builderState.themeDifficultyOverrides[tid] = el.value;
                    else delete builderState.themeDifficultyOverrides[tid];
                    renderGameBuilderModal(document.getElementById('modalBody'), builderState);
                }
                return;
            }
            if (el.id === 'clueIsDdToggle' && draftClue) {
                draftClue.isDailyDouble = el.checked;
                if (el.checked) {
                    playDailyDoubleChime();
                    if (draftClue.ddPlayerIndex === null) {
                        draftClue.ddPlayerIndex = 0;
                        draftClue.ddWager = draftClue.value;
                    }
                    if (liveRoom.code) {
                        liveRoom.buzzerOpen = false;
                        pushHostSync(true);
                    }
                }
                renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                return;
            }
            if (el.id === 'clueStumperToggle' && draftClue) {
                draftClue.tripleStumper = el.checked;
                if (el.checked) draftClue.responses = Array.from({ length: state.players.length }, () => 0);
                renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                return;
            }
            if (el.id === 'clueDdPlayer' && draftClue) {
                draftClue.ddPlayerIndex = Number(el.value);
                if (liveRoom.code) {
                    const orig = state.clues.find(c => c.id === draftClue.id);
                    if (orig) {
                        orig.isDailyDouble = true;
                        orig.ddPlayerIndex = draftClue.ddPlayerIndex;
                    }
                    pushHostSync(true);
                }
                renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
                return;
            }
            if (el.id === 'importJsonInput') {
                const file = el.files && el.files[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                    try {
                        const parsed = JSON.parse(String(reader.result || ''));
                        if (!parsed || !Array.isArray(parsed.players) || parsed.players.length < 2 || !Array.isArray(parsed.clues)) {
                            showToast('That file does not look like a valid Jeopardy scoresheet backup.');
                            return;
                        }
                        pushUndo();
                        state = parsed;
                        persistState(true);
                        closeModalShell();
                        renderAll();
                        showToast(`Imported "${state.episodeTitle}".`);
                    } catch {
                        showToast('Could not read that JSON file.');
                    }
                };
                reader.readAsText(file);
                return;
            }
            if (el.dataset.action === 'rename-player' || el.dataset.action === 'edit-fj-wager') {
                renderAll();
            }
        });

        // Keyboard shortcuts: Escape closes modal, Spacebar toggles buzzers in Clue Modal, Cmd/Ctrl+Z undoes
        document.addEventListener('keydown', (e) => {
            const tag = document.activeElement?.tagName;
            const isTyping = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

            if (e.key === 'Escape' && activeModal) {
                closeModalShell();
            } else if (e.code === 'Space' && activeModal === 'clue' && !isTyping && liveRoom.code && draftClue && !draftClue.isDailyDouble) {
                e.preventDefault();
                liveRoom.buzzerOpen = !liveRoom.buzzerOpen;
                if (liveRoom.buzzerOpen) {
                    liveRoom.buzzerOpenedAt = Date.now();
                    playUnlockCue();
                }
                pushHostSync(true);
                renderClueModalContent(document.getElementById('modalBody'), state, draftClue, liveRoom);
            } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey && !isTyping && !activeModal) {
                e.preventDefault();
                undoLastChange();
            }
        });
    }

    bindHostEvents();
    renderAll();
}
