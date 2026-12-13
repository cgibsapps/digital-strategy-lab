import { CANOPY_TARGET } from '../data/canopyData.js';

let chartInstance = null;

export function destroyCanopyChart() {
    if (chartInstance) {
        chartInstance.destroy();
        chartInstance = null;
    }
}

export function renderCanopyChart(canvasEl, { rows, metricMeta }) {
    if (!canvasEl) return;

    destroyCanopyChart();

    if (typeof window.Chart === 'undefined') {
        const parent = canvasEl.parentElement;
        if (parent) {
            parent.innerHTML = `<p style="color:#475569;font-size:0.86rem;">Chart.js did not load (offline mode). Toggle <strong>Show Accessible Data Table</strong> below to inspect all ward figures.</p>`;
        }
        return;
    }

    const labels = rows.map(r => r.ward);
    const values = rows.map(r => r[metricMeta.id]);

    // Colorblind-safe contrast palette: slate-blue vs high-contrast rust/amber vs forest green
    const barColors = rows.map(r => {
        if (metricMeta.id === 'canopyPct') {
            return r.canopyPct >= CANOPY_TARGET ? '#15803d' : '#c2410c';
        }
        if (metricMeta.id === 'heatDiffF') {
            return r.heatDiffF >= 5.0 ? '#b91c1c' : '#2563eb';
        }
        return r.imperviousPct >= 55 ? '#b45309' : '#1d4ed8';
    });

    const datasets = [
        {
            label: metricMeta.label,
            data: values,
            backgroundColor: barColors,
            borderRadius: 5,
            maxBarThickness: 44
        }
    ];

    // Add 40% benchmark line when viewing Tree Canopy %
    if (metricMeta.id === 'canopyPct') {
        datasets.push({
            type: 'line',
            label: 'DC 40% Canopy Goal',
            data: rows.map(() => CANOPY_TARGET),
            borderColor: '#0f172a',
            borderWidth: 2,
            borderDash: [6, 4],
            pointRadius: 0,
            fill: false
        });
    }

    chartInstance = new window.Chart(canvasEl.getContext('2d'), {
        type: 'bar',
        data: { labels, datasets },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 280 },
            plugins: {
                legend: {
                    display: metricMeta.id === 'canopyPct',
                    position: 'top',
                    labels: {
                        boxWidth: 14,
                        font: { size: 12, weight: '600' },
                        color: '#334155'
                    }
                },
                tooltip: {
                    callbacks: {
                        afterLabel(ctx) {
                            const ward = rows[ctx.dataIndex];
                            if (!ward || ctx.dataset.type === 'line') return '';
                            return `Areas: ${ward.neighborhoods}`;
                        },
                        label(ctx) {
                            if (ctx.dataset.type === 'line') {
                                return `District Benchmark: ${CANOPY_TARGET}%`;
                            }
                            const prefix = metricMeta.id === 'heatDiffF' ? '+' : '';
                            return `${metricMeta.label}: ${prefix}${ctx.parsed.y}${metricMeta.unit}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    suggestedMax: metricMeta.id === 'heatDiffF' ? 8 : 80,
                    title: {
                        display: true,
                        text: metricMeta.axisTitle,
                        color: '#475569',
                        font: { size: 11, weight: '600' }
                    },
                    grid: { color: '#e2e8f0' },
                    ticks: { color: '#475569' }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: '#0f172a', font: { weight: '600' } }
                }
            }
        }
    });
}

export function renderCustomStatsChart(canvasEl, { metricMeta }) {
    if (!canvasEl || !metricMeta || !Array.isArray(metricMeta.rows) || !metricMeta.rows.length) return;

    destroyCanopyChart();

    if (typeof window.Chart === 'undefined') {
        const parent = canvasEl.parentElement;
        if (parent) {
            parent.innerHTML = `<p style="color:#475569;font-size:0.86rem;">Chart.js did not load (offline mode). Toggle <strong>Show Accessible Data Table (WCAG)</strong> below to inspect extracted figures.</p>`;
        }
        return;
    }

    const rows = metricMeta.rows;
    const isPct = metricMeta.id === 'percent';
    const palette = ['#2563eb', '#15803d', '#0284c7', '#d97706', '#7c3aed', '#0f766e'];

    chartInstance = new window.Chart(canvasEl.getContext('2d'), {
        type: 'bar',
        data: {
            labels: rows.map(r => r.label),
            datasets: [{
                label: metricMeta.label,
                data: rows.map(r => r.numericValue),
                backgroundColor: rows.map((_, i) => palette[i % palette.length]),
                borderRadius: 5,
                maxBarThickness: 32
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            animation: { duration: 260 },
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label(ctx) {
                            const row = rows[ctx.dataIndex];
                            return row ? `${row.displayValue}` : `${ctx.parsed.x}`;
                        },
                        afterLabel(ctx) {
                            const row = rows[ctx.dataIndex];
                            if (!row || !row.context) return '';
                            return row.context.length > 90 ? `${row.context.slice(0, 87)}…` : row.context;
                        }
                    }
                }
            },
            scales: {
                x: {
                    beginAtZero: true,
                    suggestedMax: isPct ? 100 : undefined,
                    title: {
                        display: true,
                        text: metricMeta.axisTitle,
                        color: '#475569',
                        font: { size: 11, weight: '600' }
                    },
                    grid: { color: '#e2e8f0' },
                    ticks: { color: '#475569' }
                },
                y: {
                    grid: { display: false },
                    ticks: { color: '#0f172a', font: { size: 11, weight: '600' } }
                }
            }
        }
    });
}
