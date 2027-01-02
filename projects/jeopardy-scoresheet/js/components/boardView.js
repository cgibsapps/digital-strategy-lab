/**
 * Modern Broadcast Cobalt Blue 6x5 Jeopardy Board
 * Supports Classic Dollar View + Clue Grid View (Hover to Reveal Answer)
 * and Live Host Active Clue Stage with Millisecond Buzzer Queue.
 */

import { escapeHtml } from './scoreboardStrip.js';
import {
    formatCurrency,
    getClueImpacts,
    getDailyDoubleMaxWager,
    computePlayerScoreExcludingClue
} from '../engine/scoringEngine.js';

export function renderBoardView(container, state, analytics, liveRoom = null) {
    if (!container) return;

    const round = state.activeRound;
    const cats = state.categories[round] || [];
    const catMeta = (state.categoryMeta && state.categoryMeta[round]) || [];
    const roundClues = state.clues.filter(c => c.round === round);
    const r1Range = `${formatCurrency(state.rules.r1Values[0])} to ${formatCurrency(state.rules.r1Values[4])}`;
    const r2Range = `${formatCurrency(state.rules.r2Values[0])} to ${formatCurrency(state.rules.r2Values[4])}`;
    const showCluesOnGrid = state.boardDisplayMode === 'clues';
    const hasAnyQuestions = roundClues.some(c => c.question && c.question.trim().length > 0);

    const catHeaders = cats.map((name, colIdx) => {
        const meta = catMeta[colIdx] || {};
        const diff = meta.difficulty || '';
        const diffSlug = diff.toLowerCase().replace(/\s+/g, '-');
        const diffChip = diff ? `<span class="cat-diff-chip is-${escapeHtml(diffSlug)}">${escapeHtml(diff)}</span>` : '';
        const tooltipParts = [];
        if (meta.fullName && meta.fullName !== name) tooltipParts.push(meta.fullName);
        if (meta.themeName) tooltipParts.push(`Theme: ${meta.themeName}`);
        const cellTitle = tooltipParts.length ? ` title="${escapeHtml(tooltipParts.join(' | '))}"` : '';
        return `
            <div class="board-cat-cell"${cellTitle}>
                ${diffChip}
                <input
                    type="text"
                    class="board-cat-input"
                    value="${escapeHtml(name)}"
                    data-action="rename-category"
                    data-round="${round}"
                    data-cat-idx="${colIdx}"
                    aria-label="Round ${round} Category ${colIdx + 1}"
                    maxlength="52"
                >
            </div>
        `;
    }).join('');

    const clueCells = [];
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 6; col++) {
            const clue = roundClues.find(c => c.rowIndex === row && c.catIndex === col);
            if (!clue) continue;
            const impacts = getClueImpacts(clue, state.rules, state.players.length);
            let statusTag = '';
            let winnerBadge = '';

            if (clue.played) {
                if (clue.isDailyDouble && clue.ddPlayerIndex !== null) {
                    const pName = state.players[clue.ddPlayerIndex]?.name || `P${clue.ddPlayerIndex + 1}`;
                    const delta = impacts[clue.ddPlayerIndex] || 0;
                    statusTag = `<span class="clue-pill is-dd">DD</span>`;
                    winnerBadge = `<span class="clue-outcome ${delta >= 0 ? 'is-pos' : 'is-neg'}">${escapeHtml(pName.split(' ')[0])} ${formatCurrency(delta, { showPlus: true })}</span>`;
                } else if (clue.tripleStumper) {
                    statusTag = `<span class="clue-pill is-stumper">Stumper</span>`;
                    winnerBadge = `<span class="clue-outcome is-muted">No winner</span>`;
                } else {
                    const winners = [];
                    impacts.forEach((d, i) => {
                        if (d > 0 && state.players[i]) winners.push(state.players[i].name.split(' ')[0]);
                    });
                    const wrongCount = (clue.responses || []).filter(r => r === -1).length;
                    winnerBadge = winners.length
                        ? `<span class="clue-outcome is-pos">${escapeHtml(winners.join(', '))}</span>`
                        : (wrongCount ? `<span class="clue-outcome is-neg">${wrongCount} wrong</span>` : `<span class="clue-outcome is-muted">Played</span>`);
                }
            }

            const hoverAnswerHtml = clue.answer
                ? `<span class="clue-hover-answer"><strong>Answer:</strong> ${escapeHtml(clue.answer)}</span>`
                : '';

            if (showCluesOnGrid) {
                clueCells.push(`
                    <button
                        type="button"
                        class="board-clue-btn is-clue-grid ${clue.played ? 'is-played' : ''} ${clue.isDailyDouble ? 'is-daily-double' : ''} ${clue.answer ? 'has-hover-answer' : ''}"
                        data-action="open-clue"
                        data-clue-id="${escapeHtml(clue.id)}"
                        aria-label="${escapeHtml(cats[col] || 'Category')} for ${formatCurrency(clue.value)}"
                    >
                        <div class="clue-grid-top">
                            <span class="clue-grid-val">${clue.isDailyDouble ? `DD ${formatCurrency(clue.ddWager || clue.value)}` : formatCurrency(clue.value)}</span>
                            <span class="clue-grid-num">#${clue.num}</span>
                        </div>
                        <span class="clue-grid-text">${escapeHtml(clue.question || 'Click to add clue text or score')}</span>
                        ${winnerBadge}
                        ${hoverAnswerHtml}
                    </button>
                `);
            } else {
                clueCells.push(`
                    <button
                        type="button"
                        class="board-clue-btn ${clue.played ? 'is-played' : ''} ${clue.isDailyDouble ? 'is-daily-double' : ''} ${clue.answer ? 'has-hover-answer' : ''}"
                        data-action="open-clue"
                        data-clue-id="${escapeHtml(clue.id)}"
                        aria-label="${escapeHtml(cats[col] || 'Category')} for ${formatCurrency(clue.value)}${clue.played ? ', played' : ''}"
                    >
                        <span class="clue-dollar">${formatCurrency(clue.value)}</span>
                        ${clue.question && !clue.played ? `<span class="clue-ready-dot" title="Clue text loaded"></span>` : ''}
                        ${statusTag}
                        ${winnerBadge}
                        ${hoverAnswerHtml}
                    </button>
                `);
            }
        }
    }

    const roomPill = liveRoom?.code
        ? `<button type="button" class="btn-live-pill" data-action="open-room-lobby">Live Room ${escapeHtml(liveRoom.code)} (${analytics.players.filter(p => p.joined).length} Joined)</button>`
        : `<button type="button" class="btn-outline btn-sm" data-action="open-game-builder">Create Party Game &amp; Room</button>`;

    container.innerHTML = `
        <div class="board-toolbar">
            <div class="round-switcher" role="tablist" aria-label="Board rounds">
                <button type="button" class="round-btn ${round === 1 ? 'is-active' : ''}" data-action="switch-round" data-round="1" role="tab" aria-selected="${round === 1}">
                    Jeopardy! Round (${r1Range})
                </button>
                <button type="button" class="round-btn ${round === 2 ? 'is-active' : ''}" data-action="switch-round" data-round="2" role="tab" aria-selected="${round === 2}">
                    Double Jeopardy! (${r2Range})
                </button>
            </div>
            <div class="board-toolbar-right">
                ${roomPill}
                <button type="button" class="btn-outline btn-sm ${showCluesOnGrid ? 'is-active-toggle' : ''}" data-action="toggle-board-display" title="Show clue text on every tile and reveal answers on hover">
                    ${showCluesOnGrid ? 'Show Dollar Tiles' : 'Show Clues (Hover Answer)'}
                </button>
                <button type="button" class="btn-outline btn-sm" data-action="open-bulk-cats">Edit Categories</button>
                <button type="button" class="btn-gold-ghost btn-sm" data-action="switch-tab" data-tab="standings">Jump to Final Jeopardy!</button>
            </div>
        </div>

        <div class="jeopardy-board-shell">
            <div class="jeopardy-board-grid">
                ${catHeaders}
                ${clueCells.join('')}
            </div>
        </div>

        <p class="board-hint">
            ${hasAnyQuestions
                ? 'Hover any loaded tile to peek its answer, or click any cell to push the clue to players\' phones, open buzzers, and award points.'
                : 'Click any dollar cell to score responses, mark a Daily Double, or log a Triple Stumper. Use Create Party Game to pick themes and difficulty from 5,940 preloaded questions.'}
        </p>
    `;
}

