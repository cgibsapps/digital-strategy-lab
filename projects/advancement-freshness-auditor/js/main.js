import { AUDIT_PAGES } from './data/freshnessData.js';
import { buildOwnerCheckInEmail, buildAuditExport, copyToClipboard } from './utils/helpers.js';
import { renderFreshSummary } from './components/freshSummary.js';
import { renderPageQueue } from './components/pageQueue.js';
import { renderOwnerEmail } from './components/ownerEmail.js';
import { renderMaintenanceCalendar } from './components/maintenanceCalendar.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const validFilters = new Set(['all', 'giving', 'alumni', 'events', 'red']);
const state = {
    filter: validFilters.has(params.get('filter')) ? params.get('filter') : 'all',
    selectedId: AUDIT_PAGES[0].id
};

const dom = {
    summaryRoot: document.getElementById('freshSummaryRoot'),
    queueRoot: document.getElementById('pageQueueRoot'),
    emailRoot: document.getElementById('ownerEmailRoot'),
    calRoot: document.getElementById('calendarRoot')
};

function getVisiblePages() {
    if (state.filter === 'all') return AUDIT_PAGES;
    if (state.filter === 'red') return AUDIT_PAGES.filter(p => p.risk === 'red');
    return AUDIT_PAGES.filter(p => p.subdomain === state.filter);
}

function renderAll() {
    const visible = getVisiblePages();
    if (!visible.some(p => p.id === state.selectedId)) {
        state.selectedId = visible[0]?.id || AUDIT_PAGES[0].id;
    }
    const activePage = visible.find(p => p.id === state.selectedId) || AUDIT_PAGES[0];

    renderFreshSummary(dom.summaryRoot, state);
    renderPageQueue(dom.queueRoot, { visiblePages: visible, selectedId: state.selectedId });
    renderOwnerEmail(dom.emailRoot, activePage);
    renderMaintenanceCalendar(dom.calRoot);
}

dom.summaryRoot.addEventListener('click', (e) => {
    const fBtn = e.target.closest('[data-filter]');
    if (fBtn && validFilters.has(fBtn.dataset.filter)) {
        state.filter = fBtn.dataset.filter;
        renderAll();
        return;
    }

    const copyBtn = e.target.closest('#copyFullAuditBtn');
    if (copyBtn) {
        copyToClipboard(buildAuditExport(AUDIT_PAGES), copyBtn, 'Copy Quarterly Freshness Audit', 'Copied Audit ✓');
    }
});

dom.queueRoot.addEventListener('click', (e) => {
    const rowBtn = e.target.closest('[data-page-id]');
    if (!rowBtn) return;
    state.selectedId = rowBtn.dataset.pageId;
    renderAll();
});

dom.emailRoot.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('#copyOwnerEmailBtn');
    if (!copyBtn) return;
    const activePage = AUDIT_PAGES.find(p => p.id === state.selectedId) || AUDIT_PAGES[0];
    copyToClipboard(buildOwnerCheckInEmail(activePage), copyBtn, 'Copy Owner Check-In Email', 'Copied Email ✓');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
