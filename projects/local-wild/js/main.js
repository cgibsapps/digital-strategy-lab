import { fetchLocalWildlife } from './services/wildlifeApi.js';
import { buildEditorialKit, buildMacroFunnelData, LENS_META } from './data/editorialTemplates.js';
import { renderStoryCard, formatSpeciesExportText, attachImageFallbacks } from './components/storyCard.js';
import { renderStrategistBar } from './components/strategistOverlay.js';
import { copyToClipboard, escapeHtml } from './utils/helpers.js';

// Support clean iframe embedding (?embed=true) and optional deep-link (?strategist=true)
const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    zip: '20001',
    lens: 'neighbors',
    taxon: 'all',
    strategistMode: params.get('strategist') === 'true',
    currentResult: null,
    currentKits: []
};

const zipForm = document.getElementById('zipForm');
const zipInput = document.getElementById('zipInput');
const searchBtn = document.getElementById('searchBtn');
const presetButtons = document.getElementById('presetButtons');
const lensControl = document.getElementById('lensControl');
const taxonControl = document.getElementById('taxonControl');
const locationTitle = document.getElementById('locationTitle');
const statusMeta = document.getElementById('statusMeta');
const cardsContainer = document.getElementById('cardsContainer');
const copyAllBtn = document.getElementById('copyAllBtn');
const strategistToggleBtn = document.getElementById('strategistToggleBtn');
const strategistBar = document.getElementById('strategistBar');

function updatePressedStates() {
    presetButtons.querySelectorAll('[data-zip]').forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.zip === state.zip ? 'true' : 'false');
    });
    lensControl.querySelectorAll('[data-lens]').forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.lens === state.lens ? 'true' : 'false');
    });
    taxonControl.querySelectorAll('[data-taxon]').forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.taxon === state.taxon ? 'true' : 'false');
    });
}

function syncStrategistModeUI() {
    document.body.classList.toggle('strategist-mode', state.strategistMode);
    strategistToggleBtn.setAttribute('aria-pressed', state.strategistMode ? 'true' : 'false');

    const labelEl = strategistToggleBtn.querySelector('.toggle-label');
    if (labelEl) {
        labelEl.textContent = state.strategistMode ? 'Strategist Mode: ON' : 'Strategist Mode: OFF';
    }

    if (state.strategistMode && state.currentResult) {
        const funnelData = buildMacroFunnelData(state.currentResult.location, state.lens, state.taxon);
        renderStrategistBar(strategistBar, funnelData);
        strategistBar.hidden = false;
    } else {
        strategistBar.hidden = true;
    }
}

function renderKits() {
    if (!state.currentResult) return;
    const { location, species, sourceMode, searchMeta } = state.currentResult;

    const lensLabel = LENS_META[state.lens]?.label || 'Everyday Neighbors';
    locationTitle.textContent = `${location.city}, ${location.state} (${location.zip})`;

    const badgeClass = sourceMode === 'live' ? 'status-live' : 'status-fallback';
    const badgeLabel = sourceMode === 'live' ? 'Live iNaturalist API' : 'Cached Field Snapshot';

    statusMeta.innerHTML = `
        <span class="status-pill ${badgeClass}">${badgeLabel}</span>
        <span>${escapeHtml(searchMeta)}</span>
        <span>&bull;</span>
        <span>Voice: <strong>${escapeHtml(lensLabel)}</strong></span>
    `;

    state.currentKits = species.map(sp => ({
        species: sp,
        kit: buildEditorialKit(sp, location, state.lens)
    }));

    cardsContainer.innerHTML = state.currentKits
        .map((entry, idx) => renderStoryCard(entry.species, entry.kit, idx))
        .join('');

    attachImageFallbacks(cardsContainer);
    copyAllBtn.disabled = state.currentKits.length === 0;
    syncStrategistModeUI();
}

