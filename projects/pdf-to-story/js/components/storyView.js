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

export function renderCustomStoryView(container, { report, activeChapterIdx = 0, activeChartMetric = '', showDataTable = false }) {
    if (!container) return;

    if (!report) {
        container.innerHTML = `
            <div class="empty-custom-prompt">
                <strong>Drop a .PDF or Paste a Report Above to Transform It Side-by-Side</strong>
                <span>Once loaded, the real PDF pages appear on the left and your distilled interactive chapter cards, extracted charts, and HTML/Markdown exports appear right here.</span>
            </div>
        `;
        return;
    }

    const chapters = report.chapters || [];
    const safeIdx = Math.max(0, Math.min(chapters.length - 1, activeChapterIdx));
    const activeChap = chapters[safeIdx] || { heading: 'Summary', badge: 'Overview', summary: report.leadSummary, fullExcerpt: report.leadSummary, keyStat: '' };

    const fs = report.filterSummary || {};
    const filteredParts = [];
    if (fs.skippedRegulatory > 0) filteredParts.push(`${fs.skippedRegulatory} regulatory / Form 10-K boilerplate section(s)`);
    if (fs.skippedGarbled > 0) filteredParts.push(`${fs.skippedGarbled} garbled / broken-font section(s)`);

    const filterBannerHtml = filteredParts.length ? `
        <div class="smart-filter-banner" role="status">
            <strong>Smart Content Filter Active:</strong> Automatically skipped <strong>${escapeHtml(filteredParts.join(' and '))}</strong> so this briefing focuses strictly on clean, useful narrative highlights.
        </div>
    ` : '';

    const metricKeys = Object.keys(report.chartMetrics || {});
    const metricMeta = metricKeys.length
        ? (report.chartMetrics[activeChartMetric] || report.chartMetrics[metricKeys[0]])
        : null;

    const chartSectionHtml = metricMeta ? `
        <div class="chart-card">
            <div class="chart-controls">
                <div class="chip-group" role="group" aria-label="Select extracted data chart">
                    ${metricKeys.map(k => {
                        const m = report.chartMetrics[k];
                        return `<button type="button" class="chip-btn" data-custom-metric="${escapeHtml(m.id)}" aria-pressed="${m.id === metricMeta.id ? 'true' : 'false'}">${escapeHtml(m.label)}</button>`;
                    }).join('')}
                </div>
            </div>

            <div class="chart-canvas-wrap">
                <canvas id="customStatsCanvas" role="img" aria-label="Horizontal bar chart displaying ${escapeHtml(metricMeta.axisTitle)}"></canvas>
            </div>

            <div class="chart-footer-bar">
                <span>${escapeHtml(metricMeta.subtitle)}</span>
                <button type="button" class="chip-btn" data-action="toggle-table" aria-expanded="${showDataTable ? 'true' : 'false'}">
                    ${showDataTable ? 'Hide Accessible Data Table' : 'Show Accessible Data Table (WCAG)'}
                </button>
            </div>

            ${showDataTable ? `
                <div class="wcag-table-wrap">
                    <table class="wcag-table">
                        <caption>Auto-Extracted Figures From ${escapeHtml(report.title)}</caption>
                        <thead>
                            <tr>
                                <th scope="col">Figure</th>
                                <th scope="col">Source Context</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${(report.stats || []).map(s => `
                                <tr>
                                    <td><strong>${escapeHtml(s.value)}</strong></td>
                                    <td>${escapeHtml(s.context)}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            ` : ''}
        </div>
    ` : (report.stats?.length ? `
        <div class="custom-stats-grid">
            ${report.stats.map(s => `
                <article class="custom-stat-card">
                    <div class="custom-stat-val">${escapeHtml(s.value)}</div>
                    <div class="custom-stat-ctx">${escapeHtml(s.context)}</div>
                </article>
            `).join('')}
        </div>
    ` : '');

    container.innerHTML = `
        ${filterBannerHtml}

        <header class="story-hero">
            <span class="story-kicker">Audience-First Web Briefing &bull; Distilled Locally</span>
            <h3>${escapeHtml(report.title)}</h3>
            <p>${escapeHtml(report.leadSummary)}</p>
            <div class="kpi-row">
                <div class="kpi-tile">
                    <span class="kpi-num">~${report.readMins} min read</span>
                    <span class="kpi-label">${report.wordCount.toLocaleString('en-US')} clean narrative words</span>
                </div>
                <div class="kpi-tile">
                    <span class="kpi-num">${chapters.length} Chapters</span>
                    <span class="kpi-label">Content-aware topic cards</span>
                </div>
                <div class="kpi-tile">
                    <span class="kpi-num">${(report.stats || []).length} Key Stats</span>
                    <span class="kpi-label">${report.years?.length ? `Years: ${escapeHtml(report.years.slice(-3).join(', '))}` : 'Auto-extracted highlights'}</span>
                </div>
            </div>
        </header>

        <h4 class="section-subhead">1. Interactive Story Chapters (Click Any Chapter)</h4>
        <div class="chapter-grid" role="group" aria-label="Interactive briefing chapters">
            ${chapters.map((ch, idx) => `
                <button
                    type="button"
                    class="chapter-card"
                    data-custom-chapter="${idx}"
                    aria-pressed="${idx === safeIdx ? 'true' : 'false'}"
                >
                    <span class="chapter-step">Chapter ${idx + 1} &bull; ${escapeHtml(ch.badge)}</span>
                    <span class="chapter-title">${escapeHtml(ch.heading)}</span>
                </button>
            `).join('')}
        </div>

        <div class="chapter-spotlight" aria-live="polite">
            <div class="chap-meta-row">
                <span class="chap-topic-badge">${escapeHtml(activeChap.badge)}</span>
                ${activeChap.keyStat ? `<span class="chap-stat-pill">Key Figure: ${escapeHtml(activeChap.keyStat)}</span>` : ''}
            </div>
            <h4>${safeIdx + 1}. ${escapeHtml(activeChap.heading)}</h4>
            <p>${escapeHtml(activeChap.summary)}</p>
            <details class="chap-source-details">
                <summary>Read cleaned source excerpt</summary>
                <p>${escapeHtml(activeChap.fullExcerpt)}</p>
            </details>
        </div>

        ${chartSectionHtml}

        ${report.takeaways?.length ? `
            <h4 class="section-subhead">2. Plain-Language Takeaways</h4>
            <ul class="takeaway-list">
                ${report.takeaways.map(tk => `
                    <li class="takeaway-item">
                        <strong>${escapeHtml(tk.title)}</strong>
                        <span>${escapeHtml(tk.detail)}</span>
                    </li>
                `).join('')}
            </ul>
        ` : ''}

        <section class="cta-box" aria-label="Export web briefing">
            <div class="cta-header">
                <h4>3. Publish &amp; Share Your Web Briefing</h4>
            </div>
            <div class="cta-body">
                <p>Export this distilled briefing as a standalone, mobile-friendly HTML page or clean Markdown file for your CMS, newsletter, or stakeholder deck.</p>
                <div class="custom-export-bar">
                    <button type="button" class="btn-primary" data-action="dl-html">Download Briefing HTML</button>
                    <button type="button" class="btn-secondary" data-action="dl-md">Download Markdown (.md)</button>
                    <button type="button" class="btn-secondary" data-action="copy-custom-md">Copy Briefing Summary</button>
                </div>
            </div>
        </section>
    `;
}
