import { SAMPLE_PROFILES } from './data/sampleProfiles.js';
import { searchMusicBrainz, discoverRecommendedArtists } from './services/musicApi.js';
import { renderSeedControls, updateNichenessDisplay, renderAutocompleteResults } from './components/seedControls.js';
import { renderResultsToolbar } from './components/resultsToolbar.js';
import { renderArtistCards, handleAudioPreviewClick, stopActiveAudio } from './components/artistCards.js';
import { buildListenerExportText, buildScoutBriefText, copyToClipboard } from './utils/helpers.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const rawMinNiche = Number(params.get('minNiche'));
const initialMinNiche = Number.isFinite(rawMinNiche)
    ? Math.min(90, Math.max(0, Math.round(rawMinNiche / 5) * 5))
    : 0;

const dom = {
    seedControls: document.getElementById('seedControls'),
    statusBanner: document.getElementById('statusBanner'),
    resultsSection: document.getElementById('resultsSection'),
    resultsToolbar: document.getElementById('resultsToolbar'),
    recommendationsGrid: document.getElementById('recommendationsGrid')
};

const state = {
    seeds: [],
    searchMode: 'artist',
    minNicheness: initialMinNiche,
    lens: params.get('lens') === 'scout' ? 'scout' : 'listener',
    backingFilter: 'all',
    isLoading: false,
    autocompleteOptions: [],
    recommendations: [],
    lastSearchMeta: null
};

let searchTimer = null;

function hasThresholdDrift() {
    return state.lastSearchMeta !== null && state.minNicheness !== state.lastSearchMeta.minNicheness;
}

function syncBodyLensClass() {
    document.body.classList.toggle('scout-mode', state.lens === 'scout');
}

function setStatus(message = '', isError = false) {
    if (!message) {
        dom.statusBanner.classList.add('hidden');
        dom.statusBanner.textContent = '';
        dom.statusBanner.classList.remove('is-error');
        return;
    }
    dom.statusBanner.textContent = message;
    dom.statusBanner.classList.toggle('is-error', isError);
    dom.statusBanner.classList.remove('hidden');
}

function getVisibleArtists() {
    let list = [...state.recommendations];
    if (state.backingFilter === 'indieOnly') {
        list = list.filter(a => a.tierKey === 'indie' || a.tierKey === 'self');
    }
    if (state.lens === 'scout') {
        list.sort((a, b) => Number(b.scout.isBreakout) - Number(a.scout.isBreakout));
    }
    return list;
}

function renderSeedsUI() {
    renderSeedControls(dom.seedControls, {
        profiles: SAMPLE_PROFILES,
        seeds: state.seeds,
        searchMode: state.searchMode,
        minNicheness: state.minNicheness,
        needsResearch: hasThresholdDrift(),
        isLoading: state.isLoading
    });
}

function renderResultsUI() {
    if (state.recommendations.length === 0) {
        dom.resultsSection.classList.add('hidden');
        return;
    }

    syncBodyLensClass();
    const visible = getVisibleArtists();
    dom.resultsSection.classList.remove('hidden');

    renderResultsToolbar(dom.resultsToolbar, {
        lens: state.lens,
        backingFilter: state.backingFilter,
        visibleCount: visible.length,
        totalCount: state.recommendations.length,
        searchMeta: state.lastSearchMeta
    });

    renderArtistCards(dom.recommendationsGrid, {
        artists: visible,
        lens: state.lens,
        totalSeeds: state.seeds.length
    });
}

async function runDiscovery() {
    if (state.seeds.length === 0 || state.isLoading) return;

    stopActiveAudio();
    state.isLoading = true;
    renderSeedsUI();
    setStatus(`Starting discovery (Minimum Nicheness: ${state.minNicheness}+)...`);

    try {
        const { artists, meta } = await discoverRecommendedArtists(state.seeds, {
            minNicheness: state.minNicheness,
            onProgress: (msg) => setStatus(msg)
        });
        state.recommendations = artists;
        state.lastSearchMeta = meta;

        if (artists.length === 0) {
            dom.resultsSection.classList.add('hidden');
            const msg = meta.poolScanned > 0
                ? `Scanned ${meta.poolScanned} related artists, but none had a Nicheness Score of ${meta.minNicheness} or higher. Try lowering the Minimum Nicheness slider or adding more underground seed artists.`
                : 'No overlapping similar artists found for those seeds yet. Try adding 1–2 broader artists or loading a sample profile.';
            setStatus(msg, true);
        } else {
            setStatus('');
            renderResultsUI();
        }
    } catch (err) {
        console.error(err);
        setStatus('Could not reach /api/music. If testing locally, run "npx wrangler pages dev ." instead of python3 -m http.server.', true);
    } finally {
        state.isLoading = false;
        renderSeedsUI();
    }
}

