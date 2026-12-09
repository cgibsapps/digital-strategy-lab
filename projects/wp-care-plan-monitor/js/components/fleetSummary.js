import { escapeHtml } from '../utils/helpers.js';

export function renderFleetSummary(container, { sites, filter }) {
    if (!container) return;

    const redCount = sites.filter(s => s.status === 'red').length;
    const amberCount = sites.filter(s => s.status === 'amber').length;
    const greenCount = sites.filter(s => s.status === 'green').length;
    const healthPct = Math.round((greenCount / sites.length) * 100);
    const totalMrr = sites.reduce((sum, s) => sum + s.carePlanMrr, 0);

    const filters = [
        { id: 'all', label: `All Sites (${sites.length})` },
        { id: 'red', label: `Critical Security (${redCount})` },
        { id: 'amber', label: `Staging Warnings (${amberCount})` },
        { id: 'green', label: `Healthy (${greenCount})` },
        { id: 'Flywheel', label: 'Flywheel Only' },
        { id: 'DigitalOcean', label: 'DigitalOcean Only' }
    ];

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="fleetSumHeading" class="panel-title">1. Agency Care Plan Fleet Scorecard</h2>
            <button type="button" class="btn-ghost" data-action="reset-fleet">Reset Fleet Simulation</button>
        </div>

        <div class="kpi-grid">
            <div class="kpi-tile ${redCount ? 'red' : 'green'}">
                <div class="kpi-lbl">Critical Patches / SSL</div>
                <div class="kpi-val">${redCount}</div>
                <div class="kpi-sub">${redCount ? 'Needs staging patch today' : 'Zero critical alerts ✓'}</div>
            </div>
            <div class="kpi-tile ${amberCount ? 'amber' : 'green'}">
                <div class="kpi-lbl">Staging Warnings</div>
                <div class="kpi-val">${amberCount}</div>
                <div class="kpi-sub">PHP upgrades &amp; Divi CSS checks</div>
            </div>
            <div class="kpi-tile green">
                <div class="kpi-lbl">Fleet Protected Score</div>
                <div class="kpi-val">${healthPct}%</div>
                <div class="kpi-sub">${greenCount} of ${sites.length} sites fully current</div>
            </div>
            <div class="kpi-tile">
                <div class="kpi-lbl">Sample Care Plan MRR</div>
                <div class="kpi-val">$${totalMrr.toLocaleString('en-US')}/mo</div>
                <div class="kpi-sub">Recurring hosting &amp; security margin</div>
            </div>
        </div>

        <div class="filter-row" role="group" aria-label="Filter WordPress fleet">
            ${filters.map(f => `
                <button type="button" class="chip-btn" data-filter="${escapeHtml(f.id)}" aria-pressed="${filter === f.id ? 'true' : 'false'}">${escapeHtml(f.label)}</button>
            `).join('')}
        </div>
    `;
}
