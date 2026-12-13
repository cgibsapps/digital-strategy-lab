import { SEGMENTS } from './data/segmentsData.js';
import {
    computeSignificance,
    evaluateCustomVariants,
    parseByoPaste,
    buildStrategyMemo,
    buildCustomCampaignMemo,
    copyToClipboard
} from './utils/statsMath.js';
import { renderSegmentControls, renderSegmentOutput } from './components/segmentViews.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function defaultCustomVariants() {
    return [
        { id: 'V1', name: 'Control (Baseline Subject + CTA)', sends: 10000, clicks: 260, conversions: 42 },
        { id: 'V2', name: 'Variant B (Curiosity Subject)', sends: 10000, clicks: 315, conversions: 54 },
        { id: 'V3', name: 'Variant C (Benefit CTA + Hero)', sends: 10000, clicks: 348, conversions: 66 }
    ];
}

const state = {
    labMode: params.get('mode') === 'benchmark' ? 'benchmark' : 'custom',
    segmentId: 'all',
    filterMpp: true,
    samplePct: 12,
    customKpi: 'ctr',
    customVariants: defaultCustomVariants(),
    pasteNotice: ''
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
    const modeBtn = e.target.closest('[data-lab-mode]');
    if (modeBtn) {
        state.labMode = modeBtn.dataset.labMode;
        renderAll();
        return;
    }

    const kpiBtn = e.target.closest('[data-kpi]');
    if (kpiBtn) {
        state.customKpi = kpiBtn.dataset.kpi;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="add-variant"]')) {
        if (state.customVariants.length < 6) {
            const letter = String.fromCharCode(65 + state.customVariants.length);
            state.customVariants.push({ id: `V${Date.now()}`, name: `Variant ${letter}`, sends: 10000, clicks: 290, conversions: 50 });
            renderAll();
        }
        return;
    }

    const delBtn = e.target.closest('[data-del-variant]');
    if (delBtn) {
        const idx = Number(delBtn.dataset.delVariant);
        if (idx > 0 && state.customVariants.length > 2) {
            state.customVariants.splice(idx, 1);
            renderAll();
        }
        return;
    }

    if (e.target.closest('[data-action="reset-custom"]')) {
        state.customVariants = defaultCustomVariants();
        state.pasteNotice = '';
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="parse-byo"]')) {
        const raw = dom.ctrlRoot.querySelector('#byoPasteArea')?.value || '';
        const parsed = parseByoPaste(raw);
        if (parsed.length < 2) {
            state.pasteNotice = 'Paste at least 2 rows formatted as: Name, Sends, Clicks, Conversions.';
            renderSegmentControls(dom.ctrlRoot, state);
            return;
        }
        state.customVariants = parsed;
        state.pasteNotice = `Imported ${parsed.length} variants — significance recalculated!`;
        renderAll();
        return;
    }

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
    if (e.target.dataset?.vfield !== undefined) {
        const idx = Number(e.target.dataset.vidx);
        const field = e.target.dataset.vfield;
        if (state.customVariants[idx]) {
            state.customVariants[idx][field] = field === 'name' ? e.target.value : (Number(e.target.value) || 0);
            renderSegmentOutput(dom.outRoot, state);
        }
        return;
    }

    if (e.target.id === 'sampleRange') {
        state.samplePct = Number(e.target.value);
        const seg = SEGMENTS[state.segmentId] || SEGMENTS.all;
        const lbl = document.getElementById('samplePctVal');
        if (lbl) lbl.textContent = `${state.samplePct}% of Segment (${Math.round((seg.size * state.samplePct / 100) / 4).toLocaleString('en-US')}/cell)`;
        renderSegmentOutput(dom.outRoot, state);
    }
});

dom.outRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyMemoBtn');
    if (!btn) return;
    if (state.labMode === 'custom') {
        const evalRes = evaluateCustomVariants(state.customVariants, state.customKpi);
        copyToClipboard(buildCustomCampaignMemo(evalRes, state.customKpi), btn, 'Copy Strategy Memo');
        return;
    }
    const seg = SEGMENTS[state.segmentId] || SEGMENTS.all;
    const cellSample = Math.round((seg.size * (state.samplePct / 100)) / 4);
    const sig = computeSignificance(seg.variants[0].ctrPct, seg.variants[3].ctrPct, cellSample);
    copyToClipboard(buildStrategyMemo(seg, state, sig), btn, 'Copy Strategy Memo');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
