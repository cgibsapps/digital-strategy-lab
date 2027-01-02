/**
 * Spoiler Free TV / Projector Stage View (?stage=CODE)
 * Designed for casting onto a living room TV while the host manages answers
 * and buzzers from a laptop or tablet. Never displays answers until host explicitly triggers reveal.
 */

import { escapeHtml } from './scoreboardStrip.js';
import { formatCurrency, formatOrdinal } from '../engine/scoringEngine.js';
import { renderQrSvg } from '../utils/qrRenderer.js';

export function renderStageView(container, roomData) {
    if (!container) return;

    if (!roomData || !roomData.ok) {
        container.innerHTML = `
            <div class="stage-shell is-center">
                <div class="stage-error-card">
                    <div class="j-logo-badge is-lg">J!</div>
                    <h1>${escapeHtml(roomData?.error || 'Connecting to TV Stage...')}</h1>
                    <p>Make sure the host has an active Live Room open.</p>
                </div>
            </div>
        `;
        return;
    }

    const round = roomData.activeRound || 1;
    const cats = (roomData.categories && roomData.categories[round]) || [];
    const clues = (roomData.boardClues || []).filter(c => c.round === round);
    const activeClue = roomData.activeClue;
    const finalPhase = roomData.finalPhase || 'idle';

    // Bottom Podium Strip
    const podiums = (roomData.players || []).map(p => {
        const isFirstBuzz = roomData.buzzes && roomData.buzzes[0]?.playerId === p.id;
        return `
            <div class="stage-podium ${p.rank === 1 ? 'is-leader' : ''} ${isFirstBuzz ? 'is-buzzed' : ''}">
                <div class="stage-podium-top">
                    <span class="pod-rank ${p.rank === 1 ? 'is-lead' : ''}">${formatOrdinal(p.rank)}</span>
                    <span class="stage-podium-name">${escapeHtml(p.name)}</span>
                </div>
                <div class="stage-podium-score mono ${p.score < 0 ? 'is-neg' : ''}">${formatCurrency(p.score)}</div>
            </div>
        `;
    }).join('');

    let mainStageHtml = '';

    if (finalPhase !== 'idle') {
        // Final Jeopardy TV Stage
        const fj = roomData.finalJeopardy || {};
        let timerHtml = '';
        if (roomData.finalCountdownEnd) {
            const left = Math.max(0, Math.ceil((roomData.finalCountdownEnd - Date.now()) / 1000));
            timerHtml = `<div class="stage-timer-pill">${left > 0 ? `${left}s` : 'TIME!'}</div>`;
        }

        const revealCards = (fj.entries || []).map(e => `
            <div class="stage-fj-card ${e.revealed ? 'is-revealed' : ''} ${e.result === 'correct' ? 'is-correct' : (e.result === 'incorrect' ? 'is-wrong' : '')}">
                <div class="stage-fj-name">${escapeHtml(e.playerName)}</div>
                ${e.revealed ? `
                    <div class="stage-fj-ans">"${escapeHtml(e.answer || 'No written response')}"</div>
                    <div class="stage-fj-wager mono">${formatCurrency(e.wager || 0)} (${escapeHtml(e.result.toUpperCase())})</div>
                ` : `
                    <div class="stage-fj-status">${e.submitted ? 'Locked In' : 'Thinking...'}</div>
                `}
            </div>
        `).join('');

        mainStageHtml = `
            <div class="stage-overlay-card is-final">
                <div class="stage-overlay-kicker">FINAL JEOPARDY!</div>
                <h2 class="stage-fj-cat">${escapeHtml(fj.category || 'FINAL CATEGORY')}</h2>
                ${timerHtml}
                ${fj.clueText ? `<div class="stage-clue-big">${escapeHtml(fj.clueText)}</div>` : '<p class="stage-sub">Players are locking in their secret wagers on their phones...</p>'}
                ${fj.answer ? `<div class="stage-answer-reveal">${escapeHtml(fj.answer)}</div>` : ''}
                <div class="stage-fj-grid">${revealCards}</div>
            </div>
        `;
    } else if (activeClue) {
        // Full Screen Active Clue
        const topBuzzer = roomData.buzzes && roomData.buzzes[0];
        const ddOwner = activeClue.isDailyDouble && activeClue.ddPlayerIndex !== null
            ? (roomData.players?.[activeClue.ddPlayerIndex]?.name || 'Player')
            : '';

        mainStageHtml = `
            <div class="stage-overlay-card ${activeClue.isDailyDouble ? 'is-dd' : ''}">
                <div class="stage-overlay-kicker">
                    ${activeClue.isDailyDouble ? `DAILY DOUBLE! | ${escapeHtml(ddOwner)} (${formatCurrency(activeClue.ddWager || 0)})` : `${escapeHtml(activeClue.category)} | ${formatCurrency(activeClue.value)}`}
                </div>
                <div class="stage-clue-big">${escapeHtml(activeClue.question || `${activeClue.category} for ${formatCurrency(activeClue.value)}`)}</div>
                ${activeClue.answer ? `<div class="stage-answer-reveal">${escapeHtml(activeClue.answer)}</div>` : ''}
                ${!activeClue.isDailyDouble ? `
                    <div class="stage-buzzer-bar">
                        ${topBuzzer
                            ? `<div class="stage-buzz-winner">1ST TO BUZZ: <strong>${escapeHtml(topBuzzer.playerName)}</strong></div>`
                            : `<div class="stage-buzz-state ${roomData.buzzerOpen ? 'is-open' : ''}">${roomData.buzzerOpen ? 'BUZZERS OPEN! TAP NOW!' : 'LISTEN TO THE HOST...'}</div>`}
                    </div>
                ` : ''}
            </div>
        `;
    } else {
        // Classic Cobalt Blue 6x5 Board
        const headers = cats.map(c => `<div class="stage-cat-cell">${escapeHtml(c)}</div>`).join('');
        const cells = [];
        for (let row = 0; row < 5; row++) {
            for (let col = 0; col < 6; col++) {
                const clue = clues.find(c => c.rowIndex === row && c.catIndex === col);
                cells.push(`
                    <div class="stage-clue-cell ${clue?.played ? 'is-played' : ''}">
                        ${clue && !clue.played ? formatCurrency(clue.value) : ''}
                    </div>
                `);
            }
        }
        mainStageHtml = `
            <div class="stage-board-grid">
                ${headers}
                ${cells.join('')}
            </div>
        `;
    }

    const joinUrl = `${window.location.origin}${window.location.pathname}?room=${encodeURIComponent(roomData.code)}`;
    const miniQr = renderQrSvg(joinUrl, { dark: '#060a1c', light: '#ffffff', quiet: 2, ariaLabel: 'Join room QR' });

    container.innerHTML = `
        <div class="stage-shell">
            <header class="stage-top-bar">
                <div class="stage-brand">
                    <span class="j-logo-badge">J!</span>
                    <div>
                        <h1>${escapeHtml(roomData.title)}</h1>
                        <span class="stage-round-sub">${round === 1 ? 'Jeopardy! Round' : 'Double Jeopardy!'} | Room Code: <strong>${escapeHtml(roomData.code)}</strong></span>
                    </div>
                </div>
                <div class="stage-qr-pill">
                    <div class="stage-qr-mini">${miniQr}</div>
                    <div>
                        <strong>Scan to Buzz In</strong>
                        <span>Code: ${escapeHtml(roomData.code)}</span>
                    </div>
                </div>
            </header>

            <main class="stage-main">${mainStageHtml}</main>

            <footer class="stage-podiums cols-${Math.min(8, Math.max(2, (roomData.players || []).length))}">
                ${podiums}
            </footer>
        </div>
    `;
}
