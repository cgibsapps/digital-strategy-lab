import { SERP_DATASETS } from '../data/datasets.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderCategoryControls(container, state) {
    if (!container) return;

    const datasetBtns = Object.values(SERP_DATASETS).map(ds => `
        <button
            type="button"
            class="chip-btn"
            data-dataset="${escapeHtml(ds.id)}"
            aria-pressed="${!state.isCustom && state.datasetId === ds.id ? 'true' : 'false'}"
        >${escapeHtml(ds.label)}</button>
    `).join('');

    const funnelOptions = [
        { id: 'ALL', label: 'All Funnel Stages' },
        { id: 'BOFU', label: 'BOFU (Ready to Buy)' },
        { id: 'MOFU', label: 'MOFU (Evaluating)' },
        { id: 'TOFU', label: 'TOFU (Researching)' }
    ];

    const funnelBtns = funnelOptions.map(f => `
        <button
            type="button"
            class="chip-btn"
            data-funnel="${escapeHtml(f.id)}"
            aria-pressed="${state.funnelFilter === f.id ? 'true' : 'false'}"
        >${escapeHtml(f.label)}</button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="filterHeading" class="panel-title">1. Choose Category Dataset &amp; Funnel Lens</h2>
            <button type="button" class="btn-secondary" data-action="toggle-import" aria-expanded="${state.showImport ? 'true' : 'false'}">
                ${state.showImport ? 'Close Custom Import' : 'Paste Custom CSV / JSON'}
            </button>
        </div>

        <div class="toolbar-rows">
            <div class="toolbar-group" role="group" aria-label="B2B SaaS Category Datasets">
                <span class="toolbar-label">SaaS Category</span>
                ${datasetBtns}
                ${state.isCustom ? '<span class="badge badge-blue">Custom Dataset Active</span>' : ''}
            </div>

            <div class="toolbar-group" role="group" aria-label="Funnel Stage Filter">
                <span class="toolbar-label">Funnel Stage</span>
                ${funnelBtns}
            </div>
        </div>

        ${state.showImport ? `
            <div class="import-drawer">
                <div class="panel-title-row" style="margin-bottom:0.35rem;">
                    <label for="customImportInput" class="control-label">Paste CSV or JSON SERP rows (values: <code>brand</code>, <code>competitor</code>, or <code>thirdParty</code>)</label>
                    <button type="button" class="btn-ghost" data-action="load-sample-csv">Load Sample CSV</button>
                </div>
                <textarea id="customImportInput" class="import-textarea" placeholder="Paste CSV or JSON rows here...">${escapeHtml(state.customInputText)}</textarea>
                <div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">
                    <button type="button" class="btn-primary" data-action="run-import">Audit Pasted Data</button>
                    <button type="button" class="btn-ghost" data-action="clear-import">Reset to Built-In Datasets</button>
                </div>
                ${state.importError ? `<p class="import-error" role="alert">${escapeHtml(state.importError)}</p>` : ''}
            </div>
        ` : ''}
    `;
}
