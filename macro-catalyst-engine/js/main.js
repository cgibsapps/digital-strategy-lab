import { createLightMatrixRain } from './utils/lightMatrixRain.js';
import { initJargonTooltipSystem } from './utils/jargonTooltips.js';
import { initAuthGate } from './components/authGate.js';
import { renderStrategyBar } from './components/strategyBar.js';
import { renderAcademyView } from './components/academyView.js';
import { renderDailyBoardView } from './components/dailyBoardView.js';
import { renderNextWaveView } from './components/nextWaveView.js';
import { renderTickerXrayView } from './components/tickerXrayView.js';
import { renderScorecardView } from './components/scorecardView.js';
import { renderChainReportView } from './components/chainReportView.js';
import { renderTickerDrawer } from './components/tickerDrawer.js';
import {
    fetchWatchlistQuotes,
    fetchTickerXrayLive,
    loadScorecard,
    saveScorecard
} from './services/marketService.js';
import { BASELINE_PREDICTIONS } from '../data/sectorsAndTickers.js';

const STRATEGY_STORAGE_KEY = 'mce_active_strategy_v1';
const STRICT_ENV75_STORAGE_KEY = 'mce_strict_env75_v1';

function resolveInitialStrategy() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = (params.get('strategy') || '').toLowerCase();
    if (['upset', 'compounder', 'value', 'visionary', 'barbell', 'proxy', 'planet'].includes(fromUrl)) return fromUrl;
    const saved = localStorage.getItem(STRATEGY_STORAGE_KEY);
    if (['upset', 'compounder', 'value', 'visionary', 'barbell', 'proxy', 'planet'].includes(saved)) return saved;
    return 'upset';
}

const state = {
    activeTab: 'daily', // 'academy' | 'daily' | 'nextwave' | 'xray' | 'scorecard' | 'chain'
    strategyId: resolveInitialStrategy(),
    strictEnv75Only: (new URLSearchParams(window.location.search).get('minEnv') === '75' || new URLSearchParams(window.location.search).get('env75') === '1' || localStorage.getItem(STRICT_ENV75_STORAGE_KEY) === '1'),
    xrayOverrideBelow75: [],
    proxyIndustryQuery: 'semiconductors-ai',
    hasFinnhub: false,
    liveQuotes: {},
    quoteSource: 'snapshot-fallback',
    quoteNote: '',
    lastSyncedAt: null,
    // Module 01
    glossaryQuery: '',
    // Module 02
    boardSectorFilter: 'ALL',
    boardEnvFilter: 'ALL',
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
    // Module 06 (Automated 5-Step Intelligence Chain Report)
    chainTargetType: 'industry',
    chainTargetValue: 'semiconductors-ai',
    chainRunning: false,
    chainStepProgress: 5,
    chainLiveTickerData: null,
    // 6-Angle Drawer
    dossierSymbol: '',
    dossierAngle: 'geopolitical',
    // Visuals
    rainEnabled: !window.matchMedia('(prefers-reduced-motion: reduce)').matches
};

if (new URLSearchParams(window.location.search).get('ticker')) {
    state.activeTab = 'xray';
} else if (new URLSearchParams(window.location.search).get('report')) {
    state.activeTab = 'chain';
    state.chainTargetType = 'industry';
    state.chainTargetValue = new URLSearchParams(window.location.search).get('report');
}

const rainCanvas = document.getElementById('matrixRainCanvas');
const matrixRain = createLightMatrixRain(rainCanvas);
if (state.rainEnabled) matrixRain.start();
initJargonTooltipSystem();

const dom = {
    sourceBadge: document.getElementById('quoteSourceBadge'),
    syncMeta: document.getElementById('quoteSyncMeta'),
    env75ToggleBtn: document.getElementById('env75ToggleBtn'),
    topRunChainBtn: document.getElementById('topRunChainBtn'),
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
    chainReportRoot: document.getElementById('chainReportRoot'),
    drawerRoot: document.getElementById('tickerDrawerRoot'),
    scorecardBadge: document.getElementById('scorecardTabBadge')
};

function updateRainButton() {
    if (dom.rainBtn) dom.rainBtn.textContent = state.rainEnabled ? '[RAIN: ON]' : '[RAIN: OFF]';
}
updateRainButton();

