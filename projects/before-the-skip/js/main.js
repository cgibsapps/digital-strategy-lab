(function () {
    'use strict';
    const DATA = window.ESSAY_04_DATA;

    const canvas = document.getElementById('waveCanvas');
    const ctx = canvas ? canvas.getContext('2d') : null;
    const eraEl = document.getElementById('studioEra');
    const titleEl = document.getElementById('studioTitle');
    const introStat = document.getElementById('statIntro');
    const playStat = document.getElementById('statPlayhead');
    const rangeStat = document.getElementById('statRange');
    const captionEl = document.getElementById('studioCaption');
    const syncBadge = document.getElementById('syncBadge');

    // Synced YouTube IFrame Player for Mike Posner's "Perfect"
    const ytShell = document.getElementById('ytFrameShell');
    const heroPlayBtn = document.getElementById('heroPlaySongBtn');
    const dockPlayBtn = document.getElementById('dockPlaySongBtn');
    const dockRestartBtn = document.getElementById('dockRestartBtn');
    const dockStatus = document.getElementById('dockStatus');

    let ytPlayer = null;
    let ytReady = false;
    let ytPlaying = false;
    let ytApiRequested = false;
    let liveTrackSec = 0;
    let pollRafId = null;

    let currentStage = DATA.stages[0];
    let currentLocalProgress = 0;

    function formatClock(totalSeconds) {
        const s = Math.max(0, Math.floor(totalSeconds));
        const mins = Math.floor(s / 60);
        const secs = String(s % 60).padStart(2, '0');
        return `${mins}:${secs}`;
    }

    function updateSongButtons() {
        const label = ytPlaying ? 'Pause "Perfect"' : 'Play "Perfect" & Scroll';
        if (dockPlayBtn) dockPlayBtn.textContent = label;
        if (heroPlayBtn) heroPlayBtn.textContent = ytPlaying ? 'Pause "Perfect" Audio' : 'Play "Perfect" & Start Scrolling';
        if (syncBadge) {
            syncBadge.textContent = ytPlaying ? 'LIVE AUDIO SYNCED' : 'SCROLL PLAYHEAD';
            syncBadge.classList.toggle('is-live', ytPlaying);
        }
    }

    function ensureYouTubePlayer(autoPlayOnReady) {
        if (ytShell) ytShell.classList.add('is-open');

        if (ytPlayer && ytReady) {
            if (autoPlayOnReady) {
                ytPlayer.playVideo();
            }
            return;
        }

        if (dockStatus) dockStatus.textContent = 'Loading official YouTube audio...';

        function createPlayer() {
            if (ytPlayer || !window.YT || !window.YT.Player) return;
            ytPlayer = new window.YT.Player('ytPerfectPlayer', {
                videoId: DATA.youtubeId,
                playerVars: {
                    autoplay: autoPlayOnReady ? 1 : 0,
                    controls: 1,
                    rel: 0,
                    modestbranding: 1,
                    playsinline: 1
                },
                events: {
                    onReady() {
                        ytReady = true;
                        if (dockStatus) dockStatus.textContent = 'Ready — playhead locks to live song time';
                        if (autoPlayOnReady) {
                            ytPlayer.playVideo();
                        }
                    },
                    onStateChange(ev) {
                        const YTState = window.YT.PlayerState;
                        ytPlaying = (ev.data === YTState.PLAYING);
                        updateSongButtons();
                        if (ytPlaying) {
                            if (dockStatus) dockStatus.textContent = 'Playing — watch the playhead cross the 0:30 cliff';
                            startLivePoll();
                        } else {
                            if (dockStatus) dockStatus.textContent = 'Paused — resume anytime or keep scrolling';
                        }
                    },
                    onError() {
                        if (dockStatus) dockStatus.textContent = 'Embed blocked on this network — use "Open on YouTube" or scroll synth';
                    }
                }
            });
        }

        if (window.YT && window.YT.Player) {
            createPlayer();
            return;
        }

        const prevCb = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = function () {
            if (typeof prevCb === 'function') prevCb();
            createPlayer();
        };

        if (!ytApiRequested) {
            ytApiRequested = true;
            const tag = document.createElement('script');
            tag.src = 'https://www.youtube.com/iframe_api';
            tag.async = true;
            document.head.appendChild(tag);
        }
    }

    function startLivePoll() {
        if (pollRafId) cancelAnimationFrame(pollRafId);
        function tick() {
            if (!ytPlaying || !ytPlayer || typeof ytPlayer.getCurrentTime !== 'function') {
                pollRafId = null;
                return;
            }
            liveTrackSec = ytPlayer.getCurrentTime() || 0;
            drawWaveform(currentStage, currentLocalProgress);
            pollRafId = requestAnimationFrame(tick);
        }
        pollRafId = requestAnimationFrame(tick);
    }

    function togglePerfectAudio(scrollToStage) {
        if (ytPlayer && ytReady) {
            if (ytPlaying) {
                ytPlayer.pauseVideo();
            } else {
                ytPlayer.playVideo();
            }
        } else {
            ensureYouTubePlayer(true);
        }
        if (scrollToStage) {
            const track = document.getElementById('waveTrack');
            if (track) track.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    }

    if (heroPlayBtn) heroPlayBtn.addEventListener('click', () => togglePerfectAudio(true));
    if (dockPlayBtn) dockPlayBtn.addEventListener('click', () => togglePerfectAudio(false));
    if (dockRestartBtn) {
        dockRestartBtn.addEventListener('click', () => {
            if (ytPlayer && ytReady) {
                ytPlayer.seekTo(0, true);
                ytPlayer.playVideo();
            } else {
                ensureYouTubePlayer(true);
            }
        });
    }

    function drawWaveform(stage, localT) {
        if (!canvas || !ctx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = canvas.clientWidth || 640;
        const h = canvas.clientHeight || 215;
        if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
        }
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const totalSec = (stage.mode === 'perfect' || ytPlaying) ? 90 : 60;
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        for (let s = 10; s < totalSec; s += 10) {
            const x = (s / totalSec) * w;
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, h);
            ctx.stroke();
        }

        // 0:30 Payout Cliff Crimson Wall
        const cliffX = (30 / totalSec) * w;
        ctx.fillStyle = 'rgba(214, 61, 47, 0.11)';
        ctx.fillRect(0, 0, cliffX, h);
        ctx.strokeStyle = '#D63D2F';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 4]);
        ctx.beginPath();
        ctx.moveTo(cliffX, 0);
        ctx.lineTo(cliffX, h);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = '#FF867A';
        ctx.font = '600 10px "IBM Plex Mono", monospace';
        ctx.fillText('0:30 PAYOUT CLIFF', Math.min(cliffX + 6, w - 115), 18);

        const barCount = 92;
        const barW = Math.max(2, (w - 24) / barCount - 2);
        const midY = h * 0.54;
        const maxAmp = h * 0.34;

        // If "Perfect" is actively playing, lock playhead to live YouTube elapsed time!
        const playSec = ytPlaying
            ? window.ScrollCore.clamp(liveTrackSec, 0, totalSec)
            : window.ScrollCore.clamp(stage.playheadSec - 8 + localT * 18, 1, totalSec - 1);
        const playX = (playSec / totalSec) * w;

        const effectiveMode = (ytPlaying && stage.mode === 'cliff') ? 'perfect' : stage.mode;

        for (let i = 0; i < barCount; i++) {
            const sec = (i / barCount) * totalSec;
            const x = 12 + (i / barCount) * (w - 24);
            let amp = 0.25;

            if (effectiveMode === 'algo') {
                amp = sec < 2.5 ? 0.52 : 0.84 + Math.sin(i * 1.9) * 0.11;
            } else if (effectiveMode === 'classic') {
                amp = sec < 21 ? 0.18 + (sec / 21) * 0.34 + Math.sin(i * 0.9) * 0.08
                    : 0.62 + Math.sin(i * 1.3) * 0.26;
            } else if (effectiveMode === 'perfect') {
                if (sec < 26) {
                    amp = 0.14 + (sec / 26) * 0.24 + Math.sin(i * 0.6) * 0.06;
                } else if (sec < 48) {
                    amp = 0.38 + ((sec - 26) / 22) * 0.38 + Math.sin(i * 0.95) * 0.12;
                } else {
                    amp = 0.72 + Math.sin(i * 1.1) * 0.24;
                }
            } else if (effectiveMode === 'contrast') {
                amp = 0.20 + Math.abs(Math.sin(i * 0.14)) * 0.72;
            } else {
                amp = sec < 12 ? 0.26 + Math.sin(i * 0.7) * 0.08 : 0.64 + Math.sin(i * 1.4) * 0.2;
            }

            const barH = Math.max(6, amp * maxAmp * 2);
            const passed = x <= playX;
            const isIntro = sec <= stage.introSec;

            if (effectiveMode === 'algo' && passed) {
                ctx.fillStyle = '#D63D2F';
            } else if (passed) {
                ctx.fillStyle = isIntro ? '#7FB3A8' : '#E6A043';
            } else {
                ctx.fillStyle = 'rgba(245, 240, 228, 0.22)';
            }

            ctx.fillRect(x, midY - barH / 2, barW, barH);
        }

        const introX = (stage.introSec / totalSec) * w;
        ctx.strokeStyle = '#7FB3A8';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(introX, 26);
        ctx.lineTo(introX, h - 18);
        ctx.stroke();
        ctx.fillStyle = '#97D2C6';
        ctx.fillText(`INTRO / HOOK ${stage.introSec}s`, Math.max(8, Math.min(introX - 4, w - 135)), h - 8);

        ctx.strokeStyle = ytPlaying ? '#8CE9B9' : '#FFFFFF';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(playX, 0);
        ctx.lineTo(playX, h);
        ctx.stroke();

        ctx.restore();

        if (playStat) {
            playStat.textContent = ytPlaying ? formatClock(liveTrackSec) : formatClock(playSec);
        }
    }

    function applyStage(idx) {
        currentStage = DATA.stages[Math.min(idx, DATA.stages.length - 1)];
        if (eraEl) eraEl.textContent = currentStage.eraLabel;
        if (titleEl) titleEl.textContent = currentStage.title;
        if (introStat) introStat.textContent = currentStage.introSec + 's';
        if (rangeStat) rangeStat.textContent = Math.round(currentStage.dynamicRange * 100) + '%';
        if (captionEl) captionEl.textContent = currentStage.caption;
        drawWaveform(currentStage, currentLocalProgress);
    }

    window.ScrollCore.initEssay({
        slug: 'before-the-skip',
        trackSelector: '#waveTrack',
        onBeatChange(idx) { applyStage(idx); },
        onScroll({ beatProgress }) {
            currentLocalProgress = beatProgress;
            drawWaveform(currentStage, currentLocalProgress);
        }
    });

    // Final Screen Payoff: 30s Synth Pacing Comparison
    let audioCtx = null;
    let demoMode = 'patient';
    let demoTimer = null;
    let demoElapsed = 0;
    let isDemoPlaying = false;

    const playBtn = document.getElementById('playDemoBtn');
    const demoFill = document.getElementById('demoFill');
    const demoClock = document.getElementById('demoClock');
    const skipBox = document.getElementById('remixSkipText');
    const contrastBox = document.getElementById('remixContrastText');
    const copyBtn = document.getElementById('copyMusicBtn');

    function renderRemixMeta() {
        const cfg = DATA.audioModes[demoMode];
        if (skipBox) skipBox.textContent = cfg.skipRate;
        if (contrastBox) contrastBox.textContent = `${cfg.contrastScore} — ${cfg.desc}`;
    }

    function playSynthPulse(sec, mode) {
        try {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            if (!audioCtx) audioCtx = new AC();
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const now = audioCtx.currentTime;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            if (mode === 'patient') {
                const notes = sec < 14 ? [220, 277.18, 329.63] : [220, 277.18, 329.63, 440];
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(notes[sec % notes.length], now);
                const vol = sec < 14 ? 0.035 + (sec / 14) * 0.04 : 0.11;
                gain.gain.setValueAtTime(0.001, now);
                gain.gain.exponentialRampToValueAtTime(vol, now + 0.08);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
            } else {
                const notes = [329.63, 392.0, 440.0, 493.88];
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(notes[sec % notes.length], now);
                gain.gain.setValueAtTime(0.085, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
            }
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 0.7);
        } catch (e) {}
    }

    function stopDemo() {
        isDemoPlaying = false;
        if (demoTimer) clearInterval(demoTimer);
        demoTimer = null;
        if (playBtn) playBtn.textContent = 'Play 30s Synth Contrast';
    }

    function startDemo() {
        if (ytPlayer && ytPlaying) ytPlayer.pauseVideo();
        stopDemo();
        isDemoPlaying = true;
        demoElapsed = 0;
        if (playBtn) playBtn.textContent = 'Stop Synth';
        playSynthPulse(0, demoMode);
        demoTimer = setInterval(() => {
            demoElapsed += 1;
            if (demoFill) demoFill.style.width = Math.min(100, (demoElapsed / 30) * 100).toFixed(1) + '%';
            if (demoClock) demoClock.textContent = `0:${String(demoElapsed).padStart(2, '0')} / 0:30`;
            playSynthPulse(demoElapsed, demoMode);
            if (demoElapsed >= 30) stopDemo();
        }, 500);
    }

    document.querySelectorAll('[data-remix-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            demoMode = btn.dataset.remixMode;
            document.querySelectorAll('[data-remix-mode]').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
            renderRemixMeta();
            if (isDemoPlaying) startDemo();
        });
    });

    if (playBtn) playBtn.addEventListener('click', () => (isDemoPlaying ? stopDemo() : startDemo()));

    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const cfg = DATA.audioModes[demoMode];
            const txt = `Before the Skip — 30-Second Streaming Cliff Takeaway\nMode: ${cfg.label}\n${cfg.contrastScore}\n${cfg.skipRate}\nFrom cgibsonlab.com/projects/before-the-skip/`;
            window.ScrollCore.copyText(txt, copyBtn, 'Takeaway Copied');
        });
    }

    applyStage(0);
    renderRemixMeta();
    window.addEventListener('resize', () => drawWaveform(currentStage, currentLocalProgress));
})();
