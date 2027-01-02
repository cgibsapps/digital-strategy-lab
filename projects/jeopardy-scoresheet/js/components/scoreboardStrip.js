/**
 * Modern Dark Studio Live Scoreboard Strip (2 to 8 Players)
 */

import { formatCurrency, formatOrdinal } from '../engine/scoringEngine.js';

export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function renderScoreboardStrip(container, state, analytics, liveRoom = null) {
    if (!container) return;

    const count = analytics.players.length;
    const cards = analytics.players.map((p, idx) => {
        const rankLabel = formatOrdinal(p.rank);
        const isLeader = p.rank === 1;
        const gapLabel = p.rank === 1
            ? (analytics.leaders.length > 1 ? 'Tied 1st' : 'Leader')
            : `${formatCurrency(p.leadGap)}`;
        const scoreCls = p.totalScore < 0 ? 'is-neg' : '';
        const connectedBadge = liveRoom?.code
            ? `<span class="pod-conn-dot ${p.joined ? 'is-live' : ''}" title="${p.joined ? 'Connected on phone' : 'Not joined on phone yet'}"></span>`
            : '';

        return `
            <article class="player-pod ${isLeader && (analytics.cluesPlayed > 0 || p.manual !== 0) ? 'is-leader' : ''}" data-player-idx="${idx}">
                <div class="pod-top">
                    <span class="pod-rank ${isLeader ? 'is-lead' : ''}">${rankLabel}</span>
                    ${connectedBadge}
                    <input
                        type="text"
                        class="pod-name-input"
                        value="${escapeHtml(p.name)}"
                        data-action="rename-player"
                        data-player-idx="${idx}"
                        aria-label="Player ${idx + 1} name"
                        maxlength="28"
                    >
                    <button type="button" class="pod-adj-pill" data-action="prompt-adjust-player" data-player-idx="${idx}" title="Manual score adjustment">+/-</button>
                </div>
                <div class="pod-score ${scoreCls}">${formatCurrency(p.totalScore)}</div>
                <div class="pod-meta">
                    <span class="pod-gap">${escapeHtml(gapLabel)}</span>
                    <span class="pod-acc" title="Correct and incorrect responses">
                        <span class="acc-ok">${p.correctCount}&#10003;</span>
                        <span class="acc-no">${p.incorrectCount}&#10005;</span>
                    </span>
                </div>
            </article>
        `;
    }).join('');

    container.innerHTML = `<div class="scoreboard-grid cols-${Math.min(8, Math.max(2, count))}">${cards}</div>`;
}
