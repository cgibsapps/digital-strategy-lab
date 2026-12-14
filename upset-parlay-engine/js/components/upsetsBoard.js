import { formatAmerican, formatMoney, formatPct } from '../utils/mathEngine.js';
import { extractRankedUpsets } from '../utils/parlayBuilder.js';
import { buildPickScouting } from '../utils/scoutingEngine.js';
import { escapeHtml } from '../utils/domHelpers.js';

export function renderUpsetsBoard(rootEl, games, state, callbacks) {
    if (!rootEl) return;

    const evalOpts = { stake: state.stake, mode: state.mode };
    const allUpsets = extractRankedUpsets(games, evalOpts);
    const sports = ['ALL', ...Array.from(new Set(games.map(g => g.sport)))];

    const filtered = allUpsets.filter(p => {
        if (state.boardSport !== 'ALL' && p.sport !== state.boardSport) return false;
        if (state.boardHideTraps && p.isTrapLongshot) return false;
        if (state.boardHideEarly && p.isEarlyLock) return false;
        return true;
    });

    const cleanCount = allUpsets.filter(p => !p.isTrapLongshot && p.hold <= 0.05).length;
    const trapCount = allUpsets.filter(p => p.isTrapLongshot).length;
    const earlyCount = allUpsets.filter(p => p.isEarlyLock).length;

    rootEl.innerHTML = `
        <div class="section-header-row">
            <div>
                <p class="terminal-kicker">MODULE_01 // FANDUEL MORNING UPSET SCANNER</p>
                <h2 class="section-title">Daily Best Bet Upsets Ranked by Power-Devig Value</h2>
                <p class="section-sub">
                    Every upcoming game is stripped of 2-way or 3-way vig, checked for favorite-longshot bias via Power Devig, and benchmarked against sharp market consensus.
                </p>
            </div>
            <div class="mini-kpi-strip">
                <div class="mini-kpi">
                    <span class="mini-kpi-label">CLEAN LOW-VIG (&le;5%)</span>
                    <strong class="mini-kpi-val is-good">${cleanCount}</strong>
                </div>
                <div class="mini-kpi">
                    <span class="mini-kpi-label">PRE-4PM EARLY LOCKS</span>
                    <strong class="mini-kpi-val is-purple">${earlyCount}</strong>
                </div>
                <div class="mini-kpi">
                    <span class="mini-kpi-label">TRAPS CAUGHT</span>
                    <strong class="mini-kpi-val is-danger">${trapCount}</strong>
                </div>
            </div>
        </div>

        <div class="filter-toolbar" role="region" aria-label="Upsets board filters">
            <div class="pill-group" role="group" aria-label="Filter by sport">
                ${sports.map(sp => `
                    <button type="button" class="matrix-pill ${state.boardSport === sp ? 'is-active' : ''}" data-board-sport="${escapeHtml(sp)}">
                        ${escapeHtml(sp)}
                    </button>
                `).join('')}
            </div>

            <div class="toggle-group">
                <label class="matrix-check">
                    <input type="checkbox" id="boardHideTraps" ${state.boardHideTraps ? 'checked' : ''}>
                    <span>Filter Trap Longshots (${trapCount})</span>
                </label>
                <label class="matrix-check">
                    <input type="checkbox" id="boardHideEarly" ${state.boardHideEarly ? 'checked' : ''}>
                    <span>Hide Pre-4PM Early Locks (${earlyCount})</span>
                </label>
            </div>
        </div>

        ${filtered.length === 0 ? `
            <div class="empty-state">
                <p>&gt; NO UPSETS MATCH CURRENT FILTERS. Toggle filters above or refresh the slate.</p>
            </div>
        ` : `
            <div class="upset-card-grid">
                ${filtered.map((pick, idx) => renderUpsetCard(pick, idx + 1, state)).join('')}
            </div>
        `}
    `;

    rootEl.querySelectorAll('[data-board-sport]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onChangeBoardFilter({ boardSport: btn.dataset.boardSport });
        });
    });

    rootEl.querySelector('#boardHideTraps')?.addEventListener('change', (e) => {
        callbacks.onChangeBoardFilter({ boardHideTraps: e.target.checked });
    });

    rootEl.querySelector('#boardHideEarly')?.addEventListener('change', (e) => {
        callbacks.onChangeBoardFilter({ boardHideEarly: e.target.checked });
    });

    rootEl.querySelectorAll('[data-inspect-game]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onSendToSandbox(btn.dataset.inspectGame, btn.dataset.inspectSide);
        });
    });
}

