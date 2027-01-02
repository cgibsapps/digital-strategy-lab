/**
 * Mobile First Player Phone Experience (?room=CODE)
 * Allows friends to add themselves, read live pushed clues, buzz in with
 * millisecond precision, submit Daily Double & Final Jeopardy wagers/answers,
 * and track live scores on their phone.
 */

import { escapeHtml } from './scoreboardStrip.js';
import { formatCurrency, formatOrdinal, getDailyDoubleMaxWager } from '../engine/scoringEngine.js';
import { PLAYER_COLORS } from '../data/defaults.js';

export function renderPlayerView(container, roomData, playerUi) {
    if (!container) return;

    if (!roomData || !roomData.ok) {
        container.innerHTML = `
            <div class="player-shell">
                <div class="player-card is-center">
                    <div class="j-logo-badge">J!</div>
                    <h2>${escapeHtml(roomData?.error || 'Connecting to game room...')}</h2>
                    <p class="panel-sub">Double check the 5 letter room code from your host or ask them to share the Join Link again.</p>
                    <a href="/projects/jeopardy-scoresheet/" class="btn-outline">Open Host Scoresheet</a>
                </div>
            </div>
        `;
        return;
    }

    const me = roomData.me;

    // 1. JOIN / CLAIM SEAT SCREEN
    if (!me) {
        const openSlots = (roomData.players || []).filter(p => !p.joined);
        const slotButtons = openSlots.map(p => `
            <button type="button" class="slot-claim-pill ${playerUi.selectedSlotId === p.id ? 'is-active' : ''}" data-action="player-pick-slot" data-slot-id="${escapeHtml(p.id)}">
                ${escapeHtml(p.name)}
            </button>
        `).join('');

        const colorDots = PLAYER_COLORS.map(col => `
            <button type="button" class="color-swatch ${playerUi.avatarColor === col ? 'is-active' : ''}" style="background:${col};" data-action="player-pick-color" data-color="${col}" aria-label="Pick badge color"></button>
        `).join('');

        container.innerHTML = `
            <div class="player-shell">
                <div class="player-card">
                    <div class="player-join-head">
                        <div class="j-logo-badge">J!</div>
                        <div>
                            <div class="modal-clue-meta">LIVE ROOM ${escapeHtml(roomData.code)}</div>
                            <h2>${escapeHtml(roomData.title)}</h2>
                        </div>
                    </div>

                    <form id="playerJoinForm" class="player-join-form">
                        <label class="field-group">
                            <span>Your Name or Team Name</span>
                            <input
                                type="text"
                                id="playerNameJoinInput"
                                class="field-input is-lg"
                                value="${escapeHtml(playerUi.draftName || '')}"
                                placeholder="Type your name..."
                                maxlength="28"
                                required
                                autofocus
                            >
                        </label>

                        ${openSlots.length ? `
                            <div class="field-group">
                                <span>Claim an Open Seat (Optional)</span>
                                <div class="slot-claim-row">${slotButtons}</div>
                            </div>
                        ` : ''}

                        <div class="field-group">
                            <span>Badge Color</span>
                            <div class="color-swatch-row">${colorDots}</div>
                        </div>

                        <button type="submit" class="btn-primary btn-block is-lg" ${playerUi.joining ? 'disabled' : ''}>
                            ${playerUi.joining ? 'Joining Room...' : 'Join Game & Get Buzzer'}
                        </button>
                    </form>
                </div>
            </div>
        `;
        return;
    }

    // 2. ACTIVE PLAYER DASHBOARD
    const activeClue = roomData.activeClue;
    const finalPhase = roomData.finalPhase || 'idle';
    let centerStageHtml = '';

    // Final Jeopardy Phone View
    if (finalPhase !== 'idle') {
        const myScore = me.score || 0;
        const maxFj = myScore > 0 ? myScore : (roomData.rules?.allowNegativeInFinal ? 1000 : 0);
        const eligible = myScore > 0 || Boolean(roomData.rules?.allowNegativeInFinal);
        const submitted = me.myFjSubmission;
        let countdownText = '';
        if (roomData.finalCountdownEnd) {
            const left = Math.max(0, Math.ceil((roomData.finalCountdownEnd - Date.now()) / 1000));
            countdownText = left > 0 ? `${left}s remaining` : 'Time is up!';
        }

        centerStageHtml = `
            <section class="player-fj-card">
                <div class="fj-kicker">FINAL JEOPARDY!</div>
                <h3>${escapeHtml(roomData.finalJeopardy?.category || 'Final Category')}</h3>
                ${roomData.finalJeopardy?.clueText ? `<p class="player-clue-text">${escapeHtml(roomData.finalJeopardy.clueText)}</p>` : '<p class="panel-sub">Lock in your secret wager while the host prepares the Final Jeopardy clue.</p>'}
                ${countdownText ? `<div class="countdown-pill">${escapeHtml(countdownText)}</div>` : ''}
                ${eligible ? `
                    <form id="playerFjForm" class="player-wager-form">
                        <label class="field-group">
                            <span>Your Secret Wager (Max ${formatCurrency(maxFj)})</span>
                            <input type="number" id="playerFjWager" class="field-input is-lg mono" min="0" max="${maxFj}" step="100" value="${submitted ? submitted.wager : (playerUi.fjWager ?? 0)}">
                        </label>
                        ${(finalPhase === 'clue' || finalPhase === 'reveal') ? `
                            <label class="field-group">
                                <span>Your Final Response</span>
                                <input type="text" id="playerFjAnswer" class="field-input is-lg" value="${escapeHtml(submitted ? submitted.answer : (playerUi.fjAnswer || ''))}" placeholder="What is ...?" maxlength="140">
                            </label>
                        ` : ''}
                        <button type="submit" class="btn-primary btn-block is-lg">
                            ${submitted ? 'Update Final Submission' : 'Lock In Final Jeopardy'}
                        </button>
                        ${submitted ? `<span class="sub-confirm">Locked in: ${formatCurrency(submitted.wager)}${submitted.answer ? ` | "${escapeHtml(submitted.answer)}"` : ''}</span>` : ''}
                    </form>
                ` : `<div class="buzz-status-banner is-locked">Score is at or below $0, so you sit out Final Jeopardy under official rules.</div>`}
            </section>
        `;
    } else if (activeClue) {
        // Active Clue on Screen
        const isMyDd = activeClue.isDailyDouble && activeClue.ddPlayerIndex === me.index;
        if (isMyDd) {
            const maxDd = getDailyDoubleMaxWager(me.score, activeClue.round, roomData.rules || { r1Values: [200, 400, 600, 800, 1000], r2Values: [400, 800, 1200, 1600, 2000] });
            const myDdSub = me.myDdSubmission;
            centerStageHtml = `
                <section class="player-clue-card is-dd">
                    <div class="dd-splash-badge">DAILY DOUBLE! IT IS YOUR TURN!</div>
                    <div class="player-clue-meta">${escapeHtml(activeClue.category)} | Face Value ${formatCurrency(activeClue.value)}</div>
                    ${activeClue.question ? `<p class="player-clue-text">${escapeHtml(activeClue.question)}</p>` : ''}
                    <form id="playerDdForm" class="player-wager-form">
                        <label class="field-group">
                            <span>Enter Your Wager (Official Max ${formatCurrency(maxDd)})</span>
                            <input type="number" id="playerDdWagerInput" class="field-input is-lg mono" min="5" max="${maxDd}" step="100" value="${myDdSub ? myDdSub.wager : Math.min(1000, maxDd)}">
                        </label>
                        <button type="submit" class="btn-primary btn-block is-lg">Send Wager to Host</button>
                        ${myDdSub ? `<span class="sub-confirm">Sent ${formatCurrency(myDdSub.wager)} to host!</span>` : ''}
                    </form>
                </section>
            `;
        } else if (activeClue.isDailyDouble) {
            const ddOwner = roomData.players?.[activeClue.ddPlayerIndex]?.name || 'Another player';
            centerStageHtml = `
                <section class="player-clue-card is-dd">
                    <div class="dd-splash-badge">DAILY DOUBLE!</div>
                    <div class="player-clue-meta">${escapeHtml(activeClue.category)}</div>
                    <p class="player-clue-text">${escapeHtml(ddOwner)} found the Daily Double and is wagering ${activeClue.ddWager ? formatCurrency(activeClue.ddWager) : '...'}</p>
                    ${activeClue.question ? `<p class="player-clue-sub">${escapeHtml(activeClue.question)}</p>` : ''}
                </section>
            `;
        } else {
            // Standard Clue + Giant Buzzer Button
            const myBuzz = me.myBuzz;
            const lockedOut = Boolean(me.lockedOut);
            const buzzerOpen = Boolean(roomData.buzzerOpen);
            let btnClass = 'is-locked';
            let btnTitle = 'WAIT FOR HOST...';
            let btnSub = 'Buzzers unlock when host finishes reading';
            let btnDisabled = true;

            if (lockedOut) {
                btnClass = 'is-wrong';
                btnTitle = 'LOCKED OUT';
                btnSub = 'You already attempted this clue';
                btnDisabled = true;
            } else if (myBuzz) {
                btnClass = myBuzz.rank === 1 ? 'is-winner' : 'is-queued';
                btnTitle = myBuzz.rank === 1 ? 'YOU BUZZED #1!' : `BUZZED #${myBuzz.rank}`;
                btnSub = myBuzz.rank === 1 ? 'Answer aloud now!' : `+${myBuzz.deltaMs}ms behind 1st`;
                btnDisabled = true;
            } else if (buzzerOpen) {
                btnClass = 'is-ready';
                btnTitle = 'BUZZ IN!';
                btnSub = 'Tap fast to claim 1st in line';
                btnDisabled = false;
            }

            const topBuzzer = roomData.buzzes && roomData.buzzes[0];

            centerStageHtml = `
                <section class="player-clue-card">
                    <div class="player-clue-meta">${escapeHtml(activeClue.category)} | ${formatCurrency(activeClue.value)}</div>
                    <p class="player-clue-text">${escapeHtml(activeClue.question || 'Listen to the host read this clue aloud!')}</p>
                    <button
                        type="button"
                        id="giantBuzzBtn"
                        class="giant-buzz-btn ${btnClass}"
                        data-action="player-buzz"
                        ${btnDisabled ? 'disabled' : ''}
                    >
                        <span class="buzz-btn-title">${btnTitle}</span>
                        <span class="buzz-btn-sub">${btnSub}</span>
                    </button>
                    ${topBuzzer ? `<div class="first-buzzer-note">1st to buzz: <strong>${escapeHtml(topBuzzer.playerName)}</strong></div>` : ''}
                </section>
            `;
        }
    } else {
        // Waiting for next clue
        centerStageHtml = `
            <section class="player-waiting-card">
                <div class="waiting-pulse"></div>
                <h3>Connected &amp; Ready</h3>
                <p class="panel-sub">Watch the main board. As soon as the host clicks a dollar tile, the clue and your buzzer will pop up right here.</p>
            </section>
        `;
    }

    const sortedPlayers = [...(roomData.players || [])].sort((a, b) => b.score - a.score);
    const standingsHtml = sortedPlayers.map(p => `
        <div class="mini-standings-row ${p.id === me.id ? 'is-me' : ''}">
            <span class="mini-rank">${formatOrdinal(p.rank)}</span>
            <span class="mini-name">${escapeHtml(p.name)}${p.id === me.id ? ' (You)' : ''}</span>
            <span class="mini-score mono ${p.score < 0 ? 'is-neg' : ''}">${formatCurrency(p.score)}</span>
        </div>
    `).join('');

    container.innerHTML = `
        <div class="player-shell">
            <header class="player-top-strip">
                <div>
                    <div class="modal-clue-meta">ROOM ${escapeHtml(roomData.code)} | ${escapeHtml(roomData.title)}</div>
                    <div class="player-identity">
                        <span class="avatar-dot" style="background:${escapeHtml(me.avatarColor)};"></span>
                        <strong>${escapeHtml(me.name)}</strong>
                        <span class="pod-rank is-lead">${formatOrdinal(me.rank)}</span>
                    </div>
                </div>
                <div class="player-score-big mono ${me.score < 0 ? 'is-neg' : ''}">${formatCurrency(me.score)}</div>
            </header>

            ${centerStageHtml}

            <section class="player-standings-card">
                <div class="mini-standings-head">Live Standings</div>
                <div class="mini-standings-list">${standingsHtml}</div>
            </section>
        </div>
    `;
}
