import { SEGMENTS } from './data/segmentsData.js';
import { computeSignificance, buildStrategyMemo, copyToClipboard } from './utils/statsMath.js';
import { renderSegmentControls, renderSegmentOutput } from './components/segmentViews.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    segmentId: 'all',
    filterMpp: true,
    samplePct: 12
};

const dom = {
    ctrlRoot: document.getElementById('segCtrlRoot'),
    outRoot: document.getElementById('segOutRoot')
};

function renderAll() {
    renderSegmentControls(dom.ctrlRoot, state);
    renderSegmentOutput(dom.outRoot, state);
}

dom.ctrlRoot.addEventListener('click', (e) => {
    const sBtn = e.target.closest('[data-seg]');
    if (sBtn && SEGMENTS[sBtn.dataset.seg]) {
        state.segmentId = sBtn.dataset.seg;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="toggle-mpp"]')) {
        state.filterMpp = !state.filterMpp;
        renderAll();
    }
});

dom.ctrlRoot.addEventListener('input', (e) => {
    if (e.target.id !== 'sampleRange') return;
    state.samplePct = Number(e.target.value);
    const seg = SEGMENTS[state.segmentId] || SEGMENTS.all;
    const lbl = document.getElementById('samplePctVal');
    if (lbl) lbl.textContent = `${state.samplePct}% of Segment (${Math.round((seg.size * state.samplePct / 100) / 4).toLocaleString('en-US')}/cell)`;
    renderSegmentOutput(dom.outRoot, state);
});

dom.outRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyMemoBtn');
    if (!btn) return;
    const seg = SEGMENTS[state.segmentId] || SEGMENTS.all;
    const cellSample = Math.round((seg.size * (state.samplePct / 100)) / 4);
    const sig = computeSignificance(seg.variants[0].ctrPct, seg.variants[3].ctrPct, cellSample);
    copyToClipboard(buildStrategyMemo(seg, state, sig), btn, 'Copy Segment Strategy Memo');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
