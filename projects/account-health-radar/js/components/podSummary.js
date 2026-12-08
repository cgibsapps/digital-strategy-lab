import { formatCurrency } from '../utils/helpers.js';

export function renderPodSummary(container, pod) {
    if (!container || !pod) return;

    const retentionClass = pod.projectedRetentionPct >= 96
        ? 'kpi-good'
        : pod.projectedRetentionPct >= 92
            ? 'kpi-warn'
            : 'kpi-bad';

    const csatClass = pod.avgCsat >= 4.2 ? 'kpi-good' : pod.avgCsat >= 3.9 ? 'kpi-warn' : 'kpi-bad';
    const nsmClass = pod.avgNsm >= 100 ? 'kpi-good' : pod.avgNsm >= 90 ? 'kpi-warn' : 'kpi-bad';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="podHeading" class="panel-title">1. Live Agency Pod Scorecard (6 B2B Accounts)</h2>
            <button type="button" class="btn-ghost" data-action="reset-pod">Reset All 6 Accounts</button>
        </div>

        <div class="pod-kpi-grid">
            <div class="pod-kpi-card">
                <div class="pod-kpi-label">Managed Pod MRR</div>
                <div class="pod-kpi-val">${formatCurrency(pod.totalMrr)}</div>
                <div class="pod-kpi-target">${pod.atRiskCount} account(s) flagged At Risk</div>
            </div>
            <div class="pod-kpi-card ${retentionClass}">
                <div class="pod-kpi-label">Projected MRR Retention</div>
                <div class="pod-kpi-val">${pod.projectedRetentionPct}%</div>
                <div class="pod-kpi-target">Agency goal: 96.0%+</div>
            </div>
            <div class="pod-kpi-card ${nsmClass}">
                <div class="pod-kpi-label">Avg NSM Attainment</div>
                <div class="pod-kpi-val">${pod.avgNsm}%</div>
                <div class="pod-kpi-target">Agency goal: 100%</div>
            </div>
            <div class="pod-kpi-card ${csatClass}">
                <div class="pod-kpi-label">Portfolio Avg CSAT</div>
                <div class="pod-kpi-val">${pod.avgCsat} / 5.0</div>
                <div class="pod-kpi-target">Agency goal: &gt; 4.2</div>
            </div>
            <div class="pod-kpi-card kpi-good">
                <div class="pod-kpi-label">Expansion Pipeline</div>
                <div class="pod-kpi-val">+${formatCurrency(pod.expansionPipeline)}/mo</div>
                <div class="pod-kpi-target">Cross-sell &amp; upsell ready</div>
            </div>
        </div>
    `;
}
