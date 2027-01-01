/**
 * Sticky 6 Player Live Scoreboard Strip
 */

import { formatCurrency } from '../engine/scoringEngine.js';

export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function renderScoreboardStrip(container, state, analytics) {
    if (!container) return;

    const cards = analytics.players.map((p, idx) => {
        const rankLabel = p.tied ? `T${p.rank}` : `#${p.rank}`;
        const isLeader = p.rank === 1 && (analytics.cluesPlayed > 0 || p.manual !== 0);
        const gapLabel = p.rank === 1
            ? (analytics.leaders.length > 1 ? 'Tied Lead' : 'Leader')
            : `${formatCurrency(p.leadGap)}`;
        const scoreCls = p.totalScore < 0 ? 'is-neg' : (isLeader ? 'is-lead' : '');
        const attempts = p.correctCount + p.incorrectCount;
        const pct = attempts ? `${Math.round((p.correctCount / attempts) * 100)}%` : '0%';

        return `
            <article class="player-pod ${isLeader ? 'is-leader' : ''}" data-player-idx="${idx}">
                <div class="pod-top">
                    <span class="pod-rank ${isLeader ? 'is-lead' : ''}">${rankLabel}</span>
                    <input
                        type="text"
                        class="pod-name-input"
                        value="${escapeHtml(p.name)}"
                        data-action="rename-player"
                        data-player-idx="${idx}"
                        aria-label="Player ${idx + 1} name"
                        maxlength="28"
                    >
                </div>
                <div class="pod-score ${scoreCls}">${formatCurrency(p.totalScore)}</div>
                <div class="pod-meta">
                    <span class="pod-gap">${escapeHtml(gapLabel)}</span>
                    <span class="pod-acc" title="Correct and incorrect count">${p.correctCount}R / ${p.incorrectCount}W (${pct})</span>
                </div>
                <div class="pod-controls">
                    <button type="button" class="pod-step-btn" data-action="adjust-player" data-player-idx="${idx}" data-delta="-200" aria-label="Subtract 200 from ${escapeHtml(p.name)}">&minus;200</button>
                    <button type="button" class="pod-step-btn is-custom" data-action="prompt-adjust-player" data-player-idx="${idx}" aria-label="Custom score adjustment for ${escapeHtml(p.name)}">Adj</button>
                    <button type="button" class="pod-step-btn" data-action="adjust-player" data-player-idx="${idx}" data-delta="200" aria-label="Add 200 to ${escapeHtml(p.name)}">+200</button>
                </div>
            </article>
        `;
    }).join('');

    container.innerHTML = `<div class="scoreboard-grid">${cards}</div>`;
}
