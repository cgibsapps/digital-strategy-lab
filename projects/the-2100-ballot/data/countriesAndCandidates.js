/**
 * The 2100 Ballot, Countries, Eras, and Non-Partisan Policy Archetypes
 * Calibrated to EDGAR 2026 (2025 global inventory: 55.0 GtCO2e incl. LULUCF / 54.1 Gt excl. LULUCF),
 * UNEP Emissions Gap Report 2026 ("The Point of Return"), and Climate Action Tracker Nov 2026 (COP31).
 */

export const ERAS = [
    {
        id: 'e1',
        index: 0,
        label: '2026–2029',
        shortLabel: '2026–29',
        startYear: 2026,
        endYear: 2029,
        headline: 'The Grid & Industrial Lock-In Window',
        summary: 'Power plants, factories, and transmission lines built this decade run for 30–40 years. Choices here decide whether global emissions finally peak before 2030.'
    },
    {
        id: 'e2',
        index: 1,
        label: '2030–2034',
        shortLabel: '2030–34',
        startYear: 2030,
        endYear: 2034,
        headline: 'Crossing 1.5°C & Clean-Tech Scale',
        summary: 'Long-term warming temporarily crosses 1.5°C around 2030. Leadership here determines whether emissions fall sharply (~7%/yr) or stay stuck near record highs.'
    },
    {
        id: 'e3',
        index: 2,
        label: '2035–2039',
        shortLabel: '2035–39',
        startYear: 2035,
        endYear: 2039,
        headline: 'Heavy Industry, Coal Phase-Out & Forests',
        summary: 'Clean power alone is not enough. Leaders now tackle steel, cement, aviation, methane leaks, and protecting tropical carbon sinks like the Amazon and Indonesian peatlands.'
    },
    {
        id: 'e4',
        index: 3,
        label: '2040–2060',
        shortLabel: '2040–60',
        startYear: 2040,
        endYear: 2060,
        headline: 'Net-Zero Finish Line & Carbon Drawdown',
        summary: 'Holding low emissions while scaling carbon removal (CDR) and ecosystem restoration determines whether warming bends back below 1.5°C by 2100 or climbs past 2.7°C.'
    }
];

export const ARCHETYPES = [
    {
        code: 0,
        id: 'extraction',
        name: 'Extraction & Deregulation First',
        shortName: 'Extraction First',
        tag: 'Fossil Expansion',
        color: '#B44332',
        bgTint: '#FDF2F0',
        annualRate: 0.017,
        techExportBoost: -0.30,
        tradeLever: -0.20,
        forestFactor: -0.45,
        cdrContribution: 0.0,
        backlashScore: 22,
        capexIntensity: 20,
        summary: 'Expands oil, gas, and coal output, rolls back emissions standards, and exits binding climate accords to prioritize near-term fossil supply.',
        upside: 'Lowest immediate regulatory friction and strong appeal in legacy fossil-producing regions.',
        tradeoff: 'Cedes clean-tech export markets to rivals while locking in severe post-2040 insurance, heat, and food-price shocks.'
    },
    {
        code: 1,
        id: 'status_quo',
        name: 'Status-Quo Incrementalist',
        shortName: 'Incrementalist',
        tag: 'Current Pace',
        color: '#9A6B26',
        bgTint: '#FBF6EC',
        annualRate: -0.005,
        techExportBoost: 0.05,
        tradeLever: 0.05,
        forestFactor: 0.0,
        cdrContribution: 0.04,
        backlashScore: 15,
        capexIntensity: 40,
        summary: 'Keeps climate pledges on paper and lets renewables grow organically, but avoids politically risky coal closures, carbon pricing, or permitting fights.',
        upside: 'Lowest immediate voter pushback and minimal near-term disruption to incumbent utilities or automakers.',
        tradeoff: 'Mirrors the stalled 2021–2026 global path (~2.7°C), silently pushing trillions in adaptation bills onto homeowners and taxpayers.'
    },
    {
        code: 2,
        id: 'cleantech_hawk',
        name: 'Industrial Clean-Tech Hawk',
        shortName: 'Clean-Tech Hawk',
        tag: 'Wright’s Law Engine',
        color: '#1E6B7B',
        bgTint: '#EEF7F9',
        annualRate: -0.030,
        techExportBoost: 0.80,
        tradeLever: 0.55,
        forestFactor: 0.45,
        cdrContribution: 0.30,
        backlashScore: 34,
        capexIntensity: 82,
        summary: 'Treats solar, batteries, modern grids, nuclear baseload, and EVs as national security and industrial dominance, investing heavily to make clean power the cheapest choice.',
        upside: 'Triggers Wright’s Law cost drops that spill across borders, letting clean energy win on pure economics even in reluctant nations.',
        tradeoff: 'Requires large upfront public/private capital, faster grid permitting, and managing critical-mineral supply chains.'
    },
    {
        code: 3,
        id: 'decarbonizer',
        name: 'Full-Speed Decarbonizer',
        shortName: 'Full Decarbonizer',
        tag: 'Paris Turnaround',
        color: '#1F6E4A',
        bgTint: '#EEF8F2',
        annualRate: -0.084,
        techExportBoost: 0.95,
        tradeLever: 1.00,
        forestFactor: 0.95,
        cdrContribution: 1.00,
        backlashScore: 68,
        capexIntensity: 94,
        summary: 'Pairs clean-tech buildout with binding fossil phase-downs, strict methane rules, carbon border pricing (CBAM), forest protection, and scaled carbon removal.',
        upside: 'Fastest path to limiting peak overshoot near 1.72°C and bending global temperatures back below 1.5°C by 2100.',
        tradeoff: 'Highest near-term political risk: fuel/heating transitions and legacy job churn can spark voter backlash unless buffered with household rebates.'
    }
];

