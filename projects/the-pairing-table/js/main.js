/**
 * The Pairing Table — Main Application Orchestrator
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

    // Hydrate active seed + currently visible card in each of the 4 quadrants concurrently
    const targets = [
        { role: 'seed', work: state.board.seed }
    ];
    for (const m of ['book', 'film', 'music', 'art']) {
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
            if (hw.imageUrl !== state.board.seed.imageUrl || hw.externalUrl !== state.board.seed.externalUrl) {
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
        renderSeedSpotlight(els.seedSpotlight, state.board, state.customDna, state.isTunerOpen);
        renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, audioPlayer.getState(), false);
    }
}

async function loadBoard({ pushTrail = true } = {}) {
    const nonce = ++boardRequestNonce;
    state.isLoadingBoard = true;
    audioPlayer.stop();
    syncLensButtons();
    renderFeaturedRow();
    renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, audioPlayer.getState(), true);

    const board = await fetchPairingBoard(state.seed, state.lens, state.customDna);
    if (nonce !== boardRequestNonce) return;

    state.board = board;
    state.seed = board.seed;
    state.isLoadingBoard = false;

    if (pushTrail) pushToTrail(state.seed);
    else renderTrailBar(els.trailBar, state.trail, state.seed.id);

    syncUrlSnapshot();
    renderSeedSpotlight(els.seedSpotlight, state.board, state.customDna, state.isTunerOpen);
    renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, audioPlayer.getState(), false);

    // Progressive background hydration of live covers, posters & 30s audio previews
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
    if (trimmed.length < 2) {
        state.searchResults = [];
        renderSearchDropdown(els.searchDropdown, [], '', false);
        return;
    }

    renderSearchDropdown(els.searchDropdown, [], trimmed, true);
    const results = await searchWorks(trimmed, state.mediumFilter);
    // Ignore stale response if user cleared or changed input substantially
    if (els.searchInput && els.searchInput.value.trim() !== trimmed) return;
    state.searchResults = results;
    renderSearchDropdown(els.searchDropdown, results, trimmed, false);
}

function handleCustomTypedSeed(rawQuery) {
    const clean = rawQuery.trim();
    if (!clean) return;
    const med = state.mediumFilter === 'all' ? 'book' : state.mediumFilter;
    const customWork = {
        id: `typed-${Date.now().toString(36)}`,
        medium: med,
        title: clean,
        creator: 'User-Entered Title',
        subLabel: `${med.toUpperCase()} · Live 3-Layer Analysis`,
        essence: `Paired directly from your typed title using the 3-Layer Aesthetic DNA engine.`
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

    // 2. Unified Search + Medium Filter
    els.searchInput?.addEventListener('input', e => {
        const val = e.target.value;
        window.clearTimeout(searchDebounceTimer);
        searchDebounceTimer = window.setTimeout(() => runLiveSearch(val), 240);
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
            handleCustomTypedSeed(els.searchInput.value);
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

    // 5. Seed Spotlight (Room Equalizer toggle, live DNA sliders, Reset)
    els.seedSpotlight?.addEventListener('click', e => {
        const actionEl = e.target.closest('[data-action]');
        if (!actionEl) return;
        const action = actionEl.dataset.action;

        if (action === 'toggle-tuner') {
            state.isTunerOpen = !state.isTunerOpen;
            renderSeedSpotlight(els.seedSpotlight, state.board, state.customDna, state.isTunerOpen);
        } else if (action === 'reset-dna') {
            state.customDna = null;
            state.altOffsets = { book: 0, film: 0, music: 0, art: 0 };
            loadBoard({ pushTrail: false });
            showToast('Restored original Seed Aesthetic DNA.');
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

        // Update readout live without tearing down slider focus
        const readout = els.seedSpotlight.querySelector(`[data-tuner-val="${axisKey}"]`);
        if (readout) {
            const ax = DNA_AXES.find(a => a.key === axisKey);
            const pole = val <= 34 ? ax.low : (val >= 66 ? ax.high : `Balanced ${ax.label}`);
            readout.textContent = `${val} · ${pole}`;
        }

        // Re-pair board smoothly against tuned DNA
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
                selectSeed(chosen);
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
        const lineup = ['book', 'film', 'music', 'art'].map(m => {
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

    // 9. Audio progress updates
    audioPlayer.subscribe(snap => {
        if (snap.errorMsg) showToast(snap.errorMsg);
        if (!state.isLoadingBoard && state.board) {
            renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, snap, false);
        }
    });
}

async function init() {
    // 1. Apply time-aware Day/Night theme & sync toggle state
    const themeState = resolveThemeState();
    applyTheme(themeState);
    syncThemeControls(themeState);

    // 2. Load saved menus & URL deep-link state
    state.savedMenus = loadSavedMenus();
    persistSavedMenus();
    hydrateInitialFromUrl();

    // 3. Bind UI listeners and render initial board immediately (0ms Layer 1)
    bindEvents();
    loadBoard({ pushTrail: true });

    // 4. Probe Cloudflare Edge backend status quietly in the background
    const health = await checkEdgeBackend();
    if (els.backendStatusBadge) {
        if (health.ok) {
            const parts = [];
            if (health.kvBound) parts.push('KV');
            if (health.aiBound) parts.push('Workers AI');
            if (health.tmdbConfigured) parts.push('TMDB');
            if (health.lastfmConfigured) parts.push('Last.fm');
            parts.push('Open Library · AIC · Met · iTunes');
            els.backendStatusBadge.textContent = `3-Layer Cloud Engine Online (${parts.join(' · ')})`;
            els.backendStatusBadge.classList.add('is-online');
        } else {
            els.backendStatusBadge.textContent = 'Local Keyless Mode (80 Anchors + Open Library · AIC · iTunes · Wikipedia)';
        }
    }
}

init();
