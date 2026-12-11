import { HUB_AIRPORTS } from './data/airportsData.js';
import { calculateLayoverBudget, buildLayoverExport, copyToClipboard } from './utils/layoverMath.js';
import { renderLayoverControls, renderLayoverOutput } from './components/layoverView.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    airportCode: HUB_AIRPORTS.some(a => a.code === params.get('airport')) ? params.get('airport') : 'AMS',
    layoverHrs: 5.5,
    isInternational: true,
    hasTrustedTraveler: true,
    needBagStorage: false,
    transitMode: 'rail'
};

const dom = {
    ctrlRoot: document.getElementById('layoverCtrlRoot'),
    outRoot: document.getElementById('layoverOutRoot')
};

function getAirport() {
    return HUB_AIRPORTS.find(a => a.code === state.airportCode) || HUB_AIRPORTS[0];
}

function renderAll() {
    const airport = getAirport();
    const calc = calculateLayoverBudget(airport, state);
    renderLayoverControls(dom.ctrlRoot, state);
    renderLayoverOutput(dom.outRoot, { airport, state, calc });
}

dom.ctrlRoot.addEventListener('change', (e) => {
    if (e.target.id === 'airportSelect') state.airportCode = e.target.value;
    if (e.target.id === 'flightTypeSelect') state.isInternational = e.target.value === 'intl';
    if (e.target.id === 'trustedSelect') {
        state.hasTrustedTraveler = e.target.value.startsWith('fast');
        state.needBagStorage = e.target.value.endsWith('store');
    }
    renderAll();
});

dom.ctrlRoot.addEventListener('input', (e) => {
    if (e.target.id !== 'layoverHrsRange') return;
    state.layoverHrs = Number(e.target.value);
    const valEl = document.getElementById('layoverHrsVal');
    if (valEl) valEl.textContent = `${state.layoverHrs} hrs`;
    const airport = getAirport();
    renderLayoverOutput(dom.outRoot, { airport, state, calc: calculateLayoverBudget(airport, state) });
});

dom.outRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyLayoverBtn');
    if (!btn) return;
    const airport = getAirport();
    const calc = calculateLayoverBudget(airport, state);
    copyToClipboard(buildLayoverExport(airport, state, calc), btn, 'Copy Layover Plan');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