function updateEnv75ToggleButton() {
    if (!dom.env75ToggleBtn) return;
    const on = Boolean(state.strictEnv75Only);
    dom.env75ToggleBtn.textContent = on ? '[🛡️ >75 ENV: ON]' : '[🛡️ >75 ENV: OFF]';
    dom.env75ToggleBtn.setAttribute('aria-pressed', String(on));
    dom.env75ToggleBtn.classList.toggle('is-env75-active', on);
    dom.env75ToggleBtn.classList.toggle('is-ghost', !on);
}

function setStrictEnv75(enabled) {
    state.strictEnv75Only = Boolean(enabled);
    localStorage.setItem(STRICT_ENV75_STORAGE_KEY, state.strictEnv75Only ? '1' : '0');
    if (state.strictEnv75Only) {
        state.boardEnvFilter = 'STRICT_75';
    } else if (state.boardEnvFilter === 'STRICT_75') {
        state.boardEnvFilter = 'ALL';
    }
    updateEnv75ToggleButton();
    renderActiveViews();
}

updateEnv75ToggleButton();
dom.env75ToggleBtn?.addEventListener('click', () => setStrictEnv75(!state.strictEnv75Only));


dom.rainBtn?.addEventListener('click', () => {
    state.rainEnabled = !state.rainEnabled;
    if (state.rainEnabled) matrixRain.start();
    else matrixRain.stop();
    updateRainButton();

function updateEnv75ToggleButton() {
    if (!dom.env75ToggleBtn) return;
    const on = Boolean(state.strictEnv75Only);
    dom.env75ToggleBtn.textContent = on ? '[🛡️ >75 ENV: ON]' : '[🛡️ >75 ENV: OFF]';
    dom.env75ToggleBtn.setAttribute('aria-pressed', String(on));
    dom.env75ToggleBtn.classList.toggle('is-env75-active', on);
    dom.env75ToggleBtn.classList.toggle('is-ghost', !on);
}

function setStrictEnv75(enabled) {
    state.strictEnv75Only = Boolean(enabled);
    localStorage.setItem(STRICT_ENV75_STORAGE_KEY, state.strictEnv75Only ? '1' : '0');
    if (state.strictEnv75Only) {
        state.boardEnvFilter = 'STRICT_75';
    } else if (state.boardEnvFilter === 'STRICT_75') {
        state.boardEnvFilter = 'ALL';
    }
    updateEnv75ToggleButton();
    renderActiveViews();
}

updateEnv75ToggleButton();
dom.env75ToggleBtn?.addEventListener('click', () => setStrictEnv75(!state.strictEnv75Only));

});

function syncTabChrome(tabId) {
    state.activeTab = tabId;
    dom.tabButtons.forEach(btn => {
        const active = btn.dataset.tabTarget === tabId;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
    });
    dom.tabPanels.forEach(panel => {
        panel.hidden = panel.dataset.tabPanel !== tabId;
    });
}

function setActiveTab(tabId) {
    syncTabChrome(tabId);
    renderActiveViews();
}

dom.tabButtons.forEach(btn => {
    btn.addEventListener('click', () => setActiveTab(btn.dataset.tabTarget));
});

