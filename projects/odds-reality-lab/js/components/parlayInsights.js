import {
    escapeHtml,
    formatAmerican,
    formatMoney,
    formatProbabilityPct,
    compareParlayVsStraight,
    buildLegDecaySeries
} from '../utils/oddsMath.js';

let decayChartInstance = null;

function destroyDecayChart() {
    if (decayChartInstance) {
        decayChartInstance.destroy();
        decayChartInstance = null;
    }
}

const SECTION_DISCLAIMER_HTML = `
    <p class="section-disclaimer">
        <strong>Hypothetical Educational Simulation Only:</strong> Straight-bet tables, 100-ticket Monte Carlo runs, and decay charts use modeled house cuts and independent-event math to show why big payouts are a mirage and wins are less likely than they appear&mdash;never betting or financial advice. Gambling problem? Call or text <a href="tel:18004262537">1-800-GAMBLER</a>.
    </p>
`;

export function renderParlayInsights(container, { state, parlay, activeTab, simResult }) {
    if (!container) return;

    const tabs = [
        { id: 'compare', label: 'Parlay vs. Straight Bets' },
        { id: 'sim100', label: '100-Ticket Simulator' },
        { id: 'chart', label: 'Leg Decay Chart' }
    ];

    const headerHtml = `
        <div class="panel-title-row">
            <div>
                <h2 id="deepDiveHead" class="panel-title">4. Parlay Reality Check &mdash; Deep Dive</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">Switch tabs to compare straight bets, run 100 simulated tickets, or chart how each added leg crushes win odds.</p>
            </div>
        </div>
        <div class="insight-tabs" role="tablist" aria-label="Parlay deep-dive views">
            ${tabs.map(t => `
                <button type="button" class="chip-btn" role="tab" data-insight-tab="${t.id}" aria-selected="${activeTab === t.id ? 'true' : 'false'}" aria-pressed="${activeTab === t.id ? 'true' : 'false'}">${t.label}</button>
            `).join('')}
        </div>
    `;

    if (state.legs.length < 2) {
        destroyDecayChart();
        container.innerHTML = `
            ${headerHtml}
            <p style="font-size:0.85rem;color:var(--text-muted);margin:0;">
                Add at least <strong>2 legs</strong> in the Parlay Trap Lab above to compare straight bets, simulate 100 tickets, and view the leg-by-leg decay chart.
            </p>
            ${SECTION_DISCLAIMER_HTML}
        `;
        return;
    }

    if (activeTab === 'compare') {
        destroyDecayChart();
        const comp = compareParlayVsStraight(state.legs, state.stake);
        const rowsHtml = comp.rows.map(r => `
            <tr class="${r.highlight ? 'compare-highlight-row' : ''}">
                <td><strong>${escapeHtml(r.scenario)}</strong></td>
                <td>
                    <strong>${formatMoney(r.parlayReturn)}</strong>
                    <div style="font-size:0.73rem;color:${r.parlayNet >= 0 ? 'var(--success)' : 'var(--danger)'};">
                        (${r.parlayNet >= 0 ? '+' : ''}${formatMoney(r.parlayNet)} net)
                    </div>
                </td>
                <td>
                    <strong>${formatMoney(r.straightReturn)}</strong>
                    <div style="font-size:0.73rem;color:${r.straightNet >= 0 ? 'var(--success)' : 'var(--danger)'};">
                        (${r.straightNet >= 0 ? '+' : ''}${formatMoney(r.straightNet)} net)
                    </div>
                </td>
            </tr>
        `).join('');

        container.innerHTML = `
            ${headerHtml}
            <p style="font-size:0.84rem;color:var(--text-primary);margin:0;">
                Same total budget (<strong>$${state.stake}</strong>): putting all <strong>$${state.stake}</strong> on one ${comp.n}-leg parlay vs. splitting it into <strong>${comp.n} separate $${comp.perBet.toFixed(2)} straight bets</strong>. Notice what happens when you go <strong>${comp.n - 1}-for-${comp.n}</strong>:
            </p>
            <div class="compare-table-wrap">
                <table class="compare-table">
                    <thead>
                        <tr>
                            <th scope="col">Outcome Scenario</th>
                            <th scope="col">1 Parlay Ticket ($${state.stake})</th>
                            <th scope="col">${comp.n} Straight Bets ($${comp.perBet.toFixed(2)} Each)</th>
                        </tr>
                    </thead>
                    <tbody>${rowsHtml}</tbody>
                </table>
            </div>
            ${SECTION_DISCLAIMER_HTML}
        `;
        return;
    }

    if (activeTab === 'sim100') {
        destroyDecayChart();
        const sim = simResult;
        const netCls = sim.netProfit >= 0 ? 'highlight' : 'danger';
        const dotsHtml = sim.tickets.map((hit, idx) =>
            `<span class="ticket-dot ${hit ? 'is-win' : ''}" title="Ticket #${idx + 1}: ${hit ? 'Cashed!' : 'Lost'}"></span>`
        ).join('');

        container.innerHTML = `
            ${headerHtml}
            <div class="sim-controls-row">
                <div style="font-size:0.83rem;color:var(--text-muted);">
                    Simulated <strong>100 independent $${state.stake} tickets</strong> of your ${state.legs.length}-leg parlay at its true post-vig win chance (<strong>${formatProbabilityPct(parlay.trueFairProb)}</strong>).
                </div>
                <button type="button" class="btn-primary" data-action="run-sim-100">Simulate 100 Tickets Again</button>
            </div>

            <div class="sim-kpi-grid">
                <div class="p-stat ${sim.wins > 0 ? 'highlight' : 'danger'}">
                    <div class="p-lbl">Tickets Cashed</div>
                    <div class="p-val">${sim.wins} / ${sim.runs}</div>
                    <div class="p-sub">${sim.wins === 0 ? 'Zero winners out of 100' : `${sim.wins}% hit rate in this run`}</div>
                </div>
                <div class="p-stat">
                    <div class="p-lbl">Total Spent</div>
                    <div class="p-val">${formatMoney(sim.totalSpent)}</div>
                    <div class="p-sub">100 &times; $${state.stake} tickets</div>
                </div>
                <div class="p-stat ${netCls}">
                    <div class="p-lbl">Total Returned / Net</div>
                    <div class="p-val">${formatMoney(sim.totalReturned)}</div>
                    <div class="p-sub">Net: ${sim.netProfit >= 0 ? '+' : ''}${formatMoney(sim.netProfit)}</div>
                </div>
                <div class="p-stat warn">
                    <div class="p-lbl">Longest Cold Streak</div>
                    <div class="p-val">${sim.longestLossStreak} in a row</div>
                    <div class="p-sub">Consecutive losing tickets</div>
                </div>
            </div>

            <div class="ticket-grid-100" aria-label="Visual grid of 100 simulated tickets: ${sim.wins} won, ${100 - sim.wins} lost">
                ${dotsHtml}
            </div>
            <div style="font-size:0.74rem;color:var(--text-muted);margin-top:0.45rem;">
                Each square = 1 ticket (<strong style="color:var(--success);">Green = Cashed</strong>, Gray = Lost). Click <strong>Simulate 100 Tickets Again</strong> to test variance.
            </div>
            ${SECTION_DISCLAIMER_HTML}
        `;
        return;
    }

    // Tab 3: Leg Decay Chart (Chart.js + WCAG Table)
    const series = buildLegDecaySeries(state.legs);
    const wcagRows = series.map(r => `
        <tr>
            <td><strong>${escapeHtml(r.label)}</strong> (${escapeHtml(r.pickName)})</td>
            <td>${formatAmerican(r.odds)}</td>
            <td><strong>${r.winProbPct >= 1 ? r.winProbPct.toFixed(1) : r.winProbPct.toFixed(3)}%</strong></td>
            <td>${r.payoutMult.toLocaleString('en-US')}x</td>
            <td>${r.houseEdgePct.toFixed(1)}%</td>
        </tr>
    `).join('');

    container.innerHTML = `
        ${headerHtml}
        <p style="font-size:0.83rem;color:var(--text-muted);margin:0 0 0.8rem;">
            Watch the two crossing stories as you stack legs 1 through ${series.length}: <strong>True Win Probability (%) crashes toward 0%</strong> while the tempting <strong>Payout Multiplier (x) shoots upward</strong>.
        </p>
        <div class="decay-chart-box">
            <canvas id="parlayDecayCanvas" aria-label="Dual-axis line chart showing parlay win probability falling and payout multiplier rising with each added leg"></canvas>
        </div>
        <details class="wcag-table-details">
            <summary>Show Accessible Leg-by-Leg Data Table (WCAG Chart Parity)</summary>
            <div class="compare-table-wrap">
                <table class="compare-table">
                    <thead>
                        <tr>
                            <th scope="col">Cumulative Leg</th>
                            <th scope="col">Leg Odds</th>
                            <th scope="col">True Win %</th>
                            <th scope="col">Payout Multiplier</th>
                            <th scope="col">Compounded Edge</th>
                        </tr>
                    </thead>
                    <tbody>${wcagRows}</tbody>
                </table>
            </div>
        </details>
        ${SECTION_DISCLAIMER_HTML}
    `;

    drawDecayChart(series);
}

function drawDecayChart(series) {
    const canvas = document.getElementById('parlayDecayCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;

    destroyDecayChart();

    decayChartInstance = new window.Chart(canvas, {
        type: 'line',
        data: {
            labels: series.map(r => r.label),
            datasets: [
                {
                    label: 'True Win Probability (%)',
                    data: series.map(r => r.winProbPct),
                    borderColor: '#dc2626',
                    backgroundColor: 'rgba(220, 38, 38, 0.1)',
                    yAxisID: 'yProb',
                    tension: 0.25,
                    fill: true,
                    pointRadius: 3
                },
                {
                    label: 'Payout Multiplier (x)',
                    data: series.map(r => r.payoutMult),
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.08)',
                    yAxisID: 'yMult',
                    tension: 0.25,
                    borderDash: [5, 4],
                    pointRadius: 3
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            scales: {
                yProb: {
                    type: 'linear',
                    position: 'left',
                    beginAtZero: true,
                    max: 100,
                    title: { display: true, text: 'True Win Chance (%)' }
                },
                yMult: {
                    type: 'logarithmic',
                    position: 'right',
                    grid: { drawOnChartArea: false },
                    title: { display: true, text: 'Payout Multiplier (x, log scale)' }
                }
            }
        }
    });
}
