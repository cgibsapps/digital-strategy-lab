import { SEGMENTS } from '../data/segmentsData.js';
import { escapeHtml, computeSignificance } from '../utils/statsMath.js';

let chartInstance = null;

export function renderSegmentControls(container, state) {
    if (!container) return;

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="segCtrlHead" class="panel-title">1. Choose Audience Segment, MPP Filter &amp; Test Sample Size</h2>
            <span class="badge badge-blue">500,000-Subscriber Media List</span>
        </div>

        <div class="seg-pills" role="group" aria-label="Audience segments">
            ${Object.values(SEGMENTS).map(s => `
                <button type="button" class="chip-btn" data-seg="${escapeHtml(s.id)}" aria-pressed="${state.segmentId === s.id ? 'true' : 'false'}">${escapeHtml(s.label)}</button>
            `).join('')}
        </div>

        <div class="ctrl-options-row">
            <div>
                <button type="button" class="chip-btn" data-action="toggle-mpp" aria-pressed="${state.filterMpp ? 'true' : 'false'}">
                    ${state.filterMpp ? 'Filter Apple MPP Bot Opens: ON ✓' : 'Filter Apple MPP Bot Opens: OFF'}
                </button>
                <div style="font-size:0.75rem;color:var(--text-muted);margin-top:0.35rem;">
                    ${state.filterMpp ? 'Showing estimated human opens (~20 pts lower than inflated raw opens).' : 'Showing raw ESP opens (inflated by Apple Mail proxy pre-fetching).'}
                </div>
            </div>

            <div>
                <div style="display:flex;justify-content:space-between;font-size:0.8rem;font-weight:700;margin-bottom:0.25rem;">
                    <label for="sampleRange">Multivariate Test Sample Size</label>
                    <span id="samplePctVal" style="color:var(--accent);">${state.samplePct}% of Segment (${Math.round((SEGMENTS[state.segmentId].size * state.samplePct / 100) / 4).toLocaleString('en-US')}/cell)</span>
                </div>
                <input id="sampleRange" type="range" min="2" max="25" step="1" value="${state.samplePct}" style="width:100%;accent-color:var(--accent);">
            </div>
        </div>
    `;
}

export function renderSegmentOutput(container, state) {
    if (!container) return;
    const seg = SEGMENTS[state.segmentId] || SEGMENTS.all;
    const openRate = state.filterMpp ? seg.trueOpenPct : seg.rawOpenPct;
    const control = seg.variants[0];
    const winner = seg.variants[seg.variants.length - 1];
    const cellSample = Math.round((seg.size * (state.samplePct / 100)) / 4);
    const sig = computeSignificance(control.ctrPct, winner.ctrPct, cellSample);
    const ctor = (winner.ctrPct / openRate) * 100;
    const liftPct = Math.round(((winner.ctrPct - control.ctrPct) / control.ctrPct) * 100);

    const rowsHtml = seg.variants.map(v => `
        <tr>
            <td><strong>${escapeHtml(v.name)}</strong></td>
            <td>${v.ctrPct.toFixed(2)}%</td>
            <td>${((v.ctrPct / openRate) * 100).toFixed(1)}%</td>
            <td><strong>${v.convPct.toFixed(2)}%</strong></td>
            <td>${Math.round((seg.size * (v.convPct / 100))).toLocaleString('en-US')} est. subs</td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="segOutHead" class="panel-title">2. ${escapeHtml(seg.label)} &mdash; Multivariate Results &amp; Significance</h2>
            <button type="button" class="btn-primary" id="copyMemoBtn">Copy Segment Strategy Memo</button>
        </div>

        <div class="kpi-4-grid">
            <div class="stat-card">
                <div class="stat-lbl">${state.filterMpp ? 'True Human Open Rate' : 'Raw ESP Open Rate (MPP)'}</div>
                <div class="stat-val">${openRate.toFixed(1)}%</div>
                <div style="font-size:0.73rem;color:var(--text-muted);">${state.filterMpp ? 'Apple bot pre-loads stripped' : 'Includes ~20% Apple proxy opens'}</div>
            </div>
            <div class="stat-card">
                <div class="stat-lbl">Winning Cell CTR / CTOR</div>
                <div class="stat-val">${winner.ctrPct.toFixed(2)}% <span style="font-size:0.85rem;color:var(--success);">(+${liftPct}%)</span></div>
                <div style="font-size:0.73rem;color:var(--text-muted);">CTOR: ${ctor.toFixed(1)}% of openers clicked</div>
            </div>
            <div class="stat-card">
                <div class="stat-lbl">Winning Paid Conversion</div>
                <div class="stat-val">${winner.convPct.toFixed(2)}%</div>
                <div style="font-size:0.73rem;color:var(--text-muted);">vs. ${control.convPct.toFixed(2)}% control</div>
            </div>
            <div class="stat-card">
                <div class="stat-lbl">Statistical Significance</div>
                <div class="stat-val">${sig.confidencePct}% <span style="font-size:0.82rem;">(z=${sig.z})</span></div>
                <span class="badge ${sig.significant95 ? 'badge-green' : 'badge-amber'}">${sig.significant95 ? '95%+ Significant ✓' : 'Increase Sample Size'}</span>
            </div>
        </div>

        <div class="rec-box">
            <span class="badge badge-blue" style="margin-bottom:0.35rem;">Strategic Recommendation</span>
            <div>${escapeHtml(seg.recommendation)}</div>
        </div>

        <div class="chart-box">
            <canvas id="mvChartCanvas" aria-label="Grouped bar chart comparing Click-Through Rate and Paid Conversion Rate across 4 multivariate test cells"></canvas>
        </div>

        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Multivariate Test Cell</th>
                        <th scope="col">Click Rate (CTR)</th>
                        <th scope="col">Click-to-Open (CTOR)</th>
                        <th scope="col">Paid Conversion</th>
                        <th scope="col">Projected Full-Segment Subs</th>
                    </tr>
                </thead>
                <tbody>${rowsHtml}</tbody>
            </table>
        </div>
    `;

    drawChart(seg.variants);
}

function drawChart(variants) {
    const canvas = document.getElementById('mvChartCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;
    if (chartInstance) chartInstance.destroy();

    chartInstance = new window.Chart(canvas, {
        type: 'bar',
        data: {
            labels: variants.map(v => `Cell ${v.id}`),
            datasets: [
                {
                    label: 'Click-Through Rate (CTR %)',
                    data: variants.map(v => v.ctrPct),
                    backgroundColor: '#2563eb',
                    borderRadius: 6
                },
                {
                    label: 'Paid Conversion Rate (%)',
                    data: variants.map(v => v.convPct),
                    backgroundColor: '#15803d',
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true } }
        }
    });
}
