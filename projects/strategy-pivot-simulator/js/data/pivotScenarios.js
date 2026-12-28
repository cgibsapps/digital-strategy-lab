export const PIVOT_SCENARIOS = {
    upmarket: {
        id: 'upmarket',
        label: 'Client Pivots Upmarket (Enterprise)',
        client: 'Regalata Themall Inc. (Month 6 Check-In)',
        monthlyHours: 40,
        baselineNsmPct: 74,
        maxNsmLift: 36,
        trigger: 'Board directive just shifted 2026 growth focus from $8k SMB self-serve signups to $65k+ Enterprise security & RevOps contracts.',
        originalStrategy: 'High-velocity SMB tutorials (6 posts/mo), free trial checklists, and broad "how-to" workflow blogs aimed at individual managers.',
        revisedStrategy: 'Lower-volume, higher-depth Enterprise buying-committee assets: SOC 2 / security trust hubs, CFO ROI calculators, and enterprise competitor comparisons.',
        pause: [
            'Broad SMB beginner tutorials that attract 10-person teams below new ACV floor.',
            'Generic "free trial tips" blog series with zero Enterprise SQL attribution.'
        ],
        keep: [
            'Top 4 converting integration pages (Salesforce, Snowflake) that serve both mid-market and Enterprise.',
            'Technical crawl hygiene and monthly internal link maintenance.'
        ],
        accelerate: [
            '3 Enterprise head-to-head comparison hubs addressing legacy incumbents.',
            'CISO & Procurement security/compliance architecture hub to unblock 6-month deals.',
            'CFO-ready TCO & consolidation business case asset co-built with Sales.'
        ]
    },
    aiOverviews: {
        id: 'aiOverviews',
        label: 'AI Overviews Ate Top Traffic',
        client: 'Westheimer Cloud (Month 5 Check-In)',
        monthlyHours: 40,
        baselineNsmPct: 79,
        maxNsmLift: 31,
        trigger: 'Google rolled out AI Overviews across 14 of the client\'s top informational keywords, dropping glossary clicks by 38% in 60 days.',
        originalStrategy: 'Classic SEO pillar-and-cluster glossary ("What is CNAPP?", "Cloud Security 101") relying on high organic session volume to feed retargeting.',
        revisedStrategy: 'AEO/GEO citation optimization on remaining core definitions + shifting 60%+ production to complex commercial comparisons AI cannot replace.',
        pause: [
            'Net-new dictionary or "What is X?" definition articles that Google answers with zero clicks.',
            'Surface-level listicles lacking proprietary data or SME quotes.'
        ],
        keep: [
            'Refresh top 5 existing pillar pages with crisp 50-word direct answers and structured HTML tables to win AI citations.',
            'Bi-weekly Share of SERP tracking across both organic links and AI answer boxes.'
        ],
        accelerate: [
            'Proprietary benchmark & original survey data that AI engines and journalists must cite.',
            'Interactive pricing, ROI, and side-by-side vendor comparison pages (high click-through intent).',
            'Community & G2 review alignment so third-party surfaces reinforce brand citations.'
        ]
    },
    highClicksNoDemos: {
        id: 'highClicksNoDemos',
        label: 'High Clicks, Zero Demos',
        client: 'Savlanta Bananas (Month 4 Check-In)',
        monthlyHours: 36,
        baselineNsmPct: 68,
        maxNsmLift: 42,
        trigger: 'Organic sessions grew +52% since kickoff, yet CRM shows only 4 qualified demos from the blog — renewal tension is building.',
        originalStrategy: 'Traffic-first publishing calendar chasing high-volume keywords (3,000+ searches/mo) with generic "Book a Demo" buttons buried in the footer.',
        revisedStrategy: 'Stop writing net-new broad posts for 60 days; retrofit top-traffic URLs with buyer-intent paths and launch low-volume, high-intent commercial pages.',
        pause: [
            'All net-new TOFU educational posts until visit-to-SQL conversion passes 1.2%.',
            'Gated generic PDF eBooks that sales reps ignore.'
        ],
        keep: [
            'Monthly GA4 + CRM multi-touch tracking to prove exact URL-to-SQL attribution.',
            'Top 2 high-converting pricing and customer case-study pages.'
        ],
        accelerate: [
            'CRO retrofit of top 10 organic pages: add inline product visuals, use-case CTAs, and BOFU links.',
            'Launch 5 "Low-Volume Gold" commercial terms (30–80 searches/mo) targeting active vendor evaluators.',
            'Build ungated interactive FinOps audit template tied directly to a live consultation offer.'
        ]
    },
    productLaunch: {
        id: 'productLaunch',
        label: 'Sudden Product Launch',
        client: 'The Doomerist Consumerist Foundation (Month 8 Check-In)',
        monthlyHours: 40,
        baselineNsmPct: 84,
        maxNsmLift: 28,
        trigger: 'Client pulled forward a flagship Global Payroll module launch by 8 weeks and needs Search, Content, and Sales Enablement ready in 45 days.',
        originalStrategy: 'Steady-state evergreen HRIS refresh sprint and quarterly thought-leadership blog cadence.',
        revisedStrategy: 'Activate a 60-day launch-capture sprint prioritizing category landing pages, competitor switching guides, and cross-channel Paid Search alignment.',
        pause: [
            'Lower-urgency evergreen blog refreshes (slide cleanly into Q3 backlog in Asana).',
            'Early-stage awareness guides unrelated to Global Payroll buyers.'
        ],
        keep: [
            'Ongoing technical SEO monitoring and top-3 existing core HRIS ranking defense.',
            'Monthly executive reporting cadence and Asana QA sign-off gates.'
        ],
        accelerate: [
            'Core Global Payroll product hub + 5 country-specific compliance landing pages.',
            '3 head-to-head switching guides targeting legacy payroll competitors.',
            'Sales-ready FAQ & Paid Search landing page variants built from the same creative brief.'
        ]
    }
};
