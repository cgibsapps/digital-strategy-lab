import { validateRedirects } from '../utils/redirectValidator.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderRedirectChecker(container, state) {
    if (!container) return;

    const val = validateRedirects(state.redirectText);

    const issuesHtml = val.issues.length
        ? val.issues.map(iss => `
            <div class="issue-card ${iss.severity}">
                <div class="issue-head">
                    <span>${escapeHtml(iss.type)}</span>
                    <span class="badge ${iss.severity === 'err' ? 'badge-red' : 'badge-amber'}">${iss.severity === 'err' ? 'Critical Fix' : 'Warning'}</span>
                </div>
                <div>${escapeHtml(iss.detail)}</div>
            </div>
        `).join('')
        : `<div class="issue-card ok">✓ Zero redirect errors, chains, duplicates, or loops found! Safe to deploy directly to production.</div>`;

    container.innerHTML = `
        <div class="preflight-grid">
            <section class="panel" aria-labelledby="redInputHeading">
                <div class="panel-title-row">
                    <h2 id="redInputHeading" class="panel-title">1. Upload .CSV or Paste 301 Redirect Pairs</h2>
                    <button type="button" class="btn-ghost" data-action="reset-redirects">Load Broken Launch Sample</button>
                </div>

                <div class="csv-drop-zone" id="redirectDropZone">
                    <input type="file" id="redirectCsvInput" accept=".csv,.txt" class="sr-only">
                    <label for="redirectCsvInput" style="cursor:pointer;">
                        <strong>Drop a Screaming Frog / Sheets <code>.csv</code> here</strong> or <span style="text-decoration:underline;font-weight:700;">browse file</span>
                    </label>
                    ${state.uploadStatus ? `<div style="margin-top:0.35rem;color:var(--success);font-weight:700;">${escapeHtml(state.uploadStatus)}</div>` : ''}
                </div>

                <p style="font-size:0.81rem;color:var(--text-muted);margin:0 0 0.5rem;">
                    One redirect per line using <code>/old-url, /new-url</code> format.
                </p>

                <label for="redirectMapInput" class="sr-only">301 redirect pairs</label>
                <textarea id="redirectMapInput" class="field-textarea" rows="10" style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:0.8rem;">${escapeHtml(state.redirectText)}</textarea>

                <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:0.8rem;">
                    <button type="button" class="btn-primary" data-action="clean-redirects">Auto-Flatten Chains &amp; Clean Rules</button>
                    <button type="button" class="btn-secondary" id="copyCleanMapBtn">Copy Redirect Map</button>
                </div>

                <div class="deploy-export-bar">
                    <span class="field-label" style="margin:0;">Download Deployable Server Config (Auto-Cleaned):</span>
                    <div class="deploy-export-btns">
                        <button type="button" class="btn-secondary" data-dl-format="cloudflare">Download _redirects (Cloudflare/Netlify)</button>
                        <button type="button" class="btn-secondary" data-dl-format="htaccess">Download .htaccess (Apache/WP)</button>
                        <button type="button" class="btn-secondary" data-dl-format="nginx">Download nginx.conf</button>
                    </div>
                </div>
            </section>

            <section class="panel" aria-labelledby="redAuditHeading">
                <div class="panel-title-row">
                    <h2 id="redAuditHeading" class="panel-title">2. Launch Safety Audit</h2>
                    <button type="button" class="btn-secondary" id="copyRedReportBtn">Copy Dev Fix Report</button>
                </div>

                <div class="redirect-kpi-row">
                    <div class="rkpi">
                        <div class="rkpi-lbl">Rules Scanned</div>
                        <div class="rkpi-val">${val.rules.length}</div>
                    </div>
                    <div class="rkpi">
                        <div class="rkpi-lbl">Critical Errors</div>
                        <div class="rkpi-val" style="color:${val.errorCount ? 'var(--danger)' : 'var(--success)'};">${val.errorCount}</div>
                    </div>
                    <div class="rkpi">
                        <div class="rkpi-lbl">Chains / Warnings</div>
                        <div class="rkpi-val" style="color:${val.warnCount ? 'var(--warning)' : 'var(--success)'};">${val.warnCount}</div>
                    </div>
                    <div class="rkpi">
                        <div class="rkpi-lbl">Launch Status</div>
                        <div class="rkpi-val" style="font-size:1rem;padding-top:0.25rem;color:${val.errorCount ? 'var(--danger)' : 'var(--success)'};">
                            ${val.errorCount ? 'HOLD' : 'CLEAR'}
                        </div>
                    </div>
                </div>

                <div class="issue-list">
                    ${issuesHtml}
                </div>
            </section>
        </div>
    `;
}
