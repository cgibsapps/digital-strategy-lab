import { createLightMatrixRain } from './utils/lightMatrixRain.js';
import { initJargonTooltipSystem } from './utils/jargonTooltips.js';
import { initAuthGate } from './components/authGate.js';
import { renderStrategyBar } from './components/strategyBar.js';
import { renderAcademyView } from './components/academyView.js';
import { renderDailyBoardView } from './components/dailyBoardView.js';
import { renderNextWaveView } from './components/nextWaveView.js';
import { renderTickerXrayView } from './components/tickerXrayView.js';
import { renderScorecardView } from './components/scorecardView.js';
import { renderTickerDrawer } from './components/tickerDrawer.js';
import {
    fetchWatchlistQuotes,
    fetchTickerXrayLive,
    loadScorecard,
    saveScorecard
} from './services/marketService.js';
import { BASELINE_PREDICTIONS } from '../data/sectorsAndTickers.js';

const STRATEGY_STORAGE_KEY = 'mce_active_strategy_v1';

function resolveInitialStrategy() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = (params.get('strategy') || '').toLowerCase();
    if (['upset', 'compounder', 'value', 'visionary', 'barbell', 'proxy'].includes(fromUrl)) return fromUrl;
    const saved = localStorage.getItem(STRATEGY_STORAGE_KEY);
    if (['upset', 'compounder', 'value', 'visionary', 'barbell', 'proxy'].includes(saved)) return saved;
    return 'upset';
}

const state = {
    activeTab: 'daily', // 'academy' | 'daily' | 'nextwave' | 'xray' | 'scorecard'
    strategyId: resolveInitialStrategy(),
    hasFinnhub: false,
    liveQuotes: {},
    quoteSource: 'snapshot-fallback',
    quoteNote: '',
    lastSyncedAt: null,
    // Module 01
    glossaryQuery: '',
    // Module 02
    boardSectorFilter: 'ALL',
    boardSortBy: 'dailyEntryScore',
    // Module 03
    emergenceWeights: {
        grantVelocity: 30,
        chokepointSeverity: 30,
        costCurveProximity: 20,
        mainstreamBlindness: 20
    },
    // Module 04 (Any-Ticker X-Ray)
    xraySymbol: (new URLSearchParams(window.location.search).get('ticker') || 'GEV').toUpperCase(),
    xrayLoading: false,
    xrayLiveData: null,
    // Module 05 (Scorecard)
    predictions: [...BASELINE_PREDICTIONS],
    scorecardKvConfigured: false,
    // 6-Angle Drawer
    dossierSymbol: '',
    dossierAngle: 'geopolitical',
    // Visuals
    rainEnabled: !window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

// If URL explicitly passed ?ticker=XYZ, jump straight to X-Ray tab
if (new URLSearchParams(window.location.search).get('ticker')) {
    state.activeTab = 'xray';
}

// Start Lighter Daylight Matrix Rain & Global Jargon Tooltips
const rainCanvas = document.getElementById('matrixRainCanvas');
const matrixRain = createLightMatrixRain(rainCanvas);
if (state.rainEnabled) matrixRain.start();
initJargonTooltipSystem();

const dom = {
    sourceBadge: document.getElementById('quoteSourceBadge'),
    syncMeta: document.getElementById('quoteSyncMeta'),
    refreshBtn: document.getElementById('refreshQuotesBtn'),
    rainBtn: document.getElementById('rainToggleBtn'),
    strategyBarRoot: document.getElementById('strategyBarRoot'),
    tabButtons: document.querySelectorAll('[data-tab-target]'),
    tabPanels: document.querySelectorAll('[data-tab-panel]'),
    academyRoot: document.getElementById('academyRoot'),
    dailyRoot: document.getElementById('dailyBoardRoot'),
    nextWaveRoot: document.getElementById('nextWaveRoot'),
    xrayRoot: document.getElementById('tickerXrayRoot'),
    scorecardRoot: document.getElementById('scorecardRoot'),
    drawerRoot: document.getElementById('tickerDrawerRoot'),
    scorecardBadge: document.getElementById('scorecardTabBadge')
};

function updateRainButton() {
    if (dom.rainBtn) dom.rainBtn.textContent = state.rainEnabled ? '[RAIN: ON]' : '[RAIN: OFF]';
}
updateRainButton();

dom.rainBtn?.addEventListener('click', () => {
    state.rainEnabled = !state.rainEnabled;
    if (state.rainEnabled) matrixRain.start();
    else matrixRain.stop();
    updateRainButton();
});

function setActiveTab(tabId) {
    state.activeTab = tabId;
    dom.tabButtons.forEach(btn => {
        const active = btn.dataset.tabTarget === tabId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    dom.tabPanels.forEach(panel => {
        panel.hidden = panel.dataset.tabPanel !== tabId;
    });
    renderActiveViews();
}

dom.tabButtons.forEach(btn => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tabTarget));
});