// Seed Controls Click Delegation
dom.seedControls.addEventListener('click', (e) => {
    const profileBtn = e.target.closest('[data-profile]');
    if (profileBtn) {
        const profile = SAMPLE_PROFILES[profileBtn.dataset.profile];
        if (!profile) return;
        state.seeds = profile.seeds.map(s => ({ ...s }));
        state.backingFilter = 'all';
        renderSeedsUI();
        runDiscovery();
        return;
    }

    const modeBtn = e.target.closest('[data-search-mode]');
    if (modeBtn) {
        state.searchMode = modeBtn.dataset.searchMode;
        state.autocompleteOptions = [];
        renderSeedsUI();
        return;
    }

    const nichePresetBtn = e.target.closest('[data-niche-preset]');
    if (nichePresetBtn) {
        state.minNicheness = Number(nichePresetBtn.dataset.nichePreset);
        updateNichenessDisplay(dom.seedControls, {
            minNicheness: state.minNicheness,
            needsResearch: hasThresholdDrift(),
            isLoading: state.isLoading,
            seedCount: state.seeds.length
        });
        // If seeds are already loaded and results are open, re-run discovery immediately
        if (state.seeds.length > 0 && state.lastSearchMeta !== null) {
            runDiscovery();
        }
        return;
    }

    const removeBtn = e.target.closest('[data-remove-seed]');
    if (removeBtn) {
        state.seeds.splice(Number(removeBtn.dataset.removeSeed), 1);
        renderSeedsUI();
        return;
    }

    const pickBtn = e.target.closest('[data-pick-option]');
    if (pickBtn) {
        const chosen = state.autocompleteOptions[Number(pickBtn.dataset.pickOption)];
        if (chosen && state.seeds.length < 10) {
            const exists = state.seeds.some(s =>
                (chosen.mbid && s.mbid === chosen.mbid) ||
                s.name.toLowerCase() === chosen.name.toLowerCase()
            );
            if (!exists) {
                state.seeds.push({
                    name: chosen.name,
                    mbid: chosen.mbid,
                    chipLabel: chosen.chipLabel,
                    kind: chosen.kind
                });
            }
        }
        state.autocompleteOptions = [];
        renderSeedsUI();
        return;
    }

    const actionBtn = e.target.closest('[data-action]');
    if (actionBtn) {
        if (actionBtn.dataset.action === 'clear-seeds') {
            stopActiveAudio();
            state.seeds = [];
            state.recommendations = [];
            state.lastSearchMeta = null;
            setStatus('');
            renderSeedsUI();
            renderResultsUI();
        } else if (actionBtn.dataset.action === 'discover') {
            runDiscovery();
        }
    }
});

// Input Delegation (Autocomplete + Smooth Range Slider)
dom.seedControls.addEventListener('input', (e) => {
    if (e.target.id === 'nicheRangeInput') {
        state.minNicheness = Number(e.target.value);
        updateNichenessDisplay(dom.seedControls, {
            minNicheness: state.minNicheness,
            needsResearch: hasThresholdDrift(),
            isLoading: state.isLoading,
            seedCount: state.seeds.length
        });
        return;
    }

    if (e.target.id !== 'seedInput') return;
    const query = e.target.value.trim();
    const dropdown = document.getElementById('autocompleteDropdown');
    clearTimeout(searchTimer);

    if (query.length < 2) {
        state.autocompleteOptions = [];
        renderAutocompleteResults(dropdown, []);
        return;
    }

    renderAutocompleteResults(dropdown, [], 'Searching MusicBrainz...');
    searchTimer = setTimeout(async () => {
        try {
            const options = await searchMusicBrainz(query, state.searchMode);
            state.autocompleteOptions = options;
            if (options.length === 0) {
                renderAutocompleteResults(dropdown, [], 'No matches found — try another spelling.');
            } else {
                renderAutocompleteResults(dropdown, options);
            }
        } catch {
            renderAutocompleteResults(dropdown, [], 'Search unavailable — ensure /api/music is running.');
        }
    }, 350);
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box-wrapper')) {
        const dropdown = document.getElementById('autocompleteDropdown');
        if (dropdown) dropdown.classList.add('hidden');
    }
});

// Results Toolbar Delegation
dom.resultsToolbar.addEventListener('click', (e) => {
    const lensBtn = e.target.closest('[data-lens]');
    if (lensBtn) {
        state.lens = lensBtn.dataset.lens;
        renderResultsUI();
        return;
    }

    const filterBtn = e.target.closest('[data-backing-filter]');
    if (filterBtn) {
        state.backingFilter = filterBtn.dataset.backingFilter;
        renderResultsUI();
        return;
    }

    const exportBtn = e.target.closest('[data-action="copy-export"]');
    if (exportBtn) {
        const visible = getVisibleArtists();
        const minNiche = state.lastSearchMeta?.minNicheness ?? state.minNicheness;
        const text = state.lens === 'scout'
            ? buildScoutBriefText({ seeds: state.seeds, artists: visible, minNicheness: minNiche })
            : buildListenerExportText({ seeds: state.seeds, artists: visible, minNicheness: minNiche });
        const defaultLabel = state.lens === 'scout' ? 'Copy Scouting Brief' : 'Copy Discovery List';
        copyToClipboard(text, exportBtn, defaultLabel);
    }
});

// Audio Preview Delegation
dom.recommendationsGrid.addEventListener('click', (e) => {
    const playBtn = e.target.closest('.audio-preview-btn');
    if (playBtn) handleAudioPreviewClick(playBtn);
});

// Initialize
syncBodyLensClass();
renderSeedsUI();