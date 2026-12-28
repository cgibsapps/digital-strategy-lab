import { CORRIDORS } from './data/corridorsData.js';
import { calculateCorridorComparison, buildCorridorExport, copyToClipboard, miToKm } from './utils/corridorMath.js';
import { buildLiveCityCorridor } from './services/routeGeoService.js';
import { renderCorridorControls } from './components/corridorControls.js';
import { renderCorridorOutput } from './components/corridorOutput.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    corridorId: CORRIDORS.some(c => c.id === params.get('corridor')) ? params.get('corridor') : 'dc-raleigh',
    liveCorridor: null,
    customMiles: 360,
    travelers: 2,
    vehicleType: ['gas', 'diesel', 'ev'].includes(params.get('vehicle')) ? params.get('vehicle') : 'ev',
    airportTransit: 'metro',
    hasPreCheck: true,
    preCheckSprint: false,
    checkedBags: false
};

const citySearch = {
    origin: '',
    dest: '',
    loading: false,
    status: '',
    isError: false
};

const dom = {
    ctrlRoot: document.getElementById('corridorCtrlRoot'),
    outRoot: document.getElementById('corridorOutRoot')
};

function getCorridor() {
    if (state.corridorId === 'live-cities' && state.liveCorridor) {
        return state.liveCorridor;
    }
    return CORRIDORS.find(c => c.id === state.corridorId) || CORRIDORS[0];
}

function renderAll() {
    const corridor = getCorridor();
    const calc = calculateCorridorComparison(corridor, state);
    renderCorridorControls(dom.ctrlRoot, { state, corridor, citySearch });
    renderCorridorOutput(dom.outRoot, { corridor, state, calc });
}

dom.ctrlRoot.addEventListener('submit', async (e) => {
    if (e.target.id !== 'cityPairForm') return;
    e.preventDefault();
    const oIn = dom.ctrlRoot.querySelector('#originCityIn');
    const dIn = dom.ctrlRoot.querySelector('#destCityIn');
    citySearch.origin = (oIn?.value || '').trim();
    citySearch.dest = (dIn?.value || '').trim();

    if (!citySearch.origin || !citySearch.dest) {
        citySearch.isError = true;
        citySearch.status = 'Enter both a starting city and a destination city (e.g. Richmond, VA and Burlington, VT).';
        renderAll();
        return;
    }

    citySearch.loading = true;
    citySearch.isError = false;
    citySearch.status = `Geocoding ${citySearch.origin} → ${citySearch.dest} via Open-Meteo...`;
    renderAll();

    try {
        const liveCorr = await buildLiveCityCorridor(citySearch.origin, citySearch.dest);
        state.liveCorridor = liveCorr;
        state.corridorId = 'live-cities';
        citySearch.loading = false;
        citySearch.isError = false;
        citySearch.status = `Live route loaded: ${liveCorr.from} → ${liveCorr.to} (~${liveCorr.miles.toLocaleString('en-US')} mi / ${miToKm(liveCorr.miles).toLocaleString('en-US')} km highway estimate).`;
        renderAll();
    } catch (err) {
        citySearch.loading = false;
        citySearch.isError = true;
        citySearch.status = err?.message || 'Could not geocode those cities right now.';
        renderAll();
    }
});

dom.ctrlRoot.addEventListener('change', (e) => {
    if (e.target.id === 'corridorSelect') {
        state.corridorId = e.target.value;
        renderAll();
        return;
    }
    if (e.target.id === 'travelersSelect') {
        state.travelers = Number(e.target.value);
        renderAll();
        return;
    }
    if (e.target.id === 'vehicleSelect') {
        state.vehicleType = e.target.value;
        renderAll();
        return;
    }
    if (e.target.id === 'transitSelect') {
        state.airportTransit = e.target.value;
        renderAll();
        return;
    }
    if (e.target.id === 'tsaSelect') {
        const val = e.target.value;
        state.hasPreCheck = val.startsWith('pre');
        state.preCheckSprint = val === 'pre-sprint';
        state.checkedBags = val.endsWith('bag');
        renderAll();
    }
});

dom.ctrlRoot.addEventListener('input', (e) => {
    if (e.target.id === 'originCityIn') { citySearch.origin = e.target.value; return; }
    if (e.target.id === 'destCityIn') { citySearch.dest = e.target.value; return; }
    if (e.target.id !== 'customMilesRange') return;
    state.customMiles = Number(e.target.value);
    const lbl = document.getElementById('customDistLabel');
    if (lbl) lbl.textContent = `${state.customMiles.toLocaleString('en-US')} miles (${miToKm(state.customMiles).toLocaleString('en-US')} km)`;
    const corridor = getCorridor();
    renderCorridorOutput(dom.outRoot, { corridor, state, calc: calculateCorridorComparison(corridor, state) });
});

dom.outRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyCorridorBtn');
    if (!btn) return;
    const corridor = getCorridor();
    const calc = calculateCorridorComparison(corridor, state);
    copyToClipboard(buildCorridorExport(corridor, state, calc), btn, 'Copy Door-to-Door Comparison');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
