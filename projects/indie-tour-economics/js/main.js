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

const PRESETS = [
    { id: 'diy', label: 'DIY 4-Piece in a Van', members: 4, shows: 12, guarantee: 850, merchPerShow: 550, merchCutPct: 0, transport: 'van', hasCrew: false, hasAgent: true },
    { id: 'club', label: '9:30 Club / Olympia Theatre Packed Room', members: 4, shows: 12, guarantee: 2600, merchPerShow: 1350, merchCutPct: 15, transport: 'van', hasCrew: true, hasAgent: true },
    { id: 'fly', label: 'Fly-Date Showcase (3-Piece)', members: 3, shows: 8, guarantee: 2400, merchPerShow: 900, merchCutPct: 20, transport: 'flights', hasCrew: false, hasAgent: true }
];

const state = { ...PRESETS[0] };
let chartInstance = null;

const dom = {
    ctrlRoot: document.getElementById('tourCtrlRoot'),
    outRoot: document.getElementById('tourOutRoot')
};

function computeTour() {
    const travelDays = Math.round(state.shows * 1.25); // includes drive/off days
    const crewCount = state.hasCrew ? 1 : 0; // sound engineer / tour manager
    const totalPeople = state.members + crewCount;

    const grossGuarantees = state.shows * state.guarantee;
    const grossMerch = state.shows * state.merchPerShow;
    const totalGross = grossGuarantees + grossMerch;

    // Expenses
    const merchCogs = Math.round(grossMerch * 0.36); // printing shirts & pressing vinyl
    const venueMerchFee = Math.round(grossMerch * (state.merchCutPct / 100));
    const agentCommission = state.hasAgent ? Math.round(grossGuarantees * 0.15) : 0; // 10% agent + 5% biz/mgmt
    const transportCost = state.transport === 'flights'
        ? Math.round(totalPeople * state.shows * 185 + state.shows * 140) // flights + checked gear + local vans
        : Math.round(travelDays * 155 + state.shows * 85); // van rental/insurance + gas/tolls
    const roomsPerNight = Math.ceil(totalPeople / 2);
    const hotelCost = Math.round(travelDays * roomsPerNight * 138);
    const foodPerDiem = Math.round(travelDays * totalPeople * 30);
    const crewPay = crewCount * travelDays * 250;

    const totalExpenses = merchCogs + venueMerchFee + agentCommission + transportCost + hotelCost + foodPerDiem + crewPay;
    const netTourProfit = totalGross - totalExpenses;
    const perMemberTotal = Math.round(netTourProfit / state.members);
    const perMemberPerDay = Math.round(perMemberTotal / Math.max(1, travelDays));

    const tone = perMemberPerDay >= 120 ? 'good' : netTourProfit >= 0 ? 'warn' : 'bad';
    const verdict = netTourProfit < 0
        ? `Tour Loses $${Math.abs(netTourProfit).toLocaleString('en-US')} — Unsustainable Without Cuts or Higher Merch`
        : perMemberPerDay < 100
            ? `Barely Breaks Even ($${perMemberPerDay}/day per Musician — Below Living Wage)`
            : `Healthy Indie Tour ($${perMemberPerDay}/day Net Per Musician)`;

    return {
        travelDays, totalPeople, grossGuarantees, grossMerch, totalGross,
        merchCogs, venueMerchFee, agentCommission, transportCost, hotelCost, foodPerDiem, crewPay,
        totalExpenses, netTourProfit, perMemberTotal, perMemberPerDay, tone, verdict
    };
}

