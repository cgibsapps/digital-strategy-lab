import {
    formatAmerican,
    formatMoney,
    formatPct,
    simulatePortfolio
} from '../utils/mathEngine.js';
import { generateBalancedParlays } from '../utils/parlayBuilder.js';
import { buildPickScouting, buildParlayScoutingBrief, renderLiveIntelMarkup } from '../utils/scoutingEngine.js';
import { fetchMatchupIntel, getCachedIntel } from '../services/intelService.js';
import { escapeHtml, copyText, formatParlayTicketText } from '../utils/domHelpers.js';

export function describeBalanceBeta(beta) {
    if (beta <= 0.68) return 'PAYOUT-TILTED (Longer Odds)';
    if (beta <= 0.88) return 'SLIGHT PAYOUT LEAN';
    if (beta <= 1.15) return 'EXACT HARMONIC SWEET SPOT (50/50)';
    if (beta <= 1.48) return 'SLIGHT PROBABILITY LEAN';
    return 'PROBABILITY-TILTED (Safer Hit Rate)';
}

/**
 * Attaches lazy on-demand ESPN intel loading to all parlay briefing drawers in a container.
 */
export function wireParlayIntelDrawers(containerEl, parlays) {
    if (!containerEl || !Array.isArray(parlays)) return;

    containerEl.querySelectorAll('details[data-parlay-brief-idx]').forEach(detailsEl => {
        detailsEl.addEventListener('toggle', async () => {
            if (!detailsEl.open || detailsEl.dataset.intelLoaded === '1') return;
            const parlay = parlays[Number(detailsEl.dataset.parlayBriefIdx)];
            if (!parlay) return;

            detailsEl.dataset.intelLoaded = 'loading';
            const legSlots = detailsEl.querySelectorAll('[data-parlay-leg-intel]');
            legSlots.forEach((slot, i) => {
                const leg = parlay.legs[i];
                if (leg && !getCachedIntel(leg.gameId)) {
                    slot.innerHTML = renderLiveIntelMarkup(null, leg, { compact: true });
                }
            });

            const results = await Promise.all(parlay.legs.map(leg => fetchMatchupIntel(leg.game)));
            if (!detailsEl.isConnected) return;
            detailsEl.dataset.intelLoaded = '1';

            legSlots.forEach((slot, i) => {
                const leg = parlay.legs[i];
                if (leg) {
                    slot.innerHTML = renderLiveIntelMarkup(results[i], leg, { compact: true });
                }
            });
        });
    });
}

