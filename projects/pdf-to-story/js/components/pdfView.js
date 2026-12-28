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

let activePdfRenderTask = null;

export async function renderUploadedPdfView(container, { pdfDoc, fileName, activePage, totalPages, report, simulatedPages }) {
    if (!container) return;

    // Fallback when user pasted text or uploaded a .txt/.md file (no binary PDF document)
    if (!pdfDoc) {
        const pages = simulatedPages || {};
        const safePage = pages[activePage] ? activePage : 1;
        renderPdfView(container, {
            pages,
            activePage: safePage,
            wardData: []
        });
        const fnEl = container.querySelector('.pdf-filename');
        if (fnEl) fnEl.textContent = fileName || 'Pasted_Report_Draft.txt';
        return;
    }

    const safePage = Math.max(1, Math.min(totalPages, Number(activePage) || 1));
    const fs = report?.filterSummary || {};
    const skippedTotal = (fs.skippedGarbled || 0) + (fs.skippedRegulatory || 0);

    const frictionNote = skippedTotal > 0
        ? `This ${totalPages}-page PDF contains ${skippedTotal} garbled-font or regulatory/Form 10-K boilerplate section(s). The Audience-First Briefing on the right automatically skipped that noise to surface ${report?.chapters?.length || 0} clean chapters.`
        : `Viewing real page ${safePage} of ${totalPages} (${report?.wordCount?.toLocaleString('en-US') || ', '} clean words, est. Grade ${report?.sourceGrade || ', '}). Compare how dense static print pages feel next to the scannable web briefing.`;

    container.innerHTML = `
        <div class="pdf-viewer-frame">
            <div class="pdf-toolbar">
                <span class="pdf-filename">${escapeHtml(fileName || 'Uploaded_Report.pdf')}</span>
                <div class="pdf-nav-controls" role="group" aria-label="PDF page navigation">
                    <button type="button" class="pdf-page-btn" data-pdf-nav="prev" ${safePage <= 1 ? 'disabled' : ''}>&larr; Prev</button>
                    <label for="pdfPageJumpInput" class="sr-only">Jump to page number</label>
                    <input
                        id="pdfPageJumpInput"
                        type="number"
                        min="1"
                        max="${totalPages}"
                        value="${safePage}"
                        class="pdf-page-jump"
                    >
                    <span class="pdf-page-total">/ ${totalPages}</span>
                    <button type="button" class="pdf-page-btn" data-pdf-nav="next" ${safePage >= totalPages ? 'disabled' : ''}>Next &rarr;</button>
                </div>
            </div>

            <div class="pdf-canvas-scroll uploaded-pdf-canvas-wrap">
                <div id="pdfCanvasStatus" class="pdf-canvas-loading">Rendering page ${safePage} of ${totalPages} locally...</div>
                <canvas id="uploadedPdfCanvas" class="uploaded-pdf-canvas" aria-label="Rendered page ${safePage} of ${escapeHtml(fileName || 'uploaded PDF')}"></canvas>
            </div>
        </div>

        <div class="pdf-friction-callout">
            <strong>UX Audit Note:</strong> ${escapeHtml(frictionNote)}
        </div>
    `;

    // Render the real PDF page to canvas cleanly via pdf.js
    const canvas = container.querySelector('#uploadedPdfCanvas');
    const statusEl = container.querySelector('#pdfCanvasStatus');
    if (!canvas) return;

    if (activePdfRenderTask) {
        try { activePdfRenderTask.cancel(); } catch {}
        activePdfRenderTask = null;
    }

    try {
        const page = await pdfDoc.getPage(safePage);
        const scrollWrap = container.querySelector('.pdf-canvas-scroll');
        const availWidth = Math.max(280, (scrollWrap?.clientWidth || 500) - 28);
        const baseViewport = page.getViewport({ scale: 1 });
        const cssScale = Math.min(1.6, availWidth / baseViewport.width);
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const renderViewport = page.getViewport({ scale: cssScale * dpr });

        canvas.width = Math.floor(renderViewport.width);
        canvas.height = Math.floor(renderViewport.height);
        canvas.style.width = `${Math.floor(baseViewport.width * cssScale)}px`;
        canvas.style.height = `${Math.floor(baseViewport.height * cssScale)}px`;

        const ctx = canvas.getContext('2d');
        activePdfRenderTask = page.render({ canvasContext: ctx, viewport: renderViewport });
        await activePdfRenderTask.promise;
        activePdfRenderTask = null;
        if (statusEl) statusEl.remove();
    } catch (err) {
        if (err && err.name === 'RenderingCancelledException') return;
        if (statusEl) {
            statusEl.textContent = `Could not visually render page ${safePage} (try flipping to another page).`;
        }
    }
}
