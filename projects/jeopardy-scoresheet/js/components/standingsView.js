/**
 * Standings Dashboard, Final Jeopardy Studio (with Live Phone Wagers & 30s Countdown)
 * & Live SVG Score Bar Chart
 */

import { escapeHtml } from './scoreboardStrip.js';
import { formatCurrency, formatAccountingCurrency } from '../engine/scoringEngine.js';

function renderSvgScoreChart(analytics) {
    const players = analytics.standings;
    const maxAbs = Math.max(1000, ...players.map(p => Math.abs(p.totalScore)));
    const hasNeg = players.some(p => p.totalScore < 0);

    const width = 760;
    const rowH = 44;
    const topPad = 18;
    const bottomPad = 24;
    const height = topPad + players.length * rowH + bottomPad;

    const labelW = 154;
    const valuePad = 104;
    const plotW = width - labelW - valuePad;
    const zeroX = hasNeg ? labelW + plotW * 0.42 : labelW + 4;
    const posScale = (labelW + plotW - zeroX) / maxAbs;
    const negScale = (zeroX - labelW) / maxAbs;

    const rowsSvg = players.map((p, idx) => {
        const y = topPad + idx * rowH;
        const barH = 24;
        const barY = y + 6;
        const score = p.totalScore;
        let barX = zeroX;
        let barW = 4;
        let fill = p.rank === 1 ? '#f5c842' : '#3b82f6';

        if (score > 0) {
            barX = zeroX;
            barW = Math.max(4, score * posScale);
        } else if (score < 0) {
            barW = Math.max(4, Math.abs(score) * negScale);
            barX = zeroX - barW;
            fill = '#ef4444';
        } else {
            fill = '#475569';
        }

        const rankTag = p.tied ? `T${p.rank}` : `#${p.rank}`;
        const labelX = score >= 0 ? barX + barW + 8 : barX - 8;
        const anchor = score >= 0 ? 'start' : 'end';

        return `
            <g>
                <text x="8" y="${y + 22}" fill="#94a3b8" font-size="12" font-weight="700">${rankTag}</text>
                <text x="38" y="${y + 22}" fill="#f8fafc" font-size="13" font-weight="600">${escapeHtml(p.name.slice(0, 16))}</text>
                <rect x="${labelW}" y="${barY}" width="${plotW}" height="${barH}" rx="4" fill="#17203d"></rect>
                <rect x="${barX.toFixed(1)}" y="${barY}" width="${barW.toFixed(1)}" height="${barH}" rx="4" fill="${fill}"></rect>
                <text x="${Math.min(width - 6, Math.max(labelW + 6, labelX)).toFixed(1)}" y="${y + 22}" text-anchor="${anchor}" fill="${score < 0 ? '#fca5a5' : '#f8fafc'}" font-size="12.5" font-weight="700" font-family="ui-monospace, Menlo, monospace">${escapeHtml(formatCurrency(score))}</text>
            </g>
        `;
    }).join('');

    return `
        <svg viewBox="0 0 ${width} ${height}" class="score-chart-svg" role="img" aria-label="Horizontal bar chart comparing current scores for all players">
            <line x1="${zeroX.toFixed(1)}" y1="8" x2="${zeroX.toFixed(1)}" y2="${height - 14}" stroke="#475569" stroke-width="1.2" stroke-dasharray="3 3"></line>
            ${rowsSvg}
        </svg>
    `;
}