export function renderParlayLab(rootEl, games, state, callbacks) {
    if (!rootEl) return;

    const allSports = Array.from(new Set(games.map(g => g.sport)));
    const activeSports = state.parlaySports.length ? state.parlaySports : allSports;

    const buildResult = generateBalancedParlays(games, {
        stake: state.stake,
        mode: state.mode,
        legCount: state.legCount,
        batchSize: state.batchSize,
        balanceBeta: state.balanceBeta,
        maxSingleHold: state.maxSingleHold,
        excludeTraps: true,
        excludeEarly: state.parlayExcludeEarly,
        crossSportOnly: state.parlayCrossSportOnly,
        includeStabilizers: state.includeStabilizers,
        maxBigDogs: state.maxBigDogs,
        maxExposure: state.maxExposure,
        allowedSports: activeSports
    });

    const sim = simulatePortfolio(buildResult.parlays, state.stake, 4000);

    rootEl.innerHTML = `
        <div class="section-header-row">
            <div>
                <p class="terminal-kicker">MODULE_02 // HARMONIC SWEET-SPOT PARLAY ENGINE</p>
                <h2 class="section-title">Balanced Multi-Sport Parlay Generator (2 to 6 Legs)</h2>
                <p class="section-sub">
                    Pairs the morning&rsquo;s strongest low-vig upsets across distinct sports&mdash;using anti-lottery big-dog caps, optional low-vig stabilizers, and band-calibrated Harmonic Mean scoring. Open any ticket&rsquo;s briefing drawer to load live ESPN team reports &amp; injury lists for every leg.
                </p>
            </div>
        </div>

        <div class="controls-panel">
            <div class="control-block">
                <span class="control-label">PARLAY SIZE (LEGS)</span>
                <div class="pill-group">
                    ${[2, 3, 4, 5, 6].map(k => `
                        <button type="button" class="matrix-pill ${state.legCount === k ? 'is-active' : ''}" data-leg-count="${k}">${k}-LEG</button>
                    `).join('')}
                </div>
            </div>

            <div class="control-block">
                <label class="control-label" for="balanceBetaSlider">
                    PROBABILITY &harr; PAYOUT BALANCE: <strong class="is-good">${describeBalanceBeta(state.balanceBeta)}</strong> (&beta;=${state.balanceBeta.toFixed(2)})
                </label>
                <input type="range" id="balanceBetaSlider" class="matrix-slider" min="0.50" max="1.90" step="0.05" value="${state.balanceBeta}">
                <div class="slider-ends">
                    <span>&larr; Bigger Payout</span>
                    <span>Harmonic Center (1.00)</span>
                    <span>Higher Hit Prob &rarr;</span>
                </div>
            </div>

            <div class="control-row-compact">
                <div class="control-block">
                    <label class="control-label" for="batchSizeSelect">TICKETS IN BATCH</label>
                    <select id="batchSizeSelect" class="matrix-select">
                        ${[6, 10, 15, 20].map(n => `<option value="${n}" ${state.batchSize === n ? 'selected' : ''}>${n} Tickets (${formatMoney(n * state.stake)})</option>`).join('')}
                    </select>
                </div>

                <div class="control-block">
                    <label class="control-label" for="maxBigDogsSelect">ANTI-LOTTERY CAP (+350+ LEGS)</label>
                    <select id="maxBigDogsSelect" class="matrix-select">
                        <option value="1" ${state.maxBigDogs === 1 ? 'selected' : ''}>Max 1 Big Dog (+350+) [Balanced]</option>
                        <option value="2" ${state.maxBigDogs === 2 ? 'selected' : ''}>Max 2 Big Dogs (+350+)</option>
                        <option value="6" ${state.maxBigDogs >= 6 ? 'selected' : ''}>No Cap (Moonshot Mode)</option>
                    </select>
                </div>

                <div class="control-block">
                    <label class="control-label" for="maxExposureSelect">MAX TEAM EXPOSURE</label>
                    <select id="maxExposureSelect" class="matrix-select">
                        ${[2, 3, 4, 6, 10].map(n => `<option value="${n}" ${state.maxExposure === n ? 'selected' : ''}>Max ${n}x per team</option>`).join('')}
                    </select>
                </div>

                <div class="control-block">
                    <label class="control-label" for="maxHoldSelect">MAX SINGLE-LEG HOLD</label>
                    <select id="maxHoldSelect" class="matrix-select">
                        <option value="0.048" ${state.maxSingleHold <= 0.049 ? 'selected' : ''}>Ultra-Tight (&le;4.8%)</option>
                        <option value="0.065" ${state.maxSingleHold > 0.049 && state.maxSingleHold <= 0.066 ? 'selected' : ''}>Standard (&le;6.5%)</option>
                        <option value="0.09" ${state.maxSingleHold > 0.066 ? 'selected' : ''}>Permissive (&le;9.0%)</option>
                    </select>
                </div>
            </div>

            <div class="control-row-compact">
                <div class="toggle-group">
                    <span class="control-label-inline">SPORTS POOL:</span>
                    ${allSports.map(sp => `
                        <label class="matrix-check">
                            <input type="checkbox" data-parlay-sport="${escapeHtml(sp)}" ${activeSports.includes(sp) ? 'checked' : ''}>
                            <span>${escapeHtml(sp)}</span>
                        </label>
                    `).join('')}
                </div>

                <div class="toggle-group">
                    <label class="matrix-check">
                        <input type="checkbox" id="parlayCrossSportOnly" ${state.parlayCrossSportOnly ? 'checked' : ''}>
                        <span>1 Pick per Sport (Distinct Sports)</span>
                    </label>
                    <label class="matrix-check">
                        <input type="checkbox" id="parlayIncludeStabilizers" ${state.includeStabilizers ? 'checked' : ''}>
                        <span>Mix Low-Vig Stabilizers (for 3–6L)</span>
                    </label>
                    <label class="matrix-check">
                        <input type="checkbox" id="parlayExcludeEarly" ${state.parlayExcludeEarly ? 'checked' : ''}>
                        <span>Exclude Pre-4PM Games</span>
                    </label>
                </div>
            </div>
        </div>

        ${buildResult.note ? `<div class="terminal-notice">&gt; ${escapeHtml(buildResult.note)}</div>` : ''}

        ${buildResult.parlays.length === 0 ? `
            <div class="empty-state">
                <p>&gt; UNABLE TO ASSEMBLE ${state.legCount}-LEG PARLAYS WITH CURRENT FILTERS. Enable more sports or lower leg count.</p>
            </div>
        ` : `
            <section class="sim-dashboard" aria-label="Correlated portfolio simulation">
                <div class="sim-head">
                    <span>&gt; CORRELATED MONTE CARLO PORTFOLIO SIM (4,000 TRIALS &bull; ${buildResult.totalEvaluated.toLocaleString('en-US')} COMBINATIONS SCANNED)</span>
                    <button type="button" class="matrix-btn is-sm" id="copyAllParlaysBtn">[COPY ALL ${buildResult.parlays.length} TICKETS]</button>
                </div>
                <div class="sim-kpi-grid">
                    <div class="sim-kpi">
                        <span class="sim-lbl">BATCH STAKE</span>
                        <strong>${formatMoney(sim.totalStake)}</strong>
                        <small>${sim.ticketCount} &times; ${formatMoney(state.stake)}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">EXPECTED CASH (EV)</span>
                        <strong class="is-good">${formatMoney(sim.expectedCash)}</strong>
                        <small>Conv: ${formatPct(sim.avgConversion)}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">CHANCE TO CASH (&gt;$0)</span>
                        <strong class="is-cyan">${formatPct(sim.hitAnyProb, 1)}</strong>
                        <small>Beat Stake: ${formatPct(sim.beatStakeProb, 1)}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">AVG WIN WHEN HITTING</span>
                        <strong>${formatMoney(sim.avgWinWhenHit)}</strong>
                        <small>90th Pct: ${formatMoney(sim.p90)}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">MAX COMBINED PAYOUT</span>
                        <strong class="is-good">${formatMoney(sim.maxPayout)}</strong>
                        <small>If all ${sim.ticketCount} sweep</small>
                    </div>
                </div>
            </section>

            <div class="parlay-card-list">
                ${buildResult.parlays.map((parlay, idx) => renderParlayCard(parlay, idx + 1, state)).join('')}
            </div>
        `}
    `;

    rootEl.querySelectorAll('[data-leg-count]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onChangeParlayConfig({ legCount: Number(btn.dataset.legCount) });
        });
    });

    rootEl.querySelector('#balanceBetaSlider')?.addEventListener('input', (e) => {
        callbacks.onChangeParlayConfig({ balanceBeta: Number(e.target.value) });
    });

    rootEl.querySelector('#batchSizeSelect')?.addEventListener('change', (e) => {
        callbacks.onChangeParlayConfig({ batchSize: Number(e.target.value) });
    });

    rootEl.querySelector('#maxBigDogsSelect')?.addEventListener('change', (e) => {
        callbacks.onChangeParlayConfig({ maxBigDogs: Number(e.target.value) });
    });

    rootEl.querySelector('#maxExposureSelect')?.addEventListener('change', (e) => {
        callbacks.onChangeParlayConfig({ maxExposure: Number(e.target.value) });
    });

    rootEl.querySelector('#maxHoldSelect')?.addEventListener('change', (e) => {
        callbacks.onChangeParlayConfig({ maxSingleHold: Number(e.target.value) });
    });

    rootEl.querySelector('#parlayCrossSportOnly')?.addEventListener('change', (e) => {
        callbacks.onChangeParlayConfig({ parlayCrossSportOnly: e.target.checked });
    });

    rootEl.querySelector('#parlayIncludeStabilizers')?.addEventListener('change', (e) => {
        callbacks.onChangeParlayConfig({ includeStabilizers: e.target.checked });
    });

    rootEl.querySelector('#parlayExcludeEarly')?.addEventListener('change', (e) => {
        callbacks.onChangeParlayConfig({ parlayExcludeEarly: e.target.checked });
    });

    rootEl.querySelectorAll('[data-parlay-sport]').forEach(cb => {
        cb.addEventListener('change', () => {
            const checked = Array.from(rootEl.querySelectorAll('[data-parlay-sport]:checked')).map(el => el.dataset.parlaySport);
            callbacks.onChangeParlayConfig({ parlaySports: checked.length ? checked : allSports });
        });
    });

    rootEl.querySelector('#copyAllParlaysBtn')?.addEventListener('click', async (e) => {
        const text = buildResult.parlays.map((p, i) => `=== TICKET #${i + 1} ===\n${formatParlayTicketText(p, state.stake, state.mode)}`).join('\n\n');
        const ok = await copyText(text);
        if (ok) {
            e.target.textContent = '[COPIED ALL TICKETS]';
            window.setTimeout(() => { e.target.textContent = `[COPY ALL ${buildResult.parlays.length} TICKETS]`; }, 1800);
        }
    });

    rootEl.querySelectorAll('[data-copy-parlay-idx]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const p = buildResult.parlays[Number(btn.dataset.copyParlayIdx)];
            if (!p) return;
            const ok = await copyText(formatParlayTicketText(p, state.stake, state.mode));
            if (ok) {
                btn.textContent = '[COPIED]';
                window.setTimeout(() => { btn.textContent = '[COPY TICKET]'; }, 1600);
            }
        });
    });

    wireParlayIntelDrawers(rootEl, buildResult.parlays);
}

