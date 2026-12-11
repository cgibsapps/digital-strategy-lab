import { MOODS, QUADRANTS, DC_ITINERARIES } from './data/dcRoutes.js';
import { buildFriendText, copyToClipboard } from './utils/helpers.js';
import { renderDcControls } from './components/dcControls.js';
import { renderDcItinerary } from './components/dcItinerary.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const validMoods = new Set(MOODS.map(m => m.id));
const validQuads = new Set(QUADRANTS.map(q => q.id));

const state = {
    mood: validMoods.has(params.get('mood')) ? params.get('mood') : 'artsCoffee',
    quadrant: validQuads.has(params.get('quadrant')) ? params.get('quadrant') : 'all',
    activeRouteId: DC_ITINERARIES[0].id
};

const dom = {
    controlsRoot: document.getElementById('dcControlsRoot'),
    itinRoot: document.getElementById('dcItineraryRoot')
};

function getPool() {
    let matches = DC_ITINERARIES.filter(r =>
        (state.mood === 'all' || r.mood === state.mood) &&
        (state.quadrant === 'all' || r.quadrant === state.quadrant)
    );
    if (matches.length > 0) {
        return { pool: matches, usedFallback: false };
    }
    // Relax quadrant first if mood + quadrant has no exact match
    matches = DC_ITINERARIES.filter(r => state.mood === 'all' || r.mood === state.mood);
    return { pool: matches.length ? matches : DC_ITINERARIES, usedFallback: true };
}

function pickRoute(forceNext = false) {
    const { pool, usedFallback } = getPool();
    const curIdx = pool.findIndex(r => r.id === state.activeRouteId);
    if (curIdx === -1) {
        state.activeRouteId = pool[0].id;
    } else if (forceNext) {
        if (pool.length > 1) {
            state.activeRouteId = pool[(curIdx + 1) % pool.length].id;
        } else {
            // If only 1 route matches strict filter, broaden temporarily across all DC routes
            const allIdx = DC_ITINERARIES.findIndex(r => r.id === state.activeRouteId);
            state.mood = 'all';
            state.quadrant = 'all';
            state.activeRouteId = DC_ITINERARIES[(allIdx + 1) % DC_ITINERARIES.length].id;
        }
    }
    const route = DC_ITINERARIES.find(r => r.id === state.activeRouteId) || DC_ITINERARIES[0];
    return { route, matchCount: pool.length, usedFallback };
}

function renderAll(forceNext = false) {
    const picked = pickRoute(forceNext);
    renderDcControls(dom.controlsRoot, state);
    renderDcItinerary(dom.itinRoot, picked);
}

dom.controlsRoot.addEventListener('click', (e) => {
    const mBtn = e.target.closest('[data-mood]');
    if (mBtn) {
        state.mood = mBtn.dataset.mood;
        renderAll(false);
        return;
    }

    const qBtn = e.target.closest('[data-quad]');
    if (qBtn) {
        state.quadrant = qBtn.dataset.quad;
        renderAll(false);
        return;
    }

    if (e.target.closest('[data-action="reroll"]')) {
        renderAll(true);
    }
});

dom.itinRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reroll"]')) {
        renderAll(true);
        return;
    }

    const copyBtn = e.target.closest('#copyFriendTextBtn');
    if (copyBtn) {
        const route = DC_ITINERARIES.find(r => r.id === state.activeRouteId) || DC_ITINERARIES[0];
        copyToClipboard(buildFriendText(route), copyBtn, 'Copy Text-to-a-Friend Plan');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', () => renderAll(false), { once: true });
} else {
    renderAll(false);
}
