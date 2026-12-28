export const INITIAL_ACCOUNTS = [
    {
        id: 'nexacloud',
        name: 'Regalata Themall Inc.',
        vertical: 'B2B Cloud Security',
        mrr: 14000,
        renewalDays: 42,
        nsmAttainment: 72,
        csat: 3.6,
        pocStatus: 'left_company', // 'stable' | 'left_company' | 'new_job_alumni'
        slackHealth: 'slow',       // 'active' | 'quiet' | 'slow'
        services: ['Content & SEO'],
        availableCrossSell: 'Paid Search & Comparison Capture (+$6,000/mo)',
        nsmLabel: 'Qualified Demo Pipeline ($420k/qtr)'
    },
    {
        id: 'strataops',
        name: 'Savlanta Bananas',
        vertical: 'B2B Revenue Operations',
        mrr: 12500,
        renewalDays: 95,
        nsmAttainment: 118,
        csat: 5.0,
        pocStatus: 'stable',
        slackHealth: 'active',
        services: ['Content & SEO'],
        availableCrossSell: 'Paid Media & Lifecycle Nurture (+$7,500/mo)',
        nsmLabel: 'Organic SQLs (45/qtr)'
    },
    {
        id: 'brightledger',
        name: 'The Doomerist Consumerist Foundation',
        vertical: 'B2B Financial SaaS',
        mrr: 11000,
        renewalDays: 68,
        nsmAttainment: 108,
        csat: 4.8,
        pocStatus: 'new_job_alumni',
        slackHealth: 'active',
        services: ['Content & SEO', 'Paid Search'],
        availableCrossSell: 'BOFU Content Velocity Tier (+$4,000/mo)',
        nsmLabel: 'Enterprise Pipeline ($600k/qtr)'
    },
    {
        id: 'veridianhr',
        name: 'Westheimer Cloud Systems',
        vertical: 'Mid-Market HRIS',
        mrr: 9500,
        renewalDays: 55,
        nsmAttainment: 88,
        csat: 4.1,
        pocStatus: 'stable',
        slackHealth: 'quiet',
        services: ['Content & SEO'],
        availableCrossSell: 'Paid Social Demand Gen (+$5,000/mo)',
        nsmLabel: 'Free Trial to Paid Conversions (90/qtr)'
    },
    {
        id: 'quorumdata',
        name: 'Quorum Data Mesh',
        vertical: 'Enterprise Data Infrastructure',
        mrr: 13500,
        renewalDays: 120,
        nsmAttainment: 104,
        csat: 4.6,
        pocStatus: 'stable',
        slackHealth: 'active',
        services: ['Content & SEO', 'Paid Media'],
        availableCrossSell: 'Executive PR & AI Discoverability Add-On (+$4,500/mo)',
        nsmLabel: 'Sales-Accepted Opportunities (32/qtr)'
    },
    {
        id: 'halcyonhealth',
        name: 'Halcyon MedTech SaaS',
        vertical: 'Healthcare Compliance Tech',
        mrr: 8000,
        renewalDays: 84,
        nsmAttainment: 101,
        csat: 4.5,
        pocStatus: 'stable',
        slackHealth: 'active',
        services: ['Content & SEO'],
        availableCrossSell: 'Paid Search Capture (+$4,500/mo)',
        nsmLabel: 'Compliance Assessment Leads (60/qtr)'
    }
];

export const POC_LABELS = {
    stable: 'Stable Champion',
    left_company: 'Main Contact Left (Risk)',
    new_job_alumni: 'New Job (Alumni Referral!)'
};

export const SLACK_LABELS = {
    active: 'Active & Collaborative',
    quiet: 'Quiet Between Calls',
    slow: 'Slow / Unresponsive (5+ days)'
};
