import { SEGMENTS } from '../data/segmentsData.js';
import { escapeHtml, computeSignificance, evaluateCustomVariants } from '../utils/statsMath.js';

let chartInstance = null;

export function renderSegmentControls(container, state) {
    if (!container) return;

    const modeSwitcher = `
        <div class="panel-title-row">
            <h2 id="segCtrlHead" class="panel-title">1. Choose Workspace Mode</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;" role="group" aria-label="Analytics mode">
                <button type="button" class="chip-btn" data-lab-mode="custom" aria-pressed="${state.labMode === 'custom' ? 'true' : 'false'}">Test Your Own Campaign (BYO Data)</button>
                <button type="button" class="chip-btn" data-lab-mode="benchmark" aria-pressed="${state.labMode === 'benchmark' ? 'true' : 'false'}">500k Media Segment Lab (Apple MPP)</button>
            </div>
        </div>
    `;

    if (state.labMode === 'custom') {
        container.innerHTML = `
            ${modeSwitcher}
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;margin-bottom:0.75rem;">
                <div style="display:flex;gap:0.45rem;align-items:center;flex-wrap:wrap;">
                    <span class="field-label" style="margin:0;">Primary Decision KPI:</span>
                    <button type="button" class="chip-btn" data-kpi="ctr" aria-pressed="${state.customKpi === 'ctr' ? 'true' : 'false'}">Click Rate (CTR)</button>
                    <button type="button" class="chip-btn" data-kpi="conv" aria-pressed="${state.customKpi === 'conv' ? 'true' : 'false'}">Conversion Rate</button>
                </div>
                <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                    <button type="button" class="btn-secondary" data-action="add-variant" ${state.customVariants.length >= 6 ? 'disabled' : ''}>+ Add Variant</button>
                    <button type="button" class="btn-ghost" data-action="reset-custom">Reset Sample Test</button>
                </div>
            </div>

            <div class="data-table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th scope="col">Variant Name</th>
                            <th scope="col">Delivered Sends</th>
                            <th scope="col">Unique Clicks</th>
                            <th scope="col">Conversions</th>
                            <th scope="col">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${state.customVariants.map((v, idx) => `
                            <tr>
                                <td><input class="byo-table-input" data-vidx="${idx}" data-vfield="name" value="${escapeHtml(v.name)}"></td>
                                <td><input type="number" min="1" class="byo-table-input" data-vidx="${idx}" data-vfield="sends" value="${v.sends}"></td>
                                <td><input type="number" min="0" class="byo-table-input" data-vidx="${idx}" data-vfield="clicks" value="${v.clicks}"></td>
                                <td><input type="number" min="0" class="byo-table-input" data-vidx="${idx}" data-vfield="conversions" value="${v.conversions}"></td>
                                <td>${idx === 0 ? '<span class="badge badge-slate">Control</span>' : `<button type="button" class="btn-ghost" data-del-variant="${idx}">Remove</button>`}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>

            <div class="byo-paste-box">
                <label class="field-label" for="byoPasteArea">Or Paste Rows From Excel / Braze / Mailchimp (<code>Name, Sends, Clicks, Conversions</code>)</label>
                <textarea id="byoPasteArea" rows="3" class="field-textarea" placeholder="Control, 12000, 310, 48&#10;Variant B (Question Subject), 12000, 385, 64"></textarea>
                <div style="display:flex;gap:0.5rem;align-items:center;margin-top:0.5rem;flex-wrap:wrap;">
                    <button type="button" class="btn-primary" data-action="parse-byo">Import Pasted Test Rows</button>
                    ${state.pasteNotice ? `<span style="font-size:0.78rem;color:var(--text-primary);font-weight:600;">${escapeHtml(state.pasteNotice)}</span>` : ''}
                </div>
            </div>
        `;
        return;
    }

    container.innerHTML = `
        ${modeSwitcher}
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

    if (state.labMode === 'custom') {
        const res = evaluateCustomVariants(state.customVariants, state.customKpi);
        const best = res.bestVariant;
        const isCtrlBest = best.id === res.control.id;
        const kpiLabel = state.customKpi === 'conv' ? 'Conversion Rate' : 'Click Rate (CTR)';
        const isSigWin = !isCtrlBest && best.significant95 && best.z > 0;
        const remainingPerCell = (!isSigWin && best.neededPerCell > best.sends)
            ? best.neededPerCell - best.sends
            : 0;

        const verdictText = isCtrlBest
            ? `Control (${res.control.name}) currently leads on ${kpiLabel} (${res.control[res.metricKey].toFixed(2)}%). Hold off on changing your baseline template.`
            : isSigWin
                ? `Statistically Significant Winner! ${best.name} beats Control by +${best.liftPct}% on ${kpiLabel} (${best.confidencePct}% confidence, z = ${best.z}). Safe to deploy to the rest of your list.`
                : `Not Yet 95% Significant (${best.confidencePct}% confidence, z = ${best.z}). ${best.name} leads by +${best.liftPct}%, but you need roughly ${best.neededPerCell.toLocaleString('en-US')} total sends/cell (${remainingPerCell > 0 ? `+${remainingPerCell.toLocaleString('en-US')} more per cell` : 'wider lift'}) to rule out random noise.`;

        container.innerHTML = `
            <div class="panel-title-row">
                <h2 id="segOutHead" class="panel-title">2. Your Campaign Statistical Verdict (${kpiLabel})</h2>
                <button type="button" class="btn-primary" id="copyMemoBtn">Copy Strategy Memo</button>
            </div>

            <div class="kpi-4-grid">
                <div class="stat-card">
                    <div class="stat-lbl">Leading Variant</div>
                    <div class="stat-val" style="font-size:1.02rem;line-height:1.25;">${escapeHtml(best.name)}</div>
                    <div style="font-size:0.73rem;color:var(--text-muted);">${best[res.metricKey].toFixed(2)}% ${kpiLabel}</div>
                </div>
                <div class="stat-card">
                    <div class="stat-lbl">Relative Lift vs. Control</div>
                    <div class="stat-val" style="color:${best.liftPct > 0 ? 'var(--success)' : 'var(--text-primary)'};">${best.liftPct > 0 ? '+' : ''}${best.liftPct}%</div>
                    <div style="font-size:0.73rem;color:var(--text-muted);">Control: ${res.control[res.metricKey].toFixed(2)}%</div>
                </div>
                <div class="stat-card">
                    <div class="stat-lbl">Statistical Confidence</div>
                    <div class="stat-val">${isCtrlBest ? 'Baseline' : `${best.confidencePct}%`}</div>
                    <span class="badge ${isSigWin ? 'badge-green' : 'badge-amber'}">${isSigWin ? '95%+ Significant ✓' : isCtrlBest ? 'Control Ahead' : 'Inconclusive Yet'}</span>
                </div>
                <div class="stat-card">
                    <div class="stat-lbl">Sample Needed (95% / 80% Power)</div>
                    <div class="stat-val">${isSigWin ? 'Met ✓' : best.neededPerCell ? `${best.neededPerCell.toLocaleString('en-US')}/cell` : ', '}</div>
                    <div style="font-size:0.73rem;color:var(--text-muted);">${remainingPerCell > 0 ? `Need +${remainingPerCell.toLocaleString('en-US')} more/cell` : 'Current sample evaluated'}</div>
                </div>
            </div>

            <div class="rec-box">
                <span class="badge ${isSigWin ? 'badge-green' : 'badge-amber'}" style="margin-bottom:0.35rem;">Statistical Decision</span>
                <div>${escapeHtml(verdictText)}</div>
            </div>

            <div class="chart-box">
                <canvas id="mvChartCanvas" aria-label="Bar chart comparing Click Rate and Conversion Rate across your test variants"></canvas>
            </div>

            <div class="data-table-wrap">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th scope="col">Variant</th>
                            <th scope="col">Sends</th>
                            <th scope="col">CTR (%)</th>
                            <th scope="col">Conv (%)</th>
                            <th scope="col">Lift vs. Control</th>
                            <th scope="col">Confidence / Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${res.evaluated.map((v, idx) => `
                            <tr>
                                <td><strong>${escapeHtml(v.name)}</strong></td>
                                <td>${v.sends.toLocaleString('en-US')}</td>
                                <td>${v.ctrPct.toFixed(2)}% (${v.clicks})</td>
                                <td>${v.convPct.toFixed(2)}% (${v.conversions})</td>
                                <td>${idx === 0 ? ', ' : `${v.liftPct >= 0 ? '+' : ''}${v.liftPct}%`}</td>
                                <td>${idx === 0 ? '<span class="badge badge-slate">Control</span>' : `<span class="badge ${v.significant95 && v.z > 0 ? 'badge-green' : 'badge-amber'}">${v.confidencePct}% (z=${v.z})</span>`}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;

        drawChart(res.evaluated.map(v => ({ label: v.name.slice(0, 22), ctrPct: Number(v.ctrPct.toFixed(2)), convPct: Number(v.convPct.toFixed(2)) })));
        return;
    }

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
            <button type="button" class="btn-primary" id="copyMemoBtn">Copy Strategy Memo</button>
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

    drawChart(seg.variants.map(v => ({ label: `Cell ${v.id}`, ctrPct: v.ctrPct, convPct: v.convPct })));
}

function drawChart(items) {
    const canvas = document.getElementById('mvChartCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;
    if (chartInstance) chartInstance.destroy();

    chartInstance = new window.Chart(canvas, {
        type: 'bar',
        data: {
            labels: items.map(v => v.label),
            datasets: [
                { label: 'Click-Through Rate (CTR %)', data: items.map(v => v.ctrPct), backgroundColor: '#2563eb', borderRadius: 6 },
                { label: 'Conversion Rate (%)', data: items.map(v => v.convPct), backgroundColor: '#15803d', borderRadius: 6 }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true } }
        }
    });
}
