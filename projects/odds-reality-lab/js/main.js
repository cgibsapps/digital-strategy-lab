import {
    normalizeAmericanOdds,
    americanToImpliedProb,
    calculateParlay,
    runMonteCarlo100,
    buildSaferSlateParlay,
    buildRealityReport,
    copyToClipboard
} from './utils/oddsMath.js';
import { fetchLeagueOdds } from './services/oddsService.js';
import {
    renderSingleOddsCard,
    updateSingleOddsCard,
    sliderValToOdds
} from './components/singleOddsCard.js';
import { renderLiveLinesCard } from './components/liveLinesCard.js';
import { renderParlayLab } from './components/parlayLab.js';
import { renderParlayInsights } from './components/parlayInsights.js';
import { renderLotteryScale } from './components/lotteryScale.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    singleOdds: normalizeAmericanOdds(params.get('odds') || -150),
    stake: 20,
    slateLeague: 'nfl',
    inspectedGameIdx: 0,
    insightTab: 'compare',
    showTruthPopup: true,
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
let customLegError = '';
let singleMounted = false;
let currentSimResult = null;

const dom = {
    singleRoot: document.getElementById('singleOddsRoot'),
    liveRoot: document.getElementById('liveLinesRoot'),
    parlayRoot: document.getElementById('parlayLabRoot'),
    deepDiveRoot: document.getElementById('deepDiveRoot'),
    lotteryRoot: document.getElementById('lotteryScaleRoot')
};

function parseTypedAmericanOdds(rawStr) {
    const cleaned = String(rawStr || '').trim().replace(/\s+/g, '');
    if (!cleaned || !/^[+-]?\d+$/.test(cleaned)) {
        return { ok: false, error: 'Type a whole number like -115 or +240.' };
    }
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num < -2000 || num > 2000) {
        return { ok: false, error: 'Enter odds between -2000 and +2000.' };
    }
    if (num > -100 && num < 100) {
        return { ok: false, error: 'American odds cannot be between -99 and +99 (use -100 or +100 for even).' };
    }
    return { ok: true, value: Math.round(num) };
}

function renderLotteryOnly(parlay) {
    const useParlay = state.legs.length >= 2;
    const activeProb = useParlay ? parlay.trueFairProb : americanToImpliedProb(state.singleOdds);
    const activeLabel = useParlay
        ? `Your ${state.legs.length}-Leg Parlay`
        : `Single Pick (${state.singleOdds > 0 ? '+' : ''}${state.singleOdds})`;
    const singleComp = calculateParlay([{ label: 'Single', odds: state.singleOdds }], state.stake);

    renderLotteryScale(dom.lotteryRoot, {
        activeProb,
        activeLabel,
        closestId: useParlay ? parlay.closestBenchmark.id : singleComp.closestBenchmark.id
    });
}

function ensureSimResult(parlay, forceNew = false) {
    if (!state.legs.length) {
        currentSimResult = null;
        return null;
    }
    if (forceNew || !currentSimResult) {
        currentSimResult = runMonteCarlo100(parlay, state.stake, 100);
    }
    return currentSimResult;
}

function renderAll({ syncSingleInput = true, syncSingleSlider = true, singleError = '', refreshSim = false } = {}) {
    const parlay = calculateParlay(state.legs, state.stake);
    const simResult = ensureSimResult(parlay, refreshSim);

    if (!singleMounted) {
        renderSingleOddsCard(dom.singleRoot, state);
        singleMounted = true;
    } else {
        updateSingleOddsCard(dom.singleRoot, state, {
            syncInput: syncSingleInput,
            syncSlider: syncSingleSlider,
            errorMsg: singleError
        });
    }

    renderLiveLinesCard(dom.liveRoot, {
        slateLeague: state.slateLeague,
        games: slateGames,
        sourceLabel: slateSourceLabel,
        sourceMode: slateSourceMode,
        legCount: state.legs.length,
        inspectedGameIdx: state.inspectedGameIdx
    });
    renderParlayLab(dom.parlayRoot, { state, parlay, slateGames, customLegError });
    renderParlayInsights(dom.deepDiveRoot, {
        state,
        parlay,
        activeTab: state.insightTab,
        simResult
    });
    renderLotteryOnly(parlay);
}