export function renderClueModalContent(modalBody, state, clue, liveContext = null) {
    if (!modalBody || !clue) return;
    const catName = (state.categories[clue.round] && state.categories[clue.round][clue.catIndex]) || `Category ${clue.catIndex + 1}`;
    const roundLabel = clue.round === 1 ? 'Jeopardy! Round' : 'Double Jeopardy!';
    const isLive = Boolean(liveContext && liveContext.code);
    const buzzerOpen = Boolean(liveContext?.buzzerOpen);
    const buzzes = liveContext?.buzzes || [];
    const lockedOut = new Set(liveContext?.lockedOutPlayerIds || []);
    const stageShowAnswer = Boolean(liveContext?.stageShowAnswer);
    const ddSub = liveContext?.ddSubmission || null;

    // Live Buzzer Queue Panel (when hosting a live room and not Daily Double)
    let buzzerPanelHtml = '';
    if (isLive && !clue.isDailyDouble) {
        const queueRows = buzzes.length
            ? buzzes.map(b => {
                const pIdx = state.players.findIndex(p => p.id === b.playerId);
                const resp = pIdx >= 0 ? (clue.responses[pIdx] || 0) : 0;
                const isFirstActive = b.rank === 1 && !lockedOut.has(b.playerId) && resp === 0;
                return `
                    <div class="buzz-row ${isFirstActive ? 'is-first' : ''} ${lockedOut.has(b.playerId) ? 'is-locked-out' : ''}">
                        <div class="buzz-row-left">
                            <span class="buzz-rank-badge">#${b.rank}</span>
                            <strong>${escapeHtml(b.playerName)}</strong>
                            <span class="buzz-delta mono">${b.rank === 1 ? 'FIRST' : `+${b.deltaMs}ms`}</span>
                        </div>
                        <div class="buzz-row-actions">
                            <button type="button" class="resp-btn is-correct ${resp === 1 ? 'is-active' : ''}" data-action="buzz-award-correct" data-player-idx="${pIdx}" data-player-id="${escapeHtml(b.playerId)}">Correct (+${formatCurrency(clue.value)})</button>
                            <button type="button" class="resp-btn is-wrong ${resp === -1 ? 'is-active' : ''}" data-action="buzz-mark-wrong" data-player-idx="${pIdx}" data-player-id="${escapeHtml(b.playerId)}">Wrong (${state.rules.deductIncorrect ? formatCurrency(-clue.value) : '$0'})</button>
                        </div>
                    </div>
                `;
            }).join('')
            : `<div class="buzz-empty">${buzzerOpen ? 'Buzzers are LIVE! Waiting for players to buzz in on their phones...' : 'Buzzers are locked while you read the clue aloud. Press Spacebar or click Unlock Buzzers when ready.'}</div>`;

        buzzerPanelHtml = `
            <div class="live-buzzer-box">
                <div class="live-buzzer-head">
                    <div class="buzzer-status-pill ${buzzerOpen ? 'is-open' : 'is-locked'}">
                        <span class="status-dot"></span>
                        ${buzzerOpen ? 'BUZZERS OPEN' : 'BUZZERS LOCKED'}
                    </div>
                    <div class="buzzer-head-btns">
                        <button type="button" class="btn-primary btn-sm" data-action="toggle-buzzers">
                            ${buzzerOpen ? 'Lock Buzzers (Space)' : 'Unlock Buzzers (Space)'}
                        </button>
                        <button type="button" class="btn-outline btn-sm" data-action="reset-buzzers">Clear Queue &amp; Reopen</button>
                        <button type="button" class="btn-outline btn-sm ${stageShowAnswer ? 'is-active-toggle' : ''}" data-action="toggle-stage-answer">
                            ${stageShowAnswer ? 'Hide Answer on TV' : 'Show Answer on TV'}
                        </button>
                    </div>
                </div>
                <div class="buzz-queue-list">${queueRows}</div>
            </div>
        `;
    }

    // Clue & Hover to Reveal Answer Stage Card
    const clueStageHtml = `
        <div class="host-clue-stage">
            ${clue.question
                ? `<div class="host-clue-question">${escapeHtml(clue.question)}</div>`
                : `<div class="host-clue-question is-empty">No clue text loaded for this cell. Read aloud from your episode or click Edit Clue Text below.</div>`}
            <div class="host-clue-answer-row">
                ${clue.answer
                    ? `<div class="hover-answer-reveal" tabindex="0">
                            <span class="hover-answer-label">Hover or tap to peek answer</span>
                            <span class="hover-answer-value">${escapeHtml(clue.answer)}</span>
                       </div>`
                    : `<span class="muted-small">No answer saved yet</span>`}
                <div class="host-stage-tools">
                    <button type="button" class="btn-outline btn-sm" data-action="play-times-up" title="Play time is up triple beep">Time's Up Beep</button>
                    <button type="button" class="btn-outline btn-sm" data-action="toggle-edit-clue-fields">Edit Clue / Answer</button>
                </div>
            </div>
            <div id="clueEditDrawer" class="clue-edit-drawer" hidden>
                <label class="field-group">
                    <span>Clue Text (Shown to Players &amp; TV Stage)</span>
                    <textarea id="clueQuestionEdit" class="field-textarea" rows="2" placeholder="Enter clue statement...">${escapeHtml(clue.question || '')}</textarea>
                </label>
                <label class="field-group">
                    <span>Answer (Host Hover Only)</span>
                    <input type="text" id="clueAnswerEdit" class="field-input" value="${escapeHtml(clue.answer || '')}" placeholder="What is ...?">
                </label>
            </div>
        </div>
    `;

    // Daily Double Section
    let ddSection = '';
    if (clue.isDailyDouble) {
        const selectedIdx = clue.ddPlayerIndex !== null ? clue.ddPlayerIndex : 0;
        const playerScoreBefore = computePlayerScoreExcludingClue(state, selectedIdx, clue.id);
        const maxWager = getDailyDoubleMaxWager(playerScoreBefore, clue.round, state.rules);
        const playerOptions = state.players.map((p, i) => `
            <option value="${i}" ${i === selectedIdx ? 'selected' : ''}>${escapeHtml(p.name)}</option>
        `).join('');

        const phoneDdNotice = ddSub
            ? `<div class="phone-dd-banner">
                   <span>Phone wager received from <strong>${escapeHtml(ddSub.playerName)}</strong>: <strong>${formatCurrency(ddSub.wager)}</strong></span>
                   <button type="button" class="btn-primary btn-sm" data-action="apply-phone-dd" data-wager="${ddSub.wager}">Apply ${formatCurrency(ddSub.wager)}</button>
               </div>`
            : '';

        ddSection = `
            <div class="dd-panel">
                <div class="dd-panel-head">
                    <strong>Daily Double Wager &amp; Payout</strong>
                    <span>Official max for ${escapeHtml(state.players[selectedIdx]?.name || 'Player')}: <strong>${formatCurrency(maxWager)}</strong> (pre clue score ${formatCurrency(playerScoreBefore)})</span>
                </div>
                ${phoneDdNotice}
                <div class="dd-grid">
                    <label class="field-group">
                        <span>Player</span>
                        <select id="clueDdPlayer" class="field-select">${playerOptions}</select>
                    </label>
                    <label class="field-group">
                        <span>Wager Amount ($)</span>
                        <div class="wager-input-row">
                            <input type="number" id="clueDdWager" class="field-input" min="0" step="100" value="${Number(clue.ddWager) || 0}">
                            <button type="button" class="btn-outline btn-sm" data-action="set-true-dd" data-max-wager="${maxWager}">True DD (${formatCurrency(maxWager)})</button>
                        </div>
                    </label>
                </div>
                <div class="dd-outcome-row">
                    <button type="button" class="outcome-pill is-correct ${clue.ddCorrect === true ? 'is-selected' : ''}" data-action="set-dd-result" data-val="true">Correct (+${formatCurrency(clue.ddWager || 0)})</button>
                    <button type="button" class="outcome-pill is-wrong ${clue.ddCorrect === false ? 'is-selected' : ''}" data-action="set-dd-result" data-val="false">Incorrect (${state.rules.deductIncorrect ? formatCurrency(-(clue.ddWager || 0)) : '$0'})</button>
                </div>
            </div>
        `;
    }

    const playerRows = state.players.map((p, i) => {
        const resp = (clue.responses && clue.responses[i]) || 0;
        return `
            <div class="modal-player-row">
                <span class="modal-player-name">${escapeHtml(p.name)}</span>
                <div class="resp-group" role="group" aria-label="Response for ${escapeHtml(p.name)}">
                    <button type="button" class="resp-btn is-correct ${resp === 1 ? 'is-active' : ''}" data-action="modal-resp" data-player-idx="${i}" data-val="1">Correct (+${formatCurrency(clue.value)})</button>
                    <button type="button" class="resp-btn is-wrong ${resp === -1 ? 'is-active' : ''}" data-action="modal-resp" data-player-idx="${i}" data-val="-1">Wrong (${state.rules.deductIncorrect ? formatCurrency(-clue.value) : '$0'})</button>
                    <button type="button" class="resp-btn is-clear ${resp === 0 ? 'is-active' : ''}" data-action="modal-resp" data-player-idx="${i}" data-val="0">None</button>
                </div>
            </div>
        `;
    }).join('');

    modalBody.innerHTML = `
        <div class="modal-clue-banner">
            <div>
                <div class="modal-clue-meta">${roundLabel} | Clue #${clue.num}</div>
                <h3>${escapeHtml(catName)}</h3>
            </div>
            <div class="modal-clue-dollar">${formatCurrency(clue.value)}</div>
        </div>

        ${clueStageHtml}
        ${buzzerPanelHtml}

        <div class="modal-mode-toggles">
            <label class="toggle-chip">
                <input type="checkbox" id="clueIsDdToggle" ${clue.isDailyDouble ? 'checked' : ''}>
                <span>Mark as Daily Double</span>
            </label>
            <label class="toggle-chip ${clue.isDailyDouble ? 'is-disabled' : ''}">
                <input type="checkbox" id="clueStumperToggle" ${clue.tripleStumper ? 'checked' : ''} ${clue.isDailyDouble ? 'disabled' : ''}>
                <span>Triple Stumper (nobody got it)</span>
            </label>
        </div>

        ${clue.isDailyDouble ? ddSection : `<div class="modal-players-list">${playerRows}</div>`}

        <label class="field-group modal-note-group">
            <span>Host Note (Optional)</span>
            <input type="text" id="clueNoteInput" class="field-input" value="${escapeHtml(clue.note || '')}" placeholder="Optional ruling note or commentary">
        </label>

        <div class="modal-footer-actions">
            <button type="button" class="btn-ghost-danger" data-action="reset-clue" data-clue-id="${escapeHtml(clue.id)}">Clear Clue</button>
            <div class="modal-footer-right">
                <button type="button" class="btn-outline" data-action="close-modal">Close</button>
                <button type="button" class="btn-primary" data-action="save-clue" data-clue-id="${escapeHtml(clue.id)}">Save &amp; Return to Board</button>
            </div>
        </div>
    `;
}
