import { formatAmerican, formatMoney, formatPct } from '../utils/mathEngine.js';
import { analyzeCustomMatchup } from '../utils/parlayBuilder.js';
import { buildPickScouting, renderLiveIntelMarkup } from '../utils/scoutingEngine.js';
import { fetchMatchupIntel, getCachedIntel } from '../services/intelService.js';
import { CASUAL_PRESETS } from '../utils/tierConfig.js';
import {
    escapeHtml,
    copyText,
    formatParlayTicketText,
    buildMultiSportSheetCsv,
    triggerCsvDownload
} from '../utils/domHelpers.js';
import { renderParlayCard, describeBalanceBeta, wireParlayIntelDrawers } from './parlayLab.js';

let sandboxRenderSeq = 0;

export function renderMatchupSandbox(rootEl, games, state, callbacks) {
    if (!rootEl) return;
    if (!games.length) {
        rootEl.innerHTML = `
            <div class="empty-state">
                <p style="margin:0 0 0.65rem;">&gt; NO MATCHUPS AVAILABLE IN THE CURRENT SLATE DATE WINDOW (${escapeHtml(state.dateWindow === 'future' ? 'FUTURE DAYS ONLY' : (state.dateWindow === 'today' ? 'TODAY ONLY' : 'ALL UPCOMING'))}).</p>
                <p class="intel-muted" style="margin:0 0 0.85rem;">FanDuel may not have posted lines for that date window yet, or all games for today have already started.</p>
                <button type="button" class="matrix-btn is-sm is-primary" id="sandboxResetWindowBtn">[SHOW ALL UPCOMING GAMES]</button>
            </div>
        `;
        rootEl.querySelector('#sandboxResetWindowBtn')?.addEventListener('click', () => callbacks.onResetDateWindow?.());
        return;
    }
    const mySeq = ++sandboxRenderSeq;

    const isCasual = state.experienceLevel === 'casual';
    const isSharp = state.experienceLevel === 'sharp';

    const sports = ['ALL', ...Array.from(new Set(games.map(g => g.sport)))];
    const filteredGames = state.sandboxSport === 'ALL'
        ? games
        : games.filter(g => g.sport === state.sandboxSport);

    const activeGame = filteredGames.find(g => g.id === state.sandboxGameId) || filteredGames[0] || games[0];
    const validSide = (state.sandboxSide === 'draw' && !activeGame.isThreeWay) ? 'away' : state.sandboxSide;
    const activeLegCount = isCasual ? Math.max(2, Math.min(4, state.legCount)) : state.legCount;

    const analysis = analyzeCustomMatchup(games, activeGame.id, validSide, {
        stake: state.stake,
        mode: state.mode,
        devigMethod: isSharp ? state.devigMethod : 'power',
        scoreWeights: isSharp ? state.scoreWeights : undefined,
        legCount: activeLegCount,
        balanceBeta: state.balanceBeta,
        excludeTraps: true,
        enforceDistinctSports: isCasual ? true : state.sandboxDistinctSports,
        includeStabilizers: isCasual ? true : state.includeStabilizers,
        staggeredSweat: isCasual ? false : state.staggeredSweat,
        maxBigDogs: isCasual ? 1 : state.maxBigDogs
    });

    if (!analysis) return;

    const { anchorPick, crossSportParlays, sameSportComparison, sandboxNote } = analysis;
    const anchorScout = buildPickScouting(anchorPick);
    const cachedAnchorIntel = getCachedIntel(anchorPick.gameId);
    const loggedFingerprints = new Set((state.vaultTickets || []).map(t => t.fingerprint));
    const activePresetId = state.balanceBeta >= 1.30 ? 'safer' : (state.balanceBeta <= 0.80 ? 'swing' : 'balanced');

    rootEl.innerHTML = `
        <div class="section-header-row">
            <div>
                <p class="terminal-kicker">${isCasual ? 'GUIDED_MODE // TEST YOUR OWN PICK' : 'MODULE_04 // CUSTOM MATCHUP AUDITOR &amp; SAME-SPORT SWAP ADVISOR'}</p>
                <h2 class="section-title">${isCasual ? 'Pick Any Team You Like &rarr; See Smart Pairings + Better Same-Sport Options' : 'Pick Your Own Matchup &rarr; Balanced Cross-Sport Pairings + Same-Sport Check'}</h2>
                <p class="section-sub">
                    ${isCasual
                        ? 'Choose any game and side below. We’ll show its real win chance and house cut, load live ESPN team form &amp; injuries, pair it cleanly with other sports, and tell you if a stronger pick exists in the same sport.'
                        : 'Select any game and side. The engine audits its 0&ndash;100 Balanced Upset Score, auto-loads live ESPN form, B2B rest, ATS, weather &amp; injuries, pairs it with <strong>1 pick per other sport</strong>, and checks for a higher-scoring option in the same sport.'}
                </p>
            </div>
            <button type="button" class="matrix-btn is-sm is-primary" id="openCustomAuditorFromSandboxBtn">[+ AUDIT MY OWN MULTI-LEG SLIP &rarr;]</button>
        </div>

        <div class="controls-panel">
            <div class="control-row-compact">
                <div class="control-block">
                    <label class="control-label" for="sandboxSportFilter">FILTER SPORT</label>
                    <select id="sandboxSportFilter" class="matrix-select">
                        ${sports.map(sp => `<option value="${escapeHtml(sp)}" ${state.sandboxSport === sp ? 'selected' : ''}>${escapeHtml(sp)}</option>`).join('')}
                    </select>
                </div>

                <div class="control-block is-wide">
                    <label class="control-label" for="sandboxGameSelect">SELECT MATCHUP</label>
                    <select id="sandboxGameSelect" class="matrix-select">
                        ${filteredGames.map(g => `
                            <option value="${escapeHtml(g.id)}" ${g.id === activeGame.id ? 'selected' : ''}>
                                [${escapeHtml(g.subLeague)}] ${escapeHtml(g.awayTeam)} (${formatAmerican(g.odds.away)}) @ ${escapeHtml(g.homeTeam)} (${formatAmerican(g.odds.home)})${g.isThreeWay ? ` / Draw (${formatAmerican(g.odds.draw)})` : ''}
                            </option>
                        `).join('')}
                    </select>
                </div>

                <div class="control-block">
                    <span class="control-label">TARGET PARLAY SIZE</span>
                    <div class="pill-group">
                        ${(isCasual ? [2, 3, 4] : [2, 3, 4, 5, 6]).map(k => `
                            <button type="button" class="matrix-pill ${activeLegCount === k ? 'is-active' : ''}" data-sandbox-legs="${k}">${k}L</button>
                        `).join('')}
                    </div>
                </div>
            </div>

            <div class="side-selector-row" role="group" aria-label="Select team or outcome">
                <button type="button" class="side-btn ${validSide === 'away' ? 'is-active' : ''}" data-sandbox-side="away">
                    <span class="side-role">AWAY</span>
                    <strong>${escapeHtml(activeGame.awayTeam)}</strong>
                    <span class="side-ml">${formatAmerican(activeGame.odds.away)}</span>
                </button>
                ${activeGame.isThreeWay ? `
                    <button type="button" class="side-btn ${validSide === 'draw' ? 'is-active' : ''}" data-sandbox-side="draw">
                        <span class="side-role">3-WAY DRAW</span>
                        <strong>Draw / Tie</strong>
                        <span class="side-ml">${formatAmerican(activeGame.odds.draw)}</span>
                    </button>
                ` : ''}
                <button type="button" class="side-btn ${validSide === 'home' ? 'is-active' : ''}" data-sandbox-side="home">
                    <span class="side-role">HOME</span>
                    <strong>${escapeHtml(activeGame.homeTeam)}</strong>
                    <span class="side-ml">${formatAmerican(activeGame.odds.home)}</span>
                </button>
            </div>

            ${isCasual ? `
                <div class="control-block">
                    <span class="control-label">PAIRING STYLE</span>
                    <div class="casual-preset-grid">
                        ${CASUAL_PRESETS.map(pr => `
                            <button type="button" class="preset-card-btn ${activePresetId === pr.id ? 'is-active' : ''}" data-sandbox-preset-beta="${pr.beta}">
                                <strong>${escapeHtml(pr.label)}</strong>
                                <span>${escapeHtml(pr.desc)}</span>
                            </button>
                        `).join('')}
                    </div>
                </div>
            ` : `
                <div class="control-block">
                    <label class="control-label" for="sandboxBetaSlider">
                        PAIRING BALANCE: <strong class="is-good">${describeBalanceBeta(state.balanceBeta)}</strong> (&beta;=${state.balanceBeta.toFixed(2)})
                    </label>
                    <input type="range" id="sandboxBetaSlider" class="matrix-slider" min="0.50" max="1.90" step="0.05" value="${state.balanceBeta}">
                    <div class="slider-ends">
                        <span>&larr; Bigger Payout</span>
                        <span>Harmonic Center (1.00)</span>
                        <span>Higher Hit Prob &rarr;</span>
                    </div>
                </div>

                <div class="control-row-compact">
                    <div class="toggle-group">
                        <label class="matrix-check">
                            <input type="checkbox" id="sandboxStaggeredSweat" ${state.staggeredSweat ? 'checked' : ''}>
                            <span class="is-purple">Staggered Sweat (Pre-4PM + Evening)</span>
                        </label>
                        <label class="matrix-check">
                            <input type="checkbox" id="sandboxDistinctSports" ${state.sandboxDistinctSports ? 'checked' : ''}>
                            <span>Enforce 1 Pick per Sport</span>
                        </label>
                        <label class="matrix-check">
                            <input type="checkbox" id="sandboxIncludeStabilizers" ${state.includeStabilizers ? 'checked' : ''}>
                            <span>Allow Low-Vig Stabilizers</span>
                        </label>
                    </div>

                    <div class="control-block">
                        <label class="control-label" for="sandboxMaxBigDogs">ANTI-LOTTERY CAP (+350+ LEGS)</label>
                        <select id="sandboxMaxBigDogs" class="matrix-select">
                            <option value="1" ${state.maxBigDogs === 1 ? 'selected' : ''}>Max 1 Big Dog (+350+) [Recommended]</option>
                            <option value="2" ${state.maxBigDogs === 2 ? 'selected' : ''}>Max 2 Big Dogs (+350+)</option>
                            <option value="6" ${state.maxBigDogs >= 6 ? 'selected' : ''}>No Cap (Moonshot Mode)</option>
                        </select>
                    </div>
                </div>
            `}
        </div>

        <div class="sandbox-split-grid">
            <section class="audit-card ${anchorPick.isTrapLongshot ? 'is-trap' : ''}">
                <div class="card-top-bar">
                    <p class="terminal-kicker">YOUR SELECTED ANCHOR PICK</p>
                    <div class="card-rank-wrap">
                        <span class="meta-chip ${anchorPick.upsetScore >= 65 ? 'is-good' : (anchorPick.upsetScore >= 50 ? 'is-warn' : 'is-danger')}">
                            ${isCasual ? `RATING ${anchorPick.upsetScore.toFixed(0)}/100` : `SCORE ${anchorPick.upsetScore.toFixed(1)}/100`}
                        </span>
                        ${anchorPick.fdLink ? `<a href="${escapeHtml(anchorPick.fdLink)}" target="_blank" rel="noopener noreferrer" class="leg-fd-link">FANDUEL &#8599;</a>` : ''}
                    </div>
                </div>
                <div class="card-headline-row">
                    <div>
                        <h3 class="pick-team-name">${escapeHtml(anchorPick.teamName)}</h3>
                        <p class="pick-matchup-sub">[${escapeHtml(anchorPick.subLeague)}] ${escapeHtml(anchorPick.matchup)} &bull; ${escapeHtml(anchorPick.kickoffLabel)}</p>
                    </div>
                    <div class="odds-callout">
                        <span class="odds-fd">${formatAmerican(anchorPick.ml)}</span>
                        <span class="odds-opp">Fair: ${formatAmerican(anchorPick.fairAmerican)}</span>
                    </div>
                </div>

                <div class="metric-grid-4">
                    <div class="metric-cell">
                        <span class="metric-lbl">${isCasual ? 'REAL WIN CHANCE' : 'TRUE WIN %'}</span>
                        <strong class="metric-val">${formatPct(anchorPick.trueProb)}</strong>
                    </div>
                    <div class="metric-cell">
                        <span class="metric-lbl">${isCasual ? 'HOUSE CUT (VIG)' : 'HOLD / VIG'}</span>
                        <strong class="metric-val ${anchorPick.vigGrade === 'GREAT' ? 'is-good' : (anchorPick.vigGrade === 'OK' ? 'is-warn' : 'is-danger')}">${formatPct(anchorPick.hold)}</strong>
                    </div>
                    <div class="metric-cell">
                        <span class="metric-lbl">${isCasual ? 'RETURN VALUE' : (state.mode === 'bonus' ? 'BONUS CONV.' : 'CASH EV')}</span>
                        <strong class="metric-val ${anchorPick.metricRate >= 0.72 ? 'is-good' : 'is-warn'}">${formatPct(anchorPick.metricRate)}</strong>
                    </div>
                    <div class="metric-cell">
                        <span class="metric-lbl">SOLO PAYOUT</span>
                        <strong class="metric-val is-cyan">${formatMoney(anchorPick.payout)}</strong>
                    </div>
                </div>

                <div class="tag-row">
                    ${anchorScout.tags.map(t => `<span class="tactical-tag tone-${t.tone}">[${escapeHtml(t.label)}]</span>`).join('')}
                </div>

                <div class="scouting-inline">
                    <p><strong>Season Splits:</strong> ${escapeHtml(anchorScout.teamProfile)} ${escapeHtml(anchorScout.oppProfile)}</p>
                    <p><strong>Pricing Audit:</strong> ${escapeHtml(anchorScout.mathAngle)}</p>
                    <div id="sandboxAnchorIntelSlot">
                        ${renderLiveIntelMarkup(cachedAnchorIntel, anchorPick, { compact: true })}
                    </div>
                </div>
            </section>

            ${renderSameSportUpgradeCard(anchorPick, sameSportComparison, state, isCasual)}
        </div>

        <section class="sandbox-parlays-section">
            <div class="section-header-row" style="margin-top:1rem;">
                <div>
                    <h3 class="sub-section-title" style="margin-top:0;">&gt; BEST CROSS-SPORT ${activeLegCount}-LEG PARLAYS BUILT AROUND ${escapeHtml(anchorPick.teamName.toUpperCase())}</h3>
                    <p class="section-sub">
                        Partner legs come strictly from <strong>other sports</strong> (excluding ${escapeHtml(anchorPick.sport)}) with <strong>1 pick per sport</strong> and balanced odds so probability and payout stay realistic.
                    </p>
                </div>
                ${(crossSportParlays.length && !isCasual) ? `
                    <div class="pill-group">
                        <button type="button" class="matrix-btn is-sm is-primary" id="sandboxLogAllBtn">[+ LOG ALL ${crossSportParlays.length} TO VAULT]</button>
                        <button type="button" class="matrix-btn is-sm" id="sandboxExportCsvBtn">[EXPORT SHEETS CSV]</button>
                    </div>
                ` : ''}
            </div>

            ${sandboxNote ? `<div class="terminal-notice">&gt; ${escapeHtml(sandboxNote)}</div>` : ''}

            ${crossSportParlays.length === 0 ? `
                <div class="empty-state">
                    <p>&gt; Not enough clean games in other sports to fill a ${activeLegCount}-leg cross-sport ticket right now. Try a smaller leg count.</p>
                </div>
            ` : `
                <div class="parlay-card-list">
                    ${crossSportParlays.map((p, idx) => renderParlayCard(p, idx + 1, state, `ANCHOR: ${anchorPick.teamName}`, loggedFingerprints.has(p.id), isCasual)).join('')}
                </div>
            `}
        </section>
    `;

    rootEl.querySelector('#openCustomAuditorFromSandboxBtn')?.addEventListener('click', () => {
        callbacks.onOpenCustomAuditor?.();
    });

    rootEl.querySelector('#sandboxSportFilter')?.addEventListener('change', (e) => {
        const nextSport = e.target.value;
        const firstMatch = nextSport === 'ALL' ? games[0] : (games.find(g => g.sport === nextSport) || games[0]);
        const defaultSide = firstMatch.odds.away >= firstMatch.odds.home ? 'away' : 'home';
        callbacks.onChangeSandbox({ sandboxSport: nextSport, sandboxGameId: firstMatch.id, sandboxSide: defaultSide });
    });

    rootEl.querySelector('#sandboxGameSelect')?.addEventListener('change', (e) => {
        const g = games.find(x => x.id === e.target.value);
        const defaultSide = g && g.odds.away >= g.odds.home ? 'away' : 'home';
        callbacks.onChangeSandbox({ sandboxGameId: e.target.value, sandboxSide: defaultSide });
    });

    rootEl.querySelectorAll('[data-sandbox-side]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeSandbox({ sandboxSide: btn.dataset.sandboxSide }));
    });
    rootEl.querySelectorAll('[data-sandbox-legs]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeGlobal({ legCount: Number(btn.dataset.sandboxLegs) }));
    });
    rootEl.querySelectorAll('[data-sandbox-preset-beta]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeGlobal({ balanceBeta: Number(btn.dataset.sandboxPresetBeta) }));
    });
    rootEl.querySelector('#sandboxBetaSlider')?.addEventListener('input', (e) => {
        callbacks.onChangeGlobal({ balanceBeta: Number(e.target.value) });
    });
    rootEl.querySelector('#sandboxStaggeredSweat')?.addEventListener('change', (e) => {
        callbacks.onChangeGlobal({ staggeredSweat: e.target.checked });
    });
    rootEl.querySelector('#sandboxDistinctSports')?.addEventListener('change', (e) => {
        callbacks.onChangeSandbox({ sandboxDistinctSports: e.target.checked });
    });
    rootEl.querySelector('#sandboxIncludeStabilizers')?.addEventListener('change', (e) => {
        callbacks.onChangeGlobal({ includeStabilizers: e.target.checked });
    });
    rootEl.querySelector('#sandboxMaxBigDogs')?.addEventListener('change', (e) => {
        callbacks.onChangeGlobal({ maxBigDogs: Number(e.target.value) });
    });
    rootEl.querySelector('#swapToUpgradeBtn')?.addEventListener('click', (e) => {
        callbacks.onChangeSandbox({ sandboxGameId: e.target.dataset.upgradeGame, sandboxSide: e.target.dataset.upgradeSide });
    });

    rootEl.querySelector('#sandboxLogAllBtn')?.addEventListener('click', async (e) => {
        const added = await callbacks.onLogParlays(crossSportParlays);
        e.target.textContent = added > 0 ? `[LOGGED ${added} ✓]` : '[ALREADY IN VAULT]';
        window.setTimeout(() => { e.target.textContent = `[+ LOG ALL ${crossSportParlays.length} TO VAULT]`; }, 1600);
    });

    rootEl.querySelector('#sandboxExportCsvBtn')?.addEventListener('click', () => {
        const csv = buildMultiSportSheetCsv(crossSportParlays, state.stake);
        const day = new Date().toISOString().slice(0, 10);
        triggerCsvDownload(`upset-sandbox-${day}.csv`, csv);
    });

    rootEl.querySelectorAll('[data-log-parlay-idx]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const p = crossSportParlays[Number(btn.dataset.logParlayIdx)];
            if (!p) return;
            await callbacks.onLogParlays([p]);
            btn.textContent = '[IN VAULT ✓]';
            btn.classList.add('is-logged');
        });
    });

    rootEl.querySelectorAll('[data-copy-parlay-idx]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const p = crossSportParlays[Number(btn.dataset.copyParlayIdx)];
            if (!p) return;
            const ok = await copyText(formatParlayTicketText(p, state.stake, state.mode));
            if (ok) {
                btn.textContent = '[COPIED]';
                window.setTimeout(() => { btn.textContent = '[COPY]'; }, 1500);
            }
        });
    });

    wireParlayIntelDrawers(rootEl, crossSportParlays);

    const anchorSlot = rootEl.querySelector('#sandboxAnchorIntelSlot');
    if (anchorSlot && !cachedAnchorIntel) {
        fetchMatchupIntel(anchorPick.game).then(intel => {
            if (mySeq !== sandboxRenderSeq || !anchorSlot.isConnected) return;
            anchorSlot.innerHTML = renderLiveIntelMarkup(intel, anchorPick, { compact: true });
        });
    }

    const altPick = sameSportComparison?.candidate;
    const altSlot = rootEl.querySelector('#sandboxAltIntelSlot');
    if (altPick && altSlot && !getCachedIntel(altPick.gameId)) {
        fetchMatchupIntel(altPick.game).then(intel => {
            if (mySeq !== sandboxRenderSeq || !altSlot.isConnected) return;
            altSlot.innerHTML = renderLiveIntelMarkup(intel, altPick, { compact: true });
        });
    }
}

function renderSameSportUpgradeCard(anchorPick, comp, state, isCasual) {
    if (!comp) {
        return `
            <section class="upgrade-card">
                <p class="terminal-kicker">SAME-SPORT ALTERNATIVE CHECK</p>
                <h3 class="pick-team-name">Only 1 ${escapeHtml(anchorPick.sport)} Game on Active Board</h3>
                <p class="section-sub">Refresh odds when more ${escapeHtml(anchorPick.sport)} matchups open to compare same-sport alternatives.</p>
            </section>
        `;
    }

    const alt = comp.candidate;
    const altScout = buildPickScouting(alt);
    const cachedAltIntel = getCachedIntel(alt.gameId);
    const topBase = comp.currentTopParlay;
    const topAlt = comp.swappedTopParlay;

    return `
        <section class="upgrade-card ${comp.isUpgrade ? 'has-upgrade' : 'is-already-best'}">
            <p class="terminal-kicker">SAME-SPORT ENGINE CHECK (${escapeHtml(anchorPick.sport)})</p>
            <h3 class="upgrade-headline">${escapeHtml(comp.headline)}</h3>
            <p class="section-sub">${escapeHtml(comp.reason)}</p>

            <table class="compare-table" aria-label="Same-sport pick comparison">
                <thead>
                    <tr>
                        <th>METRIC</th>
                        <th>YOUR PICK</th>
                        <th>SAME-SPORT ALT</th>
                    </tr>
                </thead>
                <tbody>
                    <tr>
                        <td>${isCasual ? 'Overall Value Rating' : 'Balanced Upset Score'}</td>
                        <td><strong>${anchorPick.upsetScore.toFixed(1)}/100</strong></td>
                        <td class="${alt.upsetScore > anchorPick.upsetScore ? 'is-good' : ''}"><strong>${alt.upsetScore.toFixed(1)}/100</strong></td>
                    </tr>
                    <tr>
                        <td>Team &amp; FanDuel ML</td>
                        <td>${escapeHtml(anchorPick.teamName)} (${formatAmerican(anchorPick.ml)})</td>
                        <td class="${comp.isUpgrade ? 'is-good' : ''}">${escapeHtml(alt.teamName)} (${formatAmerican(alt.ml)})</td>
                    </tr>
                    <tr>
                        <td>${isCasual ? 'House Cut (Vig)' : 'FanDuel Hold %'}</td>
                        <td>${formatPct(anchorPick.hold)}</td>
                        <td class="${alt.hold < anchorPick.hold ? 'is-good' : 'is-warn'}">${formatPct(alt.hold)}</td>
                    </tr>
                    <tr>
                        <td>${isCasual ? 'Real Win Chance' : 'True Win %'}</td>
                        <td>${formatPct(anchorPick.trueProb)}</td>
                        <td>${formatPct(alt.trueProb)}</td>
                    </tr>
                    <tr>
                        <td>${isCasual ? 'Return Efficiency' : (state.mode === 'bonus' ? 'Solo Bonus Conv.' : 'Solo Cash EV')}</td>
                        <td>${formatPct(anchorPick.metricRate)}</td>
                        <td class="${alt.metricRate > anchorPick.metricRate ? 'is-good' : ''}">${formatPct(alt.metricRate)}</td>
                    </tr>
                    ${(topBase && topAlt) ? `
                        <tr>
                            <td>#1 Cross-Sport Parlay</td>
                            <td>${formatPct(topBase.trueProb)} hit &bull; ${formatMoney(topBase.payout)} (${formatPct(topBase.conversionRate)} conv)</td>
                            <td class="is-cyan"><strong>${formatPct(topAlt.trueProb)} hit</strong> &bull; ${formatMoney(topAlt.payout)} (${formatPct(topAlt.conversionRate)} conv)</td>
                        </tr>
                    ` : ''}
                </tbody>
            </table>

            <div class="scouting-inline">
                <p><strong>Alt Splits:</strong> ${escapeHtml(altScout.teamProfile)}</p>
                <div id="sandboxAltIntelSlot">
                    ${renderLiveIntelMarkup(cachedAltIntel, alt, { compact: true })}
                </div>
            </div>

            <div class="card-footer-actions">
                <button type="button" class="matrix-btn ${comp.isUpgrade ? 'is-primary' : 'is-sm'}" id="swapToUpgradeBtn"
                    data-upgrade-game="${escapeHtml(alt.gameId)}"
                    data-upgrade-side="${escapeHtml(alt.sideKey)}">
                    ${comp.isUpgrade
                        ? `[UPGRADE TO ${escapeHtml(alt.teamName.toUpperCase())} &rarr;]`
                        : `[COMPARE WITH ${escapeHtml(alt.teamName.toUpperCase())} ANYWAY &rarr;]`}
                </button>
            </div>
        </section>
    `;
}
