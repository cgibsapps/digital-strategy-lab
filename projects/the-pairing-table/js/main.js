/**
 * The Pairing Table — Main Application Orchestrator (v1.2)
 */

import { ANCHOR_WORKS, ANCHOR_BY_ID, FEATURED_SEEDS, DNA_AXES } from '../data/anchor-graph.js';
import { LENS_CONFIG, normalizeDna, projectTextToDna } from './dnaEngine.js';
import {
    checkEdgeBackend,
    searchWorks,
    fetchPairingBoard,
    hydrateWorkMedia
} from './apiClient.js';
import {
    resolveThemeState,
    applyTheme,
    toggleManualTheme,
    resetToAutoTheme,
    formatThemeButtonMeta
} from './themeEngine.js';
import { audioPlayer } from './audioPlayer.js';
import {
    renderFeaturedChips,
    renderSearchDropdown,
    renderSeedSpotlight,
    renderQuadrantBoard,
    renderTrailBar,
    renderSavedMenus,
    buildCultureMenuMarkdown
} from './ui.js';

const SAVED_MENUS_KEY = 'pairing_table_saved_menus_v1';

const state = {
    seed: ANCHOR_BY_ID.get('art-nighthawks') || ANCHOR_WORKS[0],
    lens: 'echo',
    mediumFilter: 'all',
    board: null,
    altOffsets: { book: 0, film: 0, music: 0, art: 0 },
    customDna: null,
    isTunerOpen: false,
    trail: [],
    searchResults: [],
    isLoadingBoard: false,
    recentTitles: [],
    savedMenus: []
};

const els = {
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeResetBtn: document.getElementById('themeResetBtn'),
    themeIcon: document.getElementById('themeIcon'),
    themeLabel: document.getElementById('themeLabel'),
    themeSubLabel: document.getElementById('themeSubLabel'),
    backendStatusBadge: document.getElementById('backendStatusBadge'),
    searchForm: document.getElementById('seedSearchForm'),
    searchInput: document.getElementById('seedSearchInput'),
    searchSubmitBtn: document.getElementById('searchSubmitBtn'),
    topProgressBar: document.getElementById('topProgressBar'),
    boardLoadingStage: document.getElementById('boardLoadingStage'),
    loadingStageTitle: document.getElementById('loadingStageTitle'),
    loadingStepsList: document.getElementById('loadingStepsList'),
    boardReadyBanner: document.getElementById('boardReadyBanner'),
    boardReadyText: document.getElementById('boardReadyText'),
    searchDropdown: document.getElementById('searchDropdown'),
    mediumFilterGroup: document.getElementById('mediumFilterGroup'),
    featuredChips: document.getElementById('featuredChips'),
    surpriseBtn: document.getElementById('surpriseBtn'),
    lensSwitcher: document.getElementById('lensSwitcher'),
    seedSpotlight: document.getElementById('seedSpotlight'),
    quadrantGrid: document.getElementById('quadrantGrid'),
    trailBar: document.getElementById('trailBar'),
    trailSection: document.getElementById('trailSection'),
    clearTrailBtn: document.getElementById('clearTrailBtn'),
    copyLinkBtn: document.getElementById('copyLinkBtn'),
    copyMenuBtn: document.getElementById('copyMenuBtn'),
    saveMenuBtn: document.getElementById('saveMenuBtn'),
    savedMenusDrawer: document.getElementById('savedMenusDrawer'),
    savedMenusList: document.getElementById('savedMenusList'),
    savedCountBadge: document.getElementById('savedCountBadge'),
    toastRegion: document.getElementById('toastRegion')
};

let searchDebounceTimer = null;
let boardRequestNonce = 0;
let searchRequestNonce = 0;

function showToast(msg) {
    if (!els.toastRegion) return;
    els.toastRegion.textContent = msg;
    els.toastRegion.classList.add('is-visible');
    window.clearTimeout(showToast._timer);
    showToast._timer = window.setTimeout(() => {
        els.toastRegion.classList.remove('is-visible');
    }, 2800);
}