export function renderParlayCard(parlay, rank, state, extraTag = '') {
    const brief = buildParlayScoutingBrief(parlay);
    const vigTone = parlay.vigBadge.code === 'GREAT' ? 'is-good' : (parlay.vigBadge.code === 'OK' ? 'is-warn' : 'is-danger');
    const oneInX = parlay.trueProb > 0 ? Math.round(1 / parlay.trueProb).toLocaleString('en-US') : '∞';
    const allCached = parlay.legs.every(l => Boolean(getCachedIntel(l.gameId)));

    return `
        <article class="parlay-card ${parlay.hasEarlyLock ? 'is-early-lock' : ''}">
            <div class="parlay-card-header">
                <div class="card-rank-wrap">
                    <span class="rank-badge">TICKET #${rank}</span>
                    <span class="sport-badge">${parlay.legCount}-LEG</span>
                    <span class="meta-chip">${escapeHtml(parlay.sports.join(' + '))}</span>
                    ${parlay.hasEarlyLock ? '<span class="meta-chip is-purple">INCLUDES PRE-4PM LEG</span>' : ''}
                    ${extraTag ? `<span class="meta-chip is-cyan">${escapeHtml(extraTag)}</span>` : ''}
                </div>
                <div class="parlay-score-pill">
                    SWEET SPOT: <strong>${parlay.sweetSpotScore.toFixed(3)}</strong>
                </div>
            </div>

            <div class="parlay-metrics-bar">
                <div class="metric-cell">
                    <span class="metric-lbl">PARLAY ODDS</span>
                    <strong class="metric-val is-good">${formatAmerican(parlay.americanOdds)}</strong>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">PAYOUT (${formatMoney(state.stake)})</span>
                    <strong class="metric-val is-cyan">${formatMoney(parlay.payout)}</strong>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">TRUE HIT PROB</span>
                    <strong class="metric-val">${formatPct(parlay.trueProb)}</strong>
                    <span class="metric-sub">~1 in ${oneInX}</span>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">${state.mode === 'bonus' ? 'CONV. RATE' : 'CASH EV'}</span>
                    <strong class="metric-val ${parlay.conversionRate >= 0.76 ? 'is-good' : 'is-warn'}">${formatPct(parlay.conversionRate)}</strong>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">COMPOUNDED HOLD</span>
                    <strong class="metric-val ${vigTone}">${formatPct(parlay.combinedHold)}</strong>
                </div>
            </div>

            <ul class="parlay-legs-list">
                ${parlay.legs.map((leg, i) => `
                    <li class="parlay-leg-row ${leg.isEarlyLock ? 'is-early-leg' : ''}">
                        <span class="leg-num">L${i + 1}</span>
                        <span class="leg-sport">[${escapeHtml(leg.subLeague)}]</span>
                        <span class="leg-main">
                            <strong>${escapeHtml(leg.teamName)} (${formatAmerican(leg.ml)})</strong>
                            <span class="leg-matchup">${escapeHtml(leg.matchup)} &bull; ${escapeHtml(leg.kickoffLabel)}</span>
                        </span>
                        <span class="leg-nums">
                            True: ${formatPct(leg.trueProb, 1)} &bull; Hold: ${formatPct(leg.hold, 1)}
                        </span>
                    </li>
                `).join('')}
            </ul>

            <details class="scouting-drawer" data-parlay-brief-idx="${rank - 1}" data-intel-loaded="${allCached ? '1' : '0'}">
                <summary>&gt; PARLAY BRIEFING &amp; LIVE PER-LEG TEAM REPORTS (L5, INJURIES, WIRE)</summary>
                <div class="scouting-body">
                    <p><strong>Independence:</strong> ${escapeHtml(brief.independenceNote)}</p>
                    <p><strong>Timing &amp; Sweat Window:</strong> ${escapeHtml(brief.pacingNote)}</p>
                    <p><strong>Math Audit:</strong> ${escapeHtml(brief.mathSummary)}</p>
                    <div class="leg-scouting-sublist">
                        ${parlay.legs.map((leg, i) => {
                            const sc = buildPickScouting(leg);
                            const cached = getCachedIntel(leg.gameId);
                            return `
                                <div class="leg-scout-item">
                                    <div class="leg-scout-title">&gt; LEG ${i + 1}: ${escapeHtml(leg.teamName)} (${formatAmerican(leg.ml)}) &mdash; ${escapeHtml(sc.teamProfile)}</div>
                                    <div data-parlay-leg-intel="${i}">
                                        ${cached
                                            ? renderLiveIntelMarkup(cached, leg, { compact: true })
                                            : '<p class="intel-muted">&gt; Opening loads live ESPN last-5 form, injury report &amp; wire...</p>'}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </details>

            <div class="card-footer-actions">
                <span class="ev-footnote">Expected Cash on ${formatMoney(state.stake)}: <strong>${formatMoney(parlay.expectedCash, 4)}</strong> &bull; Vig Grade: <strong class="${vigTone}">${escapeHtml(parlay.vigBadge.label)}</strong></span>
                <button type="button" class="matrix-btn is-sm" data-copy-parlay-idx="${rank - 1}">[COPY TICKET]</button>
            </div>
        </article>
    `;
}
