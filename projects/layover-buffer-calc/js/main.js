import { HUB_AIRPORTS } from './data/airportsData.js';
import {
    calculateLayoverBudget,
    generateLayoverIcs,
    buildLayoverExport,
    copyToClipboard
} from './utils/layoverMath.js';
import { renderLayoverControls, renderLayoverOutput } from './components/layoverView.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const defaultDate = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);

const state = {
    airportCode: HUB_AIRPORTS.some(a => a.code === params.get('airport')) ? params.get('airport') : 'AMS',
    layoverDate: defaultDate,
    landingTime: '11:00',
    departureTime: '17:00',
    customTransitMins: 28,
    isInternational: true,
    hasTrustedTraveler: true,
    needBagStorage: false
};

const dom = {
    ctrlRoot: document.getElementById('layoverCtrlRoot'),
    outRoot: document.getElementById('layoverOutRoot')
};

function getAirport() {
    if (state.airportCode === 'CUSTOM') {
        return {
            code: 'CUSTOM',
            name: 'Custom Airport Hub',
            city: 'Destination City Center',
            transitMinsOneWay: Number(state.customTransitMins) || 28,
            transitLine: `Custom airport-to-downtown transit (~${state.customTransitMins} mins each way)`,
            mission: 'Pick one neighborhood café, park, or museum right next to your airport transit station so you never get stuck across town.',
            airsideTip: 'Find a quiet lounge or gate area with power outlets, hydrate, and stretch before boarding.'
        };
    }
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
    if (e.target.id === 'layDateIn' && e.target.value) state.layoverDate = e.target.value;
    if (e.target.id === 'landTimeIn' && e.target.value) state.landingTime = e.target.value;
    if (e.target.id === 'depTimeIn' && e.target.value) state.departureTime = e.target.value;
    if (e.target.id === 'customTransitIn') state.customTransitMins = Math.max(5, Math.min(120, Number(e.target.value) || 28));
    if (e.target.id === 'flightTypeSelect') state.isInternational = e.target.value === 'intl';
    if (e.target.id === 'trustedSelect') {
        state.hasTrustedTraveler = e.target.value.startsWith('fast');
        state.needBagStorage = e.target.value.endsWith('store');
    }
    renderAll();
});

dom.outRoot.addEventListener('click', (e) => {
    const airport = getAirport();
    const calc = calculateLayoverBudget(airport, state);

    if (e.target.closest('#downloadLayoverIcsBtn')) {
        const ics = generateLayoverIcs(airport, state, calc);
        const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `layover-alarms-${airport.code.toLowerCase()}-${state.layoverDate}.ics`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        return;
    }

    const btn = e.target.closest('#copyLayoverBtn');
    if (btn) {
        copyToClipboard(buildLayoverExport(airport, state, calc), btn, 'Copy Layover Plan');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
