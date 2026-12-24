/**
 * The Pairing Engine v3 — Main Orchestrator
 * Manages 4-Stage Retrieval/Ranking/MMR/Rocchio state, Discovery Spectrum slider,
 * live 👍/👎 session adaptation + D1 feedback logging, 30s audio previews, and Day/Night clock theme.
 */

import {
    CORPUS_BY_ID,
    FEATURED_SEED_IDS,
    LENS_CONFIG,
    buildTasteDoc
} from './v3EngineClient.js';
import { V3_STARTER_CORPUS } from '../data/starter-corpus.js';
import {
    checkV3Health,
    searchSeeds,
    fetchV3Board,
    sendV3Feedback,
    hydrateMedia
} from './apiClient.js';
import {
    renderFeaturedChips,
    renderSearchDropdown,
    renderPipelineTelemetry,
    renderSeedSpotlight,
    renderQuadrantBoard,
    renderTrailBar,
    buildCultureMenuMarkdown
} from './ui.js';

const THEME_KEY = 'pairing_v3_theme_pref_v1';

const state = {
    seed: CORPUS_BY_ID.get('book-secret-history') || V3_STARTER_CORPUS[0],
    lens: 'echo',
    mediumFilter: 'all',
    discoverySpectrum: 50,
    likedDocs: [],
    dislikedDocs: [],
    feedbackMap: new Map(), // candidateId -> 'positive' | 'negative'
    recentTitles: [],
    board: null,
    altOffsets: { book: 0, film: 0, music: 0 },
    trail: [],
    searchResults: [],
    isLoading: false
};

const els = {
    themeToggleBtn: document.getElementById('themeToggleBtn'),
    themeResetBtn: document.getElementById('themeResetBtn'),
    themeIcon: document.getElementById('themeIcon'),
    themeLabel: document.getElementById('themeLabel'),
    backendPill: document.getElementById('backendPill'),
    topProgressBar: document.getElementById('topProgressBar'),
    searchForm: document.getElementById('seedSearchForm'),
    searchInput: document.getElementById('seedSearchInput'),
    searchSubmitBtn: document.getElementById('searchSubmitBtn'),
    searchDropdown: document.getElementById('searchDropdown'),
    mediumFilterGroup: document.getElementById('mediumFilterGroup'),
    featuredChips: document.getElementById('featuredChips'),
    surpriseBtn: document.getElementById('surpriseBtn'),
    lensSwitcher: document.getElementById('lensSwitcher'),
    discoverySlider: document.getElementById('discoverySlider'),
    discoveryReadout: document.getElementById('discoveryReadout'),
    rocchioBar: document.getElementById('rocchioBar'),
    rocchioText: document.getElementById('rocchioText'),
    resetRocchioBtn: document.getElementById('resetRocchioBtn'),
    loadingStage: document.getElementById('loadingStage'),
    loadingTitle: document.getElementById('loadingTitle'),
    readyBanner: document.getElementById('readyBanner'),
    readyText: document.getElementById('readyText'),
    pipelineBar: document.getElementById('pipelineBar'),
    seedSpotlight: document.getElementById('seedSpotlight'),
    quadrantGrid: document.getElementById('quadrantGrid'),
    trailSection: document.getElementById('trailSection'),
    trailBar: document.getElementById('trailBar'),
    clearTrailBtn: document.getElementById('clearTrailBtn'),
    copyMenuBtn: document.getElementById('copyMenuBtn'),
    copyLinkBtn: document.getElementById('copyLinkBtn'),
    toastRegion: document.getElementById('toastRegion')
};

// Lightweight single-track 30s audio player
const audio = new Audio();
audio.preload = 'none';
let activeTrackId = null;
let activeTrackUrl = null;
let boardNonce = 0;
let searchNonce = 0;
let searchTimer = null;
let sliderTimer = null;

function getAudioState() {
    const dur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 30;
    const cur = audio.currentTime || 0;
    return { activeId: activeTrackId, playing: !audio.paused && Boolean(activeTrackId), progress: Math.min(1, cur / dur) };
}

function stopAudio() {
    if (!audio.paused) audio.pause();
    audio.currentTime = 0;
    activeTrackId = null;
}

