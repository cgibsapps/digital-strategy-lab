import {
    formatAmerican,
    formatCompactAmerican,
    formatCompactMoney,
    formatMoney,
    formatPct,
    evaluatePick,
    computeClv,
    auditCashout
} from '../utils/mathEngine.js';
import {
    escapeHtml,
    buildMultiSportSheetCsv,
    triggerCsvDownload
} from '../utils/domHelpers.js';
import { renderCustomSlipAuditor } from './customSlipAuditor.js';

export function renderTicketVault(rootEl, games, state, callbacks) {
    if (!rootEl) return;

    const tickets = state.vaultTickets || [];
    const budgetTotal = Number(state.vaultBudget ?? 20.0);
    const liveGamesById = new Map((games || []).map(g => [g.id, g]));
    const viewMode = state.vaultViewMode || 'list'; // 'list' | 'builder' | 'import'

    const totalStaked = tickets.reduce((s, t) => s + (Number(t.stake) || 0), 0);
    const remainingBudget = Math.max(0, budgetTotal - totalStaked);
    const remainingSlots = state.stake > 0 ? Math.floor(remainingBudget / state.stake) : 0;

    let realizedCash = 0;
    let settledStake = 0;
    let openEv = 0;
    let openCount = 0;
    let wonCount = 0;
    let cashedCount = 0;
    let lostCount = 0;
    const clvVals = [];

    for (const t of tickets) {
        const st = Number(t.stake) || 0;
        if (t.status === 'won') {
            wonCount++;
            settledStake += st;
            realizedCash += Number(t.payout) || 0;
        } else if (t.status === 'cashed_out') {
            cashedCount++;
            settledStake += st;
            realizedCash += Number(t.cashedOutAmount) || 0;
        } else if (t.status === 'lost') {
            lostCount++;
            settledStake += st;
        } else {
            openCount++;
            const audit = auditCashout(t, null, liveGamesById);
            openEv += audit.fairValue || Number(t.expectedCash) || 0;
        }

        for (const l of (t.legs || [])) {
            if (l.isManual || l.sideKey === 'custom') continue;
            const lg = liveGamesById.get(l.gameId);
            if (lg && lg.odds && lg.odds[l.sideKey] !== undefined) {
                const evNow = evaluatePick(lg, l.sideKey, { stake: t.stake, mode: t.mode });
                const clv = computeClv(l.lockedMl, evNow.trueProb, evNow.ml);
                if (clv) clvVals.push(clv.evEdge);
            }
        }
    }

    const realizedConv = settledStake > 0 ? realizedCash / settledStake : 0;
    const avgClv = clvVals.length ? clvVals.reduce((a, b) => a + b, 0) / clvVals.length : null;
    const pctUsed = budgetTotal > 0 ? Math.min(100, (totalStaked / budgetTotal) * 100) : 0;

    const filter = state.vaultFilter || 'all';
    const filtered = tickets.filter(t => {
        if (filter === 'open') return t.status === 'open';
        if (filter === 'settled') return t.status !== 'open';
        return true;
    });

    const draftCount = Array.isArray(state.customDraftLegs) ? state.customDraftLegs.length : 0;

    rootEl.innerHTML = `
        <div class="section-header-row">
            <div>
                <p class="terminal-kicker">MODULE_06 // CUSTOM SLIP AUDITOR, TICKET VAULT &amp; CASHOUT CALCULATOR</p>
                <h2 class="section-title">Audit Custom Parlays, Import Tickets &amp; Track Live Vault</h2>
                <p class="section-sub">
                    Build or paste <strong>any external parlay</strong> (slate moneylines, spreads, totals, or player props) to run a full Power-Devig audit before placing, batch-import existing CSV sheets, or track logged tickets in <code>PARLAY_KV</code> with free ESPN auto-grading &amp; live cashout/hedge auditing.
                </p>
            </div>
            <div class="pill-group">
                <button type="button" class="matrix-btn is-primary" id="vaultSyncScoresBtn">[SYNC LIVE SCORES (0 CR)]</button>
                <button type="button" class="matrix-btn" id="vaultExportCsvBtn" ${tickets.length ? '' : 'disabled'}>[EXPORT SHEETS CSV]</button>
                <button type="button" class="matrix-btn is-ghost" id="vaultClearSettledBtn" ${tickets.some(t => t.status !== 'open') ? '' : 'disabled'}>[CLEAR SETTLED]</button>
            </div>
        </div>

        <!-- 3-MODE VAULT WORKSPACE SWITCHER -->
        <div class="vault-mode-switcher" role="tablist" aria-label="Vault workspace mode">
            <button type="button" class="vault-mode-btn ${viewMode === 'list' ? 'is-active' : ''}" data-vault-view="list">
                <span>LOGGED TICKETS</span>
                <span class="tab-count-pill">${tickets.length}</span>
            </button>
            <button type="button" class="vault-mode-btn ${viewMode === 'builder' ? 'is-active' : ''}" data-vault-view="builder">
                <span>+ AUDIT &amp; LOG CUSTOM SLIP</span>
                ${draftCount ? `<span class="tab-count-pill">${draftCount}L</span>` : ''}
            </button>
            <button type="button" class="vault-mode-btn ${viewMode === 'import' ? 'is-active' : ''}" data-vault-view="import">
                <span>PASTE / CSV BULK IMPORT</span>
            </button>
        </div>

        <!-- CUSTOM SLIP AUDITOR OR PASTE/CSV IMPORTER SLOT -->
        ${viewMode !== 'list' ? '<div id="customSlipWorkspaceSlot"></div>' : ''}

        <!-- LOGGED TICKETS VAULT LIST VIEW -->
        ${viewMode === 'list' ? `
            <section class="sim-dashboard" aria-label="Bonus Bet Budget & Realized Performance">
                <div class="vault-budget-top">
                    <div class="vault-budget-input-wrap">
                        <label for="vaultBudgetInput" class="control-label">TOTAL BONUS BET REWARD BUDGET ($)</label>
                        <div class="sync-row">
                            <input type="number" id="vaultBudgetInput" class="matrix-input-num" min="0.50" max="50000" step="0.50" value="${budgetTotal.toFixed(2)}">
                            <span class="meta-chip ${state.vaultKvConfigured ? 'is-good' : 'is-warn'}">
                                ${state.vaultKvConfigured ? 'SYNCED: CLOUDFLARE KV' : 'LOCAL BROWSER STORAGE'}
                            </span>
                            ${state.vaultSyncMsg ? `<span class="sync-meta" style="margin:0;">${escapeHtml(state.vaultSyncMsg)}</span>` : ''}
                        </div>
                    </div>
                    <div class="budget-progress-wrap">
                        <div class="budget-progress-labels">
                            <span>Deployed: <strong>${formatMoney(totalStaked)}</strong> (${tickets.length} tickets)</span>
                            <span>Remaining: <strong class="is-cyan">${formatMoney(remainingBudget)}</strong> (${remainingSlots} &times; ${formatMoney(state.stake)} slots)</span>
                        </div>
                        <div class="budget-bar-track">
                            <div class="budget-bar-fill" style="width:${pctUsed.toFixed(1)}%"></div>
                        </div>
                    </div>
                </div>

                <div class="sim-kpi-grid" style="margin-top:0.85rem;">
                    <div class="sim-kpi">
                        <span class="sim-lbl">REALIZED CASH WON</span>
                        <strong class="is-good">${formatMoney(realizedCash)}</strong>
                        <small>${wonCount}W &bull; ${cashedCount} Cashout &bull; ${lostCount}L</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">REALIZED CONVERSION</span>
                        <strong class="${realizedConv >= 0.75 ? 'is-good' : 'is-cyan'}">${settledStake > 0 ? formatPct(realizedConv) : ', '}</strong>
                        <small>On ${formatMoney(settledStake)} settled</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">OPEN LIVE FAIR VALUE</span>
                        <strong class="is-cyan">${formatMoney(openEv)}</strong>
                        <small>${openCount} open ticket${openCount === 1 ? '' : 's'}</small>
                    </div>
                    <div class="sim-kpi">
                        <span class="sim-lbl">AVG LIVE CLV EDGE</span>
                        <strong class="${avgClv !== null && avgClv >= 0 ? 'is-good' : 'is-warn'}">${avgClv !== null ? `${avgClv >= 0 ? '+' : ''}${(avgClv * 100).toFixed(2)}%` : ', '}</strong>
                        <small>${clvVals.length ? `Across ${clvVals.length} active legs` : 'Refresh odds to track CLV'}</small>
                    </div>
                </div>
            </section>

            <div class="filter-toolbar">
                <div class="pill-group">
                    <button type="button" class="matrix-pill ${filter === 'all' ? 'is-active' : ''}" data-vault-filter="all">ALL (${tickets.length})</button>
                    <button type="button" class="matrix-pill ${filter === 'open' ? 'is-active' : ''}" data-vault-filter="open">OPEN (${openCount})</button>
                    <button type="button" class="matrix-pill ${filter === 'settled' ? 'is-active' : ''}" data-vault-filter="settled">SETTLED (${tickets.length - openCount})</button>
                </div>
                <span class="sync-meta" style="margin:0;">Click any leg status badge to cycle Pending &rarr; Win &rarr; Loss manually, or click Sync Live Scores.</span>
            </div>

            ${filtered.length === 0 ? `
                <div class="empty-state">
                    <p style="margin:0 0 0.75rem;">&gt; NO TICKETS IN THIS VIEW YET. Log picks from Modules 02&ndash;04, or enter your own external FanDuel parlay directly.</p>
                    <div class="pill-group" style="justify-content:center;">
                        <button type="button" class="matrix-btn is-primary" data-vault-view="builder">[+ AUDIT &amp; LOG CUSTOM PARLAY]</button>
                        <button type="button" class="matrix-btn" data-vault-view="import">[PASTE / IMPORT CSV]</button>
                    </div>
                </div>
            ` : `
                <div class="parlay-card-list">
                    ${filtered.map((ticket, idx) => renderVaultTicketCard(ticket, idx + 1, liveGamesById, state)).join('')}
                </div>
            `}
        ` : ''}
    `;

    // Wire 3-Mode Workspace Switcher
    rootEl.querySelectorAll('[data-vault-view]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onUpdateCustomState({ vaultViewMode: btn.dataset.vaultView });
        });
    });

    // Render Custom Slip Auditor or Paste/CSV Importer when active
    if (viewMode !== 'list') {
        const slot = rootEl.querySelector('#customSlipWorkspaceSlot');
        renderCustomSlipAuditor(slot, games, state, callbacks, state.activeFilteredGames || games);
    }

    // Wire top Vault actions
    rootEl.querySelector('#vaultBudgetInput')?.addEventListener('change', (e) => {
        const val = Math.max(0.5, Math.min(50000, Number(e.target.value) || 20.0));
        callbacks.onUpdateBudget(Number(val.toFixed(2)));
    });

    rootEl.querySelector('#vaultSyncScoresBtn')?.addEventListener('click', async (e) => {
        e.target.disabled = true;
        e.target.textContent = '[SYNCING ESPN SCORES...]';
        await callbacks.onSyncScores();
        if (e.target.isConnected) {
            e.target.disabled = false;
            e.target.textContent = '[SYNC LIVE SCORES (0 CR)]';
        }
    });

    rootEl.querySelector('#vaultExportCsvBtn')?.addEventListener('click', () => {
        const csv = buildMultiSportSheetCsv(tickets, state.stake);
        const day = new Date().toISOString().slice(0, 10);
        triggerCsvDownload(`upset-vault-tickets-${day}.csv`, csv);
    });

    rootEl.querySelector('#vaultClearSettledBtn')?.addEventListener('click', () => {
        callbacks.onClearSettled();
    });

    rootEl.querySelectorAll('[data-vault-filter]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeVaultFilter(btn.dataset.vaultFilter));
    });

    rootEl.querySelectorAll('[data-cycle-leg]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onCycleLegStatus(btn.dataset.ticketId, Number(btn.dataset.cycleLeg));
        });
    });

    rootEl.querySelectorAll('[data-delete-ticket]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onDeleteTicket(btn.dataset.deleteTicket));
    });

    rootEl.querySelectorAll('[data-cashout-input]').forEach(input => {
        const ticketId = input.dataset.cashoutInput;
        const recompute = () => {
            const ticket = tickets.find(t => t.id === ticketId);
            const resultBox = rootEl.querySelector(`[data-cashout-result="${ticketId}"]`);
            const oppInput = rootEl.querySelector(`[data-hedge-opp-input="${ticketId}"]`);
            if (!ticket || !resultBox) return;
            const offer = Number(input.value);
            const oppOverride = oppInput && oppInput.value.trim() ? Number(oppInput.value) : null;
            const audit = auditCashout(ticket, offer, liveGamesById, oppOverride);
            resultBox.innerHTML = renderCashoutAuditMarkup(audit, ticketId);
            wireMarkCashedOutBtn(resultBox, ticketId, callbacks);
        };
        input.addEventListener('input', recompute);
        const oppInput = rootEl.querySelector(`[data-hedge-opp-input="${ticketId}"]`);
        oppInput?.addEventListener('input', recompute);
    });

    rootEl.querySelectorAll('[data-cashout-result]').forEach(box => {
        wireMarkCashedOutBtn(box, box.dataset.cashoutResult, callbacks);
    });
}

