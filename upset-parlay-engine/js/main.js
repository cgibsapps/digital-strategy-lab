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
import {
    DEFAULT_SCORE_WEIGHTS,
    resolveInitialTier,
    persistTier,
    getTierMeta
} from './utils/tierConfig.js';
import { renderNoviceTutorial } from './components/noviceTutorial.js';
import { renderQuantScanner } from './components/quantTable.js';
import { renderUpsetsBoard } from './components/upsetsBoard.js';
import { renderDailyOptimalParlay } from './components/dailyOptimalParlay.js';
import { renderParlayLab } from './components/parlayLab.js';
import { renderMatchupSandbox } from './components/matchupSandbox.js';
import { renderMathExplainer } from './components/mathExplainer.js';
import { renderTicketVault } from './components/ticketVault.js';
import { formatMoney, filterGamesByDateWindow, getEasternDateKey, getEasternHour } from './utils/mathEngine.js';
import { serializeParlayForVault } from './utils/domHelpers.js';

const DATE_WINDOW_STORAGE_KEY = 'upe_date_window_v1';
const AUTO_FUTURE_STORAGE_KEY = 'upe_auto_future_8pm_v1';

function loadAutoFuturePref() {
    try {
        return localStorage.getItem(AUTO_FUTURE_STORAGE_KEY) === '1';
    } catch {
        return false;
    }
}

function saveAutoFuturePref(val) {
    try {
        localStorage.setItem(AUTO_FUTURE_STORAGE_KEY, val ? '1' : '0');
    } catch { /* ignore */ }
}

function loadInitialDateWindow(autoFutureAfter8pm) {
    const todayKey = getEasternDateKey();
    try {
        const raw = localStorage.getItem(DATE_WINDOW_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.dateKey === todayKey && ['all', 'today', 'future'].includes(parsed.window)) {
                return parsed.window;
            }
        }
    } catch { /* ignore */ }

    if (autoFutureAfter8pm && getEasternHour() >= 20) {
        return 'future';
    }
    return 'all';
}

function persistDateWindow(win) {
    try {
        localStorage.setItem(DATE_WINDOW_STORAGE_KEY, JSON.stringify({
            window: win,
            dateKey: getEasternDateKey()
        }));
    } catch { /* ignore */ }
}

const initialAutoFuture = loadAutoFuturePref();