function updateTopMeta() {
    if (dom.sourceBadge) {
        const isLive = state.quoteSource === 'finnhub-live';
        dom.sourceBadge.textContent = isLive ? 'FINNHUB LIVE FEED' : 'DEC 2026 SNAPSHOT';
        dom.sourceBadge.className = `status-pill ${isLive ? 'is-good' : 'is-cyan'}`;
    }
    if (dom.syncMeta) {
        const tStr = state.lastSyncedAt
            ? new Date(state.lastSyncedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
            : 'Ready';
        dom.syncMeta.textContent = state.quoteSource === 'finnhub-live'
            ? `Live quotes synced at ${tStr}`
            : (state.quoteNote || 'Verified Dec 2026 baseline snapshot (add free FINNHUB_API_KEY for live quotes)');
    }
    if (dom.scorecardBadge) {
        const openCnt = state.predictions.filter(p => p.status === 'pending').length;
        dom.scorecardBadge.textContent = String(openCnt);
    }
}

async function runTickerXray(symbol, forceRefresh = false) {
    const clean = String(symbol || '').trim().toUpperCase();
    if (!clean) return;
    state.xraySymbol = clean;
    state.activeTab = 'xray';
    state.xrayLoading = true;
    state.xrayLiveData = null;

    // Sync tabs immediately & render loading button state
    dom.tabButtons.forEach(btn => {
        const active = btn.dataset.tabTarget === 'xray';
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    dom.tabPanels.forEach(panel => {
        panel.hidden = panel.dataset.tabPanel !== 'xray';
    });
    renderXrayOnly();

    const liveData = await fetchTickerXrayLive(clean, { refresh: forceRefresh });
    if (liveData?.unauthorized) {
        authController.forceLock('> SESSION EXPIRED // PLEASE RE-ENTER PASSKEY');
        return;
    }

    state.xrayLoading = false;
    state.xrayLiveData = liveData;
    renderXrayOnly();
}

function renderStrategy() {
    renderStrategyBar(dom.strategyBarRoot, state.strategyId, (nextStrategyId) => {
        state.strategyId = nextStrategyId;
        localStorage.setItem(STRATEGY_STORAGE_KEY, nextStrategyId);
        renderActiveViews();
    });
}

function renderDrawer() {
    renderTickerDrawer(dom.drawerRoot, state, {
        onClose() {
            state.dossierSymbol = '';
            renderDrawer();
        },
        onChangeAngle(angleId) {
            state.dossierAngle = angleId;
            renderDrawer();
        },
        onJumpXray(sym) {
            runTickerXray(sym, false);
        }
    });
}

function renderXrayOnly() {
    renderTickerXrayView(dom.xrayRoot, state, {
        onSearchTicker: runTickerXray
    });
}

function renderActiveViews() {
    updateTopMeta();
    renderStrategy();
    renderDrawer();

    renderAcademyView(dom.academyRoot, state, {
        onJumpTab: setActiveTab,
        onUpdateGlossaryQuery(q, cursorPos) {
            state.glossaryQuery = q;
            renderAcademyView(dom.academyRoot, state, this);
            const inp = dom.academyRoot.querySelector('#glossarySearchInput');
            if (inp) {
                inp.focus();
                if (typeof cursorPos === 'number') inp.setSelectionRange(cursorPos, cursorPos);
            }
        }
    });

    renderDailyBoardView(dom.dailyRoot, state, {
        onChangeFilter(patch) {
            Object.assign(state, patch);
            renderActiveViews();
        },
        onOpenDossier(sym) {
            state.dossierSymbol = sym;
            state.dossierAngle = 'geopolitical';
            renderDrawer();
        },
        onOpenXray(sym) {
            runTickerXray(sym, false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    renderNextWaveView(dom.nextWaveRoot, state, {
        onChangeEmergenceWeights(nextW) {
            state.emergenceWeights = nextW;
            renderActiveViews();
        },
        onOpenXray(sym) {
            runTickerXray(sym, false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    renderXrayOnly();

    renderScorecardView(dom.scorecardRoot, state, {
        async onAddPrediction(item) {
            state.predictions = [item, ...state.predictions];
            const res = await saveScorecard(state.predictions);
            state.scorecardKvConfigured = res.kvConfigured;
            renderActiveViews();
        },
        async onUpdatePrediction(id, patch) {
            state.predictions = state.predictions.map(p => p.id === id ? { ...p, ...patch } : p);
            const res = await saveScorecard(state.predictions);
            state.scorecardKvConfigured = res.kvConfigured;
            renderActiveViews();
        },
        async onDeletePrediction(id) {
            state.predictions = state.predictions.filter(p => p.id !== id);
            const res = await saveScorecard(state.predictions);
            state.scorecardKvConfigured = res.kvConfigured;
            renderActiveViews();
        }
    });
}

async function syncQuotes(forceRefresh = false) {
    if (dom.refreshBtn) {
        dom.refreshBtn.disabled = true;
        dom.refreshBtn.textContent = '[SYNCING QUOTES...]';
    }
    const res = await fetchWatchlistQuotes({ refresh: forceRefresh });
    if (dom.refreshBtn) {
        dom.refreshBtn.disabled = false;
        dom.refreshBtn.textContent = '[SYNC QUOTES]';
    }
    if (res?.unauthorized) {
        authController.forceLock('> SESSION EXPIRED // PLEASE RE-ENTER PASSKEY');
        return;
    }
    state.liveQuotes = res?.quotes || {};
    state.quoteSource = res?.source || 'snapshot-fallback';
    state.quoteNote = res?.note || '';
    state.lastSyncedAt = res?.fetchedAt || new Date().toISOString();
    renderActiveViews();
}

dom.refreshBtn?.addEventListener('click', () => syncQuotes(true));

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.dossierSymbol) {
        state.dossierSymbol = '';
        renderDrawer();
    }
});

const authController = initAuthGate({
    async onAuthenticated(meta = {}) {
        state.hasFinnhub = Boolean(meta.hasFinnhub);
        const [sc] = await Promise.all([
            loadScorecard(BASELINE_PREDICTIONS),
            syncQuotes(false)
        ]);
        state.predictions = sc.predictions || BASELINE_PREDICTIONS;
        state.scorecardKvConfigured = Boolean(sc.kvConfigured);
        setActiveTab(state.activeTab);
        if (state.hasFinnhub && state.activeTab === 'xray') {
            runTickerXray(state.xraySymbol, false);
        }
    },
    onLocked() {
        state.dossierSymbol = '';
        renderDrawer();
    }
});

authController.bootstrap();
