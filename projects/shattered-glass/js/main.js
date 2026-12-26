(function () {
    'use strict';
    const DATA = window.SHATTERED_GLASS_DATA;

    const stageWrap = document.getElementById('stageWrap');
    const sheetEl = document.getElementById('handwrittenSheet');
    const sheetLinesMount = document.getElementById('sheetLines');
    const flashbackEl = document.getElementById('flashbackBurst');
    const glassSvg = document.getElementById('glassSvg');
    const crackPaths = Array.from(document.querySelectorAll('.crack-path'));
    const sunbeamEl = document.getElementById('sunbeamSweep');
    const foreverEcho = document.getElementById('foreverEcho');

    const lbTop = document.getElementById('lbTop');
    const lbBottom = document.getElementById('lbBottom');
    const pbLeft = document.getElementById('pbLeft');
    const pbRight = document.getElementById('pbRight');

    const hudAudio = document.getElementById('hudAudio');
    const hudPacing = document.getElementById('hudPacing');
    const hudLight = document.getElementById('hudLight');
    const hudAspect = document.getElementById('hudAspect');
    const hudWave = document.getElementById('hudWaveBars');

    // Render all 16 letter lines once
    const lineEls = [];
    if (sheetLinesMount) {
        sheetLinesMount.innerHTML = DATA.letterLines.map((line, i) =>
            `<p class="sheet-line" data-line-idx="${i}">${line}</p>`
        ).join('');
        lineEls.push(...sheetLinesMount.querySelectorAll('.sheet-line'));
    }

    // Prepare SVG crack path lengths for smooth scroll drawing
    crackPaths.forEach(path => {
        try {
            const len = path.getTotalLength();
            path.style.strokeDasharray = `${len}`;
            path.style.strokeDashoffset = `${len}`;
            path.dataset.len = String(len);
        } catch (e) {
            path.dataset.len = '400';
        }
    });

    // Build 16 HUD audio wave bars
    const waveBars = [];
    if (hudWave) {
        for (let i = 0; i < 16; i++) {
            const b = document.createElement('span');
            b.className = 'wave-bar';
            hudWave.appendChild(b);
            waveBars.push(b);
        }
    }

    function setFractureProgress(amount) {
        const clamped = window.ScrollCore.clamp(amount, 0, 1);
        crackPaths.forEach((path, idx) => {
            const len = Number(path.dataset.len || 400);
            const stagger = window.ScrollCore.clamp((clamped * 1.35) - (idx * 0.045), 0, 1);
            path.style.strokeDashoffset = String((len * (1 - stagger)).toFixed(1));
        });
        if (glassSvg) {
            glassSvg.classList.toggle('is-cracked', clamped > 0.2);
        }
    }

    function applyBeat(beat) {
        if (!beat) return;
        if (stageWrap) {
            stageWrap.className = `stage-wrap mode-${beat.mode}`;
        }
        if (hudAudio) {
            hudAudio.textContent = beat.audioMode;
            hudAudio.classList.toggle('is-gold', beat.mode === 'flashback' || beat.mode === 'glitter');
        }
        if (hudPacing) hudPacing.textContent = beat.pacing;
        if (hudLight) hudLight.textContent = beat.light;
        if (hudAspect) hudAspect.textContent = beat.aspect;

        if (lbTop) lbTop.style.height = beat.letterbox + 'vh';
        if (lbBottom) lbBottom.style.height = beat.letterbox + 'vh';
        if (pbLeft) pbLeft.style.width = beat.pillarbox + 'vw';
        if (pbRight) pbRight.style.width = beat.pillarbox + 'vw';

        // Reveal handwritten lines progressively up to beat.linesShown
        lineEls.forEach((el, idx) => {
            const isWritten = idx < beat.linesShown;
            const isFocus = idx >= Math.max(0, beat.linesShown - 3) && idx < beat.linesShown;
            el.classList.toggle('is-written', isWritten);
            el.classList.toggle('is-focus', isFocus);
        });

        // Dim letter sheet during full-screen flashback or glitter climax
        if (sheetEl) {
            sheetEl.classList.toggle('is-dimmed', beat.mode === 'flashback');
        }

        // Update HUD waveform bars
        waveBars.forEach((bar, idx) => {
            const active = idx < beat.waveLevel;
            bar.classList.toggle('is-active', active);
            const h = active ? (8 + ((idx * 7) % 14)) : 5;
            bar.style.height = h + 'px';
        });

        // Glitter & Forever echo
        const isGlitter = beat.mode === 'glitter';
        if (glassSvg) glassSvg.classList.toggle('is-glittering', isGlitter);
        if (sunbeamEl) sunbeamEl.classList.toggle('is-lit', isGlitter);
        if (foreverEcho) foreverEcho.classList.toggle('is-visible', isGlitter);
    }

    window.ScrollCore.initEssay({
        slug: 'shattered-glass',
        trackSelector: '#letterTrack',
        onBeatChange(idx) {
            applyBeat(DATA.beats[idx] || DATA.beats[0]);
        },
        onScroll({ beatIndex, beatProgress, reducedMotion }) {
            const beat = DATA.beats[beatIndex] || DATA.beats[0];

            // Subtle sheet scale breath
            if (sheetEl && !reducedMotion && beat.mode !== 'flashback') {
                const zoom = beat.id === 'suspend' ? (1.02 + beatProgress * 0.05) : 1.0;
                sheetEl.style.transform = `scale(${zoom.toFixed(3)})`;
            }

            // Diegetic flashback burst visible across Beat 03
            if (flashbackEl) {
                const showBurst = beat.id === 'ambush' && beatProgress > 0.08 && beatProgress < 0.92;
                flashbackEl.classList.toggle('is-visible', showBurst);
            }

            // Smooth crack spread across Beats 04 -> 05 -> 06
            if (beat.id === 'turn') {
                setFractureProgress(0.15 + beatProgress * 0.25);
            } else if (beat.id === 'shatter') {
                setFractureProgress(0.4 + beatProgress * 0.6);
            } else if (beat.id === 'glitter') {
                setFractureProgress(1.0);
                if (sunbeamEl && !reducedMotion) {
                    const rot = -6 + beatProgress * 16;
                    sunbeamEl.style.transform = `rotate(${rot.toFixed(1)}deg)`;
                }
            } else {
                setFractureProgress(0.0);
            }
        }
    });

    // ========================================================================
    // FINAL SCREEN PAYOFF: THE EDIT & LIGHT BAY
    // ========================================================================
    const bayState = {
        cut: 'real',
        light: 'sunbeam',
        step: 0,
        playing: true
    };

    const previewBay = document.getElementById('previewBay');
    const shotCard = document.getElementById('previewShotCard');
    const shotTag = document.getElementById('previewTag');
    const shotQuote = document.getElementById('previewQuote');
    const pipsRow = document.getElementById('previewPips');
    const bayStatus = document.getElementById('bayStatus');
    const craftReadout = document.getElementById('craftReadout');
    const playToggleBtn = document.getElementById('bayPlayToggle');
    const copyNoteBtn = document.getElementById('copyLetterCraftBtn');

    let bayTimer = null;

    function renderBay() {
        const cutCfg = DATA.cutStructures[bayState.cut];
        const lightCfg = DATA.lightModes[bayState.light];
        const item = cutCfg.sequence[bayState.step % cutCfg.sequence.length];

        if (previewBay) {
            previewBay.classList.toggle('is-sunlit', bayState.light === 'sunbeam');
        }
        if (shotCard) {
            shotCard.className = `preview-shot-card kind-${item.kind}`;
        }
        if (shotTag) shotTag.textContent = item.tag;
        if (shotQuote) shotQuote.textContent = item.text;
        if (bayStatus) bayStatus.textContent = `${cutCfg.label} · ${lightCfg.label}`;
        if (pipsRow) {
            pipsRow.innerHTML = cutCfg.sequence.map((_, i) =>
                `<span class="preview-pip ${i === bayState.step ? 'is-active' : ''}"></span>`
            ).join('');
        }
        if (craftReadout) {
            craftReadout.innerHTML = `<strong>Sound &amp; Structure:</strong> ${cutCfg.note}<br><br><strong>The Glass Metaphor:</strong> ${lightCfg.note}`;
        }
    }

    function restartBayLoop() {
        if (bayTimer) clearInterval(bayTimer);
        if (!bayState.playing) return;
        bayTimer = setInterval(() => {
            const len = DATA.cutStructures[bayState.cut].sequence.length;
            bayState.step = (bayState.step + 1) % len;
            renderBay();
        }, 2800);
    }

    document.querySelectorAll('[data-bay-control]').forEach(btn => {
        btn.addEventListener('click', () => {
            const group = btn.dataset.bayControl;
            bayState[group] = btn.dataset.bayValue;
            if (group === 'cut') bayState.step = 0;
            document.querySelectorAll(`[data-bay-control="${group}"]`).forEach(b => {
                b.setAttribute('aria-pressed', String(b === btn));
            });
            renderBay();
            restartBayLoop();
        });
    });

    if (playToggleBtn) {
        playToggleBtn.addEventListener('click', () => {
            bayState.playing = !bayState.playing;
            playToggleBtn.textContent = bayState.playing ? 'Pause Sequence' : 'Play Sequence';
            restartBayLoop();
        });
    }

    if (copyNoteBtn) {
        copyNoteBtn.addEventListener('click', () => {
            const cutCfg = DATA.cutStructures[bayState.cut];
            const lightCfg = DATA.lightModes[bayState.light];
            const txt = `Shattered Glass Will Glitter — Editing Craft Note\nCut Structure: ${cutCfg.label}\nLight Angle: ${lightCfg.label}\nWhy it works: ${cutCfg.note}\nFrom cgibsonlab.com/projects/shattered-glass/`;
            window.ScrollCore.copyText(txt, copyNoteBtn, 'Craft Note Copied');
        });
    }

    applyBeat(DATA.beats[0]);
    renderBay();
    restartBayLoop();
})();
