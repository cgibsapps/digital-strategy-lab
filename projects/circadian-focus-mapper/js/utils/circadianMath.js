window.CircadianMath = (function () {
    'use strict';

    const CHRONO_OFFSET = { early: -60, intermediate: 0, late: 75 };
    const EVE_DELAY = { low: 0, medium: 28, high: 62 };

    /**
     * Two-Process Circadian Alertness Wave (0..100) across 24 hours.
     * Morning outdoor light advances & sharpens daytime amplitude;
     * High evening overhead/screen lux delays Dim-Light Melatonin Onset (DLMO).
     */
    function computeWave(wakeTimeMin, chronotype, morningLuxMin, eveningLux) {
        const chronoOff = CHRONO_OFFSET[chronotype] || 0;
        const morningAdvance = Math.round(Math.min(30, morningLuxMin * 0.72));
        const eveningDelay = EVE_DELAY[eveningLux] || 0;
        const amplitudeBoost = Math.min(9, morningLuxMin * 0.22) - (eveningDelay * 0.08);

        // Anchor times (minutes from midnight)
        const bioWake = wakeTimeMin + chronoOff - morningAdvance * 0.5;
        const peakCenter = bioWake + 185;          // ~3h post-wake analytical peak
        const troughCenter = bioWake + 455;        // ~7.5h post-wake post-lunch dip
        const reboundCenter = bioWake + 625;       // ~10.4h post-wake physical/divergent peak
        const dlmoMin = ((bioWake + 855 + eveningDelay) % 1440 + 1440) % 1440; // ~14.25h post-wake + evening delay

        const points = [];
        for (let m = 300; m <= 1440; m += 15) {
            const hrsSinceWake = (m - wakeTimeMin) / 60;
            // Circadian cosine + afternoon dip harmonic
            const peakBell = 32 * Math.exp(-Math.pow((m - peakCenter) / 145, 2));
            const troughDip = -25 * Math.exp(-Math.pow((m - troughCenter) / 92, 2));
            const reboundBell = 22 * Math.exp(-Math.pow((m - reboundCenter) / 120, 2));
            // Homeostatic sleep pressure drag after 12h awake
            const lateDrag = hrsSinceWake > 11.5 ? Math.min(44, (hrsSinceWake - 11.5) * 8.2) : 0;
            const inertia = hrsSinceWake < 1.2 ? Math.max(0, (1.2 - hrsSinceWake) * 18) : 0;

            const alertness = Math.max(12, Math.min(98, Math.round(52 + amplitudeBoost + peakBell + troughDip + reboundBell - lateDrag - inertia)));
            points.push({ m, alertness });
        }

        function windowRange(center, halfW) {
            return {
                start: Math.max(360, Math.round((center - halfW) / 15) * 15),
                end: Math.min(1380, Math.round((center + halfW) / 15) * 15)
            };
        }

        return {
            points,
            peakWindow: windowRange(peakCenter, 90),
            troughWindow: windowRange(troughCenter, 60),
            reboundWindow: windowRange(reboundCenter, 75),
            dlmoMin,
            eveningDelay,
            morningAdvance
        };
    }

    function scoreBlocks(wave, blockDefs, starts) {
        let totalDrag = 0;
        const details = blockDefs.map(b => {
            const st = starts[b.id];
            const mid = st + b.durationMin / 2;
            const nearest = wave.points.reduce((best, p) =>
                Math.abs(p.m - mid) < Math.abs(best.m - mid) ? p : best, wave.points[0]);
            const alert = nearest.alertness;

            let drag = 0;
            let status = 'Aligned';
            let tier = 'good';

            if (b.id === 'deep') {
                const inPeak = mid >= wave.peakWindow.start && mid <= wave.peakWindow.end;
                const inTrough = mid >= wave.troughWindow.start && mid <= wave.troughWindow.end;
                if (inPeak) { drag = 3; status = 'Peak Analytical Fit'; tier = 'good'; }
                else if (inTrough) { drag = 34; status = 'Fighting Trough'; tier = 'bad'; }
                else if (mid >= wave.dlmoMin - 45) { drag = 30; status = 'Past Melatonin Onset'; tier = 'bad'; }
                else { drag = Math.round(Math.max(8, (88 - alert) * 0.55)); status = 'Mild Drag'; tier = 'warn'; }
            } else if (b.id === 'admin') {
                const inTrough = mid >= wave.troughWindow.start && mid <= wave.troughWindow.end;
                const inPeak = mid >= wave.peakWindow.start && mid <= wave.peakWindow.end;
                if (inTrough) { drag = 2; status = 'Smart Trough Use'; tier = 'good'; }
                else if (inPeak) { drag = 24; status = 'Wasting Peak Focus'; tier = 'bad'; }
                else { drag = 9; status = 'Acceptable Slot'; tier = 'warn'; }
            } else if (b.id === 'workout') {
                const inRebound = mid >= wave.reboundWindow.start - 30 && mid <= wave.reboundWindow.end + 30;
                const tooLate = mid >= wave.dlmoMin - 15;
                if (inRebound) { drag = 3; status = 'Body-Temp Peak Fit'; tier = 'good'; }
                else if (tooLate) { drag = 26; status = 'Spikes Core Temp Late'; tier = 'bad'; }
                else { drag = 10; status = 'Solid Window'; tier = 'warn'; }
            } else {
                const inTrough = mid >= wave.troughWindow.start && mid <= wave.troughWindow.end;
                if (inTrough || mid >= wave.dlmoMin) { drag = 20; status = 'Low-Patience Window'; tier = 'bad'; }
                else if (alert >= 70) { drag = 4; status = 'High-Clarity Fit'; tier = 'good'; }
                else { drag = 11; status = 'Moderate Drag'; tier = 'warn'; }
            }

            totalDrag += drag;
            return { ...b, startMin: st, alert, drag, status, tier };
        });

        const frictionScore = Math.min(100, Math.round(totalDrag));
        return { frictionScore, details };
    }

    function computeOptimalStarts(wave) {
        return {
            deep: Math.round(wave.peakWindow.start / 15) * 15,
            convo: Math.round((wave.peakWindow.end + 15) / 15) * 15,
            admin: Math.round(wave.troughWindow.start / 15) * 15,
            workout: Math.round(wave.reboundWindow.start / 15) * 15
        };
    }

    return { computeWave, scoreBlocks, computeOptimalStarts };
})();
