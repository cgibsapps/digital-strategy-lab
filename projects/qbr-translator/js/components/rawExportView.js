import { escapeHtml } from '../utils/helpers.js';

export function renderRawExportView(container, scenario) {
    if (!container || !scenario) return;

    const metricCells = scenario.rawMetrics.map(m => `
        <div class="raw-metric-cell">
            <span class="lbl">${escapeHtml(m.label)}</span>
            <span class="val">${escapeHtml(m.value)}</span>
            <span class="delta ${m.negative ? 'delta-neg' : 'delta-pos'}">${escapeHtml(m.delta)}</span>
        </div>
    `).join('');

    const rowsHtml = scenario.rawTableRows.map(r => `
        <tr>
            <td>${escapeHtml(r.url)}</td>
            <td>${escapeHtml(r.sessions)}</td>
            <td class="${r.delta.startsWith('-') ? 'delta-neg' : 'delta-pos'}">${escapeHtml(r.delta)}</td>
            <td>${escapeHtml(r.bounce)}</td>
            <td>${escapeHtml(r.sqls)}</td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="rawHeading" class="panel-title">Before: Raw GA4 &amp; SEMrush Data Dump</h2>
            <span class="badge badge-slate">Unfiltered Tool Export</span>
        </div>

        <div class="raw-warning-bar">
            <strong>Why clients tune out here:</strong> Dumping raw session counts, bounce rates, and URL tables without business framing creates confusion&mdash;or panic when vanity traffic dips.
        </div>

        <div class="raw-metrics-grid">
            ${metricCells}
        </div>

        <div class="raw-table-wrap">
            <table class="raw-table">
                <thead>
                    <tr>
                        <th scope="col">landing_page_path</th>
                        <th scope="col">sessions</th>
                        <th scope="col">qoq_pct</th>
                        <th scope="col">bounce</th>
                        <th scope="col">crm_sqls</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
            </table>
        </div>
    `;
}
