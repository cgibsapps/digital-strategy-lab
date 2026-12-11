import { escapeHtml, formatAmerican, americanToImpliedProb, formatProbabilityPct } from '../utils/oddsMath.js';

export function renderLiveLinesCard(container, { slateLeague, games, sourceLabel, legCount }) {
    if (!container) return;

    const leagues = [
        { id: 'nfl', label: 'NFL' },
        { id: 'nba', label: 'NBA' },
        { id: 'nhl', label: 'NHL' }
    ];

    const gamesHtml = games.map((g, idx) => `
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
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="liveLinesHead" class="panel-title">2. FanDuel / Matchup Slate (Click to Add Leg)</h2>
            <span class="badge badge-slate">${escapeHtml(sourceLabel)}</span>
        </div>

        <div class="slate-tabs" role="group" aria-label="Odds slate league">
            ${leagues.map(l => `
                <button type="button" class="chip-btn" data-slate="${l.id}" aria-pressed="${slateLeague === l.id ? 'true' : 'false'}">${l.label}</button>
            `).join('')}
        </div>

        <div class="games-list">
            ${gamesHtml}
        </div>
    `;
}
