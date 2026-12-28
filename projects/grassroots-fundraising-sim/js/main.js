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

const FRAMING = {
    factual: {
        label: 'Show Actual Work & Exact Dollar Impact (Recommended)',
        baseGiftPer1k: 28,
        decayPerMonth: 0.04,
        churnPerEmail: 0.0022,
        trustBase: 92
    },
    urgent: {
        label: 'Vague Match Countdown (Hides Where Money Goes)',
        baseGiftPer1k: 34,
        decayPerMonth: 0.14,
        churnPerEmail: 0.0048,
        trustBase: 74
    },
    alarmist: {
        label: 'Spammy Panic Blast + Wrong Merge Tag Name',
        baseGiftPer1k: 41,
        decayPerMonth: 0.30,
        churnPerEmail: 0.0110,
        trustBase: 46
    }
};

const state = {
    listSize: 250000,
    emailsPerWeek: 4,
    framing: 'factual',
    smartSeg: true,
    breakingNews: false
};

let chartInstance = null;

const dom = {
    ctrlRoot: document.getElementById('gfCtrlRoot'),
    outRoot: document.getElementById('gfOutRoot')
};

function runSimulation() {
    const f = FRAMING[state.framing] || FRAMING.factual;
    const segChurnMult = state.smartSeg ? 0.62 : 1.0;
    const segRevMult = state.smartSeg ? 1.14 : 1.0;
    const newsMult = state.breakingNews ? 1.38 : 1.0;

    let activeList = state.listSize;
    const months = [];
    let totalRev = 0;

    for (let m = 1; m <= 3; m++) {
        const sends = state.emailsPerWeek * 4;
        // Diminishing returns past 4 emails/week
        const effectiveSends = Math.min(sends, 16) + Math.max(0, sends - 16) * 0.38;
        const fatigueFactor = Math.max(0.28, Math.pow(1 - f.decayPerMonth, (m - 1) * (state.emailsPerWeek / 3)));
        const monthRev = Math.round((activeList / 1000) * f.baseGiftPer1k * (effectiveSends / 12) * fatigueFactor * segRevMult * (m === 1 ? newsMult : 1));
        const monthlyChurnRate = Math.min(0.22, f.churnPerEmail * sends * segChurnMult);
        const lostSubs = Math.round(activeList * monthlyChurnRate);
        activeList = Math.max(10000, activeList - lostSubs);
        totalRev += monthRev;

        months.push({
            label: `Month ${m}`,
            revenue: monthRev,
            activeList,
            lostSubs
        });
    }

    const retentionPct = Number(((activeList / state.listSize) * 100).toFixed(1));
    const cadencePenalty = Math.max(0, (state.emailsPerWeek - 4) * 5.5);
    const trustScore = Math.max(15, Math.min(98, Math.round(f.trustBase - cadencePenalty + (state.smartSeg ? 6 : -6))));

    let verdict = 'Balanced & Sustainable Growth';
    let tone = 'good';
    let advice = 'This cadence grows 90-day grassroots revenue while keeping your supporter list healthy and protecting nonpartisan credibility.';
    if (trustScore < 55 || retentionPct < 82) {
        verdict = 'High Burnout Risk — Push Back on Agency';
        tone = 'bad';
        advice = 'Readers hit Unsubscribe in under two seconds when emails hide what the organization actually did, skip where the money goes, or call them by someone else\'s name. Lead with real impact and strong imagery instead.';
    } else if (trustScore < 75 || retentionPct < 90) {
        verdict = 'Watch Fatigue Closely';
        tone = 'warn';
        advice = 'Revenue is solid, but churn is creeping up. Reserve urgent countdowns strictly for verified legal milestones or breaking news.';
    }

    return { months, totalRev, activeList, retentionPct, trustScore, verdict, tone, advice };
}

