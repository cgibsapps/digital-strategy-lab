import { WARD_DATA, METRICS, STORY_CHAPTERS, PDF_PAGES, CTA_PATHS } from './data/canopyData.js';
import { renderPdfView } from './components/pdfView.js';
import { renderStoryView } from './components/storyView.js';
import { renderCanopyChart, destroyCanopyChart } from './components/chartPanel.js';
import { escapeHtml, buildBriefingSummary, copyToClipboard } from './utils/helpers.js';
import {
    SAMPLE_CUSTOM_REPORT,
    extractPdfFileText,
    analyzeCustomReport,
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
    viewMode: 'split',
    pdfPage: 1,
    activeChapter: 'goal',
    activeMetric: 'canopyPct',
    wardFilter: 'all',
    showDataTable: false,
    ctaAudience: 'resident',
    customReport: null
};

let latestSummaryText = '';

const dom = {
    sourceDemoBtn: document.getElementById('sourceDemoBtn'),
    sourceCustomBtn: document.getElementById('sourceCustomBtn'),
    byoUploaderWrap: document.getElementById('byoUploaderWrap'),
    pdfDropZone: document.getElementById('pdfDropZone'),
    pdfFileInput: document.getElementById('pdfFileInput'),
    byoTitleInput: document.getElementById('byoTitleInput'),
    byoTextInput: document.getElementById('byoTextInput'),
    convertReportBtn: document.getElementById('convertReportBtn'),
    loadSamplePasteBtn: document.getElementById('loadSamplePasteBtn'),
    byoStatusMsg: document.getElementById('byoStatusMsg'),
    customBriefingRoot: document.getElementById('customBriefingRoot'),
    demoModeDeck: document.getElementById('demoModeDeck'),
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

function renderCustomBriefing() {
    const r = state.customReport;
    if (!r) {
        dom.customBriefingRoot.hidden = true;
        return;
    }

    const fs = r.filterSummary || {};
    const filteredParts = [];
    if (fs.skippedRegulatory > 0) {
        filteredParts.push(`${fs.skippedRegulatory} regulatory / Form 10-K boilerplate section(s)`);
    }
    if (fs.skippedGarbled > 0) {
        filteredParts.push(`${fs.skippedGarbled} garbled / broken-font section(s)`);
    }

    const filterBannerHtml = filteredParts.length ? `
        <div class="smart-filter-banner" role="status">
            <strong>Smart Content Filter Active:</strong> Automatically skipped <strong>${escapeHtml(filteredParts.join(' and '))}</strong> so your web briefing focuses strictly on clean, reader-friendly highlights.
        </div>
    ` : '';

    dom.customBriefingRoot.hidden = false;
    dom.customBriefingRoot.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 class="panel-title">Generated Web Briefing &mdash; ${escapeHtml(r.title)}</h2>
                <p style="font-size:0.79rem;color:#475569;margin:0.15rem 0 0;">
                    ${r.wordCount.toLocaleString('en-US')} clean narrative words &bull; ~${r.readMins} min web read
                    ${r.years.length ? ` &bull; Years referenced: ${escapeHtml(r.years.join(', '))}` : ''}
                </p>
            </div>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="btn-primary" data-action="dl-html">Download Briefing HTML</button>
                <button type="button" class="btn-secondary" data-action="dl-md">Download Markdown (.md)</button>
                <button type="button" class="btn-ghost" data-action="copy-custom-md">Copy Briefing Summary</button>
            </div>
        </div>

        ${filterBannerHtml}

        <header class="story-hero">
            <span class="story-kicker">Content-Aware Web Briefing &bull; Distilled From Your Report</span>
            <h3>${escapeHtml(r.title)}</h3>
            <p>${escapeHtml(r.leadSummary)}</p>
        </header>

        ${r.stats.length ? `
            <h3 style="font-size:0.9rem;margin:0.85rem 0 0.25rem;color:#0f172a;">Standout Figures &amp; Receipts Extracted</h3>
            <div class="custom-stats-grid">
                ${r.stats.map(s => `
                    <article class="custom-stat-card">
                        <div class="custom-stat-val">${escapeHtml(s.value)}</div>
                        <div class="custom-stat-ctx">${escapeHtml(s.context)}</div>
                    </article>
                `).join('')}
            </div>
        ` : ''}

        <h3 style="font-size:0.9rem;margin:0.85rem 0 0.25rem;color:#0f172a;">Useful Web Briefing Chapters (${r.chapters.length})</h3>
        <div class="custom-chapters-grid">
            ${r.chapters.map((c, idx) => `
                <article class="custom-chap-card">
                    <div class="chap-meta-row">
                        <span class="chap-topic-badge">${escapeHtml(c.badge)}</span>
                        ${c.keyStat ? `<span class="chap-stat-pill">${escapeHtml(c.keyStat)}</span>` : ''}
                    </div>
                    <h4>${idx + 1}. ${escapeHtml(c.heading)}</h4>
                    <p class="chap-summary">${escapeHtml(c.summary)}</p>
                    <details class="chap-source-details">
                        <summary>Read cleaned source excerpt</summary>
                        <p>${escapeHtml(c.fullExcerpt)}</p>
                    </details>
                </article>
            `).join('')}
        </div>
    `;
}

function renderApp() {
    const isCustom = state.sourceMode === 'custom';
    dom.sourceDemoBtn.setAttribute('aria-pressed', isCustom ? 'false' : 'true');
    dom.sourceCustomBtn.setAttribute('aria-pressed', isCustom ? 'true' : 'false');
    dom.byoUploaderWrap.hidden = !isCustom;
    dom.demoModeDeck.hidden = isCustom;
    dom.workspace.hidden = isCustom;

    if (isCustom) {
        destroyCanopyChart();
        renderCustomBriefing();
        return;
    }

    dom.customBriefingRoot.hidden = true;
    dom.workspace.className = `briefing-workspace mode-${state.viewMode}`;
    dom.modeBtns.forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.mode === state.viewMode ? 'true' : 'false');
    });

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
        state.customReport = analyzeCustomReport(extracted.title, extracted.text, extracted.extractionMeta);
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
    renderApp();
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
    state.customReport = analyzeCustomReport(SAMPLE_CUSTOM_REPORT.title, SAMPLE_CUSTOM_REPORT.text);
    dom.byoStatusMsg.textContent = 'Loaded sample report and converted to web briefing.';
    renderApp();
});

dom.convertReportBtn.addEventListener('click', () => {
    const text = dom.byoTextInput.value.trim();
    if (!text) {
        dom.byoStatusMsg.textContent = 'Drop a .PDF/.TXT file or paste report text first.';
        return;
    }
    state.customReport = analyzeCustomReport(dom.byoTitleInput.value || 'Custom Report Briefing', text);
    dom.byoStatusMsg.textContent = 'Converted report to scannable web briefing!';
    renderApp();
});

dom.customBriefingRoot.addEventListener('click', (e) => {
    if (!state.customReport) return;
    const slug = state.customReport.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'web-briefing';
    if (e.target.closest('[data-action="dl-html"]')) {
        triggerFileDownload(buildCustomBriefingHtml(state.customReport), `${slug}.html`, 'text/html;charset=utf-8');
        return;
    }
    if (e.target.closest('[data-action="dl-md"]')) {
        triggerFileDownload(buildCustomMarkdown(state.customReport), `${slug}.md`, 'text/markdown;charset=utf-8');
        return;
    }
    const copyBtn = e.target.closest('[data-action="copy-custom-md"]');
    if (copyBtn) {
        copyToClipboard(buildCustomMarkdown(state.customReport), copyBtn, 'Copy Briefing Summary', 'Copied Summary ✓');
    }
});

dom.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        state.viewMode = btn.dataset.mode;
        renderApp();
    });
});

dom.pdfRoot.addEventListener('click', (e) => {
    const pageBtn = e.target.closest('[data-pdf-page]');
    if (!pageBtn) return;
    state.pdfPage = Number(pageBtn.dataset.pdfPage);
    renderApp();
});

dom.storyRoot.addEventListener('click', (e) => {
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

    const tableBtn = e.target.closest('[data-action="toggle-table"]');
    if (tableBtn) {
        state.showDataTable = !state.showDataTable;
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
    copyToClipboard(latestSummaryText, dom.copyBriefingBtn, 'Copy Briefing Summary', 'Copied Summary ✓');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderApp, { once: true });
} else {
    renderApp();
}
