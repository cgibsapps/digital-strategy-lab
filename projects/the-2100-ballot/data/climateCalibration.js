/**
 * Calibrated Climate Physics & Economic Benchmark Parameters (Late-2026)
 * Anchored to EDGAR 2026, UNEP Emissions Gap Report 2026, Climate Action Tracker Nov 2026, and NGFS Phase V.
 */

export const CLIMATE_CONSTANTS = {
    startYear: 2026,
    endYear: 2100,
    baseYearWarmingC: 1.38,
    baseEmissionsGt: 55.0,
    committedMomentumC: 0.25,
    tcrePer1000Gt: 0.360,
    nonCo2CoolingFactor: 0.0040,
    uncertaintyFraction: 0.115,
    delayOptions: [0, 5, 10, 15],
    keyThresholds: [
        { temp: 1.5, label: '1.5°C Paris Goal', color: '#1F6E4A' },
        { temp: 2.0, label: '2.0°C High-Risk Line', color: '#B4691E' },
        { temp: 2.7, label: '2.7°C (2026 Baseline)', color: '#B44332' }
    ]
};

export const PUBLISHED_BENCHMARKS = [
    {
        id: 'cat_current',
        source: 'Climate Action Tracker (Nov 2026)',
        scenario: 'Current Policies & Action',
        warming2100: '+2.7°C (range 2.5°C–2.9°C)',
        note: 'Fifth consecutive year of stalled global policy progress.'
    },
    {
        id: 'cat_pledges',
        source: 'Climate Action Tracker (Nov 2026)',
        scenario: 'All Pledges & Net-Zero Targets Met',
        warming2100: '+2.1°C (Optimistic: +1.9°C)',
        note: 'Even full delivery of current promises falls short of 1.5°C without stronger 2035 cuts.'
    },
    {
        id: 'unep_turnaround',
        source: 'UNEP Emissions Gap Report (Oct 2026)',
        scenario: 'Point of Return (Paris Turnaround)',
        warming2100: 'Peak ~1.7°C–1.8°C → <1.5°C by 2100',
        note: 'Requires cutting emissions ~18% by 2030, ~45% by 2035, ~69% by 2040 + durable CDR.'
    }
];
