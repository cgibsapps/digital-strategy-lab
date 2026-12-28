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

const DECADES = ['1970s (Vinyl)', '1980s (Cassette)', '1990s (CD Era)', '2000s (iTunes)', '2010s (Early Stream)', '2020s (Peak Stream)'];

const METRICS = {
    introSec: {
        id: 'introSec', label: 'Intro Before Vocals (sec)', unit: 'sec',
        data: [21, 24, 19, 15, 11, 5],
        reality2020s: 5,
        takeaway: 'Intros shrank by roughly 75% from the 1980s (24 sec) to the 2020s (5 sec) so listeners hit the hook before the 30 second skip wall. Some modern tracks still nail that opening spell honestly, like Mariah the Scientist on Sacrifice whose first 30 seconds hook you every single time.'
    },
    lengthSec: {
        id: 'lengthSec', label: 'Average Hit Length (sec)', unit: 'sec',
        data: [232, 250, 261, 242, 224, 189],
        reality2020s: 189,
        takeaway: 'CDs let 1990s hits stretch past 4:20 (261s). Streaming reversed that completely, today\'s average hit sits near 3:09 (189s), boosting repeat replays.'
    },
    albumTracks: {
        id: 'albumTracks', label: 'Avg Major-Album Tracks', unit: 'tracks',
        data: [10, 10, 13, 14, 15, 20],
        reality2020s: 20,
        takeaway: 'Vinyl limited 1970s LPs to ~10 tracks (~40 mins). Under streaming, a 20-track album earns double the paid stream counts per full playthrough.'
    }
};

const state = {
    guesses: { introSec: 12, lengthSec: 215, albumTracks: 14 },
    revealed: true,
    activeMetric: 'introSec'
};

let chartInstance = null;

const dom = {
    guessRoot: document.getElementById('tsGuessRoot'),
    dataRoot: document.getElementById('tsDataRoot')
};

function fmtDuration(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')} (${sec}s)`;
}

