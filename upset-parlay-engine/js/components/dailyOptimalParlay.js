/**
 * MODULE 02: DAILY OPTIMAL PARLAY BUILDER (2 TO 25 LEGS), v2.3
 * - 3 Head-to-Head Modes computed live from FanDuel's daily cached slate (0 extra credits):
 *     1. MOST PROBABLE    (Highest Hit Rate)
 *     2. BALANCED OVERLAP (Sweet Spot intersection of Most Probable & Most Lucrative)
 *     3. MOST LUCRATIVE   (Highest Clean Payout)
 * - Even sport distribution across NFL, NBA, NHL, NCAAB, and Soccer (2–25 legs).
 * - Per-leg sport-context explanations, toss-up / not-guaranteed risk analysis,
 *   Same-Sport / Flip-Side / Other-Sport alternates, and 1-click removal/restore.
 */

import {
    formatAmerican,
    formatCompactAmerican,
    formatCompactMoney,
    formatMoney,
    formatOneInOdds,
    formatPct
} from '../utils/mathEngine.js';
import { buildDailyOptimalParlay } from '../utils/optimalParlayEngine.js';
import { renderLiveIntelMarkup } from '../utils/scoutingEngine.js';
import { fetchMatchupIntel, getCachedIntel } from '../services/intelService.js';
import {
    escapeHtml,
    copyText,
    formatParlayTicketText,
    buildOptimalParlayCsv,
    triggerCsvDownload
} from '../utils/domHelpers.js';

const QUICK_LEG_PRESETS = [2, 3, 5, 8, 10, 15, 20, 25];

const STRATEGY_TITLES = {
    most_probable: 'MOST PROBABLE',
    balanced_overlap: 'BALANCED OVERLAP (SWEET SPOT)',
    most_lucrative: 'MOST LUCRATIVE'
};

function previewStats(res) {
    if (!res?.parlay) {
        return { odds: ', ', pay: '$0.00', hit: ', ', conv: ', ' };
    }
    const p = res.parlay;
    return {
        odds: formatCompactAmerican(p.dec),
        pay: `${formatCompactMoney(res.cappedPayout)}${res.hitsFanDuelCap ? ' (Cap)' : ''}`,
        hit: formatPct(p.trueProb, p.trueProb < 0.001 ? 4 : 2),
        conv: formatPct(p.conversionRate, 1)
    };
}

