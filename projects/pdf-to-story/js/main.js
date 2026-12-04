import { WARD_DATA, METRICS, STORY_CHAPTERS, PDF_PAGES, CTA_PATHS } from './data/canopyData.js';
import { renderPdfView } from './components/pdfView.js';
import { renderStoryView } from './components/storyView.js';
import { renderCanopyChart, destroyCanopyChart } from './components/chartPanel.js';
import { buildBriefingSummary, copyToClipboard } from './utils/helpers.js';

// Support clean iframe embedding via ?embed=true
const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const state = {
    viewMode: 'split', // 'pdf' | 'split' | 'story'
    pdfPage: 1,
    activeChapter: 'goal',
    activeMetric: 'canopyPct',
    wardFilter: 'all', // 'all' | 'priority' | 'high'
    showDataTable: false,
    ctaAudience: 'resident'
};

let latestSummaryText = '';

const dom = {
    workspace: document.getElementById('briefingWorkspace'),
    modeBtns: document.querySelectorAll('[data-mode]'),
    pdfRoot: document.getElementById('pdfViewerRoot'),
    storyRoot: document.getElementById('storyBriefingRoot'),
    copyBriefingBtn: document.getElementById('copyBriefingBtn')
};

function getFilteredWards() {
    if (state.wardFilter === 'priority') {
        return WARD_DATA.filter(w => w.priority);
    }
    if (state.wardFilter === 'high') {
        return WARD_DATA.filter(w => !w.priority);
    }
    return WARD_DATA;
}

function renderApp() {
    // Update layout mode classes & buttons
    dom.workspace.className = `briefing-workspace mode-${state.viewMode}`;
    dom.modeBtns.forEach(btn => {
        btn.setAttribute('aria-pressed', btn.dataset.mode === state.viewMode ? 'true' : 'false');
    });

    const filteredRows = getFilteredWards();
    const activeChapterObj = STORY_CHAPTERS.find(c => c.id === state.activeChapter) || STORY_CHAPTERS[0];
    const activeCtaObj = CTA_PATHS[state.ctaAudience] || CTA_PATHS.resident;
    const metricMeta = METRICS[state.activeMetric];

    // Render PDF view when visible
    if (state.viewMode !== 'story') {
        renderPdfView(dom.pdfRoot, {
            pages: PDF_PAGES,
            activePage: state.pdfPage,
            wardData: WARD_DATA
        });
    }

    // Render Interactive Briefing & Chart.js visual when visible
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

// View mode toggle events
dom.modeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        state.viewMode = btn.dataset.mode;
        renderApp();
    });
});

// Delegated events inside the PDF viewer
dom.pdfRoot.addEventListener('click', (e) => {
    const pageBtn = e.target.closest('[data-pdf-page]');
    if (!pageBtn) return;
    state.pdfPage = Number(pageBtn.dataset.pdfPage);
    renderApp();
});

// Delegated events inside the Interactive Briefing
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

// Top briefing summary export button
dom.copyBriefingBtn.addEventListener('click', () => {
    copyToClipboard(latestSummaryText, dom.copyBriefingBtn, 'Copy Briefing Summary', 'Copied Summary ✓');
});

// Initial render
renderApp();