import { createMatrixRain } from './utils/matrixRain.js';
import { initAuthGate } from './components/authGate.js';
import { fetchMorningSlate } from './services/slateService.js';
import { clearIntelCache } from './services/intelService.js';
import { renderUpsetsBoard } from './components/upsetsBoard.js';
import { renderParlayLab } from './components/parlayLab.js';
import { renderMatchupSandbox } from './components/matchupSandbox.js';
import { renderMathExplainer } from './components/mathExplainer.js';
import { formatMoney } from './utils/mathEngine.js';

const state = {
    activeTab: 'upsets',
    stake: 0.09,
    mode: 'bonus', // 'bonus' (stake not returned) | 'cash'
    legCount: 3,
    batchSize: 10,
    balanceBeta: 1.0,
    maxSingleHold: 0.065,
    maxExposure: 4,
    maxBigDogs: 1, // Anti-lottery cap: max 1 leg >= +350 per parlay by default
    includeStabilizers: true, // Allow clean low-vig stabilizers (-265..-105) to balance big anchors
    parlaySports: [],
    parlayCrossSportOnly: true, // Enforce 1 pick per sport by default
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
    rainEnabled: !window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

let slateData = null;
let refreshCooldownUntil = 0;

const rainCanvas = document.getElementById('matrixRainCanvas');
const matrixRain = createMatrixRain(rainCanvas);
if (state.rainEnabled) {
    matrixRain.start();
}

const dom = {
    sourceBadge: document.getElementById('slateSourceBadge'),
    syncMeta: document.getElementById('slateSyncMeta'),
    creditsBadge: document.getElementById('creditsBadge'),
    refreshBtn: document.getElementById('refreshOddsBtn'),
    extraSoccerToggle: document.getElementById('extraSoccerToggle'),
    rainToggleBtn: document.getElementById('rainToggleBtn'),
    stakeInput: document.getElementById('globalStakeInput'),
    modeButtons: document.querySelectorAll('[data-wager-mode]'),
    tabButtons: document.querySelectorAll('[data-tab-target]'),
    tabPanels: document.querySelectorAll('[data-tab-panel]'),
    upsetsRoot: document.getElementById('upsetsBoardRoot'),
    parlayRoot: document.getElementById('parlayLabRoot'),
    sandboxRoot: document.getElementById('matchupSandboxRoot'),
    mathRoot: document.getElementById('mathExplainerRoot'),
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
    btn.addEventListener('click', () => {
        setActiveTab(btn.dataset.tabTarget);
    });
});

dom.stakeInput?.addEventListener('change', () => {
    const val = Number(dom.stakeInput.value);
    if (Number.isFinite(val) && val >= 0.01 && val <= 10000) {
        state.stake = Number(val.toFixed(2));
    } else {
        state.stake = 0.09;
    }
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
});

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

    const cacheTag = slateData.servedFromCache ? ` (${slateData.servedFromCache})` : ' (fresh pull)';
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
        }
    });

    renderMatchupSandbox(dom.sandboxRoot, games, state, {
        onChangeSandbox(patch) {
            Object.assign(state, patch);
            renderMatchupSandbox(dom.sandboxRoot, games, state, this);
        },
        onChangeGlobal(patch) {
            Object.assign(state, patch);
            renderAllViews();
        }
    });

    renderMathExplainer(dom.mathRoot, games, state);
}

async function loadSlate(forceRefresh = false) {
    if (forceRefresh && Date.now() < refreshCooldownUntil) {
        const secs = Math.ceil((refreshCooldownUntil - Date.now()) / 1000);
        dom.syncMeta.textContent = `Refresh cooldown active (${secs}s) to protect Odds API credits...`;
        return;
    }

    if (dom.refreshBtn) {
        dom.refreshBtn.disabled = true;
        dom.refreshBtn.textContent = forceRefresh ? '[PULLING FANDUEL ODDS...]' : '[SYNCING MORNING SLATE...]';
    }

    const res = await fetchMorningSlate({
        refresh: forceRefresh,
        extraSoccer: state.extraSoccer
    });

    if (dom.refreshBtn) {
        dom.refreshBtn.disabled = false;
        dom.refreshBtn.textContent = '[REFRESH FANDUEL ODDS]';
    }

    if (res.unauthorized) {
        authController.forceLock('> SESSION EXPIRED // RE-ENTER PASSKEY');
        return;
    }

    if (forceRefresh) {
        clearIntelCache();
        refreshCooldownUntil = Date.now() + 12_000;
    }

    slateData = res;
    renderAllViews();
}

dom.refreshBtn?.addEventListener('click', () => {
    loadSlate(true);
});

const authController = initAuthGate({
    onAuthenticated() {
        loadSlate(false);
    },
    onLocked() {
        slateData = null;
        clearIntelCache();
        dom.upsetsRoot.innerHTML = '';
        dom.parlayRoot.innerHTML = '';
        dom.sandboxRoot.innerHTML = '';
        dom.mathRoot.innerHTML = '';
    }
});

authController.bootstrap();
