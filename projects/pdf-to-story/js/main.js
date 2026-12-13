import { WARD_DATA, METRICS, STORY_CHAPTERS, PDF_PAGES, CTA_PATHS } from './data/canopyData.js';
import { renderPdfView, renderUploadedPdfView } from './components/pdfView.js';
import { renderStoryView, renderCustomStoryView } from './components/storyView.js';
import { renderCanopyChart, renderCustomStatsChart, destroyCanopyChart } from './components/chartPanel.js';
import { buildBriefingSummary, copyToClipboard } from './utils/helpers.js';
import {
    SAMPLE_CUSTOM_REPORT,
    extractPdfFileText,
    analyzeCustomReport,
    buildSimulatedTextPages,
    buildCustomMarkdown,
    buildCustomBriefingHtml,
    triggerFileDownload
} from './utils/customReportParser.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    sourceMode: 'demo', // 'demo' | 'custom'
    viewMode: 'split', // 'pdf' | 'split' | 'story'
    uploaderExpanded: false,
    // Demo state
    pdfPage: 1,
    activeChapter: 'goal',
    activeMetric: 'canopyPct',
    wardFilter: 'all',
    showDataTable: false,
    ctaAudience: 'resident',
    // Custom uploaded PDF / report state
    customFileName: '',
    customPdfDoc: null,
    customTotalPages: 1,
    customActivePage: 1,
    customSimPages: null,
    customReport: null,
    customChapterIdx: 0,
    customChartMetric: ''
};

let latestSummaryText = '';

const dom = {
    sourceDemoBtn: document.getElementById('sourceDemoBtn'),
    sourceCustomBtn: document.getElementById('sourceCustomBtn'),
    byoLoadedStrip: document.getElementById('byoLoadedStrip'),
    byoLoadedText: document.getElementById('byoLoadedText'),
    toggleUploaderBtn: document.getElementById('toggleUploaderBtn'),
    byoUploaderWrap: document.getElementById('byoUploaderWrap'),
    pdfDropZone: document.getElementById('pdfDropZone'),
    pdfFileInput: document.getElementById('pdfFileInput'),
    byoTitleInput: document.getElementById('byoTitleInput'),
    byoTextInput: document.getElementById('byoTextInput'),
    convertReportBtn: document.getElementById('convertReportBtn'),
    loadSamplePasteBtn: document.getElementById('loadSamplePasteBtn'),
    byoStatusMsg: document.getElementById('byoStatusMsg'),
    modeBtnPdf: document.getElementById('modeBtnPdf'),
    compOldText: document.getElementById('compOldText'),
    compNewText: document.getElementById('compNewText'),
    pdfHeading: document.getElementById('pdfHeading'),
    pdfSubtext: document.getElementById('pdfSubtext'),
    pdfFormatBadge: document.getElementById('pdfFormatBadge'),
    storyHeading: document.getElementById('storyHeading'),
    storySubtext: document.getElementById('storySubtext'),
    workspace: document.getElementById('briefingWorkspace'),
    modeBtns: document.querySelectorAll('[data-mode]'),
    pdfRoot: document.getElementById('pdfViewerRoot'),
    storyRoot: document.getElementById('storyBriefingRoot'),
    copyBriefingBtn: document.getElementById('copyBriefingBtn')
};

function getFilteredWards() {
    if (state.wardFilter === 'priority') return WARD_DATA.filter(w => w.priority);
    if (state.wardFilter === 'high') return WARD_DATA.filter(w => !w.priority);
    return WARD_DATA;
}

