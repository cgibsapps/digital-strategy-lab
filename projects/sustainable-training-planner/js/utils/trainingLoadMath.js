window.TrainingLoadMath = (function () {
    'use strict';

    const STRESS_CAP_MULT = { calm: 1.12, normal: 1.0, high: 0.78 };

    function sessionLoad(typeId, mins, types) {
        const spec = types[typeId] || types.rest;
        return Math.round((mins || 0) * spec.weight);
    }

    function analyzeWeek(week, types, baseLoad, rampPct, lifeStressLevel) {
        let weeklyLoad = 0;
        let easyMins = 0;
        let grayMins = 0;
        let hardMins = 0;
        let strMins = 0;
        let activeDays = 0;

        week.forEach(d => {
            const spec = types[d.type] || types.rest;
            const load = sessionLoad(d.type, d.mins, types);
            weeklyLoad += load;
            if (d.mins > 0 && d.type !== 'rest') activeDays += 1;
            if (spec.zone === 'easy') easyMins += d.mins;
            else if (spec.zone === 'gray') grayMins += d.mins;
            else if (spec.zone === 'hard') hardMins += d.mins;
            else if (spec.zone === 'str') strMins += d.mins;
        });

        const cardioMins = easyMins + grayMins + hardMins;
        const easyPct = cardioMins > 0 ? Math.round((easyMins / cardioMins) * 100) : 0;
        const grayPct = cardioMins > 0 ? Math.round((grayMins / cardioMins) * 100) : 0;
        const hardPct = cardioMins > 0 ? Math.round((hardMins / cardioMins) * 100) : 0;

        const stressMult = STRESS_CAP_MULT[lifeStressLevel] || 1.0;
        const effectiveBase = Math.max(80, baseLoad * stressMult);

        // 12-week Banister-inspired Fitness vs Fatigue + ACWR simulation
        let chronic = baseLoad;
        let fatigue = baseLoad * 0.65;
        let burnoutWeek = null;
        let maxAcwr = 0;
        const weeks = [];

        for (let w = 1; w <= 12; w++) {
            // Week 4, 8, 12 mild natural progression unless rampPct pushes too hard
            const plannedLoad = weeklyLoad * Math.pow(1 + rampPct / 100, (w - 1) * 0.45);
            // Gray-zone penalty adds hidden autonomic fatigue without proportional fitness gain
            const grayPenalty = grayPct > 30 ? 1 + ((grayPct - 30) / 100) * 0.45 : 1.0;
            const stressPenalty = lifeStressLevel === 'high' ? 1.24 : (lifeStressLevel === 'calm' ? 0.90 : 1.0);

            const acwr = plannedLoad / Math.max(80, chronic * stressMult);
            if (acwr > maxAcwr) maxAcwr = acwr;

            // Chronic Fitness builds slowly (4-week EMA)
            const fitnessGain = plannedLoad * (acwr > 1.38 ? 0.72 : 1.0);
            chronic = chronic * 0.72 + fitnessGain * 0.28;

            // Acute Fatigue spikes faster when ACWR > 1.3 or Gray Zone dominates
            fatigue = fatigue * 0.46 + (plannedLoad * grayPenalty * stressPenalty) * 0.54;

            const readiness = Math.round(chronic - fatigue * 0.85);
            const overloaded = acwr > 1.30 || readiness < -35;
            if (overloaded && !burnoutWeek) burnoutWeek = w;

            weeks.push({
                week: w,
                plannedLoad: Math.round(plannedLoad),
                fitness: Math.round(chronic),
                fatigue: Math.round(fatigue),
                readiness,
                acwr: +acwr.toFixed(2),
                overloaded
            });
        }

        const w1Acwr = weeks[0].acwr;
        const w12 = weeks[11];

        let statusTier = 'good';
        let statusLabel = 'Green Sweet Spot';
        let verdictTitle = 'Sustainable Aerobic Compounding — You finish Week 12 fresher and fitter.';
        let verdictBody = `Your starting ACWR (${w1Acwr}x) stays inside the 0.80–1.25x sweet spot and ${easyPct}% of cardio stays easy enough to build mitochondria without burying recovery.`;

        if (burnoutWeek && burnoutWeek <= 6) {
            statusTier = 'bad';
            statusLabel = `Overload Risk (Wk ${burnoutWeek})`;
            verdictTitle = `Burnout Warning by Week ${burnoutWeek}: Fatigue outruns Fitness (Peak ACWR ${maxAcwr.toFixed(2)}x).`;
            verdictBody = grayPct > 30
                ? `The "Gray Zone" Trap: ${grayPct}% of your cardio sits in moderate-hard junk miles—too tiring to absorb, too flat to spark peak gains. Hit "Bad Week Auto-Downshift" or swap two hard days for Zone 2.`
                : `Your weekly jump and ${lifeStressLevel} stress load push past your recovery ceiling. Protecting 2–3 easy Zone 2 days will actually yield higher Week 12 fitness than grinding through.`;
        } else if (burnoutWeek || grayPct > 30 || w1Acwr > 1.25) {
            statusTier = 'warn';
            statusLabel = 'Amber Caution Zone';
            verdictTitle = `Borderline Load (Peak ACWR ${maxAcwr.toFixed(2)}x) — One bad sleep week tips this into stall.`;
            verdictBody = `Keep ${grayPct > 30 ? 'moderate-hard Gray Zone below 20% and ' : ''}weekly ramp around 5–7% so chronic fitness catches up cleanly.`;
        }

        return {
            weeklyLoad,
            activeDays,
            easyMins,
            grayMins,
            hardMins,
            strMins,
            easyPct,
            grayPct,
            hardPct,
            w1Acwr,
            maxAcwr: +maxAcwr.toFixed(2),
            burnoutWeek,
            w12Fitness: w12.fitness,
            weeks,
            statusTier,
            statusLabel,
            verdictTitle,
            verdictBody
        };
    }

    function autoDownshift(week) {
        let converted = 0;
        const next = week.map(d => {
            if (d.type === 'hiit' || d.type === 'gray') {
                converted += 1;
                if (converted === 1) return { type: 'zone2', mins: Math.min(45, Math.max(35, d.mins)) };
                if (converted === 2) return { type: 'walk', mins: 40 };
                return { type: 'zone2', mins: 40 };
            }
            return { ...d };
        });
        return next;
    }

    return { sessionLoad, analyzeWeek, autoDownshift };
})();
