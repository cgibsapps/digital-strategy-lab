import { escapeHtml, formatHrs } from '../utils/corridorMath.js';

let timeChart = null;
let costChart = null;
let co2Chart = null;

export function renderCorridorOutput(container, { corridor, state, calc }) {
    if (!container || !calc) return;

    const cardsHtml = calc.modes.map(m => {
        const isWin = m.id === calc.overallWinner.id;
        const isGreenest = m.id === calc.greenest.id;
        const badges = [];
        if (isWin) badges.push('<span class="badge badge-green">Best Overall Value</span>');
        if (isGreenest) badges.push('<span class="badge badge-green">Lowest Carbon</span>');
        if (m.id === calc.fastest.id) badges.push('<span class="badge badge-blue">Fastest</span>');
        if (m.id === calc.cheapest.id) badges.push('<span class="badge badge-slate">Cheapest</span>');
        return `
            <article class="mode-card ${isWin ? 'is-winner' : ''}">
                <div style="display:flex;gap:0.35rem;flex-wrap:wrap;min-height:24px;">${badges.join('')}</div>
                <h3>${escapeHtml(m.name)}</h3>
                <div class="mode-big">${formatHrs(m.totalHrs)} &bull; $${m.totalCost.toLocaleString('en-US')}</div>
                <div style="font-size:0.74rem;color:var(--text-muted);margin-bottom:0.5rem;">
                    $${m.costPerMi.toFixed(2)}/mi &bull; $${m.costPerKm.toFixed(2)}/km (${calc.miles.toLocaleString('en-US')} mi / ${calc.km.toLocaleString('en-US')} km)
                </div>
                <div class="climate-pill-line ${isGreenest ? 'is-greenest' : ''}">
                    <span><strong>Group CO&#8322;e:</strong> ${m.co2Kg.toLocaleString('en-US')} kg (${m.co2Lbs.toLocaleString('en-US')} lbs)</span>
                    <span>${m.co2PerPersonKg} kg/person &bull; ~$${m.carbonCost} climate cost</span>
                </div>
                <div class="mode-breakdown">${escapeHtml(m.breakdown)}</div>
            </article>
        `;
    }).join('');

    const stopsHtml = calc.driveMuchBetter ? `
        <div class="stops-banner">
            <span class="badge badge-green">Driving Wins This Route &bull; Make It a Road Trip</span>
            <h3>2 Cool Stops Along Your Drive (${escapeHtml(corridor.from)} &rarr; ${escapeHtml(corridor.to)})</h3>
            <div class="stops-2-grid">
                ${corridor.driveStops.map((s, idx) => `
                    <div class="stop-item">
                        <strong>Stop ${idx + 1}: ${escapeHtml(s.name)}</strong>
                        <span>${escapeHtml(s.note)}</span>
                    </div>
                `).join('')}
            </div>
        </div>
    ` : '';

    const tableRows = calc.modes.map(m => `
        <tr>
            <td><strong>${escapeHtml(m.name)}</strong></td>
            <td>${formatHrs(m.totalHrs)}</td>
            <td>$${m.totalCost.toLocaleString('en-US')}</td>
            <td><strong>${m.co2Kg.toLocaleString('en-US')} kg</strong> (${m.co2Lbs.toLocaleString('en-US')} lbs)</td>
            <td>${m.co2PerPersonKg} kg</td>
            <td>$${m.costPerMi.toFixed(2)} / mi &bull; $${m.costPerKm.toFixed(2)} / km</td>
        </tr>
    `).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="corrOutHead" class="panel-title">2. True Door-to-Door &amp; Climate Verdict (${calc.miles.toLocaleString('en-US')} mi / ${calc.km.toLocaleString('en-US')} km)</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">
                    Overall Value factors in direct cost, door-to-door time, and group CO&#8322;e for <strong>${state.travelers} traveler${state.travelers > 1 ? 's' : ''}</strong>. Choosing <strong>${escapeHtml(calc.greenest.name)}</strong> saves <strong>${calc.co2SavedVsFly.toLocaleString('en-US')} kg CO&#8322;e</strong> vs. flying.
                </p>
            </div>
            <button type="button" class="btn-primary" id="copyCorridorBtn">Copy Door-to-Door Comparison</button>
        </div>

        <div class="modes-grid">${cardsHtml}</div>

        ${stopsHtml}

        <div class="charts-3-grid">
            <div class="chart-panel-box">
                <canvas id="timeBarCanvas" aria-label="Bar chart comparing door-to-door travel hours across Flying, Driving, and Train"></canvas>
            </div>
            <div class="chart-panel-box">
                <canvas id="costBarCanvas" aria-label="Bar chart comparing total group cost across Flying, Driving, and Train"></canvas>
            </div>
            <div class="chart-panel-box">
                <canvas id="co2BarCanvas" aria-label="Bar chart comparing total group carbon emissions in kilograms CO2e across Flying, Driving, and Train"></canvas>
            </div>
        </div>

        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Mode</th>
                        <th scope="col">Door-to-Door Time</th>
                        <th scope="col">Total Cost (${state.travelers}x)</th>
                        <th scope="col">Total Group CO&#8322;e</th>
                        <th scope="col">CO&#8322;e / Person</th>
                        <th scope="col">Cost / Distance</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        </div>
    `;

    drawBarCharts(calc.modes);
}

function drawBarCharts(modes) {
    if (typeof window.Chart === 'undefined') return;
    const tCanvas = document.getElementById('timeBarCanvas');
    const cCanvas = document.getElementById('costBarCanvas');
    const eCanvas = document.getElementById('co2BarCanvas');
    if (!tCanvas || !cCanvas || !eCanvas) return;

    if (timeChart) timeChart.destroy();
    if (costChart) costChart.destroy();
    if (co2Chart) co2Chart.destroy();

    const labels = modes.map(m => m.id === 'fly' ? 'Fly' : m.id === 'drive' ? 'Drive' : 'Train');
    const colors = ['#2563eb', '#15803d', '#d97706'];

    timeChart = new window.Chart(tCanvas, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Door-to-Door Hours',
                data: modes.map(m => Number(m.totalHrs.toFixed(1))),
                backgroundColor: colors,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, title: { display: true, text: 'Door-to-Door Time (Hours)' } },
            scales: { y: { beginAtZero: true } }
        }
    });

    costChart = new window.Chart(cCanvas, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Total Trip Cost ($)',
                data: modes.map(m => m.totalCost),
                backgroundColor: colors,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, title: { display: true, text: 'Total All-In Cost ($ USD)' } },
            scales: { y: { beginAtZero: true } }
        }
    });

    co2Chart = new window.Chart(eCanvas, {
        type: 'bar',
        data: {
            labels,
            datasets: [{
                label: 'Total Group CO₂e (kg)',
                data: modes.map(m => m.co2Kg),
                backgroundColor: colors,
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, title: { display: true, text: 'Group Climate Impact (kg CO₂e)' } },
            scales: { y: { beginAtZero: true } }
        }
    });
}