function syncThemeControls(themeState) {
    const meta = formatThemeButtonMeta(themeState);
    if (els.themeIcon) els.themeIcon.textContent = meta.icon;
    if (els.themeLabel) els.themeLabel.textContent = meta.label;
    if (els.themeSubLabel) els.themeSubLabel.textContent = meta.subLabel;
    if (els.themeToggleBtn) {
        els.themeToggleBtn.setAttribute('aria-pressed', themeState.theme === 'night' ? 'true' : 'false');
    }
    if (els.themeResetBtn) {
        els.themeResetBtn.hidden = !meta.isManual;
    }
}

function loadSavedMenus() {
    try {
        const raw = localStorage.getItem(SAVED_MENUS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch {
        return [];
    }
}

function persistSavedMenus() {
    try {
        localStorage.setItem(SAVED_MENUS_KEY, JSON.stringify(state.savedMenus.slice(0, 12)));
    } catch { /* ignore */ }
    if (els.savedCountBadge) els.savedCountBadge.textContent = String(state.savedMenus.length);
    renderSavedMenus(els.savedMenusList, state.savedMenus);
}

function syncUrlSnapshot() {
    try {
        const url = new URL(window.location.href);
        url.searchParams.set('seed', state.seed.id);
        url.searchParams.set('lens', state.lens);
        if (!ANCHOR_BY_ID.has(state.seed.id)) {
            url.searchParams.set('q', state.seed.title);
            url.searchParams.set('m', state.seed.medium);
        } else {
            url.searchParams.delete('q');
            url.searchParams.delete('m');
        }
        window.history.replaceState(null, '', url.toString());
    } catch { /* ignore */ }
}

function hydrateInitialFromUrl() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === 'true') {
        document.body.classList.add('is-embed');
    }

    const lensParam = params.get('lens');
    if (lensParam && LENS_CONFIG[lensParam]) {
        state.lens = lensParam;
    }

    const seedId = params.get('seed');
    if (seedId && ANCHOR_BY_ID.has(seedId)) {
        state.seed = ANCHOR_BY_ID.get(seedId);
        return;
    }

    const qParam = params.get('q');
    const mParam = params.get('m');
    if (qParam) {
        state.seed = {
            id: seedId || `custom-${Date.now().toString(36)}`,
            medium: ['book', 'film', 'music', 'art'].includes(mParam) ? mParam : 'book',
            title: qParam,
            creator: 'Typed Work',
            essence: 'Resolved live from shareable link.'
        };
    }
}

