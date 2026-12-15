import { createMatrixRain } from './utils/matrixRain.js';
import { initAuthGate } from './components/authGate.js';
import { fetchMorningSlate } from './services/slateService.js';
import { clearIntelCache } from './services/intelService.js';
import {
    loadTicketVault,
    saveTicketVault,
    recomputeTicketStatus,
    syncLiveTicketScores
} from './services/ticketsService.js';
import { renderUpsetsBoard } from './components/upsetsBoard.js';
import { renderParlayLab } from './components/parlayLab.js';
import { renderMatchupSandbox } from './components/matchupSandbox.js';
import { renderMathExplainer } from './components/mathExplainer.js';
import { renderTicketVault } from './components/ticketVault.js';
import { formatMoney } from './utils/mathEngine.js';
import { serializeParlayForVault } from './utils/domHelpers.js';

const state = {
    activeTab: 'upsets',
    stake: 0.09,
    mode: 'bonus',
    builderMode: 'single', // 'single' | 'budget' | 'roundrobin'
    legCount: 3,
    batchSize: 10,
    sliceBudget: 5.00,
    slicePct2: 45,
    slicePct3: 35,
    slicePct4: 20,
    rrSeedCount: 5,
    rrBy: 2,
    balanceBeta: 1.0,
    maxSingleHold: 0.065,
    maxExposure: 4,
    maxBigDogs: 1,
    includeStabilizers: true,
    staggeredSweat: false,
    parlaySports: [],
    parlayCrossSportOnly: true,
    parlayExcludeEarly: false,
    boardSport: 'ALL',
    boardSort: 'balanced',
    boardHideTraps: true,
    boardHideEarly: false,
    sandboxSport: 'ALL',
    sandboxGameId: '',
    sandboxSide: 'home',
    sandboxDistinctSports: true,
    extraSoccer: false,
    vaultTickets: [],
    vaultBudget: 20.0,
    vaultKvConfigured: false,
    vaultFilter: 'all',
    vaultSyncMsg: '',
    rainEnabled: !window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

let slateData = null;

const rainCanvas = document.getElementById('matrixRainCanvas');
const matrixRain = createMatrixRain(rainCanvas);
if (state.rainEnabled) matrixRain.start();

const dom = {
    sourceBadge: document.getElementById('slateSourceBadge'),
    syncMeta: document.getElementById('slateSyncMeta'),
    creditsBadge: document.getElementById('creditsBadge'),
    refreshBtn: document.getElementById('refreshOddsBtn'),
    extraSoccerToggle: document.getElementById('extraSoccerToggle'),
    refreshSerieABtn: document.getElementById('refreshSerieABtn'),
    refreshLaLigaBtn: document.getElementById('refreshLaLigaBtn'),
    sportRefreshBtns: document.querySelectorAll('[data-refresh-sport]'),
    rainToggleBtn: document.getElementById('rainToggleBtn'),
    stakeInput: document.getElementById('globalStakeInput'),
    modeButtons: document.querySelectorAll('[data-wager-mode]'),
    tabButtons: document.querySelectorAll('[data-tab-target]'),
    tabPanels: document.querySelectorAll('[data-tab-panel]'),
    vaultTabBadge: document.getElementById('vaultTabBadge'),
    upsetsRoot: document.getElementById('upsetsBoardRoot'),
    parlayRoot: document.getElementById('parlayLabRoot'),
    sandboxRoot: document.getElementById('matchupSandboxRoot'),
    mathRoot: document.getElementById('mathExplainerRoot'),
    vaultRoot: document.getElementById('ticketVaultRoot'),
    bannerNotice: document.getElementById('globalSlateNotice')
};

function updateRainButton() {
    if (!dom.rainToggleBtn) return;
    dom.rainToggleBtn.textContent = state.rainEnabled ? '[RAIN: ON]' : '[RAIN: OFF]';
}
updateRainButton();

dom.rainToggleBtn?.addEventListener('click', () => {
    state.rainEnabled = !state.rainEnabled;
    if (state.rainEnabled) matrixRain.start();
    else matrixRain.stop();
    updateRainButton();
});

function setActiveTab(tabKey) {
    state.activeTab = tabKey;
    dom.tabButtons.forEach(btn => {
        const active = btn.dataset.tabTarget === tabKey;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    dom.tabPanels.forEach(panel => {
        panel.hidden = panel.dataset.tabPanel !== tabKey;
    });
}

dom.tabButtons.forEach(btn => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tabTarget));
});

dom.stakeInput?.addEventListener('change', () => {
    const val = Number(dom.stakeInput.value);
    state.stake = (Number.isFinite(val) && val >= 0.01 && val <= 10000) ? Number(val.toFixed(2)) : 0.09;
    dom.stakeInput.value = state.stake.toFixed(2);
    renderAllViews();
});

