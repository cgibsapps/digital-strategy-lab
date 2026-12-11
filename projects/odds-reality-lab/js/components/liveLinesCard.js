import {
    escapeHtml,
    formatAmerican,
    americanToImpliedProb,
    calculateTwoWayNoVig,
    formatProbabilityPct
} from '../utils/oddsMath.js';

export function renderLiveLinesCard(container, { slateLeague, games, sourceLabel, sourceMode, legCount, inspectedGameIdx = 0 }) {
    if (!container) return;

    const leagues = [
        { id: 'nfl', label: 'NFL' },
        { id: 'nba', label: 'NBA' },
        { id: 'nhl', label: 'NHL' }
    ];

    const isLoading = sourceMode === 'loading';
    const isLive = sourceMode === 'live';

    const bannerCls = isLive ? 'is-live' : isLoading ? 'is-loading' : 'is-fallback';
    const pillCls = isLive ? 'badge-green' : isLoading ? 'badge-blue' : 'badge-amber';
    const pillText = isLive ? 'LIVE ODDS API' : isLoading ? 'LOADING LINES' : 'HARDCODED SAMPLE';
    const bannerCopy = isLive
        ? `Live pre-match lines from ${sourceLabel}.`
        : isLoading
            ? `Checking live FanDuel & ESPN odds for ${slateLeague.toUpperCase()}...`
            : `Showing hardcoded sample matchups because no live odds feed responded for ${slateLeague.toUpperCase()}.`;

    let noVigHtml = '';
    if (!isLoading && games.length > 0) {
        const safeIdx = Math.max(0, Math.min(games.length - 1, inspectedGameIdx));
        const g = games[safeIdx];
        const nv = calculateTwoWayNoVig(g.awayOdds, g.homeOdds);
        noVigHtml = `
            <div class="novig-box" aria-label="Exact two-way no-vig fair line inspector">
                <div class="novig-head">
                    <span class="novig-title">Exact Two-Way No-Vig Fair Line</span>
                    <span class="badge badge-amber">Real Book Hold: ${nv.holdPct.toFixed(2)}% (Sum: ${nv.totalImpPct.toFixed(1)}%)</span>
                </div>
                <div class="novig-grid">
                    <div class="novig-side">
                        <div class="novig-team">${escapeHtml(g.awayTeam)}</div>
                        <div class="novig-line">Book Line: ${formatAmerican(g.awayOdds)} (${formatProbabilityPct(nv.awayImp)})</div>
                        <div class="novig-fair">True Fair Line: ${formatAmerican(nv.awayFairOdds)} (${formatProbabilityPct(nv.awayFairProb)})</div>
                    </div>
                    <div class="novig-side">
                        <div class="novig-team">${escapeHtml(g.homeTeam)}</div>
                        <div class="novig-line">Book Line: ${formatAmerican(g.homeOdds)} (${formatProbabilityPct(nv.homeImp)})</div>
                        <div class="novig-fair">True Fair Line: ${formatAmerican(nv.homeFairOdds)} (${formatProbabilityPct(nv.homeFairProb)})</div>
                    </div>
                </div>
            </div>
        `;
    }

    const bodyHtml = isLoading
        ? `<div class="loading-state-box">Fetching current ${escapeHtml(slateLeague.toUpperCase())} pre-match lines...</div>`
        : `<div class="games-list">
            ${games.map((g, idx) => `
                <div class="line-card">
                    <div class="line-matchup">
                        <span>${escapeHtml(g.matchup)}</span>
                        <div style="display:flex;align-items:center;gap:0.4rem;">
                            ${g.spreadLabel ? `<span style="font-size:0.71rem;color:var(--text-muted);font-weight:600;">${escapeHtml(g.spreadLabel)}</span>` : ''}
                            <button type="button" class="inspect-vig-btn" data-inspect-game="${idx}" aria-pressed="${idx === inspectedGameIdx ? 'true' : 'false'}">Fair Line</button>
                        </div>
                    </div>
                    <div class="line-sides">
                        <button type="button" class="side-btn" data-add-game="${idx}" data-side="away" ${legCount >= 25 ? 'disabled' : ''}>
                            <span><strong>${escapeHtml(g.awayTeam)}</strong> (${formatProbabilityPct(americanToImpliedProb(g.awayOdds))})</span>
                            <span class="badge ${g.awayOdds < 0 ? 'badge-blue' : 'badge-amber'}">${formatAmerican(g.awayOdds)} +</span>
                        </button>
                        <button type="button" class="side-btn" data-add-game="${idx}" data-side="home" ${legCount >= 25 ? 'disabled' : ''}>
                            <span><strong>${escapeHtml(g.homeTeam)}</strong> (${formatProbabilityPct(americanToImpliedProb(g.homeOdds))})</span>
                            <span class="badge ${g.homeOdds < 0 ? 'badge-blue' : 'badge-amber'}">${formatAmerican(g.homeOdds)} +</span>
                        </button>
                    </div>
                </div>
            `).join('')}
        </div>`;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="liveLinesHead" class="panel-title">2. FanDuel / Matchup Slate (Click to Add Leg)</h2>
            <button type="button" class="btn-ghost" data-action="refresh-odds" ${isLoading ? 'disabled' : ''}>Refresh Lines</button>
        </div>

        <div class="data-status-banner ${bannerCls}" role="status">
            <div class="data-status-main">
                <span class="badge ${pillCls}">${pillText}</span>
                <span>${escapeHtml(bannerCopy)}</span>
            </div>
        </div>

        <div class="slate-tabs" role="group" aria-label="Odds slate league">
            ${leagues.map(l => `
                <button type="button" class="chip-btn" data-slate="${l.id}" aria-pressed="${slateLeague === l.id ? 'true' : 'false'}">${l.label}</button>
            `).join('')}
        </div>

        ${noVigHtml}
        ${bodyHtml}

        <p class="section-disclaimer">
            <strong>Hypothetical Reference Only &mdash; No Sportsbook Affiliation:</strong> Matchup lines are shown strictly to illustrate how sportsbooks build a house cut (&ldquo;vig&rdquo;) into real odds, not as picks or endorsements. Need help with gambling? Call or text <a href="tel:18004262537">1-800-GAMBLER</a>.
        </p>
    `;
}