const state = {
    experienceLevel: resolveInitialTier(), // 'novice' | 'casual' | 'avid' | 'sharp'
    activeTab: 'upsets',
    stake: 0.09,
    mode: 'bonus',
    builderMode: 'single',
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
    // Module 02: Daily Optimal Parlay (2-25 Legs) state
    optimalStrategy: 'balanced_overlap',
    optimalLegCount: 5,
    optimalSports: [],
    optimalExcludeEarly: false,
    optimalAllowTraps: false,
    optimalExcludedGameIds: [],
    optimalSlotOverrides: {},
    optimalOpenAltSlot: null,
    sandboxSport: 'ALL',
    sandboxGameId: '',
    sandboxSide: 'home',
    sandboxDistinctSports: true,
    extraSoccer: false,
    autoFutureAfter8pm: initialAutoFuture,
    dateWindow: loadInitialDateWindow(initialAutoFuture), // 'all' | 'today' | 'future'
    lateDayDismissed: false,
    futureDailyDismissed: false,
    missingDailyFutureIds: [],
    activeFilteredGames: [],
    // Tier 1 Novice Tutorial interactive state
    noviceGameId: '',
    noviceStake: 10,
    noviceParlayLegIds: [],
    noviceSimLegs: 3,
    noviceSimStake: 10,
    noviceSimHistory: {
        nights: 0,
        zeroNights: 0,
        profitNights: 0,
        totalStaked: 0,
        totalReturned: 0,
        lastTrial: null
    },
    // Tier 4 Sharp Quant Terminal state
    devigMethod: 'power', // 'power' | 'additive' | 'proportional'
    kellyBankroll: 1000,
    kellyScale: 0.25,
    scoreWeights: { ...DEFAULT_SCORE_WEIGHTS },
    quantSortCol: 'score',
    quantSortDir: 'desc',
    quantExpandedPickId: '',
    // Module 05 Vault state
    vaultTickets: [],
    vaultBudget: 20.0,
    vaultKvConfigured: false,
    vaultFilter: 'all',
    vaultSyncMsg: '',
    vaultViewMode: 'list', // 'list' | 'builder' | 'import'
    customDraftLegs: [],
    customSlipStake: null,
    customSlipMode: '',
    customSlipOverrideOdds: '',
    customSlipEstHold: 4.5,
    customPickerSport: 'ALL',
    customPickerSearch: '',
    customQuickPasteText: '',
    customCsvRawText: '',
    customCsvOnlyPlaced: true,
    customCsvSkipSettled: false,
    customCsvPreview: null,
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
    extraSoccerWrap: document.getElementById('extraSoccerWrap'),
    dateWindowButtons: document.querySelectorAll('[data-date-window]'),
    dwCountAll: document.getElementById('dwCountAll'),
    dwCountToday: document.getElementById('dwCountToday'),
    dwCountFuture: document.getElementById('dwCountFuture'),
    autoFutureToggle: document.getElementById('autoFutureToggle'),
    lateDayBanner: document.getElementById('lateDayBanner'),
    lateDayBannerText: document.getElementById('lateDayBannerText'),
    lateDaySwitchBtn: document.getElementById('lateDaySwitchBtn'),
    lateDayDismissBtn: document.getElementById('lateDayDismissBtn'),
    futureDailyBanner: document.getElementById('futureDailyBanner'),
    futureDailyBannerText: document.getElementById('futureDailyBannerText'),
    refreshMissingDailyBtn: document.getElementById('refreshMissingDailyBtn'),
    futureDailyDismissBtn: document.getElementById('futureDailyDismissBtn'),
    sportRefreshStrip: document.getElementById('sportRefreshStrip'),
    refreshSerieABtn: document.getElementById('refreshSerieABtn'),
    refreshLaLigaBtn: document.getElementById('refreshLaLigaBtn'),
    sportRefreshBtns: document.querySelectorAll('[data-refresh-sport]'),
    rainToggleBtn: document.getElementById('rainToggleBtn'),
    stakeInput: document.getElementById('globalStakeInput'),
    modeButtons: document.querySelectorAll('[data-wager-mode]'),
    tierButtons: document.querySelectorAll('[data-tier-btn]'),
    tierActiveTagline: document.getElementById('tierActiveTagline'),
    commandDeckSection: document.getElementById('commandDeckSection'),
    walkthroughDrawer: document.getElementById('walkthroughDrawer'),
    moduleTabsNav: document.getElementById('moduleTabsNav'),
    tabButtons: document.querySelectorAll('[data-tab-target]'),
    tabPanels: document.querySelectorAll('[data-tab-panel]'),
    vaultTabBadge: document.getElementById('vaultTabBadge'),
    noviceRoot: document.getElementById('noviceConstructRoot'),
    upsetsRoot: document.getElementById('upsetsBoardRoot'),
    optimalRoot: document.getElementById('dailyOptimalRoot'),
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

function syncTierChrome() {
    const meta = getTierMeta(state.experienceLevel);
    document.body.dataset.tier = meta.id;

    // Update 4-tier switcher buttons
    dom.tierButtons.forEach(btn => {
        const active = btn.dataset.tierBtn === meta.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
    });
    if (dom.tierActiveTagline) {
        dom.tierActiveTagline.textContent = meta.tagline;
    }

    // Show/hide Command Deck, 1-Cr Refresh strip, and Walkthrough Drawer per tier
    if (dom.commandDeckSection) dom.commandDeckSection.hidden = !meta.showCommandDeck;
    if (dom.sportRefreshStrip) dom.sportRefreshStrip.hidden = !meta.showAdvancedRefresh;
    if (dom.extraSoccerWrap) dom.extraSoccerWrap.hidden = !meta.showAdvancedRefresh;
    if (dom.walkthroughDrawer) {
        dom.walkthroughDrawer.hidden = !meta.showWalkthroughDrawer;
        if (!meta.showWalkthroughDrawer) dom.walkthroughDrawer.open = false;
    }

    // Tier 1 Novice shows dedicated Training Construct instead of standard module tabs
    const isNovice = meta.id === 'novice';
    if (dom.noviceRoot) dom.noviceRoot.hidden = !isNovice;
    if (dom.moduleTabsNav) dom.moduleTabsNav.hidden = isNovice;

    if (isNovice) {
        dom.tabPanels.forEach(p => { p.hidden = true; });
        return;
    }

    // Configure visible tabs & labels for Casual (3 tabs) vs Avid / Sharp (5 tabs)
    const allowedTabs = meta.tabs;
    if (!allowedTabs.includes(state.activeTab)) {
        state.activeTab = meta.defaultTab || 'upsets';
    }

    if (dom.moduleTabsNav) {
        dom.moduleTabsNav.classList.toggle('is-four', allowedTabs.length === 4);
        dom.moduleTabsNav.classList.toggle('is-five', allowedTabs.length === 5);
        dom.moduleTabsNav.classList.toggle('is-six', allowedTabs.length === 6);
    }

    let visibleIdx = 0;
    dom.tabButtons.forEach(btn => {
        const key = btn.dataset.tabTarget;
        const visible = allowedTabs.includes(key);
        btn.hidden = !visible;
        if (visible) {
            visibleIdx++;
            const idxEl = btn.querySelector('.tab-idx');
            const lblEl = btn.querySelector('.tab-label-text');
            if (idxEl) idxEl.textContent = String(visibleIdx).padStart(2, '0');
            if (lblEl && meta.tabLabels?.[key]) lblEl.textContent = meta.tabLabels[key];
        }
        const active = visible && key === state.activeTab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
    });

    dom.tabPanels.forEach(panel => {
        panel.hidden = panel.dataset.tabPanel !== state.activeTab;
    });
}

function setExperienceLevel(tierId) {
    const meta = getTierMeta(tierId);
    state.experienceLevel = meta.id;
    persistTier(meta.id);
    syncTierChrome();
    if (slateData) {
        renderAllViews();
    }
}

dom.tierButtons.forEach(btn => {
    btn.addEventListener('click', () => setExperienceLevel(btn.dataset.tierBtn));
});

function setActiveTab(tabKey) {
    state.activeTab = tabKey;
    syncTierChrome();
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
    if (slateData) {
        loadSlate({ refresh: false });
    }
});

