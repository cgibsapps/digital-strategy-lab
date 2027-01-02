/**
 * Pure Web Audio API Game Show Sound Synthesizer
 * No external MP3 files required. Includes mute toggle persisted in localStorage.
 */

import { SOUND_PREF_KEY } from '../data/defaults.js';

let audioCtx = null;
let countdownTimer = null;
let isMuted = loadMutedPref();

function loadMutedPref() {
    try {
        return localStorage.getItem(SOUND_PREF_KEY) === 'true';
    } catch {
        return false;
    }
}

export function getSoundMuted() {
    return isMuted;
}

export function toggleSoundMuted() {
    isMuted = !isMuted;
    if (isMuted) stopFinalCountdownMusic();
    try {
        localStorage.setItem(SOUND_PREF_KEY, String(isMuted));
    } catch {
        // Ignore storage errors
    }
    return isMuted;
}

function ensureAudio() {
    if (isMuted) return null;
    if (typeof window === 'undefined') return null;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
    }
    return audioCtx;
}

function playTone(freq, startOffset, duration, { type = 'sine', gain = 0.16 } = {}) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(gain, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
}

export function playDailyDoubleChime() {
    // Classic bright ascending game show arpeggio
    const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.51];
    notes.forEach((f, idx) => {
        playTone(f, idx * 0.085, 0.22, { type: 'triangle', gain: 0.18 });
    });
}

export function playUnlockCue() {
    playTone(880, 0, 0.09, { type: 'sine', gain: 0.1 });
    playTone(1174.66, 0.07, 0.11, { type: 'sine', gain: 0.1 });
}

export function playBuzzInPing() {
    playTone(987.77, 0, 0.11, { type: 'triangle', gain: 0.18 });
    playTone(1318.51, 0.06, 0.18, { type: 'sine', gain: 0.16 });
}

export function playCorrectDing() {
    playTone(659.25, 0, 0.14, { type: 'sine', gain: 0.16 });
    playTone(880, 0.09, 0.24, { type: 'sine', gain: 0.18 });
}

export function playWrongBuzzer() {
    playTone(145, 0, 0.34, { type: 'sawtooth', gain: 0.13 });
    playTone(132, 0.04, 0.32, { type: 'square', gain: 0.08 });
}

export function playTimesUpBeeps() {
    playTone(440, 0, 0.14, { type: 'square', gain: 0.13 });
    playTone(440, 0.20, 0.14, { type: 'square', gain: 0.13 });
    playTone(349.23, 0.40, 0.34, { type: 'square', gain: 0.15 });
}

export function stopFinalCountdownMusic() {
    if (countdownTimer) {
        clearInterval(countdownTimer);
        countdownTimer = null;
    }
}

export function startFinalCountdownMusic(durationSeconds = 30) {
    stopFinalCountdownMusic();
    if (isMuted) return;

    // Original rhythmic studio countdown motif (light marimba pulse)
    const motif = [392.0, 440.0, 493.88, 440.0, 392.0, 329.63, 392.0, 523.25];
    let step = 0;
    const maxSteps = Math.max(1, Math.floor(durationSeconds * 2));

    const tick = () => {
        if (isMuted || step >= maxSteps) {
            stopFinalCountdownMusic();
            if (!isMuted && step >= maxSteps) playTimesUpBeeps();
            return;
        }
        const freq = motif[step % motif.length];
        playTone(freq, 0, 0.18, { type: 'triangle', gain: 0.09 });
        if (step % 2 === 0) {
            playTone(196.0, 0, 0.12, { type: 'sine', gain: 0.06 });
        }
        step++;
    };

    tick();
    countdownTimer = setInterval(tick, 500);
}
