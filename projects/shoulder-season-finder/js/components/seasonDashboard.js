import { escapeHtml, scoreMonths } from '../utils/seasonMath.js';

let chartInstance = null;

export function renderSeasonDashboard(container, { dest, state, weather }) {
    if (!container || !dest) return;

    const scored = scoreMonths(dest, state);
    const top3 = [...scored].sort((a, b) => b.totalScore - a.totalScore).slice(0, 3);

    const cardsHtml = top3.map((m, idx) => `
        <article class="month-card ${idx === 0 ? 'rank-1' : ''}">
            <span class="badge ${idx === 0 ? 'badge-green' : 'badge-blue'}">#${idx + 1} Sweet Spot &bull; ${m.totalScore}/100</span>
            <h3>${escapeHtml(m.month)}</h3>
            <div class="month-stats">
                <div><strong>Avg High:</strong> ${m.tempF}&deg;F (${m.tempC}&deg;C)</div>
                <div><strong>Rain Index:</strong> ${m.rain}% | <strong>Crowds:</strong> ${m.crowd}/100</div>
                <div><strong>Hotel Savings vs. Peak:</strong> ~${m.savingsVsPeakPct}% less</div>
            </div>
        </article>
    `).join('');

    const tableRows = scored.map(m => `
        <tr>
            <td><strong>${escapeHtml(m.month)}</strong></td>
            <td>${m.tempF}&deg;F (${m.tempC}&deg;C)</td>
            <td>${m.rain}%</td>
            <td>${m.crowd}/100</td>
            <td>~${m.savingsVsPeakPct}% off peak</td>
            <td><strong>${m.totalScore}/100</strong></td>
        </tr>
    `).join('');

    const wxRightHtml = weather.sourceMode === 'loading'
        ? `<div style="font-size:0.78rem;color:#93c5fd;">Checking live weather...</div>`
        : `
            <div style="font-size:0.7rem;text-transform:uppercase;letter-spacing:0.05em;color:#93c5fd;font-weight:700;">
                ${weather.sourceMode === 'live' ? 'Live Right Now' : 'Historical Reference'}
            </div>
            <div style="font-size:1.15rem;font-weight:800;margin:0.15rem 0;">${weather.tempF}&deg;F (${weather.tempC}&deg;C)</div>
            <div style="font-size:0.75rem;color:#cbd5e1;">${escapeHtml(weather.condition)}${weather.windMph !== null ? ` &bull; ${weather.windMph} mph wind` : ''}</div>
        `;

    const tierLabel = dest.isCustom
        ? 'Custom Global Search (Live Open-Meteo 12-Month Archive + Modeled Crowd Curve)'
        : dest.tier === 'niche'
            ? 'Cool Niche Gem'
            : 'Iconic Classic';

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="dashHead" class="panel-title">2. Best Shoulder-Season Windows &amp; 12-Month Curve</h2>
            <button type="button" class="btn-primary" id="copySeasonPlanBtn">Copy Shoulder-Season Plan</button>
        </div>

        <div class="dest-hero">
            <div>
                <p class="dest-eyebrow">${escapeHtml(dest.continent)} &bull; ${escapeHtml(tierLabel)}</p>
                <h3 class="dest-title">${escapeHtml(dest.name)}</h3>
                <p class="dest-blurb">${escapeHtml(dest.blurb)}</p>
            </div>
            <div class="live-wx-pill">
                ${wxRightHtml}
            </div>
        </div>

        <div class="sweet-spots-grid">
            ${cardsHtml}
        </div>

        <div class="chart-box">
            <canvas id="seasonChartCanvas" aria-label="12-month chart comparing sweet-spot score, average daytime high temperature, and crowd/price index"></canvas>
        </div>

        <details class="wcag-details">
            <summary>Show Accessible 12-Month Climate &amp; Crowd Table (WCAG Chart Parity)</summary>
            <div class="data-table-wrap" style="margin-top:0.65rem;">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th scope="col">Month</th>
                            <th scope="col">Avg High</th>
                            <th scope="col">Rain Index</th>
                            <th scope="col">Crowd Level</th>
                            <th scope="col">Est. Hotel Savings</th>
                            <th scope="col">Sweet-Spot Score</th>
                        </tr>
                    </thead>
                    <tbody>${tableRows}</tbody>
                </table>
            </div>
        </details>
    `;

    drawChart(scored);
}

function drawChart(scored) {
    const canvas = document.getElementById('seasonChartCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;
    if (chartInstance) chartInstance.destroy();

    chartInstance = new window.Chart(canvas, {
        type: 'line',
        data: {
            labels: scored.map(m => m.month),
            datasets: [
                {
                    label: 'Sweet-Spot Score (0–100)',
                    data: scored.map(m => m.totalScore),
                    borderColor: '#15803d',
                    backgroundColor: 'rgba(21, 128, 61, 0.12)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3
                },
                {
                    label: 'Crowd & Price Index (0–100)',
                    data: scored.map(m => Math.round((m.crowd + m.price) / 2)),
                    borderColor: '#dc2626',
                    borderDash: [5, 4],
                    borderWidth: 2,
                    tension: 0.3
                },
                {
                    label: 'Avg High Temp (°F)',
                    data: scored.map(m => m.tempF),
                    borderColor: '#2563eb',
                    borderWidth: 2,
                    tension: 0.3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            scales: {
                y: { beginAtZero: true, max: 105 }
            }
        }
    });
}
