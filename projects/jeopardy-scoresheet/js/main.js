/**
 * Jeopardy Scoresheet & Live Host — Main Controller
 * Manages localStorage persistence, 50 step Undo history, URL hash snapshots,
 * modals, presets, bulk category editor, and the full Export & Share Hub.
 */

import {
    STORAGE_KEY,
    EMAIL_PREFS_KEY,
    EPISODE_PRESETS,
    createFreshState
} from './data/defaults.js';
import { computeGameAnalytics, formatCurrency } from './engine/scoringEngine.js';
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
import { renderExportModal } from './components/exportModal.js';

const MAX_UNDO = 50;

let state = loadInitialState();
let undoStack = [];
let activeModal = null; // null | 'clue' | 'settings' | 'export' | 'bulkCats' | 'newGame'
let draftClue = null;

const uiState = {
    emailRecipients: loadSavedEmailRecipients(),
    exportPreviewTab: 'email',
    loadedFromHash: false
};

// Detect ?embed=true mode for clean iframe hosting inside lab workbenches
const urlParams = new URLSearchParams(window.location.search);
if (urlParams.get('embed') === 'true') {
    document.body.classList.add('is-embed');
}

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
        // Ignore storage quota errors
    }
}

function loadInitialState() {
    // 1. Check URL snapshot hash first (#game=...)
    if (window.location.hash && window.location.hash.startsWith('#game=')) {
        const parsed = parseShareSnapshotHash(window.location.hash, createFreshState);
        if (parsed) {
            uiState.loadedFromHash = true;
            return parsed;
        }
    }
    // 2. Check localStorage
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && Array.isArray(parsed.players) && parsed.players.length === 6 && Array.isArray(parsed.clues) && parsed.clues.length === 60) {
                return parsed;
            }
        }
    } catch {
        // Fall back to fresh Show #5825 state
    }
    return createFreshState('show5825');
}

function persistState() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
        // Ignore private browsing storage limits
    }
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
    persistState();
    renderAll();
    showToast('Last change undone.');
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

function syncEpisodeHeaderInputs() {
    const titleInput = document.getElementById('episodeTitleInput');
    const dateInput = document.getElementById('episodeDateInput');
    const notesInput = document.getElementById('episodeNotesInput');
    if (titleInput && document.activeElement !== titleInput) titleInput.value = state.episodeTitle;
    if (dateInput && document.activeElement !== dateInput) dateInput.value = state.episodeDate || '';
    if (notesInput && document.activeElement !== notesInput) notesInput.value = state.episodeNotes || '';

    const undoBtn = document.getElementById('undoBtn');
    if (undoBtn) {
        undoBtn.disabled = undoStack.length === 0;
        undoBtn.textContent = undoStack.length ? `Undo (${undoStack.length})` : 'Undo';
    }

    const hashBanner = document.getElementById('snapshotBanner');
    if (hashBanner) {
        hashBanner.hidden = !uiState.loadedFromHash;
    }
}

function renderAll() {
    const analytics = computeGameAnalytics(state);
    syncEpisodeHeaderInputs();

    // Update top view tabs
    document.querySelectorAll('[data-view-tab]').forEach(btn => {
        const active = btn.dataset.viewTab === state.activeTab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
    });

    renderScoreboardStrip(document.getElementById('scoreboardStrip'), state, analytics);

    const viewRoot = document.getElementById('mainViewRoot');
    if (state.activeTab === 'board') {
        renderBoardView(viewRoot, state, analytics);
    } else if (state.activeTab === 'tracker') {
        renderTrackerView(viewRoot, state);
    } else {
        renderStandingsView(viewRoot, state, analytics);
    }
}

/* ============================================================================
   MODAL CONTROLLERS
   ============================================================================ */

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
    activeModal = null;
    draftClue = null;
    const backdrop = document.getElementById('modalBackdrop');
    if (backdrop) backdrop.hidden = true;
    document.body.style.overflow = '';
}

