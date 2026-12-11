import { MONEY_CHANNELS } from './data/moneyChannelsData.js';

const params = new URLSearchParams(window.location.search);
if (params.get('embed') === 'true') {
    document.body.classList.add('embed-mode');
}

function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

let activeId = MONEY_CHANNELS[0].id;
let chartInstance = null;

const dom = {
    tabsRoot: document.getElementById('moneyTabsRoot'),
    detRoot: document.getElementById('moneyDetailRoot')
};

function getChannel() {
    return MONEY_CHANNELS.find(c => c.id === activeId) || MONEY_CHANNELS[0];
}

function renderTabs() {
    dom.tabsRoot.innerHTML = `
        <div class="panel-title-row" style="margin-bottom:0.75rem;">
            <h2 id="fmCtrlHead" class="panel-title">1. Choose a Political Money Pathway to Decode</h2>
            <span class="badge badge-slate">Zero Jargon &bull; Real U.S. Disclosure Rules</span>
        </div>
        <div class="channel-pills" role="group" aria-label="Political money channels">
            ${MONEY_CHANNELS.map(c => `
                <button type="button" class="chip-btn" data-channel="${escapeHtml(c.id)}" aria-pressed="${c.id === activeId ? 'true' : 'false'}">${escapeHtml(c.label)}</button>
            `).join('')}
        </div>
    `;
}

function renderDetail() {
    const ch = getChannel();
    const scoreBadge = ch.transparencyScore >= 75 ? 'badge-green' : ch.transparencyScore >= 40 ? 'badge-amber' : 'badge-red';

    const tableRows = MONEY_CHANNELS.map(c => `
        <tr style="${c.id === ch.id ? 'background:#eff6ff;' : ''}">
            <td><strong>${escapeHtml(c.label)}</strong></td>
            <td>${escapeHtml(c.limitLabel)}</td>
            <td>${escapeHtml(c.filingForm)}</td>
            <td><strong>${c.disclosedPct}%</strong></td>
            <td><strong>${c.hiddenPct}%</strong></td>
        </tr>
    `).join('');

    dom.detRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="fmDetHead" class="panel-title">2. How ${escapeHtml(ch.label)} Actually Works</h2>
            <button type="button" class="btn-primary" id="copyExplainerBtn">Copy Plain-English Explainer</button>
        </div>

        <div class="fm-hero">
            <div>
                <div style="font-size:0.73rem;text-transform:uppercase;letter-spacing:0.06em;color:#93c5fd;font-weight:700;">
                    Primary Public Filing: ${escapeHtml(ch.filingForm)}
                </div>
                <h3 style="font-size:1.25rem;margin:0.2rem 0 0.3rem;">${escapeHtml(ch.label)} &mdash; ${escapeHtml(ch.limitLabel)}</h3>
                <p style="font-size:0.86rem;color:#cbd5e1;margin:0;max-width:720px;line-height:1.5;">${escapeHtml(ch.summary)}</p>
            </div>
            <span class="badge ${scoreBadge}">Transparency Score: ${ch.transparencyScore}/100</span>
        </div>

        <div class="fm-split">
            <div class="flow-steps">
                <div class="flow-card">
                    <strong>1. Where the Money Comes From</strong>
                    <span>${escapeHtml(ch.whereFrom)}</span>
                </div>
                <div class="flow-card">
                    <strong>2. What Voters Can Actually See</strong>
                    <span>${escapeHtml(ch.whatsDisclosed)}</span>
                </div>
                <div class="flow-card">
                    <strong>3. What Stays Delayed or Hidden</strong>
                    <span>${escapeHtml(ch.whatsHidden)}</span>
                </div>
                <div class="flow-card redflag">
                    <strong>4. What Watchdog Investigators Look For (Red Flags)</strong>
                    <span>${escapeHtml(ch.redFlags)}</span>
                </div>
            </div>

            <div class="chart-box">
                <canvas id="transparencyCanvas" aria-label="Bar chart comparing publicly disclosed, delayed, and hidden visibility percentages"></canvas>
            </div>
        </div>

        <span class="field-label">Side-by-Side Comparison Across All 4 Channels (WCAG Table Parity)</span>
        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Money Pathway</th>
                        <th scope="col">Legal Limit</th>
                        <th scope="col">Primary Filing</th>
                        <th scope="col">Publicly Disclosed</th>
                        <th scope="col">Hidden From Voters</th>
                    </tr>
                </thead>
                <tbody>${tableRows}</tbody>
            </table>
        </div>
    `;

    drawChart(ch);
}

function drawChart(ch) {
    const canvas = document.getElementById('transparencyCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;
    if (chartInstance) chartInstance.destroy();

    chartInstance = new window.Chart(canvas, {
        type: 'bar',
        data: {
            labels: ['Disclosed Quickly', 'Delayed / Partial', 'Hidden From Voters'],
            datasets: [{
                label: '% of Typical Activity',
                data: [ch.disclosedPct, ch.delayedPct, ch.hiddenPct],
                backgroundColor: ['#15803d', '#d97706', '#dc2626'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                title: { display: true, text: `${ch.label}: Public Visibility Breakdown (%)` }
            },
            scales: { y: { beginAtZero: true, max: 100 } }
        }
    });
}

function renderAll() {
    renderTabs();
    renderDetail();
}

dom.tabsRoot.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-channel]');
    if (!btn) return;
    activeId = btn.dataset.channel;
    renderAll();
});

dom.detRoot.addEventListener('click', async (e) => {
    const btn = e.target.closest('#copyExplainerBtn');
    if (!btn) return;
    const ch = getChannel();
    const text = [
        `FOLLOW THE MONEY EXPLAINER — ${ch.label.toUpperCase()}`,
        `Legal Limit: ${ch.limitLabel} | Filing: ${ch.filingForm} | Transparency Score: ${ch.transparencyScore}/100`,
        '==================================================',
        `Summary: ${ch.summary}`,
        `• Where It Comes From: ${ch.whereFrom}`,
        `• What Is Public: ${ch.whatsDisclosed}`,
        `• What Stays Hidden: ${ch.whatsHidden}`,
        `• Watchdog Red Flags: ${ch.redFlags}`,
        '(Decoded at cgibsonlab.com/projects/follow-the-money-decoder/)'
    ].join('\n');
    try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied Explainer ✓';
        setTimeout(() => { btn.textContent = 'Copy Plain-English Explainer'; }, 2200);
    } catch {
        btn.textContent = 'Copy unavailable';
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