async function loadSlate(leagueId, { forceRefresh = false } = {}) {
    state.slateLeague = leagueId;
    state.inspectedGameIdx = 0;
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
    customLegError = '';
    state.legs.push({ label, odds: normalizeAmericanOdds(odds) });
    renderAll({ refreshSim: true });
}

dom.singleRoot.addEventListener('input', (e) => {
    if (e.target.id === 'singleOddsRange') {
        state.singleOdds = sliderValToOdds(e.target.value);
        const inputEl = dom.singleRoot.querySelector('#singleOddsInput');
        if (inputEl) inputEl.value = state.singleOdds > 0 ? `+${state.singleOdds}` : `${state.singleOdds}`;
        updateSingleOddsCard(dom.singleRoot, state, { syncInput: false, syncSlider: false });
        renderLotteryOnly(calculateParlay(state.legs, state.stake));
        return;
    }

    if (e.target.id === 'singleOddsInput') {
        const parsed = parseTypedAmericanOdds(e.target.value);
        if (parsed.ok) {
            state.singleOdds = parsed.value;
            updateSingleOddsCard(dom.singleRoot, state, { syncInput: false, syncSlider: true });
            renderLotteryOnly(calculateParlay(state.legs, state.stake));
        }
        return;
    }

    if (e.target.id === 'stakeInput') {
        const nextStake = Number(e.target.value);
        if (Number.isFinite(nextStake) && nextStake >= 1) {
            state.stake = Math.min(10000, nextStake);
            updateSingleOddsCard(dom.singleRoot, state, { syncInput: false, syncSlider: false });
            const parlay = calculateParlay(state.legs, state.stake);
            const simResult = ensureSimResult(parlay, true);
            renderParlayLab(dom.parlayRoot, { state, parlay, slateGames, customLegError });
            renderParlayInsights(dom.deepDiveRoot, { state, parlay, activeTab: state.insightTab, simResult });
        }
    }
});

dom.singleRoot.addEventListener('submit', (e) => {
    if (e.target.id !== 'singleOddsForm') return;
    e.preventDefault();
    const inputEl = dom.singleRoot.querySelector('#singleOddsInput');
    const parsed = parseTypedAmericanOdds(inputEl?.value);
    if (!parsed.ok) {
        updateSingleOddsCard(dom.singleRoot, state, { syncInput: false, syncSlider: false, errorMsg: parsed.error });
        return;
    }
    state.singleOdds = parsed.value;
    if (inputEl) inputEl.value = parsed.value > 0 ? `+${parsed.value}` : `${parsed.value}`;
    renderAll({ syncSingleInput: false, syncSingleSlider: true });
});

dom.singleRoot.addEventListener('click', (e) => {
    const qBtn = e.target.closest('[data-quick-odds]');
    if (qBtn) {
        state.singleOdds = normalizeAmericanOdds(qBtn.dataset.quickOdds);
        const inputEl = dom.singleRoot.querySelector('#singleOddsInput');
        if (inputEl) inputEl.value = state.singleOdds > 0 ? `+${state.singleOdds}` : `${state.singleOdds}`;
        renderAll({ syncSingleInput: false, syncSingleSlider: true });
        return;
    }

    if (e.target.closest('[data-action="add-single-to-parlay"]')) {
        const inputEl = dom.singleRoot.querySelector('#singleOddsInput');
        const parsed = parseTypedAmericanOdds(inputEl?.value);
        if (!parsed.ok) {
            updateSingleOddsCard(dom.singleRoot, state, { syncInput: false, syncSlider: false, errorMsg: parsed.error });
            return;
        }
        state.singleOdds = parsed.value;
        addLeg('Custom Pick', state.singleOdds);
    }
});