function openClueModal(clueId) {
    const original = state.clues.find(c => c.id === clueId);
    if (!original) return;
    draftClue = JSON.parse(JSON.stringify(original));
    openModalShell('clue', false);
    renderClueModalContent(document.getElementById('modalBody'), state, draftClue);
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
                <h2>Game Rules &amp; Clue Values</h2>
                <p class="panel-sub">Adjust scoring rules or customize dollar values for any Jeopardy era or house rules.</p>
            </div>
            <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close Settings">&times;</button>
        </div>

        <div class="settings-stack">
            <label class="toggle-row">
                <input type="checkbox" id="setDeductToggle" ${r.deductIncorrect ? 'checked' : ''}>
                <div>
                    <strong>Deduct points for incorrect responses</strong>
                    <small>Standard broadcast rules subtract the clue value or Daily Double wager on wrong answers. Turn off for casual family rounds.</small>
                </div>
            </label>

            <label class="toggle-row">
                <input type="checkbox" id="setAllowNegFinalToggle" ${r.allowNegativeInFinal ? 'checked' : ''}>
                <div>
                    <strong>Allow players at or below $0 into Final Jeopardy</strong>
                    <small>Official rules eliminate non positive scores before Final Jeopardy. Enable this to give everyone a $1,000 grace wager ceiling.</small>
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
                <button type="button" class="btn-primary" data-action="save-settings">Save Rules</button>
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
                <p class="panel-sub">Paste 6 category names per round (one per line) to load a new episode in seconds.</p>
            </div>
            <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close Bulk Categories">&times;</button>
        </div>
        <div class="bulk-cats-grid">
            <label class="field-group">
                <span>Jeopardy Round (6 lines)</span>
                <textarea id="bulkR1Cats" class="field-textarea" rows="6">${escapeHtml(state.categories[1].join('\n'))}</textarea>
            </label>
            <label class="field-group">
                <span>Double Jeopardy (6 lines)</span>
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
    const presetCards = Object.values(EPISODE_PRESETS).map(pr => `
        <button type="button" class="preset-choice-card" data-action="load-preset" data-preset-id="${pr.id}">
            <strong>${escapeHtml(pr.label)}</strong>
            <span>${escapeHtml(pr.notes)}</span>
        </button>
    `).join('');

    body.innerHTML = `
        <div class="export-modal-head">
            <div>
                <h2>New Game or Load Preset</h2>
                <p class="panel-sub">Start a fresh episode, test the Sample Game Night, or import a saved JSON backup file.</p>
            </div>
            <button type="button" class="icon-close-btn" data-action="close-modal" aria-label="Close New Game">&times;</button>
        </div>
        <div class="preset-choice-list">${presetCards}</div>
        <div class="import-json-bar">
            <span>Have a saved JSON game file?</span>
            <label class="btn-outline btn-sm file-upload-label">
                Import JSON File
                <input type="file" id="importJsonInput" accept=".json,application/json" hidden>
            </label>
        </div>
    `;
}

/* ============================================================================
   EVENT HANDLERS
   ============================================================================ */

