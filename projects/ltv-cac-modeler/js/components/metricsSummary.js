import { escapeHtml, formatCurrency, formatNumber } from '../utils/helpers.js';

export function renderMetricsSummary(container, { forecast, presetLabel }) {
    if (!container || !forecast) return;

    const badgeClass = forecast.status === 'green'
        ? 'badge-green'
        : forecast.status === 'amber'
            ? 'badge-amber'
            : 'badge-red';

    const breakEvenLabel = forecast.programBreakEvenMonth
        ? `Month ${forecast.programBreakEvenMonth}`
        : 'Month 12+';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="metricsHeading" class="panel-title">2. CFO-Ready Unit Economics (${escapeHtml(presetLabel)})</h2>
            <button type="button" class="btn-primary" id="copyForecastBtn">Copy Revenue Forecast Brief</button>
        </div>

        <div class="verdict-banner status-${escapeHtml(forecast.status)}">
            <div>
                <p class="verdict-title">${escapeHtml(forecast.statusLabel)}</p>
                <p class="verdict-copy">${escapeHtml(forecast.statusSummary)}</p>
            </div>
            <span class="badge ${badgeClass}">${forecast.ltvCacRatio}x LTV:CAC</span>
        </div>

        <div class="kpi-grid">
            <div class="kpi-card">
                <div class="kpi-label">LTV : CAC Ratio</div>
                <div class="kpi-value">${forecast.ltvCacRatio}x</div>
                <div class="kpi-sub">LTV ${formatCurrency(forecast.ltv)} vs. CAC ${formatCurrency(forecast.cac)}</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">12-Mo Qualified Pipeline</div>
                <div class="kpi-value">${formatCurrency(forecast.totalPipeline)}</div>
                <div class="kpi-sub">Closed-won ARR: ${formatCurrency(forecast.totalRevenue)}</div>
            </div>
            <div class="kpi-card">
                <div class="kpi-label">CAC Payback Period</div>
                <div class="kpi-value">${forecast.cacPaybackMonths} mos</div>
                <div class="kpi-sub">Program break-even: ${escapeHtml(breakEvenLabel)}</div>
            </div>
        </div>

        <div class="funnel-strip" aria-label="12-month organic funnel breakdown">
            <div class="funnel-step-item">
                <div class="funnel-step-label">12-Mo Visits</div>
                <div class="funnel-step-val">${formatNumber(forecast.totalVisits)}</div>
                <div class="funnel-step-rate">${Math.round(forecast.mix.trafficMult * 100)}% volume index</div>
            </div>
            <div class="funnel-step-item">
                <div class="funnel-step-label">Leads (MQLs)</div>
                <div class="funnel-step-val">${formatNumber(forecast.totalMqls)}</div>
                <div class="funnel-step-rate">${(forecast.mix.visitToMql * 100).toFixed(2)}% of visits</div>
            </div>
            <div class="funnel-step-item">
                <div class="funnel-step-label">Qualified (SQLs)</div>
                <div class="funnel-step-val">${formatNumber(forecast.totalSqls)}</div>
                <div class="funnel-step-rate">${Math.round(forecast.mix.mqlToSql * 100)}% lead-to-SQL</div>
            </div>
            <div class="funnel-step-item">
                <div class="funnel-step-label">New Customers</div>
                <div class="funnel-step-val">${forecast.totalWon}</div>
                <div class="funnel-step-rate">${Math.round(forecast.mix.sqlToWon * 100)}% win rate</div>
            </div>
        </div>
    `;
}