// Top Command Bar always-reachable "[⚡ 5-STEP REPORT]" button
dom.topRunChainBtn?.addEventListener('click', () => {
    if (state.activeTab === 'xray' && state.xraySymbol) {
        runAutoChain('ticker', state.xraySymbol);
    } else if (state.strategyId === 'proxy' && state.proxyIndustryQuery) {
        runAutoChain('industry', state.proxyIndustryQuery);
    } else {
        runAutoChain(state.chainTargetType || 'industry', state.chainTargetValue || 'semiconductors-ai');
    }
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
    state.xrayLoading = true;
    state.xrayLiveData = null;

    syncTabChrome('xray');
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

/**
 * Automatically executes all 5 Steps of the Sunday Intelligence Chain for ANY industry or stock ticker!
 */
let chainRunToken = 0;
async function runAutoChain(targetType, targetValue) {
    const myToken = ++chainRunToken;
    state.chainTargetType = targetType || 'industry';
    state.chainTargetValue = String(targetValue || (targetType === 'ticker' ? 'GEV' : 'semiconductors-ai')).trim();
    state.chainRunning = true;
    state.chainStepProgress = 1;
    state.chainLiveTickerData = null;

    syncTabChrome('chain');
    renderChainOnly();
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Kick off live Finnhub pull in parallel if running on a specific ticker
    const livePromise = state.chainTargetType === 'ticker'
        ? fetchTickerXrayLive(state.chainTargetValue, { refresh: false })
        : Promise.resolve(null);

    // Snappy 5-step execution visual pulse (~380ms total)
    for (let step = 1; step <= 5; step++) {
        if (myToken !== chainRunToken) return;
        state.chainStepProgress = step;
        renderChainOnly();
        await new Promise(r => setTimeout(r, 75));
    }

    const liveData = await livePromise;
    if (myToken !== chainRunToken) return;
    if (liveData?.unauthorized) {
        authController.forceLock('> SESSION EXPIRED // PLEASE RE-ENTER PASSKEY');
        return;
    }

    state.chainLiveTickerData = liveData;
    state.chainRunning = false;
    state.chainStepProgress = 5;
    renderChainOnly();
}

async function addPredictionAndSync(item) {
    state.predictions = [item, ...state.predictions];
    const res = await saveScorecard(state.predictions);
    state.scorecardKvConfigured = res.kvConfigured;
    setActiveTab('scorecard');
}

function renderStrategy() {
    renderStrategyBar(dom.strategyBarRoot, state, {
        onSelectStrategy(nextStrategyId) {
            state.strategyId = nextStrategyId;
            localStorage.setItem(STRATEGY_STORAGE_KEY, nextStrategyId);
            renderActiveViews();
        },
        onChangeProxyIndustry(query) {
            state.proxyIndustryQuery = query;
            renderStrategy();
        },
        onOpenXray(sym) {
            runTickerXray(sym, false);
        },
        onRunChain(type, val) {
            runAutoChain(type, val);
        },
        onToggleStrictEnv75() {
            setStrictEnv75(!state.strictEnv75Only);
        }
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
        },
        onRunChain(type, val) {
            runAutoChain(type, val);
        }
    });
}

function renderXrayOnly() {
    renderTickerXrayView(dom.xrayRoot, state, {
        onSearchTicker: runTickerXray,
        onRunChain: runAutoChain,
        onSetStrictEnv75: setStrictEnv75,
        onOverrideEnv75(sym) {
            if (!state.xrayOverrideBelow75.includes(sym)) {
                state.xrayOverrideBelow75 = [...state.xrayOverrideBelow75, sym];
            }
            renderXrayOnly();
        }
    });
}

function renderChainOnly() {
    renderChainReportView(dom.chainReportRoot, state, {
        onRunChain: runAutoChain,
        onOpenXray(sym) {
            runTickerXray(sym, false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        onLogPrediction: addPredictionAndSync
    });
}

function renderActiveViews() {
    updateTopMeta();
    renderStrategy();
    renderDrawer();

    renderAcademyView(dom.academyRoot, state, {
        onJumpTab(tab) {
            if (tab === 'chain') runAutoChain('industry', state.proxyIndustryQuery || 'semiconductors-ai');
            else setActiveTab(tab);
        },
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
            if (typeof patch.strictEnv75Only === 'boolean') {
                state.strictEnv75Only = patch.strictEnv75Only;
                localStorage.setItem(STRICT_ENV75_STORAGE_KEY, state.strictEnv75Only ? '1' : '0');
                updateEnv75ToggleButton();
            }
            Object.assign(state, patch);
            renderActiveViews();
        },
        onSetStrictEnv75: setStrictEnv75,
        onOpenDossier(sym) {
            state.dossierSymbol = sym;
            state.dossierAngle = 'geopolitical';
            renderDrawer();
        },
        onOpenXray(sym) {
            runTickerXray(sym, false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        onRunChain: runAutoChain
    });

    renderNextWaveView(dom.nextWaveRoot, state, {
        onChangeEmergenceWeights(nextW) {
            state.emergenceWeights = nextW;
            renderActiveViews();
        },
        onOpenXray(sym) {
            runTickerXray(sym, false);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        },
        onRunChain: runAutoChain
    });

    renderXrayOnly();
    renderChainOnly();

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
        dom.refreshBtn.textContent = '[SYNCING...]';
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
