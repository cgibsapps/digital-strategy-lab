import { AUDIT_PAGES } from '../data/freshnessData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderFreshSummary(container, state) {
    if (!container) return;

    const redCount = AUDIT_PAGES.filter(p => p.risk === 'red').length;
    const amberCount = AUDIT_PAGES.filter(p => p.risk === 'amber').length;
    const greenCount = AUDIT_PAGES.filter(p => p.risk === 'green').length;
    const freshPct = Math.round((greenCount / AUDIT_PAGES.length) * 100);

    const filters = [
        { id: 'all', label: `All Subdomains (${AUDIT_PAGES.length})` },
        { id: 'giving', label: 'Giving Subdomain' },
        { id: 'alumni', label: 'Alumni Subdomain' },
        { id: 'events', label: 'Signature Events' },
        { id: 'red', label: `High Risk Only (${redCount})` }
    ];

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="freshSumHeading" class="panel-title">1. Multi-Subdomain Freshness Scorecard</h2>
            <button type="button" class="btn-primary" id="copyFullAuditBtn">Copy Quarterly Freshness Audit</button>
        </div>

        <div class="kpi-row">
            <div class="kpi-box red">
                <div class="kpi-lbl">High Risk (Fix First)</div>
                <div class="kpi-val">${redCount}</div>
                <div class="kpi-sub">Expired dates, 71% bounce, old board</div>
            </div>
            <div class="kpi-box amber">
                <div class="kpi-lbl">Needs Refresh / SEO</div>
                <div class="kpi-val">${amberCount}</div>
                <div class="kpi-sub">Stale cycles, PDF traps, missing meta</div>
            </div>
            <div class="kpi-box green">
                <div class="kpi-lbl">Fresh &amp; Healthy</div>
                <div class="kpi-val">${greenCount}</div>
                <div class="kpi-sub">${freshPct}% baseline clean right now</div>
            </div>
            <div class="kpi-box">
                <div class="kpi-lbl">Subdomains Tracked</div>
                <div class="kpi-val">3</div>
                <div class="kpi-sub">Giving &bull; Alumni &bull; Signature Events</div>
            </div>
        </div>

        <div class="filter-bar" role="group" aria-label="Filter audited pages">
            ${filters.map(f => `
                <button type="button" class="chip-btn" data-filter="${escapeHtml(f.id)}" aria-pressed="${state.filter === f.id ? 'true' : 'false'}">${escapeHtml(f.label)}</button>
            `).join('')}
        </div>
    `;
}