function renderControls() {
    dom.ctrlRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="tCtrlHead" class="panel-title">1. Build Your 12-City Indie Tour Budget</h2>
            <span class="badge badge-slate">All Figures Realistic U.S. Club Benchmarks</span>
        </div>

        <div class="preset-row" role="group" aria-label="Tour presets">
            ${PRESETS.map(p => `
                <button type="button" class="chip-btn" data-preset="${p.id}" aria-pressed="${state.id === p.id ? 'true' : 'false'}">${escapeHtml(p.label)}</button>
            `).join('')}
        </div>

        <div class="tour-form-grid">
            <div>
                <label class="field-label" for="membersSel">Band Members</label>
                <select id="membersSel" class="field-select">
                    ${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${state.members === n ? 'selected' : ''}>${n} Musician${n > 1 ? 's' : ''}</option>`).join('')}
                </select>
            </div>
            <div>
                <label class="field-label" for="guaranteeRange">Club Guarantee / Show: <strong id="guarVal" style="color:var(--accent);">$${state.guarantee.toLocaleString('en-US')}</strong></label>
                <input id="guaranteeRange" type="range" min="300" max="5000" step="100" value="${state.guarantee}" style="width:100%;accent-color:var(--accent);">
            </div>
            <div>
                <label class="field-label" for="merchRange">Merch Sales / Show: <strong id="merchVal" style="color:var(--accent);">$${state.merchPerShow.toLocaleString('en-US')}</strong></label>
                <input id="merchRange" type="range" min="100" max="2500" step="50" value="${state.merchPerShow}" style="width:100%;accent-color:var(--accent);">
            </div>
            <div>
                <label class="field-label" for="merchCutSel">Venue Merch Cut</label>
                <select id="merchCutSel" class="field-select">
                    <option value="0" ${state.merchCutPct === 0 ? 'selected' : ''}>0% (Artist-Friendly Indie Club)</option>
                    <option value="15" ${state.merchCutPct === 15 ? 'selected' : ''}>15% (Mid-Size Venue Cut)</option>
                    <option value="20" ${state.merchCutPct === 20 ? 'selected' : ''}>20% (Corporate Venue Cut)</option>
                    <option value="25" ${state.merchCutPct === 25 ? 'selected' : ''}>25% (Aggressive Room Cut)</option>
                </select>
            </div>
            <div>
                <label class="field-label" for="transportSel">Transport Mode</label>
                <select id="transportSel" class="field-select">
                    <option value="van" ${state.transport === 'van' ? 'selected' : ''}>Tour Van + Gas/Tolls</option>
                    <option value="flights" ${state.transport === 'flights' ? 'selected' : ''}>Fly-Dates + Gear Check</option>
                </select>
            </div>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
                <button type="button" class="chip-btn" data-action="toggle-crew" aria-pressed="${state.hasCrew ? 'true' : 'false'}">Sound Tech ($250/d)</button>
                <button type="button" class="chip-btn" data-action="toggle-agent" aria-pressed="${state.hasAgent ? 'true' : 'false'}">Agent Cut (15%)</button>
            </div>
        </div>
    `;
}

function renderOutput() {
    const t = computeTour();
    const sign = t.netTourProfit < 0 ? '-' : '+';

    dom.outRoot.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="tOutHead" class="panel-title">2. Tour P&amp;L Reality (${state.shows} Shows / ${t.travelDays} Days on the Road)</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;"><strong>Verdict:</strong> ${escapeHtml(t.verdict)}</p>
            </div>
            <button type="button" class="btn-primary" id="copyTourBtn">Copy 12-City Tour P&amp;L</button>
        </div>

        <div class="kpi-4-grid">
            <div class="kpi-box">
                <div class="kpi-lbl">Gross Tour Revenue</div>
                <div class="kpi-val">$${t.totalGross.toLocaleString('en-US')}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">Guarantees $${t.grossGuarantees.toLocaleString('en-US')} + Merch $${t.grossMerch.toLocaleString('en-US')}</div>
            </div>
            <div class="kpi-box">
                <div class="kpi-lbl">Total Tour Expenses</div>
                <div class="kpi-val">$${t.totalExpenses.toLocaleString('en-US')}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">Venue merch cut alone: $${t.venueMerchFee.toLocaleString('en-US')}</div>
            </div>
            <div class="kpi-box ${t.tone}">
                <div class="kpi-lbl">Net Tour Profit / Loss</div>
                <div class="kpi-val">${sign}$${Math.abs(t.netTourProfit).toLocaleString('en-US')}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">Split ${state.members} ways</div>
            </div>
            <div class="kpi-box ${t.tone}">
                <div class="kpi-lbl">Take-Home / Band Member</div>
                <div class="kpi-val">${t.perMemberTotal < 0 ? '-' : ''}$${Math.abs(t.perMemberTotal).toLocaleString('en-US')}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">${t.perMemberPerDay < 0 ? '-' : ''}$${Math.abs(t.perMemberPerDay)}/day on the road</div>
            </div>
        </div>

        <div class="chart-box">
            <canvas id="tourChartCanvas" aria-label="Bar chart breaking down major tour expense categories"></canvas>
        </div>

        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Expense Line Item</th>
                        <th scope="col">Total Tour Cost</th>
                        <th scope="col">Share of Gross</th>
                    </tr>
                </thead>
                <tbody>
                    <tr><td><strong>Transport (Van/Gas or Flights)</strong></td><td>$${t.transportCost.toLocaleString('en-US')}</td><td>${Math.round((t.transportCost / t.totalGross) * 100)}%</td></tr>
                    <tr><td><strong>Hotels (${Math.ceil(t.totalPeople / 2)} rooms &times; ${t.travelDays} nights)</strong></td><td>$${t.hotelCost.toLocaleString('en-US')}</td><td>${Math.round((t.hotelCost / t.totalGross) * 100)}%</td></tr>
                    <tr><td><strong>Merch Production (Shirts/Vinyl COGS)</strong></td><td>$${t.merchCogs.toLocaleString('en-US')}</td><td>${Math.round((t.merchCogs / t.totalGross) * 100)}%</td></tr>
                    <tr><td><strong>Venue Merch Cut (${state.merchCutPct}%)</strong></td><td>$${t.venueMerchFee.toLocaleString('en-US')}</td><td>${Math.round((t.venueMerchFee / t.totalGross) * 100)}%</td></tr>
                    <tr><td><strong>Booking Agent / Mgmt Commission</strong></td><td>$${t.agentCommission.toLocaleString('en-US')}</td><td>${Math.round((t.agentCommission / t.totalGross) * 100)}%</td></tr>
                    <tr><td><strong>Food Per Diems ($30/person/day)</strong></td><td>$${t.foodPerDiem.toLocaleString('en-US')}</td><td>${Math.round((t.foodPerDiem / t.totalGross) * 100)}%</td></tr>
                    ${t.crewPay ? `<tr><td><strong>Sound Engineer / TM Crew</strong></td><td>$${t.crewPay.toLocaleString('en-US')}</td><td>${Math.round((t.crewPay / t.totalGross) * 100)}%</td></tr>` : ''}
                </tbody>
            </table>
        </div>
    `;

    drawChart(t);
}

function drawChart(t) {
    const canvas = document.getElementById('tourChartCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;
    if (chartInstance) chartInstance.destroy();

    chartInstance = new window.Chart(canvas, {
        type: 'bar',
        data: {
            labels: ['Transport', 'Hotels', 'Merch COGS', 'Venue Cut', 'Agent Cut', 'Food', 'Crew'],
            datasets: [{
                label: 'Tour Expense ($ USD)',
                data: [t.transportCost, t.hotelCost, t.merchCogs, t.venueMerchFee, t.agentCommission, t.foodPerDiem, t.crewPay],
                backgroundColor: ['#2563eb', '#0ea5e9', '#64748b', '#dc2626', '#d97706', '#15803d', '#7c3aed'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, title: { display: true, text: 'Where Every Dollar of Indie Tour Revenue Goes ($ USD)' } },
            scales: { y: { beginAtZero: true } }
        }
    });
}

function renderAll() {
    renderControls();
    renderOutput();
}

dom.ctrlRoot.addEventListener('click', (e) => {
    const pBtn = e.target.closest('[data-preset]');
    if (pBtn) {
        const hit = PRESETS.find(p => p.id === pBtn.dataset.preset);
        if (hit) Object.assign(state, hit);
        renderAll();
        return;
    }
    if (e.target.closest('[data-action="toggle-crew"]')) {
        state.hasCrew = !state.hasCrew;
        renderAll();
        return;
    }
    if (e.target.closest('[data-action="toggle-agent"]')) {
        state.hasAgent = !state.hasAgent;
        renderAll();
    }
});

dom.ctrlRoot.addEventListener('change', (e) => {
    if (e.target.id === 'membersSel') state.members = Number(e.target.value);
    if (e.target.id === 'merchCutSel') state.merchCutPct = Number(e.target.value);
    if (e.target.id === 'transportSel') state.transport = e.target.value;
    renderAll();
});

dom.ctrlRoot.addEventListener('input', (e) => {
    if (e.target.id === 'guaranteeRange') {
        state.guarantee = Number(e.target.value);
        const el = document.getElementById('guarVal');
        if (el) el.textContent = `$${state.guarantee.toLocaleString('en-US')}`;
        renderOutput();
        return;
    }
    if (e.target.id === 'merchRange') {
        state.merchPerShow = Number(e.target.value);
        const el = document.getElementById('merchVal');
        if (el) el.textContent = `$${state.merchPerShow.toLocaleString('en-US')}`;
        renderOutput();
    }
});

dom.outRoot.addEventListener('click', async (e) => {
    const btn = e.target.closest('#copyTourBtn');
    if (!btn) return;
    const t = computeTour();
    const text = [
        `INDIE TOUR ECONOMICS P&L (${state.shows} SHOWS / ${state.members} MUSICIANS)`,
        `Gross Revenue: $${t.totalGross.toLocaleString('en-US')} | Total Expenses: $${t.totalExpenses.toLocaleString('en-US')} | Net: ${t.netTourProfit < 0 ? '-' : '+'}$${Math.abs(t.netTourProfit).toLocaleString('en-US')}`,
        `Per Musician Take-Home: ${t.perMemberTotal < 0 ? '-' : ''}$${Math.abs(t.perMemberTotal).toLocaleString('en-US')} (${t.perMemberPerDay}/day)`,
        `Verdict: ${t.verdict}`,
        '(Simulated via cgibsonlab.com/projects/indie-tour-economics/)'
    ].join('\n');
    try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied Tour P&L ✓';
        setTimeout(() => { btn.textContent = 'Copy 12-City Tour P&L'; }, 2200);
    } catch {
        btn.textContent = 'Copy unavailable';
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
