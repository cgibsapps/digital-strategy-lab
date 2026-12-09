import { FUNNEL_LAYERS, ROADBLOCK_PRESETS } from '../data/diagnosticData.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderGaugeControls(container, state) {
    if (!container) return;

    const presetBtns = Object.values(ROADBLOCK_PRESETS).map(p => `
        <button
            type="button"
            class="chip-btn"
            data-preset="${escapeHtml(p.id)}"
            aria-pressed="${state.presetId === p.id ? 'true' : 'false'}"
        >${escapeHtml(p.label)}</button>
    `).join('');

    const gaugesHtml = FUNNEL_LAYERS.map(layer => {
        const val = state.gauges[layer.id];
        return `
            <div class="gauge-card st-${escapeHtml(val)}">
                <div class="gauge-step">${escapeHtml(layer.step)}</div>
                <div class="gauge-name">${escapeHtml(layer.name)}</div>
                <div class="gauge-metric">${escapeHtml(layer.metric)}</div>
                <div class="tri-toggle" role="group" aria-label="${escapeHtml(layer.name)} status">
                    <button type="button" class="tri-btn v-green" data-layer="${escapeHtml(layer.id)}" data-val="green" aria-pressed="${val === 'green' ? 'true' : 'false'}">Healthy</button>
                    <button type="button" class="tri-btn v-warn" data-layer="${escapeHtml(layer.id)}" data-val="warn" aria-pressed="${val === 'warn' ? 'true' : 'false'}">Slipping</button>
                    <button type="button" class="tri-btn v-red" data-layer="${escapeHtml(layer.id)}" data-val="red" aria-pressed="${val === 'red' ? 'true' : 'false'}">Broken</button>
                </div>
            </div>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="gaugeCtrlHeading" class="panel-title">1. Isolate the Broken Funnel Layer (${escapeHtml(state.clientName)})</h2>
            <button type="button" class="btn-ghost" data-action="reset-diag">Reset Sample</button>
        </div>

        <div class="preset-strip" role="group" aria-label="Common NSM roadblock presets">
            ${presetBtns}
        </div>

        <div class="gauges-grid">
            ${gaugesHtml}
        </div>
    `;
}