function wireMarkCashedOutBtn(container, ticketId, callbacks) {
    container.querySelector('[data-confirm-cashout]')?.addEventListener('click', (e) => {
        const amt = Number(e.target.dataset.confirmCashout);
        if (Number.isFinite(amt) && amt >= 0) {
            callbacks.onMarkCashedOut(ticketId, amt);
        }
    });
}

function renderCashoutAuditMarkup(audit, ticketId) {
    if (!audit.valid) {
        return `<p class="is-danger" style="margin:0.4rem 0 0;">&gt; ${escapeHtml(audit.reason)}</p>`;
    }

    const haircutStr = audit.haircut !== null ? `${(audit.haircut * 100).toFixed(1)}% FanDuel tax` : 'Enter FanDuel offer above';

    return `
        <div class="cashout-audit-box">
            <div class="metric-grid-4" style="margin-bottom:0.55rem;">
                <div class="metric-cell">
                    <span class="metric-lbl">OPEN REMAINING PROB</span>
                    <strong class="metric-val">${formatPct(audit.remainingProb)}</strong>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">TRUE FAIR VALUE</span>
                    <strong class="metric-val is-good">${formatMoney(audit.fairValue)}</strong>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">FANDUEL HAIRCUT</span>
                    <strong class="metric-val is-${audit.tone}">${escapeHtml(haircutStr)}</strong>
                </div>
                <div class="metric-cell">
                    <span class="metric-lbl">VERDICT</span>
                    <strong class="metric-val is-${audit.tone}">${escapeHtml(audit.verdict)}</strong>
                </div>
            </div>

            <p class="intel-brief">&gt; ${escapeHtml(audit.advice)}</p>

            ${audit.hedge ? `
                <div class="intel-meta-pill" style="margin-top:0.5rem;">
                    <span class="intel-sub-lbl">1-LEG CASH HEDGE ALTERNATIVE (${escapeHtml(audit.hedge.oppTeam)} @ ${formatAmerican(audit.hedge.oppMl)}):</span>
                    Bet <strong>${formatMoney(audit.hedge.hedgeStake)}</strong> cash on opposite side to lock in
                    <strong class="is-good">${formatMoney(audit.hedge.guaranteedNet)} guaranteed profit</strong>
                    ${audit.hedge.beatsCashoutBy !== null ? `(${audit.hedge.beatsCashoutBy >= 0 ? `beats cashout by +${formatMoney(audit.hedge.beatsCashoutBy)}` : `${formatMoney(Math.abs(audit.hedge.beatsCashoutBy))} less than cashout`})` : ''}.
                </div>
            ` : ''}

            ${audit.offer !== null ? `
                <div style="margin-top:0.6rem;">
                    <button type="button" class="matrix-btn is-sm is-primary" data-confirm-cashout="${audit.offer.toFixed(2)}">
                        [RECORD CASHOUT AT ${formatMoney(audit.offer)}]
                    </button>
                </div>
            ` : ''}
        </div>
    `;
}