dom.modeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        state.mode = btn.dataset.wagerMode;
        dom.modeButtons.forEach(b => b.classList.toggle('is-active', b.dataset.wagerMode === state.mode));
        renderAllViews();
    });
});

dom.extraSoccerToggle?.addEventListener('change', () => {
    state.extraSoccer = dom.extraSoccerToggle.checked;
    if (dom.refreshSerieABtn) dom.refreshSerieABtn.hidden = !state.extraSoccer;
    if (dom.refreshLaLigaBtn) dom.refreshLaLigaBtn.hidden = !state.extraSoccer;
    // Immediately load Serie A & La Liga (only spends 2 credits if not yet cached today; 5 core sports stay in KV!)
    if (slateData) {
        loadSlate({ refresh: false });
    }
});

function updateVaultBadge() {
    if (!dom.vaultTabBadge) return;
    const openCnt = state.vaultTickets.filter(t => t.status === 'open').length;
    dom.vaultTabBadge.textContent = String(openCnt || state.vaultTickets.length);
}

async function persistVault() {
    const saved = await saveTicketVault({
        budgetTotal: state.vaultBudget,
        defaultStake: state.stake,
        tickets: state.vaultTickets
    });
    state.vaultKvConfigured = saved.kvConfigured;
    updateVaultBadge();
}

async function handleLogParlays(parlayList) {
    const existingFps = new Set(state.vaultTickets.map(t => t.fingerprint));
    let added = 0;
    const toPrepend = [];
    for (const p of parlayList) {
        if (!p || existingFps.has(p.id)) continue;
        toPrepend.push(serializeParlayForVault(p, state.stake, state.mode));
        existingFps.add(p.id);
        added++;
    }
    if (added > 0) {
        state.vaultTickets = [...toPrepend, ...state.vaultTickets].slice(0, 250);
        await persistVault();
        renderVaultOnly();
    }
    return added;
}

function updateSlateHeader() {
    if (!slateData) return;

    const srcMap = {
        'fanduel-live': { text: 'FANDUEL LIVE FEED', cls: 'is-good' },
        'espn-scoreboard': { text: 'ESPN LIVE FALLBACK', cls: 'is-warn' },
        'demo-snapshot': { text: 'VERIFIED SNAPSHOT MODE', cls: 'is-cyan' }
    };
    const badge = srcMap[slateData.source] || srcMap['demo-snapshot'];
    dom.sourceBadge.textContent = badge.text;
    dom.sourceBadge.className = `status-pill ${badge.cls}`;

    const syncedTime = slateData.fetchedAt
        ? new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/New_York',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            timeZoneName: 'short'
        }).format(new Date(slateData.fetchedAt))
        : 'Now';

    const cacheTag = slateData.servedFromCache ? ` (${slateData.servedFromCache})` : '';
    dom.syncMeta.textContent = `${slateData.games.length} upcoming games · Synced ${syncedTime}${cacheTag}`;

    if (slateData.remainingCredits !== null && slateData.remainingCredits !== undefined) {
        dom.creditsBadge.hidden = false;
        dom.creditsBadge.textContent = `ODDS API CREDITS LEFT: ${slateData.remainingCredits}`;
    } else {
        dom.creditsBadge.hidden = true;
    }

    if (slateData.usedFallback && slateData.fallbackReason) {
        dom.bannerNotice.hidden = false;
        dom.bannerNotice.textContent = `> ${slateData.fallbackReason} Stake locked at ${formatMoney(state.stake)} (${state.mode === 'bonus' ? 'Bonus Bet — Stake Not Returned' : 'Cash Wager'}).`;
    } else {
        dom.bannerNotice.hidden = true;
    }
}

function renderVaultOnly() {
    const games = slateData?.games || [];
    updateVaultBadge();
    renderTicketVault(dom.vaultRoot, games, state, {
        async onUpdateBudget(newBudget) {
            state.vaultBudget = newBudget;
            await persistVault();
            renderVaultOnly();
        },
        onChangeVaultFilter(f) {
            state.vaultFilter = f;
            renderVaultOnly();
        },
        async onSyncScores() {
            try {
                const res = await syncLiveTicketScores(state.vaultTickets);
                state.vaultTickets = res.tickets;
                state.vaultSyncMsg = `Synced ${res.matchedGames} ESPN game${res.matchedGames === 1 ? '' : 's'} (${res.updatedCount} leg updates · 0 Odds API credits)`;
                await persistVault();
            } catch (err) {
                state.vaultSyncMsg = err.message || 'Score sync unavailable right now.';
            }
            renderVaultOnly();
        },
        async onCycleLegStatus(ticketId, legIdx) {
            const cycle = { pending: 'win', live: 'win', win: 'loss', loss: 'pending', push: 'pending' };
            state.vaultTickets = state.vaultTickets.map(t => {
                if (t.id !== ticketId) return t;
                const legs = (t.legs || []).map((l, idx) => idx === legIdx ? { ...l, status: cycle[l.status] || 'win' } : l);
                return recomputeTicketStatus({ ...t, status: t.status === 'cashed_out' ? 'open' : t.status, legs });
            });
            await persistVault();
            renderVaultOnly();
        },
        async onMarkCashedOut(ticketId, amount) {
            state.vaultTickets = state.vaultTickets.map(t =>
                t.id === ticketId ? { ...t, status: 'cashed_out', cashedOutAmount: Number(amount.toFixed(2)) } : t
            );
            await persistVault();
            renderVaultOnly();
        },
        async onDeleteTicket(ticketId) {
            state.vaultTickets = state.vaultTickets.filter(t => t.id !== ticketId);
            await persistVault();
            renderAllViews();
        },
        async onClearSettled() {
            state.vaultTickets = state.vaultTickets.filter(t => t.status === 'open');
            await persistVault();
            renderAllViews();
        }
    });
}