function syncLensButtons() {
    if (!els.lensSwitcher) return;
    els.lensSwitcher.querySelectorAll('[data-lens]').forEach(btn => {
        const active = btn.dataset.lens === state.lens;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
}

function renderFeaturedRow() {
    const works = FEATURED_SEEDS.map(id => ANCHOR_BY_ID.get(id)).filter(Boolean);
    renderFeaturedChips(els.featuredChips, works, state.seed.id);
}

function pushToTrail(work) {
    const last = state.trail[state.trail.length - 1];
    if (last && last.id === work.id) return;
    state.trail.push({
        id: work.id,
        title: work.title,
        medium: work.medium,
        work: { ...work }
    });
    if (state.trail.length > 10) state.trail.shift();
    if (els.trailSection) els.trailSection.hidden = state.trail.length === 0;
    renderTrailBar(els.trailBar, state.trail, state.seed.id);
}

async function hydrateVisibleBoard(nonce) {
    if (!state.board) return;

    const targets = [
        { role: 'seed', work: state.board.seed }
    ];
    for (const m of ['book', 'film', 'music']) {
        const list = state.board.quadrants[m] || [];
        const idx = list.length ? (state.altOffsets[m] || 0) % list.length : 0;
        if (list[idx]) targets.push({ role: m, idx, work: list[idx] });
    }

    const hydratedList = await Promise.all(targets.map(t => hydrateWorkMedia(t.work)));
    if (nonce !== boardRequestNonce || !state.board) return;

    let changed = false;
    hydratedList.forEach((hw, i) => {
        const t = targets[i];
        if (t.role === 'seed') {
            if (hw.imageUrl !== state.board.seed.imageUrl || hw.previewUrl !== state.board.seed.previewUrl || hw.externalUrl !== state.board.seed.externalUrl) {
                state.board.seed = { ...state.board.seed, ...hw };
                changed = true;
            }
        } else {
            const existing = state.board.quadrants[t.role][t.idx];
            if (existing && (hw.imageUrl !== existing.imageUrl || hw.previewUrl !== existing.previewUrl)) {
                state.board.quadrants[t.role][t.idx] = { ...existing, ...hw };
                changed = true;
            }
        }
    });

    if (changed) {
        renderSeedSpotlight(els.seedSpotlight, state.board, state.customDna, state.isTunerOpen, audioPlayer.getState());
        renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, audioPlayer.getState(), false);
    }
}

let loadingStepTimers = [];
let readyBannerTimer = null;

function setLoadingUi(active, seedObj = null) {
    loadingStepTimers.forEach(t => window.clearTimeout(t));
    loadingStepTimers = [];

    if (els.topProgressBar) els.topProgressBar.hidden = !active;
    if (els.boardLoadingStage) els.boardLoadingStage.hidden = !active;
    if (els.seedSpotlight) els.seedSpotlight.classList.toggle('is-loading-dim', active);
    if (els.searchSubmitBtn) {
        els.searchSubmitBtn.disabled = active;
        els.searchSubmitBtn.textContent = active ? 'Curating…' : 'Set the Table';
    }

    if (active) {
        if (els.boardReadyBanner) els.boardReadyBanner.hidden = true;
        if (els.loadingStageTitle && seedObj) {
            const by = seedObj.creator && !/User-Entered|Typed Work/i.test(seedObj.creator) ? ` — ${seedObj.creator}` : '';
            els.loadingStageTitle.textContent = `Setting the table for “${seedObj.title}”${by}`;
        }
        const steps = Array.from(els.loadingStepsList?.querySelectorAll('.loading-step') || []);
        steps.forEach((el, idx) => {
            el.classList.toggle('is-active', idx === 0);
            el.classList.remove('is-done');
        });
        loadingStepTimers.push(window.setTimeout(() => {
            if (steps[0]) { steps[0].classList.remove('is-active'); steps[0].classList.add('is-done'); }
            if (steps[1]) steps[1].classList.add('is-active');
        }, 650));
        loadingStepTimers.push(window.setTimeout(() => {
            if (steps[1]) { steps[1].classList.remove('is-active'); steps[1].classList.add('is-done'); }
            if (steps[2]) steps[2].classList.add('is-active');
        }, 1900));
    }
}

function showBoardReadyBanner(seedTitle, engineLayer, elapsedMs) {
    if (!els.boardReadyBanner || !els.boardReadyText) return;
    const secs = elapsedMs >= 150 ? ` in ${(elapsedMs / 1000).toFixed(1)}s` : '';
    els.boardReadyText.textContent = `Table ready for “${seedTitle}”${secs} · ${engineLayer}`;
    els.boardReadyBanner.hidden = false;
    window.clearTimeout(readyBannerTimer);
    readyBannerTimer = window.setTimeout(() => {
        if (els.boardReadyBanner) els.boardReadyBanner.hidden = true;
    }, 6500);
}

function recordShownRecommendations(board) {
    if (!board?.quadrants) return;
    const added = [];
    for (const m of ['book', 'film', 'music']) {
        const first = board.quadrants[m]?.[0];
        if (first?.title) added.push(first.title);
    }
    const merged = [...added, ...state.recentTitles.filter(t => !added.includes(t))];
    state.recentTitles = merged.slice(0, 18);
}

async function loadBoard({ pushTrail = true, isInitial = false } = {}) {
    const nonce = ++boardRequestNonce;
    const startedAt = performance.now();
    state.isLoadingBoard = true;
    audioPlayer.stop();
    syncLensButtons();
    renderFeaturedRow();

    if (!isInitial) {
        setLoadingUi(true, state.seed);
        if (els.boardLoadingStage) {
            const rect = els.boardLoadingStage.getBoundingClientRect();
            if (rect.top < 40 || rect.top > window.innerHeight * 0.55) {
                els.boardLoadingStage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }
        }
    }
    renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, audioPlayer.getState(), true);

    const board = await fetchPairingBoard(state.seed, state.lens, state.customDna, state.recentTitles);
    if (nonce !== boardRequestNonce) return;

    state.board = board;
    state.seed = board.seed;
    state.isLoadingBoard = false;
    setLoadingUi(false);

    if (pushTrail) pushToTrail(state.seed);
    else renderTrailBar(els.trailBar, state.trail, state.seed.id);

    recordShownRecommendations(board);
    syncUrlSnapshot();
    renderSeedSpotlight(els.seedSpotlight, state.board, state.customDna, state.isTunerOpen, audioPlayer.getState());
    renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, audioPlayer.getState(), false, !isInitial);

    if (!isInitial) {
        const elapsed = performance.now() - startedAt;
        showBoardReadyBanner(state.seed.title, board.engineLayer || 'Pairing Engine', elapsed);
    }

    hydrateVisibleBoard(nonce);
}

