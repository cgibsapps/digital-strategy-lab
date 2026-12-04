import { escapeHtml } from '../utils/helpers.js';

export function renderPdfView(container, { pages, activePage, wardData }) {
    const page = pages[activePage] || pages[1];

    const tableHtml = page.includeTable ? `
        <table class="pdf-cramped-table">
            <thead>
                <tr>
                    <th>Ward</th>
                    <th>Canopy (%)</th>
                    <th>Gap vs 40%</th>
                    <th>Heat (+°F)</th>
                    <th>Impervious (%)</th>
                </tr>
            </thead>
            <tbody>
                ${wardData.map(w => `
                    <tr>
                        <td>${escapeHtml(w.ward)}</td>
                        <td>${w.canopyPct}.0%</td>
                        <td>${w.canopyPct - 40 >= 0 ? '+' : ''}${w.canopyPct - 40}.0</td>
                        <td>+${w.heatDiffF.toFixed(1)}</td>
                        <td>${w.imperviousPct}.0%</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    ` : '';

    container.innerHTML = `
        <div class="pdf-viewer-frame">
            <div class="pdf-toolbar">
                <span class="pdf-filename">DC_Canopy_Monograph_FY26_FINAL_v4.pdf</span>
                <div class="pdf-page-controls" role="group" aria-label="Jump to simulated PDF page">
                    ${Object.keys(pages).map(num => `
                        <button
                            type="button"
                            class="pdf-page-btn"
                            data-pdf-page="${num}"
                            aria-pressed="${String(activePage) === String(num) ? 'true' : 'false'}"
                        >p. ${num}</button>
                    `).join('')}
                </div>
            </div>

            <div class="pdf-canvas-scroll">
                <article class="pdf-sheet" aria-label="Simulated static PDF page ${activePage}">
                    <div class="pdf-running-head">
                        <span>${escapeHtml(page.runningHead)}</span>
                        <span>${escapeHtml(page.pageNum)}</span>
                    </div>

                    <h3 class="pdf-doc-title">${escapeHtml(page.title)}</h3>
                    <p class="pdf-doc-meta">${escapeHtml(page.meta)}</p>

                    <div class="pdf-section-label">${escapeHtml(page.sectionLabel)}</div>

                    ${tableHtml}

                    <div class="pdf-columns">
                        ${page.paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('')}
                    </div>

                    <div class="pdf-footnote">${escapeHtml(page.footnote)}</div>
                </article>
            </div>
        </div>

        <div class="pdf-friction-callout">
            <strong>UX Audit Note:</strong> ${escapeHtml(page.frictionNote)}
        </div>
    `;
}