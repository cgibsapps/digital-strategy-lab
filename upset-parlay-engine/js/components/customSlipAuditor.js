/**
 * Custom Parlay Auditor, Manual Vault Logger & Paste/CSV Bulk Importer (v2.4)
 * - Mode 1 ("builder"): Pick legs from today's cached FanDuel slate AND/OR type any custom
 *   spread, total, player prop, or off-board leg -> instant full math audit + 1-click Vault log.
 * - Mode 2 ("import"): Quick text paste (load into live auditor) OR bulk CSV upload/paste
 *   (natively compatible with Multi-Sport 118 Google Sheet CSVs & Engine CSV exports).
 */

import {
    formatAmerican,
    formatCompactAmerican,
    formatCompactMoney,
    formatMoney,
    formatOneInOdds,
    formatPct
} from '../utils/mathEngine.js';
import {
    evaluateCustomSlip,
    parseAmericanOddsInput,
    parseBulkCsvForVault,
    parseQuickPasteLegs,
    serializeCustomSlipForVault
} from '../utils/customSlipParser.js';
import { renderLiveIntelMarkup } from '../utils/scoutingEngine.js';
import { fetchMatchupIntel, getCachedIntel } from '../services/intelService.js';
import {
    copyText,
    escapeHtml,
    formatParlayTicketText
} from '../utils/domHelpers.js';

const MANUAL_SPORTS = ['NFL', 'NBA', 'NHL', 'NCAAB', 'Soccer', 'MLB', 'UFC/MMA', 'Tennis', 'Golf', 'Custom'];