function renderControls() {
    dom.ctrlRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="gfCtrlHead" class="panel-title">1. Set Fundraising Agency Cadence &amp; Messaging Guardrails</h2>
            <span class="badge badge-blue">90-Day Supporter Cohort Model</span>
        </div>

        <div class="gf-grid">
            <div>
                <label class="field-label" for="listSizeSel">Active Email List</label>
                <select id="listSizeSel" class="field-select">
                    <option value="100000" ${state.listSize === 100000 ? 'selected' : ''}>100,000 Supporters</option>
                    <option value="250000" ${state.listSize === 250000 ? 'selected' : ''}>250,000 Supporters</option>
                    <option value="500000" ${state.listSize === 500000 ? 'selected' : ''}>500,000 Supporters</option>
                </select>
            </div>

            <div>
                <label class="field-label" for="cadenceRange">Emails / Week: <strong id="cadenceVal" style="color:var(--accent);">${state.emailsPerWeek}/wk</strong></label>
                <input id="cadenceRange" type="range" min="1" max="12" step="1" value="${state.emailsPerWeek}" style="width:100%;accent-color:var(--accent);">
            </div>

            <div>
                <label class="field-label" for="framingSel">Message Framing Style</label>
                <select id="framingSel" class="field-select">
                    ${Object.entries(FRAMING).map(([k, v]) => `
                        <option value="${k}" ${state.framing === k ? 'selected' : ''}>${escapeHtml(v.label)}</option>
                    `).join('')}
                </select>
            </div>

            <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">
                <button type="button" class="chip-btn" data-action="toggle-seg" aria-pressed="${state.smartSeg ? 'true' : 'false'}">Smart Segmentation</button>
                <button type="button" class="chip-btn" data-action="toggle-news" aria-pressed="${state.breakingNews ? 'true' : 'false'}">Breaking News Surge</button>
            </div>
        </div>
    `;
}

function renderOutput() {
    const sim = runSimulation();
    const totalLost = state.listSize - sim.activeList;

    dom.outRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="gfOutHead" class="panel-title">2. 90-Day Revenue vs. Donor Retention Forecast</h2>
            <button type="button" class="btn-primary" id="copyMemoBtn">Copy Fundraising Firm Guardrails Memo</button>
        </div>

        <div class="kpi-4-grid">
            <div class="kpi-box good">
                <div class="kpi-lbl">90-Day Small-Dollar Revenue</div>
                <div class="kpi-val">$${sim.totalRev.toLocaleString('en-US')}</div>
            </div>
            <div class="kpi-box ${sim.retentionPct >= 90 ? 'good' : sim.retentionPct >= 82 ? 'warn' : 'bad'}">
                <div class="kpi-lbl">List Retained (Day 90)</div>
                <div class="kpi-val">${sim.retentionPct}%</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">-${totalLost.toLocaleString('en-US')} unsubs/churn</div>
            </div>
            <div class="kpi-box ${sim.trustScore >= 75 ? 'good' : sim.trustScore >= 55 ? 'warn' : 'bad'}">
                <div class="kpi-lbl">Nonpartisan Brand Trust</div>
                <div class="kpi-val">${sim.trustScore} / 100</div>
            </div>
            <div class="kpi-box ${sim.tone}">
                <div class="kpi-lbl">Director Verdict</div>
                <div style="font-size:0.88rem;font-weight:800;margin-top:0.2rem;">${escapeHtml(sim.verdict)}</div>
            </div>
        </div>

        <div class="verdict-box">
            <span class="badge badge-blue" style="margin-bottom:0.35rem;">Agency Oversight Takeaway</span>
            <div>${escapeHtml(sim.advice)}</div>
        </div>

        <div class="chart-box">
            <canvas id="gfChartCanvas" aria-label="Bar chart showing monthly grassroots fundraising revenue across Months 1, 2, and 3"></canvas>
        </div>

        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Period</th>
                        <th scope="col">Projected Revenue</th>
                        <th scope="col">Active List Remaining</th>
                        <th scope="col">Supporters Churned</th>
                    </tr>
                </thead>
                <tbody>
                    ${sim.months.map(m => `
                        <tr>
                            <td><strong>${m.label}</strong></td>
                            <td>$${m.revenue.toLocaleString('en-US')}</td>
                            <td>${m.activeList.toLocaleString('en-US')}</td>
                            <td>-${m.lostSubs.toLocaleString('en-US')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

    drawChart(sim.months);
}

function drawChart(months) {
    const canvas = document.getElementById('gfChartCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;
    if (chartInstance) chartInstance.destroy();

    chartInstance = new window.Chart(canvas, {
        type: 'bar',
        data: {
            labels: months.map(m => m.label),
            datasets: [{
                label: 'Monthly Small-Dollar Revenue ($)',
                data: months.map(m => m.revenue),
                backgroundColor: ['#2563eb', '#0ea5e9', '#15803d'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, title: { display: true, text: 'Monthly Revenue Trajectory ($ USD — Watch Month 2–3 Decay)' } },
            scales: { y: { beginAtZero: true } }
        }
    });
}

function renderAll() {
    renderControls();
    renderOutput();
}

dom.ctrlRoot.addEventListener('change', (e) => {
    if (e.target.id === 'listSizeSel') state.listSize = Number(e.target.value);
    if (e.target.id === 'framingSel') state.framing = e.target.value;
    renderAll();
});

dom.ctrlRoot.addEventListener('input', (e) => {
    if (e.target.id !== 'cadenceRange') return;
    state.emailsPerWeek = Number(e.target.value);
    const el = document.getElementById('cadenceVal');
    if (el) el.textContent = `${state.emailsPerWeek}/wk`;
    renderOutput();
});

dom.ctrlRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="toggle-seg"]')) {
        state.smartSeg = !state.smartSeg;
        renderAll();
        return;
    }
    if (e.target.closest('[data-action="toggle-news"]')) {
        state.breakingNews = !state.breakingNews;
        renderAll();
    }
});

dom.outRoot.addEventListener('click', async (e) => {
    const btn = e.target.closest('#copyMemoBtn');
    if (!btn) return;
    const sim = runSimulation();
    const text = [
        'DIGITAL FUNDRAISING FIRM GUARDRAILS MEMO',
        `Target Cadence: ${state.emailsPerWeek} emails/week | Framing: ${FRAMING[state.framing].label} | Smart Segmentation: ${state.smartSeg ? 'REQUIRED' : 'OFF'}`,
        `90-Day Forecast: $${sim.totalRev.toLocaleString('en-US')} Revenue | ${sim.retentionPct}% List Retained | Brand Trust ${sim.trustScore}/100`,
        '==================================================',
        `Director Verdict: ${sim.verdict}`,
        `Guidance: ${sim.advice}`,
        '',
        'NON-NEGOTIABLE STANDARDS:',
        '  1. Every rapid-response ask must anchor to a real, documented research or legal milestone.',
        '  2. Suppress unengaged 90-day non-clickers during high-volume breaking-news sends.',
        '  3. Track 90-day cohort retention alongside single-day cash.',
        '(Modeled via cgibsonlab.com/projects/grassroots-fundraising-sim/)'
    ].join('\n');
    try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied Guardrails Memo ✓';
        setTimeout(() => { btn.textContent = 'Copy Fundraising Firm Guardrails Memo'; }, 2200);
    } catch {
        btn.textContent = 'Copy unavailable';
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