function renderVaultTicketCard(ticket, idx, liveGamesById, state) {
    const statusMap = {
        open: { label: 'OPEN', cls: 'is-cyan' },
        won: { label: `WON (+${formatCompactMoney(ticket.payout)})`, cls: 'is-good' },
        lost: { label: 'LOST ($0.00)', cls: 'is-danger' },
        cashed_out: { label: `CASHED OUT (+${formatMoney(ticket.cashedOutAmount || 0)})`, cls: 'is-warn' }
    };
    const st = statusMap[ticket.status] || statusMap.open;
    const baseAudit = ticket.status === 'open' ? auditCashout(ticket, null, liveGamesById) : null;
    const wonLegsCount = (ticket.legs || []).filter(l => l.status === 'win').length;
    const autoExpandCashout = ticket.status === 'open' && wonLegsCount > 0;
    const oddsDisplay = ticket.dec ? formatCompactAmerican(ticket.dec) : formatAmerican(ticket.americanOdds);

    return `
        <article class="parlay-card vault-card status-${escapeHtml(ticket.status)}">
            <div class="parlay-card-header">
                <div class="card-rank-wrap">
                    <span class="rank-badge">VAULT #${idx}</span>
                    <span class="sport-badge">${ticket.legCount === 1 ? 'STRAIGHT' : `${ticket.legCount}-LEG`}</span>
                    ${ticket.isCustomEntry ? `<span class="meta-chip is-purple">${escapeHtml(ticket.sourceLabel || 'CUSTOM')}</span>` : ''}
                    ${ticket.isBoosted ? '<span class="meta-chip is-good">BOOST / OVERRIDE</span>' : ''}
                    <span class="meta-chip ${st.cls}">${escapeHtml(st.label)}</span>
                    <span class="meta-chip">${formatMoney(ticket.stake)} ${ticket.mode === 'bonus' ? 'BONUS' : 'CASH'} &rarr; ${formatCompactMoney(ticket.payout)}</span>
                    <span class="meta-chip">${oddsDisplay}</span>
                </div>
                <span class="kickoff-time">Logged ${escapeHtml(String(ticket.loggedAt || '').slice(0, 10))}</span>
            </div>

            <ul class="parlay-legs-list">
                ${(ticket.legs || []).map((leg, legIdx) => {
                    const lg = (!leg.isManual && leg.sideKey !== 'custom') ? liveGamesById.get(leg.gameId) : null;
                    let clvHtml = '';
                    if (lg && lg.odds && lg.odds[leg.sideKey] !== undefined) {
                        const evNow = evaluatePick(lg, leg.sideKey, { stake: ticket.stake, mode: ticket.mode });
                        const clv = computeClv(leg.lockedMl, evNow.trueProb, evNow.ml);
                        if (clv) {
                            const tone = clv.evEdge >= 0.005 ? 'is-good' : (clv.evEdge <= -0.05 ? 'is-warn' : 'is-cyan');
                            clvHtml = `<span class="meta-chip ${tone}">CLV ${clv.evEdge >= 0 ? '+' : ''}${(clv.evEdge * 100).toFixed(1)}%</span>`;
                        }
                    }

                    const legStMap = {
                        win: { txt: 'WIN ✓', cls: 'tone-good' },
                        loss: { txt: 'LOSS ✗', cls: 'tone-danger' },
                        live: { txt: 'LIVE ●', cls: 'tone-cyan' },
                        push: { txt: 'PUSH', cls: 'tone-warn' },
                        pending: { txt: 'PENDING', cls: 'tone-purple' }
                    };
                    const ls = legStMap[leg.status] || legStMap.pending;

                    return `
                        <li class="parlay-leg-row ${leg.isEarlyLock ? 'is-early-leg' : ''}">
                            <button type="button" class="leg-status-btn ${ls.cls}" data-ticket-id="${escapeHtml(ticket.id)}" data-cycle-leg="${legIdx}" title="Click to cycle leg status">
                                ${ls.txt}
                            </button>
                            <span class="leg-sport">[${escapeHtml(leg.subLeague || leg.sport)}]</span>
                            ${leg.isManual ? '<span class="meta-chip is-warn">MANUAL</span>' : ''}
                            <span class="leg-main">
                                <strong>${escapeHtml(leg.teamName)} (${formatAmerican(leg.lockedMl)})</strong>
                                <span class="leg-matchup">${escapeHtml(leg.matchup)}${leg.liveScoreLine ? ` &bull; <strong class="is-cyan">${escapeHtml(leg.liveScoreLine)}</strong>` : ` &bull; ${escapeHtml(leg.kickoffLabel)}`}</span>
                            </span>
                            ${clvHtml}
                            ${leg.fdLink ? `<a href="${escapeHtml(leg.fdLink)}" target="_blank" rel="noopener noreferrer" class="leg-fd-link">FD &#8599;</a>` : ''}
                        </li>
                    `;
                }).join('')}
            </ul>

            ${ticket.status === 'open' ? `
                <details class="scouting-drawer" ${autoExpandCashout ? 'open' : ''}>
                    <summary>&gt; LIVE CASHOUT FAIR-VALUE &amp; SINGLE-LEG HEDGE AUDITOR (FAIR VALUE: ${formatMoney(baseAudit?.fairValue || 0)})</summary>
                    <div class="scouting-body">
                        <div class="control-row-compact" style="margin-bottom:0.55rem;">
                            <div class="control-block">
                                <label class="control-label">FANDUEL CASHOUT OFFER ($)</label>
                                <input type="number" class="matrix-input-num" step="0.01" min="0" placeholder="0.31" data-cashout-input="${escapeHtml(ticket.id)}">
                            </div>
                            ${baseAudit?.openCount === 1 ? `
                                <div class="control-block">
                                    <label class="control-label">HEDGE OPPOSITE ML (OPTIONAL OVERRIDE)</label>
                                    <input type="number" class="matrix-input-num" step="1" placeholder="${baseAudit.hedge?.oppMl || -150}" data-hedge-opp-input="${escapeHtml(ticket.id)}">
                                </div>
                            ` : ''}
                        </div>
                        <div data-cashout-result="${escapeHtml(ticket.id)}">
                            ${renderCashoutAuditMarkup(baseAudit, ticket.id)}
                        </div>
                    </div>
                </details>
            ` : ''}

            <div class="card-footer-actions">
                <span class="ev-footnote">Locked EV: <strong>${formatMoney(ticket.expectedCash, 3)}</strong> (${formatPct(ticket.conversionRate)} conv) &bull; Hold: ${formatPct(ticket.combinedHold)}</span>
                <button type="button" class="matrix-btn is-sm is-danger" data-delete-ticket="${escapeHtml(ticket.id)}">[DELETE]</button>
            </div>
        </article>
    `;
}
