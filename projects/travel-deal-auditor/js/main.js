import { POINT_PRESETS, buildDealAuditExport, copyToClipboard } from './utils/dealMath.js';
import { renderModeHeader, renderAuditorBody } from './components/auditorView.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    mode: params.get('mode') === 'fees' ? 'fees' : 'points',
    points: { cash: 380, points: 15000, fees: 0, baseline: 1.7 },
    nights: 3,
    optA: { name: 'Option A (Cheap Headline + No Food Plan / Day 1 Restaurant Panic)', baseRate: 139, resortFeePerNight: 48, parkingPerNight: 45, bagsAndSeats: 95, transferCost: 60 },
    optB: { name: 'Option B (Transparent Rate + Packed Plane Food + Day 1 Groceries)', baseRate: 195, resortFeePerNight: 0, parkingPerNight: 0, bagsAndSeats: 0, transferCost: 15 }
};

const dom = {
    modeRoot: document.getElementById('auditorModeRoot'),
    bodyRoot: document.getElementById('auditorBodyRoot')
};

function renderAll() {
    renderModeHeader(dom.modeRoot, state.mode);
    renderAuditorBody(dom.bodyRoot, state);
}

dom.modeRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-mode]');
    if (!btn) return;
    state.mode = btn.dataset.mode;
    renderAll();
});

dom.bodyRoot.addEventListener('click', (e) => {
    const pBtn = e.target.closest('[data-pt-preset]');
    if (pBtn) {
        const hit = POINT_PRESETS.find(p => p.id === pBtn.dataset.ptPreset);
        if (hit) {
            state.points = { cash: hit.cash, points: hit.points, fees: hit.fees, baseline: hit.baseline };
            renderAuditorBody(dom.bodyRoot, state);
        }
        return;
    }

    const copyBtn = e.target.closest('#copyAuditBtn');
    if (copyBtn) {
        copyToClipboard(buildDealAuditExport(state), copyBtn, 'Copy Deal Audit Summary');
    }
});

dom.bodyRoot.addEventListener('change', (e) => {
    if (e.target.dataset?.ptfield) {
        state.points[e.target.dataset.ptfield] = Number(e.target.value) || 0;
        renderAuditorBody(dom.bodyRoot, state);
        return;
    }
    if (e.target.id === 'nightsInput') {
        state.nights = Math.max(1, Math.min(30, Number(e.target.value) || 1));
        renderAuditorBody(dom.bodyRoot, state);
        return;
    }
    if (e.target.dataset?.opt && e.target.dataset?.field) {
        state[e.target.dataset.opt][e.target.dataset.field] = Math.max(0, Number(e.target.value) || 0);
        renderAuditorBody(dom.bodyRoot, state);
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
