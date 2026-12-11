import { LEAGUE_IMPACTS } from '../data/impactData.js';
import { escapeHtml } from '../utils/helpers.js';

let chartInstance = null;

export function renderRealityPanel(container, state) {
    if (!container) return;
    const lg = LEAGUE_IMPACTS[state.leagueId] || LEAGUE_IMPACTS.nfl;

    if (!state.revealed) {
        if (chartInstance) {
            chartInstance.destroy();
            chartInstance = null;
        }
        container.innerHTML = `
            <div class="panel-title-row">
                <h2 id="realityHead" class="panel-title">2. Perception vs. Reality Chart</h2>
                <span class="badge badge-amber">Hidden Until You Guess</span>
            </div>
            <p style="font-size:0.88rem;color:var(--text-muted);margin:0;">
                Set your three sliders above for <strong>${escapeHtml(lg.label)}</strong>, then click <strong>Reveal Data Reality</strong> to see how close your intuition comes to empirical league findings.
            </p>
        `;
        return;
    }

    const cardsHtml = lg.factors.map((f, idx) => {
        const cls = idx === 1 ? 'inj' : idx === 2 ? 'wx' : '';
        const diff = state.guesses[f.key] - f.realityPct;
        const gapText = diff === 0 ? 'Spot-On Guess!' : diff > 0 ? `You guessed +${diff}% higher` : `You guessed ${Math.abs(diff)}% lower`;
        return `
            <article class="insight-card ${cls}">
                <span class="badge ${Math.abs(diff) <= 5 ? 'badge-green' : 'badge-amber'}">${escapeHtml(f.name)}: ~${f.realityPct}% Reality (${gapText})</span>
                <h3>${escapeHtml(f.headline)}</h3>
                <p>${escapeHtml(f.reality)}</p>
                <div class="how-tag"><strong>How Games Are Affected:</strong> ${escapeHtml(f.howAffected)}</div>
            </article>
        `;
    }).join('');

    const rowsHtml = lg.factors.map(f => {
        const g = state.guesses[f.key];
        const gap = g - f.realityPct;
        return `
            <tr>
                <td><strong>${escapeHtml(f.name)}</strong></td>
                <td>${g}%</td>
                <td>${f.fanPerception}%</td>
                <td><strong>~${f.realityPct}%</strong></td>
                <td>${gap > 0 ? `+${gap} pts (Overestimated)` : gap < 0 ? `${gap} pts (Underestimated)` : 'Exact Match'}</td>
            </tr>
        `;
    }).join('');

    container.innerHTML = `
        <div class="panel-title-row">
            <h2 id="realityHead" class="panel-title">2. ${escapeHtml(lg.label)} &mdash; Your Guess vs. Fan Perception vs. Reality</h2>
            <button type="button" class="btn-primary" id="copyRealityBtn">Copy Perception vs. Reality Summary</button>
        </div>

        <div class="chart-box">
            <canvas id="impactChartCanvas" aria-label="Grouped bar chart comparing your guess, average fan perception, and empirical league reality"></canvas>
        </div>

        <div class="insights-grid">
            ${cardsHtml}
        </div>

        <span class="field-label">Accessible Data Table (WCAG Chart Parity)</span>
        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Game Factor</th>
                        <th scope="col">Your Guess</th>
                        <th scope="col">Avg Fan Perception</th>
                        <th scope="col">Empirical Reality</th>
                        <th scope="col">Perception Gap</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                </tbody>
            </table>
        </div>
    `;

    drawChart(lg, state.guesses);
}

function drawChart(lg, guesses) {
    const canvas = document.getElementById('impactChartCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;

    if (chartInstance) {
        chartInstance.destroy();
    }

    chartInstance = new window.Chart(canvas, {
        type: 'bar',
        data: {
            labels: lg.factors.map(f => f.name),
            datasets: [
                {
                    label: 'Your Guess (%)',
                    data: lg.factors.map(f => guesses[f.key]),
                    backgroundColor: '#2563eb',
                    borderRadius: 6
                },
                {
                    label: 'Avg Fan Perception (%)',
                    data: lg.factors.map(f => f.fanPerception),
                    backgroundColor: '#f59e0b',
                    borderRadius: 6
                },
                {
                    label: 'League Data Reality (%)',
                    data: lg.factors.map(f => f.realityPct),
                    backgroundColor: '#15803d',
                    borderRadius: 6
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 70,
                    title: { display: true, text: '% of Games Meaningfully Swung' }
                }
            },
            plugins: {
                legend: { position: 'top' }
            }
        }
    });
}