function updateDynamicChrome() {
    const isCustom = state.sourceMode === 'custom';
    dom.sourceDemoBtn.setAttribute('aria-pressed', isCustom ? 'false' : 'true');
    dom.sourceCustomBtn.setAttribute('aria-pressed', isCustom ? 'true' : 'false');

    const hasCustomLoaded = isCustom && Boolean(state.customReport);
    dom.byoLoadedStrip.hidden = !hasCustomLoaded;
    dom.byoUploaderWrap.hidden = !isCustom || (hasCustomLoaded && !state.uploaderExpanded);

    if (hasCustomLoaded) {
        const pageStr = state.customPdfDoc
            ? `${state.customTotalPages}-page PDF`
            : `${state.customReport.wordCount.toLocaleString('en-US')}-word report`;
        dom.byoLoadedText.textContent = `Loaded: ${state.customFileName || state.customReport.title} (${pageStr} → ${state.customReport.chapters.length} interactive chapters)`;
        dom.toggleUploaderBtn.textContent = state.uploaderExpanded ? 'Hide Upload Box' : 'Change File / Edit Text';
    }

    if (isCustom && state.customReport) {
        const r = state.customReport;
        const pageWord = state.customPdfDoc ? `${state.customTotalPages}-Page` : 'Static';
        dom.modeBtnPdf.textContent = state.customPdfDoc ? `Traditional ${state.customTotalPages}-Page PDF` : 'Traditional Static Report';
        dom.pdfHeading.textContent = state.customPdfDoc
            ? `Traditional ${state.customTotalPages}-Page Research PDF`
            : 'Traditional Static Report Draft';
        dom.pdfSubtext.textContent = state.customPdfDoc
            ? 'Actual uploaded PDF pages rendered locally in your browser via pdf.js'
            : 'Raw pasted report text shown in a cramped print-style layout';
        dom.pdfFormatBadge.textContent = state.customPdfDoc ? 'Uploaded PDF • Static' : 'Raw Text • Static';

        const skipCount = (r.filterSummary?.skippedGarbled || 0) + (r.filterSummary?.skippedRegulatory || 0);
        dom.compOldText.textContent = `Grade ${r.sourceGrade} • ${pageWord} layout${skipCount ? ` • ${skipCount} boilerplate/garbled section(s)` : ''} • Dense blocks`;
        dom.compNewText.textContent = `~${r.readMins} min web read • ${r.chapters.length} clickable chapters • ${r.stats.length} extracted stats • HTML/MD export`;
    } else if (isCustom) {
        dom.modeBtnPdf.textContent = 'Traditional Uploaded PDF';
        dom.pdfHeading.textContent = 'Traditional Uploaded Research PDF';
        dom.pdfSubtext.textContent = 'Drop any .PDF or paste report text above to inspect it here';
        dom.pdfFormatBadge.textContent = 'Ready for Upload';
        dom.compOldText.textContent = 'Static PDF or raw report draft • Hard to scan on mobile';
        dom.compNewText.textContent = 'Auto-filtered plain-language chapters • Extracted charts • WCAG tables';
    } else {
        dom.modeBtnPdf.textContent = 'Traditional 20-Page PDF';
        dom.pdfHeading.textContent = 'Traditional 20-Page Research PDF';
        dom.pdfSubtext.textContent = 'Simulated static white paper layout (common print-first workflow)';
        dom.pdfFormatBadge.textContent = 'Print-First • Static';
        dom.compOldText.textContent = 'Grade 16.4 prose • Fixed 2-column print • Buried Ward tables • No direct CTA';
        dom.compNewText.textContent = 'Grade 8.2 plain language • Mobile-first & WCAG AA • Interactive Chart.js • Role-based CTA';
    }
}

