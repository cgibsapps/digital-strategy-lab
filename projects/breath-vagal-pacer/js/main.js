(function initBreathApp() {
    'use strict';

    const HB = window.HumanBatteries;
    const PATTERNS = window.BREATH_PATTERNS;
    const MATH = window.BreathMath;

    let profile = HB.loadProfile();
    let patId = profile.lifeStressLevel === 'high' ? 'sigh' : 'sigh';
    let durationSec = 60;
    let chimeOn = false;
    let running = false;
    let rafId = null;
    let startTs = 0;
    let elapsedSec = 0;
    let lastPhaseKey = '';
    let audioCtx = null;

    // Rolling RSA wave buffer (120 samples)
    const BASE_BPM = 72;
    let waveBuf = Array.from({ length: 110 }, () => ({ bpm: BASE_BPM, vagal: false }));

    const patternSeg = document.getElementById('brPatternSeg');
    const durSeg = document.getElementById('brDurSeg');
    const chimeBtn = document.getElementById('brChimeToggle');
    const startBtn = document.getElementById('brStartBtn');
    const useCaseEl = document.getElementById('brPatternUseCase');
    const customGrid = document.getElementById('brCustomGrid');
    const kpiGrid = document.getElementById('brKpiGrid');

    const outerRing = document.getElementById('brOuterRing');
    const innerCore = document.getElementById('brInnerCore');
    const orbTimerText = document.getElementById('brOrbTimerText');
    const phaseLabel = document.getElementById('brPhaseLabel');
    const phaseSub = document.getElementById('brPhaseSub');
    const vagalPill = document.getElementById('brVagalStatePill');
    const waveSvg = document.getElementById('brWaveSvg');

    const cIn = document.getElementById('brCustIn');
    const cEx = document.getElementById('brCustEx');
    const cH1 = document.getElementById('brCustH1');
    const cH2 = document.getElementById('brCustH2');

    function playChime(isExhale) {
        if (!chimeOn) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.value = isExhale ? 261.6 : 329.6; // Gentle C4 / E4 harmonic
            gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.055, audioCtx.currentTime + 0.04);
            gain.gain.exponentialRampToValueAtTime(0.0008, audioCtx.currentTime + 0.42);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.45);
        } catch { /* ignore autoplay restrictions */ }
    }

    function getCurrentPattern() {
        const pat = PATTERNS[patId];
        if (patId === 'custom') {
            pat.phases[0].dur = Number(cIn.value);
            pat.phases[1].dur = Number(cH1.value);
            pat.phases[2].dur = Number(cEx.value);
            pat.phases[3].dur = Number(cH2.value);
        }
        return pat;
    }

    function drawWaveSvg() {
        const W = 520, H = 205;
        const P = { left: 40, right: 14, top: 18, bottom: 26 };
        const pw = W - P.left - P.right;
        const ph = H - P.top - P.bottom;
        const minB = 52, maxB = 90;

        const xAt = i => P.left + (i / (waveBuf.length - 1)) * pw;
        const yAt = b => P.top + ph - ((HB.clamp(b, minB, maxB) - minB) / (maxB - minB)) * ph;

        const yGrid = [55, 65, 75, 85].map(v => `
            <line x1="${P.left}" y1="${yAt(v).toFixed(1)}" x2="${W - P.right}" y2="${yAt(v).toFixed(1)}" stroke="#E6E0D4" stroke-width="1" />
            <text x="${P.left - 6}" y="${(yAt(v) + 3.5).toFixed(1)}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#586069">${v}</text>
        `).join('');

        // Exhale shaded columns
        const bands = [];
        let inV = false, vStart = 0;
        waveBuf.forEach((pt, i) => {
            if (pt.vagal && !inV) { inV = true; vStart = i; }
            else if ((!pt.vagal || i === waveBuf.length - 1) && inV) {
                inV = false;
                const x1 = xAt(vStart), x2 = xAt(i);
                bands.push(`<rect x="${x1.toFixed(1)}" y="${P.top}" width="${Math.max(2, x2 - x1).toFixed(1)}" height="${ph}" fill="rgba(47,111,94,0.16)" />`);
            }
        });

        const path = waveBuf.map((pt, i) => `${i === 0 ? 'M' : 'L'}${xAt(i).toFixed(1)},${yAt(pt.bpm).toFixed(1)}`).join(' ');
        const last = waveBuf[waveBuf.length - 1];

        waveSvg.innerHTML = `
            ${bands.join('')}
            ${yGrid}
            <path d="${path}" fill="none" stroke="#334E68" stroke-width="2.6" stroke-linejoin="round" />
            <circle cx="${xAt(waveBuf.length - 1).toFixed(1)}" cy="${yAt(last.bpm).toFixed(1)}" r="4.8" fill="${last.vagal ? '#2F6F5E' : '#C27D28'}" stroke="#FFFDF9" stroke-width="1.5" />
            <text x="${W - P.right}" y="${H - 7}" text-anchor="end" font-family="IBM Plex Mono, monospace" font-size="9.5" fill="#586069">Modeled BPM: ${last.bpm}</text>
        `;
    }

    function renderStaticInfo() {
        const pat = getCurrentPattern();
        const sum = MATH.summarizePattern(pat);

        patternSeg.querySelectorAll('[data-pat]').forEach(b => {
            b.setAttribute('aria-pressed', b.dataset.pat === patId ? 'true' : 'false');
        });
        durSeg.querySelectorAll('[data-dur]').forEach(b => {
            b.setAttribute('aria-pressed', Number(b.dataset.dur) === durationSec ? 'true' : 'false');
        });

        customGrid.hidden = patId !== 'custom';
        document.getElementById('brCustInVal').textContent = `${Number(cIn.value).toFixed(1)}s`;
        document.getElementById('brCustExVal').textContent = `${Number(cEx.value).toFixed(1)}s`;
        document.getElementById('brCustH1Val').textContent = `${Number(cH1.value).toFixed(1)}s`;
        document.getElementById('brCustH2Val').textContent = `${Number(cH2.value).toFixed(1)}s`;

        useCaseEl.innerHTML = `<strong>${pat.label} (${pat.tag}):</strong> ${pat.useCase}`;

        const kpiTiltClass = sum.tiltTier === 'good' ? 'is-good' : (sum.tiltTier === 'warn' ? 'is-warn' : 'is-indigo');
        kpiGrid.innerHTML = `
            <div class="hb-kpi is-indigo">
                <div class="hb-kpi-label">Breaths / Min</div>
                <div class="hb-kpi-value">${sum.breathsPerMin}</div>
                <div class="hb-kpi-sub">${sum.cycleSec}s full cycle</div>
            </div>
            <div class="hb-kpi ${sum.ratio >= 1.2 ? 'is-good' : (sum.ratio < 0.9 ? 'is-warn' : '')}">
                <div class="hb-kpi-label">Exhale : Inhale</div>
                <div class="hb-kpi-value">${sum.ratio} : 1</div>
                <div class="hb-kpi-sub">${sum.exhaleSec}s out vs. ${sum.inhaleSec}s in</div>
            </div>
            <div class="hb-kpi ${kpiTiltClass}">
                <div class="hb-kpi-label">Autonomic Tilt</div>
                <div class="hb-kpi-value" style="font-size:0.96rem;">${sum.tilt}</div>
                <div class="hb-kpi-sub">${sum.estBpmDrop >= 0 ? `Est. −${sum.estBpmDrop} BPM shift` : 'Alerting cadence'}</div>
            </div>
        `;

        if (!running) {
            orbTimerText.textContent = `${durationSec}s`;
            startBtn.textContent = `Start ${durationSec >= 120 ? `${durationSec / 60}-Minute` : `${durationSec}-Second`} Reset`;
            // Preview 1.5 cycles on the static RSA wave so chart is alive before pressing Start
            waveBuf = [];
            for (let i = 0; i < 110; i++) {
                const t = (i / 109) * Math.max(18, sum.cycleSec * 2.2);
                const s = MATH.sampleAt(t, sum, BASE_BPM);
                waveBuf.push({ bpm: s.bpm, vagal: s.vagalActive });
            }
            drawWaveSvg();
        }
    }

    function stopSession(completed) {
        running = false;
        if (rafId) cancelAnimationFrame(rafId);
        rafId = null;
        lastPhaseKey = '';
        outerRing.setAttribute('r', '56');
        innerCore.setAttribute('r', '34');
        if (completed) {
            phaseLabel.textContent = 'Reset Complete ✓';
            phaseSub.textContent = 'Notice your shoulders and jaw—run another cycle anytime.';
            vagalPill.textContent = 'Session Complete';
            vagalPill.className = 'hb-pill good';
            orbTimerText.textContent = 'Done';
        } else {
            phaseLabel.textContent = 'Paused';
            phaseSub.textContent = 'Tap Start to resume pacing';
            vagalPill.textContent = 'Vagal Brake: Standby';
            vagalPill.className = 'hb-pill indigo';
        }
        startBtn.textContent = `Start ${durationSec >= 120 ? `${durationSec / 60}-Minute` : `${durationSec}-Second`} Reset`;
    }

    let lastBufPushTs = 0;

    function tick(nowTs) {
        if (!running) return;
        elapsedSec = (nowTs - startTs) / 1000;
        const rem = Math.max(0, durationSec - elapsedSec);

        if (rem <= 0.02) {
            stopSession(true);
            return;
        }

        const pat = getCurrentPattern();
        const sum = MATH.summarizePattern(pat);
        const sample = MATH.sampleAt(elapsedSec, sum, BASE_BPM);

        // Animate ring radius (36 -> 98)
        const rOuter = 38 + sample.expansion * 58;
        const rInner = 24 + sample.expansion * 36;
        const ringColor = sample.vagalActive ? '#2F6F5E' : (sample.phase.dir === 'hold' ? '#334E68' : '#C27D28');

        outerRing.setAttribute('r', rOuter.toFixed(1));
        outerRing.setAttribute('stroke', ringColor);
        outerRing.setAttribute('fill', sample.vagalActive ? 'rgba(47,111,94,0.16)' : 'rgba(194,125,40,0.14)');
        innerCore.setAttribute('r', rInner.toFixed(1));
        innerCore.setAttribute('fill', ringColor);
        orbTimerText.textContent = `${Math.ceil(rem)}s`;

        phaseLabel.textContent = sample.phase.label;
        phaseSub.textContent = `${sample.phaseRemaining.toFixed(1)}s left in phase · Cycle ${Math.floor(elapsedSec / sum.cycleSec) + 1}`;

        if (sample.phase.key !== lastPhaseKey) {
            lastPhaseKey = sample.phase.key;
            playChime(sample.vagalActive);
        }

        vagalPill.textContent = sample.vagalActive ? 'Vagal Brake: Engaged (−BPM)' : (sample.phase.dir === 'hold' ? 'Vagal Brake: Steady Hold' : 'Vagal Brake: Lifted (+BPM)');
        vagalPill.className = `hb-pill ${sample.vagalActive ? 'good' : (sample.phase.dir === 'hold' ? 'indigo' : 'warn')}`;

        // Update scrolling wave every ~140ms
        if (nowTs - lastBufPushTs > 140) {
            lastBufPushTs = nowTs;
            waveBuf.shift();
            waveBuf.push({ bpm: sample.bpm, vagal: sample.vagalActive });
            drawWaveSvg();
        }

        rafId = requestAnimationFrame(tick);
    }

    startBtn.addEventListener('click', () => {
        if (running) {
            stopSession(false);
            return;
        }
        running = true;
        startTs = performance.now();
        lastBufPushTs = startTs;
        lastPhaseKey = '';
        startBtn.textContent = 'Stop Reset';
        rafId = requestAnimationFrame(tick);
    });

    patternSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-pat]');
        if (!btn) return;
        patId = btn.dataset.pat;
        if (running) stopSession(false);
        renderStaticInfo();
    });

    durSeg.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-dur]');
        if (!btn) return;
        durationSec = Number(btn.dataset.dur);
        if (running) stopSession(false);
        renderStaticInfo();
    });

    chimeBtn.addEventListener('click', () => {
        chimeOn = !chimeOn;
        chimeBtn.setAttribute('aria-pressed', chimeOn ? 'true' : 'false');
        chimeBtn.textContent = chimeOn ? 'Chime: On' : 'Chime: Off';
        if (chimeOn) playChime(true);
    });

    [cIn, cEx, cH1, cH2].forEach(sl => {
        sl.addEventListener('input', () => {
            if (running) stopSession(false);
            renderStaticInfo();
        });
    });

    document.getElementById('brCopyCardBtn').addEventListener('click', (e) => {
        const pat = getCurrentPattern();
        const sum = MATH.summarizePattern(pat);
        const steps = sum.phases.map(p => `${p.label}: ${p.dur}s`).join(' -> ');
        const txt = [
            `OUR HUMAN BATTERIES — POCKET BREATH RESET (${pat.label})`,
            `Cadence: ${steps} (${sum.breathsPerMin} breaths/min | Exhale:Inhale ${sum.ratio}:1)`,
            `Effect: ${sum.tilt} — ${pat.useCase}`
        ].join('\n');
        HB.copyText(txt, e.currentTarget, 'Reset Card Copied ✓');
    });

    HB.renderProfileBar(document.getElementById('hbProfileMount'), (nextProfile) => {
        profile = nextProfile;
    });

    renderStaticInfo();
})();
