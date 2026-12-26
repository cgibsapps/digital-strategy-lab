/**
 * Beyond Weather: The 6-Domain Systems Cascade Model
 * Translates warming (°C at selected horizon year), peak overshoot, forest/land choices,
 * and transition policy intensity into tangible real-world outcomes across 6 domains.
 */

export const CASCADE_DOMAINS = [
    { id: 'overview', label: 'All 6 Domains', shortLabel: 'All 6' },
    { id: 'earth', label: 'Earth & Tipping Points', shortLabel: 'Earth' },
    { id: 'finance', label: 'Finance & Insurance', shortLabel: 'Finance' },
    { id: 'food', label: 'Food, Water & Trade', shortLabel: 'Food & Trade' },
    { id: 'social', label: 'Social & Human Health', shortLabel: 'Health & Society' },
    { id: 'geopolitics', label: 'Geopolitics & Stability', shortLabel: 'Geopolitics' },
    { id: 'markets', label: 'Market Sectors', shortLabel: 'Markets' }
];

export const HORIZON_YEARS = [2035, 2050, 2100];

function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
}

function lerp(a, b, t) {
    return a + (b - a) * clamp(t, 0, 1);
}

function warmingStress(tempC, peakC) {
    const eff = 0.72 * tempC + 0.28 * Math.max(tempC, peakC);
    const excess = Math.max(0, eff - 1.35);
    const raw = excess * 28 + Math.pow(Math.max(0, eff - 1.85), 1.85) * 24;
    return clamp(raw, 4, 100);
}

function bandLabel(score) {
    if (score < 28) return { text: 'Contained', tone: 'good' };
    if (score < 52) return { text: 'Elevated', tone: 'warn' };
    if (score < 76) return { text: 'Severe', tone: 'high' };
    return { text: 'Systemic Crisis', tone: 'critical' };
}

export function evaluateTippingPoints(tempC, peakC, avgForestFactor) {
    const effPeak = Math.max(tempC, peakC);
    const amazonBonus = avgForestFactor * 0.28;

    const elements = [
        {
            id: 'coral',
            name: 'Warm-Water Coral Reefs',
            thresholdC: 1.5,
            riskTemp: effPeak,
            note: 'Even temporary 1.5°C–1.7°C overshoot triggers major bleaching; keeping peak low preserves recovery refuges.'
        },
        {
            id: 'greenland',
            name: 'Greenland Ice Sheet',
            thresholdC: 1.8,
            riskTemp: effPeak,
            note: 'Sustained warming above ~1.8°C risks multi-century melt momentum locking in meters of long-term sea rise.'
        },
        {
            id: 'wais',
            name: 'West Antarctic Ice Sheet',
            thresholdC: 2.0,
            riskTemp: effPeak,
            note: 'Warm ocean currents destabilizing marine glaciers accelerate global coastal flood risk.'
        },
        {
            id: 'permafrost',
            name: 'Boreal Permafrost Carbon',
            thresholdC: 2.2,
            riskTemp: effPeak,
            note: 'Thawing Arctic soils release trapped CO₂ and methane, adding self-reinforcing warming.'
        },
        {
            id: 'amazon',
            name: 'Amazon Rainforest Dieback',
            thresholdC: 2.4 + amazonBonus,
            riskTemp: effPeak,
            note: 'Driven by both heat/drought and deforestation. Strong Brazilian forest protection dramatically raises resilience.'
        }
    ];

    return elements.map(el => {
        const margin = el.riskTemp - el.thresholdC;
        let status = 'Safe Buffer';
        let tone = 'good';
        let riskPct = clamp(Math.round(35 + margin * 55), 8, 98);

        if (margin >= 0.35) {
            status = 'Likely Crossed';
            tone = 'critical';
        } else if (margin >= 0.0) {
            status = 'Threshold Breached';
            tone = 'high';
        } else if (margin >= -0.35) {
            status = 'At-Risk Zone';
            tone = 'warn';
        }
        return { ...el, status, tone, riskPct };
    });
}

