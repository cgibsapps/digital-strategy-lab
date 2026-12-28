import { STREAMING_PLATFORMS } from './data/platformsData.js';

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

const state = {
    platformId: 'spotify',
    hoursPerMonth: 35,
    indieSharePct: 65,
    poolModel: 'prorata' // 'prorata' | 'usercentric'
};

let chartInstance = null;

const dom = {
    ctrlRoot: document.getElementById('spCtrlRoot'),
    outRoot: document.getElementById('spOutRoot')
};

function computeModel() {
    const plat = STREAMING_PLATFORMS[state.platformId] || STREAMING_PLATFORMS.spotify;
    const totalStreams = Math.round(state.hoursPerMonth * 17.5); // ~3.4 min avg song
    const platformKeeps = plat.subPrice * (plat.platformCutPct / 100);
    const royaltyPool = plat.subPrice - platformKeeps;

    // Pro-rata: heavy listeners & platform-wide superstar stream share pull ~78% of the pool to top 1% acts
    // User-centric: your royaltyPool divides strictly by YOUR indieSharePct!
    const indieFactor = state.indieSharePct / 100;
    let toYourIndie, toSuperstarsAndOthers;
    if (state.poolModel === 'usercentric') {
        toYourIndie = royaltyPool * indieFactor;
        toSuperstarsAndOthers = royaltyPool * (1 - indieFactor);
    } else {
        // Under pro-rata, your listening share is diluted by global superstar volume
        toYourIndie = Math.min(royaltyPool * 0.45, totalStreams * indieFactor * plat.avgPerStream);
        toSuperstarsAndOthers = Math.max(0, royaltyPool - toYourIndie);
    }

    const favArtistStreams = Math.max(1, Math.round(totalStreams * 0.12)); // ~12% of your plays go to your #1 artist
    const favArtistMonthlyPay = state.poolModel === 'usercentric'
        ? royaltyPool * 0.12
        : favArtistStreams * plat.avgPerStream;

    const streamsForBandcamp = Math.ceil(8.50 / plat.avgPerStream); // $10 Bandcamp album (~$8.50 net to indie artist)
    const streamsForShirt = Math.ceil(20.00 / plat.avgPerStream); // $30 merch tee (~$20 net)
    const streamsForVinyl = Math.ceil(16.00 / plat.avgPerStream); // $28 vinyl LP (~$16 net after pressing)

    return {
        plat,
        totalStreams,
        platformKeeps,
        royaltyPool,
        toYourIndie,
        toSuperstarsAndOthers,
        favArtistStreams,
        favArtistMonthlyPay,
        streamsForBandcamp,
        streamsForShirt,
        streamsForVinyl
    };
}