function renderApp() {
    updateDynamicChrome();

    dom.workspace.className = `briefing-workspace mode-${state.viewMode}`;
    dom.modeBtns.forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.mode === state.viewMode ? 'true' : 'false');
    });

    if (state.sourceMode === 'custom') {
        if (!state.customReport) {
            destroyCanopyChart();
            dom.pdfRoot.innerHTML = `
                <div class="empty-custom-prompt">
                    <strong>No PDF Loaded Yet</strong>
                    <span>Drop any <code>.pdf</code> or <code>.txt</code> file in the upload box above (or click <em>Try Sample Policy Text</em>) to preview its original pages here.</span>
                </div>
            `;
            renderCustomStoryView(dom.storyRoot, { report: null });
            latestSummaryText = '';
            return;
        }

        if (state.viewMode !== 'story') {
            renderUploadedPdfView(dom.pdfRoot, {
                pdfDoc: state.customPdfDoc,
                fileName: state.customFileName,
                activePage: state.customActivePage,
                totalPages: state.customTotalPages,
                report: state.customReport,
                simulatedPages: state.customSimPages
            });
        }

        if (state.viewMode !== 'pdf') {
            const metricKeys = Object.keys(state.customReport.chartMetrics || {});
            const activeMetricKey = metricKeys.includes(state.customChartMetric)
                ? state.customChartMetric
                : (metricKeys[0] || '');
            state.customChartMetric = activeMetricKey;

            renderCustomStoryView(dom.storyRoot, {
                report: state.customReport,
                activeChapterIdx: state.customChapterIdx,
                activeChartMetric: activeMetricKey,
                showDataTable: state.showDataTable
            });

            if (activeMetricKey) {
                const canvasEl = document.getElementById('customStatsCanvas');
                renderCustomStatsChart(canvasEl, {
                    metricMeta: state.customReport.chartMetrics[activeMetricKey]
                });
            } else {
                destroyCanopyChart();
            }
        } else {
            destroyCanopyChart();
        }

        latestSummaryText = buildCustomMarkdown(state.customReport);
        return;
    }

    // Built-in DC Canopy Demo
    const filteredRows = getFilteredWards();
    const activeChapterObj = STORY_CHAPTERS.find(c => c.id === state.activeChapter) || STORY_CHAPTERS[0];
    const activeCtaObj = CTA_PATHS[state.ctaAudience] || CTA_PATHS.resident;
    const metricMeta = METRICS[state.activeMetric];

    if (state.viewMode !== 'story') {
        renderPdfView(dom.pdfRoot, {
            pages: PDF_PAGES,
            activePage: state.pdfPage,
            wardData: WARD_DATA
        });
    }

    if (state.viewMode !== 'pdf') {
        renderStoryView(dom.storyRoot, {
            chapters: STORY_CHAPTERS,
            activeChapterObj,
            metrics: METRICS,
            activeMetric: state.activeMetric,
            wardFilter: state.wardFilter,
            filteredRows,
            showDataTable: state.showDataTable,
            ctaPaths: CTA_PATHS,
            activeCtaObj
        });

        const canvasEl = document.getElementById('canopyChartCanvas');
        renderCanopyChart(canvasEl, { rows: filteredRows, metricMeta });
    } else {
        destroyCanopyChart();
    }

    latestSummaryText = buildBriefingSummary({
        activeChapterObj,
        metricMeta,
        rows: filteredRows,
        activeCtaObj
    });
}

async function handleFileUpload(file) {
    if (!file) return;
    dom.byoStatusMsg.textContent = `Reading ${file.name} locally in browser...`;
    try {
        const extracted = await extractPdfFileText(file);
        dom.byoTitleInput.value = extracted.title;
        dom.byoTextInput.value = extracted.text;

        state.customFileName = extracted.fileName || file.name;
        state.customPdfDoc = extracted.pdfDoc || null;
        state.customTotalPages = extracted.pageCount || 1;
        state.customActivePage = 1;
        state.customSimPages = extracted.pdfDoc ? null : buildSimulatedTextPages(extracted.title, extracted.text);
        state.customReport = analyzeCustomReport(extracted.title, extracted.text, extracted.extractionMeta);
        state.customChapterIdx = 0;
        state.customChartMetric = '';
        state.showDataTable = false;
        state.sourceMode = 'custom';
        state.uploaderExpanded = false;

        const m = extracted.extractionMeta || {};
        const skipTxt = (m.skippedGarbled || m.skippedRegulatory)
            ? ` (auto-filtered ${(m.skippedGarbled || 0) + (m.skippedRegulatory || 0)} garbled/regulatory pages)`
            : '';
        dom.byoStatusMsg.textContent = `Scanned ${m.scannedPages || extracted.pageCount} of ${extracted.pageCount} page(s) locally — built ${state.customReport.chapters.length} useful chapters${skipTxt}!`;
        renderApp();
    } catch (err) {
        dom.byoStatusMsg.textContent = err?.message || 'Could not extract PDF text.';
    }
}

dom.sourceDemoBtn.addEventListener('click', () => {
    state.sourceMode = 'demo';
    renderApp();
});