function setDateWindow(nextWin) {
    if (!['all', 'today', 'future'].includes(nextWin)) return;
    state.dateWindow = nextWin;
    persistDateWindow(nextWin);
    // Reset board sport filter if current sport has 0 games in the new window
    state.boardSport = 'ALL';
    state.optimalSlotOverrides = {};
    state.optimalOpenAltSlot = null;
    renderAllViews();
}

dom.dateWindowButtons.forEach(btn => {
    btn.addEventListener('click', () => setDateWindow(btn.dataset.dateWindow));
});

if (dom.autoFutureToggle) {
    dom.autoFutureToggle.checked = state.autoFutureAfter8pm;
    dom.autoFutureToggle.addEventListener('change', () => {
        state.autoFutureAfter8pm = dom.autoFutureToggle.checked;
        saveAutoFuturePref(state.autoFutureAfter8pm);
        if (state.autoFutureAfter8pm && getEasternHour() >= 20 && state.dateWindow !== 'future') {
            setDateWindow('future');
        }
    });
}

dom.lateDaySwitchBtn?.addEventListener('click', () => setDateWindow('future'));
dom.lateDayDismissBtn?.addEventListener('click', () => {
    state.lateDayDismissed = true;
    if (dom.lateDayBanner) dom.lateDayBanner.hidden = true;
});

dom.refreshMissingDailyBtn?.addEventListener('click', () => {
    const ids = state.missingDailyFutureIds || [];
    if (!ids.length) return;
    loadSlate({ refresh: true, sport: ids.join(',') });
});

