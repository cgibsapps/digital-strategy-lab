import { SPACES } from './data/regions.js';
import { buildMacroFunnel, buildSpaceStrategy } from './data/strategyBlueprint.js';
import { resolveLocationByZip } from './services/geoPhotoApi.js';
import { renderLookalikeDeck } from './components/lookalikeDeck.js';
import { renderSwapBuilder } from './components/swapBuilder.js';
import { renderStrategistBar } from './components/strategistOverlay.js';
import { buildExportPlanText, copyToClipboard, escapeHtml } from './utils/helpers.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    zip: '20001',
    location: null,
    ecoregion: null,
    lookalikeIndex: 0,
    activeSpace: 'balcony',
    selectedIds: [],
    strategistMode: params.get('strategist') === 'true'
};

const zipForm = document.getElementById('zipForm');
const zipInput = document.getElementById('zipInput');
const lookupBtn = document.getElementById('lookupBtn');
const presetButtons = document.getElementById('presetButtons');
const regionHeading = document.getElementById('regionHeading');
const regionMeta = document.getElementById('regionMeta');
const errorBanner = document.getElementById('errorBanner');
const strategistToggleBtn = document.getElementById('strategistToggleBtn');
const strategistBar = document.getElementById('strategistBar');
const lookalikeDeckRoot = document.getElementById('lookalikeDeckRoot');
const swapBuilderRoot = document.getElementById('swapBuilderRoot');

function syncPresetButtons() {
    presetButtons.querySelectorAll('[data-zip]').forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.zip === state.zip ? 'true' : 'false');
    });
}

function syncStrategistUI() {
    document.body.classList.toggle('strategist-mode', state.strategistMode);
    strategistToggleBtn.setAttribute('aria-pressed', state.strategistMode ? 'true' : 'false');

    const label = strategistToggleBtn.querySelector('.toggle-label');
    if (label) {
        label.textContent = state.strategistMode ? 'Strategist Mode: ON' : 'Strategist Mode: OFF';
    }

    if (state.strategistMode && state.location && state.ecoregion) {
        const funnelData = buildMacroFunnel({
            location: state.location,
            ecoregion: state.ecoregion,
            spaceMeta: SPACES[state.activeSpace],
            selectedCount: state.selectedIds.length
        });
        renderStrategistBar(strategistBar, funnelData);
        strategistBar.hidden = false;
    } else {
        strategistBar.hidden = true;
    }
}

function renderAll() {
    if (!state.location || !state.ecoregion) return;

    regionHeading.textContent = `${state.location.city}, ${state.location.state} (${state.location.zip})`;
    regionMeta.innerHTML = `
        <span class="eco-pill">${escapeHtml(state.ecoregion.name)}</span>
        <span>${escapeHtml(state.ecoregion.summary)}</span>
    `;

    renderLookalikeDeck(lookalikeDeckRoot, {
        lookalikes: state.ecoregion.lookalikes,
        activeIndex: state.lookalikeIndex,
        location: state.location,
        onSelectIndex: idx => {
            state.lookalikeIndex = idx;
            renderAll();
        }
    });

    renderSwapBuilder(swapBuilderRoot, {
        location: state.location,
        ecoregion: state.ecoregion,
        activeSpace: state.activeSpace,
        selectedIds: state.selectedIds,
        onSelectSpace: spaceId => {
            state.activeSpace = spaceId;
            renderAll();
        },
        onTogglePlant: plantId => {
            if (state.selectedIds.includes(plantId)) {
                state.selectedIds = state.selectedIds.filter(id => id !== plantId);
            } else if (state.selectedIds.length < 3) {
                state.selectedIds = [...state.selectedIds, plantId];
            }
            renderAll();
        },
        onClearPlan: () => {
            state.selectedIds = [];
            renderAll();
        },
        onCopyPlan: async btn => {
            const spaceMeta = SPACES[state.activeSpace];
            const selectedPlants = state.selectedIds
                .map(id => state.ecoregion.natives.find(p => p.id === id))
                .filter(Boolean);

            const funnelData = state.strategistMode
                ? buildMacroFunnel({
                    location: state.location,
                    ecoregion: state.ecoregion,
                    spaceMeta,
                    selectedCount: selectedPlants.length
                })
                : null;

            const spaceBlueprint = state.strategistMode
                ? buildSpaceStrategy({
                    location: state.location,
                    ecoregion: state.ecoregion,
                    spaceMeta,
                    selectedPlants
                })
                : null;

            const exportText = buildExportPlanText({
                location: state.location,
                ecoregion: state.ecoregion,
                spaceMeta,
                selectedPlants,
                lookalikes: state.ecoregion.lookalikes,
                strategistMode: state.strategistMode,
                funnelData,
                spaceBlueprint
            });

            const ok = await copyToClipboard(exportText);
            const original = btn.textContent;
            btn.textContent = ok ? 'Copied Plan ✓' : 'Copy Unavailable';
            setTimeout(() => { btn.textContent = original; }, 2000);
        }
    });

    syncStrategistUI();
}

async function loadZip(zip) {
    const cleanZip = String(zip).trim();
    errorBanner.hidden = true;
    lookupBtn.disabled = true;

    try {
        const result = await resolveLocationByZip(cleanZip);
        const regionChanged = !state.ecoregion || state.ecoregion.id !== result.ecoregion.id;

        state.zip = result.zip;
        state.location = result;
        state.ecoregion = result.ecoregion;
        zipInput.value = result.zip;

        if (regionChanged) {
            state.lookalikeIndex = 0;
            state.selectedIds = [];
        }

        syncPresetButtons();
        renderAll();
    } catch (err) {
        errorBanner.textContent = err.message || 'Could not load that ZIP code.';
        errorBanner.hidden = false;
    } finally {
        lookupBtn.disabled = false;
    }
}

zipForm.addEventListener('submit', e => {
    e.preventDefault();
    loadZip(zipInput.value);
});

presetButtons.addEventListener('click', e => {
    const btn = e.target.closest('[data-zip]');
    if (!btn) return;
    loadZip(btn.dataset.zip);
});

strategistToggleBtn.addEventListener('click', () => {
    state.strategistMode = !state.strategistMode;
    syncStrategistUI();
});

// Initial load on Washington, DC preset
loadZip(state.zip);