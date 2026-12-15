/**
 * TIER 4 ("I KNOW EVERYTHING") — HIGH-DENSITY QUANT TERMINAL
 * Zero-fluff sortable terminal table scanning every active matchup on one screen:
 * - Live Devig Model Switcher (Power vs. Proportional vs. Additive)
 * - Custom 0-100 Score Weight Sliders (Balance % / Hold % / Sharp Edge %)
 * - Fractional Kelly Criterion Staking Column (configurable Bankroll & Fraction)
 * - Inline Lazy ESPN Intel Row Expansion ([INTEL] button)
 * - Portfolio Team Exposure Matrix (Generated Parlay Batch + Logged Ticket Vault)
 * - Full Quant CSV & JSON Exports
 */

import {
    formatAmerican,
    formatMoney,
    formatPct
} from '../utils/mathEngine.js';
import { extractRankedUpsets, generateBalancedParlays } from '../utils/parlayBuilder.js';
import { renderLiveIntelMarkup } from '../utils/scoutingEngine.js';
import { fetchMatchupIntel, getCachedIntel } from '../services/intelService.js';
import { DEFAULT_SCORE_WEIGHTS } from '../utils/tierConfig.js';
import {
    escapeHtml,
    buildQuantSlateCsv,
    buildQuantSlateJson,
    triggerFileDownload
} from '../utils/domHelpers.js';

function getSortValue(p, col) {
    switch (col) {
        case 'league': return p.subLeague || p.sport;
        case 'team': return p.teamName;
        case 'ml': return p.ml;
        case 'hold': return p.hold;
        case 'prob': return p.trueProb;
        case 'edge': return p.sharpEdge;
        case 'conv': return p.bonusConversion;
        case 'kelly': return p.kellyFraction;
        case 'score':
        default:
            return p.upsetScore;
    }
}

