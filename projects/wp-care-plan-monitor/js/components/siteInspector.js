import { escapeHtml, buildMonthlyCareReport } from '../utils/helpers.js';

export function renderSiteInspector(container, site) {
    if (!container || !site) return;

    const badgeClass = site.status === 'red' ? 'badge-red' : site.status === 'amber' ? 'badge-amber' : 'badge-green';
    const bDone = site.steps.backup;
    const sDone = site.steps.staging;
    const pDone = site.steps.production;

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="siteInspectorHeading" class="panel-title">3. Site Inspector &mdash; ${escapeHtml(site.name)}</h2>
                <p style="font-size:0.78rem;color:var(--text-muted);margin:0.15rem 0 0;">${escapeHtml(site.domain)} &bull; ${escapeHtml(site.builder)}</p>
            </div>
            <span class="badge ${badgeClass}">${escapeHtml(site.issueBadge)}</span>
        </div>

        <div class="specs-strip">
            <div class="mini-spec"><strong>Managed Host</strong>${escapeHtml(site.host)}</div>
            <div class="mini-spec"><strong>WordPress / PHP</strong>WP ${escapeHtml(site.wpVersion)} &bull; PHP ${escapeHtml(site.phpVersion)}</div>
            <div class="mini-spec"><strong>30-Day Uptime</strong>${escapeHtml(site.uptimePct)} (${site.threatsBlocked} blocked)</div>
        </div>

        <div class="pipeline-box">
            <div style="font-size:0.82rem;font-weight:800;color:var(--text-primary);">Safe Zero-Downtime Update Pipeline</div>
            <p style="font-size:0.78rem;color:var(--text-muted);margin:0.2rem 0 0;">${escapeHtml(site.issueDetail)}</p>
            <div class="pipeline-steps">
                <button type="button" class="pipe-btn ${bDone ? 'done' : 'next-up'}" data-pipe="backup" ${bDone ? 'disabled' : ''}>
                    ${bDone ? '1. Backup Verified ✓' : '1. Snapshot Backup'}
                </button>
                <button type="button" class="pipe-btn ${sDone ? 'done' : bDone ? 'next-up' : ''}" data-pipe="staging" ${!bDone || sDone ? 'disabled' : ''}>
                    ${sDone ? '2. Staging QA Passed ✓' : '2. Test on Staging'}
                </button>
                <button type="button" class="pipe-btn ${pDone ? 'done' : sDone ? 'next-up' : ''}" data-pipe="production" ${!sDone || pDone ? 'disabled' : ''}>
                    ${pDone ? '3. Live & Verified ✓' : '3. Push to Production'}
                </button>
            </div>
        </div>

        <div class="panel-title-row" style="margin-bottom:0.55rem;">
            <span class="field-label" style="margin:0;">Plain-English Monthly Client Care Plan Report</span>
            <button type="button" class="btn-primary" id="copyCareReportBtn">Copy Monthly Care Plan Report</button>
        </div>
        <pre class="output-pre">${escapeHtml(buildMonthlyCareReport(site))}</pre>
    `;
}
