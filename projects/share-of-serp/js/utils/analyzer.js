import { SURFACES } from '../data/datasets.js';

export function analyzeSerpRows(rows) {
    const surfaceTotals = {};
    SURFACES.forEach(s => {
        surfaceTotals[s.id] = { brand: 0, competitor: 0, thirdParty: 0, total: 0 };
    });

    let brandSlots = 0;
    let competitorSlots = 0;
    let thirdPartySlots = 0;
    let totalSlots = 0;

    const scoredRows = rows.map(row => {
        let rowBrand = 0;
        let rowComp = 0;
        const missedSurfaces = [];
        const ownedSurfaces = [];

        SURFACES.forEach(s => {
            const owner = row.surfaces?.[s.id] || 'thirdParty';
            surfaceTotals[s.id].total += 1;
            totalSlots += 1;

            if (owner === 'brand') {
                surfaceTotals[s.id].brand += 1;
                brandSlots += 1;
                rowBrand += 1;
                ownedSurfaces.push(s.shortLabel);
            } else if (owner === 'competitor') {
                surfaceTotals[s.id].competitor += 1;
                competitorSlots += 1;
                rowComp += 1;
                missedSurfaces.push(s.shortLabel);
            } else {
                surfaceTotals[s.id].thirdParty += 1;
                thirdPartySlots += 1;
                missedSurfaces.push(s.shortLabel);
            }
        });

        const brandSharePct = Math.round((rowBrand / SURFACES.length) * 100);
        const funnelWeight = row.funnel === 'BOFU' ? 3 : row.funnel === 'MOFU' ? 2 : 1;
        const priorityScore = (SURFACES.length - rowBrand) * funnelWeight * 10 + (rowComp * 5);

        let urgency = 'Monitor';
        let urgencyClass = 'badge-green';
        if (brandSharePct <= 20 && row.funnel === 'BOFU') {
            urgency = 'Critical Gap';
            urgencyClass = 'badge-red';
        } else if (brandSharePct <= 40) {
            urgency = 'High Priority';
            urgencyClass = 'badge-amber';
        }

        return {
            ...row,
            rowBrand,
            rowComp,
            brandSharePct,
            ownedSurfaces,
            missedSurfaces,
            priorityScore,
            urgency,
            urgencyClass
        };
    });

    scoredRows.sort((a, b) => b.priorityScore - a.priorityScore);

    const safePct = (num, den) => (den > 0 ? Math.round((num / den) * 100) : 0);

    const surfaceBreakdown = SURFACES.map(s => {
        const t = surfaceTotals[s.id];
        const brandPct = safePct(t.brand, t.total);
        const compPct = safePct(t.competitor, t.total);
        return {
            ...s,
            brandCount: t.brand,
            compCount: t.competitor,
            total: t.total,
            brandPct,
            compPct,
            level: brandPct >= 55 ? 'high' : brandPct >= 30 ? 'mid' : 'low'
        };
    });

    const criticalCount = scoredRows.filter(r => r.urgency === 'Critical Gap' || r.urgency === 'High Priority').length;

    return {
        brandSharePct: safePct(brandSlots, totalSlots),
        competitorSharePct: safePct(competitorSlots, totalSlots),
        thirdPartySharePct: Math.max(0, 100 - safePct(brandSlots, totalSlots) - safePct(competitorSlots, totalSlots)),
        totalSlots,
        brandSlots,
        competitorSlots,
        criticalCount,
        surfaceBreakdown,
        scoredRows
    };
}
