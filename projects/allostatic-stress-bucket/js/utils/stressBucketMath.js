window.StressBucketMath = (function () {
    'use strict';

    function evaluateBucket(selectedStressors, selectedDrains, tinyEmailDropped, data) {
        const activeLoads = data.stressors.filter(s => selectedStressors.has(s.id));
        const activeDrains = data.drains.filter(d => selectedDrains.has(d.id));

        const grossLoad = activeLoads.reduce((sum, s) => sum + s.load, 0) + (tinyEmailDropped ? 8 : 0);
        const totalDrain = activeDrains.reduce((sum, d) => sum + d.drain, 0);
        const netFill = Math.max(0, grossLoad - totalDrain);
        const overflowAmt = Math.max(0, netFill - 100);
        const marginLeft = Math.max(0, 100 - netFill);

        // Suggested synced lifeStressLevel for the rest of Our Human Batteries
        let suggestedStress = 'normal';
        let tier = 'good';
        let statusLabel = 'Steady Reserve';
        let verdictTitle = `Bucket at ${netFill}% — You Have ${marginLeft} Points of Real Emotional Cushion.`;
        let verdictBody = 'Unexpected friction (a delayed train or blunt email) lands safely inside your reserve without triggering a fight-or-flight spike.';

        if (netFill >= 100) {
            suggestedStress = 'high';
            tier = 'bad';
            statusLabel = `Overflow (+${overflowAmt} pts)`;
            verdictTitle = tinyEmailDropped && (netFill - 8) < 100
                ? 'The 5:30 PM Email Didn\'t Break You — The 93% Pre-Fill Did.'
                : `Allostatic Overflow (${netFill}%): Your Shared Stress Account Is Overdrawn.`;
            verdictBody = 'When sleep debt, back-to-back calls, and hard workouts fill the same vessel to the rim, one minor annoyance tips the whole system over. Open 1–2 recovery valves below or downshift tomorrow\'s workout in Part 05.';
        } else if (netFill >= 78) {
            suggestedStress = 'high';
            tier = 'warn';
            statusLabel = 'Near the Rim';
            verdictTitle = `Dangerously Close to the Rim (${netFill}% Fill) — Only ${marginLeft} pts of Margin Left.`;
            verdictBody = 'Try clicking "Drop One Snarky 5:30 PM Email (+8)" to see how tiny late-day friction triggers an outsized snap when your shared bucket is already near full.';
        } else if (netFill <= 45) {
            suggestedStress = 'calm';
        }

        // Category breakdown
        const byCat = {};
        activeLoads.forEach(s => {
            byCat[s.cat] = (byCat[s.cat] || 0) + s.load;
        });
        if (tinyEmailDropped) byCat['Tiny 5:30 PM Trigger'] = 8;

        return {
            activeLoads,
            activeDrains,
            grossLoad,
            totalDrain,
            netFill,
            overflowAmt,
            marginLeft,
            suggestedStress,
            tier,
            statusLabel,
            verdictTitle,
            verdictBody,
            byCat
        };
    }

    return { evaluateBucket };
})();