async function toggleAudio(trackId, previewUrl, candidateMeta = null) {
    if (!previewUrl) return;
    if (activeTrackId === trackId && !audio.paused) { audio.pause(); return; }
    if (activeTrackId !== trackId || activeTrackUrl !== previewUrl) {
        audio.pause();
        audio.src = previewUrl;
        activeTrackId = trackId;
        activeTrackUrl = previewUrl;
    }
    try {
        await audio.play();
        if (candidateMeta && state.board?.seedKey) {
            sendV3Feedback({
                seedKey: state.board.seedKey,
                candidateId: candidateMeta.id,
                candidateTitle: candidateMeta.title,
                candidateMed: candidateMeta.medium,
                lens: state.lens,
                action: 'play'
            });
        }
    } catch {
        activeTrackId = null;
        showToast('Audio preview blocked by browser autoplay policy—tap again.');
    }
}

/**
 * Surgical in-place audio progress updater — updates ONLY play/pause buttons and
 * progress bar widths so playing a 30s preview NEVER rebuilds the DOM, flashes cards,
 * reloads artwork, or collapses open Algorithm X-Ray drawers!
 */
function syncAudioUi() {
    const snap = getAudioState();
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
}

['timeupdate', 'play', 'pause', 'ended'].forEach(evt => {
    audio.addEventListener(evt, () => {
        if (evt === 'ended') activeTrackId = null;
        syncAudioUi();
    });
});

function showToast(msg) {
    if (!els.toastRegion) return;
    els.toastRegion.textContent = msg;
    els.toastRegion.classList.add('is-visible');
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(() => els.toastRegion.classList.remove('is-visible'), 2800);
}

// Time-aware Gallery Day (06:00-18:59) / Listening Night (19:00-05:59)
function getClockTheme() {
    const h = new Date().getHours();
    return (h >= 6 && h < 19) ? 'day' : 'night';
}

function applyTheme(theme, isManual = false) {
    const clean = theme === 'night' ? 'night' : 'day';
    document.documentElement.setAttribute('data-theme', clean);
    document.documentElement.style.colorScheme = clean === 'night' ? 'dark' : 'light';
    if (els.themeIcon) els.themeIcon.textContent = clean === 'night' ? '☾' : '☀';
    if (els.themeLabel) els.themeLabel.textContent = clean === 'night' ? 'Listening Night' : 'Gallery Day';
    if (els.themeResetBtn) els.themeResetBtn.hidden = !isManual;
}

function initTheme() {
    const clock = getClockTheme();
    try {
        const saved = localStorage.getItem(THEME_KEY);
        if (saved === 'day' || saved === 'night') {
            applyTheme(saved, saved !== clock);
            return;
        }
    } catch { /* ignore */ }
    applyTheme(clock, false);
}

function describeSpectrum(val) {
    if (val <= 25) return `${val} · Deep Cuts`;
    if (val >= 75) return `${val} · Mainstream Icons`;
    return `${val} · Balanced`;
}

function syncRocchioBar() {
    const l = state.likedDocs.length;
    const d = state.dislikedDocs.length;
    if (!els.rocchioBar || !els.rocchioText) return;
    els.rocchioBar.hidden = (l + d) === 0;
    if (l + d > 0) {
        els.rocchioText.textContent = `Session Rocchio Vector Active: +${l} Spot On · −${d} Filtered Out (steering live rankings)`;
    }
}