export function renderQuantScanner(rootEl, games, state, callbacks) {
    if (!rootEl) return;

    const evalOpts = {
        stake: state.stake,
        mode: state.mode,
        devigMethod: state.devigMethod || 'power',
        kellyScale: state.kellyScale ?? 0.25,
        scoreWeights: state.scoreWeights || DEFAULT_SCORE_WEIGHTS,
        sortBy: 'balanced'
    };

    const allUpsets = extractRankedUpsets(games, evalOpts);
    const sports = ['ALL', ...Array.from(new Set(games.map(g => g.sport)))];

    let rows = allUpsets.filter(p => {
        if (state.boardSport !== 'ALL' && p.sport !== state.boardSport) return false;
        if (state.boardHideTraps && p.isTrapLongshot) return false;
        if (state.boardHideEarly && p.isEarlyLock) return false;
        return true;
    });

    const sortCol = state.quantSortCol || 'score';
    const sortDir = state.quantSortDir || 'desc';
    rows = [...rows].sort((a, b) => {
        const va = getSortValue(a, sortCol);
        const vb = getSortValue(b, sortCol);
        if (typeof va === 'string') {
            return sortDir === 'asc' ? va.localeCompare(vb) : vb.localeCompare(va);
        }
        return sortDir === 'asc' ? (va - vb) : (vb - va);
    });

    const bankroll = Number(state.kellyBankroll) || 1000;
    const kellyScale = Number(state.kellyScale ?? 0.25);
    const weights = state.scoreWeights || DEFAULT_SCORE_WEIGHTS;
    const wSum = Math.max(1, Number(weights.balance) + Number(weights.hold) + Number(weights.sharp));
    const expandedId = state.quantExpandedPickId || '';

    // Build Team Exposure Matrix across current Parlay Batch + Open Vault Tickets
    const activeBatch = generateBalancedParlays(games, {
        ...evalOpts,
        legCount: state.legCount,
        batchSize: state.batchSize,
        balanceBeta: state.balanceBeta,
        maxSingleHold: state.maxSingleHold,
        excludeTraps: true,
        excludeEarly: state.parlayExcludeEarly,
        staggeredSweat: state.staggeredSweat,
        crossSportOnly: state.parlayCrossSportOnly,
        includeStabilizers: state.includeStabilizers,
        maxBigDogs: state.maxBigDogs,
        maxExposure: state.maxExposure
    }).parlays;

    const exposureMap = new Map();
    const bumpExp = (team, sport, ml, source, stakeVal) => {
        const key = `${sport}::${team}`;
        if (!exposureMap.has(key)) {
            exposureMap.set(key, { team, sport, ml, batchCount: 0, vaultCount: 0, vaultStake: 0 });
        }
        const entry = exposureMap.get(key);
        if (source === 'batch') entry.batchCount += 1;
        else {
            entry.vaultCount += 1;
            entry.vaultStake += Number(stakeVal) || 0;
        }
    };

    for (const p of activeBatch) {
        for (const l of p.legs) bumpExp(l.teamName, l.subLeague || l.sport, l.ml, 'batch', state.stake);
    }
    const openVault = (state.vaultTickets || []).filter(t => t.status === 'open');
    for (const t of openVault) {
        for (const l of (t.legs || [])) bumpExp(l.teamName, l.subLeague || l.sport, l.lockedMl, 'vault', t.stake);
    }

    const exposureRows = Array.from(exposureMap.values())
        .sort((a, b) => (b.vaultCount + b.batchCount) - (a.vaultCount + a.batchCount))
        .slice(0, 14);

    const posEvCount = rows.filter(p => p.sharpEdge > 0).length;
    const avgHold = rows.length ? rows.reduce((s, p) => s + p.hold, 0) / rows.length : 0;

    const thSort = (col, label) => {
        const active = sortCol === col;
        const arrow = active ? (sortDir === 'asc' ? ' ▲' : ' ▼') : '';
        return `<th class="q-sortable ${active ? 'is-sorted' : ''}" data-q-sort="${col}">${label}${arrow}</th>`;
    };

    const pickById = new Map(rows.map(p => [p.pickId, p]));

    rootEl.innerHTML = `
        <div class="quant-header-bar">
            <div>
                <p class="terminal-kicker">QUANT_TERMINAL // LEVEL 04: FULL MODEL &amp; DEVIG CONTROL</p>
                <h2 class="section-title">High-Density Odds &amp; Devig Scanner (${rows.length} Markets)</h2>
            </div>
            <div class="pill-group">
                <span class="meta-chip is-good">+EV CASH LEGS: ${posEvCount}</span>
                <span class="meta-chip is-cyan">AVG HOLD: ${formatPct(avgHold)}</span>
                <button type="button" class="matrix-btn is-xs" id="exportQuantCsvBtn">[EXPORT QUANT CSV]</button>
                <button type="button" class="matrix-btn is-xs is-ghost" id="exportQuantJsonBtn">[EXPORT JSON]</button>
            </div>
        </div>

        <section class="quant-controls-grid" aria-label="Quant model parameters">
            <div class="quant-ctrl-box">
                <span class="control-label">DEVIG MODEL (LIVE RECALC)</span>
                <div class="pill-group">
                    <button type="button" class="matrix-pill ${evalOpts.devigMethod === 'power' ? 'is-active' : ''}" data-devig-method="power" title="Solves sum(p^k)=1 to account for favorite-longshot bias">POWER (FLB)</button>
                    <button type="button" class="matrix-pill ${evalOpts.devigMethod === 'additive' ? 'is-active' : ''}" data-devig-method="additive" title="Subtracts equal overround share from each outcome">ADDITIVE</button>
                    <button type="button" class="matrix-pill ${evalOpts.devigMethod === 'proportional' ? 'is-active' : ''}" data-devig-method="proportional" title="Standard multiplicative normalization p / overround">PROPORTIONAL</button>
                </div>
            </div>

            <div class="quant-ctrl-box">
                <span class="control-label">KELLY BANKROLL &amp; MULTIPLIER</span>
                <div class="sync-row" style="gap:0.45rem;">
                    <input type="number" id="kellyBankrollInput" class="matrix-input-num" min="10" max="1000000" step="50" value="${bankroll}" title="Cash bankroll for Kelly sizing">
                    <select id="kellyScaleSelect" class="matrix-select" style="min-width:125px;">
                        <option value="0.25" ${kellyScale === 0.25 ? 'selected' : ''}>0.25x (Quarter)</option>
                        <option value="0.5" ${kellyScale === 0.5 ? 'selected' : ''}>0.50x (Half)</option>
                        <option value="1" ${kellyScale === 1 ? 'selected' : ''}>1.00x (Full Kelly)</option>
                    </select>
                </div>
            </div>

            <div class="quant-ctrl-box is-weights">
                <div class="sync-row" style="justify-content:space-between; width:100%;">
                    <span class="control-label">CUSTOM 0–100 SCORE WEIGHTS (AUTO-NORMALIZED)</span>
                    <button type="button" class="matrix-btn is-xs is-ghost" id="resetWeightsBtn">[RESET 58/30/12]</button>
                </div>
                <div class="weight-sliders-row">
                    <label>
                        <span>Bal ${Math.round((weights.balance / wSum) * 100)}%</span>
                        <input type="range" id="wBalanceSlider" min="0" max="100" step="2" value="${weights.balance}">
                    </label>
                    <label>
                        <span>Hold ${Math.round((weights.hold / wSum) * 100)}%</span>
                        <input type="range" id="wHoldSlider" min="0" max="100" step="2" value="${weights.hold}">
                    </label>
                    <label>
                        <span>Sharp ${Math.round((weights.sharp / wSum) * 100)}%</span>
                        <input type="range" id="wSharpSlider" min="0" max="100" step="2" value="${weights.sharp}">
                    </label>
                </div>
            </div>
        </section>

        <div class="filter-toolbar" style="padding:0.6rem 0.85rem; margin-bottom:0.8rem;">
            <div class="pill-group">
                ${sports.map(sp => `
                    <button type="button" class="matrix-pill ${state.boardSport === sp ? 'is-active' : ''}" data-board-sport="${escapeHtml(sp)}">${escapeHtml(sp)}</button>
                `).join('')}
            </div>
            <div class="toggle-group">
                <label class="matrix-check">
                    <input type="checkbox" id="qHideTraps" ${state.boardHideTraps ? 'checked' : ''}>
                    <span>Filter Traps</span>
                </label>
                <label class="matrix-check">
                    <input type="checkbox" id="qHideEarly" ${state.boardHideEarly ? 'checked' : ''}>
                    <span>Hide Pre-4PM</span>
                </label>
            </div>
        </div>

        <div class="quant-table-wrap">
            <table class="quant-table" aria-label="High-density quant upset scanner">
                <thead>
                    <tr>
                        <th>#</th>
                        ${thSort('league', 'LG')}
                        ${thSort('team', 'PICK / MATCHUP')}
                        ${thSort('ml', 'FD ML')}
                        <th>SHARP</th>
                        ${thSort('hold', 'HOLD')}
                        ${thSort('prob', `TRUE % (${evalOpts.devigMethod.slice(0, 3).toUpperCase()})`)}
                        <th>FAIR</th>
                        ${thSort('edge', 'EDGE')}
                        ${thSort('conv', 'CONV')}
                        ${thSort('kelly', 'KELLY')}
                        <th>MOVE</th>
                        ${thSort('score', 'SCR')}
                        <th>OPS</th>
                    </tr>
                </thead>
                <tbody>
                    ${rows.map((p, idx) => {
                        const isOpen = expandedId === p.pickId;
                        const cachedIntel = getCachedIntel(p.gameId);
                        const kellyUsd = p.kellyFraction * bankroll;
                        const edgeTone = p.sharpEdge > 0.005 ? 'is-good' : (p.sharpEdge < -0.04 ? 'is-danger' : '');
                        const holdTone = p.vigGrade === 'GREAT' ? 'is-good' : (p.vigGrade === 'OK' ? 'is-warn' : 'is-danger');
                        const rowCls = [
                            p.isEarlyLock ? 'q-row-early' : '',
                            p.isTrapLongshot ? 'q-row-trap' : '',
                            isOpen ? 'q-row-expanded' : ''
                        ].filter(Boolean).join(' ');

                        return `
                            <tr class="${rowCls}">
                                <td class="q-num">${idx + 1}</td>
                                <td><span class="q-lg">${escapeHtml(p.subLeague)}</span></td>
                                <td class="q-pick-cell">
                                    <strong>${escapeHtml(p.teamName)}</strong>${p.isEarlyLock ? ' <span class="is-purple" title="Starts before 4:00 PM EST">[&lt;4P]</span>' : ''}${p.isTrapLongshot ? ' <span class="is-danger">[TRAP]</span>' : ''}
                                    <div class="q-sub">${escapeHtml(p.matchup)} &bull; ${escapeHtml(p.kickoffLabel)}</div>
                                </td>
                                <td class="q-num is-good"><strong>${formatAmerican(p.ml)}</strong></td>
                                <td class="q-num">${p.sharpMl !== null ? formatAmerican(p.sharpMl) : '—'}</td>
                                <td class="q-num ${holdTone}">${formatPct(p.hold, 2)}</td>
                                <td class="q-num" title="Power: ${formatPct(p.fdPowerProb, 2)} | Prop: ${formatPct(p.propProb, 2)} | Add: ${formatPct(p.fdAdditiveProb, 2)} | k=${p.powerExponent.toFixed(3)}">
                                    <strong>${formatPct(p.trueProb, 2)}</strong>
                                </td>
                                <td class="q-num">${formatAmerican(p.fairAmerican)}</td>
                                <td class="q-num ${edgeTone}">${p.sharpEdge >= 0 ? '+' : ''}${(p.sharpEdge * 100).toFixed(2)}%</td>
                                <td class="q-num ${p.bonusConversion >= 0.72 ? 'is-good' : ''}">${formatPct(p.bonusConversion, 1)}</td>
                                <td class="q-num ${p.kellyFraction > 0 ? 'is-cyan' : 'q-dim'}">
                                    ${p.kellyFraction > 0 ? `${(p.kellyFraction * 100).toFixed(2)}% (${formatMoney(kellyUsd, 0)})` : '0%'}
                                </td>
                                <td class="q-move">
                                    ${p.lineMovement?.moved ? `<span class="${p.lineMovement.direction === 'steam' ? 'is-cyan' : 'is-warn'}">${escapeHtml(p.lineMovement.label)}</span>` : '<span class="q-dim">—</span>'}
                                </td>
                                <td class="q-num"><strong>${p.upsetScore.toFixed(1)}</strong></td>
                                <td class="q-ops">
                                    <button type="button" class="matrix-btn is-xs" data-q-intel="${escapeHtml(p.pickId)}">${isOpen ? '[HIDE]' : '[INTEL]'}</button>
                                    <button type="button" class="matrix-btn is-xs" data-inspect-game="${escapeHtml(p.gameId)}" data-inspect-side="${escapeHtml(p.sideKey)}">[PAIR]</button>
                                    ${p.fdLink ? `<a href="${escapeHtml(p.fdLink)}" target="_blank" rel="noopener noreferrer" class="leg-fd-link">FD&#8599;</a>` : ''}
                                </td>
                            </tr>
                            ${isOpen ? `
                                <tr class="q-detail-row">
                                    <td colspan="14">
                                        <div class="q-devig-strip">
                                            <span><strong>DEVIG COMPARE (FanDuel Raw):</strong></span>
                                            <span>Power (k=${p.powerExponent.toFixed(3)}): <strong class="is-good">${formatPct(p.fdPowerProb, 2)}</strong></span>
                                            <span>Additive: <strong class="is-cyan">${formatPct(p.fdAdditiveProb, 2)}</strong></span>
                                            <span>Proportional: <strong class="is-warn">${formatPct(p.propProb, 2)}</strong></span>
                                            <span>Opp ML: ${formatAmerican(p.oppMl)}</span>
                                        </div>
                                        <div data-q-intel-slot="${escapeHtml(p.pickId)}">
                                            ${renderLiveIntelMarkup(cachedIntel, p, { compact: false })}
                                        </div>
                                    </td>
                                </tr>
                            ` : ''}
                        `;
                    }).join('')}
                </tbody>
            </table>
        </div>

        <!-- TEAM EXPOSURE MATRIX -->
        <section class="exposure-matrix-panel" aria-label="Portfolio team exposure matrix">
            <div class="sim-head" style="margin-bottom:0.55rem;">
                <span>&gt; TEAM EXPOSURE &amp; CORRELATION MATRIX (ACTIVE ${state.legCount}L BATCH [${activeBatch.length} TIX] + OPEN VAULT [${openVault.length} TIX])</span>
            </div>
            ${exposureRows.length === 0 ? `
                <p class="intel-muted">No active batch or open Vault tickets to measure exposure against yet.</p>
            ` : `
                <div class="exposure-grid">
                    ${exposureRows.map(e => {
                        const batchPct = activeBatch.length ? (e.batchCount / activeBatch.length) * 100 : 0;
                        const vaultPct = openVault.length ? (e.vaultCount / openVault.length) * 100 : 0;
                        const isHeavy = batchPct >= 40 || vaultPct >= 40;
                        return `
                            <div class="exposure-chip ${isHeavy ? 'is-heavy' : ''}">
                                <div class="exp-top">
                                    <strong>${escapeHtml(e.team)}</strong>
                                    <span class="q-lg">${escapeHtml(e.sport)} (${formatAmerican(e.ml)})</span>
                                </div>
                                <div class="exp-nums">
                                    <span>Batch: <strong>${e.batchCount}x</strong> (${batchPct.toFixed(0)}%)</span>
                                    <span>Vault: <strong>${e.vaultCount}x</strong> (${formatMoney(e.vaultStake)})</span>
                                </div>
                            </div>
                        `;
                    }).join('')}
                </div>
            `}
        </section>
    `;

    // Wire Devig Method, Kelly, Weights, Sorting, Filters, Exports, Inline Intel
    rootEl.querySelectorAll('[data-devig-method]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeQuant({ devigMethod: btn.dataset.devigMethod }));
    });
    rootEl.querySelector('#kellyBankrollInput')?.addEventListener('change', (e) => {
        const v = Math.max(10, Math.min(1000000, Number(e.target.value) || 1000));
        callbacks.onChangeQuant({ kellyBankroll: v });
    });
    rootEl.querySelector('#kellyScaleSelect')?.addEventListener('change', (e) => {
        callbacks.onChangeQuant({ kellyScale: Number(e.target.value) });
    });

    const wireWeight = (id, key) => {
        rootEl.querySelector(`#${id}`)?.addEventListener('input', (e) => {
            callbacks.onChangeQuant({
                scoreWeights: { ...weights, [key]: Number(e.target.value) }
            });
        });
    };
    wireWeight('wBalanceSlider', 'balance');
    wireWeight('wHoldSlider', 'hold');
    wireWeight('wSharpSlider', 'sharp');

    rootEl.querySelector('#resetWeightsBtn')?.addEventListener('click', () => {
        callbacks.onChangeQuant({ scoreWeights: { ...DEFAULT_SCORE_WEIGHTS } });
    });

    rootEl.querySelectorAll('[data-board-sport]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeBoardFilter({ boardSport: btn.dataset.boardSport }));
    });
    rootEl.querySelector('#qHideTraps')?.addEventListener('change', (e) => {
        callbacks.onChangeBoardFilter({ boardHideTraps: e.target.checked });
    });
    rootEl.querySelector('#qHideEarly')?.addEventListener('change', (e) => {
        callbacks.onChangeBoardFilter({ boardHideEarly: e.target.checked });
    });

    rootEl.querySelectorAll('[data-q-sort]').forEach(th => {
        th.addEventListener('click', () => {
            const col = th.dataset.qSort;
            const nextDir = (sortCol === col && sortDir === 'desc') ? 'asc' : 'desc';
            callbacks.onChangeQuant({ quantSortCol: col, quantSortDir: nextDir });
        });
    });

    rootEl.querySelectorAll('[data-inspect-game]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onSendToSandbox(btn.dataset.inspectGame, btn.dataset.inspectSide));
    });

    rootEl.querySelectorAll('[data-q-intel]').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.dataset.qIntel;
            callbacks.onChangeQuant({ quantExpandedPickId: expandedId === id ? '' : id });
        });
    });

    rootEl.querySelector('#exportQuantCsvBtn')?.addEventListener('click', () => {
        const day = new Date().toISOString().slice(0, 10);
        triggerFileDownload(`upset-quant-slate-${day}.csv`, buildQuantSlateCsv(rows, bankroll), 'text/csv;charset=utf-8;');
    });
    rootEl.querySelector('#exportQuantJsonBtn')?.addEventListener('click', () => {
        const day = new Date().toISOString().slice(0, 10);
        triggerFileDownload(`upset-quant-slate-${day}.json`, buildQuantSlateJson(rows, bankroll), 'application/json;charset=utf-8;');
    });

    // Lazy-fetch ESPN intel if a row is currently expanded and not yet cached
    if (expandedId) {
        const expPick = pickById.get(expandedId);
        const slot = rootEl.querySelector(`[data-q-intel-slot="${CSS.escape(expandedId)}"]`);
        if (expPick && slot && !getCachedIntel(expPick.gameId)) {
            fetchMatchupIntel(expPick.game).then(intel => {
                if (!slot.isConnected) return;
                slot.innerHTML = renderLiveIntelMarkup(intel, expPick, { compact: false });
            });
        }
    }
}