export function computeCascadeReport(simResult, horizonYear = 2050) {
    const pt = simResult.series.find(s => s.year === horizonYear) || simResult.series[simResult.series.length - 1];
    const tempC = pt.tempC;
    const peakC = simResult.peakWarmingC;
    const yearFactor = (horizonYear - 2026) / (2100 - 2026);
    const stress = warmingStress(tempC, peakC);
    const transitionSpeed = simResult.avgCleanTechScore;
    const backlashRisk = simResult.voterBacklashIndex;
    const tradeCoop = simResult.avgTradeCoop;

    // 1. EARTH & TIPPING POINTS
    const heatwaveMultiplier = Number((1.9 + Math.pow(Math.max(0, tempC - 1.2), 1.65) * 2.85).toFixed(1));
    const seaLevelCm = Math.round(lerp(14, 34, yearFactor) + Math.pow(Math.max(0, tempC - 1.3), 1.45) * lerp(8, 36, yearFactor));
    const wildfireIndex = Math.round(clamp(18 + (tempC - 1.3) * 38, 12, 99));
    const tippingPoints = evaluateTippingPoints(tempC, peakC, simResult.avgForestFactor);
    const crossedCount = tippingPoints.filter(t => t.tone === 'critical' || t.tone === 'high').length;

    // 2. FINANCE & INSURANCE MARKETS (NGFS Phase V calibrated)
    const physicalGdpDragPct = Number((Math.pow(Math.max(0, tempC - 1.25), 1.72) * lerp(2.2, 6.4, yearFactor)).toFixed(1));
    const nearTermTransitionDrag = horizonYear <= 2035 ? Number((transitionSpeed * 1.1).toFixed(1)) : Number((transitionSpeed * 0.25).toFixed(1));
    const totalGdpImpactPct = Number((physicalGdpDragPct + nearTermTransitionDrag).toFixed(1));
    const uninsurableIndex = Math.round(clamp(16 + stress * 0.82 * lerp(0.58, 1.08, yearFactor), 10, 98));
    const strandedFossilRisk = transitionSpeed > 0.6
        ? (horizonYear <= 2040 ? 'High (Orderly Write-Down)' : 'Mostly Retired')
        : 'Low Near-Term / Late Crash Risk';
    const muniBondStress = bandLabel(uninsurableIndex);

    // 3. FOOD, WATER & TRADE
    const cropVolatilityPct = Math.round(clamp(9 + Math.pow(Math.max(0, tempC - 1.3), 1.48) * 18 * lerp(0.65, 1.15, yearFactor), 6, 68));
    const groceryInflationAdd = Number((0.4 + (cropVolatilityPct / 100) * 5.2).toFixed(1));
    const waterStressBillions = Number(clamp(2.1 + (tempC - 1.3) * 1.45 * lerp(0.65, 1.15, yearFactor), 1.8, 5.4).toFixed(1));
    const chokepointRisk = bandLabel(clamp(22 + stress * 0.78, 15, 96));

    // 4. SOCIAL FABRIC & HUMAN HEALTH
    const laborLossPct = Number(clamp(1.2 + Math.pow(Math.max(0, tempC - 1.3), 1.55) * 3.1 * lerp(0.65, 1.12, yearFactor), 0.9, 13.5).toFixed(1));
    const displacedMillions = Math.round(clamp(28 + Math.pow(Math.max(0, tempC - 1.35), 1.65) * 95 * lerp(0.45, 1.15, yearFactor), 20, 420));
    const healthStrain = bandLabel(clamp(18 + stress * 0.84, 14, 98));
    const airQualityGain = transitionSpeed >= 0.65
        ? 'Major Urban Air-Quality Win (less coal/diesel smog)'
        : (transitionSpeed >= 0.35 ? 'Modest Air-Quality Improvement' : 'Worsening Wildfire Smoke & Fossil Smog');

    // 5. GEOPOLITICS & STABILITY
    const mineralCompetition = transitionSpeed >= 0.6 ? 'High (Clean-Tech Race)' : 'Moderate';
    const waterFriction = bandLabel(clamp(20 + stress * 0.80, 14, 97));
    const allianceTone = tradeCoop >= 0.55
        ? 'Clean-Tech Trade & CBAM Alliances'
        : (tradeCoop >= 0.15 ? 'Fragmented Bilateral Deals' : 'Resource Nationalism & Climate Friction');
    const migrationPolitics = bandLabel(clamp(22 + (displacedMillions / 3.8), 16, 98));

    // 6. MARKET SECTORS
    const sectors = [
        {
            name: 'Grid Hardware, Storage & HVDC',
            outlook: transitionSpeed >= 0.5 ? 'Booming Tailwind' : 'Steady Growth',
            tone: transitionSpeed >= 0.5 ? 'good' : 'neutral',
            driver: transitionSpeed >= 0.5
                ? 'Multi-decade grid modernization, battery storage, and AI power buildout.'
                : 'Slower policy pull, though resilience upgrades after storm outages still drive spend.'
        },
        {
            name: 'Clean Baseload (Nuclear & Geothermal)',
            outlook: transitionSpeed >= 0.55 ? 'Strong Expansion' : 'Selective Growth',
            tone: transitionSpeed >= 0.55 ? 'good' : 'neutral',
            driver: '24/7 carbon-free power for data centers and heavy industry locks in long-term contracts.'
        },
        {
            name: 'Water Tech, Cooling & Adaptation',
            outlook: stress >= 48 ? 'Urgent Mandatory Spend' : 'Steady Resilience Spend',
            tone: stress >= 48 ? 'warn' : 'good',
            driver: stress >= 48
                ? 'High warming forces emergency municipal spend on desalination, flood walls, and cooling.'
                : 'Planned infrastructure upgrades without crisis-level emergency borrowing.'
        },
        {
            name: 'Property Insurance & Reinsurance',
            outlook: uninsurableIndex >= 62 ? 'Severe Margin & Exit Crisis' : (uninsurableIndex >= 40 ? 'Repricing & Retreat' : 'Stabilizing'),
            tone: uninsurableIndex >= 62 ? 'critical' : (uninsurableIndex >= 40 ? 'warn' : 'good'),
            driver: uninsurableIndex >= 62
                ? 'Wildfire, hail, and coastal flood losses force private insurers out of entire regions.'
                : 'Risk remains elevated from locked-in warming, but avoids catastrophic uninsurability spirals.'
        },
        {
            name: 'Resilient AgTech & Precision Irrigation',
            outlook: cropVolatilityPct >= 25 ? 'High Demand Under Stress' : 'Steady Modernization',
            tone: 'good',
            driver: 'Drought-tolerant seeds, drip irrigation, and cold-chain protection gain pricing power.'
        },
        {
            name: 'Thermal Coal & High-Cost Oil/Gas',
            outlook: transitionSpeed >= 0.58 ? 'Structural Decline / Stranded Risk' : 'Near-Term Cash, Late Demand Cliff',
            tone: transitionSpeed >= 0.58 ? 'high' : 'warn',
            driver: transitionSpeed >= 0.58
                ? 'Cheaper solar+storage and carbon tariffs rapidly erode utilization and asset values.'
                : 'Strong near-term cashflows, but growing exposure to sudden climate-shock policy pivots.'
        },
        {
            name: 'Carbon-Heavy Steel, Cement & Chemicals',
            outlook: tradeCoop >= 0.5 ? 'Green-Process Split' : 'Delayed Modernization',
            tone: tradeCoop >= 0.5 ? 'warn' : 'neutral',
            driver: tradeCoop >= 0.5
                ? 'CBAM tariffs reward clean electric-arc steelmakers while penalizing coal-blast exporters.'
                : 'Lower near-term compliance cost, but higher exposure to energy and water disruptions.'
        },
        {
            name: 'Unhedged Coastal & High-Heat Real Estate',
            outlook: uninsurableIndex >= 60 ? 'Structural Valuation Erosion' : (uninsurableIndex >= 38 ? 'Rising Carry Costs' : 'Manageable Adaptation'),
            tone: uninsurableIndex >= 60 ? 'critical' : (uninsurableIndex >= 38 ? 'warn' : 'good'),
            driver: 'Mortgage availability tracks home-insurance premiums and municipal flood/heat resilience.'
        }
    ];

    return {
        horizonYear,
        tempC,
        peakC,
        stress,
        overallBand: bandLabel(stress),
        summaryStats: {
            gdpDragPct: totalGdpImpactPct,
            uninsurableIndex,
            cropVolatilityPct,
            laborLossPct,
            displacedMillions,
            crossedCount
        },
        domains: {
            earth: {
                score: Math.round(stress),
                band: bandLabel(stress),
                headline: crossedCount === 0
                    ? 'Major tipping points held back; extreme weather stays manageable with planned adaptation.'
                    : `${crossedCount} of 5 major Earth tipping points enter breached or high-risk territory.`,
                metrics: [
                    { label: 'Extreme Heatwave Frequency', value: `${heatwaveMultiplier}×`, sub: 'vs. pre-industrial baseline' },
                    { label: 'Projected Sea-Level Rise', value: `+${seaLevelCm} cm`, sub: `by ${horizonYear} (global median)` },
                    { label: 'Wildfire & Drought Stress', value: `${wildfireIndex}/100`, sub: bandLabel(wildfireIndex).text },
                    { label: 'Tipping Points Breached', value: `${crossedCount} / 5`, sub: 'Coral, Ice Sheets, Permafrost, Amazon' }
                ],
                tippingPoints
            },
            finance: {
                score: uninsurableIndex,
                band: muniBondStress,
                headline: totalGdpImpactPct >= 7
                    ? 'Physical climate shocks overwhelm insurance markets and weigh heavily on global GDP.'
                    : (transitionSpeed >= 0.55
                        ? 'Higher near-term clean-grid capex avoids severe late-century physical GDP losses.'
                        : 'Gradual insurance repricing and rising adaptation bills nibble at household wealth.'),
                metrics: [
                    { label: `Global GDP Drag (${horizonYear})`, value: `-${totalGdpImpactPct}%`, sub: `Physical: -${physicalGdpDragPct}% | Transition: -${nearTermTransitionDrag}%` },
                    { label: 'Uninsurable Property Index', value: `${uninsurableIndex}/100`, sub: muniBondStress.text },
                    { label: 'Stranded Fossil-Asset Risk', value: strandedFossilRisk, sub: 'Coal & high-cost hydrocarbon write-downs' },
                    { label: 'Voter / Transition Friction', value: `${Math.round(backlashRisk)}/100`, sub: backlashRisk > 52 ? 'Needs household rebates to stay durable' : 'Politically manageable pace' }
                ]
            },
            food: {
                score: clamp(Math.round(cropVolatilityPct * 1.45), 10, 98),
                band: bandLabel(cropVolatilityPct * 1.45),
                headline: cropVolatilityPct >= 30
                    ? 'Simultaneous breadbasket heatwaves and canal droughts keep grocery prices volatile.'
                    : 'Regional weather spikes persist, but global grain supply chains remain resilient.',
                metrics: [
                    { label: 'Staple Crop Yield Volatility', value: `±${cropVolatilityPct}%`, sub: 'Wheat, corn, rice, coffee & cocoa swings' },
                    { label: 'Added Grocery Inflation', value: `+${groceryInflationAdd}%/yr`, sub: 'Climate-driven supply pressure' },
                    { label: 'River-Basin Water Stress', value: `${waterStressBillions}B people`, sub: 'Facing seasonal freshwater shortages' },
                    { label: 'Maritime Chokepoint Risk', value: chokepointRisk.text, sub: 'Panama drought & port storm disruptions' }
                ]
            },
            social: {
                score: clamp(Math.round(18 + stress * 0.84), 14, 98),
                band: healthStrain,
                headline: laborLossPct >= 5
                    ? 'Extreme heat cuts outdoor construction and farm hours while straining public hospitals.'
                    : 'Cleaner energy cuts urban air pollution while adaptation keeps heat risks manageable.',
                metrics: [
                    { label: 'Outdoor Labor-Hour Loss', value: `-${laborLossPct}%`, sub: 'Construction, farming & logistics heat drag' },
                    { label: 'Displacement Pressure', value: `${displacedMillions}M`, sub: 'Cumulative internal & regional climate movers' },
                    { label: 'Public Health Strain', value: healthStrain.text, sub: 'Heatstroke, vector shifts & smoke days' },
                    { label: 'Urban Air Quality', value: airQualityGain, sub: 'Co-benefit of cleaner power & transport' }
                ]
            },
            geopolitics: {
                score: clamp(Math.round(20 + stress * 0.78), 14, 98),
                band: waterFriction,
                headline: tradeCoop >= 0.55
                    ? 'Clean-tech trade blocs and carbon border rules reward early industrial movers.'
                    : 'Resource friction, freshwater disputes, and disaster migration heighten global tensions.',
                metrics: [
                    { label: 'Trade & Climate Alignment', value: allianceTone, sub: 'CBAM & clean-supply-chain cooperation' },
                    { label: 'Transboundary Water Tension', value: waterFriction.text, sub: 'Indus, Mekong, Nile & Colorado basins' },
                    { label: 'Critical-Mineral Race', value: mineralCompetition, sub: 'Lithium, copper, nickel & grid transformers' },
                    { label: 'Migration Polarization Risk', value: migrationPolitics.text, sub: 'Domestic political pressure from displacement' }
                ]
            },
            markets: {
                score: Math.round(stress),
                band: bandLabel(stress),
                headline: transitionSpeed >= 0.55
                    ? 'Capital rotates rapidly into grid hardware, storage, clean baseload, and resilient ag.'
                    : 'Adaptation and water firms see crisis demand while insurers and coastal real estate reprice.',
                sectors
            }
        }
    };
}