function syncLensButtons() {
    els.lensSwitcher?.querySelectorAll('[data-lens]').forEach(btn => {
        const active = btn.dataset.lens === state.lens;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
}

function pushTrail(work) {
    const last = state.trail[state.trail.length - 1];
    if (last && last.id === work.id) return;
    state.trail.push({ id: work.id, title: work.title, medium: work.medium, work: { ...work } });
    if (state.trail.length > 10) state.trail.shift();
    if (els.trailSection) els.trailSection.hidden = state.trail.length === 0;
    renderTrailBar(els.trailBar, state.trail, state.seed.id);
}

function syncUrl() {
    try {
        const url = new URL(window.location.href);
        url.searchParams.set('seed', state.seed.id);
        url.searchParams.set('lens', state.lens);
        url.searchParams.set('pop', String(state.discoverySpectrum));
        window.history.replaceState(null, '', url.toString());
    } catch { /* ignore */ }
}

async function hydrateVisible(nonce) {
    if (!state.board) return;
    const targets = [{ role: 'seed', work: state.board.seed }];
    for (const m of ['book', 'film', 'music']) {
        const list = state.board.quadrants[m] || [];
        const idx = list.length ? (state.altOffsets[m] || 0) % list.length : 0;
        if (list[idx]) targets.push({ role: m, idx, work: list[idx] });
    }
    const hydrated = await Promise.all(targets.map(t => hydrateMedia(t.work)));
    if (nonce !== boardNonce || !state.board) return;

    let changed = false;
    hydrated.forEach((hw, i) => {
        const t = targets[i];
        if (t.role === 'seed') {
            if (hw.imageUrl !== state.board.seed.imageUrl || hw.previewUrl !== state.board.seed.previewUrl) {
                state.board.seed = { ...state.board.seed, ...hw };
                changed = true;
            }
        } else {
            const cur = state.board.quadrants[t.role][t.idx];
            if (cur && (hw.imageUrl !== cur.imageUrl || hw.previewUrl !== cur.previewUrl)) {
                state.board.quadrants[t.role][t.idx] = { ...cur, ...hw };
                changed = true;
            }
        }
    });

    if (changed) {
        renderSeedSpotlight(els.seedSpotlight, state.board, getAudioState());
        renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, getAudioState(), state.feedbackMap, false);
    }
}

async function runRanker({ pushToTrail = true, isInitial = false } = {}) {
    const nonce = ++boardNonce;
    const t0 = performance.now();
    state.isLoading = true;
    stopAudio();
    syncLensButtons();
    syncRocchioBar();

    const featured = FEATURED_SEED_IDS.map(id => CORPUS_BY_ID.get(id)).filter(Boolean);
    renderFeaturedChips(els.featuredChips, featured, state.seed.id);

    if (!isInitial) {
        if (els.topProgressBar) els.topProgressBar.hidden = false;
        if (els.loadingStage) els.loadingStage.hidden = false;
        if (els.readyBanner) els.readyBanner.hidden = true;
        if (els.seedSpotlight) els.seedSpotlight.hidden = true;
        if (els.loadingTitle) els.loadingTitle.textContent = `Running 4-Stage Funnel for “${state.seed.title}”…`;
        if (els.searchSubmitBtn) { els.searchSubmitBtn.disabled = true; els.searchSubmitBtn.textContent = 'Ranking…'; }
    }
    renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, getAudioState(), state.feedbackMap, true);

    const res = await fetchV3Board({
        seed: state.seed,
        lens: state.lens,
        discoverySpectrum: state.discoverySpectrum,
        likedDocs: state.likedDocs,
        dislikedDocs: state.dislikedDocs,
        excludeTitles: state.recentTitles
    });
    if (nonce !== boardNonce) return;

    state.board = res;
    state.seed = res.seed;
    state.isLoading = false;

    if (els.topProgressBar) els.topProgressBar.hidden = true;
    if (els.loadingStage) els.loadingStage.hidden = true;
    if (els.seedSpotlight) els.seedSpotlight.hidden = false;
    if (els.searchSubmitBtn) { els.searchSubmitBtn.disabled = false; els.searchSubmitBtn.textContent = 'Run 4-Stage Ranker'; }

    if (pushToTrail) pushTrail(state.seed);
    else renderTrailBar(els.trailBar, state.trail, state.seed.id);

    // Track shown primary winners to keep consecutive queries fresh
    const shown = ['book', 'film', 'music'].map(m => res.quadrants[m]?.[0]?.title).filter(Boolean);
    state.recentTitles = [...shown, ...state.recentTitles.filter(t => !shown.includes(t))].slice(0, 16);

    syncUrl();
    renderPipelineTelemetry(els.pipelineBar, res.pipelineStats);
    renderSeedSpotlight(els.seedSpotlight, state.board, getAudioState());
    renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, getAudioState(), state.feedbackMap, false);

    if (!isInitial && els.readyBanner && els.readyText) {
        const secs = ((performance.now() - t0) / 1000).toFixed(1);
        const st = res.pipelineStats || {};
        els.readyText.textContent = st.fromKvCache ? `Loaded cached 4-stage salon (${st.retrievedCandidates || 90} candidates) in ${secs}s · 0 Neurons` : `Ranked ${st.retrievedCandidates || 90} candidates → ${st.shortlistedForRerank || 36} scored in ${secs}s${st.neuralRerankerUsed ? ' (Neural Cross-Encoder Active)' : ''}`;
        els.readyBanner.hidden = false;
        window.clearTimeout(runRanker._bt);
        runRanker._bt = window.setTimeout(() => { if (els.readyBanner) els.readyBanner.hidden = true; }, 6500);
    }

    hydrateVisible(nonce);
}

