window.BreathMath = (function () {
    'use strict';

    function activePhases(pattern) {
        return pattern.phases.filter(p => p.dur > 0.05);
    }

    function summarizePattern(pattern) {
        const phases = activePhases(pattern);
        const cycleSec = phases.reduce((s, p) => s + p.dur, 0);
        const inhaleSec = phases.filter(p => p.dir === 'up').reduce((s, p) => s + p.dur, 0);
        const exhaleSec = phases.filter(p => p.dir === 'down').reduce((s, p) => s + p.dur, 0);
        const breathsPerMin = cycleSec > 0 ? +(60 / cycleSec).toFixed(1) : 0;
        const ratio = inhaleSec > 0 ? +(exhaleSec / inhaleSec).toFixed(2) : 1;

        let tilt = 'Balanced Resonance';
        let tiltTier = 'indigo';
        let estBpmDrop = 4;

        if (ratio >= 1.35) {
            tilt = 'Strong Vagal Brake (Downshift)';
            tiltTier = 'good';
            estBpmDrop = Math.min(11, Math.round(5 + (ratio - 1.2) * 5));
        } else if (ratio < 0.88) {
            tilt = 'Sympathetic Tilt (Alerting)';
            tiltTier = 'warn';
            estBpmDrop = -2;
        } else if (breathsPerMin <= 6.2) {
            tilt = 'Baroreflex Resonance';
            tiltTier = 'good';
            estBpmDrop = 6;
        }

        return {
            phases,
            cycleSec: +cycleSec.toFixed(1),
            inhaleSec: +inhaleSec.toFixed(1),
            exhaleSec: +exhaleSec.toFixed(1),
            breathsPerMin,
            ratio,
            tilt,
            tiltTier,
            estBpmDrop
        };
    }

    /**
     * Evaluate current phase, smooth lung expansion (0..1), and modeled instantaneous BPM
     * illustrating Respiratory Sinus Arrhythmia (HR accelerates on inhale, slows on exhale).
     */
    function sampleAt(elapsedSec, summary, baseBpm) {
        const t = ((elapsedSec % summary.cycleSec) + summary.cycleSec) % summary.cycleSec;
        let acc = 0;
        let cur = summary.phases[0];
        let localT = 0;

        for (let i = 0; i < summary.phases.length; i++) {
            const p = summary.phases[i];
            if (t <= acc + p.dur || i === summary.phases.length - 1) {
                cur = p;
                localT = Math.min(p.dur, Math.max(0, t - acc));
                break;
            }
            acc += p.dur;
        }

        const frac = cur.dur > 0 ? localT / cur.dur : 0;
        // Smooth cosine ease for natural lung movement
        const eased = 0.5 - 0.5 * Math.cos(Math.PI * frac);
        const expansion = cur.from + (cur.to - cur.from) * eased;

        // Instantaneous RSA heart rate modulation:
        // Inhalation withdraws vagal tone (+BPM); long exhalation restores vagal brake (-BPM).
        const vagalAmp = summary.breathsPerMin <= 7.5 ? 7.5 : 4.5;
        let rsaDelta = 0;
        if (cur.dir === 'up') {
            rsaDelta = vagalAmp * Math.sin(frac * Math.PI * 0.85);
        } else if (cur.dir === 'down') {
            const exhaleBoost = Math.min(1.4, summary.ratio * 0.85);
            rsaDelta = -vagalAmp * exhaleBoost * Math.sin(frac * Math.PI * 0.9);
        } else {
            rsaDelta = cur.from > 0.5 ? 1.5 * (1 - frac) : -2.5 * (1 - frac);
        }

        // Progressive calming drift across a 60-180s session when exhale >= inhale
        const sessionDrift = summary.ratio >= 0.95
            ? -Math.min(6, (elapsedSec / 60) * 2.8 * Math.min(1.4, summary.ratio))
            : Math.min(4, (elapsedSec / 60) * 1.5);

        const bpm = Math.round(Math.max(48, Math.min(105, baseBpm + rsaDelta + sessionDrift)));

        return {
            phase: cur,
            phaseRemaining: Math.max(0, cur.dur - localT),
            expansion,
            bpm,
            vagalActive: cur.dir === 'down'
        };
    }

    return { summarizePattern, sampleAt };
})();
