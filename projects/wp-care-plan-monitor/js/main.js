import { INITIAL_FLEET } from './data/fleetData.js';
import { buildMonthlyCareReport, copyToClipboard } from './utils/helpers.js';
import { renderFleetSummary } from './components/fleetSummary.js';
import { renderFleetRoster } from './components/fleetRoster.js';
import { renderSiteInspector } from './components/siteInspector.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function cloneFleet() {
    return INITIAL_FLEET.map(s => ({ ...s, steps: { ...s.steps } }));
}

const state = {
    sites: cloneFleet(),
    filter: 'all',
    selectedId: INITIAL_FLEET[0].id
};

const dom = {
    summaryRoot: document.getElementById('fleetSummaryRoot'),
    rosterRoot: document.getElementById('fleetRosterRoot'),
    inspectorRoot: document.getElementById('siteInspectorRoot')
};

function getVisibleSites() {
    if (state.filter === 'all') return state.sites;
    if (state.filter === 'Flywheel' || state.filter === 'DigitalOcean') {
        return state.sites.filter(s => s.host === state.filter);
    }
    return state.sites.filter(s => s.status === state.filter);
}

function renderAll() {
    const visible = getVisibleSites();
    if (!visible.some(s => s.id === state.selectedId)) {
        state.selectedId = visible[0]?.id || state.sites[0].id;
    }
    const activeSite = state.sites.find(s => s.id === state.selectedId) || state.sites[0];

    renderFleetSummary(dom.summaryRoot, state);
    renderFleetRoster(dom.rosterRoot, { visibleSites: visible, selectedId: state.selectedId });
    renderSiteInspector(dom.inspectorRoot, activeSite);
}

dom.summaryRoot.addEventListener('click', (e) => {
    const fBtn = e.target.closest('[data-filter]');
    if (fBtn) {
        state.filter = fBtn.dataset.filter;
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-fleet"]')) {
        state.sites = cloneFleet();
        state.filter = 'all';
        state.selectedId = INITIAL_FLEET[0].id;
        renderAll();
    }
});

dom.rosterRoot.addEventListener('click', (e) => {
    const sBtn = e.target.closest('[data-site-id]');
    if (!sBtn) return;
    state.selectedId = sBtn.dataset.siteId;
    renderAll();
});

dom.inspectorRoot.addEventListener('click', (e) => {
    const pipeBtn = e.target.closest('[data-pipe]');
    if (pipeBtn) {
        const site = state.sites.find(s => s.id === state.selectedId);
        if (!site) return;
        const step = pipeBtn.dataset.pipe;
        if (step === 'backup') {
            site.steps.backup = true;
        } else if (step === 'staging' && site.steps.backup) {
            site.steps.staging = true;
        } else if (step === 'production' && site.steps.staging) {
            site.steps.production = true;
            site.status = 'green';
            site.issueBadge = 'Healthy & Protected';
            site.phpVersion = site.phpVersion.includes('8.0') ? '8.2' : site.phpVersion;
            site.pluginsUpdated += 1;
            site.issueDetail = 'Verified on staging and pushed cleanly to live production — backup snapshot archived and contact/donation forms confirmed working.';
        }
        renderAll();
        return;
    }

    const copyBtn = e.target.closest('#copyCareReportBtn');
    if (copyBtn) {
        const site = state.sites.find(s => s.id === state.selectedId);
        if (site) {
            copyToClipboard(buildMonthlyCareReport(site), copyBtn, 'Copy Monthly Care Plan Report');
        }
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
