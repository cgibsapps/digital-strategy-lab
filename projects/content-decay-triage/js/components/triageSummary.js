import { BUCKET_META } from '../utils/triageEngine.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderTriageSummary(container, { counts, state }) {
    if (!container) return;

    const cards = Object.values(BUCKET_META).map(b => `
        <button
            type="button"
            class="bucket-card ${escapeHtml(b.cardClass)}"
            data-bucket="${escapeHtml(b.id)}"
            aria-pressed="${state.filterBucket === b.id ? 'true' : 'false'}"
        >
            <div class="bucket-label">${escapeHtml(b.label)}</div>
            <div class="bucket-count">${counts[b.id] || 0}</div>
            <div class="bucket-desc">${escapeHtml(b.desc)}</div>
        </button>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="triageSumHeading" class="panel-title">1. Triage Scorecard (${state.isCustom ? escapeHtml(state.customLabel || 'Custom CSV Audit') : 'Built-In B2B SaaS Audit'})</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn-secondary" data-action="toggle-csv" aria-expanded="${state.showImport ? 'true' : 'false'}">
                    ${state.showImport ? 'Close CSV Upload' : 'Upload / Paste Custom CSV'}
                </button>
                <button type="button" class="btn-secondary" id="downloadTriageCsvBtn">Download Triaged CSV</button>
                <button type="button" class="btn-primary" id="copySprintBtn">Copy Refresh Sprint Plan</button>
            </div>
        </div>

        <div class="bucket-grid" role="group" aria-label="Filter URLs by triage bucket">
            ${cards}
        </div>

        <div class="filter-toolbar">
            <div class="filter-chips" role="group" aria-label="Show all or filtered buckets">
                <button type="button" class="chip-btn" data-bucket="all" aria-pressed="${state.filterBucket === 'all' ? 'true' : 'false'}">Show All URLs</button>
                <button type="button" class="chip-btn" data-bucket="refresh" aria-pressed="${state.filterBucket === 'refresh' ? 'true' : 'false'}">Quick-Win Refresh</button>
                <button type="button" class="chip-btn" data-bucket="rewrite" aria-pressed="${state.filterBucket === 'rewrite' ? 'true' : 'false'}">Rewrite for Conversions / AI</button>
                <button type="button" class="chip-btn" data-bucket="merge" aria-pressed="${state.filterBucket === 'merge' ? 'true' : 'false'}">Merge &amp; 301 Redirect</button>
                <button type="button" class="chip-btn" data-bucket="keep" aria-pressed="${state.filterBucket === 'keep' ? 'true' : 'false'}">Leave Alone</button>
            </div>
        </div>

        ${state.showImport ? `
            <div class="import-box">
                <div class="csv-drop-zone" id="decayDropZone">
                    <input type="file" id="decayCsvFileInput" accept=".csv,.txt" class="sr-only">
                    <label for="decayCsvFileInput" style="cursor:pointer;">
                        <strong>Drop a real Google Search Console, GA4, or Sheets <code>.csv</code> here</strong> or <span style="text-decoration:underline;font-weight:700;">browse file</span>
                    </label>
                </div>
                <div class="panel-title-row" style="margin-bottom:0.4rem;">
                    <label for="csvAuditInput" class="field-label" style="margin:0;">Or Paste CSV (e.g. <code>url,title,rank,monthlyClicks,trafficDeltaPct,demos6Mo,monthsOld,intent</code>)</label>
                    <button type="button" class="btn-ghost" data-action="load-sample-csv">Load Sample CSV</button>
                </div>
                <textarea id="csvAuditInput" class="field-textarea" rows="5" placeholder="Paste CSV rows here...">${escapeHtml(state.csvText)}</textarea>
                <div style="display:flex;gap:0.55rem;flex-wrap:wrap;margin-top:0.65rem;">
                    <button type="button" class="btn-primary" data-action="run-csv">Triage Uploaded / Pasted URLs</button>
                    <button type="button" class="btn-ghost" data-action="reset-audit">Reset Built-In 10-URL Sample</button>
                </div>
                ${state.importError ? `<p class="import-err" role="alert">${escapeHtml(state.importError)}</p>` : ''}
            </div>
        ` : ''}
    `;
}