function renderControls() {
    dom.ctrlRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="spCtrlHead" class="panel-title">1. Pick Your Streaming Platform, Listening Habits &amp; Payout Pool</h2>
            <div style="display:flex;gap:0.45rem;flex-wrap:wrap;" role="group" aria-label="Payout pool model">
                <button type="button" class="chip-btn" data-pool="prorata" aria-pressed="${state.poolModel === 'prorata' ? 'true' : 'false'}">Pro-Rata Pool (Reality Today)</button>
                <button type="button" class="chip-btn" data-pool="usercentric" aria-pressed="${state.poolModel === 'usercentric' ? 'true' : 'false'}">User-Centric (What If?)</button>
            </div>
        </div>

        <div class="platform-pills" role="group" aria-label="Streaming platform">
            ${Object.values(STREAMING_PLATFORMS).map(p => `
                <button type="button" class="chip-btn" data-plat="${escapeHtml(p.id)}" aria-pressed="${state.platformId === p.id ? 'true' : 'false'}">${escapeHtml(p.label)}</button>
            `).join('')}
        </div>

        <div class="sp-grid">
            <div>
                <label class="field-label" for="hrsRange">Monthly Listening: <strong id="hrsVal" style="color:var(--accent);">${state.hoursPerMonth} hrs/mo (~${Math.round(state.hoursPerMonth * 17.5)} streams)</strong></label>
                <input id="hrsRange" type="range" min="5" max="120" step="5" value="${state.hoursPerMonth}" style="width:100%;accent-color:var(--accent);">
            </div>
            <div>
                <label class="field-label" for="indieRange">Your Indie / Mid-Tier Share: <strong id="indieVal" style="color:var(--accent);">${state.indieSharePct}%</strong></label>
                <input id="indieRange" type="range" min="10" max="100" step="5" value="${state.indieSharePct}" style="width:100%;accent-color:var(--accent);">
            </div>
            <div style="font-size:0.78rem;color:var(--text-muted);padding-bottom:0.25rem;">
                ${escapeHtml(STREAMING_PLATFORMS[state.platformId].note)}
            </div>
        </div>
    `;
}

function renderOutput() {
    const m = computeModel();

    dom.outRoot.innerHTML = `
        <div class="panel-title-row">
            <div>
                <h2 id="spOutHead" class="panel-title">2. Where Your $${m.plat.subPrice.toFixed(2)} Subscription Actually Goes (${state.poolModel === 'prorata' ? 'Pro-Rata Pool' : 'User-Centric Model'})</h2>
                <p style="font-size:0.79rem;color:var(--text-muted);margin:0.15rem 0 0;">Estimated avg payout on ${escapeHtml(m.plat.label.split(' ')[0])}: <strong>$${m.plat.avgPerStream.toFixed(4)} / stream</strong>.</p>
            </div>
            <button type="button" class="btn-primary" id="copyStreamBtn">Copy Streaming Math Summary</button>
        </div>

        <div class="kpi-4-grid">
            <div class="kpi-box">
                <div class="kpi-lbl">Platform Keeps (~${m.plat.platformCutPct}%)</div>
                <div class="kpi-val">$${m.platformKeeps.toFixed(2)}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">Hosting, apps &amp; margin</div>
            </div>
            <div class="kpi-box ${state.poolModel === 'usercentric' ? 'good' : 'warn'}">
                <div class="kpi-lbl">Reaches Your Indie Artists</div>
                <div class="kpi-val">$${m.toYourIndie.toFixed(2)}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">${state.poolModel === 'prorata' ? 'Diluted by global pro-rata pool' : '100% matched to your actual plays!'}</div>
            </div>
            <div class="kpi-box">
                <div class="kpi-lbl">Superstars / Rest of Pool</div>
                <div class="kpi-val">$${m.toSuperstarsAndOthers.toFixed(2)}</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">Even if you rarely stream them</div>
            </div>
            <div class="kpi-box good">
                <div class="kpi-lbl">Your #1 Favorite Artist Gets</div>
                <div class="kpi-val">$${m.favArtistMonthlyPay.toFixed(2)}/mo</div>
                <div style="font-size:0.72rem;color:var(--text-muted);">From ~${m.favArtistStreams} plays this month</div>
            </div>
        </div>

        <span class="field-label">Direct Support Reality Check: How Many Streams Equal One Direct Purchase?</span>
        <div class="equiv-grid">
            <article class="equiv-card">
                <span class="badge badge-blue">$10 Bandcamp Album (~$8.50 net)</span>
                <div class="equiv-num">${m.streamsForBandcamp.toLocaleString('en-US')} streams</div>
                <div style="font-size:0.77rem;color:#cbd5e1;">Buying one $10 digital album pays an indie artist the same as streaming a 10-track LP <strong>${Math.round(m.streamsForBandcamp / 10)} full times</strong>.</div>
            </article>
            <article class="equiv-card">
                <span class="badge badge-green">$30 Merch T-Shirt (~$20 net)</span>
                <div class="equiv-num">${m.streamsForShirt.toLocaleString('en-US')} streams</div>
                <div style="font-size:0.77rem;color:#cbd5e1;">One tour shirt at the merch table beats <strong>${Math.round(m.streamsForShirt / Math.max(1, m.favArtistStreams))} months</strong> of heavy personal streaming.</div>
            </article>
            <article class="equiv-card">
                <span class="badge badge-amber">$28 Vinyl LP (~$16 net &bull; Zero Guilt Splurge)</span>
                <div class="equiv-num">${m.streamsForVinyl.toLocaleString('en-US')} streams</div>
                <div style="font-size:0.77rem;color:#cbd5e1;">One record purchase generates immediate cash flow to fund studio time or tour gas.</div>
            </article>
        </div>

        <div class="chart-box">
            <canvas id="spChartCanvas" aria-label="Bar chart breaking down your monthly subscription dollars between platform cut, your indie artists, and the global superstar pool"></canvas>
        </div>

        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Platform</th>
                        <th scope="col">Est. Rate / Stream</th>
                        <th scope="col">Streams for $10 Bandcamp ($8.50 net)</th>
                        <th scope="col">Streams for $30 Shirt ($20 net)</th>
                    </tr>
                </thead>
                <tbody>
                    ${Object.values(STREAMING_PLATFORMS).map(p => `
                        <tr style="${p.id === state.platformId ? 'background:#eff6ff;' : ''}">
                            <td><strong>${escapeHtml(p.label)}</strong></td>
                            <td>$${p.avgPerStream.toFixed(4)}</td>
                            <td>${Math.ceil(8.5 / p.avgPerStream).toLocaleString('en-US')}</td>
                            <td>${Math.ceil(20 / p.avgPerStream).toLocaleString('en-US')}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

    drawChart(m);
}

function drawChart(m) {
    const canvas = document.getElementById('spChartCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;
    if (chartInstance) chartInstance.destroy();

    chartInstance = new window.Chart(canvas, {
        type: 'bar',
        data: {
            labels: ['Platform Cut (~30%)', 'Your Indie / Mid-Tier Artists', 'Global Superstar / Other Pool'],
            datasets: [{
                label: 'Dollars From Your Monthly Subscription ($)',
                data: [Number(m.platformKeeps.toFixed(2)), Number(m.toYourIndie.toFixed(2)), Number(m.toSuperstarsAndOthers.toFixed(2))],
                backgroundColor: ['#64748b', '#15803d', '#2563eb'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, title: { display: true, text: `Where Your $${m.plat.subPrice.toFixed(2)} Monthly Fee Goes (${state.poolModel === 'prorata' ? 'Pro-Rata' : 'User-Centric'})` } },
            scales: { y: { beginAtZero: true, max: Math.ceil(m.plat.subPrice) } }
        }
    });
}

function renderAll() {
    renderControls();
    renderOutput();
}

dom.ctrlRoot.addEventListener('click', (e) => {
    const pBtn = e.target.closest('[data-plat]');
    if (pBtn && STREAMING_PLATFORMS[pBtn.dataset.plat]) {
        state.platformId = pBtn.dataset.plat;
        renderAll();
        return;
    }
    const poolBtn = e.target.closest('[data-pool]');
    if (poolBtn) {
        state.poolModel = poolBtn.dataset.pool;
        renderAll();
    }
});

dom.ctrlRoot.addEventListener('input', (e) => {
    if (e.target.id === 'hrsRange') {
        state.hoursPerMonth = Number(e.target.value);
        const el = document.getElementById('hrsVal');
        if (el) el.textContent = `${state.hoursPerMonth} hrs/mo (~${Math.round(state.hoursPerMonth * 17.5)} streams)`;
        renderOutput();
        return;
    }
    if (e.target.id === 'indieRange') {
        state.indieSharePct = Number(e.target.value);
        const el = document.getElementById('indieVal');
        if (el) el.textContent = `${state.indieSharePct}%`;
        renderOutput();
    }
});

dom.outRoot.addEventListener('click', async (e) => {
    const btn = e.target.closest('#copyStreamBtn');
    if (!btn) return;
    const m = computeModel();
    const text = [
        `WHERE DOES YOUR $${m.plat.subPrice.toFixed(2)} GO? — ${m.plat.label.toUpperCase()}`,
        `Model: ${state.poolModel === 'prorata' ? 'Pro-Rata Pool' : 'User-Centric'} | Listening: ${state.hoursPerMonth} hrs/mo (${m.totalStreams} streams) | Indie Share: ${state.indieSharePct}%`,
        '==================================================',
        `• Platform Keeps: $${m.platformKeeps.toFixed(2)}`,
        `• Reaches Your Indie Artists: $${m.toYourIndie.toFixed(2)}`,
        `• Flows to Superstars / Rest of Pool: $${m.toSuperstarsAndOthers.toFixed(2)}`,
        `• Direct Support Equivalents: 1 $10 Bandcamp Album = ${m.streamsForBandcamp.toLocaleString('en-US')} streams | 1 $30 Merch Shirt = ${m.streamsForShirt.toLocaleString('en-US')} streams`,
        '(Calculated via cgibsonlab.com/projects/streaming-payout-calc/)'
    ].join('\n');
    try {
        await navigator.clipboard.writeText(text);
        btn.textContent = 'Copied Math Summary ✓';
        setTimeout(() => { btn.textContent = 'Copy Streaming Math Summary'; }, 2200);
    } catch {
        btn.textContent = 'Copy unavailable';
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
