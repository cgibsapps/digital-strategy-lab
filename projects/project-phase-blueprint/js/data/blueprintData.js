export const STARTING_CONSTRAINTS = [
    {
        id: 'missingAttribution',
        label: 'Missing CRM / GA4 Attribution (can\'t tie pages to SQLs yet)',
        monthIndex: 0,
        task: 'Wire GA4 key demo events + HubSpot/Salesforce UTM source fields before locking NSM baseline.'
    },
    {
        id: 'techDebt',
        label: 'Heavy Technical SEO Debt (crawl errors, slow CWV, duplicate slugs)',
        monthIndex: 0,
        task: 'Run Screaming Frog crawl & prioritize top 20 commercial URL indexation/redirect fixes with Dev.'
    },
    {
        id: 'longSalesCycle',
        label: 'Long Enterprise Sales Cycle (90–180+ days to closed-won)',
        monthIndex: 1,
        task: 'Pair Closed-Won ARR lag indicator with leading SQL Pipeline & BOFU Demo Request milestones.'
    },
    {
        id: 'thinSme',
        label: 'Thin SME Access (busy engineers rarely review Google Docs)',
        monthIndex: 1,
        task: 'Lock recurring 15-minute recorded SME voice-memo slots in Asana to prevent draft bottlenecks.'
    }
];

export const ASD_GATE_CHECKS = [
    { id: 'ga4Baseline', label: 'Pulled 12-month GA4 & Google Search Console historical performance' },
    { id: 'crmFunnel', label: 'Validated Visit -> MQL -> SQL conversion rates inside client CRM' },
    { id: 'serpGap', label: 'Completed SEMrush / Ahrefs Share of SERP & competitor gap audit' },
    { id: 'ltvCac', label: 'Modeled LTV:CAC payback math to confirm NSM drives profitable pipeline' },
    { id: 'asdApproved', label: 'Associate Director (AsD) reviewed & approved goals prior to client pitch' }
];

