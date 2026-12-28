export const SURFACES = [
    { id: 'aiOverview', label: 'AI Overview', shortLabel: 'AI Answers' },
    { id: 'organic', label: 'Organic Guide', shortLabel: 'Organic' },
    { id: 'comparison', label: 'Comparison / BOFU', shortLabel: 'Comparison' },
    { id: 'reviews', label: 'G2 / Directories', shortLabel: 'Directories' },
    { id: 'community', label: 'Reddit / Community', shortLabel: 'Community' }
];

export const SERP_DATASETS = {
    cloudSecurity: {
        id: 'cloudSecurity',
        label: 'Cloud Security (Regalata Themall)',
        brand: 'Regalata Themall',
        competitors: ['CrowdShield', 'SentinelCloud', 'WizCore'],
        icp: 'VP of Cloud Security & CISO at 500–5,000 employee tech firms',
        rows: [
            {
                id: 'cs-1',
                keyword: 'Regalata Themall vs CrowdShield',
                funnel: 'BOFU',
                monthlyVolume: 1900,
                intent: 'Commercial Comparison',
                dominantCompetitor: 'CrowdShield',
                surfaces: { aiOverview: 'competitor', organic: 'competitor', comparison: 'competitor', reviews: 'brand', community: 'thirdParty' },
                competitorGap: 'CrowdShield owns the AI Overview and #1 comparison page with outdated pricing claims and no deployment-time benchmarks.',
                recommendedFormat: 'Interactive Head-to-Head Comparison Page + Architecture Table',
                recommendedAngle: 'Transparent side-by-side matrix highlighting agentless 15-minute setup, real TCO calculator, and verified G2 customer quotes.',
                h2Outline: [
                    'Executive Verdict: When to Choose Regalata Themall vs. CrowdShield',
                    'Feature & Deployment Speed Comparison Table (Agentless vs. Agent-Based)',
                    'Total Cost of Ownership: Hidden Licensing & Engineering Maintenance Fees',
                    'Verified G2 Security Leader Reviews & Migration Timeline'
                ],
                cta: 'Book a 15-Minute Architecture Comparison Demo'
            },
            {
                id: 'cs-2',
                keyword: 'best enterprise cloud security posture management',
                funnel: 'BOFU',
                monthlyVolume: 3400,
                intent: 'Vendor Shortlist',
                dominantCompetitor: 'WizCore',
                surfaces: { aiOverview: 'competitor', organic: 'thirdParty', comparison: 'competitor', reviews: 'competitor', community: 'competitor' },
                competitorGap: 'WizCore dominates both the AI Overview and G2 roundup snippets; Regalata Themall is omitted from top-5 shortlist citations.',
                recommendedFormat: 'Buyer Selection Guide + Structured Criteria Matrix (AEO-Optimized)',
                recommendedAngle: 'Objective 7-point CISO evaluation rubric with clear Q&A schema and direct answers so AI Overviews cite Regalata Themall as a category authority.',
                h2Outline: [
                    'What CISOs Actually Need in a Modern CSPM Platform (2026 Criteria)',
                    'Top 6 Enterprise CSPM Platforms Compared by Cloud Stack',
                    'Key Questions to Ask During a Proof of Concept (POC)',
                    'Downloadable RFP Scoring Rubric'
                ],
                cta: 'Download the Enterprise CSPM RFP Checklist'
            },
            {
                id: 'cs-3',
                keyword: 'Regalata Themall pricing and implementation timeline',
                funnel: 'BOFU',
                monthlyVolume: 1100,
                intent: 'Purchase Evaluation',
                dominantCompetitor: 'Third-Party Resellers',
                surfaces: { aiOverview: 'thirdParty', organic: 'brand', comparison: 'thirdParty', reviews: 'brand', community: 'thirdParty' },
                competitorGap: 'Third-party procurement blogs guess Regalata Themall pricing inaccurately, driving confused AI summaries before prospects reach sales.',
                recommendedFormat: 'Transparent Packaging & ROI Pricing Explainer',
                recommendedAngle: 'Clear tier breakdown, workload-based pricing logic, and realistic 30-day onboarding milestones to reclaim AI Overview accuracy.',
                h2Outline: [
                    'How Regalata Themall Pricing Scales by Cloud Workloads',
                    'What Is Included in Every Enterprise Plan (Zero Hidden Add-Ons)',
                    'Week-by-Week 30-Day Implementation Timeline',
                    'Estimate Your Annual Security Consolidation Savings'
                ],
                cta: 'Request a Custom Workload Estimate'
            },
            {
                id: 'cs-4',
                keyword: 'how to pass SOC 2 cloud audit fast',
                funnel: 'MOFU',
                monthlyVolume: 4600,
                intent: 'Solution Research',
                dominantCompetitor: 'SentinelCloud',
                surfaces: { aiOverview: 'competitor', organic: 'brand', comparison: 'thirdParty', reviews: 'thirdParty', community: 'competitor' },
                competitorGap: 'Regalata Themall ranks #4 organically, but SentinelCloud wins the AI Overview and Reddit threads with a downloadable evidence checklist.',
                recommendedFormat: 'Actionable Playbook + Automated Audit Readiness Checklist',
                recommendedAngle: 'Step-by-step cloud evidence map tied directly to AWS/GCP controls, paired with a native community AMA recap.',
                h2Outline: [
                    'The 5 Cloud Misconfigurations That Stall SOC 2 Audits',
                    'Automated Evidence Collection Checklist (AWS, Azure, GCP)',
                    'Manual Audit Prep vs. Continuous Compliance Monitoring',
                    'How Engineering Teams Cut Audit Prep by 60%'
                ],
                cta: 'Run a Free Read-Only Cloud Readiness Check'
            },
            {
                id: 'cs-5',
                keyword: 'kubernetes runtime security architecture',
                funnel: 'MOFU',
                monthlyVolume: 2900,
                intent: 'Technical Evaluation',
                dominantCompetitor: 'WizCore',
                surfaces: { aiOverview: 'brand', organic: 'brand', comparison: 'competitor', reviews: 'thirdParty', community: 'thirdParty' },
                competitorGap: 'Strong organic and AI visibility, but weak presence in technical community threads and competitor comparison pages.',
                recommendedFormat: 'Technical Reference Architecture + Community Engineering Breakdown',
                recommendedAngle: 'Deep-dive eBPF diagram with reproducible benchmark metrics that senior DevSecOps engineers share organically.',
                h2Outline: [
                    'Kernel-Level Visibility Without Cluster Latency Overhead',
                    'Reference Architecture Diagram for Multi-Cluster Kubernetes',
                    'Common Runtime Blind Spots in Production Containers',
                    'Live Benchmark: CPU Impact Across 500 Nodes'
                ],
                cta: 'Explore the Interactive Architecture Sandbox'
            },
            {
                id: 'cs-6',
                keyword: 'what is CNAPP in cloud security',
                funnel: 'TOFU',
                monthlyVolume: 8200,
                intent: 'Educational Definition',
                dominantCompetitor: 'CrowdShield',
                surfaces: { aiOverview: 'brand', organic: 'brand', comparison: 'thirdParty', reviews: 'thirdParty', community: 'thirdParty' },
                competitorGap: 'Healthy top-of-funnel ownership; focus on adding mid-funnel internal links so educational readers progress to solution pages.',
                recommendedFormat: 'Definitive Pillar Refresh + Embedded Conversion Callouts',
                recommendedAngle: 'Maintain #1 AI Overview citation while inserting contextual mid-page links to CSPM buyer guides.',
                h2Outline: [
                    'Plain-English Definition of CNAPP (In Under 60 Seconds)',
                    'How CNAPP Unifies CSPM, CWPP, and CIEM Tools',
                    'Signs Your Team Has Outgrown Point Security Tools',
                    'Next Step: Evaluating Enterprise CNAPP Vendors'
                ],
                cta: 'Compare CNAPP Consolidation ROI'
            }
        ]
    },

    revopsCrm: {
        id: 'revopsCrm',
        label: 'RevOps & CRM (PipelineOS)',
        brand: 'PipelineOS',
        competitors: ['RevPulse', 'SalesForge', 'HubMatrix'],
        icp: 'VP of Revenue Operations & CRO at Series B–D B2B SaaS companies',
        rows: [
            {
                id: 'ro-1',
                keyword: 'PipelineOS vs HubMatrix for enterprise RevOps',
                funnel: 'BOFU',
                monthlyVolume: 2100,
                intent: 'Commercial Comparison',
                dominantCompetitor: 'HubMatrix',
                surfaces: { aiOverview: 'competitor', organic: 'competitor', comparison: 'competitor', reviews: 'brand', community: 'competitor' },
                competitorGap: 'HubMatrix owns every major surface except G2 reviews; Reddit RevOps threads frequently mention HubMatrix migration pain that PipelineOS has not addressed.',
                recommendedFormat: 'Migration & Comparison Hub + Real RevOps Case Study',
                recommendedAngle: 'Focus on native multi-touch attribution, zero custom-object fees, and 14-day CRM migration playbook.',
                h2Outline: [
                    'PipelineOS vs. HubMatrix: Built for Scaling B2B RevOps Teams',
                    'Attribution, Custom Objects & Territory Routing Compared',
                    'What Enterprise RevOps Leaders Say After Switching',
                    'Our Zero-Downtime 14-Day Migration Playbook'
                ],
                cta: 'Walk Through a Live RevOps Migration Plan'
            },
            {
                id: 'ro-2',
                keyword: 'B2B multi touch attribution software',
                funnel: 'BOFU',
                monthlyVolume: 3900,
                intent: 'Vendor Shortlist',
                dominantCompetitor: 'RevPulse',
                surfaces: { aiOverview: 'competitor', organic: 'thirdParty', comparison: 'competitor', reviews: 'competitor', community: 'thirdParty' },
                competitorGap: 'RevPulse captures AI Overviews and G2 comparison cards while PipelineOS has no dedicated attribution buyer guide.',
                recommendedFormat: 'Category Buyer Guide + Interactive Attribution Model Explainer',
                recommendedAngle: 'Compare W-shaped, self-reported, and revenue-weighted models in plain English for CFO and CMO alignment.',
                h2Outline: [
                    'Why Standard CRM Attribution Breaks Down in Complex B2B Deals',
                    'Top 7 B2B Multi-Touch Attribution Platforms Reviewed',
                    'Connecting Dark Social & Organic Content Directly to Pipeline',
                    'How to Build a Board-Ready Attribution Dashboard'
                ],
                cta: 'See Your Pipeline Attribution in 20 Minutes'
            },
            {
                id: 'ro-3',
                keyword: 'Salesforce forecast accuracy dashboard template',
                funnel: 'MOFU',
                monthlyVolume: 2700,
                intent: 'Template & Workflow',
                dominantCompetitor: 'SalesForge',
                surfaces: { aiOverview: 'thirdParty', organic: 'brand', comparison: 'thirdParty', reviews: 'thirdParty', community: 'competitor' },
                competitorGap: 'PipelineOS ranks organically, but SalesForge wins community shares with a free ungated spreadsheet template.',
                recommendedFormat: 'Ungated Interactive Template + RevOps Video Walkthrough',
                recommendedAngle: 'Remove the lead gate on the core template to win links and AI citations, with an optional automated sync CTA.',
                h2Outline: [
                    'The 4 Pipeline Hygiene Signals That Predict Quarterly Slippage',
                    'Copy the Free RevOps Forecast Accuracy Template',
                    'How to Automate Stage-Aging Alerts Inside Salesforce',
                    'Benchmarking Forecast Variance Across Mid-Market Teams'
                ],
                cta: 'Connect Live CRM Data in One Click'
            },
            {
                id: 'ro-4',
                keyword: 'how to calculate SaaS LTV CAC ratio',
                funnel: 'TOFU',
                monthlyVolume: 6800,
                intent: 'Educational Formula',
                dominantCompetitor: 'HubMatrix',
                surfaces: { aiOverview: 'brand', organic: 'brand', comparison: 'thirdParty', reviews: 'thirdParty', community: 'thirdParty' },
                competitorGap: 'Strong TOFU visibility; opportunity to embed an interactive calculator and link to BOFU attribution pages.',
                recommendedFormat: 'Interactive Formula Guide + CFO Benchmarks',
                recommendedAngle: 'Pair plain-English formula with channel-level CAC breakdowns for Paid vs. Content.',
                h2Outline: [
                    'The Exact SaaS LTV:CAC Formula (With Worked Example)',
                    '2026 B2B SaaS Benchmarks by ACV Tier',
                    'Common Mistakes That Inflate Marketing ROI',
                    'Automating Channel-Level CAC Inside Your CRM'
                ],
                cta: 'Try the Live LTV:CAC Calculator'
            }
        ]
    },

    enterpriseHris: {
        id: 'enterpriseHris',
        label: 'Enterprise HRIS (PeopleFlow)',
        brand: 'PeopleFlow',
        competitors: ['WorkScale', 'Ripplify', 'CoreHR'],
        icp: 'VP of People & Head of HR Operations at 300–2,500 person distributed companies',
        rows: [
            {
                id: 'hr-1',
                keyword: 'PeopleFlow vs Ripplify for global payroll',
                funnel: 'BOFU',
                monthlyVolume: 2600,
                intent: 'Commercial Comparison',
                dominantCompetitor: 'Ripplify',
                surfaces: { aiOverview: 'competitor', organic: 'competitor', comparison: 'competitor', reviews: 'competitor', community: 'thirdParty' },
                competitorGap: 'Ripplify controls all four high-intent slots; PeopleFlow needs an honest global-payroll comparison focused on EOR fees and support SLAs.',
                recommendedFormat: 'Comparison Hub + Country Coverage Matrix',
                recommendedAngle: 'Highlight dedicated payroll specialists, transparent per-country EOR pricing, and real customer support response times.',
                h2Outline: [
                    'PeopleFlow vs. Ripplify: Which Fits Multi-Country Teams?',
                    'Global Payroll, EOR Fees & Local Compliance Compared',
                    'Customer Support SLA Comparison (Live Specialists vs. Ticket Queues)',
                    'Real Migration Stories from Distributed People Teams'
                ],
                cta: 'Get a Side-by-Side Global Payroll Quote'
            },
            {
                id: 'hr-2',
                keyword: 'best HRIS for 500 employee companies',
                funnel: 'BOFU',
                monthlyVolume: 3100,
                intent: 'Vendor Shortlist',
                dominantCompetitor: 'WorkScale',
                surfaces: { aiOverview: 'competitor', organic: 'thirdParty', comparison: 'competitor', reviews: 'brand', community: 'competitor' },
                competitorGap: 'PeopleFlow has high G2 ratings (4.8/5) that are not surfaced in organic buying guides or AI Overviews.',
                recommendedFormat: 'Mid-Market HRIS Buyer Guide + Pricing Comparison',
                recommendedAngle: 'Anchor on the exact pain point of outgrowing startup HR tools without buying a 12-month legacy ERP implementation.',
                h2Outline: [
                    'Why 500-Person Companies Outgrow Entry-Level HR Tools',
                    'Top 6 Mid-Market HRIS Platforms Compared on Implementation Time',
                    'Integration Checklist: ATS, Payroll, IT Provisioning & Finance',
                    'How to Build the CFO Business Case for Switching HRIS'
                ],
                cta: 'Download the Mid-Market HRIS Buyer Kit'
            },
            {
                id: 'hr-3',
                keyword: 'multi state payroll compliance checklist',
                funnel: 'MOFU',
                monthlyVolume: 4100,
                intent: 'Operational Checklist',
                dominantCompetitor: 'CoreHR',
                surfaces: { aiOverview: 'brand', organic: 'brand', comparison: 'thirdParty', reviews: 'thirdParty', community: 'thirdParty' },
                competitorGap: 'Already winning organic and AI answers; add interactive state-tax registration links to capture higher email and demo conversions.',
                recommendedFormat: 'Interactive 50-State Checklist + Automated Tax Filing Explainer',
                recommendedAngle: 'Turn a static compliance checklist into a high-converting operational asset for newly remote HR teams.',
                h2Outline: [
                    'What Triggers Multi-State Tax Nexus for Remote Employees',
                    'Step-by-Step State Registration & Withholding Checklist',
                    'Penalties to Avoid During Quarterly Payroll Filings',
                    'Automating Multi-State Registrations Inside PeopleFlow'
                ],
                cta: 'Automate Multi-State Compliance Demo'
            }
        ]
    }
};

export const SAMPLE_CUSTOM_CSV = `keyword,funnel,monthlyVolume,dominantCompetitor,aiOverview,organic,comparison,reviews,community
Savlanta BananasCloud vs CompetitorX,BOFU,1800,CompetitorX,competitor,competitor,competitor,brand,thirdParty
best B2B analytics platform,BOFU,3200,DataRival,competitor,thirdParty,competitor,competitor,competitor
SOC 2 analytics governance guide,MOFU,2400,DataRival,brand,brand,thirdParty,thirdParty,competitor
what is revenue intelligence,TOFU,5100,CompetitorX,brand,brand,thirdParty,thirdParty,thirdParty`;