function renderGuessPanel() {
    dom.guessRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="tsGuessHead" class="panel-title">1. Guess Today&rsquo;s 2020s Hit Song Averages First</h2>
            <span class="badge badge-blue">Guess &rarr; Reveal Data</span>
        </div>

        <div class="guess-3-grid">
            <div class="g-card">
                <div class="g-top"><label for="gIntro">2020s Intro Length</label><span id="gIntroVal" class="g-val">${state.guesses.introSec} sec</span></div>
                <input id="gIntro" data-g="introSec" type="range" min="2" max="30" step="1" value="${state.guesses.introSec}" style="width:100%;accent-color:var(--accent);">
            </div>
            <div class="g-card">
                <div class="g-top"><label for="gLen">2020s Avg Song Length</label><span id="gLenVal" class="g-val">${fmtDuration(state.guesses.lengthSec)}</span></div>
                <input id="gLen" data-g="lengthSec" type="range" min="140" max="280" step="5" value="${state.guesses.lengthSec}" style="width:100%;accent-color:var(--accent);">
            </div>
            <div class="g-card">
                <div class="g-top"><label for="gTracks">2020s Album Track Count</label><span id="gTracksVal" class="g-val">${state.guesses.albumTracks} tracks</span></div>
                <input id="gTracks" data-g="albumTracks" type="range" min="8" max="28" step="1" value="${state.guesses.albumTracks}" style="width:100%;accent-color:var(--accent);">
            </div>
        </div>

        <div style="display:flex;gap:0.55rem;flex-wrap:wrap;">
            <button type="button" class="btn-primary" data-action="reveal">${state.revealed ? 'Update Chart With My Guesses' : 'Reveal 1970s–2020s Data'}</button>
            <button type="button" class="btn-ghost" data-action="hide">${state.revealed ? 'Hide Data & Guess Fresh' : 'Reset Sliders'}</button>
        </div>
    `;
}

function renderDataPanel() {
    if (!state.revealed) {
        if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
        dom.dataRoot.innerHTML = `
            <div class="panel-title-row">
                <h2 id="tsDataHead" class="panel-title">2. Six Decades of Songwriting Data</h2>
                <span class="badge badge-amber">Hidden Until You Guess</span>
            </div>
            <p style="font-size:0.86rem;color:var(--text-muted);margin:0;">Lock in your three 2020s guesses above, then click <strong>Reveal 1970s&ndash;2020s Data</strong> to compare your intuition against real Billboard era trends.</p>
        `;
        return;
    }

    const active = METRICS[state.activeMetric] || METRICS.introSec;

    dom.dataRoot.innerHTML = `
        <div class="panel-title-row">
            <h2 id="tsDataHead" class="panel-title">2. How Formats &amp; the 30-Second Rule Reshaped Music (1970s&ndash;2020s)</h2>
            <button type="button" class="btn-primary" id="copyTrendBtn">Copy Songwriting Trend Summary</button>
        </div>

        <div class="metric-tabs" role="group" aria-label="Chart metric selector">
            ${Object.values(METRICS).map(m => `
                <button type="button" class="chip-btn" data-metric="${m.id}" aria-pressed="${state.activeMetric === m.id ? 'true' : 'false'}">${escapeHtml(m.label)}</button>
            `).join('')}
        </div>

        <div class="chart-box">
            <canvas id="songChartCanvas" aria-label="Line chart of songwriting trends from the 1970s to 2020s"></canvas>
        </div>

        <div class="insights-3-grid">
            ${Object.values(METRICS).map(m => {
                const g = state.guesses[m.id];
                const diff = g - m.reality2020s;
                const gapTxt = diff === 0 ? 'Spot-on guess!' : diff > 0 ? `You guessed +${diff} higher` : `You guessed ${Math.abs(diff)} lower`;
                return `
                    <article class="ins-card">
                        <span class="badge ${Math.abs(diff) <= 3 ? 'badge-green' : 'badge-amber'}">2020s Reality: ${m.id === 'lengthSec' ? fmtDuration(m.reality2020s) : `${m.reality2020s} ${m.unit}`} (${gapTxt})</span>
                        <h3>${escapeHtml(m.label)}</h3>
                        <p style="margin:0;color:var(--text-muted);">${escapeHtml(m.takeaway)}</p>
                    </article>
                `;
            }).join('')}
        </div>

        <div class="data-table-wrap">
            <table class="data-table">
                <thead>
                    <tr>
                        <th scope="col">Era / Dominant Format</th>
                        <th scope="col">Avg Intro Before Vocals</th>
                        <th scope="col">Avg Hit Song Length</th>
                        <th scope="col">Avg Tracks Per Major Album</th>
                    </tr>
                </thead>
                <tbody>
                    ${DECADES.map((d, i) => `
                        <tr>
                            <td><strong>${escapeHtml(d)}</strong></td>
                            <td>${METRICS.introSec.data[i]} sec</td>
                            <td>${fmtDuration(METRICS.lengthSec.data[i])}</td>
                            <td>${METRICS.albumTracks.data[i]} tracks</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

    drawChart(active);
}

function drawChart(active) {
    const canvas = document.getElementById('songChartCanvas');
    if (!canvas || typeof window.Chart === 'undefined') return;
    if (chartInstance) chartInstance.destroy();

    const guessSeries = DECADES.map((_, i) => (i === DECADES.length - 1 ? state.guesses[active.id] : null));

    chartInstance = new window.Chart(canvas, {
        type: 'line',
        data: {
            labels: DECADES,
            datasets: [
                {
                    label: `Historical Trend: ${active.label}`,
                    data: active.data,
                    borderColor: '#2563eb',
                    backgroundColor: 'rgba(37, 99, 235, 0.12)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.3,
                    pointRadius: 5
                },
                {
                    label: 'Your 2020s Guess',
                    data: guessSeries,
                    borderColor: '#dc2626',
                    backgroundColor: '#dc2626',
                    pointRadius: 8,
                    showLine: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: { y: { beginAtZero: true } }
        }
    });
}

function renderAll() {
    renderGuessPanel();
    renderDataPanel();
}

dom.guessRoot.addEventListener('input', (e) => {
    const key = e.target.dataset?.g;
    if (!key) return;
    state.guesses[key] = Number(e.target.value);
    if (key === 'introSec') document.getElementById('gIntroVal').textContent = `${state.guesses.introSec} sec`;
    if (key === 'lengthSec') document.getElementById('gLenVal').textContent = fmtDuration(state.guesses.lengthSec);
    if (key === 'albumTracks') document.getElementById('gTracksVal').textContent = `${state.guesses.albumTracks} tracks`;
    if (state.revealed) renderDataPanel();
});

dom.guessRoot.addEventListener('click', (e) => {
    if (e.target.closest('[data-action="reveal"]')) {
        state.revealed = true;
        renderAll();
        return;
    }
    if (e.target.closest('[data-action="hide"]')) {
        state.revealed = false;
        state.guesses = { introSec: 12, lengthSec: 215, albumTracks: 14 };
        renderAll();
    }
});

dom.dataRoot.addEventListener('click', async (e) => {
    const mBtn = e.target.closest('[data-metric]');
    if (mBtn && METRICS[mBtn.dataset.metric]) {
        state.activeMetric = mBtn.dataset.metric;
        renderDataPanel();
        return;
    }

    const copyBtn = e.target.closest('#copyTrendBtn');
    if (copyBtn) {
        const text = [
            'THE 30-SECOND RULE, HOW STREAMING CHANGED SONGWRITING (1970s–2020s)',
            '==================================================',
            `• Intro Before Vocals: 24 sec (1980s) -> ~5 sec (2020s) [Your guess: ${state.guesses.introSec}s]`,
            `• Average Hit Length: 4:21 (1990s CD era) -> 3:09 (2020s) [Your guess: ${fmtDuration(state.guesses.lengthSec)}]`,
            `• Tracks Per Major Album: 10 (1970s vinyl) -> ~20 (2020s streaming) [Your guess: ${state.guesses.albumTracks}]`,
            'Why: Platforms pay $0 if a listener skips before 0:30, pushing chorus-first hooks and shorter, replayable tracks.',
            '(Explored at cgibsonlab.com/projects/thirty-second-rule/)'
        ].join('\n');
        try {
            await navigator.clipboard.writeText(text);
            copyBtn.textContent = 'Copied Summary ✓';
            setTimeout(() => { copyBtn.textContent = 'Copy Songwriting Trend Summary'; }, 2200);
        } catch {
            copyBtn.textContent = 'Copy unavailable';
        }
    }
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', renderAll, { once: true });
} else {
    renderAll();
}
