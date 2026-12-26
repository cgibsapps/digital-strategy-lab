window.PostMealMath = (function () {
    'use strict';

    /**
     * Simulate a 4-hour (240-minute) post-meal energy & glycemic wave (5-min steps).
     * Pure meal-composition energy physics (zero calorie counting).
     * Returns both the Baseline (unmodified) curve and the Modified (sequenced + walk) curve
     * so users immediately see the flattening effect on one canvas.
     */
    function simulateCurve(meal, mealTimeMin, fiberFirst, walkMin, wakeTimeMin, chronotype) {
        const CHRONO_OFF = { early: -60, intermediate: 0, late: 75 };
        const troughCenter = wakeTimeMin + (CHRONO_OFF[chronotype] || 0) + 455; // ~7.5h post-wake circadian dip

        function computePass(useFiberFirst, useWalkMin) {
            // Glycemic impulse driven by refined carbs, buffered by fiber, protein, and healthy fats
            const rawLoad = Math.max(8, meal.refinedCarb * 1.05 - meal.fiber * 0.42 - meal.protein * 0.24 - Math.min(45, meal.fat) * 0.16);
            const seqFactor = useFiberFirst ? 0.78 : 1.0; // Eating fiber/protein first slows gastric emptying
            // Muscle contraction (GLUT4 insulin-independent glucose uptake) blunts spike & rebound
            const walkFactor = 1 - Math.min(0.36, useWalkMin * 0.022);
            const effectiveSpike = Math.max(6, rawLoad * seqFactor * walkFactor);

            // Heavy fried/greasy drag penalty (prolonged digestive sluggishness)
            const greaseDrag = meal.fat > 68 ? (meal.fat - 68) * 0.48 : 0;

            // Reactive insulin dip scales nonlinearly with sharp spikes
            const crashDepth = Math.max(0, (effectiveSpike - 20) * 0.76) * (useWalkMin >= 10 ? 0.68 : 1.0);

            const points = [];
            let maxGlucoseIdx = 0;
            let minEnergy = 100;
            let crashMinOffset = null;

            for (let dt = 0; dt <= 240; dt += 5) {
                const absMin = mealTimeMin + dt;
                // Glucose rise peaks ~40-55 min (delayed slightly if fiber-first or high fat)
                const peakT = 42 + (useFiberFirst ? 14 : 0) + (meal.fat > 65 ? 20 : 0);
                const riseWave = effectiveSpike * Math.exp(-Math.pow((dt - peakT) / 34, 2));

                // Rebound trough hits ~115-150 min post-meal
                const dipT = peakT + 82;
                const dipWave = crashDepth * Math.exp(-Math.pow((dt - dipT) / 44, 2));

                // Prolonged heavy-fat sluggishness across minutes 60..210
                const heavyWave = greaseDrag * Math.exp(-Math.pow((dt - 125) / 72, 2));

                // Circadian post-lunch dip overlap (process C natural afternoon trough)
                const circDip = 11 * Math.exp(-Math.pow((absMin - troughCenter) / 68, 2));

                // Walking gives a modest acute alertness lift during and right after the walk
                const walkLift = useWalkMin > 0 && dt >= 10 && dt <= 10 + useWalkMin + 35
                    ? 6 * Math.exp(-Math.pow((dt - (15 + useWalkMin / 2)) / 24, 2))
                    : 0;

                const glucoseIdx = Math.round(Math.max(12, Math.min(100, 32 + riseWave - dipWave * 0.35)));
                // Perceived mental clarity / steady energy (0..100)
                const energy = Math.round(Math.max(18, Math.min(96, 78 + Math.min(10, riseWave * 0.16) - dipWave - heavyWave - circDip + walkLift)));

                if (glucoseIdx > maxGlucoseIdx) maxGlucoseIdx = glucoseIdx;
                if (energy < minEnergy) {
                    minEnergy = energy;
                    crashMinOffset = dt;
                }

                points.push({ dt, absMin, glucoseIdx, energy, inTrough: Math.abs(absMin - troughCenter) <= 55 });
            }

            const swing = Math.round(Math.max(0, maxGlucoseIdx - 32));
            return {
                points,
                maxGlucoseIdx,
                minEnergy,
                swing,
                crashTimeMin: mealTimeMin + (crashMinOffset || 120)
            };
        }

        const baseline = computePass(false, 0);
        const active = computePass(fiberFirst, walkMin);
        const floorGain = active.minEnergy - baseline.minEnergy;
        const peakReductionPct = baseline.swing > 0
            ? Math.max(0, Math.round(((baseline.swing - active.swing) / baseline.swing) * 100))
            : 0;

        let tier = 'good';
        let verdictTitle = `Steady Afternoon Curve — Clarity Floor Holds at ${active.minEnergy}/100.`;
        let verdictBody = (fiberFirst || walkMin > 0)
            ? `Your sequencing and ${walkMin}-minute walk shaved ~${peakReductionPct}% off the post-meal swing and lifted your afternoon energy floor by +${Math.max(0, floorGain)} points.`
            : 'Protein, fiber, and moderate healthy fats keep fuel delivery smooth without triggering a sharp insulin rebound.';

        if (active.minEnergy < 48) {
            tier = 'bad';
            verdictTitle = `Steep Brain-Fog Cliff (${active.minEnergy}/100 floor) — Double-Dip Warning.`;
            verdictBody = meal.fat > 68
                ? 'Heavy greasy fats slow stomach emptying right through your biological afternoon dip. Lightening the fat load and adding a 12-minute walk clears the fog fast.'
                : 'A fast refined-carb spike triggers an overshoot dip right as your circadian trough hits. Toggle "Fiber & Protein First" and slide a 12-minute walk to watch the cliff flatten.';
        } else if (active.minEnergy < 64) {
            tier = 'warn';
            verdictTitle = `Noticeable Afternoon Dip (${active.minEnergy}/100 floor) — Easy to Smooth Out.`;
            verdictBody = 'You are close to a steady afternoon. Eating greens/protein before starches or taking a brief 10–15 minute post-lunch walk absorbs excess blood glucose straight into working muscles.';
        }

        return {
            baseline,
            active,
            floorGain,
            peakReductionPct,
            troughCenter,
            tier,
            verdictTitle,
            verdictBody
        };
    }

    return { simulateCurve };
})();