dom.sourceCustomBtn.addEventListener('click', () => {
    state.sourceMode = 'custom';
    if (!state.customReport) state.uploaderExpanded = true;
    renderApp();
});

dom.toggleUploaderBtn.addEventListener('click', () => {
    state.uploaderExpanded = !state.uploaderExpanded;
    updateDynamicChrome();
});

dom.pdfFileInput.addEventListener('change', (e) => {
    handleFileUpload(e.target.files?.[0]);
});

dom.pdfDropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dom.pdfDropZone.classList.add('is-dragover');
});

dom.pdfDropZone.addEventListener('dragleave', () => {
    dom.pdfDropZone.classList.remove('is-dragover');
});

dom.pdfDropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dom.pdfDropZone.classList.remove('is-dragover');
    handleFileUpload(e.dataTransfer?.files?.[0]);
});

dom.loadSamplePasteBtn.addEventListener('click', () => {
    dom.byoTitleInput.value = SAMPLE_CUSTOM_REPORT.title;
    dom.byoTextInput.value = SAMPLE_CUSTOM_REPORT.text;
    state.customFileName = 'MidAtlantic_Transit_2026.txt';
    state.customPdfDoc = null;
    state.customSimPages = buildSimulatedTextPages(SAMPLE_CUSTOM_REPORT.title, SAMPLE_CUSTOM_REPORT.text);
    state.customTotalPages = Object.keys(state.customSimPages).length;
    state.customActivePage = 1;
    state.customReport = analyzeCustomReport(SAMPLE_CUSTOM_REPORT.title, SAMPLE_CUSTOM_REPORT.text);
    state.customChapterIdx = 0;
    state.customChartMetric = '';
    state.sourceMode = 'custom';
    state.uploaderExpanded = false;
    dom.byoStatusMsg.textContent = 'Loaded sample policy text into side-by-side briefing!';
    renderApp();
});

dom.convertReportBtn.addEventListener('click', () => {
    const text = dom.byoTextInput.value.trim();
    if (!text) {
        dom.byoStatusMsg.textContent = 'Drop a .PDF/.TXT file or paste report text first.';
        return;
    }
    const title = dom.byoTitleInput.value.trim() || 'Custom Report Briefing';
    // Keep uploaded binary PDF if user edited extracted text after uploading a PDF; otherwise build simulated print pages
    if (!state.customPdfDoc) {
        state.customFileName = `${title.replace(/[^a-z0-9]+/gi, '_')}.txt`;
        state.customSimPages = buildSimulatedTextPages(title, text);
        state.customTotalPages = Object.keys(state.customSimPages).length;
        state.customActivePage = 1;
    }
    state.customReport = analyzeCustomReport(title, text);
    state.customChapterIdx = 0;
    state.customChartMetric = '';
    state.sourceMode = 'custom';
    state.uploaderExpanded = false;
    dom.byoStatusMsg.textContent = 'Converted report into side-by-side interactive briefing!';
    renderApp();
});

dom.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        state.viewMode = btn.dataset.mode;
        renderApp();
    });
});

// Delegated events inside Left PDF Viewer (supports BOTH Demo & Real Uploaded PDFs)
dom.pdfRoot.addEventListener('click', (e) => {
    const pageBtn = e.target.closest('[data-pdf-page]');
    if (pageBtn) {
        const num = Number(pageBtn.dataset.pdfPage);
        if (state.sourceMode === 'custom') {
            state.customActivePage = num;
        } else {
            state.pdfPage = num;
        }
        renderApp();
        return;
    }

    const navBtn = e.target.closest('[data-pdf-nav]');
    if (navBtn && state.sourceMode === 'custom') {
        const delta = navBtn.dataset.pdfNav === 'next' ? 1 : -1;
        state.customActivePage = Math.max(1, Math.min(state.customTotalPages, state.customActivePage + delta));
        renderUploadedPdfView(dom.pdfRoot, {
            pdfDoc: state.customPdfDoc,
            fileName: state.customFileName,
            activePage: state.customActivePage,
            totalPages: state.customTotalPages,
            report: state.customReport,
            simulatedPages: state.customSimPages
        });
    }
});

