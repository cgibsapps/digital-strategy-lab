import {
    normalizeAmericanOdds,
    americanToImpliedProb,
    calculateParlay,
    buildRealityReport,
    copyToClipboard
} from './utils/oddsMath.js';
import { fetchLeagueOdds } from './services/oddsService.js';
import { renderSingleOddsCard } from './components/singleOddsCard.js';
import { renderLiveLinesCard } from './components/liveLinesCard.js';
import { renderParlayLab } from './components/parlayLab.js';
import { renderLotteryScale } from './components/lotteryScale.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    singleOdds: normalizeAmericanOdds(params.get('odds') || -150),
    stake: 20,
    slateLeague: 'nfl',
    legs: [
        { label: 'Eagles ML', odds: -190 },
        { label: 'Lions ML', odds: -135 },
        { label: 'Commanders Underdog', odds: 160 }
    ]
};

let slateGames = [];
let slateSourceLabel = 'Checking FanDuel / ESPN feed...';
let slateSourceMode = 'loading';
let slateToken = 0;

const dom = {
    singleRoot: document.getElementById('singleOddsRoot'),
    liveRoot: document.getElementById('liveLinesRoot'),
    parlayRoot: document.getElementById('parlayLabRoot'),
    lotteryRoot: document.getElementById('lotteryScaleRoot')
};

function renderAll() {
    const parlay = calculateParlay(state.legs, state.stake);
    renderSingleOddsCard(dom.singleRoot, state);
    renderLiveLinesCard(dom.liveRoot, {
        slateLeague: state.slateLeague,
        games: slateGames,
        sourceLabel: slateSourceLabel,
        sourceMode: slateSourceMode,
        legCount: state.legs.length
    });
    renderParlayLab(dom.parlayRoot, { state, parlay });

    const useParlay = state.legs.length >= 2;
    const activeProb = useParlay ? parlay.trueFairProb : americanToImpliedProb(state.singleOdds);
    const activeLabel = useParlay ? `Your ${state.legs.length}-Leg Parlay` : `Single Pick (${state.singleOdds > 0 ? '+' : ''}${state.singleOdds})`;
    const singleComp = calculateParlay([{ label: 'Single', odds: state.singleOdds }], state.stake);

    renderLotteryScale(dom.lotteryRoot, {
        activeProb,
        activeLabel,
        closestId: useParlay ? parlay.closestBenchmark.id : singleComp.closestBenchmark.id
    });
}

async function loadSlate(leagueId, { forceRefresh = false } = {}) {
    state.slateLeague = leagueId;
    slateSourceLabel = 'Checking FanDuel / ESPN feed...';
    slateSourceMode = 'loading';
    if (!forceRefresh) {
        slateGames = [];
    }
    renderAll();

    const myToken = ++slateToken;
    const loaded = await fetchLeagueOdds(leagueId, { forceRefresh });
    if (myToken !== slateToken || state.slateLeague !== leagueId) return;

    slateGames = loaded.games;
    slateSourceLabel = loaded.sourceLabel;
    slateSourceMode = loaded.sourceMode;
    renderAll();
}

function addLeg(label, odds) {
    if (state.legs.length >= 25) return;
    state.legs.push({ label, odds: normalizeAmericanOdds(odds) });
    renderAll();
}

dom.singleRoot.addEventListener('input', (e) => {
    if (e.target.id === 'singleOddsRange') {
        state.singleOdds = normalizeAmericanOdds(e.target.value);
        renderAll();
        return;
    }
    if (e.target.id === 'stakeInput') {
        state.stake = Math.max(1, Math.min(10000, Number(e.target.value) || 20));
        renderAll();
    }
});

dom.singleRoot.addEventListener('click', (e) => {
    const qBtn = e.target.closest('[data-quick-odds]');
    if (qBtn) {
        state.singleOdds = normalizeAmericanOdds(qBtn.dataset.quickOdds);
        renderAll();
        return;
    }
    if (e.target.closest('[data-action="add-single-to-parlay"]')) {
        addLeg('Custom Pick', state.singleOdds);
    }
});

dom.liveRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="refresh-odds"]')) {
        loadSlate(state.slateLeague, { forceRefresh: true });
        return;
    }

    const sBtn = e.target.closest('[data-slate]');
    if (sBtn) {
        loadSlate(sBtn.dataset.slate);
        return;
    }
    const gBtn = e.target.closest('[data-add-game]');
    if (gBtn) {
        const game = slateGames[Number(gBtn.dataset.addGame)];
        if (!game) return;
        const side = gBtn.dataset.side;
        const teamName = side === 'home' ? game.homeTeam : game.awayTeam;
        const odds = side === 'home' ? game.homeOdds : game.awayOdds;
        state.singleOdds = normalizeAmericanOdds(odds);
        addLeg(`${teamName} ML`, odds);
    }
});

dom.parlayRoot.addEventListener('click', (e) => {
    const remBtn = e.target.closest('[data-remove-leg]');
    if (remBtn) {
        state.legs.splice(Number(remBtn.dataset.removeLeg), 1);
        renderAll();
        return;
    }

    const addQuick = e.target.closest('[data-add-quick]');
    if (addQuick) {
        const val = Number(addQuick.dataset.addQuick);
        const lbl = val <= -300 ? 'Heavy Favorite' : val < 0 ? 'Coin-Flip Line' : 'Underdog Shot';
        addLeg(lbl, val);
        return;
    }

    const presetBtn = e.target.closest('[data-parlay-preset]');
    if (presetBtn) {
        const p = presetBtn.dataset.parlayPreset;
        if (p === 'clear') {
            state.legs = [];
        } else if (p === 'fav5') {
            state.legs = Array.from({ length: 5 }, (_, i) => ({ label: `Favorite Leg #${i + 1}`, odds: -250 }));
        } else if (p === 'mixed10') {
            const mix = [-300, -180, -110, -110, 120, -220, 155, -140, 210, -110];
            state.legs = mix.map((o, i) => ({ label: `Mixed Leg #${i + 1}`, odds: o }));
        } else if (p === 'lotto25') {
            const pattern = [-110, -135, 115, -200, 150];
            state.legs = Array.from({ length: 25 }, (_, i) => ({
                label: `Longshot Leg #${i + 1}`,
                odds: pattern[i % pattern.length]
            }));
        }
        renderAll();
        return;
    }

    const copyBtn = e.target.closest('#copyOddsReportBtn');
    if (copyBtn) {
        const parlay = calculateParlay(state.legs, state.stake);
        copyToClipboard(
            buildRealityReport({ singleOdds: state.singleOdds, stake: state.stake, legs: state.legs, parlay }),
            copyBtn,
            'Copy Odds & Parlay Reality Report'
        );
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => loadSlate('nfl'), { once: true });
} else {
    loadSlate('nfl');
}