export function renderStandingsView(container, state, analytics, liveRoom = null) {
    if (!container) return;

    const leaderNames = analytics.leaders.map(l => l.name).join(' & ');
    const biggestDdText = analytics.biggestDD
        ? `${analytics.biggestDD.playerName} (${formatCurrency(analytics.biggestDD.delta, { showPlus: true })})`
        : 'None recorded yet';

    const isLive = Boolean(liveRoom?.code);
    const fjSubs = liveRoom?.fjSubmissions || {};
    const revealedSet = new Set(liveRoom?.finalRevealedPlayerIds || []);
    const finalPhase = liveRoom?.finalPhase || 'idle';

    const liveFjBar = isLive ? `
        <div class="live-fj-controls">
            <div class="live-fj-status">
                <strong>Live Final Jeopardy! Phase:</strong>
                <span class="phase-badge">${escapeHtml(finalPhase.toUpperCase())}</span>
                <span class="muted-small">${Object.keys(fjSubs).length} of ${analytics.players.filter(p => p.finalEligible).length} phone submissions received</span>
            </div>
            <div class="live-fj-btns">
                <button type="button" class="btn-outline btn-sm ${finalPhase === 'wager' ? 'is-active-toggle' : ''}" data-action="set-final-phase" data-phase="wager">1. Open Phone Wagers</button>
                <button type="button" class="btn-primary btn-sm" data-action="start-final-countdown">2. Reveal Clue &amp; 30s Timer</button>
                <button type="button" class="btn-outline btn-sm ${finalPhase === 'reveal' ? 'is-active-toggle' : ''}" data-action="set-final-phase" data-phase="reveal">3. Reveal Responses</button>
                <button type="button" class="btn-outline btn-sm" data-action="reveal-final-answer">Show Final Answer on TV</button>
                <button type="button" class="btn-outline btn-sm" data-action="stop-final-music">Stop Music</button>
            </div>
        </div>
    ` : `
        <div class="live-fj-controls">
            <span class="muted-small">Play the 30 second studio countdown timer right here during living room Final Jeopardy!</span>
            <div class="live-fj-btns">
                <button type="button" class="btn-primary btn-sm" data-action="start-final-countdown">Start 30s Final Countdown</button>
                <button type="button" class="btn-outline btn-sm" data-action="stop-final-music">Stop Timer</button>
            </div>
        </div>
    `;

    const fjRows = analytics.players.map((p, idx) => {
        const wagerDisabled = !p.finalEligible ? 'disabled' : '';
        const hideWagers = state.hideFinalWagers;
        const wagerDisplay = hideWagers ? 'password' : 'number';
        const overMax = p.finalEligible && p.finalWager > p.finalMaxWager;
        const phoneSub = fjSubs[p.id];
        const isRevealedOnTv = revealedSet.has(p.id);

        return `
            <tr class="${!p.finalEligible ? 'is-ineligible-row' : ''}">
                <td>
                    <strong>${escapeHtml(p.name)}</strong>
                    ${phoneSub ? `<span class="phone-sub-pill">Phone Sent</span>` : ''}
                </td>
                <td class="num mono">${formatAccountingCurrency(p.preFinalScore)}</td>
                <td class="num mono">${p.finalEligible ? formatCurrency(p.finalMaxWager) : 'Ineligible'}</td>
                <td class="num">
                    <div class="fj-wager-wrap">
                        <input
                            type="${wagerDisplay}"
                            class="fj-wager-input ${overMax ? 'is-warn' : ''}"
                            value="${p.finalEligible ? p.finalWager : 0}"
                            min="0"
                            step="100"
                            data-action="edit-fj-wager"
                            data-player-idx="${idx}"
                            aria-label="Final Jeopardy wager for ${escapeHtml(p.name)}"
                            ${wagerDisabled}
                        >
                        ${overMax ? `<span class="fj-warn-tag" title="Exceeds official max wager of ${formatCurrency(p.finalMaxWager)}">Over max</span>` : ''}
                    </div>
                </td>
                <td>
                    <input
                        type="${hideWagers ? 'password' : 'text'}"
                        class="table-note-input fj-ans-input"
                        value="${escapeHtml(p.finalAnswer || '')}"
                        data-action="edit-fj-answer"
                        data-player-idx="${idx}"
                        placeholder="Written response..."
                        aria-label="Final response for ${escapeHtml(p.name)}"
                        ${wagerDisabled}
                    >
                </td>
                <td>
                    ${p.finalEligible ? `
                        <div class="fj-result-pills">
                            <button type="button" class="fj-pill is-correct ${p.finalResult === 'correct' ? 'is-active' : ''}" data-action="set-fj-result" data-player-idx="${idx}" data-val="correct">Correct</button>
                            <button type="button" class="fj-pill is-wrong ${p.finalResult === 'incorrect' ? 'is-active' : ''}" data-action="set-fj-result" data-player-idx="${idx}" data-val="incorrect">Wrong</button>
                            <button type="button" class="fj-pill ${p.finalResult === 'pending' ? 'is-active' : ''}" data-action="set-fj-result" data-player-idx="${idx}" data-val="pending">Pending</button>
                            ${isLive ? `<button type="button" class="fj-pill ${isRevealedOnTv ? 'is-active' : ''}" data-action="toggle-tv-fj-reveal" data-player-id="${escapeHtml(p.id)}" title="Reveal this player's wager and response on TV Stage">${isRevealedOnTv ? 'On TV' : 'Reveal TV'}</button>` : ''}
                        </div>
                    ` : `<span class="muted-small">Score at or below $0</span>`}
                </td>
                <td class="num mono"><strong>${formatAccountingCurrency(p.totalScore)}</strong></td>
            </tr>
        `;
    }).join('');

    const breakdownRows = analytics.standings.map(p => {
        const attempts = p.correctCount + p.incorrectCount;
        const pct = attempts ? `${Math.round((p.correctCount / attempts) * 100)}%` : '0%';
        const gapText = p.rank === 1 ? 'Leader' : formatCurrency(p.leadGap);

        return `
            <tr>
                <td class="mono"><strong>${p.tied ? `T${p.rank}` : `#${p.rank}`}</strong></td>
                <td><strong>${escapeHtml(p.name)}</strong></td>
                <td class="num mono">${formatAccountingCurrency(p.round1)}</td>
                <td class="num mono">${formatAccountingCurrency(p.round2)}</td>
                <td class="num mono">${formatCurrency(p.manual, { showPlus: true })}</td>
                <td class="num mono">${formatCurrency(p.finalDelta, { showPlus: true })}</td>
                <td class="num mono ${p.totalScore < 0 ? 'is-neg-text' : ''}"><strong>${formatAccountingCurrency(p.totalScore)}</strong></td>
                <td class="num mono">${escapeHtml(gapText)}</td>
                <td class="num mono">${formatAccountingCurrency(p.coryatScore)}</td>
                <td class="num mono">${p.correctCount} / ${p.incorrectCount} (${pct})</td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        <div class="kpi-grid">
            <div class="kpi-card">
                <span class="kpi-label">${analytics.leaders.length > 1 ? 'Current Leaders' : 'Current Leader'}</span>
                <strong class="kpi-value">${escapeHtml(leaderNames)}</strong>
                <span class="kpi-sub">${formatCurrency(analytics.topScore)}</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-label">Board Progress</span>
                <strong class="kpi-value">${analytics.cluesPlayed} / 60</strong>
                <span class="kpi-sub">${analytics.cluesRemaining} clues remaining (${analytics.tripleStumpers} Triple Stumpers)</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-label">Race Status</span>
                <strong class="kpi-value">${escapeHtml(analytics.runawayStatus)}</strong>
                <span class="kpi-sub">${escapeHtml(analytics.runawayDetail)}</span>
            </div>
            <div class="kpi-card">
                <span class="kpi-label">Biggest Daily Double</span>
                <strong class="kpi-value">${escapeHtml(biggestDdText)}</strong>
                <span class="kpi-sub">${analytics.dailyDoublesUsed} Daily Doubles scored</span>
            </div>
        </div>

        <section class="panel-card">
            <div class="panel-head">
                <div>
                    <h2>Final Jeopardy! Studio &amp; Reveal</h2>
                    <p class="panel-sub">Lock in secret wagers on phones or right here with Hide Wagers on, then reveal answers one by one.</p>
                </div>
                <div class="panel-head-actions">
                    <button type="button" class="btn-outline btn-sm ${state.hideFinalWagers ? 'is-active-toggle' : ''}" data-action="toggle-hide-wagers" aria-pressed="${state.hideFinalWagers}">
                        ${state.hideFinalWagers ? 'Show Wagers (Reveal)' : 'Hide Wagers'}
                    </button>
                </div>
            </div>

            ${liveFjBar}

            <div class="fj-meta-grid">
                <label class="field-group">
                    <span>Final Jeopardy Category</span>
                    <input type="text" class="field-input" value="${escapeHtml(state.finalJeopardy.category || '')}" data-action="edit-fj-category" placeholder="Enter Final Jeopardy category">
                </label>
                <label class="field-group">
                    <span>Final Clue Statement</span>
                    <input type="text" class="field-input" value="${escapeHtml(state.finalJeopardy.clueText || '')}" data-action="edit-fj-clue" placeholder="Clue pushed to phones & TV stage">
                </label>
                <label class="field-group">
                    <span>Official Answer (Host Only)</span>
                    <input type="text" class="field-input" value="${escapeHtml(state.finalJeopardy.answer || '')}" data-action="edit-fj-official-answer" placeholder="What is ...?">
                </label>
            </div>

            <div class="table-scroll">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Player</th>
                            <th class="num">Pre Final</th>
                            <th class="num">Max Wager</th>
                            <th class="num">Wager</th>
                            <th>Written Response</th>
                            <th>Outcome</th>
                            <th class="num">Final Total</th>
                        </tr>
                    </thead>
                    <tbody>${fjRows}</tbody>
                </table>
            </div>
        </section>

        <section class="panel-card">
            <div class="panel-head">
                <div>
                    <h2>Live Score Comparison</h2>
                    <p class="panel-sub">Updates across positive and negative totals for all ${analytics.players.length} players.</p>
                </div>
                <div class="panel-head-actions">
                    <button type="button" class="btn-primary btn-sm" data-action="open-export-hub">Export Scores (PDF, Email &amp; More)</button>
                </div>
            </div>
            <div class="chart-wrap">
                ${renderSvgScoreChart(analytics)}
            </div>
        </section>

        <section class="panel-card">
            <div class="panel-head">
                <div>
                    <h2>Full Player Breakdown</h2>
                    <p class="panel-sub">Includes Lead Gap and Coryat Score (raw clue value earned without wagering swings).</p>
                </div>
                <div class="panel-head-actions">
                    <button type="button" class="btn-outline btn-sm" data-action="quick-export-pdf">Download PDF</button>
                    <button type="button" class="btn-outline btn-sm" data-action="quick-export-csv">Export CSV</button>
                </div>
            </div>
            <div class="table-scroll">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Player</th>
                            <th class="num">Round 1</th>
                            <th class="num">Round 2</th>
                            <th class="num">Manual</th>
                            <th class="num">Final</th>
                            <th class="num">Total</th>
                            <th class="num">Lead Gap</th>
                            <th class="num">Coryat</th>
                            <th class="num">Accuracy</th>
                        </tr>
                    </thead>
                    <tbody>${breakdownRows}</tbody>
                </table>
            </div>
        </section>
    `;
}
