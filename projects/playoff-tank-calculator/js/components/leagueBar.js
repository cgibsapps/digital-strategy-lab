import { LEAGUES } from '../data/leaguesData.js';
import { escapeHtml, isLeagueInSeason } from '../utils/playoffMath.js';

export function renderLeagueBar(container, { state, teams, sourceLabel, isLive }) {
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

    const sortedTeams = [...teams].sort((a, b) => a.name.localeCompare(b.name));
    const optionsHtml = sortedTeams.map(t => `
        <option value="${escapeHtml(t.name)}" ${t.name === state.selectedTeamName ? 'selected' : ''}>
            ${escapeHtml(t.name)} (${t.wins}-${t.losses}${t.ties ? '-' + t.ties : ''})
        </option>
    `).join('');

    const badgeCls = isLive === true ? 'badge-green' : isLive === false ? 'badge-amber' : 'badge-slate';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="leagueCtrlHead" class="panel-title">1. Pick a Pro League &amp; Team</h2>
            <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;">
                <span class="badge ${badgeCls}">${escapeHtml(sourceLabel)}</span>
                <button type="button" class="btn-ghost" data-action="refresh-standings">Refresh Live</button>
            </div>
        </div>

        <div class="league-pills" role="group" aria-label="North American professional sports leagues">
            ${leagueBtns}
        </div>

        <div class="team-picker-row">
            <div>
                <label class="field-label" for="teamSelect">Select Your Team (${sortedTeams.length} Clubs)</label>
                <select id="teamSelect" class="field-select">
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
