window.CaffeineMath = (function () {
    'use strict';

    /**
     * Compute active bloodstream caffeine (mg) at minute `tMin` (0..2880 across 48h).
     * Assumes identical daily drink schedule repeats on Day 1 (0..1440) and Day 2 (1440..2880),
     * plus steady-state carryover from Day 0 (-1440..0) so 7 AM reflects real residual load.
     */
    function caffeineAt(tMin, drinks, halfLifeHrs) {
        const hlMin = Math.max(120, halfLifeHrs * 60);
        let total = 0;
        const dayOffsets = [-1440, 0, 1440];
        for (let d = 0; d < drinks.length; d++) {
            const dr = drinks[d];
            for (let k = 0; k < dayOffsets.length; k++) {
                const start = dr.timeMin + dayOffsets[k];
                const dt = tMin - start;
                if (dt > 0 && dt < 2880) {
                    // Smooth 45-min GI absorption ramp * exponential half-life decay
                    const absorb = 1 - Math.exp(-dt / 15);
                    const decay = Math.pow(0.5, dt / hlMin);
                    total += dr.mg * absorb * decay;
                }
            }
        }
        return total;
    }

    /**
     * Homeostatic Adenosine Sleep Pressure (0..100 scale) using Borbely Process S dynamics.
     * Rises exponentially during waking hours (tau ~ 18.2h), dissipates during sleep (tau ~ 4.2h).
     */
    function build48HourSeries(drinks, wakeTimeMin, bedTimeMin, halfLifeHrs) {
        const step = 15;
        const points = [];
        let sleepDur = bedTimeMin > wakeTimeMin
            ? 1440 - (bedTimeMin - wakeTimeMin)
            : wakeTimeMin - bedTimeMin;
        sleepDur = Math.max(240, Math.min(660, sleepDur));

        // Normalize bedTime >= wakeTime for day cycle math
        const wakeLen = 1440 - sleepDur;

        function isAsleep(modMin) {
            if (bedTimeMin > wakeTimeMin) {
                return modMin >= bedTimeMin || modMin < wakeTimeMin;
            }
            return modMin >= bedTimeMin && modMin < wakeTimeMin;
        }

        let pressure = 14; // Morning post-sleep baseline
        let maxCaf = 0;

        for (let t = 0; t <= 2880; t += step) {
            const mod = t % 1440;
            const asleep = isAsleep(mod);
            if (t > 0) {
                if (asleep) {
                    // Exponential recovery during sleep
                    pressure = pressure * Math.exp(-step / (4.2 * 60));
                } else {
                    // Exponential rise toward 100 during wakefulness
                    pressure = 100 - (100 - pressure) * Math.exp(-step / (18.2 * 60));
                }
            }
            const caf = caffeineAt(t, drinks, halfLifeHrs);
            if (caf > maxCaf) maxCaf = caf;

            // Perceived masking: caffeine temporarily blocks adenosine receptors
            const maskedAlert = Math.max(0, Math.min(100, (100 - pressure) + Math.min(34, caf * 0.22)));
            points.push({
                t,
                caf,
                adenosine: pressure,
                maskedAlert,
                asleep
            });
        }

        // Bedtime residual on Day 1
        const day1Bed = bedTimeMin > wakeTimeMin ? bedTimeMin : bedTimeMin + 1440;
        const bedtimeCaf = caffeineAt(day1Bed, drinks, halfLifeHrs);

        // Hard Curfew for a standard 140 mg coffee to drop under 35 mg (2 half-lives)
        const curfewMin = ((day1Bed - Math.round(halfLifeHrs * 60 * 2)) % 1440 + 1440) % 1440;

        // Detect steepest afternoon rebound slope (1 PM to 7 PM Day 1)
        let peakCrashTime = null;
        let maxDrop = 0;
        for (let i = 4; i < points.length; i++) {
            const p = points[i];
            if (p.t >= 780 && p.t <= 1140) {
                const prev = points[i - 4]; // 1 hour prior
                const cafDrop = prev.caf - p.caf;
                const combinedCrash = cafDrop * 0.6 + (p.adenosine - 45) * 0.45;
                if (cafDrop > 10 && combinedCrash > maxDrop) {
                    maxDrop = combinedCrash;
                    peakCrashTime = p.t;
                }
            }
        }

        const totalMg = drinks.reduce((s, d) => s + d.mg, 0);

        let sleepTier = 'good';
        let sleepLabel = 'Clean Sleep Window';
        let verdictTitle = 'Your bedtime bloodstream clears the 35 mg threshold.';
        let verdictBody = 'Residual caffeine is low enough that deep slow-wave sleep architecture stays largely intact. Tomorrow morning will require less rescue caffeine.';

        if (bedtimeCaf >= 65) {
            sleepTier = 'bad';
            sleepLabel = 'Deep-Sleep Fragmented';
            verdictTitle = `~${Math.round(bedtimeCaf)} mg is still active at lights-out, like drinking a shot of espresso right before bed.`;
            verdictBody = 'Even if you fall asleep from exhaustion, lingering caffeine blocks adenosine receptors and trims deep slow-wave sleep, fueling tomorrow\'s 3:00 PM craving.';
        } else if (bedtimeCaf >= 35) {
            sleepTier = 'warn';
            sleepLabel = 'Deep-Sleep Trim Zone';
            verdictTitle = `~${Math.round(bedtimeCaf)} mg lingers at bedtime, silently trimming deep recovery.`;
            verdictBody = 'Drag your latest drink 60–90 minutes earlier (or swap to green tea/matcha) to drop under 35 mg before lights-out.';
        }

        return {
            points,
            maxCaf: Math.max(220, Math.ceil(maxCaf / 40) * 40),
            bedtimeCaf,
            curfewMin,
            totalMg,
            peakCrashTime,
            wakeLenHrs: +(wakeLen / 60).toFixed(1),
            sleepTier,
            sleepLabel,
            verdictTitle,
            verdictBody,
            day1Bed
        };
    }

    /**
     * 7-Day Sleep-Debt Illusion Model (inspired by Van Dongen et al. chronic sleep restriction studies):
     * Objective PVT/focus impairment climbs linearly with cumulative debt and only partially clears
     * on weekend sleep-ins, while subjective tiredness plateaus around Day 3.
     */
    function build7DayDebt(sleepNeedHrs, weekdayHrs, weekendHrs) {
        const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        let cumDebt = 0;
        const rows = [];

        days.forEach((day, idx) => {
            const isWknd = idx >= 5;
            const actual = isWknd ? weekendHrs : weekdayHrs;
            const delta = sleepNeedHrs - actual;
            // Recovery nights clear debt at ~65% efficiency (diminishing catch-up returns)
            if (delta < 0) {
                cumDebt = Math.max(0, cumDebt + delta * 0.65);
            } else {
                cumDebt = Math.min(20, cumDebt + delta);
            }

            // Objective impairment (0..100) tracks cumulative debt closely
            const objectiveImpair = Math.min(96, Math.round(8 + cumDebt * 8.2));
            // Subjective sleepiness rises days 1-2 then plateaus via neural adaptation
            const subjectiveFelt = cumDebt <= 0.3
                ? 10
                : Math.min(58, Math.round(12 + 42 * (1 - Math.exp(-cumDebt / 2.2))));

            rows.push({
                day,
                actual,
                cumDebt: +cumDebt.toFixed(1),
                objectiveImpair,
                subjectiveFelt,
                blindSpotGap: Math.max(0, objectiveImpair - subjectiveFelt)
            });
        });

        const fri = rows[4];
        const sun = rows[6];
        const recoveryNights = sun.cumDebt <= 0.5 ? 0 : Math.ceil(sun.cumDebt / 1.2);

        return {
            rows,
            fridayDebt: fri.cumDebt,
            sundayResidualDebt: sun.cumDebt,
            maxGap: Math.max(...rows.map(r => r.blindSpotGap)),
            recoveryNights
        };
    }

    return {
        caffeineAt,
        build48HourSeries,
        build7DayDebt
    };
})();