function renderAllViews() {
    if (!slateData || !Array.isArray(slateData.games)) return;
    const games = slateData.games;

    if (!state.sandboxGameId || !games.some(g => g.id === state.sandboxGameId)) {
        const hull = games.find(g => /hull/i.test(g.homeTeam) || /hull/i.test(g.awayTeam));
        const initGame = hull || games[0];
        if (initGame) {
            state.sandboxGameId = initGame.id;
            state.sandboxSide = initGame.odds.home > initGame.odds.away ? 'home' : 'away';
        }
    }

    updateSlateHeader();

    renderUpsetsBoard(dom.upsetsRoot, games, state, {
        onChangeBoardFilter(patch) {
            Object.assign(state, patch);
            renderUpsetsBoard(dom.upsetsRoot, games, state, this);
        },
        onSendToSandbox(gameId, sideKey) {
            state.sandboxSport = 'ALL';
            state.sandboxGameId = gameId;
            state.sandboxSide = sideKey;
            renderAllViews();
            setActiveTab('sandbox');
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    renderParlayLab(dom.parlayRoot, games, state, {
        onChangeParlayConfig(patch) {
            Object.assign(state, patch);
            renderAllViews();
        },
        onLogParlays: handleLogParlays
    });

    renderMatchupSandbox(dom.sandboxRoot, games, state, {
        onChangeSandbox(patch) {
            Object.assign(state, patch);
            renderMatchupSandbox(dom.sandboxRoot, games, state, this);
        },
        onChangeGlobal(patch) {
            Object.assign(state, patch);
            renderAllViews();
        },
        onLogParlays: handleLogParlays
    });

    renderMathExplainer(dom.mathRoot, games, state);
    renderVaultOnly();
}

async function loadSlate({ refresh = false, sport = '' } = {}) {
    if (dom.refreshBtn) {
        dom.refreshBtn.disabled = true;
        dom.refreshBtn.textContent = sport
            ? `[REFRESHING ${sport} (1 CR)...]`
            : (refresh ? '[PULLING FANDUEL ODDS...]' : '[SYNCING MORNING SLATE...]');
    }
    dom.sportRefreshBtns.forEach(b => { b.disabled = true; });

    const res = await fetchMorningSlate({
        refresh,
        extraSoccer: state.extraSoccer,
        sport
    });

    if (dom.refreshBtn) {
        dom.refreshBtn.disabled = false;
        dom.refreshBtn.textContent = '[REFRESH ALL ODDS]';
    }
    dom.sportRefreshBtns.forEach(b => { b.disabled = false; });

    if (res.unauthorized) {
        authController.forceLock('> SESSION EXPIRED // RE-ENTER PASSKEY');
        return;
    }

    if (refresh && !sport) {
        clearIntelCache();
    }

    slateData = res;
    renderAllViews();
}

dom.refreshBtn?.addEventListener('click', () => loadSlate({ refresh: true }));

dom.sportRefreshBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const sp = btn.dataset.refreshSport;
        loadSlate({ refresh: true, sport: sp });
    });
});

const authController = initAuthGate({
    async onAuthenticated() {
        const [vault] = await Promise.all([
            loadTicketVault(),
            loadSlate({ refresh: false })
        ]);
        state.vaultTickets = vault.tickets || [];
        state.vaultBudget = Number(vault.budgetTotal ?? 20.0);
        state.vaultKvConfigured = Boolean(vault.kvConfigured);
        renderAllViews();
    },
    onLocked() {
        slateData = null;
        clearIntelCache();
        dom.upsetsRoot.innerHTML = '';
        dom.parlayRoot.innerHTML = '';
        dom.sandboxRoot.innerHTML = '';
        dom.mathRoot.innerHTML = '';
        dom.vaultRoot.innerHTML = '';
    }
});

authController.bootstrap();
