import {
    formatAmerican,
    formatMoney,
    formatPct,
    simulatePortfolio
} from '../utils/mathEngine.js';
import {
    generateBalancedParlays,
    buildBudgetPortfolio,
    buildRoundRobinPortfolio
} from '../utils/parlayBuilder.js';
import { buildPickScouting, buildParlayScoutingBrief, renderLiveIntelMarkup } from '../utils/scoutingEngine.js';
import { fetchMatchupIntel, getCachedIntel } from '../services/intelService.js';
import { CASUAL_PRESETS } from '../utils/tierConfig.js';
import {
    escapeHtml,
    copyText,
    formatParlayTicketText,
    buildMultiSportSheetCsv,
    triggerCsvDownload
} from '../utils/domHelpers.js';

export function describeBalanceBeta(beta) {
    if (beta <= 0.68) return 'PAYOUT-TILTED (Longer Odds)';
    if (beta <= 0.88) return 'SLIGHT PAYOUT LEAN';
    if (beta <= 1.15) return 'EXACT HARMONIC SWEET SPOT (50/50)';
    if (beta <= 1.48) return 'SLIGHT PROBABILITY LEAN';
    return 'PROBABILITY-TILTED (Safer Hit Rate)';
}

function getActiveCasualPresetId(beta) {
    if (beta >= 1.30) return 'safer';
    if (beta <= 0.80) return 'swing';
    return 'balanced';
}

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
                if (leg) slot.innerHTML = renderLiveIntelMarkup(results[i], leg, { compact: true });
            });
        });
    });
}

