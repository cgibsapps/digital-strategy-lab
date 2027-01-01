/**
 * Interactive 6x5 Live Jeopardy Board & Clue Scoring Modal
 */

import { escapeHtml } from './scoreboardStrip.js';
import {
    formatCurrency,
    getClueImpacts,
    getDailyDoubleMaxWager,
    computePlayerScoreExcludingClue
} from '../engine/scoringEngine.js';

export function renderBoardView(container, state, analytics) {
    if (!container) return;

    const round = state.activeRound;
    const cats = state.categories[round] || [];
    const roundClues = state.clues.filter(c => c.round === round);
    const roundPlayed = round === 1 ? analytics.r1Played : analytics.r2Played;

    const catHeaders = cats.map((name, colIdx) => `
        <div class="board-cat-cell">
            <input
                type="text"
                class="board-cat-input"
                value="${escapeHtml(name)}"
                data-action="rename-category"
                data-round="${round}"
                data-cat-idx="${colIdx}"
                aria-label="Round ${round} Category ${colIdx + 1}"
                maxlength="48"
            >
        </div>
    `).join('');

    const clueCells = [];
    for (let row = 0; row < 5; row++) {
        for (let col = 0; col < 6; col++) {
            const clue = roundClues.find(c => c.rowIndex === row && c.catIndex === col);
            if (!clue) continue;
            const impacts = getClueImpacts(clue, state.rules);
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
                        if (d > 0) winners.push(state.players[i].name.split(' ')[0]);
                    });
                    const wrongCount = clue.responses.filter(r => r === -1).length;
                    winnerBadge = winners.length
                        ? `<span class="clue-outcome is-pos">${escapeHtml(winners.join(', '))}</span>`
                        : (wrongCount ? `<span class="clue-outcome is-neg">${wrongCount} wrong</span>` : `<span class="clue-outcome is-muted">Played</span>`);
                }
            }

            clueCells.push(`
                <button
                    type="button"
                    class="board-clue-btn ${clue.played ? 'is-played' : ''} ${clue.isDailyDouble ? 'is-daily-double' : ''}"
                    data-action="open-clue"
                    data-clue-id="${escapeHtml(clue.id)}"
                    aria-label="${escapeHtml(cats[col] || 'Category')} for ${formatCurrency(clue.value)}${clue.played ? ', played' : ''}"
                >
                    <span class="clue-dollar">${formatCurrency(clue.value)}</span>
                    ${statusTag}
                    ${winnerBadge}
                </button>
            `);
        }
    }

    container.innerHTML = `
        <div class="board-toolbar">
            <div class="round-switcher" role="tablist" aria-label="Board rounds">
                <button type="button" class="round-btn ${round === 1 ? 'is-active' : ''}" data-action="switch-round" data-round="1" role="tab" aria-selected="${round === 1}">
                    Jeopardy Round <span>${analytics.r1Played}/30</span>
                </button>
                <button type="button" class="round-btn ${round === 2 ? 'is-active' : ''}" data-action="switch-round" data-round="2" role="tab" aria-selected="${round === 2}">
                    Double Jeopardy <span>${analytics.r2Played}/30</span>
                </button>
            </div>
            <div class="board-toolbar-right">
                <span class="board-progress-text">${roundPlayed} of 30 clues scored in Round ${round}</span>
                <button type="button" class="btn-outline btn-sm" data-action="open-bulk-cats">Bulk Edit Categories</button>
                <button type="button" class="btn-outline btn-sm" data-action="switch-tab" data-tab="standings">Jump to Final Jeopardy</button>
            </div>
        </div>

        <div class="jeopardy-board-shell">
            <div class="jeopardy-board-grid">
                ${catHeaders}
                ${clueCells.join('')}
            </div>
        </div>

        <p class="board-hint">
            Click any dollar cell to score responses, mark a Daily Double, or log a Triple Stumper. Edit any category title right inside the blue header bar.
        </p>
    `;
}

export function renderClueModalContent(modalBody, state, clue) {
    if (!modalBody || !clue) return;
    const catName = (state.categories[clue.round] && state.categories[clue.round][clue.catIndex]) || `Category ${clue.catIndex + 1}`;
    const roundLabel = clue.round === 1 ? 'Jeopardy Round' : 'Double Jeopardy';

    let ddSection = '';
    if (clue.isDailyDouble) {
        const selectedIdx = clue.ddPlayerIndex !== null ? clue.ddPlayerIndex : 0;
        const playerScoreBefore = computePlayerScoreExcludingClue(state, selectedIdx, clue.id);
        const maxWager = getDailyDoubleMaxWager(playerScoreBefore, clue.round, state.rules);
        const playerOptions = state.players.map((p, i) => `
            <option value="${i}" ${i === selectedIdx ? 'selected' : ''}>${escapeHtml(p.name)}</option>
        `).join('');

        ddSection = `
            <div class="dd-panel">
                <div class="dd-panel-head">
                    <strong>Daily Double Wager &amp; Payout</strong>
                    <span>Official max for ${escapeHtml(state.players[selectedIdx]?.name || 'Player')}: <strong>${formatCurrency(maxWager)}</strong> (pre clue score ${formatCurrency(playerScoreBefore)})</span>
                </div>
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
        const resp = clue.responses[i] || 0;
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
            <span>Optional Clue or Answer Note</span>
            <input type="text" id="clueNoteInput" class="field-input" value="${escapeHtml(clue.note || '')}" placeholder="Example: Who is Alexander Hamilton?">
        </label>

        <div class="modal-footer-actions">
            <button type="button" class="btn-ghost-danger" data-action="reset-clue" data-clue-id="${escapeHtml(clue.id)}">Clear Clue</button>
            <div class="modal-footer-right">
                <button type="button" class="btn-outline" data-action="close-modal">Cancel</button>
                <button type="button" class="btn-primary" data-action="save-clue" data-clue-id="${escapeHtml(clue.id)}">Save Clue Score</button>
            </div>
        </div>
    `;
}
