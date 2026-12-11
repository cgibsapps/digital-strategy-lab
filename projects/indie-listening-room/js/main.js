import { ACTIVITIES, ENERGIES, CRATE_PICKS } from './data/cratePicks.js';
import { lookupLivePreview } from './services/previewService.js';
import { buildStaffPickExport, copyToClipboard } from './utils/helpers.js';
import { renderRoomControls } from './components/roomControls.js';
import { renderTurntableCard } from './components/turntableCard.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const validActs = new Set(ACTIVITIES.map(a => a.id));
const validEnergies = new Set(ENERGIES.map(e => e.id));

const state = {
    activity: validActs.has(params.get('activity')) ? params.get('activity') : 'coding',
    energy: validEnergies.has(params.get('energy')) ? params.get('energy') : 'all',
    weirdOnly: params.get('weird') === 'true',
    activePickId: CRATE_PICKS[0].id,
    preview: null,
    isLoadingPreview: false,
    isPlaying: false
};

let audioEl = null;
let loadToken = 0;

const dom = {
    controlsRoot: document.getElementById('roomControlsRoot'),
    turntableRoot: document.getElementById('turntableRoot')
};

function stopAudio() {
    if (audioEl) {
        audioEl.pause();
        audioEl = null;
    }
    state.isPlaying = false;
}

function getPool() {
    if (state.weirdOnly) {
        return CRATE_PICKS.filter(p => p.weird);
    }
    const strict = CRATE_PICKS.filter(p =>
        p.activity === state.activity &&
        (state.energy === 'all' || p.energy === state.energy)
    );
    if (strict.length) return strict;

    const byAct = CRATE_PICKS.filter(p => p.activity === state.activity);
    return byAct.length ? byAct : CRATE_PICKS;
}

async function selectAndLoad(forceNext = false) {
    stopAudio();
    const pool = getPool();
    const idx = pool.findIndex(p => p.id === state.activePickId);
    if (idx === -1) {
        state.activePickId = pool[0].id;
    } else if (forceNext) {
        if (pool.length > 1) {
            state.activePickId = pool[(idx + 1) % pool.length].id;
        } else {
            const allIdx = CRATE_PICKS.findIndex(p => p.id === state.activePickId);
            state.activePickId = CRATE_PICKS[(allIdx + 1) % CRATE_PICKS.length].id;
        }
    }

    const pick = CRATE_PICKS.find(p => p.id === state.activePickId) || CRATE_PICKS[0];
    state.preview = null;
    state.isLoadingPreview = true;
    renderAll();

    const myToken = ++loadToken;
    const fetched = await lookupLivePreview(pick);
    if (myToken !== loadToken) return;

    state.preview = fetched;
    state.isLoadingPreview = false;
    renderAll();
}

function renderAll() {
    const pick = CRATE_PICKS.find(p => p.id === state.activePickId) || CRATE_PICKS[0];
    renderRoomControls(dom.controlsRoot, state);
    renderTurntableCard(dom.turntableRoot, {
        pick,
        preview: state.preview,
        isLoadingPreview: state.isLoadingPreview,
        isPlaying: state.isPlaying,
        weirdOnly: state.weirdOnly
    });
}

dom.controlsRoot.addEventListener('click', (e) => {
    const actBtn = e.target.closest('[data-activity]');
    if (actBtn) {
        state.weirdOnly = false;
        state.activity = actBtn.dataset.activity;
        selectAndLoad(false);
        return;
    }

    const engBtn = e.target.closest('[data-energy]');
    if (engBtn) {
        state.weirdOnly = false;
        state.energy = engBtn.dataset.energy;
        selectAndLoad(false);
        return;
    }

    if (e.target.closest('[data-action="weird-pick"]')) {
        state.weirdOnly = true;
        selectAndLoad(true);
    }
});

dom.turntableRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="next-record"]')) {
        selectAndLoad(true);
        return;
    }

    if (e.target.closest('[data-action="toggle-audio"]')) {
        if (!state.preview?.previewUrl) return;
        if (state.isPlaying && audioEl) {
            stopAudio();
            renderAll();
            return;
        }
        stopAudio();
        audioEl = new Audio(state.preview.previewUrl);
        audioEl.addEventListener('ended', () => {
            state.isPlaying = false;
            renderAll();
        });
        audioEl.play().then(() => {
            state.isPlaying = true;
            renderAll();
        }).catch(() => {
            state.isPlaying = false;
            renderAll();
        });
        return;
    }

    const copyBtn = e.target.closest('#copyStaffPickBtn');
    if (copyBtn) {
        const pick = CRATE_PICKS.find(p => p.id === state.activePickId) || CRATE_PICKS[0];
        copyToClipboard(buildStaffPickExport(pick), copyBtn, 'Copy Staff-Pick Card');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => selectAndLoad(false), { once: true });
} else {
    selectAndLoad(false);
}
