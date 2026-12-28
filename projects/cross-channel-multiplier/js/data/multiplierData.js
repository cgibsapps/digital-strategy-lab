export const CHANNELS = [
    { id: 'paidSearch', label: 'Paid Search', division: 'Performance', divClass: 'div-perf' },
    { id: 'paidSocial', label: 'Paid Social', division: 'Communications', divClass: 'div-comms' },
    { id: 'prComms', label: 'PR & Communications', division: 'Communications', divClass: 'div-comms' },
    { id: 'lifecycleEmail', label: 'Lifecycle Email', division: 'Commerce / Lifecycle', divClass: 'div-comm' },
    { id: 'salesEnable', label: 'Sales Enablement', division: 'Revenue Alignment', divClass: 'div-perf' }
];

export const ANCHOR_CAMPAIGNS = {
    benchmarkStudy: {
        id: 'benchmarkStudy',
        label: 'Original Industry Benchmark Study',
        hubTitle: 'Regalata Themall Inc. Annual Impact & Reality Report (Ungated Interactive Hub)',
        hubDesc: 'Original survey + anonymized telemetry from 250 B2B teams structured with Chart.js visuals, executive summary bullets, and AEO citations.',
        seoGoal: 'Earn 30+ editorial backlinks, #1 AI Overview citations, and high-intent category authority.',
        spokes: {
            paidSearch: {
                asset: 'High-Intent Benchmark Ad Group + Dedicated Conversion LP',
                detail: 'Bid on high-intent category evaluation keywords using the study\'s #1 headline stat in ad copy to lower CPC and lift conversion rate.',
                kpi: 'Lower Cost-Per-SQL & Higher Quality Score'
            },
            paidSocial: {
                asset: '5 LinkedIn Data Carousel Ads + 45-Sec Executive Cutdowns',
                detail: 'Target exact ICP job titles (VP Eng, CISO) with surprising benchmark charts that stop the scroll without requiring a lead gate.',
                kpi: 'ICP Account Engagement & Retargeting Pool'
            },
            prComms: {
                asset: '3 Trade-Press Data Pitches + Journalist Fact Sheet',
                detail: 'Give TechCrunch, Dark Reading, and niche podcasts exclusive slices of the survey findings to earn high-authority backlinks that lift SEO rankings.',
                kpi: 'Tier-1 Media Placements & Referring Domains'
            },
            lifecycleEmail: {
                asset: '3-Part Executive Insights Nurture Sequence',
                detail: 'Re-engage stalled CRM opportunities by sending role-tailored benchmark highlights that naturally re-open demo conversations.',
                kpi: 'Pipeline Re-Activation & Email CTR'
            },
            salesEnable: {
                asset: '2-Slide Discovery Call Proof Deck + CFO One-Pager',
                detail: 'Arm Account Executives with third-party benchmark stats they can drop straight into active enterprise deals to create urgency.',
                kpi: 'Deal Velocity & Win-Rate Lift'
            }
        },
        timeline: [
            { week: 'Week 1 • Alignment', title: 'Unified Brief & Survey Synthesis', items: ['Strategist aligns SEO, Paid, PR & Sales leads on 1 shared thesis.', 'Lock key stats & creative brief in Asana with Designer.'] },
            { week: 'Week 2 • Core Build', title: 'Anchor Hub Copy & Visuals', items: ['Writer drafts ungated web hub + AEO executive summary.', 'Designer builds reusable charts sized for Web, LinkedIn & PR.'] },
            { week: 'Week 3 • Spoke Prep', title: 'QA & Sister-Channel Adaptation', items: ['Run Pre-Publish SEO & WCAG QA on anchor URL.', 'Hand off approved stat pack to Paid Social, PR & Lifecycle pods.'] },
            { week: 'Week 4 • Wired Launch', title: 'Synchronized Multi-Channel Drop', items: ['Publish hub live + submit to Search Console.', 'Trigger PR embargo lift, Paid ads, Email nurture & Sales Slack drop together.'] }
        ]
    },
    competitorHub: {
        id: 'competitorHub',
        label: 'Head-to-Head Competitor Hub',
        hubTitle: 'Transparent Competitor Comparison & Switching Hub (x3 Rival Pages)',
        hubDesc: 'Honest side-by-side capability tables, real total-cost-of-ownership comparisons, and verified G2 customer proof built for active vendor shortlists.',
        seoGoal: 'Capture 60%+ Share of SERP on "[Brand] vs [Competitor]" and "[Competitor] alternatives" queries.',
        spokes: {
            paidSearch: {
                asset: 'Competitor Conquesting Search Campaigns',
                detail: 'Send exact-match "[Competitor] alternative" Paid Search clicks straight to our new high-trust SEO comparison pages instead of the generic homepage.',
                kpi: 'Paid Search Conversion Rate (+35–60%)'
            },
            paidSocial: {
                asset: '"Why Teams Switch" Customer Quote Retargeting Ads',
                detail: 'Retarget pricing-page and comparison-hub visitors on LinkedIn with 3 verified switcher quotes addressing the competitor\'s biggest flaw.',
                kpi: 'Assisted Demo Bookings & Shorter Sales Cycle'
            },
            prComms: {
                asset: 'G2 / Analyst Review Refresh & Switching Case Study',
                detail: 'Coordinate verified customer reviews on G2 and Gartner Peer Insights so third-party directories mirror the exact differentiators on our hub.',
                kpi: 'Directory Share of SERP & AI Citation Consistency'
            },
            lifecycleEmail: {
                asset: 'Competitive Deal-Stage Follow-Up Templates',
                detail: 'Trigger targeted switching-guide emails when CRM tracks prospects comparing legacy vendors or approaching contract renewal windows.',
                kpi: 'Competitive Deal Progression'
            },
            salesEnable: {
                asset: 'Live Battlecard & Objection-Handling Cheat Sheet',
                detail: 'Convert the comparison matrix into a clean 1-page battlecard AEs use on live discovery calls when prospects mention rivals.',
                kpi: 'Head-to-Head Competitive Win Rate'
            }
        },
        timeline: [
            { week: 'Week 1 • Intelligence', title: 'Sales Calls & SERP Teardown', items: ['Interview 2 AEs + audit competitor weaknesses & AI Overviews.', 'Draft 3 structured comparison briefs & get AsD sign-off.'] },
            { week: 'Week 2 • Production', title: 'Copy, Tables & Design Proof', items: ['Writer drafts honest comparison pages with G2 proof.', 'Designer builds responsive mobile-friendly matrix components.'] },
            { week: 'Week 3 • Channel Sync', title: 'Paid Search & Battlecard Handoff', items: ['Client Legal/Product Marketing sign-off via targeted 4-min review.', 'Sync final landing URLs with Paid Search & Sales Enablement.'] },
            { week: 'Week 4 • Capture Live', title: 'Publish, Bid & Measure SQLs', items: ['Publish comparison hub live + internal link from nav/footer.', 'Launch Paid conquesting ads & track combined SQL pipeline in GA4/CRM.'] }
        ]
    },
    roiKit: {
        id: 'roiKit',
        label: 'Interactive ROI / Switching Kit',
        hubTitle: 'Ungated B2B Cost-Consolidation Calculator & CFO Business Case Kit',
        hubDesc: 'Lightweight interactive web tool letting buyers plug in their team size to calculate annual savings and export a 1-page CFO approval memo.',
        seoGoal: 'Win commercial "pricing", "ROI", and "TCO" queries while creating a link-worthy utility.',
        spokes: {
            paidSearch: {
                asset: 'High-Intent "Pricing & ROI" Non-Brand Campaigns',
                detail: 'Capture bottom-of-funnel budget researchers with a low-friction "Calculate Your 12-Month Savings" ad offer instead of cold "Contact Sales."',
                kpi: 'Cost Per Qualified Opportunity'
            },
            paidSocial: {
                asset: '15-Second Interactive Demo GIF Ads for Finance & VPs',
                detail: 'Showcase the live calculator in action on LinkedIn targeting CFOs and VPs who love transparent ROI math before speaking to sales.',
                kpi: 'Click-Through Rate & Calculator Completions'
            },
            prComms: {
                asset: 'Category Cost-of-Inaction Bylined Executive Article',
                detail: 'Pitch a guest executive op-ed unpacking hidden industry software bloat, linking naturally back to the free public calculator.',
                kpi: 'Executive Authority & Editorial Backlinks'
            },
            lifecycleEmail: {
                asset: '"Build Your Internal Business Case" Mid-Funnel Trigger',
                detail: 'Send the ROI kit automatically 48 hours after an initial discovery call so champions have instant math for their CFO.',
                kpi: 'Stage 2 -> Stage 3 Pipeline Advancement'
            },
            salesEnable: {
                asset: 'Live Screen-Share ROI Walkthrough on Discovery Calls',
                detail: 'Train AEs to run the exact web calculator live with prospects and export the custom brief straight into the deal proposal.',
                kpi: 'Average Contract Value & Close Speed'
            }
        },
        timeline: [
            { week: 'Week 1 • Math & Inputs', title: 'Validate ROI Model With Finance/Sales', items: ['Confirm realistic savings inputs with client Sales & Product leads.', 'Approve UX wireframe & GA4 conversion events in Asana.'] },
            { week: 'Week 2 • Build & Copy', title: 'Develop Widget & Plain-English Framing', items: ['Build clean responsive calculator + exportable CFO brief.', 'Write surrounding SEO copy answering pricing & payback FAQs.'] },
            { week: 'Week 3 • QA & Teasers', title: 'Cross-Device QA & Social Assets', items: ['Test calculator math, WCAG keyboard flow & GA4 event firing.', 'Capture 15-second screen GIFs for Paid Social & Email pods.'] },
            { week: 'Week 4 • Full Activation', title: 'Launch Across Web, Paid & Sales', items: ['Publish hub + link from pricing and top BOFU comparison pages.', 'Activate Paid Search/Social traffic & run 10-min Sales enablement Loom.'] }
        ]
    }
};
