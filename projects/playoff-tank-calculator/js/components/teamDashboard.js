import { LEAGUES } from '../data/leaguesData.js';
import { escapeHtml, isLeagueInSeason, computeTeamScore, analyzeTeamPaths } from '../utils/playoffMath.js';

export function renderTeamDashboard(container, { state, teams, sourceLabel, sourceMode }) {
    if (!container) return;
    const cfg = LEAGUES[state.leagueId] || LEAGUES.nfl;

    if (sourceMode === 'loading' || !teams.length) {
        container.innerHTML = `
            <div class="panel-title-row">
                <h2 id="teamDashHead" class="panel-title">2. Live Playoff &amp; Draft Math</h2>
                <span class="badge badge-blue">Fetching Live Standings...</span>
            </div>
            <div class="loading-state-box">
                Loading real-time <strong>${escapeHtml(cfg.fullName)}</strong> standings from ESPN so your team&rsquo;s current record and cut-line are accurate...
            </div>
        `;
        return;
    }

    const team = teams.find(t => t.name === state.selectedTeamName) || teams[0];
    if (!team) return;

    const liveSeason = isLeagueInSeason(cfg);

    if (!liveSeason && !state.simulateOffseason) {
        container.innerHTML = `
            <div class="panel-title-row">
                <h2 id="teamDashHead" class="panel-title">2. ${escapeHtml(team.name)} (${escapeHtml(cfg.label)})</h2>
                <span class="badge badge-amber">Currently Offseason</span>
            </div>

            <div class="offseason-banner">
                <span class="badge badge-amber">League Not Currently In Season</span>
                <h3>${escapeHtml(cfg.fullName)} Is Currently in Its Offseason</h3>
                <p>
                    The <strong>${escapeHtml(cfg.label)}</strong> regular season is not live right now&mdash;play resumes in <strong>${escapeHtml(cfg.nextSeasonLabel)}</strong>. Once games begin, this dashboard tracks live standings, remaining-game playoff math, and draft priority automatically.
                </p>
                <p style="font-size:0.82rem;color:var(--text-muted);margin-bottom:0.9rem;">
                    <strong>League Format Note:</strong> ${escapeHtml(cfg.draftNote)}
                </p>
                <button type="button" class="btn-primary" data-action="toggle-offseason-sim">Simulate Mid-Season Stretch for ${escapeHtml(team.name)}</button>
            </div>
        `;
        return;
    }

    const analysis = analyzeTeamPaths(cfg, teams, team, state.simResults);
    const recStr = cfg.usesPoints
        ? `${analysis.projectedTeam.wins}-${analysis.projectedTeam.losses}-${analysis.projectedTeam.ties} (${computeTeamScore(analysis.projectedTeam, cfg)} pts)`
        : `${analysis.projectedTeam.wins}-${analysis.projectedTeam.losses}${analysis.projectedTeam.ties ? '-' + analysis.projectedTeam.ties : ''}`;

    const playoffBadgeCls = analysis.playoffStatus === 'in' ? 'badge-green' : analysis.playoffStatus === 'bubble' ? 'badge-amber' : 'badge-red';
    const simCount = Math.min(analysis.gamesLeft, 8);

    const gameBtns = Array.from({ length: simCount }, (_, idx) => {
        const res = state.simResults[idx] || 'PENDING';
        const cls = res === 'W' ? 'is-win' : res === 'L' ? 'is-loss' : '';
        const label = res === 'W' ? 'WIN (W)' : res === 'L' ? 'LOSS (L)' : 'Click: W / L';
        return `
            <button type="button" class="game-toggle ${cls}" data-game-idx="${idx}">
                <span class="game-num">Next Game ${idx + 1}</span>
                <span class="game-res">${label}</span>
            </button>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="teamDashHead" class="panel-title">2. Live Playoff &amp; Draft Math</h2>
            <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
                <span class="badge ${sourceMode === 'live' ? 'badge-green' : 'badge-amber'}">
                    ${sourceMode === 'live' ? 'Live Standings' : 'Hardcoded Sample Records'}
                </span>
                ${!liveSeason ? '<button type="button" class="btn-ghost" data-action="toggle-offseason-sim">Return to Offseason Notice</button>' : ''}
                <button type="button" class="btn-primary" id="copyStretchBtn">Copy Stretch-Run Report</button>
            </div>
        </div>

        ${!liveSeason ? `
            <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:8px;padding:0.65rem 0.9rem;margin-bottom:1rem;font-size:0.81rem;color:#1e3a8a;">
                <strong>Offseason Simulation Mode Active:</strong> Previewing a realistic ${escapeHtml(cfg.label)} stretch run (${escapeHtml(cfg.nextSeasonLabel)} starts the next live season).
            </div>
        ` : ''}

        <div class="team-hero">
            <div>
                <p class="team-eyebrow">${escapeHtml(cfg.fullName)} &bull; ${escapeHtml(team.conference)}</p>
                <h3 class="team-name">${escapeHtml(team.name)}</h3>
                <p class="team-rec">
                    ${analysis.simCount > 0 ? 'Simulated' : 'Current'} Record: <strong>${escapeHtml(recStr)}</strong> &bull;
                    ${analysis.projRemaining} regular-season game(s) left
                </p>
            </div>
            <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                <span class="badge ${playoffBadgeCls}">${escapeHtml(analysis.playoffBadge)}</span>
                <span class="badge badge-blue">${escapeHtml(analysis.tankBadge)}</span>
            </div>
        </div>

        <div class="paths-grid">
            <article class="path-card playoff ${escapeHtml(analysis.playoffStatus)}">
                <span class="badge ${playoffBadgeCls}">Playoff Path</span>
                <h3>${escapeHtml(analysis.playoffHeadline)}</h3>
                <p>${escapeHtml(analysis.playoffAdvice)}</p>
                <div class="path-stats">
                    <span><strong>Cut-Line Team:</strong> ${escapeHtml(analysis.cutTeam.name)} (${analysis.cutTeam.wins}-${analysis.cutTeam.losses})</span>
                    <span><strong>Playoff Spots:</strong> Top ${cfg.playoffSpotsPerConf}</span>
                </div>
            </article>

            <article class="path-card tank">
                <span class="badge badge-blue">${cfg.draftType === 'no-draft' ? 'Rebuild & Waiver Priority' : '#1 Draft Pick / Tank Path'}</span>
                <h3>${escapeHtml(analysis.tankHeadline)}</h3>
                <p>${escapeHtml(analysis.tankAdvice)}</p>
                <div class="path-stats">
                    <span><strong>Current Bottom Club:</strong> ${escapeHtml(analysis.worstTeam.name)} (${analysis.worstTeam.wins}-${analysis.worstTeam.losses})</span>
                    <span><strong>League Draft Rank:</strong> #${analysis.draftPos}</span>
                </div>
            </article>
        </div>

        <div class="sim-box">
            <div class="sim-head">
                <div>
                    <strong style="font-size:0.88rem;color:var(--text-primary);">Interactive Stretch-Run Simulator (Next ${simCount} Games)</strong>
                    <div style="font-size:0.76rem;color:var(--text-muted);">Click any upcoming game to cycle Pending &rarr; Win &rarr; Loss and watch both paths recalculate.</div>
                </div>
                <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                    <button type="button" class="chip-btn" data-sim-preset="winout">Win Out</button>
                    <button type="button" class="chip-btn" data-sim-preset="tank">Full Tank</button>
                    <button type="button" class="btn-ghost" data-sim-preset="clear">Clear Sim</button>
                </div>
            </div>
            <div class="games-grid">
                ${gameBtns || '<p style="font-size:0.82rem;color:var(--text-muted);margin:0;">Regular season complete for this club.</p>'}
            </div>
        </div>
    `;
}
