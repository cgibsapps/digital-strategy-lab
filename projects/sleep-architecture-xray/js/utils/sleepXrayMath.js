window.SleepXrayMath = (function () {
    'use strict';

    /**
     * Simulate an 8-hour (480-min) Sleep Stage Hypnogram in 10-minute epochs (48 epochs).
     * Stages: 'awake' (3), 'rem' (2), 'light' (1), 'deep' (0).
     * Models realistic human ultradian sleep cycles (~90 min):
     *   - Cycles 1-2 (first half): Deep slow-wave N3 heavy
     *   - Cycles 3-5 (second half): REM heavy
     * Alcohol: slightly shortens Sleep Onset Latency (sedation) while suppressing REM
     * and triggering sympathetic/glutamate rebound micro-awakenings after ~3.5-4.5 hrs.
     * Room Temp: optimal 65-68°F; >71°F trims Deep N3 & increases fragmentations.
     * Warm Shower 90m pre-bed: peripheral vasodilation drops core temp -> faster onset & deeper Cycle 1.
     */
    function simulateNight(cfg) {
        const { drinks, drinkHrsPreBed, roomTempF, warmShower, lateMeal } = cfg;

        // Effective alcohol load still clearing at lights-out (rough ~1 drink/hr hepatic clearance)
        const residualDrinks = Math.max(0, drinks - Math.max(0, drinkHrsPreBed - 0.5) * 0.55);
        const tempExcess = Math.max(0, roomTempF - 68);
        const tempTooCold = Math.max(0, 62 - roomTempF);

        // Sleep Onset Latency (minutes to fall asleep)
        let onsetMin = 17;
        if (residualDrinks > 0) onsetMin -= Math.min(10, residualDrinks * 4.2); // Sedation illusion
        if (warmShower) onsetMin -= 5; // Warm bath effect core-temp drop
        onsetMin += tempExcess * 1.4 + tempTooCold * 1.1 + (lateMeal ? 6 : 0);
        onsetMin = Math.round(Math.max(5, Math.min(48, onsetMin)));

        // Build 48 epochs (10 min each = 480 min)
        // Baseline healthy template (5 cycles of ~90-100m):
        // Stage values: 'awake', 'rem', 'light', 'deep'
        const baseTemplate = [
            // Hr 0-1 (Cycle 1: fast descent to Deep N3)
            'awake','light','deep','deep','deep','deep',
            // Hr 1-2 (Cycle 1 exit -> brief REM -> Cycle 2 descent)
            'light','light','rem','light','deep','deep',
            // Hr 2-3 (Cycle 2 Deep -> Light -> REM)
            'deep','deep','light','light','rem','rem',
            // Hr 3-4 (Cycle 3 balanced)
            'light','light','deep','deep','light','light',
            // Hr 4-5 (Cycle 3 REM -> Cycle 4)
            'rem','rem','rem','light','light','light',
            // Hr 5-6 (Cycle 4 Light -> Long REM)
            'light','deep','light','rem','rem','rem',
            // Hr 6-7 (Cycle 5 REM-rich)
            'light','light','light','rem','rem','rem',
            // Hr 7-8 (Final REM & wake)
            'rem','rem','light','light','light','awake'
        ];

        const epochs = baseTemplate.slice();

        // Adjust onset epochs
        const onsetEpochs = Math.max(1, Math.round(onsetMin / 10));
        for (let i = 0; i < 4; i++) {
            epochs[i] = i < onsetEpochs ? 'awake' : (i === onsetEpochs ? 'light' : epochs[i]);
        }

        // Warm shower boosts Cycle 1 Deep N3 if room isn't too hot
        if (warmShower && tempExcess <= 3 && epochs[1] === 'light') {
            epochs[1] = 'deep';
        }

        // Late heavy meal fragments first 2.5 hours & trims early Deep
        if (lateMeal) {
            if (epochs[2] === 'deep') epochs[2] = 'light';
            if (epochs[10] === 'deep') epochs[10] = 'light';
            epochs[14] = 'awake';
        }

        // Warm room (>70°F) trims Deep N3 and introduces thermal micro-wakes
        if (tempExcess >= 3) {
            if (epochs[5] === 'deep') epochs[5] = 'light';
            if (epochs[13] === 'deep') epochs[13] = 'light';
            epochs[22] = 'awake';
        }
        if (tempExcess >= 6) {
            if (epochs[4] === 'deep') epochs[4] = 'light';
            if (epochs[21] === 'deep') epochs[21] = 'light';
            epochs[31] = 'awake';
            epochs[38] = 'awake';
        }

        // Alcohol effects: suppresses early & mid REM, triggers 3-6 AM rebound micro-awakenings
        if (residualDrinks >= 0.6) {
            // Suppress first 2 REM blocks
            [8, 16, 17, 24].forEach(idx => {
                if (epochs[idx] === 'rem') epochs[idx] = 'light';
            });
            // 3:30 AM metabolic rebound wake
            epochs[25] = 'awake';
            epochs[33] = 'awake';
        }
        if (residualDrinks >= 1.5) {
            // Heavier REM suppression + severe second-half fragmentation
            [25, 26, 34, 35, 40].forEach(idx => {
                if (epochs[idx] === 'rem') epochs[idx] = 'light';
            });
            epochs[27] = 'awake';
            epochs[34] = 'awake';
            epochs[39] = 'awake';
            if (epochs[12] === 'deep') epochs[12] = 'light';
        }
        if (residualDrinks >= 2.6) {
            [36, 41, 42, 43].forEach(idx => {
                if (epochs[idx] === 'rem') epochs[idx] = 'light';
            });
            epochs[29] = 'awake';
            epochs[37] = 'awake';
            epochs[44] = 'awake';
        }

        // Tally stage shares (excluding initial onset & final wake boundary for sleep composition)
        const counts = { awake: 0, rem: 0, light: 0, deep: 0 };
        let midNightWakes = 0;
        epochs.forEach((st, idx) => {
            counts[st] += 1;
            if (st === 'awake' && idx >= onsetEpochs && idx < 46 && epochs[idx - 1] !== 'awake') {
                midNightWakes += 1;
            }
        });

        const totalSleepEpochs = counts.rem + counts.light + counts.deep;
        const deepPct = Math.round((counts.deep / 48) * 100);
        const remPct = Math.round((counts.rem / 48) * 100);
        const lightPct = Math.round((counts.light / 48) * 100);
        const awakePct = Math.max(0, 100 - deepPct - remPct - lightPct);

        // Restorative Sleep Quality Score (0..100)
        const qualityScore = Math.round(Math.max(24, Math.min(97,
            32 + Math.min(28, deepPct * 1.45) + Math.min(30, remPct * 1.35) - midNightWakes * 6.5 - Math.max(0, onsetMin - 20) * 0.4
        )));

        let tier = 'good';
        let verdictTitle = `Restorative Architecture (${qualityScore}/100): Balanced Deep N3 (${deepPct}%) & REM (${remPct}%).`;
        let verdictBody = warmShower
            ? 'Cool ambient air + the pre-bed warm shower core-temp drop let your brain cycle smoothly through physical repair (Deep) and emotional/memory repair (REM).'
            : 'Zero alcohol rebound and a cool bedroom keep second-half REM cycles uninterrupted.';

        if (residualDrinks >= 1.2) {
            tier = 'bad';
            verdictTitle = `The Nightcap Illusion: You Nod Off Faster (${onsetMin}m), But Lose Second-Half REM (${remPct}%).`;
            verdictBody = `Alcohol acts as a brief sedative—not natural sleep. Around 3–4 hours in, hepatic clearance triggers sympathetic rebound (${midNightWakes} micro-awakenings), slashing emotional and memory-consolidating REM sleep.`;
        } else if (qualityScore < 72) {
            tier = 'warn';
            verdictTitle = `Fragmented Recovery (${qualityScore}/100) — Thermal or Digestive Drag Detected.`;
            verdictBody = tempExcess >= 3
                ? `A ${roomTempF}°F bedroom prevents the ~2°F core temperature drop needed to stay in Deep N3 sleep. Cooling toward 65–68°F (or adding a warm shower 90m before bed) restores depth immediately.`
                : 'Finishing dinner 3+ hours before lights-out or pushing drinks earlier protects both Deep N3 and morning REM.';
        }

        return {
            epochs,
            onsetMin,
            midNightWakes,
            deepPct,
            remPct,
            lightPct,
            awakePct,
            sleepHrs: +((totalSleepEpochs * 10) / 60).toFixed(1),
            qualityScore,
            residualDrinks: +residualDrinks.toFixed(1),
            tier,
            verdictTitle,
            verdictBody
        };
    }

    return { simulateNight };
})();
