import { CANOPY_TARGET } from '../data/canopyData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderStoryView(container, {
    chapters,
    activeChapterObj,
    metrics,
    activeMetric,
    wardFilter,
    filteredRows,
    showDataTable,
    ctaPaths,
    activeCtaObj
}) {
    const metricMeta = metrics[activeMetric];

    const dataTableHtml = showDataTable ? `
        <div class="wcag-table-wrap">
            <table class="wcag-table">
                <caption>Washington, DC Ward Tree Canopy, Heat Differential, and Paved Surface Data</caption>
                <thead>
                    <tr>
                        <th scope="col">Ward &amp; Sample Neighborhoods</th>
                        <th scope="col">Canopy %</th>
                        <th scope="col">Summer Heat</th>
                        <th scope="col">Paved %</th>
                        <th scope="col">40% Goal Status</th>
                    </tr>
                </thead>
                <tbody>
                    ${filteredRows.map(w => `
                        <tr>
                            <td>
                                <strong>${escapeHtml(w.ward)}</strong><br>
                                <span style="color:#475569;font-size:0.76rem;">${escapeHtml(w.neighborhoods)}</span>
                            </td>
                            <td>${w.canopyPct}%</td>
                            <td>+${w.heatDiffF.toFixed(1)}°F</td>
                            <td>${w.imperviousPct}%</td>
                            <td>
                                <span class="status-pill ${w.canopyPct >= CANOPY_TARGET ? 'status-met' : 'status-gap'}">
                                    ${w.canopyPct >= CANOPY_TARGET ? 'Meets Goal' : `${40 - w.canopyPct}% Below`}
                                </span>
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    ` : '';

    container.innerHTML = `
        <header class="story-hero">
            <span class="story-kicker">Interactive Civic Briefing &bull; Washington, DC</span>
            <h3>Closing DC’s 30-Point Neighborhood Shade Divide</h3>
            <p>Where trees are sparse, summer streets run up to 7°F hotter. Explore how ward-level canopy data guides smarter planting and cooler blocks.</p>
            <div class="kpi-row">
                <div class="kpi-tile">
                    <span class="kpi-num">37% vs. 40%</span>
                    <span class="kpi-label">Citywide average vs. DC goal</span>
                </div>
                <div class="kpi-tile">
                    <span class="kpi-num">5 of 8 Wards</span>
                    <span class="kpi-label">Priority heat &amp; shade deficit</span>
                </div>
                <div class="kpi-tile">
                    <span class="kpi-num">+7.2°F</span>
                    <span class="kpi-label">Peak afternoon heat penalty</span>
                </div>
            </div>
        </header>

        <h4 class="section-subhead">1. Interactive Story Chapters (Click to Sync Chart)</h4>
        <div class="chapter-grid" role="group" aria-label="Interactive story chapters">
            ${chapters.map(ch => `
                <button
                    type="button"
                    class="chapter-card"
                    data-chapter="${escapeHtml(ch.id)}"
                    aria-pressed="${ch.id === activeChapterObj.id ? 'true' : 'false'}"
                >
                    <span class="chapter-step">${escapeHtml(ch.step)}</span>
                    <span class="chapter-title">${escapeHtml(ch.title)}</span>
                </button>
            `).join('')}
        </div>

        <div class="chapter-spotlight" aria-live="polite">
            <h4>${escapeHtml(activeChapterObj.headline)}</h4>
            <p>${escapeHtml(activeChapterObj.body)}</p>
        </div>

        <div class="chart-card">
            <div class="chart-controls">
                <div class="chip-group" role="group" aria-label="Select chart metric">
                    ${Object.values(metrics).map(m => `
                        <button
                            type="button"
                            class="chip-btn"
                            data-metric="${escapeHtml(m.id)}"
                            aria-pressed="${m.id === activeMetric ? 'true' : 'false'}"
                        >${escapeHtml(m.label)}</button>
                    `).join('')}
                </div>

                <div class="chip-group" role="group" aria-label="Filter wards">
                    <button type="button" class="chip-btn" data-filter="all" aria-pressed="${wardFilter === 'all' ? 'true' : 'false'}">All 8 Wards</button>
                    <button type="button" class="chip-btn" data-filter="priority" aria-pressed="${wardFilter === 'priority' ? 'true' : 'false'}">Priority Heat Wards</button>
                    <button type="button" class="chip-btn" data-filter="high" aria-pressed="${wardFilter === 'high' ? 'true' : 'false'}">High-Canopy Wards</button>
                </div>
            </div>

            <div class="chart-canvas-wrap">
                <canvas id="canopyChartCanvas" role="img" aria-label="Bar chart displaying ${escapeHtml(metricMeta.axisTitle)} across selected DC wards"></canvas>
            </div>

            <div class="chart-footer-bar">
                <span>${escapeHtml(metricMeta.subtitle)}</span>
                <button type="button" class="chip-btn" data-action="toggle-table" aria-expanded="${showDataTable ? 'true' : 'false'}">
                    ${showDataTable ? 'Hide Accessible Data Table' : 'Show Accessible Data Table (WCAG)'}
                </button>
            </div>

            ${dataTableHtml}
        </div>

        <h4 class="section-subhead">2. Plain-Language Takeaways</h4>
        <ul class="takeaway-list">
            <li class="takeaway-item">
                <strong>Averages hide local risk</strong>
                <span>Ward 3 sits at 52% canopy while Wards 1, 2, and 6 sit between 22% and 26%—making citywide averages misleading.</span>
            </li>
            <li class="takeaway-item">
                <strong>Trees are health infrastructure</strong>
                <span>Every 10-point drop in canopy tracks closely with higher summer heat exposure and steep utility bills.</span>
            </li>
            <li class="takeaway-item">
                <strong>Targeted maintenance wins</strong>
                <span>Funding 3-year watering and tree-box care in priority wards beats spreading plantings evenly across the map.</span>
            </li>
        </ul>

        <section class="cta-box" aria-label="Audience-specific call to action">
            <div class="cta-header">
                <h4>3. Turn Research Into Action</h4>
                <div class="chip-group" role="group" aria-label="Select reader role">
                    ${Object.values(ctaPaths).map(path => `
                        <button
                            type="button"
                            class="chip-btn"
                            data-cta="${escapeHtml(path.id)}"
                            aria-pressed="${path.id === activeCtaObj.id ? 'true' : 'false'}"
                        >${escapeHtml(path.label)}</button>
                    `).join('')}
                </div>
            </div>

            <div class="cta-body">
                <h5>${escapeHtml(activeCtaObj.headline)}</h5>
                <p>${escapeHtml(activeCtaObj.copy)}</p>
                <div class="cta-action-row">
                    <button type="button" class="cta-primary-btn" data-action="copy-cta">
                        ${escapeHtml(activeCtaObj.buttonLabel)}
                    </button>
                    <span class="cta-meta">${escapeHtml(activeCtaObj.meta)}</span>
                </div>
            </div>
        </section>
    `;
}