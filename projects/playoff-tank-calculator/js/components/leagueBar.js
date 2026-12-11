import { LEAGUES } from '../data/leaguesData.js';
import { escapeHtml, isLeagueInSeason } from '../utils/playoffMath.js';

export function renderLeagueBar(container, { state, teams, sourceLabel, sourceMode }) {
    if (!container) return;

    const leagueBtns = Object.values(LEAGUES).map(lg => {
        const live = isLeagueInSeason(lg);
        return `
            <button type="button" class="chip-btn league-pill" data-league="${escapeHtml(lg.id)}" aria-pressed="${state.leagueId === lg.id ? 'true' : 'false'}">
                <span class="live-dot ${live ? '' : 'off'}" aria-hidden="true"></span>
                <span>${escapeHtml(lg.label)}</span>
            </button>
        `;
    }).join('');

    const isLoading = sourceMode === 'loading';
    const isLive = sourceMode === 'live';

    const bannerCls = isLive ? 'is-live' : isLoading ? 'is-loading' : 'is-fallback';
    const pillCls = isLive ? 'badge-green' : isLoading ? 'badge-blue' : 'badge-amber';
    const pillText = isLive ? 'LIVE API DATA' : isLoading ? 'LOADING LIVE API' : 'HARDCODED FALLBACK';
    const bannerCopy = isLive
        ? `Showing real-time standings loaded from ${sourceLabel}.`
        : isLoading
            ? `Fetching current live ESPN standings for ${(LEAGUES[state.leagueId] || LEAGUES.nfl).label}...`
            : `Live ESPN feed could not be reached right now — displaying hardcoded sample records so you can still test the calculator.`;

    const sortedTeams = [...teams].sort((a, b) => a.name.localeCompare(b.name));
    const optionsHtml = isLoading || !sortedTeams.length
        ? '<option value="">Loading current team records...</option>'
        : sortedTeams.map(t => `
            <option value="${escapeHtml(t.name)}" ${t.name === state.selectedTeamName ? 'selected' : ''}>
                ${escapeHtml(t.name)} (${t.wins}-${t.losses}${t.ties ? '-' + t.ties : ''})
            </option>
        `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="leagueCtrlHead" class="panel-title">1. Pick a Pro League &amp; Team</h2>
            <button type="button" class="btn-ghost" data-action="refresh-standings" ${isLoading ? 'disabled' : ''}>Refresh Live Standings</button>
        </div>

        <div class="data-status-banner ${bannerCls}" role="status">
            <div class="data-status-main">
                <span class="badge ${pillCls}">${pillText}</span>
                <span>${escapeHtml(bannerCopy)}</span>
            </div>
        </div>

        <div class="league-pills" role="group" aria-label="North American professional sports leagues">
            ${leagueBtns}
        </div>

        <div class="team-picker-row">
            <div>
                <label class="field-label" for="teamSelect">Select Your Team ${sortedTeams.length ? `(${sortedTeams.length} Clubs)` : ''}</label>
                <select id="teamSelect" class="field-select" ${isLoading || !sortedTeams.length ? 'disabled' : ''}>
                    ${optionsHtml}
                </select>
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);padding-bottom:0.35rem;">
                <span class="live-dot" aria-hidden="true"></span> Green dot = Currently in-season &nbsp;|&nbsp;
                <span class="live-dot off" aria-hidden="true"></span> Gray dot = Offseason
            </div>
        </div>
    `;
}
