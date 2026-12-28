export const SAAS_PRESETS = {
    midmarket: {
        id: 'midmarket',
        label: 'Regalata Themall Inc. (Mid Market)',
        shortLabel: 'Mid-Market',
        description: 'B2B workflow or DevOps software sold to directors and VPs ($18k ACV).',
        acv: 18000,
        grossMarginPct: 80,
        annualChurnPct: 18,
        monthlyRetainer: 10000,
        baseMonthlyVisits: 2800,
        salesCostPct: 35
    },
    smb: {
        id: 'smb',
        label: 'Savlanta Bananas (Self Serve)',
        shortLabel: 'SMB PLG',
        description: 'Self-serve B2B app with high search volume and faster signups ($4.8k ACV).',
        acv: 4800,
        grossMarginPct: 82,
        annualChurnPct: 26,
        monthlyRetainer: 7500,
        baseMonthlyVisits: 8500,
        salesCostPct: 35
    },
    enterprise: {
        id: 'enterprise',
        label: 'Westheimer Cloud (Enterprise)',
        shortLabel: 'Enterprise',
        description: 'Complex security or data platform with long sales cycles and high retention ($60k ACV).',
        acv: 60000,
        grossMarginPct: 78,
        annualChurnPct: 12,
        monthlyRetainer: 15000,
        baseMonthlyVisits: 1250,
        salesCostPct: 35
    }
};

export const STRATEGY_MIXES = {
    tofu: {
        id: 'tofu',
        label: 'Traffic-First (TOFU Heavy)',
        badge: 'High Clicks, Low Intent',
        description: 'Broad educational blog posts and glossary pages. High Google Analytics sessions, but low demo conversion.',
        trafficMult: 1.65,
        visitToMql: 0.0038,
        mqlToSql: 0.18,
        sqlToWon: 0.14
    },
    balanced: {
        id: 'balanced',
        label: 'Balanced Full-Funnel',
        badge: 'Steady Blend',
        description: 'Pairs category education with middle-funnel templates and solution pages.',
        trafficMult: 1.00,
        visitToMql: 0.0095,
        mqlToSql: 0.25,
        sqlToWon: 0.18
    },
    bofu: {
        id: 'bofu',
        label: 'Buyer-Intent (BOFU Focus)',
        badge: 'Customer Generation',
        description: 'Comparison pages, ROI calculators, integration hubs, and pricing guides targeting active buyers.',
        trafficMult: 0.65,
        visitToMql: 0.0175,
        mqlToSql: 0.34,
        sqlToWon: 0.23
    }
};

// Realistic 12-month organic SEO compound ramp
export const SEO_RAMP_CURVE = [
    0.10, 0.18, 0.28, 0.40, 0.52, 0.65,
    0.76, 0.85, 0.92, 0.96, 1.00, 1.05
];
