import { formatAmerican, formatMoney, formatPct } from '../utils/mathEngine.js';
import { analyzeCustomMatchup } from '../utils/parlayBuilder.js';
import { buildPickScouting } from '../utils/scoutingEngine.js';
import { escapeHtml, copyText, formatParlayTicketText } from '../utils/domHelpers.js';
import { renderParlayCard } from './parlayLab.js';

export function renderMatchupSandbox(rootEl, games, state, callbacks) {
    if (!rootEl || !games.length) return;

    const sports = ['ALL', ...Array.from(new Set(games.map(g => g.sport)))];
    const filteredGames = state.sandboxSport === 'ALL'
        ? games
        : games.filter(g => g.sport === state.sandboxSport);

    const activeGame = filteredGames.find(g => g.id === state.sandboxGameId) || filteredGames[0] || games[0];
    const validSide = (state.sandboxSide === 'draw' && !activeGame.isThreeWay) ? 'away' : state.sandboxSide;

    const analysis = analyzeCustomMatchup(games, activeGame.id, validSide, {
        stake: state.stake,
        mode: state.mode,
        legCount: state.legCount,
        balanceBeta: state.balanceBeta,
        excludeTraps: true
    });

    if (!analysis) return;

    const { anchorPick, crossSportParlays, sameSportComparison } = analysis;
    const anchorScout = buildPickScouting(anchorPick);

    rootEl.innerHTML = `
        <div class="section-header-row">
            <div>
                <p class="terminal-kicker">MODULE_03 // CUSTOM MATCHUP AUDITOR &amp; SAME-SPORT SWAP ADVISOR</p>
                <h2 class="section-title">Pick Your Own Matchup &rarr; Cross-Sport Pairings + Same-Sport Upgrade</h2>
                <p class="section-sub">
                    Select any game and side you like. The engine audits its real vig &amp; Power-Devig probability, builds optimal cross-sport ${state.legCount}-leg parlays around it, and checks if a statistically stronger play exists in the same sport.
                </p>
            </div>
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
                        ${[2, 3, 4, 5, 6].map(k => `
                            <button type="button" class="matrix-pill ${state.legCount === k ? 'is-active' : ''}" data-sandbox-legs="${k}">${k}L</button>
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
        </div>

        <div class="sandbox-split-grid">
            <section class="audit-card ${anchorPick.isTrapLongshot ? 'is-trap' : ''}">
                <p class="terminal-kicker">YOUR SELECTED ANCHOR PICK</p>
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
                        <span class="metric-lbl">TRUE WIN %</span>
                        <strong class="metric-val">${formatPct(anchorPick.trueProb)}</strong>
                    </div>
                    <div class="metric-cell">
                        <span class="metric-lbl">HOLD / VIG</span>
                        <strong class="metric-val ${anchorPick.vigGrade === 'GREAT' ? 'is-good' : (anchorPick.vigGrade === 'OK' ? 'is-warn' : 'is-danger')}">${formatPct(anchorPick.hold)}</strong>
                    </div>
                    <div class="metric-cell">
                        <span class="metric-lbl">${state.mode === 'bonus' ? 'BONUS CONV.' : 'CASH EV'}</span>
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
                    <p><strong>Team &amp; Form:</strong> ${escapeHtml(anchorScout.teamProfile)} ${escapeHtml(anchorScout.oppProfile)}</p>
                    <p><strong>Tendency:</strong> ${escapeHtml(anchorScout.tendency)}</p>
                    <p><strong>Math &amp; Upset Thesis:</strong> ${escapeHtml(anchorScout.upsetThesis)}</p>
                </div>
            </section>

            ${renderSameSportUpgradeCard(anchorPick, sameSportComparison, state)}
        </div>

        <section class="sandbox-parlays-section">
            <h3 class="sub-section-title">&gt; BEST CROSS-SPORT ${state.legCount}-LEG PARLAYS BUILT AROUND ${escapeHtml(anchorPick.teamName.toUpperCase())}</h3>
            <p class="section-sub">Every partner leg below is pulled strictly from <strong>other sports</strong> (excluding ${escapeHtml(anchorPick.sport)}) to maximize independence and balance probability with payout.</p>

            ${crossSportParlays.length === 0 ? `
                <div class="empty-state">
                    <p>&gt; Not enough clean games in other sports to fill a ${state.legCount}-leg cross-sport ticket right now. Try a smaller leg count.</p>
                </div>
            ` : `
                <div class="parlay-card-list">
                    ${crossSportParlays.map((p, idx) => renderParlayCard(p, idx + 1, state, `ANCHOR: ${anchorPick.teamName}`)).join('')}
                </div>
            `}
        </section>
    `;

    // Wire Sandbox controls
    rootEl.querySelector('#sandboxSportFilter')?.addEventListener('change', (e) => {
        const nextSport = e.target.value;
        const firstMatch = nextSport === 'ALL' ? games[0] : (games.find(g => g.sport === nextSport) || games[0]);
        const defaultSide = firstMatch.odds.away >= firstMatch.odds.home ? 'away' : 'home';
        callbacks.onChangeSandbox({
            sandboxSport: nextSport,
            sandboxGameId: firstMatch.id,
            sandboxSide: defaultSide
        });
    });

    rootEl.querySelector('#sandboxGameSelect')?.addEventListener('change', (e) => {
        const g = games.find(x => x.id === e.target.value);
        const defaultSide = g && g.odds.away >= g.odds.home ? 'away' : 'home';
        callbacks.onChangeSandbox({
            sandboxGameId: e.target.value,
            sandboxSide: defaultSide
        });
    });

    rootEl.querySelectorAll('[data-sandbox-side]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onChangeSandbox({ sandboxSide: btn.dataset.sandboxSide });
        });
    });

    rootEl.querySelectorAll('[data-sandbox-legs]').forEach(btn => {
        btn.addEventListener('click', () => {
            callbacks.onChangeLegCount(Number(btn.dataset.sandboxLegs));
        });
    });

    rootEl.querySelector('#swapToUpgradeBtn')?.addEventListener('click', (e) => {
        callbacks.onChangeSandbox({
            sandboxGameId: e.target.dataset.upgradeGame,
            sandboxSide: e.target.dataset.upgradeSide
        });
    });

    rootEl.querySelectorAll('[data-copy-parlay-idx]').forEach(btn => {
        btn.addEventListener('click', async () => {
            const p = crossSportParlays[Number(btn.dataset.copyParlayIdx)];
            if (!p) return;
            const ok = await copyText(formatParlayTicketText(p, state.stake, state.mode));
            if (ok) {
                btn.textContent = '[COPIED]';
                window.setTimeout(() => { btn.textContent = '[COPY TICKET]'; }, 1600);
            }
        });
    });
}

function renderSameSportUpgradeCard(anchorPick, comp, state) {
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
    const topBase = comp.currentTopParlay;
    const topAlt = comp.swappedTopParlay;

    return `
        <section class="upgrade-card ${comp.isUpgrade ? 'has-upgrade' : 'is-already-best'}">
            <p class="terminal-kicker">SAME-SPORT ENGINE RECOMMENDATION (${escapeHtml(anchorPick.sport)})</p>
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
                        <td>Team &amp; FanDuel ML</td>
                        <td>${escapeHtml(anchorPick.teamName)} (${formatAmerican(anchorPick.ml)})</td>
                        <td class="is-good">${escapeHtml(alt.teamName)} (${formatAmerican(alt.ml)})</td>
                    </tr>
                    <tr>
                        <td>FanDuel Hold %</td>
                        <td>${formatPct(anchorPick.hold)}</td>
                        <td class="${alt.hold <= anchorPick.hold ? 'is-good' : 'is-warn'}">${formatPct(alt.hold)}</td>
                    </tr>
                    <tr>
                        <td>Power-Devig True Win %</td>
                        <td>${formatPct(anchorPick.trueProb)}</td>
                        <td>${formatPct(alt.trueProb)}</td>
                    </tr>
                    <tr>
                        <td>${state.mode === 'bonus' ? 'Solo Bonus Conv.' : 'Solo Cash EV'}</td>
                        <td>${formatPct(anchorPick.metricRate)}</td>
                        <td class="${alt.metricRate >= anchorPick.metricRate ? 'is-good' : ''}">${formatPct(alt.metricRate)}</td>
                    </tr>
                    ${(topBase && topAlt) ? `
                        <tr>
                            <td>#1 Cross-Sport Parlay</td>
                            <td>${formatPct(topBase.conversionRate)} (${formatMoney(topBase.payout)} pay)</td>
                            <td class="is-cyan"><strong>${formatPct(topAlt.conversionRate)}</strong> (${formatMoney(topAlt.payout)} pay)</td>
                        </tr>
                    ` : ''}
                </tbody>
            </table>

            <div class="scouting-inline">
                <p><strong>Alt Team Scouting:</strong> ${escapeHtml(altScout.teamProfile)} ${escapeHtml(altScout.upsetThesis)}</p>
            </div>

            <div class="card-footer-actions">
                <button type="button" class="matrix-btn is-primary" id="swapToUpgradeBtn"
                    data-upgrade-game="${escapeHtml(alt.gameId)}"
                    data-upgrade-side="${escapeHtml(alt.sideKey)}">
                    [SWAP SANDBOX TO ${escapeHtml(alt.teamName.toUpperCase())} &rarr;]
                </button>
            </div>
        </section>
    `;
}
