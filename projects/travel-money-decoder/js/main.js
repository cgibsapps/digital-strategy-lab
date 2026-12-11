import { COUNTRIES_MONEY } from './data/currenciesData.js';
import { fetchLiveFxRates } from './services/fxService.js';
import { calculateMoneyBreakdown, buildMoneyCheatSheet, copyToClipboard } from './utils/moneyMath.js';
import { renderMoneyInput } from './components/moneyInput.js';
import { renderMoneyOutput } from './components/moneyOutput.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initCountry = COUNTRIES_MONEY.find(c => c.id === params.get('country')) || COUNTRIES_MONEY[0];

const state = {
    countryId: initCountry.id,
    localAmount: initCountry.sampleBill,
    dccMarkupPct: 7.5
};

let fxState = {
    sourceMode: 'loading',
    sourceLabel: 'Fetching live ECB rates from Frankfurter API...',
    rates: {}
};

const dom = {
    inputRoot: document.getElementById('moneyInputRoot'),
    outputRoot: document.getElementById('moneyOutputRoot')
};

function getCountry() {
    return COUNTRIES_MONEY.find(c => c.id === state.countryId) || COUNTRIES_MONEY[0];
}

function getEffectiveRate(countryObj) {
    const liveVal = fxState.rates?.[countryObj.code];
    return typeof liveVal === 'number' && liveVal > 0 ? liveVal : countryObj.fallbackRate;
}

function renderOutputOnly() {
    const countryObj = getCountry();
    renderMoneyOutput(dom.outputRoot, {
        countryObj,
        state,
        ratePerUsd: getEffectiveRate(countryObj)
    });
}

function renderAll() {
    renderMoneyInput(dom.inputRoot, { state, fxState });
    renderOutputOnly();
}

async function loadFx({ forceRefresh = false } = {}) {
    fxState = { sourceMode: 'loading', sourceLabel: 'Fetching live ECB rates from Frankfurter API...', rates: fxState.rates };
    renderAll();
    fxState = await fetchLiveFxRates({ forceRefresh });
    renderAll();
}

dom.inputRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="refresh-fx"]')) {
        loadFx({ forceRefresh: true });
    }
});

dom.inputRoot.addEventListener('change', (e) => {
    if (e.target.id === 'countrySelect') {
        state.countryId = e.target.value;
        const c = getCountry();
        state.localAmount = c.sampleBill;
        renderAll();
        return;
    }
    if (e.target.id === 'dccSelect') {
        state.dccMarkupPct = Number(e.target.value);
        renderOutputOnly();
    }
});

dom.inputRoot.addEventListener('input', (e) => {
    if (e.target.id === 'localAmtInput') {
        state.localAmount = Math.max(0.01, Number(e.target.value) || 0);
        renderOutputOnly();
    }
});

dom.outputRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyMoneyBtn');
    if (!btn) return;
    const countryObj = getCountry();
    const calc = calculateMoneyBreakdown({
        countryObj,
        localAmount: state.localAmount,
        ratePerUsd: getEffectiveRate(countryObj),
        dccMarkupPct: state.dccMarkupPct
    });
    copyToClipboard(buildMoneyCheatSheet(countryObj, calc, fxState.sourceLabel), btn, 'Copy Country Money Cheat Sheet');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => loadFx(), { once: true });
} else {
    loadFx();
}
