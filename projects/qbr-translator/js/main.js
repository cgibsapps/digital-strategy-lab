import { QBR_SCENARIOS } from './data/qbrScenarios.js';
import { buildQbrSummaryText, copyToClipboard } from './utils/helpers.js';
import { renderRawExportView } from './components/rawExportView.js';
import { renderExecutiveQbrView, destroyQbrChart } from './components/executiveQbrView.js';
import { renderCommsGenerator } from './components/commsGenerator.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const validModes = new Set(['raw', 'split', 'qbr']);
const state = {
    scenarioId: QBR_SCENARIOS[params.get('scenario')] ? params.get('scenario') : 'pipelineSurge',
    viewMode: validModes.has(params.get('mode')) ? params.get('mode') : 'split',
    showTable: false
};

const dom = {
    controlsRoot: document.getElementById('qbrControlsRoot'),
    workspace: document.getElementById('qbrWorkspace'),
    rawRoot: document.getElementById('rawExportRoot'),
    qbrRoot: document.getElementById('executiveQbrRoot'),
    commsRoot: document.getElementById('commsGeneratorRoot')
};

function renderControls() {
    const scenarioBtns = Object.values(QBR_SCENARIOS).map(sc => `
        <button
            type="button"
            class="chip-btn"
            data-scenario="${sc.id}"
            aria-pressed="${state.scenarioId === sc.id ? 'true' : 'false'}"
        >${sc.label}</button>
    `).join('');

    const modes = [
        { id: 'raw', label: 'Raw Tool Export' },
        { id: 'split', label: 'Side-by-Side Compare' },
        { id: 'qbr', label: 'Executive QBR View' }
    ];

    const modeBtns = modes.map(m => `
        <button
            type="button"
            class="chip-btn"
            data-mode="${m.id}"
            aria-pressed="${state.viewMode === m.id ? 'true' : 'false'}"
        >${m.label}</button>
    `).join('');

    dom.controlsRoot.innerHTML = `
        <h2 id="qbrControlsHeading" class="sr-only">Choose scenario and reporting view</h2>
        <div class="controls-flex">
            <div class="control-row" role="group" aria-label="Quarterly business scenarios">
                <span class="control-row-label">Client Quarter</span>
                ${scenarioBtns}
            </div>
            <div class="control-row" role="group" aria-label="Reporting display mode">
                <span class="control-row-label">Display Mode</span>
                ${modeBtns}
            </div>
        </div>
    `;
}

function renderApp() {
    const scenario = QBR_SCENARIOS[state.scenarioId] || QBR_SCENARIOS.pipelineSurge;
    renderControls();

    dom.workspace.className = `qbr-workspace mode-${state.viewMode}`;

    if (state.viewMode !== 'qbr') {
        renderRawExportView(dom.rawRoot, scenario);
    }

    if (state.viewMode !== 'raw') {
        renderExecutiveQbrView(dom.qbrRoot, {
            scenario,
            showTable: state.showTable
        });
    } else {
        destroyQbrChart();
    }

    renderCommsGenerator(dom.commsRoot, scenario);
}

dom.controlsRoot.addEventListener('click', (e) => {
    const scBtn = e.target.closest('[data-scenario]');
    if (scBtn && QBR_SCENARIOS[scBtn.dataset.scenario]) {
        state.scenarioId = scBtn.dataset.scenario;
        renderApp();
        return;
    }

    const modeBtn = e.target.closest('[data-mode]');
    if (modeBtn && validModes.has(modeBtn.dataset.mode)) {
        state.viewMode = modeBtn.dataset.mode;
        renderApp();
    }
});

dom.qbrRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="toggle-qbr-table"]')) {
        state.showTable = !state.showTable;
        renderApp();
    }
});

dom.commsRoot.addEventListener('click', (e) => {
    const scenario = QBR_SCENARIOS[state.scenarioId] || QBR_SCENARIOS.pipelineSurge;
    const slackBtn = e.target.closest('#copySlackBtn');
    if (slackBtn) {
        copyToClipboard(scenario.slackUpdate, slackBtn, 'Copy Bi-Weekly Slack Update', 'Copied Slack Update ✓');
        return;
    }

    const qbrBtn = e.target.closest('#copyQbrBtn');
    if (qbrBtn) {
        copyToClipboard(buildQbrSummaryText(scenario), qbrBtn, 'Copy Executive QBR Summary', 'Copied QBR Summary ✓');
    }
});

// Render immediately once DOM is ready (ES modules are deferred, so DOMContentLoaded may already have fired)
if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderApp, { once: true });
} else {
    renderApp();
}

// If Chart.js CDN finished loading right after initial module run, redraw the trend chart
window.addEventListener('load', () => {
    if (typeof window.Chart !== 'undefined' && state.viewMode !== 'raw') {
        renderApp();
    }
}, { once: true });
