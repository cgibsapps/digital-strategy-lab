import { DESTINATIONS } from './data/destinationsData.js';
import { fetchLiveWeather, searchPlaces, buildCustomDestination } from './services/weatherService.js';
import { scoreMonths, buildSeasonPlanExport, copyToClipboard, fToC } from './utils/seasonMath.js';
import { renderControlsBar } from './components/controlsBar.js';
import { renderSeasonDashboard } from './components/seasonDashboard.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    continent: 'all',
    tier: 'all',
    destId: DESTINATIONS.some(d => d.id === params.get('dest')) ? params.get('dest') : 'oaxaca',
    customDest: null,
    idealTempF: 72,
    rainTolerance: 2,
    crowdSensitivity: 3
};

const searchState = {
    query: '',
    isSearching: false,
    matches: [],
    statusMsg: '',
    isError: false
};

let currentWeather = { sourceMode: 'loading', sourceLabel: 'Checking Open-Meteo...' };
let wxToken = 0;

const dom = {
    controlsRoot: document.getElementById('controlsRoot'),
    dashRoot: document.getElementById('dashboardRoot')
};

function getFilteredDests() {
    return DESTINATIONS.filter(d =>
        (state.continent === 'all' || d.continent === state.continent) &&
        (state.tier === 'all' || d.tier === state.tier)
    );
}

function getActiveDest() {
    const list = getFilteredDests();
    if (state.customDest) {
        return { dest: state.customDest, filteredDests: list };
    }
    const hit = list.find(d => d.id === state.destId) || list[0] || DESTINATIONS[0];
    state.destId = hit.id;
    return { dest: hit, filteredDests: list };
}

function renderAll() {
    const { dest, filteredDests } = getActiveDest();
    renderControlsBar(dom.controlsRoot, { state, filteredDests, weather: currentWeather, searchState });
    renderSeasonDashboard(dom.dashRoot, { dest, state, weather: currentWeather });
}

async function loadWeather({ forceRefresh = false } = {}) {
    const { dest } = getActiveDest();
    currentWeather = { sourceMode: 'loading', sourceLabel: 'Checking Open-Meteo...' };
    renderAll();

    const myToken = ++wxToken;
    const fetched = await fetchLiveWeather(dest, { forceRefresh });
    if (myToken !== wxToken || dest.id !== getActiveDest().dest.id) return;
    currentWeather = fetched;
    renderAll();
}

async function selectGeoMatch(geoPlace) {
    searchState.isSearching = true;
    searchState.isError = false;
    searchState.statusMsg = `Loading 12-month Open-Meteo climate history for ${geoPlace.name}...`;
    renderAll();

    try {
        const customDest = await buildCustomDestination(geoPlace);
        state.customDest = customDest;
        searchState.isSearching = false;
        searchState.statusMsg = `Loaded live 12-month climate archive for ${geoPlace.name}.`;
        await loadWeather({ forceRefresh: true });
    } catch {
        searchState.isSearching = false;
        searchState.isError = true;
        searchState.statusMsg = 'Could not load climate archive for that location right now. Please try another city.';
        renderAll();
    }
}

dom.controlsRoot.addEventListener('submit', async (e) => {
    if (e.target.id !== 'customPlaceForm') return;
    e.preventDefault();
    const input = dom.controlsRoot.querySelector('#customPlaceInput');
    const q = (input?.value || '').trim();
    searchState.query = q;
    if (!q) {
        searchState.isError = true;
        searchState.statusMsg = 'Type any city, town, or island name first (e.g. Reykjavik, Savannah, or Chiang Mai).';
        renderAll();
        return;
    }

    searchState.isSearching = true;
    searchState.isError = false;
    searchState.matches = [];
    searchState.statusMsg = `Searching Open-Meteo Geocoding for "${q}"...`;
    renderAll();

    try {
        const matches = await searchPlaces(q);
        if (!matches.length) {
            searchState.isSearching = false;
            searchState.isError = true;
            searchState.statusMsg = `No location matched "${q}". Try a nearby city name (e.g. "Savannah" or "Dubrovnik").`;
            renderAll();
            return;
        }
        searchState.matches = matches;
        await selectGeoMatch(matches[0]);
    } catch {
        searchState.isSearching = false;
        searchState.isError = true;
        searchState.statusMsg = 'Live geocoding search is temporarily unreachable. You can still browse all 36 curated destinations below.';
        renderAll();
    }
});

dom.controlsRoot.addEventListener('click', (e) => {
    const geoBtn = e.target.closest('[data-pick-geo]');
    if (geoBtn) {
        const hit = searchState.matches[Number(geoBtn.dataset.pickGeo)];
        if (hit) selectGeoMatch(hit);
        return;
    }

    if (e.target.closest('[data-action="clear-custom"]')) {
        state.customDest = null;
        searchState.matches = [];
        searchState.statusMsg = '';
        searchState.isError = false;
        loadWeather();
        return;
    }

    const cBtn = e.target.closest('[data-continent]');
    if (cBtn) {
        state.customDest = null;
        state.continent = cBtn.dataset.continent;
        loadWeather();
        return;
    }

    const tBtn = e.target.closest('[data-tier]');
    if (tBtn) {
        state.customDest = null;
        state.tier = tBtn.dataset.tier;
        loadWeather();
        return;
    }

    if (e.target.closest('[data-action="refresh-weather"]')) {
        loadWeather({ forceRefresh: true });
    }
});

dom.controlsRoot.addEventListener('change', (e) => {
    if (e.target.id === 'destSelect') {
        const val = e.target.value;
        if (!val.startsWith('custom-')) {
            state.customDest = null;
            state.destId = val;
            loadWeather();
        }
    }
});

dom.controlsRoot.addEventListener('input', (e) => {
    if (e.target.id === 'customPlaceInput') {
        searchState.query = e.target.value;
        return;
    }
    if (e.target.id === 'idealTempRange') {
        state.idealTempF = Number(e.target.value);
        const el = document.getElementById('idealTempVal');
        if (el) el.textContent = `${state.idealTempF}°F (${fToC(state.idealTempF)}°C)`;
        const { dest } = getActiveDest();
        renderSeasonDashboard(dom.dashRoot, { dest, state, weather: currentWeather });
        return;
    }
    if (e.target.id === 'rainTolRange') {
        state.rainTolerance = Number(e.target.value);
        const el = document.getElementById('rainTolVal');
        if (el) el.textContent = state.rainTolerance === 1 ? 'Dry Only' : state.rainTolerance === 2 ? 'Moderate' : "Don't Mind";
        const { dest } = getActiveDest();
        renderSeasonDashboard(dom.dashRoot, { dest, state, weather: currentWeather });
        return;
    }
    if (e.target.id === 'crowdSensRange') {
        state.crowdSensitivity = Number(e.target.value);
        const el = document.getElementById('crowdSensVal');
        if (el) el.textContent = state.crowdSensitivity === 3 ? 'High (Beat Crowds)' : state.crowdSensitivity === 2 ? 'Balanced' : 'Low';
        const { dest } = getActiveDest();
        renderSeasonDashboard(dom.dashRoot, { dest, state, weather: currentWeather });
    }
});

dom.dashRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copySeasonPlanBtn');
    if (!btn) return;
    const { dest } = getActiveDest();
    const top3 = [...scoreMonths(dest, state)].sort((a, b) => b.totalScore - a.totalScore).slice(0, 3);
    copyToClipboard(buildSeasonPlanExport(dest, top3, state), btn, 'Copy Shoulder-Season Plan');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => loadWeather(), { once: true });
} else {
    loadWeather();
}