export function renderDailyOptimalParlay(rootEl, games, state, callbacks) {
    if (!rootEl) return;

    const isCasual = state.experienceLevel === 'casual';
    const isSharp = state.experienceLevel === 'sharp';

    const allSports = Array.from(new Set(games.map(g => g.sport)));
    const validSelectedSports = (state.optimalSports || []).filter(sp => allSports.includes(sp));
    const activeSports = validSelectedSports.length ? validSelectedSports : allSports;
    const validStrategies = new Set(['most_probable', 'balanced_overlap', 'most_lucrative']);
    const strategy = validStrategies.has(state.optimalStrategy) ? state.optimalStrategy : 'balanced_overlap';
    const legCount = Math.max(2, Math.min(25, Number(state.optimalLegCount) || 5));

    const sharedBuildOpts = {
        legCount,
        stake: state.stake,
        mode: state.mode,
        devigMethod: isSharp ? state.devigMethod : 'power',
        kellyScale: isSharp ? state.kellyScale : 0.25,
        scoreWeights: isSharp ? state.scoreWeights : undefined,
        excludeEarly: Boolean(state.optimalExcludeEarly),
        allowTraps: Boolean(state.optimalAllowTraps),
        allowedSports: activeSports,
        excludedGameIds: state.optimalExcludedGameIds || [],
        getCachedIntel
    };

    // Compute all 3 strategy builds so the 3-card header previews live Odds, Payout, Hit % & Conv side-by-side
    const probRes = buildDailyOptimalParlay(games, {
        ...sharedBuildOpts,
        strategy: 'most_probable',
        slotOverrides: strategy === 'most_probable' ? (state.optimalSlotOverrides || {}) : {}
    });
    const overlapRes = buildDailyOptimalParlay(games, {
        ...sharedBuildOpts,
        strategy: 'balanced_overlap',
        slotOverrides: strategy === 'balanced_overlap' ? (state.optimalSlotOverrides || {}) : {}
    });
    const lucRes = buildDailyOptimalParlay(games, {
        ...sharedBuildOpts,
        strategy: 'most_lucrative',
        slotOverrides: strategy === 'most_lucrative' ? (state.optimalSlotOverrides || {}) : {}
    });

    const activeResult = strategy === 'most_probable'
        ? probRes
        : (strategy === 'most_lucrative' ? lucRes : overlapRes);

    const pStat = previewStats(probRes);
    const oStat = previewStats(overlapRes);
    const lStat = previewStats(lucRes);

    const parlay = activeResult.parlay;
    const loggedFingerprints = new Set((state.vaultTickets || []).map(t => t.fingerprint));
    const isLogged = Boolean(parlay && loggedFingerprints.has(parlay.id));

    const excludedList = (state.optimalExcludedGameIds || [])
        .map(gid => games.find(g => g.id === gid))
        .filter(Boolean);
    const hasCustomizations = Object.keys(state.optimalSlotOverrides || {}).length > 0 || excludedList.length > 0;
    const openAltSlot = state.optimalOpenAltSlot;

    rootEl.innerHTML = `
        <div class="section-header-row">
            <div>
                <p class="terminal-kicker">${isCasual ? 'GUIDED_MODE // DAILY BEST PARLAY BUILDER (2–25 GAMES)' : 'MODULE_02 // DAILY OPTIMAL PARLAY BUILDER (2 TO 25 LEGS)'}</p>
                <h2 class="section-title">Most Probable, Balanced Overlap &amp; Most Lucrative Parlays (2&ndash;25 Legs)</h2>
                <p class="section-sub">
                    Automatically builds an <strong>evenly sport-balanced</strong> parlay of any size (2 to FanDuel&rsquo;s 25-leg max) from today&rsquo;s cached FanDuel odds (0 extra credits). Switch between <strong>Most Probable</strong>, <strong>Balanced Overlap</strong> (where probability and payout intersect), and <strong>Most Lucrative</strong>: with per-sport reasoning, toss-up risk notes, and 1-click alternates.
                </p>
            </div>
        </div>

        <!-- 3-WAY STRATEGY SELECTOR: MOST PROBABLE | BALANCED OVERLAP | MOST LUCRATIVE -->
        <div class="optimal-strategy-grid is-three" role="group" aria-label="Choose Most Probable, Balanced Overlap, or Most Lucrative parlay">
            <button type="button" class="strategy-card-btn ${strategy === 'most_probable' ? 'is-active' : ''}" data-opt-strategy="most_probable">
                <div class="strat-top">
                    <span class="strat-badge is-good">MODE A // HIGHEST HIT RATE</span>
                    <strong>MOST PROBABLE (${probRes.actualLegs}L)</strong>
                </div>
                <p class="strat-desc">Each sport&rsquo;s highest-probability, tightest-vig favorites evenly across sports to maximize real chance of cashing.</p>
                <div class="strat-preview-nums">
                    <span>Odds: <strong class="is-good">${pStat.odds}</strong></span>
                    <span>Pay: <strong class="is-cyan">${pStat.pay}</strong></span>
                    <span>Hit: <strong>${pStat.hit}</strong></span>
                </div>
            </button>

            <button type="button" class="strategy-card-btn is-overlap-card ${strategy === 'balanced_overlap' ? 'is-active' : ''}" data-opt-strategy="balanced_overlap">
                <div class="strat-top">
                    <span class="strat-badge is-purple">MODE B // PROBABLE &cap; LUCRATIVE</span>
                    <strong>BALANCED OVERLAP (${overlapRes.actualLegs}L)</strong>
                </div>
                <p class="strat-desc">The sweet-spot intersection: adaptive Harmonic Mean selects legs with strong win probability <em>and</em> meaningful payout across all sports.</p>
                <div class="strat-preview-nums">
                    <span>Odds: <strong class="is-good">${oStat.odds}</strong></span>
                    <span>Pay: <strong class="is-cyan">${oStat.pay}</strong></span>
                    <span>Hit: <strong>${oStat.hit}</strong></span>
                    <span>Conv: <strong class="is-purple">${oStat.conv}</strong></span>
                </div>
            </button>

            <button type="button" class="strategy-card-btn ${strategy === 'most_lucrative' ? 'is-active' : ''}" data-opt-strategy="most_lucrative">
                <div class="strat-top">
                    <span class="strat-badge is-cyan">MODE C // HIGHEST CLEAN PAYOUT</span>
                    <strong>MOST LUCRATIVE (${lucRes.actualLegs}L)</strong>
                </div>
                <p class="strat-desc">Each sport&rsquo;s highest-payout non-trap underdogs evenly across sports, blocking fake blowout traps via Power Devig.</p>
                <div class="strat-preview-nums">
                    <span>Odds: <strong class="is-good">${lStat.odds}</strong></span>
                    <span>Pay: <strong class="is-cyan">${lStat.pay}</strong></span>
                    <span>Hit: <strong>${lStat.hit}</strong></span>
                </div>
            </button>
        </div>

        <!-- 2-TO-25 LEG CONTROLS & FILTERS -->
        <div class="controls-panel">
            <div class="control-block">
                <div class="sync-row" style="justify-content:space-between;">
                    <label class="control-label" for="optimalLegsSlider">
                        NUMBER OF LEGS (2 TO 25, FANDUEL MAX): <strong class="is-good" style="font-size:0.95rem;">${legCount} LEGS</strong>
                        <span class="sync-meta" style="display:inline; margin-left:0.5rem;">(${activeResult.maxAvailableGames} unique eligible games on today&rsquo;s slate)</span>
                    </label>
                    <div class="sync-row" style="gap:0.4rem;">
                        <label for="optimalLegsInput" class="control-label-inline">EXACT:</label>
                        <input type="number" id="optimalLegsInput" class="matrix-input-num" min="2" max="25" step="1" value="${legCount}" style="width:74px;">
                    </div>
                </div>
                <input type="range" id="optimalLegsSlider" class="matrix-slider" min="2" max="25" step="1" value="${legCount}">
                <div class="pill-group" style="margin-top:0.25rem;">
                    ${QUICK_LEG_PRESETS.map(n => `
                        <button type="button" class="matrix-pill ${legCount === n ? 'is-active' : ''}" data-opt-leg-preset="${n}">${n}L</button>
                    `).join('')}
                </div>
            </div>

            <div class="control-row-compact">
                <div class="toggle-group">
                    <span class="control-label-inline">EVEN SPORT POOL:</span>
                    ${allSports.map(sp => `
                        <label class="matrix-check">
                            <input type="checkbox" data-opt-sport="${escapeHtml(sp)}" ${activeSports.includes(sp) ? 'checked' : ''}>
                            <span>${escapeHtml(sp)}</span>
                        </label>
                    `).join('')}
                </div>

                <div class="toggle-group">
                    <label class="matrix-check">
                        <input type="checkbox" id="optExcludeEarly" ${state.optimalExcludeEarly ? 'checked' : ''}>
                        <span>Exclude Pre-4PM Games</span>
                    </label>
                    ${strategy !== 'most_probable' && !isCasual ? `
                        <label class="matrix-check" title="Off by default: keeps extreme +1000/+3000 trap blowouts out of Lucrative & Overlap builds">
                            <input type="checkbox" id="optAllowTraps" ${state.optimalAllowTraps ? 'checked' : ''}>
                            <span>Include Blowout Traps</span>
                        </label>
                    ` : ''}
                    ${hasCustomizations ? `
                        <button type="button" class="matrix-btn is-xs is-danger" id="optResetAllBtn">[RESET SWAPS &amp; REMOVED]</button>
                    ` : ''}
                </div>
            </div>

            ${excludedList.length > 0 ? `
                <div class="excluded-games-strip">
                    <span class="control-label-inline">REMOVED GAMES (CLICK TO RESTORE):</span>
                    ${excludedList.map(g => `
                        <button type="button" class="excluded-chip" data-restore-game="${escapeHtml(g.id)}">
                            ${escapeHtml(g.awayTeam)} @ ${escapeHtml(g.homeTeam)} &times;
                        </button>
                    `).join('')}
                </div>
            ` : ''}
        </div>

        ${activeResult.slateLimitNote ? `<div class="terminal-notice">&gt; ${escapeHtml(activeResult.slateLimitNote)}</div>` : ''}

        ${!parlay ? `
            <div class="empty-state">
                <p>&gt; NEED AT LEAST 2 ELIGIBLE GAMES TO BUILD A PARLAY. Enable more sports or restore removed games above.</p>
            </div>
        ` : `
            <!-- PARLAY SUMMARY & SPORT BALANCE DASHBOARD -->
            <section class="sim-dashboard" aria-label="Optimal parlay summary">
                <div class="sim-head">
                    <span>&gt; ${STRATEGY_TITLES[strategy]} &bull; ${activeResult.actualLegs}-LEG PARLAY &bull; EVENLY BALANCED ACROSS ${Object.keys(activeResult.sportBreakdown).length} SPORT${Object.keys(activeResult.sportBreakdown).length === 1 ? '' : 'S'}</span>
                    <div class="pill-group">
                        ${!isCasual ? `
                            <button type="button" class="matrix-btn is-sm ${isLogged ? 'is-logged' : 'is-primary'}" id="optLogVaultBtn">
                                ${isLogged ? '[IN VAULT ✓]' : '[+ LOG TO VAULT]'}
                            </button>
                        ` : ''}
                        <button type="button" class="matrix-btn is-sm" id="optExportCsvBtn">[EXPORT FULL CSV]</button>
                        <button type="button" class="matrix-btn is-sm is-ghost" id="optCopyTextBtn">[COPY PARLAY]</button>
                    </div>
                </div>

                <div class="sport-balance-bar" aria-label="Even sport balance breakdown">
                    <span class="control-label-inline">SPORT BALANCE:</span>
                    ${Object.entries(activeResult.sportBreakdown).map(([sp, cnt]) => `
                        <span class="sport-balance-pill"><strong>${escapeHtml(sp)}</strong>: ${cnt} leg${cnt === 1 ? '' : 's'} (${Math.round((cnt / activeResult.actualLegs) * 100)}%)</span>
                    `).join('')}
                </div>

                <div class="sim-kpi-grid" style="margin-top:0.75rem;">
                    <div class="sim-kpi">
                        <span class="sim-lbl">PARLAY ODDS</span>
                        <strong class="is-good">${formatCompactAmerican(parlay.dec)}</strong>
                        <small>${parlay.dec >= 1e6 ? `${(parlay.dec / 1e6).toFixed(2)}M×` : `${parlay.dec.toFixed(2)}×`} multiplier</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">PAYOUT (${formatMoney(state.stake)} ${state.mode === 'bonus' ? 'BONUS' : 'CASH'})</span>
                        <strong class="is-cyan">${formatCompactMoney(activeResult.cappedPayout)}</strong>
                        <small>${activeResult.hitsFanDuelCap ? 'Capped at FanDuel $1M max' : (state.mode === 'bonus' ? 'Net cash (stake not back)' : 'Total return')}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">${isCasual ? 'REAL WIN CHANCE' : 'TRUE HIT PROBABILITY'}</span>
                        <strong class="${parlay.trueProb >= 0.08 ? 'is-good' : (parlay.trueProb >= 0.01 ? 'is-warn' : 'is-danger')}">
                            ${formatPct(parlay.trueProb, parlay.trueProb < 0.001 ? 4 : 2)}
                        </strong>
                        <small>~1 in ${formatOneInOdds(parlay.trueProb)}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">${isCasual ? 'COMPOUNDED HOUSE CUT' : 'COMPOUNDED HOLD'}</span>
                        <strong class="${parlay.vigBadge.code === 'GREAT' ? 'is-good' : (parlay.vigBadge.code === 'OK' ? 'is-warn' : 'is-danger')}">
                            ${formatPct(parlay.combinedHold)}
                        </strong>
                        <small>${escapeHtml(parlay.vigBadge.label)}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">${isCasual ? 'RETURN EFFICIENCY' : (state.mode === 'bonus' ? 'BONUS CONV. RATE' : 'CASH EV RATE')}</span>
                        <strong class="${parlay.conversionRate >= 0.70 ? 'is-good' : 'is-warn'}">${formatPct(parlay.conversionRate)}</strong>
                        <small>EV: ${formatMoney(parlay.expectedCash, 4)}</small>
                    </div>
                </div>

                ${activeResult.actualLegs >= 8 ? `
                    <p class="math-footnote" style="margin:0.7rem 0 0;">
                        <strong>${activeResult.actualLegs}-Leg Reality Check:</strong> Compounding ${activeResult.actualLegs} separate games stacks <strong>${formatPct(parlay.combinedHold)}</strong> in sportsbook margin and drops true hit rate to <strong>~1 in ${formatOneInOdds(parlay.trueProb)}</strong>. Keep high-leg tickets to micro-stakes (like $0.09 Bonus Bets) and use <strong>[ALTERNATES]</strong> below to swap out any toss-up you dislike.
                    </p>
                ` : ''}
            </section>

            <!-- INTERACTIVE LEG-BY-LEG BREAKDOWN WITH ALTERNATES & TOSS-UP ANALYSIS -->
            <div class="optimal-legs-list">
                ${activeResult.legs.map(item => renderOptimalLegCard(item, activeResult, state, isCasual, openAltSlot === item.slotIdx)).join('')}
            </div>
        `}
    `;

    rootEl.querySelectorAll('[data-opt-strategy]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onChangeOptimal({
                optimalStrategy: btn.dataset.optStrategy,
                optimalSlotOverrides: {},
                optimalOpenAltSlot: null
            });
        });
    });

    const applyLegCount = (rawVal) => {
        const clamped = Math.max(2, Math.min(25, Math.round(Number(rawVal) || 5)));
        callbacks.onChangeOptimal({ optimalLegCount: clamped });
    };
    rootEl.querySelector('#optimalLegsSlider')?.addEventListener('input', (e) => applyLegCount(e.target.value));
    rootEl.querySelector('#optimalLegsInput')?.addEventListener('change', (e) => applyLegCount(e.target.value));
    rootEl.querySelectorAll('[data-opt-leg-preset]').forEach(btn => {
        btn.addEventListener('click', () => applyLegCount(btn.dataset.optLegPreset));
    });

    rootEl.querySelectorAll('[data-opt-sport]').forEach(cb => {
        cb.addEventListener('change', () => {
            const checked = Array.from(rootEl.querySelectorAll('[data-opt-sport]:checked')).map(el => el.dataset.optSport);
            callbacks.onChangeOptimal({
                optimalSports: checked.length ? checked : allSports,
                optimalSlotOverrides: {},
                optimalOpenAltSlot: null
            });
        });
    });
    rootEl.querySelector('#optExcludeEarly')?.addEventListener('change', (e) => {
        callbacks.onChangeOptimal({ optimalExcludeEarly: e.target.checked, optimalSlotOverrides: {} });
    });
    rootEl.querySelector('#optAllowTraps')?.addEventListener('change', (e) => {
        callbacks.onChangeOptimal({ optimalAllowTraps: e.target.checked, optimalSlotOverrides: {} });
    });

    rootEl.querySelector('#optResetAllBtn')?.addEventListener('click', () => {
        callbacks.onChangeOptimal({
            optimalSlotOverrides: {},
            optimalExcludedGameIds: [],
            optimalOpenAltSlot: null
        });
    });

    rootEl.querySelectorAll('[data-restore-game]').forEach(btn => {
        btn.addEventListener('click', () => {
            const gid = btn.dataset.restoreGame;
            const nextEx = (state.optimalExcludedGameIds || []).filter(x => x !== gid);
            callbacks.onChangeOptimal({ optimalExcludedGameIds: nextEx });
        });
    });

    rootEl.querySelector('#optLogVaultBtn')?.addEventListener('click', async (e) => {
        if (!parlay) return;
        const added = await callbacks.onLogParlays([parlay]);
        e.target.textContent = added > 0 ? '[IN VAULT ✓]' : '[ALREADY IN VAULT]';
        e.target.classList.add('is-logged');
    });

    rootEl.querySelector('#optExportCsvBtn')?.addEventListener('click', () => {
        const csv = buildOptimalParlayCsv(activeResult, state.stake, state.mode);
        const day = new Date().toISOString().slice(0, 10);
        triggerCsvDownload(`optimal-${strategy}-${activeResult.actualLegs}L-${day}.csv`, csv);
    });

    rootEl.querySelector('#optCopyTextBtn')?.addEventListener('click', async (e) => {
        if (!parlay) return;
        const ok = await copyText(formatParlayTicketText(parlay, state.stake, state.mode));
        if (ok) {
            e.target.textContent = '[COPIED ✓]';
            window.setTimeout(() => { e.target.textContent = '[COPY PARLAY]'; }, 1600);
        }
    });

    rootEl.querySelectorAll('[data-toggle-alts]').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.toggleAlts);
            callbacks.onChangeOptimal({ optimalOpenAltSlot: openAltSlot === idx ? null : idx });
        });
    });

    rootEl.querySelectorAll('[data-swap-slot]').forEach(btn => {
        btn.addEventListener('click', () => {
            const slotIdx = Number(btn.dataset.swapSlot);
            const nextOverrides = { ...(state.optimalSlotOverrides || {}) };
            nextOverrides[slotIdx] = {
                gameId: btn.dataset.swapGame,
                sideKey: btn.dataset.swapSide
            };
            callbacks.onChangeOptimal({
                optimalSlotOverrides: nextOverrides,
                optimalOpenAltSlot: null
            });
        });
    });

    rootEl.querySelectorAll('[data-remove-game]').forEach(btn => {
        btn.addEventListener('click', () => {
            const gid = btn.dataset.removeGame;
            const slotIdx = Number(btn.dataset.removeSlot);
            const nextExcluded = Array.from(new Set([...(state.optimalExcludedGameIds || []), gid]));
            const nextOverrides = { ...(state.optimalSlotOverrides || {}) };
            delete nextOverrides[slotIdx];
            callbacks.onChangeOptimal({
                optimalExcludedGameIds: nextExcluded,
                optimalSlotOverrides: nextOverrides,
                optimalOpenAltSlot: null
            });
        });
    });

    rootEl.querySelectorAll('details[data-opt-intel-slot]').forEach(detailsEl => {
        detailsEl.addEventListener('toggle', async () => {
            if (!detailsEl.open || detailsEl.dataset.intelLoaded === '1') return;
            const slotIdx = Number(detailsEl.dataset.optIntelSlot);
            const item = activeResult.legs[slotIdx];
            const target = detailsEl.querySelector('[data-live-intel-target]');
            if (!item || !target) return;

            detailsEl.dataset.intelLoaded = 'loading';
            target.innerHTML = renderLiveIntelMarkup(null, item.pick, { compact: true });

            const intel = await fetchMatchupIntel(item.pick.game);
            if (!detailsEl.isConnected) return;
            detailsEl.dataset.intelLoaded = '1';
            target.innerHTML = renderLiveIntelMarkup(intel, item.pick, { compact: true });
        });
    });
}