async function selectSeed(work, { resetCustom = true, pushTrail = true } = {}) {
    state.seed = work;
    state.altOffsets = { book: 0, film: 0, music: 0, art: 0 };
    if (resetCustom) state.customDna = null;
    if (els.searchDropdown) els.searchDropdown.hidden = true;
    if (els.searchInput) els.searchInput.value = '';
    await loadBoard({ pushTrail });
}

async function runLiveSearch(query) {
    const trimmed = query.trim();
    const mySeq = ++searchRequestNonce;

    if (trimmed.length < 2) {
        state.searchResults = [];
        renderSearchDropdown(els.searchDropdown, [], '', false, state.mediumFilter);
        return;
    }

    renderSearchDropdown(els.searchDropdown, [], trimmed, true, state.mediumFilter);
    const results = await searchWorks(trimmed, state.mediumFilter);
    if (mySeq !== searchRequestNonce) return;
    if (els.searchInput && els.searchInput.value.trim() !== trimmed) return;

    state.searchResults = results;
    renderSearchDropdown(els.searchDropdown, results, trimmed, false, state.mediumFilter);
}

function handleCustomTypedSeed(rawQuery, explicitMedium = null) {
    const clean = rawQuery.trim();
    if (!clean) return;
    const med = ['book', 'film', 'music', 'art'].includes(explicitMedium)
        ? explicitMedium
        : (state.mediumFilter === 'all' ? 'music' : state.mediumFilter);
    const isLikelyArtist = med === 'music' && !clean.includes(' - ');
    const customWork = {
        id: `typed-${med}-${Date.now().toString(36)}`,
        medium: med,
        entityKind: isLikelyArtist ? 'artist' : med,
        title: clean,
        creator: isLikelyArtist ? 'Musical Artist' : 'User-Entered Title',
        subLabel: `${med.toUpperCase()} · Live 3-Layer Analysis`,
        essence: `Paired directly from your typed ${isLikelyArtist ? 'artist' : 'title'} using the 3-Layer Aesthetic DNA engine.`
    };
    selectSeed(customWork);
}