dom.pdfRoot.addEventListener('change', (e) => {
    if (e.target.id === 'pdfPageJumpInput' && state.sourceMode === 'custom') {
        const target = Math.max(1, Math.min(state.customTotalPages, Number(e.target.value) || 1));
        state.customActivePage = target;
        renderUploadedPdfView(dom.pdfRoot, {
            pdfDoc: state.customPdfDoc,
            fileName: state.customFileName,
            activePage: state.customActivePage,
            totalPages: state.customTotalPages,
            report: state.customReport,
            simulatedPages: state.customSimPages
        });
    }
});

// Delegated events inside Right Interactive Briefing (supports BOTH Demo & Custom)
dom.storyRoot.addEventListener('click', (e) => {
    // Custom mode chapter switcher
    const customChapBtn = e.target.closest('[data-custom-chapter]');
    if (customChapBtn && state.sourceMode === 'custom') {
        state.customChapterIdx = Number(customChapBtn.dataset.customChapter) || 0;
        renderApp();
        return;
    }

    // Custom mode chart metric switcher
    const customMetBtn = e.target.closest('[data-custom-metric]');
    if (customMetBtn && state.sourceMode === 'custom') {
        state.customChartMetric = customMetBtn.dataset.customMetric;
        renderApp();
        return;
    }

    // Custom mode exports
    if (state.sourceMode === 'custom' && state.customReport) {
        const slug = state.customReport.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'web-briefing';
        if (e.target.closest('[data-action="dl-html"]')) {
            triggerFileDownload(buildCustomBriefingHtml(state.customReport), `${slug}.html`, 'text/html;charset=utf-8');
            return;
        }
        if (e.target.closest('[data-action="dl-md"]')) {
            triggerFileDownload(buildCustomMarkdown(state.customReport), `${slug}.md`, 'text/markdown;charset=utf-8');
            return;
        }
        const copyCustomBtn = e.target.closest('[data-action="copy-custom-md"]');
        if (copyCustomBtn) {
            copyToClipboard(buildCustomMarkdown(state.customReport), copyCustomBtn, 'Copy Briefing Summary', 'Copied Summary ✓');
            return;
        }
    }

    // Shared WCAG table toggle
    const tableBtn = e.target.closest('[data-action="toggle-table"]');
    if (tableBtn) {
        state.showDataTable = !state.showDataTable;
        renderApp();
        return;
    }

    // Demo mode controls
    const chapterBtn = e.target.closest('[data-chapter]');
    if (chapterBtn) {
        const chapter = STORY_CHAPTERS.find(c => c.id === chapterBtn.dataset.chapter);
        if (chapter) {
            state.activeChapter = chapter.id;
            state.activeMetric = chapter.metric;
            state.wardFilter = chapter.filter;
            renderApp();
        }
        return;
    }

    const metricBtn = e.target.closest('[data-metric]');
    if (metricBtn && METRICS[metricBtn.dataset.metric]) {
        state.activeMetric = metricBtn.dataset.metric;
        renderApp();
        return;
    }

    const filterBtn = e.target.closest('[data-filter]');
    if (filterBtn) {
        state.wardFilter = filterBtn.dataset.filter;
        renderApp();
        return;
    }

    const ctaBtn = e.target.closest('[data-cta]');
    if (ctaBtn && CTA_PATHS[ctaBtn.dataset.cta]) {
        state.ctaAudience = ctaBtn.dataset.cta;
        renderApp();
        return;
    }

    const copyCtaBtn = e.target.closest('[data-action="copy-cta"]');
    if (copyCtaBtn) {
        const activeCtaObj = CTA_PATHS[state.ctaAudience];
        copyToClipboard(activeCtaObj.exportText, copyCtaBtn, activeCtaObj.buttonLabel, 'Copied Action Kit ✓');
    }
});

dom.copyBriefingBtn.addEventListener('click', () => {
    if (!latestSummaryText) return;
    copyToClipboard(latestSummaryText, dom.copyBriefingBtn, 'Copy Briefing Summary', 'Copied Summary ✓');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderApp, { once: true });
} else {
    renderApp();
}