async function loadLocation(zip) {
    state.zip = String(zip).trim();
    zipInput.value = state.zip;
    updatePressedStates();

    searchBtn.disabled = true;
    copyAllBtn.disabled = true;
    strategistBar.hidden = true;
    locationTitle.textContent = `Searching sightings near ${state.zip}…`;
    statusMeta.innerHTML = '';
    cardsContainer.innerHTML = `<div class="loading-state">Pulling recent research-grade wildlife observations and building editorial kits&hellip;</div>`;

    try {
        state.currentResult = await fetchLocalWildlife(state.zip, state.taxon);
        renderKits();
    } catch (err) {
        state.currentResult = null;
        state.currentKits = [];
        locationTitle.textContent = 'Could Not Load Sightings';
        cardsContainer.innerHTML = `
            <div class="error-state" role="alert">
                <strong>${escapeHtml(err.message || 'Unable to fetch sightings right now.')}</strong>
                <p>Double-check your 5-digit U.S. ZIP code or try Washington, DC, Bozeman, MT, or Outer Banks, NC above.</p>
            </div>
        `;
    } finally {
        searchBtn.disabled = false;
    }
}

zipForm.addEventListener('submit', e => {
    e.preventDefault();
    const rawZip = zipInput.value.trim();
    if (!/^\d{5}$/.test(rawZip)) {
        cardsContainer.innerHTML = `
            <div class="error-state" role="alert">
                <strong>Please enter a valid 5-digit U.S. ZIP code</strong> (for example, <code>20001</code> or <code>59715</code>).
            </div>
        `;
        zipInput.focus();
        return;
    }
    loadLocation(rawZip);
});

presetButtons.addEventListener('click', e => {
    const btn = e.target.closest('[data-zip]');
    if (!btn) return;
    loadLocation(btn.dataset.zip);
});

lensControl.addEventListener('click', e => {
    const btn = e.target.closest('[data-lens]');
    if (!btn) return;
    state.lens = btn.dataset.lens;
    updatePressedStates();
    // Instant client-side voice & funnel strategy swap
    renderKits();
});

taxonControl.addEventListener('click', e => {
    const btn = e.target.closest('[data-taxon]');
    if (!btn) return;
    state.taxon = btn.dataset.taxon;
    updatePressedStates();
    loadLocation(state.zip);
});

strategistToggleBtn.addEventListener('click', () => {
    state.strategistMode = !state.strategistMode;
    syncStrategistModeUI();
});

cardsContainer.addEventListener('click', async e => {
    const btn = e.target.closest('[data-copy-index]');
    if (!btn || !state.currentResult) return;
    const idx = Number(btn.dataset.copyIndex);
    const entry = state.currentKits[idx];
    if (!entry) return;

    const text = formatSpeciesExportText(
        entry.species,
        entry.kit,
        state.currentResult.location,
        state.strategistMode
    );
    const ok = await copyToClipboard(text);
    const original = btn.textContent;
    btn.textContent = ok ? 'Copied Kit ✓' : 'Copy Unavailable';
    setTimeout(() => { btn.textContent = original; }, 2000);
});

copyAllBtn.addEventListener('click', async () => {
    if (!state.currentResult || state.currentKits.length === 0) return;
    const { location } = state.currentResult;
    const lensLabel = LENS_META[state.lens]?.label || 'Everyday Neighbors';

    const headerLines = [
        `LOCAL WILD EDITORIAL CONTENT KIT`,
        `Location: ${location.city}, ${location.state} (${location.zip})`,
        `Audience Voice: ${lensLabel}`,
        `Strategist Funnel Notes: ${state.strategistMode ? 'Included' : 'Off'}`,
        `========================================`,
        ''
    ];

    if (state.strategistMode) {
        const funnel = buildMacroFunnelData(location, state.lens, state.taxon);
        headerLines.push(
            `FULL-FUNNEL ARCHITECTURE (${funnel.contextSummary}):`,
            ...funnel.stages.map(s => `- ${s.step} (${s.title}): ${s.detail} [KPI: ${s.kpi}]`),
            '',
            `========================================`,
            ''
        );
    }

    const fullReport = [
        ...headerLines,
        ...state.currentKits.map((entry, i) => [
            `--- STORY #${i + 1} ---`,
            formatSpeciesExportText(entry.species, entry.kit, location, state.strategistMode),
            ''
        ].join('\n'))
    ].join('\n');

    const ok = await copyToClipboard(fullReport);
    const original = copyAllBtn.textContent;
    copyAllBtn.textContent = ok ? 'Copied Full 3-Species Kit ✓' : 'Copy Unavailable';
    setTimeout(() => { copyAllBtn.textContent = original; }, 2000);
});

// Sync initial toggle appearance & load default location
syncStrategistModeUI();
loadLocation(state.zip);