export function renderParlayLab(rootEl, games, state, callbacks) {
    if (!rootEl) return;

    const isCasual = state.experienceLevel === 'casual';
    const isSharp = state.experienceLevel === 'sharp';

    const allSports = Array.from(new Set(games.map(g => g.sport)));
    const validSelectedSports = (state.parlaySports || []).filter(sp => allSports.includes(sp));
    const activeSports = validSelectedSports.length ? validSelectedSports : allSports;
    const modeTab = isCasual ? 'single' : (state.builderMode || 'single');
    const activeLegCount = isCasual ? Math.max(2, Math.min(4, state.legCount)) : state.legCount;

    let parlays = [];
    let totalEvaluated = 0;
    let note = '';
    let budgetMeta = null;
    let rrMeta = null;

    const sharedOpts = {
        stake: state.stake,
        mode: state.mode,
        devigMethod: isSharp ? state.devigMethod : 'power',
        scoreWeights: isSharp ? state.scoreWeights : undefined,
        balanceBeta: state.balanceBeta,
        maxSingleHold: isCasual ? 0.065 : state.maxSingleHold,
        excludeTraps: true,
        excludeEarly: isCasual ? false : state.parlayExcludeEarly,
        staggeredSweat: isCasual ? false : state.staggeredSweat,
        crossSportOnly: isCasual ? true : state.parlayCrossSportOnly,
        includeStabilizers: isCasual ? true : state.includeStabilizers,
        maxBigDogs: isCasual ? 1 : state.maxBigDogs,
        maxExposure: isCasual ? 3 : state.maxExposure,
        allowedSports: activeSports
    };

    if (modeTab === 'budget') {
        budgetMeta = buildBudgetPortfolio(games, {
            ...sharedOpts,
            budget: state.sliceBudget,
            pct2: state.slicePct2,
            pct3: state.slicePct3,
            pct4: state.slicePct4
        });
        parlays = budgetMeta.parlays;
        totalEvaluated = parlays.length;
    } else if (modeTab === 'roundrobin') {
        rrMeta = buildRoundRobinPortfolio(games, {
            ...sharedOpts,
            rrSeedCount: state.rrSeedCount,
            rrBy: state.rrBy
        });
        parlays = rrMeta.parlays;
        totalEvaluated = parlays.length;
        note = rrMeta.note;
    } else {
        const res = generateBalancedParlays(games, {
            ...sharedOpts,
            legCount: activeLegCount,
            batchSize: isCasual ? 6 : state.batchSize
        });
        parlays = res.parlays;
        totalEvaluated = res.totalEvaluated;
        note = res.note;
    }

    const sim = simulatePortfolio(parlays, state.stake, 4000);
    const loggedFingerprints = new Set((state.vaultTickets || []).map(t => t.fingerprint));
    const activeCasualPreset = getActiveCasualPresetId(state.balanceBeta);

    rootEl.innerHTML = `
        <div class="section-header-row">
            <div>
                <p class="terminal-kicker">${isCasual ? 'GUIDED_MODE // BALANCED PARLAY BUILDER' : 'MODULE_02 // HARMONIC SWEET-SPOT PARLAY ENGINE'}</p>
                <h2 class="section-title">${isCasual ? 'Build a Sensible Multi-Sport Parlay (2 to 4 Games)' : 'Parlay Generator, Budget Slicer &amp; Round-Robin Studio'}</h2>
                <p class="section-sub">
                    ${isCasual
                        ? 'Pick how many games you want and choose a risk preset. Guardrails are automatically locked ON (no trap blowouts, 1 pick per sport, max 1 big longshot) so every ticket stays realistic.'
                        : 'Build single-size 2&ndash;6 leg batches, slice an entire Bonus Bet balance across multi-tier portfolios with global exposure caps, or generate clean Round Robins&mdash;then log tickets directly to your Vault or export to Google Sheets CSV.'}
                </p>
            </div>
        </div>

        ${isCasual ? `
            <div class="controls-panel">
                <div class="control-block">
                    <span class="control-label">HOW MANY GAMES ON EACH TICKET?</span>
                    <div class="pill-group">
                        ${[2, 3, 4].map(k => `
                            <button type="button" class="matrix-pill ${activeLegCount === k ? 'is-active' : ''}" data-leg-count="${k}">${k} Games (${k}-Leg)</button>
                        `).join('')}
                    </div>
                </div>

                <div class="control-block">
                    <span class="control-label">CHOOSE YOUR RISK / PAYOUT STYLE</span>
                    <div class="casual-preset-grid">
                        ${CASUAL_PRESETS.map(pr => `
                            <button type="button" class="preset-card-btn ${activeCasualPreset === pr.id ? 'is-active' : ''}" data-casual-beta="${pr.beta}">
                                <strong>${escapeHtml(pr.label)}</strong>
                                <span>${escapeHtml(pr.desc)}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>

                <div class="control-row-compact" style="justify-content:space-between;">
                    <div class="tag-row" style="margin-bottom:0;">
                        <span class="tactical-tag tone-good">[AUTO-GUARDRAIL: TRAPS BLOCKED]</span>
                        <span class="tactical-tag tone-cyan">[AUTO-GUARDRAIL: 1 PICK PER SPORT]</span>
                        <span class="tactical-tag tone-good">[AUTO-GUARDRAIL: MAX 1 LONGSHOT]</span>
                    </div>
                    <button type="button" class="matrix-btn is-xs is-ghost" id="casualUpgradeToAvidBtn">Want full sliders &amp; Budget Slicer? Switch to Avid &rarr;</button>
                </div>
            </div>
        ` : `
            <div class="controls-panel">
                <div class="control-block">
                    <span class="control-label">BUILDER MODE</span>
                    <div class="pill-group">
                        <button type="button" class="matrix-pill ${modeTab === 'single' ? 'is-active' : ''}" data-builder-mode="single">SINGLE SIZE (2–6L)</button>
                        <button type="button" class="matrix-pill ${modeTab === 'budget' ? 'is-active' : ''}" data-builder-mode="budget">BUDGET SLICER (MULTI-TIER)</button>
                        <button type="button" class="matrix-pill ${modeTab === 'roundrobin' ? 'is-active' : ''}" data-builder-mode="roundrobin">ROUND ROBIN (BY 2s / 3s)</button>
                    </div>
                </div>

                ${modeTab === 'single' ? `
                    <div class="control-block">
                        <span class="control-label">PARLAY SIZE (LEGS)</span>
                        <div class="pill-group">
                            ${[2, 3, 4, 5, 6].map(k => `
                                <button type="button" class="matrix-pill ${state.legCount === k ? 'is-active' : ''}" data-leg-count="${k}">${k}-LEG</button>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                ${modeTab === 'budget' ? `
                    <div class="control-row-compact">
                        <div class="control-block">
                            <label class="control-label" for="sliceBudgetInput">BUDGET TO DEPLOY ($)</label>
                            <input type="number" id="sliceBudgetInput" class="matrix-input-num" min="0.18" max="500" step="0.01" value="${state.sliceBudget.toFixed(2)}">
                        </div>
                        <div class="control-block">
                            <label class="control-label" for="slicePct2Input">2-LEG %</label>
                            <input type="number" id="slicePct2Input" class="matrix-input-num" min="0" max="100" step="5" value="${state.slicePct2}">
                        </div>
                        <div class="control-block">
                            <label class="control-label" for="slicePct3Input">3-LEG %</label>
                            <input type="number" id="slicePct3Input" class="matrix-input-num" min="0" max="100" step="5" value="${state.slicePct3}">
                        </div>
                        <div class="control-block">
                            <label class="control-label" for="slicePct4Input">4-LEG %</label>
                            <input type="number" id="slicePct4Input" class="matrix-input-num" min="0" max="100" step="5" value="${state.slicePct4}">
                        </div>
                        ${budgetMeta ? `
                            <div class="meta-chip is-cyan">
                                ${budgetMeta.tierSummary.map(t => `${t.legs}L: ${t.built}`).join(' · ')} &bull; Cap: ${budgetMeta.globalMaxExposure}x/game &bull; Rem: ${formatMoney(Math.max(0, budgetMeta.leftover))}
                            </div>
                        ` : ''}
                    </div>
                ` : ''}

                ${modeTab === 'roundrobin' ? `
                    <div class="control-row-compact">
                        <div class="control-block">
                            <label class="control-label" for="rrSeedSelect">TOP BALANCED UPSET SEEDS</label>
                            <select id="rrSeedSelect" class="matrix-select">
                                ${[4, 5, 6, 7, 8].map(n => `<option value="${n}" ${state.rrSeedCount === n ? 'selected' : ''}>Top ${n} Distinct Upsets</option>`).join('')}
                            </select>
                        </div>
                        <div class="control-block">
                            <span class="control-label">ROUND-ROBIN COMBO SIZE</span>
                            <div class="pill-group">
                                <button type="button" class="matrix-pill ${state.rrBy === 2 ? 'is-active' : ''}" data-rr-by="2">BY 2s (2-Leg)</button>
                                <button type="button" class="matrix-pill ${state.rrBy === 3 ? 'is-active' : ''}" data-rr-by="3">BY 3s (3-Leg)</button>
                            </div>
                        </div>
                    </div>
                    ${rrMeta?.seeds?.length ? `
                        <div class="tag-row" style="margin-bottom:0;">
                            <span class="control-label-inline">SEEDS:</span>
                            ${rrMeta.seeds.map(s => `<span class="tactical-tag tone-cyan">[${escapeHtml(s.subLeague)}] ${escapeHtml(s.teamName)} (${formatAmerican(s.ml)})</span>`).join('')}
                        </div>
                    ` : ''}
                ` : ''}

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
                    ${modeTab === 'single' ? `
                        <div class="control-block">
                            <label class="control-label" for="batchSizeSelect">TICKETS IN BATCH</label>
                            <select id="batchSizeSelect" class="matrix-select">
                                ${[6, 10, 15, 20].map(n => `<option value="${n}" ${state.batchSize === n ? 'selected' : ''}>${n} Tickets (${formatMoney(n * state.stake)})</option>`).join('')}
                            </select>
                        </div>
                        <div class="control-block">
                            <label class="control-label" for="maxExposureSelect">MAX TEAM EXPOSURE</label>
                            <select id="maxExposureSelect" class="matrix-select">
                                ${[2, 3, 4, 6, 10].map(n => `<option value="${n}" ${state.maxExposure === n ? 'selected' : ''}>Max ${n}x per team</option>`).join('')}
                            </select>
                        </div>
                    ` : ''}

                    <div class="control-block">
                        <label class="control-label" for="maxBigDogsSelect">ANTI-LOTTERY CAP (+350+ LEGS)</label>
                        <select id="maxBigDogsSelect" class="matrix-select">
                            <option value="1" ${state.maxBigDogs === 1 ? 'selected' : ''}>Max 1 Big Dog (+350+) [Balanced]</option>
                            <option value="2" ${state.maxBigDogs === 2 ? 'selected' : ''}>Max 2 Big Dogs (+350+)</option>
                            <option value="6" ${state.maxBigDogs >= 6 ? 'selected' : ''}>No Cap (Moonshot Mode)</option>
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
                            <input type="checkbox" id="parlayStaggeredSweat" ${state.staggeredSweat ? 'checked' : ''}>
                            <span class="is-purple">Staggered Sweat (1 Pre-4PM + Evening)</span>
                        </label>
                        <label class="matrix-check">
                            <input type="checkbox" id="parlayCrossSportOnly" ${state.parlayCrossSportOnly ? 'checked' : ''}>
                            <span>1 Pick per Sport</span>
                        </label>
                        <label class="matrix-check">
                            <input type="checkbox" id="parlayIncludeStabilizers" ${state.includeStabilizers ? 'checked' : ''}>
                            <span>Mix Low-Vig Stabilizers</span>
                        </label>
                        <label class="matrix-check">
                            <input type="checkbox" id="parlayExcludeEarly" ${state.parlayExcludeEarly && !state.staggeredSweat ? 'checked' : ''} ${state.staggeredSweat ? 'disabled' : ''}>
                            <span>Exclude Pre-4PM</span>
                        </label>
                    </div>
                </div>
            </div>
        `}

        ${note ? `<div class="terminal-notice">&gt; ${escapeHtml(note)}</div>` : ''}

        ${parlays.length === 0 ? `
            <div class="empty-state">
                <p>&gt; UNABLE TO ASSEMBLE PARLAYS WITH CURRENT FILTERS. Enable more sports or relax constraints above.</p>
            </div>
        ` : `
            <section class="sim-dashboard" aria-label="Correlated portfolio simulation">
                <div class="sim-head">
                    <span>&gt; ${isCasual ? `REALITY CHECK ACROSS THESE ${parlays.length} TICKETS (4,000 SIMULATED NIGHTS)` : `CORRELATED MONTE CARLO SIM (4,000 TRIALS &bull; ${parlays.length} TICKETS${totalEvaluated > parlays.length ? ` FROM ${totalEvaluated.toLocaleString('en-US')} SCANNED` : ''})`}</span>
                    <div class="pill-group">
                        ${!isCasual ? `<button type="button" class="matrix-btn is-sm is-primary" id="logAllParlaysBtn">[+ LOG ALL ${parlays.length} TO VAULT]</button>` : ''}
                        ${!isCasual ? `<button type="button" class="matrix-btn is-sm" id="exportParlaysCsvBtn">[EXPORT SHEETS CSV]</button>` : ''}
                        <button type="button" class="matrix-btn is-sm is-ghost" id="copyAllParlaysBtn">[COPY TEXT]</button>
                    </div>
                </div>
                <div class="sim-kpi-grid">
                    <div class="sim-kpi">
                        <span class="sim-lbl">TOTAL STAKE</span>
                        <strong>${formatMoney(sim.totalStake)}</strong>
                        <small>${sim.ticketCount} &times; ${formatMoney(state.stake)}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">${isCasual ? 'AVG EXPECTED RETURN' : 'EXPECTED CASH (EV)'}</span>
                        <strong class="is-good">${formatMoney(sim.expectedCash)}</strong>
                        <small>${isCasual ? `Efficiency: ${formatPct(sim.avgConversion, 1)}` : `Conv: ${formatPct(sim.avgConversion)}`}</small>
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
                ${parlays.map((parlay, idx) => renderParlayCard(parlay, idx + 1, state, parlay.tierLabel || '', loggedFingerprints.has(parlay.id), isCasual)).join('')}
            </div>
        `}
    `;

    // Wire Casual preset buttons
    rootEl.querySelectorAll('[data-casual-beta]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeParlayConfig({ balanceBeta: Number(btn.dataset.casualBeta) }));
    });
    rootEl.querySelector('#casualUpgradeToAvidBtn')?.addEventListener('click', () => {
        callbacks.onSwitchTier?.('avid');
    });

    // Wire standard mode & filter controls
    rootEl.querySelectorAll('[data-builder-mode]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeParlayConfig({ builderMode: btn.dataset.builderMode }));
    });
    rootEl.querySelectorAll('[data-leg-count]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeParlayConfig({ legCount: Number(btn.dataset.legCount) }));
    });
    rootEl.querySelectorAll('[data-rr-by]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeParlayConfig({ rrBy: Number(btn.dataset.rrBy) }));
    });
    rootEl.querySelector('#rrSeedSelect')?.addEventListener('change', (e) => {
        callbacks.onChangeParlayConfig({ rrSeedCount: Number(e.target.value) });
    });
    rootEl.querySelector('#sliceBudgetInput')?.addEventListener('change', (e) => {
        const v = Math.max(0.18, Math.min(500, Number(e.target.value) || 5.0));
        callbacks.onChangeParlayConfig({ sliceBudget: Number(v.toFixed(2)) });
    });
    ['slicePct2Input', 'slicePct3Input', 'slicePct4Input'].forEach((id, idx) => {
        const key = ['slicePct2', 'slicePct3', 'slicePct4'][idx];
        rootEl.querySelector(`#${id}`)?.addEventListener('change', (e) => {
            callbacks.onChangeParlayConfig({ [key]: Math.max(0, Math.min(100, Number(e.target.value) || 0)) });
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
    rootEl.querySelector('#parlayStaggeredSweat')?.addEventListener('change', (e) => {
        callbacks.onChangeParlayConfig({ staggeredSweat: e.target.checked, parlayExcludeEarly: e.target.checked ? false : state.parlayExcludeEarly });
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

    rootEl.querySelector('#logAllParlaysBtn')?.addEventListener('click', async (e) => {
        const added = await callbacks.onLogParlays(parlays);
        e.target.textContent = added > 0 ? `[LOGGED ${added} TICKETS ✓]` : '[ALREADY IN VAULT]';
        window.setTimeout(() => { e.target.textContent = `[+ LOG ALL ${parlays.length} TO VAULT]`; }, 1800);
    });

    rootEl.querySelector('#exportParlaysCsvBtn')?.addEventListener('click', () => {
        const csv = buildMultiSportSheetCsv(parlays, state.stake);
        const day = new Date().toISOString().slice(0, 10);
        triggerCsvDownload(`upset-parlays-${modeTab}-${day}.csv`, csv);
    });

    rootEl.querySelector('#copyAllParlaysBtn')?.addEventListener('click', async (e) => {
        const text = parlays.map((p, i) => `=== TICKET #${i + 1} ===\n${formatParlayTicketText(p, state.stake, state.mode)}`).join('\n\n');
        const ok = await copyText(text);
        if (ok) {
            e.target.textContent = '[COPIED]';
            window.setTimeout(() => { e.target.textContent = '[COPY TEXT]'; }, 1600);
        }
    });

    rootEl.querySelectorAll('[data-log-parlay-idx]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const p = parlays[Number(btn.dataset.logParlayIdx)];
            if (!p) return;
            await callbacks.onLogParlays([p]);
            btn.textContent = '[IN VAULT ✓]';
            btn.classList.add('is-logged');
        });
    });

    rootEl.querySelectorAll('[data-copy-parlay-idx]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const p = parlays[Number(btn.dataset.copyParlayIdx)];
            if (!p) return;
            const ok = await copyText(formatParlayTicketText(p, state.stake, state.mode));
            if (ok) {
                btn.textContent = '[COPIED]';
                window.setTimeout(() => { btn.textContent = '[COPY]'; }, 1500);
            }
        });
    });

    wireParlayIntelDrawers(rootEl, parlays);
}

