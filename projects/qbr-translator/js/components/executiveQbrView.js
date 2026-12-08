import { escapeHtml } from '../utils/helpers.js';

let qbrChart = null;

export function destroyQbrChart() {
    if (qbrChart) {
        qbrChart.destroy();
        qbrChart = null;
    }
}

export function renderExecutiveQbrView(container, { scenario, showTable }) {
    if (!container || !scenario) return;

    const kpiHtml = scenario.qbrKpis.map(k => `
        <div class="qbr-kpi-box">
            <div class="k-lbl">${escapeHtml(k.label)}</div>
            <div class="k-val">${escapeHtml(k.value)}</div>
            <div class="k-sub">${escapeHtml(k.sub)}</div>
        </div>
    `).join('');

    const tableRows = scenario.chartData.labels.map((mo, i) => `
        <tr>
            <td>${escapeHtml(mo)}</td>
            <td>${scenario.chartData.sessions[i].toLocaleString('en-US')}</td>
            <td>$${scenario.chartData.pipelineK[i]}K</td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="qbrHeading" class="panel-title">After: Executive QBR Narrative</h2>
            <span class="badge ${escapeHtml(scenario.statusClass)}">${escapeHtml(scenario.statusBadge)}</span>
        </div>

        <div class="qbr-headline-card">
            <p class="qbr-headline-eyebrow">${escapeHtml(scenario.clientName)} &bull; ${escapeHtml(scenario.quarter)}</p>
            <h3 class="qbr-headline-title">${escapeHtml(scenario.executiveHeadline)}</h3>
            <p class="qbr-headline-sub">${escapeHtml(scenario.executiveSub)}</p>
        </div>

        <div class="qbr-kpi-strip">
            ${kpiHtml}
        </div>

        <div class="narrative-columns">
            <div class="narrative-card n-worked">
                <h3>What Worked</h3>
                <ul>${scenario.whatWorked.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
            </div>
            <div class="narrative-card n-stalled">
                <h3>What Stalled &amp; Why</h3>
                <ul>${scenario.whatStalled.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
            </div>
            <div class="narrative-card n-next">
                <h3>Next-Quarter Shifts</h3>
                <ul>${scenario.nextQuarterPlan.map(i => `<li>${escapeHtml(i)}</li>`).join('')}</ul>
            </div>
        </div>

        <div class="chart-box">
            <div class="panel-title-row" style="margin-bottom:0.35rem;">
                <span style="font-size:0.84rem;font-weight:700;color:var(--text-primary);">Vanity Sessions vs. Qualified Pipeline ($K)</span>
                <button type="button" class="btn-ghost" data-action="toggle-qbr-table" aria-expanded="${showTable ? 'true' : 'false'}">
                    ${showTable ? 'Hide Accessible Data Table' : 'Show Accessible Data Table'}
                </button>
            </div>
            <div class="chart-canvas-wrap">
                <canvas id="qbrTrendCanvas" role="img" aria-label="Dual-axis chart comparing monthly organic sessions against qualified sales pipeline in thousands of dollars"></canvas>
            </div>
            ${showTable ? `
                <div class="accessible-table-wrap">
                    <table class="accessible-table">
                        <caption class="sr-only">Monthly organic sessions compared to qualified sales pipeline</caption>
                        <thead>
                            <tr>
                                <th scope="col">Month</th>
                                <th scope="col">Organic Sessions</th>
                                <th scope="col">Qualified Pipeline</th>
                            </tr>
                        </thead>
                        <tbody>${tableRows}</tbody>
                    </table>
                </div>
            ` : ''}
        </div>
    `;

    drawTrendChart(document.getElementById('qbrTrendCanvas'), scenario.chartData);
}

function drawTrendChart(canvas, data) {
    if (!canvas || typeof window.Chart === 'undefined') return;
    destroyQbrChart();

    qbrChart = new window.Chart(canvas, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [
                {
                    type: 'bar',
                    label: 'Qualified Pipeline ($K)',
                    data: data.pipelineK,
                    backgroundColor: 'rgba(37, 99, 235, 0.8)',
                    borderRadius: 5,
                    yAxisID: 'yPipeline'
                },
                {
                    type: 'line',
                    label: 'Raw Organic Sessions',
                    data: data.sessions,
                    borderColor: '#64748b',
                    backgroundColor: '#64748b',
                    borderWidth: 2,
                    borderDash: [5, 4],
                    tension: 0.25,
                    yAxisID: 'ySessions'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'top' }
            },
            scales: {
                yPipeline: {
                    type: 'linear',
                    position: 'left',
                    beginAtZero: true,
                    ticks: { callback: (v) => `$${v}K` },
                    grid: { color: '#e2e8f0' }
                },
                ySessions: {
                    type: 'linear',
                    position: 'right',
                    beginAtZero: true,
                    grid: { drawOnChartArea: false },
                    ticks: { callback: (v) => `${(v / 1000).toFixed(0)}k` }
                }
            }
        }
    });
}
