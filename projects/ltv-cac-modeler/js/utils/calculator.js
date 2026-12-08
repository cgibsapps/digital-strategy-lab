import { STRATEGY_MIXES, SEO_RAMP_CURVE } from '../data/presets.js';

export function calculateForecast(inputs) {
    const mix = STRATEGY_MIXES[inputs.mixId] || STRATEGY_MIXES.balanced;
    const grossMarginDec = inputs.grossMarginPct / 100;
    const churnDec = Math.max(inputs.annualChurnPct / 100, 0.01);
    const salesCostDec = (inputs.salesCostPct ?? 35) / 100;

    // Customer Lifetime Value = (ACV * Gross Margin %) / Annual Churn %
    const ltv = (inputs.acv * grossMarginDec) / churnDec;
    const monthlyGrossProfitPerCustomer = (inputs.acv * grossMarginDec) / 12;

    let cumProgramCost = 0;
    let cumTotalAcqCost = 0;
    let cumRevenue = 0;
    let totalVisits = 0;
    let totalMqls = 0;
    let totalSqls = 0;
    let totalWon = 0;
    let programBreakEvenMonth = null;

    const months = SEO_RAMP_CURVE.map((rampFactor, idx) => {
        const monthNum = idx + 1;
        const visits = inputs.baseMonthlyVisits * mix.trafficMult * rampFactor;
        const mqls = visits * mix.visitToMql;
        const sqls = mqls * mix.mqlToSql;
        const won = sqls * mix.sqlToWon;
        const revenue = won * inputs.acv;
        const salesCost = revenue * salesCostDec;

        cumProgramCost += inputs.monthlyRetainer;
        cumTotalAcqCost += inputs.monthlyRetainer + salesCost;
        cumRevenue += revenue;

        totalVisits += visits;
        totalMqls += mqls;
        totalSqls += sqls;
        totalWon += won;

        if (programBreakEvenMonth === null && cumRevenue >= cumProgramCost) {
            programBreakEvenMonth = monthNum;
        }

        return {
            month: `Mo ${monthNum}`,
            visits: Math.round(visits),
            mqls: Number(mqls.toFixed(1)),
            sqls: Number(sqls.toFixed(1)),
            won: Number(won.toFixed(2)),
            monthlyRevenue: Math.round(revenue),
            cumProgramCost: Math.round(cumProgramCost),
            cumRevenue: Math.round(cumRevenue)
        };
    });

    const annualProgramCost = inputs.monthlyRetainer * 12;
    const blendedCac = totalWon > 0 ? cumTotalAcqCost / totalWon : 0;
    const ltvCacRatio = blendedCac > 0 ? ltv / blendedCac : 0;
    const cacPaybackMonths = monthlyGrossProfitPerCustomer > 0
        ? blendedCac / monthlyGrossProfitPerCustomer
        : 0;
    const totalPipeline = totalSqls * inputs.acv;
    const programRoiMultiple = annualProgramCost > 0 ? cumRevenue / annualProgramCost : 0;

    let status = 'green';
    let statusLabel = 'Exceeds B2B Benchmark (3.0x+ LTV:CAC)';
    let statusSummary = 'Unit economics are strong. Content spend generates high-intent pipeline with fast customer payback, creating a strong business case for budget expansion.';

    if (ltvCacRatio < 2.5) {
        status = 'red';
        statusLabel = 'Below SaaS Benchmark (< 2.5x LTV:CAC)';
        statusSummary = 'High traffic volume is not converting into enough closed revenue to justify acquisition costs. Shift content focus from broad educational posts to buyer-intent comparison and solution pages.';
    } else if (ltvCacRatio < 3.5) {
        status = 'amber';
        statusLabel = 'Viable, Ready for Funnel Optimization (2.5x–3.4x)';
        statusSummary = 'The program is profitable over the customer lifetime, but tightening conversion rates on high-intent pages will accelerate payback and improve executive confidence.';
    }

    return {
        mix,
        ltv: Math.round(ltv),
        cac: Math.round(blendedCac),
        ltvCacRatio: Number(ltvCacRatio.toFixed(1)),
        cacPaybackMonths: Number(cacPaybackMonths.toFixed(1)),
        programBreakEvenMonth,
        annualProgramCost: Math.round(annualProgramCost),
        totalPipeline: Math.round(totalPipeline),
        totalRevenue: Math.round(cumRevenue),
        programRoiMultiple: Number(programRoiMultiple.toFixed(1)),
        totalVisits: Math.round(totalVisits),
        totalMqls: Math.round(totalMqls),
        totalSqls: Math.round(totalSqls),
        totalWon: Number(totalWon.toFixed(1)),
        status,
        statusLabel,
        statusSummary,
        months
    };
}
