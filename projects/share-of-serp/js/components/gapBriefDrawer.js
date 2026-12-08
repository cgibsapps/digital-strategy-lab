import { SURFACES } from '../data/datasets.js';
import { escapeHtml, formatNumber } from '../utils/helpers.js';

export function renderGapBriefWorkspace(container, { dataset, scoredRows, selectedRowId }) {
    if (!container) return;

    if (!scoredRows.length) {
        container.innerHTML = `
            <div class="panel" style="grid-column: 1 / -1;">
                <p>No queries match the active funnel filter. Select <strong>All Funnel Stages</strong> to view all opportunities.</p>
            </div>
        `;
        return;
    }

    const activeRow = scoredRows.find(r => r.id === selectedRowId) || scoredRows[0];

    const gapListHtml = scoredRows.map(row => {
        const pills = SURFACES.map(s => {
            const owned = row.surfaces[s.id] === 'brand';
            return `<span class="mini-pill ${owned ? 'owned' : 'missed'}">${owned ? '✓' : '✕'} ${escapeHtml(s.shortLabel)}</span>`;
        }).join('');

        return `
            <button
                type="button"
                class="gap-item-btn"
                data-row-id="${escapeHtml(row.id)}"
                aria-pressed="${row.id === activeRow.id ? 'true' : 'false'}"
            >
                <div class="gap-top-row">
                    <span class="gap-keyword">${escapeHtml(row.keyword)}</span>
                    <span class="badge ${row.urgencyClass}">${escapeHtml(row.urgency)}</span>
                </div>
                <div class="gap-meta">
                    <span><strong>${escapeHtml(row.funnel)}</strong></span>
                    <span>&bull; ${formatNumber(row.monthlyVolume)}/mo searches</span>
                    <span>&bull; ${row.brandSharePct}% owned</span>
                    <span>&bull; Leader: ${escapeHtml(row.dominantCompetitor)}</span>
                </div>
                <div class="surface-pills">${pills}</div>
            </button>
        `;
    }).join('');

    const outlineHtml = (activeRow.h2Outline || []).map(h => `<li>${escapeHtml(h)}</li>`).join('');

    container.innerHTML = `
        <section class="panel" aria-labelledby="gapsHeading">
            <div class="panel-title-row">
                <h2 id="gapsHeading" class="panel-title">3. Priority Visibility Gaps</h2>
                <span class="badge badge-slate">Ranked by Revenue Impact</span>
            </div>
            <div class="gap-list">
                ${gapListHtml}
            </div>
        </section>

        <section class="panel" aria-labelledby="briefHeading" aria-live="polite">
            <div class="panel-title-row">
                <h2 id="briefHeading" class="panel-title">4. Auto-Generated Creative Brief</h2>
                <button type="button" class="btn-primary" id="copyBriefBtn">Copy Creative Brief</button>
            </div>

            <div class="brief-meta-grid">
                <div>
                    <strong>Target Query</strong>
                    ${escapeHtml(activeRow.keyword)}
                </div>
                <div>
                    <strong>Funnel &amp; Search Intent</strong>
                    ${escapeHtml(activeRow.funnel)} &bull; ${escapeHtml(activeRow.intent)}
                </div>
                <div>
                    <strong>Target ICP</strong>
                    ${escapeHtml(dataset.icp)}
                </div>
                <div>
                    <strong>Primary Competitor Gap</strong>
                    Displace ${escapeHtml(activeRow.dominantCompetitor)}
                </div>
            </div>

            <div class="brief-section">
                <div class="brief-label">Why We Are Losing This SERP</div>
                <p class="brief-text">${escapeHtml(activeRow.competitorGap)}</p>
            </div>

            <div class="brief-section">
                <div class="brief-label">Recommended Asset &amp; Winning Angle</div>
                <p class="brief-text"><strong>Format:</strong> ${escapeHtml(activeRow.recommendedFormat)}</p>
                <p class="brief-text" style="margin-top:0.35rem;">${escapeHtml(activeRow.recommendedAngle)}</p>
            </div>

            <div class="brief-section">
                <div class="brief-label">Suggested H2 Outline (AEO / GEO Ready)</div>
                <ol class="brief-outline">${outlineHtml}</ol>
            </div>

            <div class="brief-section">
                <div class="brief-label">Conversion CTA &amp; Surface Capture Target</div>
                <p class="brief-text"><strong>Primary CTA:</strong> ${escapeHtml(activeRow.cta)}</p>
                <p class="brief-text" style="margin-top:0.3rem;"><strong>Surfaces to Win:</strong> ${escapeHtml(activeRow.missedSurfaces.join(', ') || 'Defend existing slots')}</p>
            </div>
        </section>
    `;
}
