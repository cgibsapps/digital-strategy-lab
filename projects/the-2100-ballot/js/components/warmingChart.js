/**
 * Interactive SVG Warming & Emissions Trajectory Chart (2026–2100)
 * Renders:
 *  - Active Timeline curve + translucent ±11.5% uncertainty cone
 *  - Faint dashed 2026 Current Trajectory ghost baseline (~2.77°C)
 *  - Optional "Cost of Waiting" delayed curve (+5 / +10 / +15 yr)
 *  - Optional Pinned Comparison Timeline A curve
 *  - Interactive year scrubber & live readout
 */

import { CLIMATE_CONSTANTS } from '../../data/climateCalibration.js';

function esc(s) {
    return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function tempColor(tempC) {
    if (tempC <= 1.60) return '#1F6E4A';
    if (tempC <= 2.15) return '#1E6B7B';
    if (tempC <= 2.85) return '#B4691E';
    return '#B44332';
}

export function renderWarmingChart(container, state, sim, baselineSim, delayedSim, pinnedSim, callbacks) {
    if (!container) return;

    const metric = state.chartMetric; // 'temp' | 'emissions'
    const W = 740;
    const H = 310;
    const pad = { top: 22, right: 24, bottom: 38, left: 52 };
    const plotW = W - pad.left - pad.right;
    const plotH = H - pad.top - pad.bottom;

    const minYear = 2026;
    const maxYear = 2100;
    const xOf = (yr) => pad.left + ((yr - minYear) / (maxYear - minYear)) * plotW;

    const minY = metric === 'temp' ? 1.0 : -20;
    const maxY = metric === 'temp' ? 3.8 : 80;
    const yOf = (val) => pad.top + (1 - (val - minY) / (maxY - minY)) * plotH;

    const buildLinePath = (series, field) => series.map((pt, idx) =>
        `${idx === 0 ? 'M' : 'L'}${xOf(pt.year).toFixed(1)},${yOf(pt[field]).toFixed(1)}`
    ).join(' ');

    const buildUncertaintyArea = (series) => {
        if (metric !== 'temp') return '';
        const top = series.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xOf(pt.year).toFixed(1)},${yOf(pt.tempHighC).toFixed(1)}`).join(' ');
        const bot = [...series].reverse().map(pt => `L${xOf(pt.year).toFixed(1)},${yOf(pt.tempLowC).toFixed(1)}`).join(' ');
        return `${top} ${bot} Z`;
    };

    const field = metric === 'temp' ? 'tempC' : 'netEmissionsGt';
    const activeColor = tempColor(sim.warming2100C);

    // Y-axis ticks
    const yTicks = metric === 'temp'
        ? [1.5, 2.0, 2.5, 3.0, 3.5]
        : [-15, 0, 20, 40, 60, 75];

    const yGridHtml = yTicks.map(v => {
        const y = yOf(v);
        const isZero = metric === 'emissions' && v === 0;
        return `
            <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}"
                  stroke="${isZero ? '#1F6E4A' : '#E6E0D6'}" stroke-width="${isZero ? 1.4 : 1}"
                  stroke-dasharray="${isZero ? '4 4' : ''}" />
            <text x="${pad.left - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="svg-axis-label">
                ${metric === 'temp' ? `+${v.toFixed(1)}°C` : `${v} Gt`}
            </text>
        `;
    }).join('');

    // Reference threshold markers (temperature mode)
    const thresholdsHtml = metric === 'temp'
        ? CLIMATE_CONSTANTS.keyThresholds.map(th => {
            const y = yOf(th.temp);
            return `
                <line x1="${pad.left}" y1="${y.toFixed(1)}" x2="${W - pad.right}" y2="${y.toFixed(1)}"
                      stroke="${th.color}" stroke-width="1" stroke-dasharray="3 4" opacity="0.55" />
                <text x="${W - pad.right - 4}" y="${(y - 4).toFixed(1)}" text-anchor="end"
                      fill="${th.color}" class="svg-threshold-label">${esc(th.label)}</text>
            `;
        }).join('')
        : `<text x="${W - pad.right - 4}" y="${(yOf(0) - 5).toFixed(1)}" text-anchor="end" fill="#1F6E4A" class="svg-threshold-label">Net-Zero Line (0 GtCO₂e/yr)</text>`;

    // X-axis ticks
    const xTicks = [2026, 2035, 2050, 2065, 2080, 2100];
    const xGridHtml = xTicks.map(yr => {
        const x = xOf(yr);
        return `
            <line x1="${x.toFixed(1)}" y1="${pad.top}" x2="${x.toFixed(1)}" y2="${H - pad.bottom}" stroke="#EFEAE1" stroke-width="1" />
            <text x="${x.toFixed(1)}" y="${H - 12}" text-anchor="middle" class="svg-axis-label">${yr}</text>
        `;
    }).join('');

    // Selected scrub year point
    const scrubYr = Math.max(minYear, Math.min(maxYear, state.scrubYear || 2050));
    const ptActive = sim.series.find(s => s.year === scrubYr) || sim.series[sim.series.length - 1];
    const ptBase = baselineSim.series.find(s => s.year === scrubYr) || baselineSim.series[baselineSim.series.length - 1];
    const ptDelay = delayedSim ? delayedSim.series.find(s => s.year === scrubYr) : null;
    const ptPinned = pinnedSim ? pinnedSim.series.find(s => s.year === scrubYr) : null;

    const scrubX = xOf(scrubYr);
    const activeVal = ptActive[field];
    const baseVal = ptBase[field];
    const deltaVal = Number((activeVal - baseVal).toFixed(metric === 'temp' ? 2 : 1));

    const delayButtonsHtml = CLIMATE_CONSTANTS.delayOptions.map(d => `
        <button type="button" class="delay-pill ${state.delayYears === d ? 'is-active' : ''}" data-action="set-delay" data-delay="${d}">
            ${d === 0 ? 'Act Now' : `+${d}yr Delay`}
        </button>
    `).join('');

    let delayCalloutHtml = '';
    if (state.delayYears > 0 && delayedSim) {
        const extraPeak = Number((delayedSim.peakWarmingC - sim.peakWarmingC).toFixed(2));
        const stillSaved = Number((baselineSim.warming2100C - delayedSim.warming2100C).toFixed(2));
        delayCalloutHtml = `
            <div class="delay-insight-bar">
                <span><strong>Cost of Waiting +${state.delayYears} Years:</strong> Starting your exact same pivot in ${2026 + state.delayYears} adds <strong>${extraPeak >= 0 ? '+' : ''}${extraPeak.toFixed(2)}°C</strong> to peak warming (${delayedSim.peakWarmingC.toFixed(2)}°C vs. ${sim.peakWarmingC.toFixed(2)}°C).</span>
                <span class="delay-hope-pill">${stillSaved > 0.05 ? `Still saves ${stillSaved.toFixed(2)}°C vs. giving up` : 'Delay locks in higher warming'}</span>
            </div>
        `;
    }

    container.innerHTML = `
        <div class="chart-toolbar">
            <div class="metric-switch" role="group" aria-label="Chart metric toggle">
                <button type="button" class="metric-btn ${metric === 'temp' ? 'is-active' : ''}" data-action="set-metric" data-metric="temp">Global Warming (°C)</button>
                <button type="button" class="metric-btn ${metric === 'emissions' ? 'is-active' : ''}" data-action="set-metric" data-metric="emissions">Annual Emissions (GtCO₂e)</button>
            </div>
            <div class="delay-controls" role="group" aria-label="Cost of Waiting delay scrubber">
                <span class="delay-label">Cost of Waiting:</span>
                ${delayButtonsHtml}
            </div>
        </div>

        <div class="chart-legend">
            <span class="leg-item"><i class="leg-line" style="background:${activeColor}"></i>Your Timeline (${sim.warming2100C.toFixed(2)}°C by 2100)</span>
            <span class="leg-item"><i class="leg-line dashed"></i>2026 Status Quo (${baselineSim.warming2100C.toFixed(2)}°C)</span>
            ${delayedSim ? `<span class="leg-item"><i class="leg-line delay"></i>+${state.delayYears}yr Delayed (${delayedSim.warming2100C.toFixed(2)}°C)</span>` : ''}
            ${pinnedSim ? `<span class="leg-item"><i class="leg-line pinned"></i>Pinned Timeline A (${pinnedSim.warming2100C.toFixed(2)}°C)</span>` : ''}
            ${metric === 'temp' ? `<span class="leg-item"><i class="leg-swatch" style="background:${activeColor}"></i>±11.5% Sensitivity Range</span>` : ''}
        </div>

        <div class="chart-svg-wrap">
            <svg viewBox="0 0 ${W} ${H}" class="warming-svg" role="img" aria-label="2026 to 2100 climate projection chart">
                ${xGridHtml}
                ${yGridHtml}
                ${thresholdsHtml}

                ${metric === 'temp' ? `<path d="${buildUncertaintyArea(sim.series)}" fill="${activeColor}" opacity="0.13" />` : ''}

                <!-- Ghost 2026 Status Quo Baseline -->
                <path d="${buildLinePath(baselineSim.series, field)}" fill="none" stroke="#8C8378" stroke-width="2" stroke-dasharray="6 5" opacity="0.78" />

                <!-- Optional Pinned Timeline A -->
                ${pinnedSim ? `<path d="${buildLinePath(pinnedSim.series, field)}" fill="none" stroke="#6D4C9E" stroke-width="2.2" stroke-dasharray="4 3" opacity="0.88" />` : ''}

                <!-- Optional Delayed Curve -->
                ${delayedSim ? `<path d="${buildLinePath(delayedSim.series, field)}" fill="none" stroke="#D97706" stroke-width="2.4" stroke-dasharray="8 4" opacity="0.92" />` : ''}

                <!-- Active User Timeline -->
                <path d="${buildLinePath(sim.series, field)}" fill="none" stroke="${activeColor}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />

                <!-- Interactive Scrubber Line & Dot -->
                <line x1="${scrubX.toFixed(1)}" y1="${pad.top}" x2="${scrubX.toFixed(1)}" y2="${H - pad.bottom}" stroke="#181715" stroke-width="1.2" stroke-dasharray="2 3" opacity="0.45" />
                <circle cx="${scrubX.toFixed(1)}" cy="${yOf(baseVal).toFixed(1)}" r="4" fill="#8C8378" stroke="#FFFDF9" stroke-width="1.5" />
                ${ptDelay ? `<circle cx="${scrubX.toFixed(1)}" cy="${yOf(ptDelay[field]).toFixed(1)}" r="4.5" fill="#D97706" stroke="#FFFDF9" stroke-width="1.5" />` : ''}
                ${ptPinned ? `<circle cx="${scrubX.toFixed(1)}" cy="${yOf(ptPinned[field]).toFixed(1)}" r="4.5" fill="#6D4C9E" stroke="#FFFDF9" stroke-width="1.5" />` : ''}
                <circle cx="${scrubX.toFixed(1)}" cy="${yOf(activeVal).toFixed(1)}" r="5.8" fill="${activeColor}" stroke="#FFFDF9" stroke-width="2" />
            </svg>
        </div>

        <div class="chart-scrubber-bar">
            <label for="yearScrubRange" class="scrub-label">Inspect Year: <strong>${scrubYr}</strong></label>
            <input type="range" id="yearScrubRange" min="2026" max="2100" step="1" value="${scrubYr}" aria-label="Scrub projection year from 2026 to 2100" />
            <div class="scrub-readout">
                <span class="scrub-val" style="color:${activeColor}">
                    ${metric === 'temp'
                        ? `+${ptActive.tempC.toFixed(2)}°C (range ${ptActive.tempLowC.toFixed(1)}–${ptActive.tempHighC.toFixed(1)}°C)`
                        : `${ptActive.netEmissionsGt} GtCO₂e/yr (CDR: -${ptActive.cdrGt} Gt)`}
                </span>
                <span class="scrub-delta ${deltaVal <= 0 ? 'good' : 'bad'}">
                    ${deltaVal === 0 ? 'Matches 2026 path' : `${deltaVal > 0 ? '+' : ''}${deltaVal}${metric === 'temp' ? '°C' : ' Gt'} vs. Status Quo`}
                </span>
            </div>
        </div>

        ${delayCalloutHtml}
    `;

    container.onclick = (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        if (btn.dataset.action === 'set-metric') {
            callbacks.onSetMetric(btn.dataset.metric);
        } else if (btn.dataset.action === 'set-delay') {
            callbacks.onSetDelay(Number(btn.dataset.delay));
        }
    };

    const range = container.querySelector('#yearScrubRange');
    if (range) {
        range.oninput = (e) => callbacks.onScrubYear(Number(e.target.value));
    }
}
