(function initUltradianApp() {
    'use strict';

    const HB = window.HumanBatteries;
    const DATA = window.ULTRADIAN_PRESETS;
    const MATH = window.UltradianMath;

    let profile = HB.loadProfile();
    let workMin = 90;
    let breakMin = 20;
    let breakQuality = 'offline';
    let taskDepth = 'deep';
    let lastSim = null;

    // Timer state
    let timerRunning = false;
    let timerInBreak = false;
    let timerRemSec = workMin * 60;
    let demoSpeed = false;
    let timerHandle = null;

    const workSlider = document.getElementById('ultWorkSlider');
    const breakSlider = document.getElementById('ultBreakSlider');
    const workVal = document.getElementById('ultWorkVal');
    const breakVal = document.getElementById('ultBreakVal');
    const breakSeg = document.getElementById('ultBreakSeg');
    const depthSeg = document.getElementById('ultDepthSeg');
    const breakExamples = document.getElementById('ultBreakExamples');
    const kpiGrid = document.getElementById('ultKpiGrid');
    const chartSvg = document.getElementById('ultChartSvg');
    const verdictBox = document.getElementById('ultVerdictBox');
    const timerClock = document.getElementById('ultTimerClock');
    const timerPhase = document.getElementById('ultTimerPhase');
    const timerStartBtn = document.getElementById('ultTimerStartBtn');
    const timerSpeedBtn = document.getElementById('ultTimerSpeedBtn');

    function formatClock(sec) {
        const s = Math.max(0, Math.floor(sec));
        const m = Math.floor(s / 60);
        const r = s % 60;
        return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
    }

    function resetTimer() {
        timerRunning = false;
        timerInBreak = false;
        if (timerHandle) clearInterval(timerHandle);
        timerHandle = null;
        timerRemSec = workMin * 60;
        timerClock.textContent = formatClock(timerRemSec);
        timerPhase.textContent = `Wave 1 • ${workMin}m Focus Ready`;
        timerStartBtn.textContent = 'Start Wave';
    }

    function renderChart(sim) {
        const W = 760, H = 285;
        const P = { left: 48, right: 22, top: 22, bottom: 38 };
        const pw = W - P.left - P.right;
        const ph = H - P.top - P.bottom;
        const xAt = t => P.left + (t / 360) * pw;
        const yAt = v => P.top + ph - (v / 100) * ph;

        // Break shaded bands
        const breakRects = [];
        let inB = false, bStart = 0;
        sim.activeRun.points.forEach((pt, idx) => {
            if (pt.inBreak && !inB) { inB = true; bStart = pt.t; }
            else if ((!pt.inBreak || idx === sim.activeRun.points.length - 1) && inB) {
                inB = false;
                const x1 = xAt(bStart), x2 = xAt(pt.t);
                breakRects.push(`<rect x="${x1.toFixed(1)}" y="${P.top}" width="${Math.max(2, x2 - x1).toFixed(1)}" height="${ph}" fill="rgba(51,78,104,0.10)" />`);
            }
        });

        const yGrid = [0, 25, 50, 75, 100].map(v => `
            <line x1="${P.left}" y1="${yAt(v)}" x2="${W - P.right}" y2="${yAt(v)}" stroke="#E6E0D4" stroke-width="1" />
            <text x="${P.left - 8}" y="${yAt(v) + 4}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">${v}%</text>
        `).join('');

        const xTicks = [0, 60, 120, 180, 240, 300, 360].map(t => `
            <line x1="${xAt(t)}" y1="${P.top}" x2="${xAt(t)}" y2="${P.top + ph}" stroke="#EFEAE0" stroke-width="1" />
            <text x="${xAt(t)}" y="${H - 14}" text-anchor="middle" font-family="IBM Plex Mono, monospace" font-size="10" fill="#586069">Hr ${t / 60}</text>
        `).join('');

        const offPath = sim.offlineRun.points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xAt(pt.t).toFixed(1)},${yAt(pt.reserve).toFixed(1)}`).join(' ');
        const fakePath = sim.fakeRun.points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xAt(pt.t).toFixed(1)},${yAt(pt.reserve).toFixed(1)}`).join(' ');
        const actPath = sim.activeRun.points.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xAt(pt.t).toFixed(1)},${yAt(pt.reserve).toFixed(1)}`).join(' ');

        const offWidth = breakQuality === 'offline' ? 3 : 2;
        const fakeWidth = breakQuality === 'fake' ? 3 : 2;

        chartSvg.innerHTML = `
            ${breakRects.join('')}
            ${yGrid}
            ${xTicks}
            <path d="${offPath}" fill="none" stroke="#2F6F5E" stroke-width="${offWidth}" opacity="${breakQuality === 'offline' ? 1 : 0.72}" />
            <path d="${fakePath}" fill="none" stroke="#B84A39" stroke-width="${fakeWidth}" stroke-dasharray="${breakQuality === 'fake' ? '' : '6,4'}" opacity="${breakQuality === 'fake' ? 1 : 0.78}" />
            ${breakQuality === 'mixed' ? `<path d="${actPath}" fill="none" stroke="#C27D28" stroke-width="2.8" />` : ''}
            <circle cx="${xAt(360)}" cy="${yAt(sim.offlineRun.endBattery)}" r="4.5" fill="#2F6F5E" />
            <circle cx="${xAt(360)}" cy="${yAt(sim.fakeRun.endBattery)}" r="4.5" fill="#B84A39" />
        `;
    }

    function renderAll() {
        workSlider.value = workMin;
        breakSlider.value = breakMin;
        workVal.textContent = `${workMin} min`;
        breakVal.textContent = `${breakMin} min`;
        breakExamples.textContent = DATA.breakTypes[breakQuality].examples;

        breakSeg.querySelectorAll('[data-bt]').forEach(b => {
            b.setAttribute('aria-pressed', b.dataset.bt === breakQuality ? 'true' : 'false');
        });
        depthSeg.querySelectorAll('[data-depth]').forEach(b => {
            b.setAttribute('aria-pressed', b.dataset.depth === taskDepth ? 'true' : 'false');
        });

        const sim = MATH.simulateDay(workMin, breakMin, breakQuality, taskDepth, DATA.breakTypes);
        lastSim = sim;

        const batClass = sim.activeRun.endBattery >= 62 ? 'is-good' : (sim.activeRun.endBattery >= 42 ? 'is-warn' : 'is-bad');
        kpiGrid.innerHTML = `
            <div class="hb-kpi is-good">
                <div class="hb-kpi-label">Deep-Output Earned</div>
                <div class="hb-kpi-value">${sim.activeRun.deepOutputHrs} hrs</div>
                <div class="hb-kpi-sub">Out of 6-hour block</div>
            </div>
            <div class="hb-kpi ${batClass}">
                <div class="hb-kpi-label">End Brain Battery</div>
                <div class="hb-kpi-value">${sim.activeRun.endBattery}%</div>
                <div class="hb-kpi-sub">Remaining reserve at Hr 6</div>
            </div>
            <div class="hb-kpi is-warn">
                <div class="hb-kpi-label">Phone-Scroll Tax</div>
                <div class="hb-kpi-value">&minus;${Math.max(0, sim.hoursDelta)} hrs</div>
                <div class="hb-kpi-sub">${Math.max(0, sim.batteryDelta)}% battery lost to Fake Rest</div>
            </div>
            <div class="hb-kpi is-indigo">
                <div class="hb-kpi-label">Context Re-Ramp</div>
                <div class="hb-kpi-value">${sim.activeRun.residueLostMin} min</div>
                <div class="hb-kpi-sub">Switching residue across ${sim.activeRun.cycles} waves</div>
            </div>
        `;

        renderChart(sim);

        verdictBox.className = `hb-verdict ${sim.verdictTier === 'bad' ? 'is-bad' : (sim.verdictTier === 'warn' ? 'is-warn' : '')}`;
        verdictBox.innerHTML = `<strong>${sim.verdictTitle}</strong><p>${sim.verdictBody}</p>`;

        if (!timerRunning) resetTimer();
    }

    document.getElementById('ultCadenceBtns').addEventListener('click', (e) => {
        const btn = e.target.closest('[data-cadence]');
        if (!btn) return;
        const c = DATA.cadences[btn.dataset.cadence];
        if (!c) return;
        workMin = c.workMin;
        breakMin = c.breakMin;
        document.querySelectorAll('#ultCadenceBtns [data-cadence]').forEach(b => {
            b.classList.toggle('primary', b === btn);
            b.classList.toggle('subtle', b !== btn);
        });
        renderAll();
    });

    workSlider.addEventListener('input', () => { workMin = Number(workSlider.value); renderAll(); });
    breakSlider.addEventListener('input', () => { breakMin = Number(breakSlider.value); renderAll(); });

    breakSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-bt]');
        if (!btn) return;
        breakQuality = btn.dataset.bt;
        renderAll();
    });

    depthSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-depth]');
        if (!btn) return;
        taskDepth = btn.dataset.depth;
        renderAll();
    });

    // Live Wave Timer
    timerStartBtn.addEventListener('click', () => {
        if (timerRunning) {
            timerRunning = false;
            clearInterval(timerHandle);
            timerHandle = null;
            timerStartBtn.textContent = 'Resume';
            return;
        }
        timerRunning = true;
        timerStartBtn.textContent = 'Pause';
        timerPhase.textContent = timerInBreak ? 'Offline Reset Break' : 'Deep Focus Wave Active';
        timerHandle = setInterval(() => {
            timerRemSec -= demoSpeed ? 60 : 1;
            if (timerRemSec <= 0) {
                timerInBreak = !timerInBreak;
                timerRemSec = (timerInBreak ? breakMin : workMin) * 60;
                timerPhase.textContent = timerInBreak ? 'Break! Step Away From Screens' : 'Next Focus Wave Active';
            }
            timerClock.textContent = formatClock(timerRemSec);
        }, 1000);
    });

    timerSpeedBtn.addEventListener('click', () => {
        demoSpeed = !demoSpeed;
        timerSpeedBtn.setAttribute('aria-pressed', demoSpeed ? 'true' : 'false');
        timerSpeedBtn.classList.toggle('amber', demoSpeed);
        timerSpeedBtn.classList.toggle('subtle', !demoSpeed);
    });

    document.getElementById('ultTimerResetBtn').addEventListener('click', resetTimer);

    document.getElementById('ultExportIcsBtn').addEventListener('click', () => {
        const start1 = profile.wakeTimeMin + 120; // 2h after wake
        const start2 = start1 + workMin + breakMin;
        HB.downloadICS([
            {
                title: `Ultradian Focus Wave 1 (${workMin}m)`,
                description: `Followed by ${breakMin}m true offline rest (no phone/inbox). Generated by Our Human Batteries.`,
                startHour: Math.floor(start1 / 60),
                startMin: start1 % 60,
                durationMin: workMin,
                rrule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR'
            },
            {
                title: `Ultradian Focus Wave 2 (${workMin}m)`,
                description: `Second deep block after offline reset. Generated by Our Human Batteries.`,
                startHour: Math.floor(start2 / 60),
                startMin: start2 % 60,
                durationMin: workMin,
                rrule: 'FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR'
            }
        ], 'ultradian-focus-waves.ics');
    });

    document.getElementById('ultCopyBtn').addEventListener('click', (e) => {
        if (!lastSim) return;
        const txt = [
            'OUR HUMAN BATTERIES — ULTRADIAN FOCUS CADENCE',
            `Wave: ${workMin} min work / ${breakMin} min break (${DATA.breakTypes[breakQuality].label})`,
            `Task Type: ${taskDepth === 'deep' ? 'Deep Analytical / Creative' : 'Modular Admin'}`,
            `Projected Deep Output (6h): ${lastSim.activeRun.deepOutputHrs} hrs | End Battery: ${lastSim.activeRun.endBattery}%`,
            `Phone-Scroll "Fake Rest" Cost: -${Math.max(0, lastSim.hoursDelta)} hrs deep output`,
            `Break Protocol: ${DATA.breakTypes.offline.examples}`
        ].join('\n');
        HB.copyText(txt, e.currentTarget, 'Cadence Copied ✓');
    });

    HB.renderProfileBar(document.getElementById('hbProfileMount'), (nextProfile) => {
        profile = nextProfile;
    });

    renderAll();
})();
