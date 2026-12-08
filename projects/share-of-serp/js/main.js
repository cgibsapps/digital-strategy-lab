import { SERP_DATASETS, SAMPLE_CUSTOM_CSV } from './data/datasets.js';
import { analyzeSerpRows } from './utils/analyzer.js';
import { buildCreativeBriefText, parseCustomImport, copyToClipboard } from './utils/helpers.js';
import { renderCategoryControls } from './components/categoryControls.js';
import { renderSerpBreakdown } from './components/serpBreakdown.js';
import { renderGapBriefWorkspace } from './components/gapBriefDrawer.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialDatasetId = SERP_DATASETS[params.get('dataset')] ? params.get('dataset') : 'cloudSecurity';
const validFunnels = new Set(['ALL', 'BOFU', 'MOFU', 'TOFU']);
const initialFunnel = validFunnels.has((params.get('funnel') || '').toUpperCase())
    ? params.get('funnel').toUpperCase()
    : 'ALL';

const state = {
    datasetId: initialDatasetId,
    isCustom: false,
    customDataset: null,
    funnelFilter: initialFunnel,
    selectedRowId: null,
    showImport: false,
    customInputText: '',
    importError: ''
};

const dom = {
    controlsRoot: document.getElementById('categoryControlsRoot'),
    breakdownRoot: document.getElementById('serpBreakdownRoot'),
    gapBriefRoot: document.getElementById('gapBriefRoot')
};

let latestBriefText = '';

function getActiveDataset() {
    if (state.isCustom && state.customDataset) return state.customDataset;
    return SERP_DATASETS[state.datasetId] || SERP_DATASETS.cloudSecurity;
}

function renderApp() {
    const dataset = getActiveDataset();
    const filteredRows = state.funnelFilter === 'ALL'
        ? dataset.rows
        : dataset.rows.filter(r => r.funnel === state.funnelFilter);

    const analysis = analyzeSerpRows(filteredRows);

    if (!analysis.scoredRows.some(r => r.id === state.selectedRowId)) {
        state.selectedRowId = analysis.scoredRows[0]?.id || null;
    }

    const activeRow = analysis.scoredRows.find(r => r.id === state.selectedRowId) || analysis.scoredRows[0];

    renderCategoryControls(dom.controlsRoot, state);
    renderSerpBreakdown(dom.breakdownRoot, {
        dataset,
        analysis,
        funnelFilter: state.funnelFilter
    });
    renderGapBriefWorkspace(dom.gapBriefRoot, {
        dataset,
        scoredRows: analysis.scoredRows,
        selectedRowId: state.selectedRowId
    });

    latestBriefText = activeRow ? buildCreativeBriefText({ dataset, row: activeRow }) : '';
}

dom.controlsRoot.addEventListener('click', (e) => {
    const dsBtn = e.target.closest('[data-dataset]');
    if (dsBtn && SERP_DATASETS[dsBtn.dataset.dataset]) {
        state.datasetId = dsBtn.dataset.dataset;
        state.isCustom = false;
        state.selectedRowId = null;
        state.importError = '';
        renderApp();
        return;
    }

    const funnelBtn = e.target.closest('[data-funnel]');
    if (funnelBtn) {
        state.funnelFilter = funnelBtn.dataset.funnel;
        state.selectedRowId = null;
        renderApp();
        return;
    }

    if (e.target.closest('[data-action="toggle-import"]')) {
        state.showImport = !state.showImport;
        state.importError = '';
        renderApp();
        return;
    }

    if (e.target.closest('[data-action="load-sample-csv"]')) {
        state.customInputText = SAMPLE_CUSTOM_CSV;
        state.importError = '';
        renderApp();
        return;
    }

    if (e.target.closest('[data-action="run-import"]')) {
        const textarea = document.getElementById('customImportInput');
        state.customInputText = textarea ? textarea.value : state.customInputText;
        try {
            const rows = parseCustomImport(state.customInputText);
            state.customDataset = {
                id: 'custom',
                label: 'Custom Imported Audit',
                brand: 'Your Brand',
                competitors: ['Primary Competitors'],
                icp: 'B2B Buying Committee & Functional Decision-Makers',
                rows
            };
            state.isCustom = true;
            state.funnelFilter = 'ALL';
            state.selectedRowId = null;
            state.importError = '';
            state.showImport = false;
            renderApp();
        } catch (err) {
            state.importError = err.message || 'Unable to parse pasted data.';
            renderApp();
        }
        return;
    }

    if (e.target.closest('[data-action="clear-import"]')) {
        state.isCustom = false;
        state.customDataset = null;
        state.customInputText = '';
        state.importError = '';
        state.showImport = false;
        renderApp();
    }
});

dom.gapBriefRoot.addEventListener('click', (e) => {
    const rowBtn = e.target.closest('[data-row-id]');
    if (rowBtn) {
        state.selectedRowId = rowBtn.dataset.rowId;
        renderApp();
        return;
    }

    const copyBtn = e.target.closest('#copyBriefBtn');
    if (copyBtn) {
        copyToClipboard(latestBriefText, copyBtn, 'Copy Creative Brief');
    }
});

renderApp();