async function selectSeed(work, { pushToTrail = true, resetSessionFeedback = true } = {}) {
    state.seed = work;
    state.altOffsets = { book: 0, film: 0, music: 0 };
    if (resetSessionFeedback) {
        state.likedDocs = [];
        state.dislikedDocs = [];
        state.feedbackMap.clear();
    }
    if (els.searchDropdown) els.searchDropdown.hidden = true;
    if (els.searchInput) els.searchInput.value = '';
    await runRanker({ pushToTrail });
}

async function runSearch(query) {
    const trimmed = query.trim();
    const mySeq = ++searchNonce;
    if (trimmed.length < 2) {
        state.searchResults = [];
        renderSearchDropdown(els.searchDropdown, [], '', false, state.mediumFilter);
        return;
    }
    renderSearchDropdown(els.searchDropdown, [], trimmed, true, state.mediumFilter);
    const results = await searchSeeds(trimmed, state.mediumFilter);
    if (mySeq !== searchNonce) return;
    state.searchResults = results;
    renderSearchDropdown(els.searchDropdown, results, trimmed, false, state.mediumFilter);
}

function bindEvents() {
    els.themeToggleBtn?.addEventListener('click', () => {
        const cur = document.documentElement.getAttribute('data-theme') === 'night' ? 'night' : 'day';
        const next = cur === 'night' ? 'day' : 'night';
        try { localStorage.setItem(THEME_KEY, next); } catch { /* ignore */ }
        applyTheme(next, next !== getClockTheme());
    });
    els.themeResetBtn?.addEventListener('click', () => {
        try { localStorage.removeItem(THEME_KEY); } catch { /* ignore */ }
        applyTheme(getClockTheme(), false);
        showToast('Returned to local clock lighting.');
    });

    els.searchInput?.addEventListener('input', e => {
        const v = e.target.value;
        window.clearTimeout(searchTimer);
        searchTimer = window.setTimeout(() => runSearch(v), 280);
    });

    els.searchForm?.addEventListener('submit', e => {
        e.preventDefault();
        const q = els.searchInput?.value.trim() || '';
        if (!q) return;
        if (state.searchResults.length > 0) selectSeed(state.searchResults[0]);
        else selectSeed({ id: `typed-${Date.now().toString(36)}`, medium: state.mediumFilter === 'all' ? 'book' : state.mediumFilter, title: q, creator: '' });
    });

    els.searchDropdown?.addEventListener('click', e => {
        const row = e.target.closest('[data-result-index]');
        if (row) {
            const pick = state.searchResults[Number(row.dataset.resultIndex)];
            if (pick) selectSeed(pick);
            return;
        }
        const custom = e.target.closest('[data-action="custom-seed"]');
        if (custom && els.searchInput?.value.trim()) {
            const med = custom.dataset.customMedium || 'book';
            selectSeed({ id: `typed-${med}-${Date.now().toString(36)}`, medium: med, title: els.searchInput.value.trim(), creator: '' });
        }
    });

    document.addEventListener('click', e => {
        if (!e.target.closest('.search-shell') && els.searchDropdown) els.searchDropdown.hidden = true;
    });

    els.mediumFilterGroup?.addEventListener('click', e => {
        const btn = e.target.closest('[data-medium-filter]');
        if (!btn) return;
        state.mediumFilter = btn.dataset.mediumFilter;
        els.mediumFilterGroup.querySelectorAll('[data-medium-filter]').forEach(b => {
            const a = b.dataset.mediumFilter === state.mediumFilter;
            b.classList.toggle('is-active', a);
            b.setAttribute('aria-pressed', a ? 'true' : 'false');
        });
        if (els.searchInput?.value.trim().length >= 2) runSearch(els.searchInput.value);
    });

    els.featuredChips?.addEventListener('click', e => {
        const chip = e.target.closest('[data-seed-id]');
        if (!chip) return;
        const found = CORPUS_BY_ID.get(chip.dataset.seedId);
        if (found) selectSeed(found);
    });

    els.surpriseBtn?.addEventListener('click', () => {
        const pool = V3_STARTER_CORPUS.filter(w => w.id !== state.seed.id);
        const pick = pool[Math.floor(Math.random() * pool.length)];
        if (pick) selectSeed(pick);
    });

    els.lensSwitcher?.addEventListener('click', e => {
        const btn = e.target.closest('[data-lens]');
        if (!btn || btn.dataset.lens === state.lens) return;
        state.lens = btn.dataset.lens;
        state.altOffsets = { book: 0, film: 0, music: 0 };
        runRanker({ pushToTrail: false });
    });

    // Discovery Spectrum Slider (0 Deep Cuts ↔ 100 Mainstream Icons)
    els.discoverySlider?.addEventListener('input', e => {
        state.discoverySpectrum = Number(e.target.value);
        if (els.discoveryReadout) els.discoveryReadout.textContent = describeSpectrum(state.discoverySpectrum);
        window.clearTimeout(sliderTimer);
        sliderTimer = window.setTimeout(() => runRanker({ pushToTrail: false }), 320);
    });

    els.resetRocchioBtn?.addEventListener('click', () => {
        state.likedDocs = [];
        state.dislikedDocs = [];
        state.feedbackMap.clear();
        runRanker({ pushToTrail: false });
        showToast('Session Rocchio taste vector reset.');
    });

    els.seedSpotlight?.addEventListener('click', e => {
        const btn = e.target.closest('[data-action="toggle-audio"]');
        if (btn) toggleAudio(btn.dataset.trackId, btn.dataset.previewUrl);
    });

    els.quadrantGrid?.addEventListener('click', async e => {
        const hexBtn = e.target.closest('[data-copy-hex]');
        if (hexBtn) {
            const hex = hexBtn.dataset.copyHex;
            try { await navigator.clipboard.writeText(hex); showToast(`Copied ${hex} to clipboard.`); }
            catch { showToast(`Hex: ${hex}`); }
            return;
        }

        const btn = e.target.closest('[data-action]');
        if (!btn || !state.board) return;
        const action = btn.dataset.action;

        if (action === 'toggle-audio') {
            const cardEl = btn.closest('[data-card-medium]');
            const med = cardEl?.dataset.cardMedium;
            const item = med ? state.board.quadrants[med]?.[state.altOffsets[med] || 0] : null;
            toggleAudio(btn.dataset.trackId, btn.dataset.previewUrl, item);
        } else if (action === 'swap-alt') {
            const med = btn.dataset.medium;
            const list = state.board.quadrants[med] || [];
            if (list.length > 1) {
                state.altOffsets[med] = ((state.altOffsets[med] || 0) + 1) % list.length;
                stopAudio();
                renderQuadrantBoard(els.quadrantGrid, state.board, state.altOffsets, getAudioState(), state.feedbackMap, false);
                hydrateVisible(boardNonce);
            }
        } else if (action === 'pivot-seed') {
            const med = btn.dataset.medium;
            const idx = Number(btn.dataset.altIndex) || 0;
            const chosen = state.board.quadrants[med]?.[idx];
            if (chosen) {
                sendV3Feedback({
                    seedKey: state.board.seedKey,
                    candidateId: chosen.id,
                    candidateTitle: chosen.title,
                    candidateMed: chosen.medium,
                    lens: state.lens,
                    action: 'pivot'
                });
                const cleanPivot = CORPUS_BY_ID.get(chosen.id) || {
                    id: chosen.id,
                    medium: chosen.medium,
                    title: chosen.title,
                    creator: chosen.creator,
                    year: chosen.year,
                    tags: chosen.tags || [],
                    imageUrl: chosen.imageUrl || '',
                    previewUrl: chosen.previewUrl || ''
                };
                selectSeed(cleanPivot);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        } else if (action === 'feedback') {
            const fbType = btn.dataset.fbType; // 'positive' | 'negative'
            const med = btn.dataset.medium;
            const idx = Number(btn.dataset.altIndex) || 0;
            const item = state.board.quadrants[med]?.[idx];
            if (!item) return;

            const doc = item.tasteDoc || buildTasteDoc(item);
            state.feedbackMap.set(item.id, fbType);
            if (fbType === 'positive') {
                if (!state.likedDocs.includes(doc)) state.likedDocs.push(doc);
                state.dislikedDocs = state.dislikedDocs.filter(x => x !== doc);
                showToast(`👍 Rocchio vector nudged toward “${item.title}” — re-ranking…`);
            } else {
                if (!state.dislikedDocs.includes(doc)) state.dislikedDocs.push(doc);
                state.likedDocs = state.likedDocs.filter(x => x !== doc);
                showToast(`👎 Shifting away from “${item.title}” — re-ranking…`);
            }

            // Persist anonymous event to Cloudflare D1 + immediately re-rank session!
            sendV3Feedback({
                seedKey: state.board.seedKey,
                candidateId: item.id,
                candidateTitle: item.title,
                candidateMed: item.medium,
                lens: state.lens,
                action: fbType
            });
            runRanker({ pushToTrail: false });
        }
    });

    els.trailBar?.addEventListener('click', e => {
        const node = e.target.closest('[data-trail-index]');
        if (!node) return;
        const idx = Number(node.dataset.trailIndex);
        const item = state.trail[idx];
        if (!item) return;
        state.trail = state.trail.slice(0, idx + 1);
        selectSeed(item.work, { pushToTrail: false });
    });

    els.clearTrailBtn?.addEventListener('click', () => {
        state.trail = [{ id: state.seed.id, title: state.seed.title, medium: state.seed.medium, work: { ...state.seed } }];
        renderTrailBar(els.trailBar, state.trail, state.seed.id);
    });

    els.copyMenuBtn?.addEventListener('click', async () => {
        if (!state.board) return;
        const md = buildCultureMenuMarkdown(state.board, state.altOffsets, state.trail);
        try { await navigator.clipboard.writeText(md); showToast('Pairing Menu copied (Markdown).'); }
        catch { showToast('Clipboard unavailable.'); }
    });

    els.copyLinkBtn?.addEventListener('click', async () => {
        syncUrl();
        try { await navigator.clipboard.writeText(window.location.href); showToast('Shareable v3 link copied.'); }
        catch { showToast('Copy the address bar URL to share.'); }
    });
}

async function init() {
    initTheme();
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') === 'true') document.body.classList.add('is-embed');
    const lp = params.get('lens');
    if (lp && LENS_CONFIG[lp]) state.lens = lp;
    const pp = Number(params.get('pop'));
    if (Number.isFinite(pp) && pp >= 0 && pp <= 100) {
        state.discoverySpectrum = pp;
        if (els.discoverySlider) els.discoverySlider.value = String(pp);
    }
    if (els.discoveryReadout) els.discoveryReadout.textContent = describeSpectrum(state.discoverySpectrum);

    const sid = params.get('seed');
    if (sid && CORPUS_BY_ID.has(sid)) state.seed = CORPUS_BY_ID.get(sid);

    bindEvents();
    const health = await checkV3Health();
    if (els.backendPill) {
        if (health.ok) {
            const tags = [];
            if (health.vectorizeBound) tags.push('Vectorize 768d');
            if (health.aiBound) tags.push('Cross-Encoder AI');
            if (health.d1Bound) tags.push('D1 Crowd');
            if (health.tmdbConfigured) tags.push('TMDB');
            tags.push('MMR + Rocchio');
            els.backendPill.textContent = `4-Stage Cloud Engine Online (${tags.join(' · ')})`;
            els.backendPill.classList.add('is-online');
        } else {
            els.backendPill.textContent = 'Local 4-Stage Mirror (90-Work Corpus + Rocchio + MMR)';
        }
    }

    runRanker({ pushToTrail: true, isInitial: true });
}

init();
