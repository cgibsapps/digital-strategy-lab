import { SAAS_PRESETS, STRATEGY_MIXES } from './data/presets.js';
import { calculateForecast } from './utils/calculator.js';
import { buildForecastBrief, copyToClipboard } from './utils/helpers.js';
import { renderControlPanel } from './components/controlPanel.js';
import { renderMetricsSummary } from './components/metricsSummary.js';
import { renderRevenueChartSection } from './components/revenueChart.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

const initialPresetId = SAAS_PRESETS[params.get('preset')] ? params.get('preset') : 'midmarket';
const initialMixId = STRATEGY_MIXES[params.get('mix')] ? params.get('mix') : 'tofu';

function createInputsFromPreset(presetId, mixId) {
    const p = SAAS_PRESETS[presetId] || SAAS_PRESETS.midmarket;
    return {
        acv: p.acv,
        grossMarginPct: p.grossMarginPct,
        annualChurnPct: p.annualChurnPct,
        monthlyRetainer: p.monthlyRetainer,
        baseMonthlyVisits: p.baseMonthlyVisits,
        salesCostPct: p.salesCostPct,
        mixId
    };
}

const state = {
    presetId: initialPresetId,
    inputs: createInputsFromPreset(initialPresetId, initialMixId),
    showTable: false
};

const dom = {
    controlsRoot: document.getElementById('controlPanelRoot'),
    metricsRoot: document.getElementById('metricsSummaryRoot'),
    chartRoot: document.getElementById('revenueChartRoot')
};

let latestBriefText = '';

function renderOutputsOnly() {
    const presetObj = SAAS_PRESETS[state.presetId] || SAAS_PRESETS.midmarket;
    const forecast = calculateForecast(state.inputs);

    renderMetricsSummary(dom.metricsRoot, {
        forecast,
        presetLabel: presetObj.label
    });

    renderRevenueChartSection(dom.chartRoot, {
        forecast,
        showTable: state.showTable
    });

    latestBriefText = buildForecastBrief({
        presetLabel: presetObj.label,
        inputs: state.inputs,
        forecast
    });
}

function renderFullApp() {
    renderControlPanel(dom.controlsRoot, state);
    renderOutputsOnly();
}

// Delegated control interactions
dom.controlsRoot.addEventListener('click', (e) => {
    const presetBtn = e.target.closest('[data-preset]');
    if (presetBtn && SAAS_PRESETS[presetBtn.dataset.preset]) {
        state.presetId = presetBtn.dataset.preset;
        state.inputs = createInputsFromPreset(state.presetId, state.inputs.mixId);
        renderFullApp();
        return;
    }

    const mixBtn = e.target.closest('[data-mix]');
    if (mixBtn && STRATEGY_MIXES[mixBtn.dataset.mix]) {
        state.inputs.mixId = mixBtn.dataset.mix;
        renderFullApp();
        return;
    }

    if (e.target.closest('[data-action="reset-preset"]')) {
        state.inputs = createInputsFromPreset(state.presetId, 'tofu');
        renderFullApp();
    }
});

// Live slider updates without destroying keyboard/pointer focus
dom.controlsRoot.addEventListener('input', (e) => {
    const field = e.target.dataset?.field;
    if (!field) return;
    const val = Number(e.target.value);
    state.inputs[field] = val;

    const labelMap = {
        acv: ['acvVal', (v) => `$${v.toLocaleString('en-US')}`],
        monthlyRetainer: ['retainerVal', (v) => `$${v.toLocaleString('en-US')}/mo`],
        baseMonthlyVisits: ['visitsVal', (v) => `${v.toLocaleString('en-US')}/mo`],
        annualChurnPct: ['churnVal', (v) => `${v}%`],
        grossMarginPct: ['marginVal', (v) => `${v}%`]
    };

    if (labelMap[field]) {
        const [elId, fmt] = labelMap[field];
        const valEl = document.getElementById(elId);
        if (valEl) valEl.textContent = fmt(val);
    }

    renderOutputsOnly();
});

dom.metricsRoot.addEventListener('click', (e) => {
    const copyBtn = e.target.closest('#copyForecastBtn');
    if (copyBtn) {
        copyToClipboard(latestBriefText, copyBtn, 'Copy Revenue Forecast Brief');
    }
});

dom.chartRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="toggle-table"]')) {
        state.showTable = !state.showTable;
        renderOutputsOnly();
    }
});

// Render immediately once DOM is ready (ES modules are deferred, so DOMContentLoaded may already have fired)
if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderFullApp, { once: true });
} else {
    renderFullApp();
}

// If Chart.js CDN finished loading right after initial module run, redraw the chart canvas
window.addEventListener('load', () => {
    if (typeof window.Chart !== 'undefined') {
        renderOutputsOnly();
    }
}, { once: true });
