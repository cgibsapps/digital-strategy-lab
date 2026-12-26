window.UltradianMath = (function () {
    'use strict';

    /**
     * Simulate a 6-hour (360-min) cognitive workday minute-by-minute (5-min steps).
     * Compares actual selected break quality against both True Offline Rest and Fake Rest
     * so the chart can overlay the exact "Phone Scroll Tax" live.
     */
    function simulateDay(workMin, breakMin, breakQuality, taskDepth, breakDefs) {
        const TOTAL_MIN = 360;
        const step = 5;
        const deepRampMin = taskDepth === 'deep' ? 18 : 6; // Time to re-enter deep state after interruption

        function runWithBreakType(btKey) {
            const bt = breakDefs[btKey];
            let reserve = 94;
            let focusClock = 0;
            let breakClock = 0;
            let inBreak = false;
            let deepOutputMin = 0;
            let residueLostMin = 0;
            let cycles = 0;
            const points = [];

            for (let t = 0; t <= TOTAL_MIN; t += step) {
                let effectiveFocus = 0;
                if (!inBreak) {
                    // Warm-up ramp (Attention Residue penalty on short cycles like 25/5 for deep work)
                    const rampFactor = focusClock < deepRampMin
                        ? 0.45 + 0.55 * (focusClock / deepRampMin)
                        : 1.0;

                    if (focusClock < deepRampMin && t > 0) {
                        residueLostMin += step * (1 - rampFactor);
                    }

                    // Ultradian fatigue curve: gentle up to ~85 min, steep cognitive drop after 95 min
                    const over90 = Math.max(0, focusClock - 85);
                    const drainRate = (0.34 + (over90 * 0.011)) * (taskDepth === 'deep' ? 1.08 : 0.85);
                    reserve = Math.max(14, reserve - drainRate * step);

                    effectiveFocus = Math.round(Math.max(10, Math.min(98, reserve * rampFactor)));
                    deepOutputMin += step * (effectiveFocus / 100);

                    focusClock += step;
                    if (focusClock >= workMin) {
                        inBreak = true;
                        breakClock = 0;
                        cycles += 1;
                    }
                } else {
                    // Recovery during break depends dramatically on True Rest vs Fake Rest
                    const gapToTop = 94 - reserve;
                    const maxGainPerStep = (gapToTop * bt.recoveryEff) / Math.max(1, (breakMin / step));
                    // Fake rest creates attention residue & dopamine fragmentation
                    const netGain = Math.max(-0.4, maxGainPerStep - (bt.residuePenalty * 0.06));
                    reserve = Math.max(18, Math.min(94, reserve + netGain));
                    effectiveFocus = 0;

                    breakClock += step;
                    if (breakClock >= breakMin) {
                        inBreak = false;
                        focusClock = 0;
                        // Extra startup residue from scrolling feeds/inbox
                        if (bt.residuePenalty > 0) {
                            reserve = Math.max(18, reserve - bt.residuePenalty * 0.25);
                        }
                    }
                }

                points.push({
                    t,
                    reserve: Math.round(reserve),
                    effectiveFocus,
                    inBreak
                });
            }

            return {
                points,
                deepOutputHrs: +(deepOutputMin / 60).toFixed(2),
                residueLostMin: Math.round(residueLostMin),
                endBattery: Math.round(reserve),
                cycles
            };
        }

        const offlineRun = runWithBreakType('offline');
        const fakeRun = runWithBreakType('fake');
        const activeRun = breakQuality === 'offline' ? offlineRun : (breakQuality === 'fake' ? fakeRun : runWithBreakType('mixed'));

        const hoursDelta = +(offlineRun.deepOutputHrs - fakeRun.deepOutputHrs).toFixed(2);
        const batteryDelta = offlineRun.endBattery - fakeRun.endBattery;

        let verdictTier = 'good';
        let verdictTitle = `${activeRun.deepOutputHrs} hrs of real deep output — finishing with ${activeRun.endBattery}% brain battery left.`;
        let verdictBody = `Pairing ${workMin}-minute waves with ${breakMin}-minute offline breaks saves ~${Math.max(0, hoursDelta)} hours of usable focus compared to phone-scroll "fake rest."`;

        if (breakQuality === 'fake') {
            verdictTier = 'bad';
            verdictTitle = `"Fake Rest" Tax: Phone & inbox breaks leave you with ${activeRun.endBattery}% battery (losing ${hoursDelta} hrs of deep output).`;
            verdictBody = 'Scrolling feeds feels effortless, but novel headlines flood working memory and prevent neural consolidation—so Wave 2 and Wave 3 start half-drained.';
        } else if (workMin >= 150) {
            verdictTier = 'warn';
            verdictTitle = `Nonstop Grind Trap: Pushing past 90 minutes drains reserve down to ${activeRun.endBattery}%.`;
            verdictBody = 'Your brain still burns clock time in Hours 3 and 4, but output quality drops sharply. Taking two 20-minute offline resets actually yields more finished work.';
        } else if (taskDepth === 'deep' && workMin <= 30) {
            verdictTier = 'warn';
            verdictTitle = `Switching Tax (${activeRun.residueLostMin} min lost re-ramping deep context).`;
            verdictBody = '25/5 Pomodoro shines for modular admin or inbox clearing, but chops deep analytical problems right after you enter flow. Try 90/20 Ultradian for strategic work.';
        }

        return {
            activeRun,
            offlineRun,
            fakeRun,
            hoursDelta,
            batteryDelta,
            verdictTier,
            verdictTitle,
            verdictBody
        };
    }

    return { simulateDay };
})();