dom.futureDailyDismissBtn?.addEventListener('click', () => {
    state.futureDailyDismissed = true;
    if (dom.futureDailyBanner) dom.futureDailyBanner.hidden = true;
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

async function handleLogRawVaultTickets(rawTickets, { switchToVaultList = false, clearCsvPreview = false } = {}) {
    const incoming = Array.isArray(rawTickets) ? rawTickets.filter(Boolean) : [];
    if (!incoming.length) return 0;

    state.vaultTickets = [...incoming, ...state.vaultTickets].slice(0, 250);
    state.vaultSyncMsg = `Added ${incoming.length} custom ticket${incoming.length === 1 ? '' : 's'} to Vault (1 KV write)`;
    if (switchToVaultList) {
        state.vaultViewMode = 'list';
    }
    if (clearCsvPreview) {
        state.customCsvPreview = null;
        state.customCsvRawText = '';
    }
    await persistVault();
    renderAllViews();
    return incoming.length;
}

function formatShortEtTime(isoStr) {
    if (!isoStr) return '';
    const dt = new Date(isoStr);
    if (Number.isNaN(dt.getTime())) return '';
    try {
        return new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/New_York',
            hour: 'numeric',
            minute: '2-digit'
        }).format(dt);
    } catch {
        return '';
    }
}

function updateSportRefreshBadges(dateRes) {
    const sportMeta = slateData?.sportMeta || {};
    const rawGames = slateData?.games || [];
    const todayKey = dateRes?.todayKey || getEasternDateKey();
    const nowMs = Date.now();

    // Compute live future/today counts per sportId directly from slateData.games (works for both live KV & snapshot fallback)
    const liveCounts = {};
    for (const g of rawGames) {
        const ms = Date.parse(g.commenceTime || '');
        if (Number.isFinite(ms) && ms <= nowMs - 60_000) continue;
        const sId = g.sportId || (g.subLeague === 'Serie A' ? 'SERIEA' : (g.subLeague === 'La Liga' ? 'LALIGA' : (g.sport === 'Soccer' ? 'EPL' : g.sport)));
        if (!liveCounts[sId]) liveCounts[sId] = { today: 0, future: 0, total: 0 };
        liveCounts[sId].total += 1;
        const gKey = getEasternDateKey(new Date(ms));
        if (gKey === todayKey) liveCounts[sId].today += 1;
        else if (gKey > todayKey) liveCounts[sId].future += 1;
    }

    dom.sportRefreshBtns.forEach(btn => {
        const sId = btn.dataset.refreshSport;
        const metaSpan = btn.querySelector('[data-sport-meta]');
        const m = sportMeta[sId] || null;
        const c = liveCounts[sId] || { today: 0, future: 0, total: 0 };
        const futCount = m && Number.isFinite(m.futureCount) ? m.futureCount : c.future;
        const todCount = m && Number.isFinite(m.todayCount) ? m.todayCount : c.today;
        const syncTime = m?.fetchedAt ? formatShortEtTime(m.fetchedAt) : '';

        if (metaSpan) {
            const bits = [`${futCount} fut`];
            if (syncTime) bits.push(syncTime);
            metaSpan.textContent = `· ${bits.join(' · ')}`;
        }

        const isZeroFuture = futCount === 0;
        btn.classList.toggle('is-zero-future', isZeroFuture && state.dateWindow === 'future');
        btn.classList.toggle('has-future', futCount > 0);
        btn.title = `${sId}: ${todCount} today, ${futCount} future day${futCount === 1 ? '' : 's'}${syncTime ? ` · Last synced ${syncTime} EST` : ''}${m?.cache ? ` (${m.cache})` : ''} — Click to refresh ${sId} only (1 credit)`;
    });

    // Check if daily sports (NBA, NHL, NCAAB) have 0 future games while FUTURE DAYS ONLY is active
    const dailyIds = ['NBA', 'NHL', 'NCAAB'];
    const missingDaily = dailyIds.filter(id => {
        const m = sportMeta[id];
        const fut = m && Number.isFinite(m.futureCount) ? m.futureCount : (liveCounts[id]?.future || 0);
        return fut === 0;
    });
    state.missingDailyFutureIds = missingDaily;

    const showFutureDailyBanner = state.dateWindow === 'future'
        && missingDaily.length > 0
        && !slateData?.usedFallback
        && !state.futureDailyDismissed
        && state.experienceLevel !== 'novice';

    if (dom.futureDailyBanner) {
        dom.futureDailyBanner.hidden = !showFutureDailyBanner;
        if (showFutureDailyBanner) {
            const oldestDailyTime = missingDaily
                .map(id => sportMeta[id]?.fetchedAt)
                .filter(Boolean)
                .sort()[0];
            const timeBit = oldestDailyTime ? ` (cached ${formatShortEtTime(oldestDailyTime)} EST)` : '';
            if (dom.futureDailyBannerText) {
                dom.futureDailyBannerText.textContent = `> ${missingDaily.join(', ')} currently show 0 future-day games${timeBit} — their KV cache predates FanDuel posting tomorrow's lines.`;
            }
            if (dom.refreshMissingDailyBtn) {
                dom.refreshMissingDailyBtn.textContent = `[PULL TOMORROW'S ${missingDaily.join('/')} (${missingDaily.length} CR)]`;
            }
        }
    }
}