function bindEvents() {
    // 1. Time-aware Day / Night theme controls
    els.themeToggleBtn?.addEventListener('click', () => {
        const next = toggleManualTheme();
        syncThemeControls(next);
    });
    els.themeResetBtn?.addEventListener('click', () => {
        const auto = resetToAutoTheme();
        syncThemeControls(auto);
        showToast(`Returned to Auto (${auto.theme === 'night' ? 'Listening Night' : 'Gallery Day'} by local clock).`);
    });

    // 2. Unified Search + Medium Filter (320ms debounce protects MusicBrainz/Open Library)
    els.searchInput?.addEventListener('input', e => {
        const val = e.target.value;
        window.clearTimeout(searchDebounceTimer);
        searchDebounceTimer = window.setTimeout(() => runLiveSearch(val), 320);
    });

    els.searchForm?.addEventListener('submit', e => {
        e.preventDefault();
        const q = els.searchInput?.value.trim() || '';
        if (!q) return;
        if (state.searchResults.length > 0) {
            selectSeed(state.searchResults[0]);
        } else {
            handleCustomTypedSeed(q);
        }
    });

    els.searchDropdown?.addEventListener('click', e => {
        const itemEl = e.target.closest('[data-result-index]');
        if (itemEl) {
            const idx = Number(itemEl.dataset.resultIndex);
            if (state.searchResults[idx]) selectSeed(state.searchResults[idx]);
            return;
        }
        const customBtn = e.target.closest('[data-action="custom-seed"]');
        if (customBtn && els.searchInput) {
            handleCustomTypedSeed(els.searchInput.value, customBtn.dataset.customMedium || null);
        }
    });

    els.searchDropdown?.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
            const itemEl = e.target.closest('[data-result-index]');
            if (itemEl) {
                e.preventDefault();
                const idx = Number(itemEl.dataset.resultIndex);
                if (state.searchResults[idx]) selectSeed(state.searchResults[idx]);
            }
        }
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('.search-shell') && els.searchDropdown) {
            els.searchDropdown.hidden = true;
        }
    });

    els.mediumFilterGroup?.addEventListener('click', e => {
        const btn = e.target.closest('[data-medium-filter]');
        if (!btn) return;
        state.mediumFilter = btn.dataset.mediumFilter;
        els.mediumFilterGroup.querySelectorAll('[data-medium-filter]').forEach(b => {
            const active = b.dataset.mediumFilter === state.mediumFilter;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-pressed', active ? 'true' : 'false');
        });
        if (els.searchInput && els.searchInput.value.trim().length >= 2) {
            runLiveSearch(els.searchInput.value);
        }
    });

    // 3. Featured Opening Salon chips + Surprise Me
    els.featuredChips?.addEventListener('click', e => {
        const chip = e.target.closest('[data-seed-id]');
        if (!chip) return;
        const found = ANCHOR_BY_ID.get(chip.dataset.seedId);
        if (found) selectSeed(found);
    });

    els.surpriseBtn?.addEventListener('click', () => {
        const candidates = ANCHOR_WORKS.filter(w => w.id !== state.seed.id);
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        if (pick) selectSeed(pick);
    });

    // 4. Lens Switcher (Echo / Counterpoint / Lineage)
    els.lensSwitcher?.addEventListener('click', e => {
        const btn = e.target.closest('[data-lens]');
        if (!btn) return;
        const nextLens = btn.dataset.lens;
        if (nextLens === state.lens) return;
        state.lens = nextLens;
        state.altOffsets = { book: 0, film: 0, music: 0, art: 0 };
        loadBoard({ pushTrail: false });
    });

    // 5. Seed Spotlight (Room Equalizer toggle, live DNA sliders, Reset, Seed 30s audio)
    els.seedSpotlight?.addEventListener('click', e => {
        const actionEl = e.target.closest('[data-action]');
        if (!actionEl) return;
        const action = actionEl.dataset.action;

        if (action === 'toggle-tuner') {
            state.isTunerOpen = !state.isTunerOpen;
            renderSeedSpotlight(els.seedSpotlight, state.board, state.customDna, state.isTunerOpen, audioPlayer.getState());
        } else if (action === 'reset-dna') {
            state.customDna = null;
            state.altOffsets = { book: 0, film: 0, music: 0, art: 0 };
            loadBoard({ pushTrail: false });
            showToast('Restored original Seed Aesthetic DNA.');
        } else if (action === 'toggle-audio') {
            audioPlayer.toggle(actionEl.dataset.trackId, actionEl.dataset.previewUrl);
        }
    });

    els.seedSpotlight?.addEventListener('input', e => {
        const slider = e.target.closest('[data-dna-slider]');
        if (!slider || !state.board) return;
        const axisKey = slider.dataset.dnaSlider;
        const val = Number(slider.value);

        if (!state.customDna) {
            state.customDna = normalizeDna(state.board.seed.dna || projectTextToDna(state.board.seed));
        }
        state.customDna[axisKey] = val;

        const readout = els.seedSpotlight.querySelector(`[data-tuner-val="${axisKey}"]`);
        if (readout) {
            const ax = DNA_AXES.find(a => a.key === axisKey);
            const pole = val <= 34 ? ax.low : (val >= 66 ? ax.high : `Balanced ${ax.label}`);
            readout.textContent = `${val} · ${pole}`;
        }

        fetchPairingBoard(state.seed, state.lens, state.customDna).then(board => {
            state.board = board;
            renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, audioPlayer.getState(), false);
            hydrateVisibleBoard(boardRequestNonce);
        });
    });

    // 6. Quadrant Board actions (Pivot Seed, Swap Alternative, Inline 30s Audio)
    els.quadrantGrid?.addEventListener('click', e => {
        const btn = e.target.closest('[data-action]');
        if (!btn || !state.board) return;
        const action = btn.dataset.action;

        if (action === 'pivot-seed') {
            const med = btn.dataset.medium;
            const idx = Number(btn.dataset.altIndex) || 0;
            const chosen = state.board.quadrants[med]?.[idx];
            if (chosen) {
                // Strip inherited DNA & rationale from the previous board so the pivoted seed is freshly scored!
                const freshSeed = ANCHOR_BY_ID.has(chosen.id)
                    ? ANCHOR_BY_ID.get(chosen.id)
                    : {
                        id: chosen.id,
                        medium: chosen.medium,
                        entityKind: chosen.entityKind || (chosen.medium === 'music' ? 'song' : chosen.medium),
                        title: chosen.title,
                        creator: chosen.creator,
                        year: chosen.year || null,
                        subLabel: chosen.subLabel || '',
                        movement: chosen.movement || '',
                        tags: Array.isArray(chosen.tags) ? [...chosen.tags] : [],
                        imageUrl: chosen.imageUrl || '',
                        previewUrl: chosen.previewUrl || '',
                        externalUrl: chosen.externalUrl || '',
                        museumUrl: chosen.museumUrl || '',
                        plaqueOnly: Boolean(chosen.plaqueOnly),
                        plaqueNote: chosen.plaqueNote || '',
                        deezerTrackId: chosen.deezerTrackId || null,
                        deezerAlbumId: chosen.deezerAlbumId || null,
                        deezerArtistId: chosen.deezerArtistId || null,
                        tmdbId: chosen.tmdbId || null,
                        tmdbMediaType: chosen.tmdbMediaType || null,
                        aicId: chosen.aicId || null,
                        metId: chosen.metId || null,
                        openLibraryKey: chosen.openLibraryKey || null,
                        artColorHsl: chosen.artColorHsl || null,
                        colorfulness: chosen.colorfulness ?? null,
                        dimensionsCm: chosen.dimensionsCm || null,
                        materials: chosen.materials || [],
                        pageCount: chosen.pageCount || null,
                        runtimeMin: chosen.runtimeMin || null,
                        contentRating: chosen.contentRating || ''
                    };
                selectSeed(freshSeed);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } else if (action === 'swap-alt') {
            const med = btn.dataset.medium;
            const list = state.board.quadrants[med] || [];
            if (list.length > 1) {
                state.altOffsets[med] = ((state.altOffsets[med] || 0) + 1) % list.length;
                audioPlayer.stop();
                renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, audioPlayer.getState(), false);
                hydrateVisibleBoard(boardRequestNonce);
            }
        } else if (action === 'toggle-audio') {
            audioPlayer.toggle(btn.dataset.trackId, btn.dataset.previewUrl);
        }
    });

    els.quadrantGrid?.addEventListener('click', async e => {
        const hexBtn = e.target.closest('[data-copy-hex]');
        if (!hexBtn) return;
        const hex = hexBtn.dataset.copyHex;
        if (!hex) return;
        try {
            await navigator.clipboard.writeText(hex);
            showToast(`Copied ${hex} to clipboard.`);
        } catch {
            showToast(`Hex code: ${hex}`);
        }
    });

    // 7. Rabbit-Hole Trail clicks + Clear
    els.trailBar?.addEventListener('click', e => {
        const nodeBtn = e.target.closest('[data-trail-index]');
        if (!nodeBtn) return;
        const idx = Number(nodeBtn.dataset.trailIndex);
        const item = state.trail[idx];
        if (!item) return;
        state.trail = state.trail.slice(0, idx + 1);
        selectSeed(item.work, { pushTrail: false });
    });

    els.clearTrailBtn?.addEventListener('click', () => {
        state.trail = [{ id: state.seed.id, title: state.seed.title, medium: state.seed.medium, work: { ...state.seed } }];
        renderTrailBar(els.trailBar, state.trail, state.seed.id);
        showToast('Rabbit-Hole Trail trimmed to current seed.');
    });

    // 8. Share Link, Copy Weekend Culture Menu & Save Menu
    els.copyLinkBtn?.addEventListener('click', async () => {
        syncUrlSnapshot();
        try {
            await navigator.clipboard.writeText(window.location.href);
            showToast('Shareable board link copied to clipboard.');
        } catch {
            showToast('Copy the address bar URL to share this exact pairing board.');
        }
    });

    els.copyMenuBtn?.addEventListener('click', async () => {
        if (!state.board) return;
        const md = buildCultureMenuMarkdown(state.board, state.altOffsets, state.trail);
        try {
            await navigator.clipboard.writeText(md);
            showToast('Weekend Culture Menu copied (Markdown-ready).');
        } catch {
            showToast('Could not access clipboard—check browser permissions.');
        }
    });

    els.saveMenuBtn?.addEventListener('click', () => {
        if (!state.board) return;
        const lineup = ['book', 'film', 'music'].map(m => {
            const list = state.board.quadrants[m] || [];
            const item = list[(state.altOffsets[m] || 0) % Math.max(1, list.length)];
            return item ? item.title : '';
        }).filter(Boolean);

        const entry = {
            id: `menu-${Date.now().toString(36)}`,
            seed: { ...state.seed },
            seedTitle: state.seed.title,
            lens: state.lens,
            lensLabel: (LENS_CONFIG[state.lens] || LENS_CONFIG.echo).label,
            summaryLine: lineup.join(' · '),
            savedAtLabel: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
        };

        state.savedMenus = [entry, ...state.savedMenus.filter(x => !(x.seedTitle === entry.seedTitle && x.lens === entry.lens))].slice(0, 12);
        persistSavedMenus();
        showToast(`Saved “${entry.seedTitle}” to your Weekend Culture Menus.`);
    });

    els.savedMenusList?.addEventListener('click', e => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const id = btn.dataset.menuId;
        if (btn.dataset.action === 'load-menu') {
            const found = state.savedMenus.find(m => m.id === id);
            if (found) {
                state.lens = found.lens || 'echo';
                selectSeed(found.seed);
                if (els.savedMenusDrawer) els.savedMenusDrawer.open = false;
            }
        } else if (btn.dataset.action === 'delete-menu') {
            state.savedMenus = state.savedMenus.filter(m => m.id !== id);
            persistSavedMenus();
        }
    });

    // 9. Surgical in-place audio progress updates (zero DOM rebuilds, zero card flashing!)
    audioPlayer.subscribe(snap => {
        if (snap.errorMsg) showToast(snap.errorMsg);
        const pct = `${Math.round((snap.progress || 0) * 100)}%`;
        document.querySelectorAll('.audio-preview-bar').forEach(bar => {
            const btn = bar.querySelector('[data-action="toggle-audio"]');
            if (!btn) return;
            const isThis = snap.playing && snap.activeId === btn.dataset.trackId;
            const isSeedBar = bar.classList.contains('seed-audio-bar');
            bar.classList.toggle('is-playing', isThis);
            btn.textContent = isThis
                ? (isSeedBar ? '❚❚ Pause Seed 30s Preview' : '❚❚ Pause 30s Preview')
                : (isSeedBar ? '▶ Listen to Seed · 30s Preview' : '▶ Listen · 30s Preview');
            const fill = bar.querySelector('.audio-progress-fill');
            if (fill) fill.style.width = isThis ? pct : '0%';
        });
    });
}

async function init() {
    const themeState = resolveThemeState();
    applyTheme(themeState);
    syncThemeControls(themeState);

    state.savedMenus = loadSavedMenus();
    persistSavedMenus();
    hydrateInitialFromUrl();

    bindEvents();
    loadBoard({ pushTrail: true, isInitial: true });

    const health = await checkEdgeBackend();
    if (els.backendStatusBadge) {
        if (health.ok) {
            const parts = [];
            if (health.kvBound) parts.push('KV');
            if (health.aiBound) parts.push('Workers AI');
            if (health.tmdbConfigured) parts.push('TMDB');
            parts.push('ReccoBeats DSP · Deezer · Open Library · AIC HSL · Met');
            const aiNote = health.aiBound ? '' : ' · Bind Workers AI for Layer 2';
            els.backendStatusBadge.textContent = `3-Layer Cloud Engine v2.0 (${parts.join(' · ')}${aiNote})`;
            els.backendStatusBadge.classList.add('is-online');
        } else {
            els.backendStatusBadge.textContent = 'Local Keyless Mode v2.0 (iTunes · MusicBrainz · Open Library · Google Books · AIC · Wikipedia)';
        }
    }
}

init();
