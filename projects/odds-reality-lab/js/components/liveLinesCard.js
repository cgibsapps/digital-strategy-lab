import { escapeHtml, formatAmerican, americanToImpliedProb, formatProbabilityPct } from '../utils/oddsMath.js';

export function renderLiveLinesCard(container, { slateLeague, games, sourceLabel, sourceMode, legCount }) {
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

    const bodyHtml = isLoading
        ? `<div class="loading-state-box">Fetching current ${escapeHtml(slateLeague.toUpperCase())} pre-match lines...</div>`
        : `<div class="games-list">
            ${games.map((g, idx) => `
                <div class="line-card">
                    <div class="line-matchup">
                        <span>${escapeHtml(g.matchup)}</span>
                        ${g.spreadLabel ? `<span style="font-size:0.72rem;color:var(--text-muted);font-weight:600;">${escapeHtml(g.spreadLabel)}</span>` : ''}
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

        ${bodyHtml}
    `;
}