function renderOptimalLegCard(item, activeResult, state, isCasual, altsOpen) {
    const p = item.pick;
    const tu = item.tossUp;
    const cachedIntel = getCachedIntel(p.gameId);
    const holdTone = p.vigGrade === 'GREAT' ? 'is-good' : (p.vigGrade === 'OK' ? 'is-warn' : 'is-danger');

    return `
        <article class="opt-leg-card ${p.isEarlyLock ? 'is-early-lock' : ''} ${item.isManualSwap ? 'is-swapped' : ''}">
            <div class="opt-leg-top">
                <div class="card-rank-wrap">
                    <span class="rank-badge">LEG #${item.slotIdx + 1}</span>
                    <span class="sport-badge">${escapeHtml(p.subLeague)}</span>
                    <span class="meta-chip is-cyan">#${item.rankInSport} OF ${item.totalInSport} ${escapeHtml(p.sport)}</span>
                    ${activeResult.strategy === 'balanced_overlap' ? `<span class="meta-chip is-purple">OVERLAP ${item.overlapScore100.toFixed(0)}/100</span>` : ''}
                    ${p.dayTag && p.isFutureDay ? `<span class="meta-chip is-cyan">${escapeHtml(p.dayTag)}</span>` : ''}
                    ${p.isEarlyLock ? '<span class="meta-chip is-purple">PRE-4PM LOCK</span>' : ''}
                    ${item.isManualSwap ? '<span class="meta-chip is-good">CUSTOM SWAP</span>' : ''}
                    ${p.lineMovement?.moved ? `<span class="meta-chip ${p.lineMovement.direction === 'steam' ? 'is-cyan' : 'is-warn'}">${escapeHtml(p.lineMovement.label)}</span>` : ''}
                </div>
                <div class="opt-leg-quick-nums">
                    <span class="kickoff-time">${escapeHtml(p.kickoffLabel)}</span>
                    ${p.fdLink ? `<a href="${escapeHtml(p.fdLink)}" target="_blank" rel="noopener noreferrer" class="leg-fd-link">FD &#8599;</a>` : ''}
                </div>
            </div>

            <div class="opt-leg-main-row">
                <div>
                    <h3 class="pick-team-name">${escapeHtml(p.teamName)} <span class="is-good">${formatAmerican(p.ml)}</span></h3>
                    <p class="pick-matchup-sub">${escapeHtml(p.matchup)} &bull; Opp: ${formatAmerican(p.oppMl)} &bull; True Win: <strong>${formatPct(p.trueProb, 1)}</strong> &bull; Hold: <strong class="${holdTone}">${formatPct(p.hold, 1)}</strong></p>
                </div>

                <div class="pill-group">
                    <button type="button" class="matrix-btn is-sm ${altsOpen ? 'is-primary' : ''}" data-toggle-alts="${item.slotIdx}">
                        ${altsOpen ? '[CLOSE ALTERNATES]' : `[ALTERNATES (${item.totalAltCount})]`}
                    </button>
                    <button type="button" class="matrix-btn is-sm is-danger" data-remove-game="${escapeHtml(p.gameId)}" data-remove-slot="${item.slotIdx}" title="Exclude this game and auto-replace with next best balanced option">
                        [REMOVE GAME]
                    </button>
                </div>
            </div>

            <div class="opt-two-col-insight">
                <div class="opt-why-box">
                    <div class="opt-box-lbl is-good">&gt; WHY BEST CHOICE FOR ${escapeHtml(p.sport.toUpperCase())}</div>
                    <p>${escapeHtml(item.whyBest)}</p>
                </div>

                <div class="opt-risk-box tone-${tu.tone}">
                    <div class="opt-box-head">
                        <span class="opt-box-lbl is-${tu.tone}">&gt; WHY IT&rsquo;S NOT GUARANTEED</span>
                        <span class="tactical-tag tone-${tu.tone}">[${escapeHtml(tu.badge)}]</span>
                    </div>
                    <ul class="opt-risk-list">
                        ${tu.bullets.map(b => `<li>${escapeHtml(b)}</li>`).join('')}
                    </ul>
                </div>
            </div>

            ${altsOpen ? renderAlternatesPanel(item, state) : ''}

            <details class="scouting-drawer" style="margin:0.6rem 0 0;" data-opt-intel-slot="${item.slotIdx}" data-intel-loaded="${cachedIntel ? '1' : '0'}">
                <summary>&gt; ${isCasual ? 'LIVE ESPN TEAM FORM, INJURIES &amp; REST (CLICK TO LOAD · 0 CREDITS)' : 'LOAD LIVE ESPN INTEL: L5 SCORES, B2B REST, ATS, WEATHER &amp; INJURIES (0 CR)'}</summary>
                <div class="scouting-body">
                    <div data-live-intel-target>
                        ${cachedIntel
                            ? renderLiveIntelMarkup(cachedIntel, p, { compact: true })
                            : '<p class="intel-muted">&gt; Expanding loads verified ESPN last-5 game logs, injury report, B2B rest, ATS, weather &amp; beat wire...</p>'}
                    </div>
                </div>
            </details>
        </article>
    `;
}

function renderAlternatesPanel(item, state) {
    const p = item.pick;
    return `
        <div class="alternates-drawer-panel" role="region" aria-label="Alternate options for Leg ${item.slotIdx + 1}">
            <div class="alts-header">
                <strong>&gt; ALTERNATE OPTIONS FOR LEG #${item.slotIdx + 1} (${escapeHtml(p.teamName)})</strong>
                <span class="sync-meta" style="margin:0;">Swapping a same-sport alternate keeps your sport balance 100% intact.</span>
            </div>

            ${item.sameSportAlts.length > 0 ? `
                <div class="alts-group">
                    <div class="alts-group-title is-good">SAME-SPORT ALTERNATES (${escapeHtml(p.sport)} — PRESERVES SPORT BALANCE)</div>
                    <div class="alts-list">
                        ${item.sameSportAlts.map(alt => `
                            <div class="alt-option-row">
                                <div class="alt-main">
                                    <strong>${escapeHtml(alt.pick.teamName)} (${formatAmerican(alt.pick.ml)})</strong>
                                    <span class="alt-meta">[${escapeHtml(alt.pick.subLeague)}] ${escapeHtml(alt.pick.matchup)} &bull; ${escapeHtml(alt.pick.kickoffLabel)}</span>
                                    <span class="alt-stats">Win: <strong>${formatPct(alt.pick.trueProb, 1)}</strong> &bull; Hold: ${formatPct(alt.pick.hold, 1)} &bull; <span class="is-${alt.tossUp.tone}">${escapeHtml(alt.tossUp.badge)}</span></span>
                                </div>
                                <button type="button" class="matrix-btn is-xs is-primary"
                                    data-swap-slot="${item.slotIdx}"
                                    data-swap-game="${escapeHtml(alt.pick.gameId)}"
                                    data-swap-side="${escapeHtml(alt.pick.sideKey)}">
                                    [SWAP IN]
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : `
                <p class="intel-muted" style="margin:0.3rem 0 0.6rem;">All other eligible ${escapeHtml(p.sport)} games are already used in this parlay, try flipping sides or picking an alternate from another sport below.</p>
            `}

            ${item.flipSides.length > 0 ? `
                <div class="alts-group">
                    <div class="alts-group-title is-warn">FLIP TO OTHER SIDE OF THIS EXACT GAME</div>
                    <div class="alts-list">
                        ${item.flipSides.map(fl => `
                            <div class="alt-option-row">
                                <div class="alt-main">
                                    <strong>${escapeHtml(fl.pick.teamName)} (${formatAmerican(fl.pick.ml)})</strong>
                                    <span class="alt-stats">Win: <strong>${formatPct(fl.pick.trueProb, 1)}</strong> &bull; Hold: ${formatPct(fl.pick.hold, 1)} &bull; <span class="is-${fl.tossUp.tone}">${escapeHtml(fl.tossUp.badge)}</span></span>
                                </div>
                                <button type="button" class="matrix-btn is-xs"
                                    data-swap-slot="${item.slotIdx}"
                                    data-swap-game="${escapeHtml(fl.pick.gameId)}"
                                    data-swap-side="${escapeHtml(fl.pick.sideKey)}">
                                    [FLIP SIDE]
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            ${item.otherSportAlts.length > 0 ? `
                <details class="other-sport-alts-details">
                    <summary>&gt; SHOW ALTERNATES FROM OTHER SPORTS (${item.otherSportAlts.length} AVAILABLE)</summary>
                    <div class="alts-list" style="margin-top:0.5rem;">
                        ${item.otherSportAlts.map(alt => `
                            <div class="alt-option-row">
                                <div class="alt-main">
                                    <strong>[${escapeHtml(alt.pick.subLeague)}] ${escapeHtml(alt.pick.teamName)} (${formatAmerican(alt.pick.ml)})</strong>
                                    <span class="alt-meta">${escapeHtml(alt.pick.matchup)} &bull; ${escapeHtml(alt.pick.kickoffLabel)}</span>
                                    <span class="alt-stats">Win: <strong>${formatPct(alt.pick.trueProb, 1)}</strong> &bull; Hold: ${formatPct(alt.pick.hold, 1)} &bull; <span class="is-${alt.tossUp.tone}">${escapeHtml(alt.tossUp.badge)}</span></span>
                                </div>
                                <button type="button" class="matrix-btn is-xs"
                                    data-swap-slot="${item.slotIdx}"
                                    data-swap-game="${escapeHtml(alt.pick.gameId)}"
                                    data-swap-side="${escapeHtml(alt.pick.sideKey)}">
                                    [SWAP IN]
                                </button>
                            </div>
                        `).join('')}
                    </div>
                </details>
            ` : ''}
        </div>
    `;
}
