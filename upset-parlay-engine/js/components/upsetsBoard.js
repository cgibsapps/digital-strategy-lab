import { formatAmerican, formatMoney, formatPct } from '../utils/mathEngine.js';
import { extractRankedUpsets } from '../utils/parlayBuilder.js';
import { buildPickScouting, renderLiveIntelMarkup } from '../utils/scoutingEngine.js';
import { fetchMatchupIntel, getCachedIntel } from '../services/intelService.js';
import { escapeHtml } from '../utils/domHelpers.js';

const SORT_LABELS = {
    balanced: 'BALANCED UPSET SCORE (0–100): Harmonic blend of realistic hit probability + return rate (58%), tight FanDuel hold (30%), and sharp-market edge (12%). Matches the Same-Sport Upgrade Advisor 1-to-1.',
    prob: 'HIGHEST HIT PROBABILITY: Most realistic upsets first (highest Power-Devig true win %).',
    vig: 'LOWEST FANDUEL HOLD: Tightest sportsbook margins first (best for parlay efficiency).',
    conv: 'HIGHEST BONUS CONVERSION: Peak theoretical Bonus Bet return rate first (leans toward longer odds).'
};

export function renderUpsetsBoard(rootEl, games, state, callbacks) {
    if (!rootEl) return;

    const evalOpts = { stake: state.stake, mode: state.mode, sortBy: state.boardSort || 'balanced' };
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
    const movedCount = allUpsets.filter(p => p.lineMovement?.moved).length;
    const activeSort = state.boardSort || 'balanced';

    const pickById = new Map(filtered.map(p => [p.pickId, p]));

    rootEl.innerHTML = `
        <div class="section-header-row">
            <div>
                <p class="terminal-kicker">MODULE_01 // FANDUEL MORNING UPSET SCANNER</p>
                <h2 class="section-title">Daily Best Bet Upsets Ranked by Balanced Value</h2>
                <p class="section-sub">
                    Every upcoming game is stripped of 2-way or 3-way vig, checked via Power Devig, tracked for morning-to-current line movement, and linked directly to FanDuel when available. Expand any card for live ESPN L5 form, B2B rest flags, ATS, weather &amp; injuries.
                </p>
            </div>
            <div class="mini-kpi-strip">
                <div class="mini-kpi">
                    <span class="mini-kpi-label">CLEAN LOW-VIG (&le;5%)</span>
                    <strong class="mini-kpi-val is-good">${cleanCount}</strong>
                </div>
                <div class="mini-kpi">
                    <span class="mini-kpi-label">LINE MOVERS</span>
                    <strong class="mini-kpi-val is-cyan">${movedCount}</strong>
                </div>
                <div class="mini-kpi">
                    <span class="mini-kpi-label">PRE-4PM LOCKS</span>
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
                <label class="control-label-inline" for="boardSortSelect">SORT:</label>
                <select id="boardSortSelect" class="matrix-select">
                    <option value="balanced" ${activeSort === 'balanced' ? 'selected' : ''}>Balanced Upset Score (0–100)</option>
                    <option value="prob" ${activeSort === 'prob' ? 'selected' : ''}>Highest Hit Probability</option>
                    <option value="vig" ${activeSort === 'vig' ? 'selected' : ''}>Lowest Vig / Hold %</option>
                    <option value="conv" ${activeSort === 'conv' ? 'selected' : ''}>Highest Bonus Conversion</option>
                </select>

                <label class="matrix-check">
                    <input type="checkbox" id="boardHideTraps" ${state.boardHideTraps ? 'checked' : ''}>
                    <span>Filter Traps (${trapCount})</span>
                </label>
                <label class="matrix-check">
                    <input type="checkbox" id="boardHideEarly" ${state.boardHideEarly ? 'checked' : ''}>
                    <span>Hide Pre-4PM (${earlyCount})</span>
                </label>
            </div>
        </div>

        <div class="terminal-notice">&gt; ORDERING: ${escapeHtml(SORT_LABELS[activeSort] || SORT_LABELS.balanced)}</div>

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

    rootEl.querySelector('#boardSortSelect')?.addEventListener('change', (e) => {
        callbacks.onChangeBoardFilter({ boardSort: e.target.value });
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

    rootEl.querySelectorAll('details[data-intel-pick]').forEach(detailsEl => {
        detailsEl.addEventListener('toggle', async () => {
            if (!detailsEl.open || detailsEl.dataset.intelLoaded === '1') return;
            const pick = pickById.get(detailsEl.dataset.intelPick);
            const target = detailsEl.querySelector('[data-live-intel-slot]');
            if (!pick || !target) return;

            detailsEl.dataset.intelLoaded = 'loading';
            target.innerHTML = renderLiveIntelMarkup(null, pick);

            const intel = await fetchMatchupIntel(pick.game);
            if (!detailsEl.isConnected) return;
            detailsEl.dataset.intelLoaded = '1';
            target.innerHTML = renderLiveIntelMarkup(intel, pick);
        });
    });
}

function renderUpsetCard(pick, rank, state) {
    const scout = buildPickScouting(pick);
    const cachedIntel = getCachedIntel(pick.gameId);
    const rateLabel = state.mode === 'bonus' ? 'BONUS CONV.' : 'CASH EV';
    const cardClasses = [
        'upset-card',
        pick.isEarlyLock ? 'is-early-lock' : '',
        pick.isTrapLongshot ? 'is-trap' : ''
    ].filter(Boolean).join(' ');

    const sharpLineHtml = pick.sharpMl !== null
        ? `<span class="meta-chip">${escapeHtml(pick.sharpSource)}: ${formatAmerican(pick.sharpMl)}</span>`
        : '';

    const scoreTone = pick.upsetScore >= 65 ? 'is-good' : (pick.upsetScore >= 50 ? 'is-warn' : 'is-danger');

    return `
        <article class="${cardClasses}">
            <div class="card-top-bar">
                <div class="card-rank-wrap">
                    <span class="rank-badge">#${rank}</span>
                    <span class="sport-badge">${escapeHtml(pick.subLeague)}</span>
                    <span class="meta-chip ${scoreTone}">SCORE ${pick.upsetScore.toFixed(1)}/100</span>
                    ${pick.isThreeWay ? '<span class="meta-chip">3-WAY</span>' : ''}
                    ${pick.isEarlyLock ? '<span class="meta-chip is-purple">PRE-4PM LOCK</span>' : ''}
                </div>
                <span class="kickoff-time">${escapeHtml(pick.kickoffLabel)}</span>
            </div>

            <div class="card-headline-row">
                <div>
                    <h3 class="pick-team-name">${escapeHtml(pick.teamName)}</h3>
                    <p class="pick-matchup-sub">${escapeHtml(pick.matchup)}${scout.venue ? ` &bull; ${escapeHtml(scout.venue)}` : ''}</p>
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
                    <strong class="metric-val ${pick.metricRate >= 0.72 ? 'is-good' : (pick.metricRate >= 0.58 ? 'is-warn' : 'is-danger')}">${formatPct(pick.metricRate)}</strong>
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

            <details class="scouting-drawer" data-intel-pick="${escapeHtml(pick.pickId)}" data-intel-loaded="${cachedIntel ? '1' : '0'}">
                <summary>&gt; LIVE MATCHUP REPORT: L5 FORM, REST/B2B, ATS, WEATHER &amp; INJURIES</summary>
                <div class="scouting-body">
                    <p><strong>Season Splits:</strong> ${escapeHtml(scout.teamProfile)} ${escapeHtml(scout.oppProfile)}</p>
                    ${scout.scoreboardHeadline ? `<p><strong>Matchup Note:</strong> ${escapeHtml(scout.scoreboardHeadline)}</p>` : ''}
                    <div data-live-intel-slot>
                        ${cachedIntel
                            ? renderLiveIntelMarkup(cachedIntel, pick)
                            : '<p class="intel-muted">&gt; Expanding loads live ESPN last-5 scores, B2B rest flags, ATS, weather, injuries &amp; wire...</p>'}
                    </div>
                    <p class="math-footnote"><strong>Pricing Audit:</strong> ${escapeHtml(scout.mathAngle)} (Score: ${pick.upsetScore.toFixed(1)}/100 &bull; Power Devig k=${pick.powerExponent.toFixed(3)} = ${formatPct(pick.fdPowerProb)} vs. Prop ${formatPct(pick.propProb)}).</p>
                </div>
            </details>

            <div class="card-footer-actions">
                <button type="button" class="matrix-btn is-sm" data-inspect-game="${escapeHtml(pick.gameId)}" data-inspect-side="${escapeHtml(pick.sideKey)}">
                    [BUILD CROSS-SPORT PARLAYS &rarr;]
                </button>
                ${pick.fdLink ? `
                    <a href="${escapeHtml(pick.fdLink)}" target="_blank" rel="noopener noreferrer" class="matrix-btn is-sm is-fd-link">[FANDUEL &#8599;]</a>
                ` : ''}
            </div>
        </article>
    `;
}