function renderUpsetCard(pick, rank, state) {
    const scout = buildPickScouting(pick);
    const rateLabel = state.mode === 'bonus' ? 'BONUS CONV.' : 'CASH EV';
    const cardClasses = [
        'upset-card',
        pick.isEarlyLock ? 'is-early-lock' : '',
        pick.isTrapLongshot ? 'is-trap' : ''
    ].filter(Boolean).join(' ');

    const sharpLineHtml = pick.sharpMl !== null
        ? `<span class="meta-chip">${escapeHtml(pick.sharpSource)}: ${formatAmerican(pick.sharpMl)}</span>`
        : '';

    return `
        <article class="${cardClasses}">
            <div class="card-top-bar">
                <div class="card-rank-wrap">
                    <span class="rank-badge">#${rank}</span>
                    <span class="sport-badge">${escapeHtml(pick.subLeague)}</span>
                    ${pick.isThreeWay ? '<span class="meta-chip">3-WAY</span>' : ''}
                    ${pick.isEarlyLock ? '<span class="meta-chip is-purple">PRE-4PM LOCK</span>' : ''}
                </div>
                <span class="kickoff-time">${escapeHtml(pick.kickoffLabel)}</span>
            </div>

            <div class="card-headline-row">
                <div>
                    <h3 class="pick-team-name">${escapeHtml(pick.teamName)}</h3>
                    <p class="pick-matchup-sub">${escapeHtml(pick.matchup)}</p>
                </div>
                <div class="odds-callout">
                    <span class="odds-fd">${formatAmerican(pick.ml)}</span>
                    <span class="odds-opp">Opp: ${formatAmerican(pick.oppMl)}</span>
                </div>
            </div>

            <div class="metric-grid-4">
                <div class="metric-cell">
                    <span class="metric-lbl">TRUE WIN %</span>
                    <strong class="metric-val">${formatPct(pick.trueProb)}</strong>
                    <span class="metric-sub">Fair: ${formatAmerican(pick.fairAmerican)}</span>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">FANDUEL HOLD</span>
                    <strong class="metric-val ${pick.vigGrade === 'GREAT' ? 'is-good' : (pick.vigGrade === 'OK' ? 'is-warn' : 'is-danger')}">${formatPct(pick.hold)}</strong>
                    <span class="metric-sub">${pick.vigGrade}</span>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">${rateLabel}</span>
                    <strong class="metric-val ${pick.metricRate >= 0.78 ? 'is-good' : (pick.metricRate >= 0.65 ? 'is-warn' : 'is-danger')}">${formatPct(pick.metricRate)}</strong>
                    <span class="metric-sub">EV: ${formatMoney(pick.expectedReturn, 3)}</span>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">PAYOUT (${formatMoney(state.stake)})</span>
                    <strong class="metric-val is-cyan">${formatMoney(pick.payout)}</strong>
                    <span class="metric-sub">${state.mode === 'bonus' ? 'Net Cash' : 'Total Return'}</span>
                </div>
            </div>

            <div class="tag-row">
                ${scout.tags.map(t => `<span class="tactical-tag tone-${t.tone}">[${escapeHtml(t.label)}]</span>`).join('')}
                ${sharpLineHtml}
            </div>

            <details class="scouting-drawer">
                <summary>&gt; SCOUTING REPORT: TENDENCIES, TRENDS &amp; UPSET THESIS</summary>
                <div class="scouting-body">
                    <p><strong>Team Form &amp; Splits:</strong> ${escapeHtml(scout.teamProfile)} ${escapeHtml(scout.oppProfile)}</p>
                    <p><strong>Matchup Tendency:</strong> ${escapeHtml(scout.tendency)}</p>
                    <p><strong>Why This Upset Works:</strong> ${escapeHtml(scout.upsetThesis)}</p>
                    <p class="math-footnote">Power Devig (k=${pick.powerExponent.toFixed(3)}) = ${formatPct(pick.fdPowerProb)} vs. Naive Prop Devig = ${formatPct(pick.propProb)}.</p>
                </div>
            </details>

            <div class="card-footer-actions">
                <button type="button" class="matrix-btn is-sm" data-inspect-game="${escapeHtml(pick.gameId)}" data-inspect-side="${escapeHtml(pick.sideKey)}">
                    [BUILD CROSS-SPORT PARLAYS WITH THIS PICK &rarr;]
                </button>
            </div>
        </article>
    `;
}
