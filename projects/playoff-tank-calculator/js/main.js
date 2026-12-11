import { LEAGUES } from './data/leaguesData.js';
import { fetchLeagueStandings } from './services/sportsService.js';
import { analyzeTeamPaths, buildStretchReport, copyToClipboard } from './utils/playoffMath.js';
import { renderLeagueBar } from './components/leagueBar.js';
import { renderTeamDashboard } from './components/teamDashboard.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialLeague = LEAGUES[params.get('league')] ? params.get('league') : 'nfl';

const state = {
    leagueId: initialLeague,
    selectedTeamName: '',
    simulateOffseason: false,
    simResults: []
};

let currentTeams = [];
let currentSourceLabel = 'Loading live ESPN standings...';
let currentSourceMode = 'loading';
let loadToken = 0;

const dom = {
    leagueRoot: document.getElementById('leagueBarRoot'),
    dashRoot: document.getElementById('teamDashboardRoot')
};

function renderAll() {
    if (currentTeams.length && !currentTeams.some(t => t.name === state.selectedTeamName)) {
        const preferred = state.leagueId === 'nfl'
            ? currentTeams.find(t => t.abbr === 'WAS') || currentTeams[0]
            : currentTeams[0];
        state.selectedTeamName = preferred ? preferred.name : '';
    }
    renderLeagueBar(dom.leagueRoot, {
        state,
        teams: currentTeams,
        sourceLabel: currentSourceLabel,
        sourceMode: currentSourceMode
    });
    renderTeamDashboard(dom.dashRoot, {
        state,
        teams: currentTeams,
        sourceLabel: currentSourceLabel,
        sourceMode: currentSourceMode
    });
}

async function loadLeague(leagueId, { forceRefresh = false } = {}) {
    state.leagueId = leagueId;
    if (!forceRefresh) {
        state.simulateOffseason = false;
        state.simResults = [];
        currentTeams = [];
    }
    currentSourceLabel = 'Fetching live ESPN standings...';
    currentSourceMode = 'loading';
    renderAll();

    const myToken = ++loadToken;
    const loaded = await fetchLeagueStandings(leagueId, { forceRefresh });
    if (myToken !== loadToken || state.leagueId !== leagueId) return;

    currentTeams = loaded.teams;
    currentSourceLabel = loaded.sourceLabel;
    currentSourceMode = loaded.sourceMode;
    renderAll();
}

dom.leagueRoot.addEventListener('click', (e) => {
    const lBtn = e.target.closest('[data-league]');
    if (lBtn && LEAGUES[lBtn.dataset.league]) {
        loadLeague(lBtn.dataset.league);
        return;
    }

    if (e.target.closest('[data-action="refresh-standings"]')) {
        loadLeague(state.leagueId, { forceRefresh: true });
    }
});

dom.leagueRoot.addEventListener('change', (e) => {
    if (e.target.id !== 'teamSelect') return;
    state.selectedTeamName = e.target.value;
    state.simResults = [];
    renderAll();
});

dom.dashRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="toggle-offseason-sim"]')) {
        state.simulateOffseason = !state.simulateOffseason;
        state.simResults = [];
        renderAll();
        return;
    }

    const gBtn = e.target.closest('[data-game-idx]');
    if (gBtn) {
        const idx = Number(gBtn.dataset.gameIdx);
        const cur = state.simResults[idx] || '';
        state.simResults[idx] = cur === '' ? 'W' : cur === 'W' ? 'L' : '';
        renderAll();
        return;
    }

    const presetBtn = e.target.closest('[data-sim-preset]');
    if (presetBtn) {
        const preset = presetBtn.dataset.simPreset;
        if (preset === 'clear') {
            state.simResults = [];
        } else {
            const val = preset === 'winout' ? 'W' : 'L';
            state.simResults = Array(8).fill(val);
        }
        renderAll();
        return;
    }

    const copyBtn = e.target.closest('#copyStretchBtn');
    if (copyBtn) {
        const cfg = LEAGUES[state.leagueId] || LEAGUES.nfl;
        const team = currentTeams.find(t => t.name === state.selectedTeamName) || currentTeams[0];
        if (!team) return;
        const analysis = analyzeTeamPaths(cfg, currentTeams, team, state.simResults);
        copyToClipboard(buildStretchReport(cfg, team, analysis, currentSourceLabel), copyBtn, 'Copy Stretch-Run Report');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => loadLeague(initialLeague), { once: true });
} else {
    loadLeague(initialLeague);
}