export function renderCustomSlipAuditor(rootEl, games, state, callbacks, pickerGames = games) {
    if (!rootEl) return;

    const isCasual = state.experienceLevel === 'casual';
    const isSharp = state.experienceLevel === 'sharp';
    const subMode = state.vaultViewMode === 'import' ? 'import' : 'builder';

    if (subMode === 'import') {
        renderPasteAndCsvImporter(rootEl, games, state, callbacks);
        return;
    }

    const draftLegs = Array.isArray(state.customDraftLegs) ? state.customDraftLegs : [];
    const slipStake = Number(state.customSlipStake) > 0 ? Number(state.customSlipStake) : state.stake;
    const slipMode = state.customSlipMode || state.mode;
    const overrideOddsStr = String(state.customSlipOverrideOdds || '').trim();
    const estHoldPct = Number.isFinite(Number(state.customSlipEstHold)) ? Number(state.customSlipEstHold) : 4.5;

    const slip = evaluateCustomSlip(draftLegs, games, {
        stake: slipStake,
        mode: slipMode,
        overrideOdds: overrideOddsStr,
        defaultHold: estHoldPct / 100,
        devigMethod: isSharp ? state.devigMethod : 'power',
        kellyScale: isSharp ? state.kellyScale : 0.25,
        scoreWeights: isSharp ? state.scoreWeights : undefined,
        getCachedIntel
    });

    // Slate picker filtering (respects Global Date Window while evaluateCustomSlip uses full slate)
    const sourcePickerGames = Array.isArray(pickerGames) ? pickerGames : (games || []);
    const allSports = ['ALL', ...Array.from(new Set(sourcePickerGames.map(g => g.sport)))];
    const pickerSport = allSports.includes(state.customPickerSport) ? state.customPickerSport : 'ALL';
    const pickerSearch = String(state.customPickerSearch || '').trim().toLowerCase();

    const matchingGames = sourcePickerGames.filter(g => {
        if (pickerSport !== 'ALL' && g.sport !== pickerSport) return false;
        if (pickerSearch) {
            const hay = `${g.awayTeam} ${g.homeTeam} ${g.subLeague} ${g.sport}`.toLowerCase();
            if (!hay.includes(pickerSearch)) return false;
        }
        return true;
    }).slice(0, 28);

    // Map currently selected slate gameId -> sideKey for quick highlight
    const selectedSlateMap = new Map();
    for (const d of draftLegs) {
        if (d.type === 'slate' && d.gameId) selectedSlateMap.set(d.gameId, d.sideKey);
    }

    const loggedFingerprints = new Set((state.vaultTickets || []).map(t => t.fingerprint));
    const isAlreadyLogged = !slip.empty && loggedFingerprints.has(slip.id);

    rootEl.innerHTML = `
        <div class="custom-auditor-grid">
            <!-- LEFT COLUMN: ADD LEGS (SLATE PICKER + TYPED SPREAD/PROP FORM) -->
            <div class="custom-builder-col">
                <section class="audit-card" aria-label="Pick legs from today's cached slate">
                    <div class="card-top-bar" style="margin-bottom:0.5rem;">
                        <div>
                            <p class="terminal-kicker">STEP 1A // PICK FROM TODAY&rsquo;S CACHED SLATE (0 CREDITS)</p>
                            <h3 class="pick-team-name" style="font-size:0.98rem;">Click Any Moneyline or 3-Way Draw to Add</h3>
                        </div>
                        <span class="meta-chip is-good">AUTO-GRADES VIA ESPN</span>
                    </div>

                    <div class="control-row-compact" style="margin-bottom:0.65rem; gap:0.55rem;">
                        <div class="pill-group">
                            ${allSports.map(sp => `
                                <button type="button" class="matrix-pill ${pickerSport === sp ? 'is-active' : ''}" data-cp-sport="${escapeHtml(sp)}">${escapeHtml(sp)}</button>
                            `).join('')}
                        </div>
                        <input
                            type="search"
                            id="customPickerSearchInput"
                            class="matrix-input-text"
                            placeholder="Search team (e.g. Wizards, Arsenal)..."
                            value="${escapeHtml(state.customPickerSearch || '')}"
                        >
                    </div>

                    <div class="slate-picker-list">
                        ${matchingGames.length === 0 ? `
                            <p class="intel-muted" style="padding:0.6rem;">No upcoming games match that filter on today&rsquo;s cached slate.</p>
                        ` : matchingGames.map(g => {
                            const selSide = selectedSlateMap.get(g.id) || '';
                            return `
                                <div class="slate-pick-row">
                                    <div class="slate-pick-info">
                                        <span class="q-lg">${escapeHtml(g.subLeague)}</span>
                                        <span class="slate-pick-match">${escapeHtml(g.awayTeam)} @ ${escapeHtml(g.homeTeam)}</span>
                                    </div>
                                    <div class="slate-pick-btns">
                                        <button type="button" class="slate-side-btn ${selSide === 'away' ? 'is-selected' : ''}" data-add-slate-game="${escapeHtml(g.id)}" data-add-slate-side="away">
                                            <span>${escapeHtml(shortTeamLabel(g.awayTeam))}</span>
                                            <strong>${formatAmerican(g.odds.away)}</strong>
                                        </button>
                                        ${g.isThreeWay && g.odds.draw !== null ? `
                                            <button type="button" class="slate-side-btn ${selSide === 'draw' ? 'is-selected' : ''}" data-add-slate-game="${escapeHtml(g.id)}" data-add-slate-side="draw">
                                                <span>Draw</span>
                                                <strong>${formatAmerican(g.odds.draw)}</strong>
                                            </button>
                                        ` : ''}
                                        <button type="button" class="slate-side-btn ${selSide === 'home' ? 'is-selected' : ''}" data-add-slate-game="${escapeHtml(g.id)}" data-add-slate-side="home">
                                            <span>${escapeHtml(shortTeamLabel(g.homeTeam))}</span>
                                            <strong>${formatAmerican(g.odds.home)}</strong>
                                        </button>
                                    </div>
                                </div>
                            `;
                        }).join('')}
                    </div>
                </section>

                <section class="audit-card" style="margin-top:0.9rem;" aria-label="Add typed spread, total, or player prop">
                    <p class="terminal-kicker">STEP 1B // TYPE ANY SPREAD, TOTAL, PLAYER PROP OR OFF-BOARD LEG</p>
                    <h3 class="pick-team-name" style="font-size:0.98rem; margin-bottom:0.65rem;">Manual Custom Leg Entry (Mix Freely With Slate Legs)</h3>

                    <form id="manualLegForm" class="manual-leg-form" autocomplete="off">
                        <div class="manual-form-grid">
                            <div class="control-block">
                                <label class="control-label" for="manSportSelect">SPORT</label>
                                <select id="manSportSelect" class="matrix-select" style="min-width:110px;">
                                    ${MANUAL_SPORTS.map(sp => `<option value="${escapeHtml(sp)}">${escapeHtml(sp)}</option>`).join('')}
                                </select>
                            </div>
                            <div class="control-block is-wide">
                                <label class="control-label" for="manPickInput">PICK / PROP DESCRIPTION *</label>
                                <input type="text" id="manPickInput" class="matrix-input-text" placeholder="e.g. Steelers +6.5 or Brunson 25+ Pts" required>
                            </div>
                        </div>

                        <div class="manual-form-grid" style="margin-top:0.55rem;">
                            <div class="control-block">
                                <label class="control-label" for="manMlInput">YOUR ODDS (ML) *</label>
                                <input type="text" id="manMlInput" class="matrix-input-num" style="width:110px;" placeholder="+140" required>
                            </div>
                            <div class="control-block">
                                <label class="control-label" for="manOppMlInput">OPP ODDS (OPT.)</label>
                                <input type="text" id="manOppMlInput" class="matrix-input-num" style="width:110px;" placeholder="-170">
                            </div>
                            <div class="control-block is-wide">
                                <label class="control-label" for="manMatchupInput">MATCHUP / NOTE (OPT.)</label>
                                <input type="text" id="manMatchupInput" class="matrix-input-text" placeholder="e.g. Steelers @ Jaguars">
                            </div>
                        </div>

                        <div class="sync-row" style="margin-top:0.7rem; justify-content:space-between;">
                            <span class="sync-meta" style="margin:0;">Leave Opp Odds blank for props &mdash; assumes ${estHoldPct.toFixed(1)}% hold.</span>
                            <button type="submit" class="matrix-btn is-sm is-primary">[+ ADD LEG TO SLIP]</button>
                        </div>
                        <p id="manualLegFormErr" class="is-danger" style="margin:0.4rem 0 0; font-size:0.76rem;" hidden></p>
                    </form>
                </section>
            </div>

            <!-- RIGHT COLUMN: LIVE CUSTOM SLIP MATH AUDIT & VAULT LOGGER -->
            <div class="custom-audit-col">
                <section class="sim-dashboard" style="margin-bottom:0;" aria-label="Live Custom Slip Math Audit">
                    <div class="sim-head">
                        <span>&gt; STEP 2 // LIVE CUSTOM SLIP AUDIT (${draftLegs.length} / 25 LEGS)</span>
                        ${draftLegs.length ? '<button type="button" class="matrix-btn is-xs is-danger" id="clearCustomSlipBtn">[CLEAR SLIP]</button>' : ''}
                    </div>

                    <!-- Ticket-Specific Stake, Mode & Optional Boost Override -->
                    <div class="custom-slip-settings">
                        <div class="control-block">
                            <label class="control-label" for="customSlipStakeInput">TICKET STAKE ($)</label>
                            <input type="number" id="customSlipStakeInput" class="matrix-input-num" min="0.01" max="50000" step="0.01" value="${slipStake.toFixed(2)}">
                        </div>

                        <div class="control-block">
                            <span class="control-label">WAGER TYPE</span>
                            <div class="pill-group">
                                <button type="button" class="matrix-pill ${slipMode === 'bonus' ? 'is-active' : ''}" data-cslip-mode="bonus">BONUS</button>
                                <button type="button" class="matrix-pill ${slipMode === 'cash' ? 'is-active' : ''}" data-cslip-mode="cash">CASH</button>
                            </div>
                        </div>

                        <div class="control-block">
                            <label class="control-label" for="customSlipOverrideOdds" title="Optional: if FanDuel applied a Profit Boost or SGP correlation adjustment, type FanDuel's exact final odds">FANDUEL ODDS OVERRIDE (BOOST / SGP)</label>
                            <input type="text" id="customSlipOverrideOdds" class="matrix-input-num" style="width:130px;" placeholder="Auto" value="${escapeHtml(overrideOddsStr)}">
                        </div>
                    </div>

                    ${slip.empty ? `
                        <div class="empty-state" style="margin-top:0.85rem; padding:1.6rem 1rem;">
                            <p style="margin:0 0 0.5rem;">&gt; YOUR CUSTOM SLIP IS EMPTY.</p>
                            <p class="intel-muted" style="margin:0;">Click any team on today&rsquo;s slate on the left, type a spread/player prop, or switch to <strong>PASTE / CSV IMPORT</strong> to audit an external FanDuel ticket and log it to your Vault.</p>
                        </div>
                    ` : `
                        <!-- Audit Verdict Banner -->
                        <div class="audit-verdict-banner tone-${slip.verdict.tone}">
                            <strong class="is-${slip.verdict.tone}">&gt; VERDICT: ${escapeHtml(slip.verdict.headline)}</strong>
                            <p>${escapeHtml(slip.verdict.detail)}</p>
                        </div>

                        <!-- Audit KPIs -->
                        <div class="sim-kpi-grid" style="margin-top:0.75rem;">
                            <div class="sim-kpi">
                                <span class="sim-lbl">${slip.isBoostedOrOverridden ? 'FINAL ODDS (OVERRIDE)' : 'PARLAY ODDS'}</span>
                                <strong class="is-good">${formatCompactAmerican(slip.dec)}</strong>
                                <small>${slip.legCount === 1 ? 'Straight Bet' : `${slip.legCount}-Leg Parlay`}</small>
                            </div>
                            <div class="sim-kpi">
                                <span class="sim-lbl">PAYOUT (${formatMoney(slip.stake)})</span>
                                <strong class="is-cyan">${formatCompactMoney(slip.payout)}</strong>
                                <small>${slip.hitsFanDuelCap ? 'FD $1M Cap' : (slip.mode === 'bonus' ? 'Net cash (Bonus)' : 'Total return')}</small>
                            </div>
                            <div class="sim-kpi">
                                <span class="sim-lbl">${isCasual ? 'REAL WIN CHANCE' : 'POWER-DEVIG HIT %'}</span>
                                <strong class="${slip.trueProb >= 0.10 ? 'is-good' : (slip.trueProb >= 0.02 ? 'is-warn' : 'is-danger')}">
                                    ${formatPct(slip.trueProb, slip.trueProb < 0.001 ? 4 : 2)}
                                </strong>
                                <small>~1 in ${formatOneInOdds(slip.trueProb)}</small>
                            </div>
                            <div class="sim-kpi">
                                <span class="sim-lbl">${isCasual ? 'HOUSE CUT (VIG)' : 'COMPOUNDED HOLD'}</span>
                                <strong class="${slip.vigBadge.code === 'GREAT' ? 'is-good' : (slip.vigBadge.code === 'OK' ? 'is-warn' : 'is-danger')}">
                                    ${formatPct(slip.combinedHold)}
                                </strong>
                                <small>${slip.estimatedHoldCount > 0 ? `${slip.estimatedHoldCount} est.` : escapeHtml(slip.vigBadge.code)}</small>
                            </div>
                            <div class="sim-kpi">
                                <span class="sim-lbl">${slip.mode === 'bonus' ? 'BONUS CONV.' : 'CASH EV RATE'}</span>
                                <strong class="${slip.conversionRate >= 0.72 ? 'is-good' : 'is-warn'}">${formatPct(slip.conversionRate)}</strong>
                                <small>EV: ${formatMoney(slip.expectedCash, 4)}</small>
                            </div>
                        </div>

                        <!-- Per-Leg Breakdown & Toss-Up Warnings -->
                        <div class="custom-slip-legs-wrap">
                            ${slip.legs.map((leg, idx) => {
                                const cachedIntel = !leg.isManual ? getCachedIntel(leg.gameId) : null;
                                const tu = leg.tossUp;
                                return `
                                    <div class="custom-leg-item ${leg.isTrapLongshot ? 'is-trap' : ''}">
                                        <div class="custom-leg-top">
                                            <div class="card-rank-wrap">
                                                <span class="leg-num">L${idx + 1}</span>
                                                <span class="meta-chip ${leg.isManual ? 'is-warn' : 'is-good'}">${leg.isManual ? 'MANUAL' : 'SLATE'}</span>
                                                <span class="leg-sport">[${escapeHtml(leg.subLeague)}]</span>
                                                <strong>${escapeHtml(leg.teamName)} (${formatAmerican(leg.ml)})</strong>
                                            </div>
                                            <button type="button" class="matrix-btn is-xs is-danger" data-remove-custom-leg="${idx}" title="Remove this leg">&times;</button>
                                        </div>

                                        <div class="custom-leg-meta">
                                            <span>${escapeHtml(leg.matchup)}</span>
                                            <span>True Win: <strong>${formatPct(leg.trueProb, 1)}</strong> &bull; Hold: ${formatPct(leg.hold, 1)}${leg.holdEstimated ? ' (est)' : ''}</span>
                                            <span class="tactical-tag tone-${tu.tone}">[${escapeHtml(tu.badge)}]</span>
                                        </div>
                                        <p class="custom-leg-risk-line">&gt; ${escapeHtml(tu.headline)}</p>

                                        ${!leg.isManual ? `
                                            <details class="scouting-drawer" style="margin:0.35rem 0 0;" data-custom-intel-idx="${idx}" data-intel-loaded="${cachedIntel ? '1' : '0'}">
                                                <summary style="padding:0.32rem 0.55rem; font-size:0.71rem;">&gt; LIVE ESPN INTEL (L5, B2B, INJURIES · 0 CR)</summary>
                                                <div class="scouting-body" style="padding:0.45rem 0.6rem;">
                                                    <div data-custom-intel-slot>
                                                        ${cachedIntel
                                                            ? renderLiveIntelMarkup(cachedIntel, leg, { compact: true })
                                                            : '<p class="intel-muted">Expanding pulls verified ESPN game logs &amp; injuries...</p>'}
                                                    </div>
                                                </div>
                                            </details>
                                        ` : ''}
                                    </div>
                                `;
                            }).join('')}
                        </div>

                        <!-- Log to Vault & Copy Actions -->
                        <div class="card-footer-actions" style="margin-top:0.9rem; padding-top:0.75rem; border-top:1px solid var(--mx-border);">
                            <button type="button" class="matrix-btn is-primary ${isAlreadyLogged ? 'is-logged' : ''}" id="logCustomSlipToVaultBtn">
                                ${isAlreadyLogged ? '[ALREADY IN VAULT — LOG ANOTHER COPY]' : `[+ LOG THIS ${slip.legCount}-LEG SLIP TO VAULT]`}
                            </button>
                            <button type="button" class="matrix-btn is-sm is-ghost" id="copyCustomAuditBtn">[COPY AUDIT]</button>
                        </div>
                    `}
                </section>
            </div>
        </div>
    `;

    // Wire Slate Picker filters & buttons
    rootEl.querySelectorAll('[data-cp-sport]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onUpdateCustomState({ customPickerSport: btn.dataset.cpSport }));
    });
    rootEl.querySelector('#customPickerSearchInput')?.addEventListener('input', (e) => {
        callbacks.onUpdateCustomState({ customPickerSearch: e.target.value }, { preserveFocusId: 'customPickerSearchInput' });
    });

    rootEl.querySelectorAll('[data-add-slate-game]').forEach(btn => {
        btn.addEventListener('click', () => {
            const gameId = btn.dataset.addSlateGame;
            const sideKey = btn.dataset.addSlateSide;
            const existingIdx = draftLegs.findIndex(d => d.type === 'slate' && d.gameId === gameId);
            const next = [...draftLegs];

            if (existingIdx !== -1) {
                if (next[existingIdx].sideKey === sideKey) {
                    next.splice(existingIdx, 1); // toggle off
                } else {
                    next[existingIdx] = { ...next[existingIdx], sideKey }; // switch side on same game
                }
            } else {
                if (next.length >= 25) return;
                next.push({
                    uid: `sl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
                    type: 'slate',
                    gameId,
                    sideKey
                });
            }
            callbacks.onUpdateCustomState({ customDraftLegs: next });
        });
    });

    // Wire Typed Manual Leg Form
    rootEl.querySelector('#manualLegForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const errEl = rootEl.querySelector('#manualLegFormErr');
        const sport = rootEl.querySelector('#manSportSelect')?.value || 'Custom';
        const teamName = String(rootEl.querySelector('#manPickInput')?.value || '').trim();
        const mlRaw = rootEl.querySelector('#manMlInput')?.value;
        const oppRaw = rootEl.querySelector('#manOppMlInput')?.value;
        const matchup = String(rootEl.querySelector('#manMatchupInput')?.value || '').trim();

        const ml = parseAmericanOddsInput(mlRaw);
        const oppMl = String(oppRaw || '').trim() ? parseAmericanOddsInput(oppRaw) : null;

        if (!teamName) {
            errEl.textContent = '> Enter a pick or prop description first.';
            errEl.hidden = false;
            return;
        }
        if (ml === null) {
            errEl.textContent = '> Enter valid American odds (e.g. -110, +140, +360 — not between -99 and +99).';
            errEl.hidden = false;
            return;
        }
        if (String(oppRaw || '').trim() && oppMl === null) {
            errEl.textContent = '> Opposite odds must be valid American odds (e.g. -170) or left blank.';
            errEl.hidden = false;
            return;
        }
        if (draftLegs.length >= 25) {
            errEl.textContent = '> Maximum 25 legs per slip reached (FanDuel cap).';
            errEl.hidden = false;
            return;
        }

        const next = [
            ...draftLegs,
            {
                uid: `mn-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
                type: 'manual',
                sport,
                teamName,
                matchup: matchup || `${teamName} (${sport})`,
                ml,
                oppMl
            }
        ];
        callbacks.onUpdateCustomState({ customDraftLegs: next });
    });

    // Wire Ticket Settings (Stake, Bonus/Cash Mode, Boost Override)
    rootEl.querySelector('#customSlipStakeInput')?.addEventListener('change', (e) => {
        const v = Number(e.target.value);
        const clean = (Number.isFinite(v) && v >= 0.01 && v <= 50000) ? Number(v.toFixed(2)) : state.stake;
        callbacks.onUpdateCustomState({ customSlipStake: clean });
    });
    rootEl.querySelectorAll('[data-cslip-mode]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onUpdateCustomState({ customSlipMode: btn.dataset.cslipMode }));
    });
    rootEl.querySelector('#customSlipOverrideOdds')?.addEventListener('change', (e) => {
        callbacks.onUpdateCustomState({ customSlipOverrideOdds: e.target.value.trim() });
    });

    // Wire Remove Leg & Clear Slip
    rootEl.querySelectorAll('[data-remove-custom-leg]').forEach(btn => {
        btn.addEventListener('click', () => {
            const idx = Number(btn.dataset.removeCustomLeg);
            const next = draftLegs.filter((_, i) => i !== idx);
            callbacks.onUpdateCustomState({ customDraftLegs: next });
        });
    });
    rootEl.querySelector('#clearCustomSlipBtn')?.addEventListener('click', () => {
        callbacks.onUpdateCustomState({ customDraftLegs: [], customSlipOverrideOdds: '' });
    });

    // Wire Log Custom Ticket to Vault
    rootEl.querySelector('#logCustomSlipToVaultBtn')?.addEventListener('click', async () => {
        if (slip.empty) return;
        const vaultTicket = serializeCustomSlipForVault(slip, { sourceLabel: 'Custom Slip Auditor' });
        await callbacks.onLogRawVaultTickets([vaultTicket], { switchToVaultList: true });
    });

    // Wire Copy Audit
    rootEl.querySelector('#copyCustomAuditBtn')?.addEventListener('click', async (e) => {
        if (slip.empty) return;
        const ok = await copyText(formatParlayTicketText(slip, slip.stake, slip.mode));
        if (ok) {
            e.target.textContent = '[COPIED ✓]';
            window.setTimeout(() => { e.target.textContent = '[COPY AUDIT]'; }, 1500);
        }
    });

    // Lazy-load ESPN intel inside any slate leg drawer
    rootEl.querySelectorAll('details[data-custom-intel-idx]').forEach(detailsEl => {
        detailsEl.addEventListener('toggle', async () => {
            if (!detailsEl.open || detailsEl.dataset.intelLoaded === '1') return;
            const leg = slip.legs[Number(detailsEl.dataset.customIntelIdx)];
            const slot = detailsEl.querySelector('[data-custom-intel-slot]');
            if (!leg || !leg.game || !slot) return;
            detailsEl.dataset.intelLoaded = 'loading';
            slot.innerHTML = renderLiveIntelMarkup(null, leg, { compact: true });
            const intel = await fetchMatchupIntel(leg.game);
            if (!detailsEl.isConnected) return;
            detailsEl.dataset.intelLoaded = '1';
            slot.innerHTML = renderLiveIntelMarkup(intel, leg, { compact: true });
        });
    });
}

function renderPasteAndCsvImporter(rootEl, games, state, callbacks) {
    const csvPreview = state.customCsvPreview || null;
    const onlyPlaced = state.customCsvOnlyPlaced !== false;
    const skipSettled = Boolean(state.customCsvSkipSettled);

    rootEl.innerHTML = `
        <div class="custom-import-grid">
            <!-- PANEL A: QUICK PASTE A SINGLE PARLAY INTO THE LIVE AUDITOR -->
            <section class="audit-card" aria-label="Quick paste parlay legs">
                <p class="terminal-kicker">OPTION A // QUICK PASTE ANY PARLAY (1 LINE PER LEG)</p>
                <h3 class="pick-team-name" style="font-size:1rem; margin-bottom:0.4rem;">Paste Legs From FanDuel, Notes, or Text</h3>
                <p class="section-sub" style="margin-bottom:0.75rem;">
                    Include American odds on each line (with optional <code>/ Opp Odds</code>). Any moneyline team matching today&rsquo;s cached slate is auto-linked for ESPN live grading; spreads &amp; props stay manual.
                </p>

                <textarea
                    id="quickPasteTextarea"
                    class="matrix-textarea"
                    rows="7"
                    placeholder="Wizards ML (+360 / -461)&#10;Steelers +6.5 (-110 / -110)&#10;Jalen Brunson 25+ Pts (+135)&#10;Hull City ML (+340)"
                >${escapeHtml(state.customQuickPasteText || '')}</textarea>

                <div class="sync-row" style="margin-top:0.75rem; justify-content:space-between;">
                    <span id="quickPasteMsg" class="sync-meta" style="margin:0;">Supports up to 25 legs per slip.</span>
                    <button type="button" class="matrix-btn is-primary" id="parseQuickPasteBtn">[LOAD INTO LIVE AUDITOR &rarr;]</button>
                </div>
            </section>

            <!-- PANEL B: BULK CSV IMPORT (MULTI-SPORT 118 GOOGLE SHEET & APP EXPORTS) -->
            <section class="audit-card" aria-label="Bulk CSV ticket importer">
                <p class="terminal-kicker">OPTION B // BULK CSV IMPORT (GOOGLE SHEETS &amp; ENGINE EXPORTS)</p>
                <h3 class="pick-team-name" style="font-size:1rem; margin-bottom:0.4rem;">Upload or Paste CSV to Batch-Log Into Vault (1 KV Write)</h3>
                <p class="section-sub" style="margin-bottom:0.75rem;">
                    Natively reads your <strong>Multi-Sport 118 ($0.09)</strong> Google Sheet CSV, any CSV exported from this app, or simple <code>Pick, Odds, OppOdds</code> CSV files.
                </p>

                <div class="control-row-compact" style="margin-bottom:0.65rem;">
                    <label class="matrix-btn is-sm" for="csvFileUploadInput" style="display:inline-block;">[CHOOSE .CSV FILE]</label>
                    <input type="file" id="csvFileUploadInput" accept=".csv,text/csv" hidden>
                    <label class="matrix-check">
                        <input type="checkbox" id="csvOnlyPlacedCb" ${onlyPlaced ? 'checked' : ''}>
                        <span>Only Placed = TRUE rows</span>
                    </label>
                    <label class="matrix-check">
                        <input type="checkbox" id="csvSkipSettledCb" ${skipSettled ? 'checked' : ''}>
                        <span>Skip settled rows</span>
                    </label>
                </div>

                <textarea
                    id="bulkCsvTextarea"
                    class="matrix-textarea"
                    rows="5"
                    placeholder="Or paste raw CSV rows here (including the header row)..."
                >${escapeHtml(state.customCsvRawText || '')}</textarea>

                <div class="sync-row" style="margin-top:0.7rem; justify-content:space-between;">
                    <button type="button" class="matrix-btn is-sm" id="previewCsvBtn">[PREVIEW PARSED TICKETS]</button>
                    ${csvPreview?.ok && csvPreview.tickets.length ? `
                        <button type="button" class="matrix-btn is-primary" id="confirmBulkCsvImportBtn">
                            [+ IMPORT ALL ${csvPreview.tickets.length} TICKETS TO VAULT]
                        </button>
                    ` : ''}
                </div>

                ${csvPreview ? `
                    <div class="csv-preview-box ${csvPreview.ok ? 'is-ok' : 'is-err'}" style="margin-top:0.75rem;">
                        ${csvPreview.ok ? `
                            <p style="margin:0 0 0.45rem;">
                                <strong class="is-good">&gt; READY TO IMPORT ${csvPreview.tickets.length} TICKET${csvPreview.tickets.length === 1 ? '' : 'S'}</strong>
                                (${csvPreview.matchedSlateLegs} leg${csvPreview.matchedSlateLegs === 1 ? '' : 's'} matched today&rsquo;s live slate${csvPreview.skippedRows ? ` · ${csvPreview.skippedRows} filtered out` : ''}).
                            </p>
                            <div class="csv-preview-list">
                                ${csvPreview.tickets.slice(0, 6).map((t, i) => `
                                    <div class="csv-preview-row">
                                        <span>#${i + 1} [${t.legCount}L · ${formatAmerican(t.americanOdds)} · ${formatMoney(t.stake)} &rarr; ${formatMoney(t.payout)}]</span>
                                        <span class="intel-muted">${escapeHtml(t.legs.map(l => `${l.teamName} (${formatAmerican(l.lockedMl)})`).join(' + '))}</span>
                                    </div>
                                `).join('')}
                                ${csvPreview.tickets.length > 6 ? `<p class="intel-muted" style="margin:0.35rem 0 0;">...and ${csvPreview.tickets.length - 6} more tickets.</p>` : ''}
                            </div>
                        ` : `
                            <p class="is-danger" style="margin:0;">&gt; ${escapeHtml(csvPreview.error)}</p>
                        `}
                    </div>
                ` : ''}
            </section>
        </div>
    `;

    // Wire Quick Paste
    rootEl.querySelector('#parseQuickPasteBtn')?.addEventListener('click', () => {
        const raw = rootEl.querySelector('#quickPasteTextarea')?.value || '';
        const msgEl = rootEl.querySelector('#quickPasteMsg');
        const parsed = parseQuickPasteLegs(raw, games);
        if (!parsed.drafts.length) {
            if (msgEl) {
                msgEl.textContent = 'No valid legs found — include American odds on each line like "Steelers +6.5 (-110)".';
                msgEl.className = 'sync-meta is-danger';
            }
            return;
        }
        callbacks.onUpdateCustomState({
            customQuickPasteText: raw,
            customDraftLegs: parsed.drafts,
            vaultViewMode: 'builder'
        });
    });

    // Wire Bulk CSV File Upload + Preview + Confirm
    const runCsvPreview = (rawCsv, nextPlaced = onlyPlaced, nextSkip = skipSettled) => {
        const parsed = parseBulkCsvForVault(rawCsv, games, {
            stake: state.stake,
            mode: state.mode,
            onlyPlaced: nextPlaced,
            skipSettled: nextSkip,
            devigMethod: state.experienceLevel === 'sharp' ? state.devigMethod : 'power'
        });
        callbacks.onUpdateCustomState({
            customCsvRawText: rawCsv,
            customCsvOnlyPlaced: nextPlaced,
            customCsvSkipSettled: nextSkip,
            customCsvPreview: parsed
        });
    };

    rootEl.querySelector('#csvFileUploadInput')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => runCsvPreview(String(reader.result || ''));
        reader.readAsText(file);
    });

    rootEl.querySelector('#csvOnlyPlacedCb')?.addEventListener('change', (e) => {
        const raw = rootEl.querySelector('#bulkCsvTextarea')?.value || state.customCsvRawText || '';
        if (raw.trim()) runCsvPreview(raw, e.target.checked, skipSettled);
        else callbacks.onUpdateCustomState({ customCsvOnlyPlaced: e.target.checked });
    });

    rootEl.querySelector('#csvSkipSettledCb')?.addEventListener('change', (e) => {
        const raw = rootEl.querySelector('#bulkCsvTextarea')?.value || state.customCsvRawText || '';
        if (raw.trim()) runCsvPreview(raw, onlyPlaced, e.target.checked);
        else callbacks.onUpdateCustomState({ customCsvSkipSettled: e.target.checked });
    });

    rootEl.querySelector('#previewCsvBtn')?.addEventListener('click', () => {
        const raw = rootEl.querySelector('#bulkCsvTextarea')?.value || '';
        runCsvPreview(raw);
    });

    rootEl.querySelector('#confirmBulkCsvImportBtn')?.addEventListener('click', async () => {
        if (!csvPreview?.ok || !csvPreview.tickets.length) return;
        await callbacks.onLogRawVaultTickets(csvPreview.tickets, { switchToVaultList: true, clearCsvPreview: true });
    });
}

function shortTeamLabel(name) {
    const parts = String(name || '').trim().split(/\s+/);
    if (parts.length <= 1) return name;
    const last = parts[parts.length - 1];
    return last.length >= 4 ? last : parts.slice(-2).join(' ');
}
