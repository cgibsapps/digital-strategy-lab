import { INCIDENT_SCENARIOS } from './data/incidents.js';
import { buildVendorTicketText, buildLeadershipUpdateText, copyToClipboard } from './utils/helpers.js';
import { renderEscalationConfig } from './components/escalationConfig.js';
import { renderDualOutputs } from './components/outputPanels.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialId = INCIDENT_SCENARIOS[params.get('incident')] ? params.get('incident') : 'givingFormEmbed';

function createFromIncident(id) {
    const inc = INCIDENT_SCENARIOS[id] || INCIDENT_SCENARIOS.givingFormEmbed;
    return {
        incidentId: inc.id,
        url: inc.url,
        browserEnv: inc.browserEnv,
        symptom: inc.symptom,
        workaround: inc.workaround,
        reproSteps: inc.reproSteps
    };
}

const state = createFromIncident(initialId);

const dom = {
    configRoot: document.getElementById('escConfigRoot'),
    vendorRoot: document.getElementById('vendorTicketRoot'),
    execRoot: document.getElementById('execUpdateRoot')
};

function renderAll() {
    renderEscalationConfig(dom.configRoot, state);
    renderDualOutputs(dom.vendorRoot, dom.execRoot, state);
}

dom.configRoot.addEventListener('click', (e) => {
    const incBtn = e.target.closest('[data-incident]');
    if (incBtn && INCIDENT_SCENARIOS[incBtn.dataset.incident]) {
        Object.assign(state, createFromIncident(incBtn.dataset.incident));
        renderAll();
        return;
    }

    if (e.target.closest('[data-action="reset-inc"]')) {
        Object.assign(state, createFromIncident(state.incidentId));
        renderAll();
    }
});

dom.configRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (!field) return;
    state[field] = e.target.value;
    renderDualOutputs(dom.vendorRoot, dom.execRoot, state);
});

dom.vendorRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyVendorTicketBtn');
    if (!btn) return;
    const inc = INCIDENT_SCENARIOS[state.incidentId] || INCIDENT_SCENARIOS.givingFormEmbed;
    copyToClipboard(buildVendorTicketText(inc, state), btn, 'Copy Vendor Technical Ticket', 'Copied Ticket ✓');
});

dom.execRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('#copyExecUpdateBtn');
    if (!btn) return;
    const inc = INCIDENT_SCENARIOS[state.incidentId] || INCIDENT_SCENARIOS.givingFormEmbed;
    copyToClipboard(buildLeadershipUpdateText(inc, state), btn, 'Copy Leadership Status Update', 'Copied Update ✓');
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