dom.liveRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="refresh-odds"]')) {
        loadSlate(state.slateLeague, { forceRefresh: true });
        return;
    }

    const inspBtn = e.target.closest('[data-inspect-game]');
    if (inspBtn) {
        state.inspectedGameIdx = Number(inspBtn.dataset.inspectGame) || 0;
        renderLiveLinesCard(dom.liveRoot, {
            slateLeague: state.slateLeague,
            games: slateGames,
            sourceLabel: slateSourceLabel,
            sourceMode: slateSourceMode,
            legCount: state.legs.length,
            inspectedGameIdx: state.inspectedGameIdx
        });
        return;
    }

    const sBtn = e.target.closest('[data-slate]');
    if (sBtn) {
        loadSlate(sBtn.dataset.slate);
        return;
    }

    const gBtn = e.target.closest('[data-add-game]');
    if (gBtn) {
        const idx = Number(gBtn.dataset.addGame);
        const game = slateGames[idx];
        if (!game) return;
        state.inspectedGameIdx = idx;
        const side = gBtn.dataset.side;
        const teamName = side === 'home' ? game.homeTeam : game.awayTeam;
        const odds = side === 'home' ? game.homeOdds : game.awayOdds;
        state.singleOdds = normalizeAmericanOdds(odds);
        addLeg(`${teamName} ML`, odds);
    }
});

dom.parlayRoot.addEventListener('submit', (e) => {
    if (e.target.id !== 'customLegForm') return;
    e.preventDefault();
    if (state.legs.length >= 25) return;

    const lblInput = dom.parlayRoot.querySelector('#customLegLabel');
    const oddsInput = dom.parlayRoot.querySelector('#customLegOdds');
    const parsed = parseTypedAmericanOdds(oddsInput?.value);

    if (!parsed.ok) {
        customLegError = parsed.error;
        renderParlayLab(dom.parlayRoot, { state, parlay: calculateParlay(state.legs, state.stake), slateGames, customLegError });
        const nextOddsInput = dom.parlayRoot.querySelector('#customLegOdds');
        if (nextOddsInput) {
            nextOddsInput.value = oddsInput?.value || '';
            nextOddsInput.focus();
        }
        return;
    }

    const label = (lblInput?.value || '').trim() || `Custom Pick #${state.legs.length + 1}`;
    customLegError = '';
    addLeg(label, parsed.value);

    const freshOddsInput = dom.parlayRoot.querySelector('#customLegOdds');
    if (freshOddsInput) freshOddsInput.focus();
});

dom.parlayRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="toggle-truth-popup"]')) {
        state.showTruthPopup = !state.showTruthPopup;
        renderParlayLab(dom.parlayRoot, { state, parlay: calculateParlay(state.legs, state.stake), slateGames, customLegError });
        return;
    }
    if (e.target.closest('[data-action="apply-safer-slate"]')) {
        const curParlay = calculateParlay(state.legs, state.stake);
        const alt = buildSaferSlateParlay(slateGames, state.legs.length, state.stake, curParlay);
        if (alt && alt.legs.length) {
            customLegError = '';
            state.legs = alt.legs.map(l => ({ label: l.label, odds: normalizeAmericanOdds(l.odds) }));
            renderAll({ refreshSim: true });
        }
        return;
    }

    const remBtn = e.target.closest('[data-remove-leg]');
    if (remBtn) {
        customLegError = '';
        state.legs.splice(Number(remBtn.dataset.removeLeg), 1);
        renderAll({ refreshSim: true });
        return;
    }

    const addQuick = e.target.closest('[data-add-quick]');
    if (addQuick) {
        const val = Number(addQuick.dataset.addQuick);
        const lbl = val <= -400 ? 'Heavy Favorite' : val < 0 ? 'Coin-Flip Line' : 'Longshot Underdog';
        addLeg(lbl, val);
        return;
    }

    const presetBtn = e.target.closest('[data-parlay-preset]');
    if (presetBtn) {
        customLegError = '';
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
        renderAll({ refreshSim: true });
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

dom.deepDiveRoot.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-insight-tab]');
    if (tabBtn) {
        state.insightTab = tabBtn.dataset.insightTab;
        const parlay = calculateParlay(state.legs, state.stake);
        renderParlayInsights(dom.deepDiveRoot, {
            state,
            parlay,
            activeTab: state.insightTab,
            simResult: ensureSimResult(parlay, false)
        });
        return;
    }

    if (e.target.closest('[data-action="run-sim-100"]')) {
        const parlay = calculateParlay(state.legs, state.stake);
        renderParlayInsights(dom.deepDiveRoot, {
            state,
            parlay,
            activeTab: 'sim100',
            simResult: ensureSimResult(parlay, true)
        });
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => loadSlate('nfl'), { once: true });
} else {
    loadSlate('nfl');
}
