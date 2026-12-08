import { escapeHtml } from '../utils/helpers.js';

export function renderSerpBreakdown(container, { dataset, analysis, funnelFilter }) {
    if (!container || !analysis) return;

    const surfaceCards = analysis.surfaceBreakdown.map(s => `
        <div class="surface-card">
            <div class="surface-name">${escapeHtml(s.label)}</div>
            <div class="surface-pct">${s.brandPct}%</div>
            <div class="surface-meter" aria-hidden="true">
                <div class="surface-fill ${s.level}" style="width: ${s.brandPct}%;"></div>
            </div>
            <div class="surface-detail">${s.brandCount}/${s.total} owned &bull; ${s.compCount} comp</div>
        </div>
    `).join('');

    const shareBadge = analysis.brandSharePct >= 45
        ? 'badge-green'
        : analysis.brandSharePct >= 25
            ? 'badge-amber'
            : 'badge-red';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="breakdownHeading" class="panel-title">
                2. Share of SERP Ownership &mdash; ${escapeHtml(dataset.brand)} (${escapeHtml(funnelFilter === 'ALL' ? 'Full Funnel' : funnelFilter)})
            </h2>
            <span class="badge ${shareBadge}">${analysis.brandSharePct}% Brand Share</span>
        </div>

        <div class="serp-header-stats">
            <div class="stat-box">
                <div class="stat-box-label">${escapeHtml(dataset.brand)} Share of SERP</div>
                <div class="stat-box-val">${analysis.brandSharePct}%</div>
                <div class="stat-box-sub">${analysis.brandSlots} of ${analysis.totalSlots} active Page 1 surfaces</div>
            </div>
            <div class="stat-box">
                <div class="stat-box-label">Direct Competitor Share</div>
                <div class="stat-box-val">${analysis.competitorSharePct}%</div>
                <div class="stat-box-sub">Owned by ${escapeHtml(dataset.competitors.join(', '))}</div>
            </div>
            <div class="stat-box">
                <div class="stat-box-label">Priority Gaps to Capture</div>
                <div class="stat-box-val">${analysis.criticalCount}</div>
                <div class="stat-box-sub">Click any query below to auto-build a brief</div>
            </div>
        </div>

        <div class="stacked-bar-wrap">
            <div class="stacked-bar" role="img" aria-label="Share of SERP split: ${analysis.brandSharePct}% brand, ${analysis.competitorSharePct}% competitors, ${analysis.thirdPartySharePct}% third-party media">
                <div class="seg-brand" style="width:${analysis.brandSharePct}%"></div>
                <div class="seg-comp" style="width:${analysis.competitorSharePct}%"></div>
                <div class="seg-third" style="width:${analysis.thirdPartySharePct}%"></div>
            </div>
            <div class="stacked-legend">
                <span><span class="legend-dot seg-brand"></span><strong>${escapeHtml(dataset.brand)}:</strong> ${analysis.brandSharePct}%</span>
                <span><span class="legend-dot seg-comp"></span><strong>Competitors:</strong> ${analysis.competitorSharePct}%</span>
                <span><span class="legend-dot seg-third"></span><strong>Neutral / 3rd-Party:</strong> ${analysis.thirdPartySharePct}%</span>
            </div>
        </div>

        <div class="surface-grid">
            ${surfaceCards}
        </div>
    `;
}
