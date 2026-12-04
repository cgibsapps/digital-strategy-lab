import { escapeHtml } from '../utils/helpers.js';

export function renderWarRoomDashboard(container, { state, metrics, briefText }) {
    const inHouseBarPct = Math.min(100, metrics.inHouseUtilization);
    const freelanceBarPct = state.freelanceHours > 0
        ? Math.min(100, metrics.freelanceUtilization)
        : (metrics.freelanceLoad > 0 ? 100 : 0);

    const freelanceLabel = state.freelanceHours > 0
        ? `${metrics.freelanceLoad}h / ${state.freelanceHours}h (${metrics.freelanceUtilization}%)`
        : `${metrics.freelanceLoad}h / 0h (No Freelance Pool)`;

    container.innerHTML = `
        <div class="status-banner ${escapeHtml(metrics.statusTone)}">
            <span class="status-banner-title">${escapeHtml(metrics.statusTitle)}</span>
            <p class="status-banner-text">${escapeHtml(metrics.statusSummary)}</p>
        </div>

        <div class="meter-stack">
            <div class="meter-box">
                <div class="meter-header">
                    <span>Core Team Utilization &amp; Burnout Pace</span>
                    <strong>${metrics.inHouseLoad}h / ${state.internalHours}h (${metrics.inHouseUtilization}%)</strong>
                </div>
                <div class="meter-track">
                    <div class="meter-fill ${escapeHtml(metrics.inHouseTone)}" style="width: ${inHouseBarPct}%"></div>
                </div>
                <span class="meter-caption">Target sustainable ceiling: 85% (leaves 15% breathing room for breaking updates).</span>
            </div>

            <div class="meter-box">
                <div class="meter-header">
                    <span>Freelance &amp; Vendor Bandwidth</span>
                    <strong>${escapeHtml(freelanceLabel)}</strong>
                </div>
                <div class="meter-track">
                    <div class="meter-fill ${escapeHtml(metrics.freelanceTone)}" style="width: ${freelanceBarPct}%"></div>
                </div>
                <span class="meter-caption">Offloads well-scoped Tier-2/Tier-3 production while core staff owns strategy &amp; QA.</span>
            </div>

            <div class="meter-box">
                <div class="meter-header">
                    <span>Quality, Legal &amp; Deadline Risk Index</span>
                    <strong>${metrics.riskScore} / 100 (${escapeHtml(metrics.riskLabel)})</strong>
                </div>
                <div class="meter-track">
                    <div class="meter-fill ${escapeHtml(metrics.riskTone)}" style="width: ${metrics.riskScore}%"></div>
                </div>
                <span class="meter-caption">Reflects skipped Legal/WCAG buffers, capacity overload, or deferred Tier-1 items.</span>
            </div>
        </div>

        <div class="diagnostics-list">
            ${metrics.diagnostics.map(item => `
                <div class="diag-item ${escapeHtml(item.tone)}">
                    <strong>${escapeHtml(item.title)}</strong>
                    <span>${escapeHtml(item.detail)}</span>
                </div>
            `).join('')}
        </div>

        <div class="brief-preview">
            <h3>Auto-Generated Leadership Prioritization Brief</h3>
            <pre>${escapeHtml(briefText)}</pre>
        </div>
    `;
}