export function renderParlayCard(parlay, rank, state, extraTag = '', isLogged = false, isCasual = false) {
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
                    ${parlay.isStaggeredSweat ? '<span class="meta-chip is-purple">STAGGERED SWEAT</span>' : (parlay.hasEarlyLock ? '<span class="meta-chip is-purple">PRE-4PM LEG</span>' : '')}
                    ${extraTag ? `<span class="meta-chip is-cyan">${escapeHtml(extraTag)}</span>` : ''}
                </div>
                <div class="parlay-score-pill">
                    ${isCasual ? 'BALANCE' : 'SWEET SPOT'}: <strong>${(parlay.sweetSpotScore || 0).toFixed(2)}</strong>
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
                    <span class="metric-lbl">${isCasual ? 'REAL WIN CHANCE' : 'TRUE HIT PROB'}</span>
                    <strong class="metric-val">${formatPct(parlay.trueProb)}</strong>
                    <span class="metric-sub">~1 in ${oneInX}</span>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">${isCasual ? 'RETURN VALUE' : (state.mode === 'bonus' ? 'CONV. RATE' : 'CASH EV')}</span>
                    <strong class="metric-val ${parlay.conversionRate >= 0.76 ? 'is-good' : 'is-warn'}">${formatPct(parlay.conversionRate)}</strong>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">${isCasual ? 'TOTAL HOUSE CUT' : 'COMPOUNDED HOLD'}</span>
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
                            <span class="leg-matchup">${escapeHtml(leg.matchup)} &bull; ${escapeHtml(leg.kickoffLabel)}${leg.lineMovement?.moved ? ` &bull; <span class="is-cyan">${escapeHtml(leg.lineMovement.label)}</span>` : ''}</span>
                        </span>
                        <span class="leg-nums">
                            ${isCasual ? 'Win' : 'True'}: ${formatPct(leg.trueProb, 1)} &bull; ${isCasual ? 'Cut' : 'Hold'}: ${formatPct(leg.hold, 1)}
                        </span>
                        ${leg.fdLink ? `<a href="${escapeHtml(leg.fdLink)}" target="_blank" rel="noopener noreferrer" class="leg-fd-link" title="Open on FanDuel">FD &#8599;</a>` : ''}
                    </li>
                `).join('')}
            </ul>

            <details class="scouting-drawer" data-parlay-brief-idx="${rank - 1}" data-intel-loaded="${allCached ? '1' : '0'}">
                <summary>&gt; ${isCasual ? 'TEAM REPORTS &amp; INJURIES FOR EACH GAME (CLICK TO LOAD)' : 'PARLAY BRIEFING &amp; LIVE PER-LEG TEAM REPORTS (L5, REST/B2B, ATS, WEATHER, INJURIES)'}</summary>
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
                                            : '<p class="intel-muted">&gt; Opening loads live ESPN last-5 form, rest/B2B, ATS, injuries &amp; wire...</p>'}
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </div>
            </details>

            <div class="card-footer-actions">
                <span class="ev-footnote">Expected Cash on ${formatMoney(state.stake)}: <strong>${formatMoney(parlay.expectedCash, 4)}</strong> &bull; ${isCasual ? 'Price Grade' : 'Vig Grade'}: <strong class="${vigTone}">${escapeHtml(parlay.vigBadge.label)}</strong></span>
                <div class="pill-group">
                    ${!isCasual ? `
                        <button type="button" class="matrix-btn is-sm ${isLogged ? 'is-logged' : 'is-primary'}" data-log-parlay-idx="${rank - 1}">
                            ${isLogged ? '[IN VAULT ✓]' : '[+ LOG TICKET]'}
                        </button>
                    ` : ''}
                    <button type="button" class="matrix-btn is-sm" data-copy-parlay-idx="${rank - 1}">[COPY]</button>
                </div>
            </div>
        </article>
    `;
}