export const ARCHETYPE_BY_CODE = Object.fromEntries(ARCHETYPES.map(a => [a.code, a]));

export const COUNTRIES = [
    {
        id: 'china',
        name: 'China',
        shortName: 'China',
        flag: 'CN',
        sharePct: 29.5,
        baseGt: 16.23,
        trend2025: '+0.1% (near peak)',
        techWeight: 0.42,
        tradeWeight: 0.24,
        forestWeight: 0.08,
        cdrCapacityGt: 3.75,
        roleSummary: 'Largest emitter (~29.5%) and the manufacturing engine slashing global solar, battery, and EV prices.',
        contextNotes: {
            0: 'Extends domestic coal fleets and slows grid integration, stalling the clean-tech cost curve.',
            1: 'Keeps building record solar/EVs while continuing to permit backup coal plants, flat emissions through 2030.',
            2: 'Pairs grid storage and UHV transmission with clean-tech export dominance, peaking coal sharply.',
            3: 'Rapid coal phase-down, industrial steel/cement electrification, and heavy methane & carbon removal rollout.'
        }
    },
    {
        id: 'us',
        name: 'United States',
        shortName: 'United States',
        flag: 'US',
        sharePct: 11.4,
        baseGt: 6.27,
        trend2025: '+2.2% (AI power & gas/coal)',
        techWeight: 0.26,
        tradeWeight: 0.26,
        forestWeight: 0.10,
        cdrCapacityGt: 3.35,
        roleSummary: '#2 emitter (~11.4%), global capital anchor, and frontier hub for AI power grids, geothermal, nuclear, and CDR.',
        contextNotes: {
            0: 'Meets surging AI data-center demand with gas and coal extensions, expands LNG exports, and exits climate accords.',
            1: 'States and corporate buyers keep adding renewables, but federal grid permitting and oil/gas policy stay split.',
            2: 'Mobilizes federal permitting reform, nuclear/geothermal baseload, domestic battery supply chains, and grid expansion.',
            3: 'Rejoins global accords, sets economy-wide carbon standards, slashes oil/gas methane leaks, and leads commercial CDR.'
        }
    },
    {
        id: 'india',
        name: 'India',
        shortName: 'India',
        flag: 'IN',
        sharePct: 8.5,
        baseGt: 4.68,
        trend2025: '-0.2% (record solar surge)',
        techWeight: 0.12,
        tradeWeight: 0.10,
        forestWeight: 0.08,
        cdrCapacityGt: 1.60,
        roleSummary: 'Decisive 2030–2050 swing economy (~8.5%): whether rapid industrialization runs on coal or leaps directly to solar + storage.',
        contextNotes: {
            0: 'Prioritizes domestic coal mining and coal power plants to meet rapid cooling and factory electricity growth.',
            1: 'Expands massive solar parks while keeping coal as night-time baseload, causing slow emissions rise into the 2030s.',
            2: 'Scales domestic solar-plus-battery manufacturing, electrified rail, and efficient urban cooling to leapfrog coal.',
            3: 'Accelerates early coal retirement backed by international green finance, industrial green steel, and grid storage.'
        }
    },
    {
        id: 'eu',
        name: 'European Union',
        shortName: 'EU-27',
        flag: 'EU',
        sharePct: 5.8,
        baseGt: 3.19,
        trend2025: '-0.2% (-35.6% since 1990)',
        techWeight: 0.14,
        tradeWeight: 0.34,
        forestWeight: 0.06,
        cdrCapacityGt: 1.70,
        roleSummary: 'Smaller direct footprint (~5.8%), but huge global leverage through Carbon Border Tariffs (CBAM) and clean industrial rules.',
        contextNotes: {
            0: 'Suspends Green Deal timelines and weakens CBAM tariffs to relieve energy-intensive manufacturers.',
            1: 'Maintains existing 2030 targets but slows heat-pump, EV, and agricultural reforms amid voter fatigue.',
            2: 'Double-downs on grid interconnects, offshore wind, nuclear/clean industry competitiveness, and strict CBAM standards.',
            3: 'Enforces 90% 2040 emissions cuts, expands CBAM to global supply chains, and funds green-transition rebates for households.'
        }
    },
    {
        id: 'brazil',
        name: 'Brazil',
        shortName: 'Brazil',
        flag: 'BR',
        sharePct: 2.4,
        baseGt: 1.32,
        trend2025: '-0.9% (Amazon cuts)',
        techWeight: 0.03,
        tradeWeight: 0.03,
        forestWeight: 0.44,
        cdrCapacityGt: 2.00,
        roleSummary: 'Direct share is ~2.4%, but Amazon forest protection governs South American rainfall and one of Earth’s biggest carbon sinks.',
        contextNotes: {
            0: 'Weakens Amazon monitoring and expands frontier cattle/soy clearing plus offshore oil drilling.',
            1: 'Slows deforestation unevenly while balancing agribusiness expansion with hydropower and biofuels.',
            2: 'Pairs bio-economy exports, clean hydro/wind grids, and satellite enforcement to curb illegal forest clearing.',
            3: 'Achieves zero deforestation by 2030 and launches large-scale Amazon/Cerrado reforestation as a global carbon sink.'
        }
    },
    {
        id: 'indonesia',
        name: 'Indonesia',
        shortName: 'Indonesia',
        flag: 'ID',
        sharePct: 2.5,
        baseGt: 1.38,
        trend2025: '+1.2% (coal & nickel)',
        techWeight: 0.03,
        tradeWeight: 0.03,
        forestWeight: 0.24,
        cdrCapacityGt: 1.05,
        roleSummary: 'Key Southeast Asian lever (~2.5%): coal-powered nickel smelting for EV batteries and carbon-rich tropical peatlands.',
        contextNotes: {
            0: 'Expands captive coal power for nickel smelters and loosens palm-oil peatland drainage rules.',
            1: 'Adds renewables slowly while keeping young coal plants operating through the 2030s.',
            2: 'Electrifies nickel refining with geothermal/solar grids and enforces peatland fire prevention.',
            3: 'Retires coal early via transition finance, restores degraded peatlands, and sets clean-mineral export standards.'
        }
    }
];

export const REST_OF_WORLD = {
    id: 'row',
    name: 'Rest of World (189 Nations)',
    sharePct: 39.9,
    baseGt: 21.93,
    cdrCapacityGt: 4.10
};
