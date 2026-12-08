import { escapeHtml, formatCurrency, formatNumber } from '../utils/helpers.js';

let chartInstance = null;

export function renderRevenueChartSection(container, { forecast, showTable }) {
    if (!container || !forecast) return;

    const rowsHtml = forecast.months.map(m => `
        <tr>
            <td>${escapeHtml(m.month)}</td>
            <td>${formatNumber(m.visits)}</td>
            <td>${m.sqls}</td>
            <td>${formatCurrency(m.cumProgramCost)}</td>
            <td>${formatCurrency(m.cumRevenue)}</td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="chartHeading" class="panel-title">3. 12-Month Investment vs. Cumulative New ARR</h2>
            <button type="button" class="btn-ghost" data-action="toggle-table" aria-expanded="${showTable ? 'true' : 'false'}">
                ${showTable ? 'Hide Accessible Data Table' : 'Show Accessible Data Table'}
            </button>
        </div>

        <p class="control-hint" style="margin-top:-0.45rem;margin-bottom:0.75rem;">
            Models a realistic SEO compound curve (slow ramp in Months 1&ndash;3, accelerating buyer-intent conversions in Months 4&ndash;12).
        </p>

        <div class="chart-wrap">
            <canvas id="ltvCacCanvas" role="img" aria-label="Line chart comparing cumulative content retainer spend against cumulative closed-won ARR across 12 months"></canvas>
        </div>

        ${showTable ? `
            <div class="data-table-wrap">
                <table class="accessible-table">
                    <caption class="sr-only">Month-by-month organic visits, sales-qualified leads, cumulative content spend, and cumulative closed-won revenue</caption>
                    <thead>
                        <tr>
                            <th scope="col">Month</th>
                            <th scope="col">Organic Visits</th>
                            <th scope="col">SQLs</th>
                            <th scope="col">Cum. Retainer Spend</th>
                            <th scope="col">Cum. Closed-Won ARR</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rowsHtml}
                    </tbody>
                </table>
            </div>
        ` : ''}
    `;

    const canvas = document.getElementById('ltvCacCanvas');
    drawChart(canvas, forecast);
}

function drawChart(canvas, forecast) {
    if (!canvas || typeof window.Chart === 'undefined') return;

    if (chartInstance) {
        chartInstance.destroy();
    }

    const labels = forecast.months.map(m => m.month);
    const spendData = forecast.months.map(m => m.cumProgramCost);
    const revData = forecast.months.map(m => m.cumRevenue);

    chartInstance = new window.Chart(canvas, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Cumulative Closed-Won ARR',
                    data: revData,
                    borderColor: '#15803d',
                    backgroundColor: 'rgba(21, 128, 61, 0.12)',
                    borderWidth: 2.5,
                    fill: true,
                    tension: 0.25,
                    pointRadius: 3
                },
                {
                    label: 'Cumulative Retainer Investment',
                    data: spendData,
                    borderColor: '#475569',
                    borderDash: [6, 4],
                    borderWidth: 2,
                    fill: false,
                    tension: 0,
                    pointRadius: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            plugins: {
                legend: { position: 'top' },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `${ctx.dataset.label}: ${formatCurrency(ctx.parsed.y)}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: (val) => formatCurrency(val)
                    },
                    grid: { color: '#e2e8f0' }
                },
                x: {
                    grid: { display: false }
                }
            }
        }
    });
}