function bindGlobalEvents() {
    // Episode header inputs
    document.getElementById('episodeTitleInput')?.addEventListener('input', (e) => {
        state.episodeTitle = e.target.value;
        persistState();
    });
    document.getElementById('episodeDateInput')?.addEventListener('change', (e) => {
        state.episodeDate = e.target.value;
        persistState();
    });
    document.getElementById('episodeNotesInput')?.addEventListener('input', (e) => {
        state.episodeNotes = e.target.value;
        persistState();
    });

    // Global delegated clicks
    document.addEventListener('click', async (e) => {
        const target = e.target.closest('[data-action], [data-view-tab]');
        if (!target) {
            if (e.target.id === 'modalBackdrop') closeModalShell();
            return;
        }

        if (target.dataset.viewTab) {
            state.activeTab = target.dataset.viewTab;
            persistState();
            renderAll();
            return;
        }

        const action = target.dataset.action;

        switch (action) {
            case 'undo':
                undoLastChange();
                break;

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
                persistState();
                renderAll();
                break;

            case 'switch-tab':
                state.activeTab = target.dataset.tab || 'board';
                persistState();
                renderAll();
                break;

            case 'adjust-player': {
                const idx = Number(target.dataset.playerIdx);
                const delta = Number(target.dataset.delta) || 0;
                if (state.players[idx]) {
                    pushUndo();
                    state.players[idx].manualAdjustment = (Number(state.players[idx].manualAdjustment) || 0) + delta;
                    persistState();
                    renderAll();
                }
                break;
            }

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
                persistState();
                renderAll();
                showToast(`Adjusted ${p.name} by ${formatCurrency(parsed, { showPlus: true })}.`);
                break;
            }

            case 'open-clue':
                openClueModal(target.dataset.clueId);
                break;

            case 'modal-resp': {
                if (!draftClue) break;
                const pIdx = Number(target.dataset.playerIdx);
                const val = Number(target.dataset.val);
                draftClue.responses[pIdx] = val;
                if (val !== 0) draftClue.tripleStumper = false;
                renderClueModalContent(document.getElementById('modalBody'), state, draftClue);
                break;
            }

            case 'set-true-dd': {
                if (!draftClue) break;
                draftClue.ddWager = Number(target.dataset.maxWager) || 0;
                renderClueModalContent(document.getElementById('modalBody'), state, draftClue);
                break;
            }

            case 'set-dd-result': {
                if (!draftClue) break;
                draftClue.ddCorrect = target.dataset.val === 'true';
                renderClueModalContent(document.getElementById('modalBody'), state, draftClue);
                break;
            }

            case 'save-clue': {
                if (!draftClue) break;
                const noteEl = document.getElementById('clueNoteInput');
                if (noteEl) draftClue.note = noteEl.value.trim();
                if (draftClue.isDailyDouble) {
                    const ddP = document.getElementById('clueDdPlayer');
                    const ddW = document.getElementById('clueDdWager');
                    draftClue.ddPlayerIndex = ddP ? Number(ddP.value) : (draftClue.ddPlayerIndex ?? 0);
                    draftClue.ddWager = ddW ? Math.max(0, Number(ddW.value) || 0) : draftClue.ddWager;
                    draftClue.responses = [0, 0, 0, 0, 0, 0];
                    draftClue.tripleStumper = false;
                }
                draftClue.played = true;

                const idx = state.clues.findIndex(c => c.id === draftClue.id);
                if (idx !== -1) {
                    pushUndo();
                    state.clues[idx] = draftClue;
                    persistState();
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
                    c.responses = [0, 0, 0, 0, 0, 0];
                    c.tripleStumper = false;
                    c.note = '';
                    persistState();
                }
                closeModalShell();
                renderAll();
                showToast('Clue cleared back to unplayed.');
                break;
            }

            case 'set-tracker-filter':
                state.trackerFilter = target.dataset.filter || 'all';
                persistState();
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
                persistState();
                renderAll();
                break;
            }

            case 'toggle-hide-wagers':
                state.hideFinalWagers = !state.hideFinalWagers;
                persistState();
                renderAll();
                break;

            case 'set-fj-result': {
                const pIdx = Number(target.dataset.playerIdx);
                const val = target.dataset.val;
                if (state.finalJeopardy.entries[pIdx]) {
                    pushUndo();
                    state.finalJeopardy.entries[pIdx].result = val;
                    persistState();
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
                const deduct = Boolean(document.getElementById('setDeductToggle')?.checked);
                const allowNeg = Boolean(document.getElementById('setAllowNegFinalToggle')?.checked);
                const parseVals = (str, fallback) => {
                    const nums = String(str || '').split(',').map(s => Math.max(0, Math.round(Number(s.trim())))).filter(n => Number.isFinite(n) && n > 0);
                    return nums.length === 5 ? nums : fallback;
                };
                const r1Vals = parseVals(document.getElementById('setR1Values')?.value, state.rules.r1Values);
                const r2Vals = parseVals(document.getElementById('setR2Values')?.value, state.rules.r2Values);
                pushUndo();
                state.rules.deductIncorrect = deduct;
                state.rules.allowNegativeInFinal = allowNeg;
                state.rules.r1Values = r1Vals;
                state.rules.r2Values = r2Vals;
                state.clues.forEach(c => {
                    c.value = c.round === 1 ? r1Vals[c.rowIndex] : r2Vals[c.rowIndex];
                });
                persistState();
                closeModalShell();
                renderAll();
                showToast('Scoring rules updated.');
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
                persistState();
                closeModalShell();
                renderAll();
                showToast('Categories updated for both rounds.');
                break;
            }

            case 'load-preset': {
                const presetId = target.dataset.presetId;
                pushUndo();
                state = createFreshState(presetId);
                uiState.loadedFromHash = false;
                if (window.location.hash) {
                    history.replaceState(null, '', window.location.pathname + window.location.search);
                }
                persistState();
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
                persistState();
                renderAll();
                showToast('Saved shared snapshot to your browser.');
                break;

            // EXPORT ACTIONS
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
                if (printRoot) {
                    printRoot.innerHTML = buildPrintScorecardHtml(state);
                }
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

    // Delegated input & change handlers
    document.addEventListener('input', (e) => {
        const el = e.target;
        const action = el.dataset.action;

        if (el.id === 'exportRecipientsInput') {
            saveEmailRecipients(el.value);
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
                persistState();
            }
        } else if (action === 'rename-category') {
            const r = Number(el.dataset.round);
            const c = Number(el.dataset.catIdx);
            if (state.categories[r]) {
                state.categories[r][c] = el.value;
                persistState();
            }
        } else if (action === 'edit-clue-note') {
            const clue = state.clues.find(c => c.id === el.dataset.clueId);
            if (clue) {
                clue.note = el.value;
                persistState();
            }
        } else if (action === 'edit-fj-category') {
            state.finalJeopardy.category = el.value;
            persistState();
        } else if (action === 'edit-fj-note') {
            state.finalJeopardy.clueNote = el.value;
            persistState();
        } else if (action === 'edit-fj-wager') {
            const idx = Number(el.dataset.playerIdx);
            if (state.finalJeopardy.entries[idx]) {
                state.finalJeopardy.entries[idx].wager = Math.max(0, Number(el.value) || 0);
                persistState();
                // Keep live scoreboard synced without losing focus
                const analytics = computeGameAnalytics(state);
                renderScoreboardStrip(document.getElementById('scoreboardStrip'), state, analytics);
            }
        }
    });

    document.addEventListener('change', (e) => {
        const el = e.target;

        if (el.id === 'clueIsDdToggle' && draftClue) {
            draftClue.isDailyDouble = el.checked;
            if (el.checked && draftClue.ddPlayerIndex === null) {
                draftClue.ddPlayerIndex = 0;
                draftClue.ddWager = draftClue.value;
            }
            renderClueModalContent(document.getElementById('modalBody'), state, draftClue);
            return;
        }

        if (el.id === 'clueStumperToggle' && draftClue) {
            draftClue.tripleStumper = el.checked;
            if (el.checked) draftClue.responses = [0, 0, 0, 0, 0, 0];
            renderClueModalContent(document.getElementById('modalBody'), state, draftClue);
            return;
        }

        if (el.id === 'clueDdPlayer' && draftClue) {
            draftClue.ddPlayerIndex = Number(el.value);
            renderClueModalContent(document.getElementById('modalBody'), state, draftClue);
            return;
        }

        if (el.id === 'importJsonInput') {
            const file = el.files && el.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = () => {
                try {
                    const parsed = JSON.parse(String(reader.result || ''));
                    if (!parsed || !Array.isArray(parsed.players) || parsed.players.length !== 6 || !Array.isArray(parsed.clues)) {
                        showToast('That file does not look like a valid Jeopardy scoresheet backup.');
                        return;
                    }
                    pushUndo();
                    state = parsed;
                    persistState();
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

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && activeModal) {
            closeModalShell();
        } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
            const tag = document.activeElement?.tagName;
            if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !activeModal) {
                e.preventDefault();
                undoLastChange();
            }
        }
    });
}

bindGlobalEvents();
renderAll();
