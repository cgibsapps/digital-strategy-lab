import { SAMPLE_AUDIT_ROWS, SAMPLE_CUSTOM_CSV } from './data/auditData.js';
import { classifyAuditRows } from './utils/triageEngine.js';
import {
    parseAuditCsv,
    buildTriagedCsv,
    triggerCsvDownload,
    buildSprintPlanText,
    copyToClipboard
} from './utils/helpers.js';
import { renderTriageSummary } from './components/triageSummary.js';
import { renderTriageTable } from './components/triageTable.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const validBuckets = new Set(['all', 'refresh', 'rewrite', 'merge', 'keep']);

const state = {
    rows: SAMPLE_AUDIT_ROWS,
    isCustom: false,
    customLabel: '',
    filterBucket: validBuckets.has(params.get('bucket')) ? params.get('bucket') : 'all',
    showImport: false,
    csvText: '',
    importError: ''
};

const dom = {
    summaryRoot: document.getElementById('triageSummaryRoot'),
    tableRoot: document.getElementById('triageTableRoot')
};

let latestClassified = [];

function renderAll() {
    const result = classifyAuditRows(state.rows);
    latestClassified = result.items;

    renderTriageSummary(dom.summaryRoot, { counts: result.counts, state });
    renderTriageTable(dom.tableRoot, { items: result.items, filterBucket: state.filterBucket });
}

async function handleCsvUpload(file) {
    if (!file) return;
    try {
        const text = await file.text();
        state.csvText = text;
        state.rows = parseAuditCsv(text);
        state.isCustom = true;
        state.customLabel = `Uploaded: ${file.name}`;
        state.filterBucket = 'all';
        state.showImport = false;
        state.importError = '';
        renderAll();
    } catch (err) {
        state.importError = err?.message || 'Could not parse that CSV file.';
        renderAll();
    }
}

dom.summaryRoot.addEventListener('dragover', (e) => {
    const dz = e.target.closest('#decayDropZone');
    if (!dz) return;
    e.preventDefault();
    dz.classList.add('is-dragover');
});

dom.summaryRoot.addEventListener('dragleave', (e) => {
    const dz = e.target.closest('#decayDropZone');
    if (dz) dz.classList.remove('is-dragover');
});

dom.summaryRoot.addEventListener('drop', (e) => {
    const dz = e.target.closest('#decayDropZone');
    if (!dz) return;
    e.preventDefault();
    dz.classList.remove('is-dragover');
    handleCsvUpload(e.dataTransfer?.files?.[0]);
});

dom.summaryRoot.addEventListener('change', (e) => {
    if (e.target.id === 'decayCsvFileInput') {
        handleCsvUpload(e.target.files?.[0]);
    }
});

dom.summaryRoot.addEventListener('click', (e) => {
    const bucketBtn = e.target.closest('[data-bucket]');
    if (bucketBtn && validBuckets.has(bucketBtn.dataset.bucket)) {
        state.filterBucket = bucketBtn.dataset.bucket;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="toggle-csv"]')) {
        state.showImport = !state.showImport;
        state.importError = '';
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="load-sample-csv"]')) {
        state.csvText = SAMPLE_CUSTOM_CSV;
        state.importError = '';
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="run-csv"]')) {
        const input = document.getElementById('csvAuditInput');
        state.csvText = input ? input.value : state.csvText;
        try {
            state.rows = parseAuditCsv(state.csvText);
            state.isCustom = true;
            state.customLabel = 'Custom Pasted CSV Audit';
            state.filterBucket = 'all';
            state.showImport = false;
            state.importError = '';
            renderAll();
        } catch (err) {
            state.importError = err.message || 'Could not parse CSV.';
            renderAll();
        }
        return;
    }

    if (e.target.closest('[data-action="reset-audit"]')) {
        state.rows = SAMPLE_AUDIT_ROWS;
        state.isCustom = false;
        state.customLabel = '';
        state.filterBucket = 'all';
        state.csvText = '';
        state.importError = '';
        state.showImport = false;
        renderAll();
        return;
    }

    if (e.target.closest('#downloadTriageCsvBtn')) {
        triggerCsvDownload(buildTriagedCsv(latestClassified), 'content-decay-triage-sprint.csv');
        return;
    }

    const copyBtn = e.target.closest('#copySprintBtn');
    if (copyBtn) {
        copyToClipboard(buildSprintPlanText(latestClassified), copyBtn, 'Copy Refresh Sprint Plan');
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