function updateSlateHeader(dateRes) {
    if (!slateData) return;

    const srcMap = {
        'fanduel-live': { text: 'FANDUEL LIVE FEED', cls: 'is-good' },
        'espn-scoreboard': { text: 'ESPN LIVE FALLBACK', cls: 'is-warn' },
        'demo-snapshot': { text: 'VERIFIED SNAPSHOT MODE', cls: 'is-cyan' }
    };
    const badge = srcMap[slateData.source] || srcMap['demo-snapshot'];
    dom.sourceBadge.textContent = badge.text;
    dom.sourceBadge.className = `status-pill ${badge.cls}`;

    const fmtFullEt = (iso) => new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        timeZoneName: 'short'
    }).format(new Date(iso));

    const latestIso = slateData.latestSyncedAt || slateData.fetchedAt;
    const oldestIso = slateData.oldestSyncedAt || latestIso;
    const latestStr = latestIso ? fmtFullEt(latestIso) : 'Now';
    const oldestShort = oldestIso ? formatShortEtTime(oldestIso) : '';
    const latestShort = latestIso ? formatShortEtTime(latestIso) : '';
    const syncRangeStr = (oldestShort && latestShort && oldestShort !== latestShort)
        ? `Cached ${oldestShort}–${latestStr}`
        : `Synced ${latestStr}`;

    const cacheTag = slateData.servedFromCache ? ` (${slateData.servedFromCache})` : '';
    if (dateRes) {
        if (dom.dwCountAll) dom.dwCountAll.textContent = `(${dateRes.allCount})`;
        if (dom.dwCountToday) dom.dwCountToday.textContent = `(${dateRes.todayCount})`;
        if (dom.dwCountFuture) dom.dwCountFuture.textContent = `(${dateRes.futureCount})`;

        dom.dateWindowButtons.forEach(btn => {
            const active = btn.dataset.dateWindow === state.dateWindow;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });

        const winLabel = state.dateWindow === 'future'
            ? `Showing ${dateRes.games.length} future-day game${dateRes.games.length === 1 ? '' : 's'} (skipping ${dateRes.todayCount} today)`
            : (state.dateWindow === 'today'
                ? `Showing ${dateRes.games.length} game${dateRes.games.length === 1 ? '' : 's'} today (${dateRes.futureCount} future hidden)`
                : `${dateRes.allCount} upcoming games (${dateRes.todayCount} today · ${dateRes.futureCount} future)`);

        dom.syncMeta.textContent = `${winLabel} · ${syncRangeStr}${cacheTag}`;

        const showLatePrompt = dateRes.isLateEvening && state.dateWindow !== 'future' && dateRes.futureCount > 0 && !state.lateDayDismissed && state.experienceLevel !== 'novice';
        if (dom.lateDayBanner) {
            dom.lateDayBanner.hidden = !showLatePrompt;
            if (showLatePrompt && dom.lateDayBannerText) {
                dom.lateDayBannerText.textContent = `> LATE SLATE DETECTED (EST): Skip today's remaining ${dateRes.todayCount} game${dateRes.todayCount === 1 ? '' : 's'} and focus on ${dateRes.futureCount} upcoming future-day game${dateRes.futureCount === 1 ? '' : 's'} (0 extra credits).`;
            }
        }
    } else {
        dom.syncMeta.textContent = `${slateData.games.length} upcoming games · ${syncRangeStr}${cacheTag}`;
    }

    updateSportRefreshBadges(dateRes);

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
        onUpdateCustomState(patch, opts = {}) {
            Object.assign(state, patch);
            renderVaultOnly();
            if (opts.preserveFocusId) {
                const el = document.getElementById(opts.preserveFocusId);
                if (el) {
                    el.focus();
                    const len = el.value.length;
                    try { el.setSelectionRange(len, len); } catch { /* ignore */ }
                }
            }
        },
        onLogRawVaultTickets: handleLogRawVaultTickets,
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
    const rawGames = slateData.games;
    const dateRes = filterGamesByDateWindow(rawGames, state.dateWindow);
    const games = dateRes.games;
    state.activeFilteredGames = games;

    if (!state.sandboxGameId || !games.some(g => g.id === state.sandboxGameId)) {
        const hull = games.find(g => /hull/i.test(g.homeTeam) || /hull/i.test(g.awayTeam));
        const initGame = hull || games[0];
        if (initGame) {
            state.sandboxGameId = initGame.id;
            state.sandboxSide = initGame.odds.home > initGame.odds.away ? 'home' : 'away';
        } else {
            state.sandboxGameId = '';
        }
    }

    syncTierChrome();
    updateSlateHeader(dateRes);

    // TIER 1 ("I KNOW NOTHING"): Render interactive Training Construct & Play-Money Simulator
    if (state.experienceLevel === 'novice') {
        renderNoviceTutorial(dom.noviceRoot, games.length ? games : rawGames, state, {
            onUpdateNovice(patch) {
                Object.assign(state, patch);
                renderAllViews();
            },
            onGraduateToCasual() {
                setExperienceLevel('casual');
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
        return;
    }

    // MODULE 01: Dense Quant Table in Sharp mode vs Card Radar in Casual/Avid
    const sendToSandbox = (gameId, sideKey) => {
        state.sandboxSport = 'ALL';
        state.sandboxGameId = gameId;
        state.sandboxSide = sideKey;
        renderAllViews();
        setActiveTab('sandbox');
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (state.experienceLevel === 'sharp') {
        renderQuantScanner(dom.upsetsRoot, games, state, {
            onChangeQuant(patch) {
                Object.assign(state, patch);
                renderAllViews();
            },
            onChangeBoardFilter(patch) {
                Object.assign(state, patch);
                renderAllViews();
            },
            onSendToSandbox: sendToSandbox
        });
    } else {
        renderUpsetsBoard(dom.upsetsRoot, games, state, {
            onChangeBoardFilter(patch) {
                Object.assign(state, patch);
                renderUpsetsBoard(dom.upsetsRoot, games, state, this);
            },
            onSendToSandbox: sendToSandbox
        });
    }

    renderDailyOptimalParlay(dom.optimalRoot, games, state, {
        onChangeOptimal(patch) {
            Object.assign(state, patch);
            renderAllViews();
        },
        onLogParlays: handleLogParlays
    });

    renderParlayLab(dom.parlayRoot, games, state, {
        onChangeParlayConfig(patch) {
            Object.assign(state, patch);
            renderAllViews();
        },
        onLogParlays: handleLogParlays,
        onSwitchTier: setExperienceLevel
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
        onLogParlays: handleLogParlays,
        onResetDateWindow() {
            setDateWindow('all');
        },
        onOpenCustomAuditor() {
            state.vaultViewMode = 'builder';
            setActiveTab('vault');
            renderVaultOnly();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    });

    if (state.experienceLevel !== 'casual') {
        renderMathExplainer(dom.mathRoot, games, state);
    }
    renderVaultOnly();
}

async function loadSlate({ refresh = false, sport = '' } = {}) {
    if (dom.refreshBtn) {
        dom.refreshBtn.disabled = true;
        const spCount = sport ? sport.split(',').filter(Boolean).length : 0;
        dom.refreshBtn.textContent = sport
            ? `[REFRESHING ${sport.replace(/,/g, '/')} (${spCount} CR)...]`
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

    if (refresh) {
        state.futureDailyDismissed = false;
        if (!sport) clearIntelCache();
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

syncTierChrome();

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
        dom.noviceRoot.innerHTML = '';
        dom.upsetsRoot.innerHTML = '';
        dom.optimalRoot.innerHTML = '';
        dom.parlayRoot.innerHTML = '';
        dom.sandboxRoot.innerHTML = '';
        dom.mathRoot.innerHTML = '';
        dom.vaultRoot.innerHTML = '';
    }
});

authController.bootstrap();
