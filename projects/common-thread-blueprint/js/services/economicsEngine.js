export function calculateEconomics(inputs) {
    const {
        poolSize,
        ticketPrice,
        venueFee,
        activityPerPerson,
        verificationPerPerson,
        hostStipend,
        noShowPct
    } = inputs;

    // Paid tickets collect upfront; small stripe fee ~2.9% + $0.30/ticket
    const stripeFeePerTicket = ticketPrice * 0.029 + 0.30;
    const grossRevenue = poolSize * ticketPrice;
    const processingFees = poolSize * stripeFeePerTicket;
    const activityCost = poolSize * activityPerPerson;
    const verificationCost = poolSize * verificationPerPerson;
    const fixedCosts = venueFee + hostStipend;
    const variableCosts = processingFees + activityCost + verificationCost;
    const totalCosts = fixedCosts + variableCosts;

    const netProfit = grossRevenue - totalCosts;
    const marginPct = grossRevenue > 0 ? (netProfit / grossRevenue) * 100 : 0;

    const unitContribution = ticketPrice - (stripeFeePerTicket + activityPerPerson + verificationPerPerson);
    const breakEvenSeats = unitContribution > 0 ? Math.ceil(fixedCosts / unitContribution) : poolSize;

    const expectedAttendees = Math.max(2, Math.round(poolSize * (1 - noShowPct / 100)));
    const standbyRecommended = Math.max(2, Math.ceil((poolSize * noShowPct) / 100));
    const monthlyRunRate = netProfit * 4; // 4 Thursday nights/month in DC

    return {
        grossRevenue,
        fixedCosts,
        venueFee,
        hostStipend,
        activityCost,
        verificationCost,
        processingFees,
        totalCosts,
        netProfit,
        marginPct,
        breakEvenSeats,
        expectedAttendees,
        standbyRecommended,
        monthlyRunRate,
        costPerSeat: totalCosts / poolSize
    };
}