export const CLIENT_ARCHETYPES = {
    highTrafficLowLeads: {
        id: 'highTrafficLowLeads',
        label: 'High Traffic, Low Pipeline',
        clientName: 'Regalata Themall Inc. Cloud',
        acv: '$32,000 ACV',
        nsmTarget: '45 Organic SQLs / Quarter (+35% Qualified Pipeline)',
        summary: 'Client gets 40k+ monthly blog clicks from broad glossary articles, but sales complains organic leads rarely convert into enterprise demos.',
        bestPractices: ['Customer Generation', 'LTV:CAC Modeling', 'Share of SERP', 'BOFU Conversion Optimization'],
        defaultConstraints: { missingAttribution: true, techDebt: false, longSalesCycle: true, thinSme: false },
        months: [
            {
                phase: 'Month 1 • Project Phase Foundation',
                title: 'Audit Conversion Leaks & Align NSM',
                goal: 'Separate revenue-driving URLs from vanity traffic and earn AsD sign-off on a pipeline-first NSM.',
                deliverables: [
                    'Historical GA4 + CRM funnel audit mapping which top 25 URLs actually generate SQLs.',
                    'Share of SERP audit across top 20 commercial comparison & vendor-shortlist queries.',
                    'LTV:CAC model reviewed with Associate Director & presented jointly to client VP Marketing.'
                ],
                exitGate: 'AsD-approved Goal Sheet + prioritized BOFU opportunity backlog locked in Asana.'
            },
            {
                phase: 'Month 2 • Quick-Win Capture',
                title: 'Retrofit Top Pages & Ship BOFU Hubs',
                goal: 'Monetize existing high-traffic pages while shipping the first wave of high-intent comparison assets.',
                deliverables: [
                    'Refresh top 5 high-traffic MOFU guides with AEO direct answers & contextual demo CTAs.',
                    'Draft & design 3 competitor comparison pages ("vs. Competitor") via structured creative briefs.',
                    'Establish weekly proactive Slack drops + bi-weekly NSM pacing tracker.'
                ],
                exitGate: 'First 3 BOFU comparison hubs live + conversion lift measured on refreshed guides.'
            },
            {
                phase: 'Month 3 • Compounding & Q1 Review',
                title: 'Scale Winners & Run Q1 Business Review',
                goal: 'Double down on converting formats and connect organic wins to cross-channel expansion.',
                deliverables: [
                    'Ship 4 use-case & integration pages targeting bottom-of-funnel buyer committees.',
                    'Consolidate outdated vanity posts (<50 clicks, 0 demos) via 301 redirects.',
                    'Deliver Q1 Business Review showing SQL velocity + Paid Search cross-sell brief.'
                ],
                exitGate: 'Q1 NSM pacing validated + Q2 optimization roadmap approved.'
            }
        ]
    },
    brandNewSite: {
        id: 'brandNewSite',
        label: 'Brand-New B2B Site',
        clientName: 'AegisFlow AI',
        acv: '$18,000 ACV',
        nsmTarget: '25 Organic SQLs & 30% BOFU Share of SERP in 6 Months',
        summary: 'Series A B2B tech brand with low domain authority and almost no product-led search pages — needs fast credibility and zero wasted spend.',
        bestPractices: ['Customer Generation', 'Low-Volume High-Intent SEO', 'Content Production', 'AEO / GEO Structure'],
        defaultConstraints: { missingAttribution: true, techDebt: false, longSalesCycle: false, thinSme: true },
        months: [
            {
                phase: 'Month 1 • Project Phase Foundation',
                title: 'ICP Insights & Zero-Waste Architecture',
                goal: 'Build a tight, winnable low-volume commercial keyword map instead of chasing impossible head terms.',
                deliverables: [
                    'Interview VP of Sales + 2 customers to capture real buying triggers and competitor objections.',
                    'Design clean core site architecture (/solutions/, /compare/, /integrations/) for crawl clarity.',
                    'Build realistic 6-month ramp forecast approved by Associate Director.'
                ],
                exitGate: 'Approved site taxonomy, ICP messaging matrix, and realistic 6-month ramp goals.'
            },
            {
                phase: 'Month 2 • Commercial Core Launch',
                title: 'Publish Core Buying Pages First',
                goal: 'Own brand, pricing, and niche competitor queries before spending a dollar on broad blog posts.',
                deliverables: [
                    'Publish 4 core solution pages structured with clear Q&A blocks for Google AI Overviews.',
                    'Launch transparent pricing explainer + 2 head-to-head comparison pages.',
                    'Launch targeted digital PR / partner integration backlink outreach to lift domain authority.'
                ],
                exitGate: 'All core commercial landing pages indexed in Search Console + tracking live.'
            },
            {
                phase: 'Month 3 • Demand Engine & Iteration',
                title: 'Launch Ungated Playbook & Review',
                goal: 'Prove early pipeline signal and expand into mid-funnel problem-solving assets.',
                deliverables: [
                    'Publish 1 ungated interactive template/checklist designed to earn links and sales conversations.',
                    'Audit first 60 days of Search Console impressions to identify fast striking-distance wins.',
                    'Present Q1 Executive Review aligning Content & SEO with Paid Search test campaigns.'
                ],
                exitGate: 'First organic SQLs logged in CRM + Q2 content velocity plan approved.'
            }
        ]
    },
    enterpriseRebrand: {
        id: 'enterpriseRebrand',
        label: 'Enterprise Rebrand & Migration',
        clientName: 'Savlanta Bananas Enterprise',
        acv: '$78,000 ACV',
        nsmTarget: 'Protect 100% Legacy Equity + Grow Enterprise Pipeline 25%',
        summary: 'Multi-product enterprise company consolidating 3 acquired domains into one brand while keeping quarterly revenue pipeline uninterrupted.',
        bestPractices: ['Technical Migration QA', 'Share of SERP Defense', 'Cross-Division Alignment', 'Content Production'],
        defaultConstraints: { missingAttribution: false, techDebt: true, longSalesCycle: true, thinSme: true },
        months: [
            {
                phase: 'Month 1 • Project Phase Foundation',
                title: 'Equity Audit & Zero-Drop Risk Shield',
                goal: 'Inventory every revenue-producing URL across legacy domains before a single DNS record changes.',
                deliverables: [
                    'Full Screaming Frog crawl + backlink/SQL equity valuation across all legacy domains.',
                    'Build 1-to-1 301 redirect map with automated chain/loop preflight QA.',
                    'Align Enterprise steering committee & Associate Director on traffic-defense + pipeline NSMs.'
                ],
                exitGate: 'Signed-off 301 redirect matrix + staging technical SEO QA gate locked.'
            },
            {
                phase: 'Month 2 • Controlled Cutover & Defense',
                title: 'Execute Migration & Defend Page 1',
                goal: 'Ship the consolidated domain cleanly and reclaim brand + category AI Overview citations immediately.',
                deliverables: [
                    'Launch-day crawl audit, Search Console sitemap resubmission, and daily 404 monitoring.',
                    'Publish unified Enterprise comparison hubs reflecting the combined multi-product platform.',
                    'Run weekly executive Slack Loom briefings so VP/C-suite stakeholders see calm control.'
                ],
                exitGate: 'Zero critical crawl errors + <5% temporary organic volatility post-launch.'
            },
            {
                phase: 'Month 3 • Post-Migration Growth Sprint',
                title: 'Accelerate Cross-Product Pipeline',
                goal: 'Pivot from defense to offensive Share of SERP expansion across consolidated enterprise verticals.',
                deliverables: [
                    'Launch 3 vertical-specific enterprise buyer guides (FinServ, Healthcare, SaaS).',
                    'Sync organic keyword winners with Paid Media and Executive PR divisions.',
                    'Deliver Bi-Annual Executive Business Review tying domain consolidation to lower blended CAC.'
                ],
                exitGate: 'Post-migration organic SQLs exceeding pre-rebrand baseline + expansion scope pitched.'
            }
        ]
    }
};
