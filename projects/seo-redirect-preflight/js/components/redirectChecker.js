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
        : `<div class="issue-card ok">✓ Zero redirect errors, chains, duplicates, or loops found! Safe to hand off to engineering.</div>`;

    container.innerHTML = `
        <div class="preflight-grid">
            <section class="panel" aria-labelledby="redInputHeading">
                <div class="panel-title-row">
                    <h2 id="redInputHeading" class="panel-title">1. Paste 301 Redirect Pairs</h2>
                    <button type="button" class="btn-ghost" data-action="reset-redirects">Load Broken Launch Sample</button>
                </div>

                <p style="font-size:0.81rem;color:var(--text-muted);margin:0 0 0.6rem;">
                    Enter one redirect per line using <code>/old-url, /new-url</code> format.
                </p>

                <label for="redirectMapInput" class="sr-only">301 redirect pairs</label>
                <textarea id="redirectMapInput" class="field-textarea" rows="11" style="font-family:ui-monospace,SFMono-Regular,Menlo,Monaco,Consolas,monospace;font-size:0.8rem;">${escapeHtml(state.redirectText)}</textarea>

                <div style="display:flex;gap:0.6rem;flex-wrap:wrap;margin-top:0.85rem;">
                    <button type="button" class="btn-primary" data-action="clean-redirects">Auto-Flatten Chains &amp; Clean Rules</button>
                    <button type="button" class="btn-secondary" id="copyCleanMapBtn">Copy Redirect Map</button>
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
