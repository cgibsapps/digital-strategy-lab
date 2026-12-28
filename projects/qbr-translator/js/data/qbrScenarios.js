export const QBR_SCENARIOS = {
    pipelineSurge: {
        id: 'pipelineSurge',
        label: 'Traffic Dip, Pipeline Surge',
        clientName: 'Regalata Themall Inc. (Series C SaaS)',
        quarter: 'Q3 2026 Business Review',
        statusBadge: '112% NSM Attainment',
        statusClass: 'badge-green',
        rawMetrics: [
            { label: 'ga4_sessions_organic', value: '41,280', delta: '-14.2%', negative: true },
            { label: 'ga4_bounce_rate', value: '61.4%', delta: '+4.8%', negative: true },
            { label: 'gsc_avg_position', value: '14.9', delta: '-1.6 pos', negative: true },
            { label: 'semrush_total_kw', value: '3,840', delta: '-210 kw', negative: true },
            { label: 'pages_per_session', value: '1.74', delta: '-0.22', negative: true },
            { label: 'demo_form_submits', value: '86', delta: '+34.4%', negative: false }
        ],
        rawTableRows: [
            { url: '/blog/what-is-observability', sessions: '6,140', delta: '-31%', bounce: '78%', sqls: '0' },
            { url: '/blog/cloud-monitoring-glossary', sessions: '4,890', delta: '-24%', bounce: '81%', sqls: '1' },
            { url: '/compare/regalata-vs-legacy', sessions: '1,920', delta: '+68%', bounce: '34%', sqls: '19' },
            { url: '/solutions/kubernetes-cost-control', sessions: '1,480', delta: '+52%', bounce: '39%', sqls: '14' },
            { url: '/pricing-roi-calculator', sessions: '1,150', delta: '+41%', bounce: '28%', sqls: '12' }
        ],
        executiveHeadline: 'Lower-intent blog clicks fell 14% from Google AI Overviews, but buyer-intent pages pushed qualified pipeline up +34% ($1.12M) to beat our Q3 North Star goal.',
        executiveSub: 'Why this matters: We stopped optimizing for broad glossary clicks that never booked demos and reallocated writer capacity into high-intent comparison and pricing pages.',
        qbrKpis: [
            { label: 'Q3 Qualified Pipeline', value: '$1.12M', sub: '+34% QoQ (Target: $1.00M)' },
            { label: 'NSM Attainment', value: '112%', sub: '46 organic SQLs vs. 41 goal' },
            { label: 'BOFU Share of SERP', value: '44%', sub: '+16 pts across top 15 buyer terms' }
        ],
        whatWorked: [
            'Published 6 competitor comparison hubs ("vs. Datadog", "vs. New Relic") that drove 41% of all Q3 organic SQLs.',
            'Added an interactive ROI block to the pricing explainer, lifting visit-to-demo conversion from 1.9% to 3.4%.',
            'Captured 5 new Google AI Overview citations on commercial evaluation queries.'
        ],
        whatStalled: [
            'Broad top-of-funnel glossary traffic declined 24–31% as Google AI Overviews answered simple definition queries directly on Page 1.',
            'Two technical white papers waited 12 days for engineering SME review, delaying mid-funnel email nurture.'
        ],
        nextQuarterPlan: [
            'Reallocate 70% of Q4 content hours into BOFU comparison, integration, and industry use-case pages.',
            'Switch SME interviews from async Google Docs to 20-minute recorded calls to cut draft turnaround in half.',
            'Cross-sell opportunity: Pair our top 4 converting comparison pages with exact-match Paid Search capture.'
        ],
        chartData: {
            labels: ['Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep'],
            sessions: [16400, 15900, 15800, 14600, 13800, 12880],
            pipelineK: [240, 275, 310, 345, 370, 405]
        },
        slackUpdate: `Hey team! Quick mid-sprint update ahead of Thursday's bi-weekly call:

• NSM Pacing: We are at 112% of our Q3 qualified pipeline target ($1.12M vs. $1.00M goal) with 46 organic SQLs.
• Context on GA4 Traffic: You may notice total blog sessions dipped ~14% this month from Google AI Overviews answering basic glossary terms. Zero impact on revenue, our 6 new comparison pages drove +34% more qualified demos.
• Shipped This Week: Live "Kubernetes Cost Control" solution page + 2 creative briefs ready in Asana for Q4.
• Need From Your Team: 10-minute sign-off on the Pricing FAQ copy in Asana by Wednesday EOD so designers can lock layout.`
    },

    turnaround: {
        id: 'turnaround',
        label: 'Behind Pace (Turnaround)',
        clientName: 'Savlanta Bananas (Enterprise SaaS)',
        quarter: 'Q2 2026 Business Review',
        statusBadge: '78% NSM Attainment',
        statusClass: 'badge-amber',
        rawMetrics: [
            { label: 'ga4_sessions_organic', value: '28,450', delta: '-6.1%', negative: true },
            { label: 'crawl_errors_5xx_404', value: '412', delta: '+285 urls', negative: true },
            { label: 'core_web_vitals_pass', value: '38%', delta: '-29%', negative: true },
            { label: 'new_posts_published', value: '11', delta: '-4 vs plan', negative: true },
            { label: 'gsc_clicks_nonbrand', value: '19,110', delta: '-8.4%', negative: true },
            { label: 'demo_form_submits', value: '31', delta: '-11.4%', negative: true }
        ],
        rawTableRows: [
            { url: '/solutions/zero-trust-sso', sessions: '1,120', delta: '-19%', bounce: '66%', sqls: '4' },
            { url: '/compare/corevault-vs-okta', sessions: '890', delta: '+12%', bounce: '42%', sqls: '9' },
            { url: '/integrations/aws-iam', sessions: '640', delta: '-28%', bounce: '71%', sqls: '2' },
            { url: '/resources/soc2-guide', sessions: '2,310', delta: '-9%', bounce: '62%', sqls: '3' },
            { url: '/pricing', sessions: '980', delta: '-5%', bounce: '48%', sqls: '6' }
        ],
        executiveHeadline: 'We finished Q2 at 78% of our SQL target ($624k vs. $800k goal) due to unmapped CMS redirect breaks after April\'s site relaunch, and we have a 60-day recovery sprint underway.',
        executiveSub: 'Why this matters: Leading transparently with root causes builds trust. Technical crawl losses, not weak demand, caused the dip, and our comparison pages still converted at 3.1%.',
        qbrKpis: [
            { label: 'Q2 Qualified Pipeline', value: '$624K', sub: '78% of $800K NSM target' },
            { label: 'Redirect Errors Fixed', value: '340 / 412', sub: '83% resolved in last 14 days' },
            { label: 'Q3 Recovery Target', value: '$920K', sub: 'Recovers Q2 shortfall + 15% lift' }
        ],
        whatWorked: [
            'Screaming Frog crawl audit isolated 412 broken legacy URLs from April\'s CMS migration before high-intent pages lost authority permanently.',
            '"Savlanta Bananas vs. Okta" stayed resilient (+12% sessions, 9 SQLs) even during the migration dip.'
        ],
        whatStalled: [
            'April website redesign accidentally dropped 301 redirects on 18 high-converting integration pages, causing an immediate 28% drop in non-brand clicks.',
            'Legal review added 10 days to compliance briefs, pushing 4 scheduled Q2 articles into early Q3.'
        ],
        nextQuarterPlan: [
            'Finish the remaining 72 redirect fixes with Engineering by Week 2 and re-submit XML sitemaps in Google Search Console.',
            'Run a 60-day BOFU acceleration sprint: refresh top 8 integration pages and launch 4 competitor comparison guides.',
            'Institute a pre-deployment SEO QA gate in Asana so future web updates never ship without redirect mapping.'
        ],
        chartData: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            sessions: [10800, 11100, 11400, 9900, 9150, 9400],
            pipelineK: [265, 280, 295, 220, 194, 210]
        },
        slackUpdate: `Hi team, sharing a transparent pre-QBR check-in ahead of Friday's call:

• Honest Pacing Update: Q2 closed at 78% of our pipeline goal ($624K vs. $800K). The primary driver was 412 broken redirects following April's CMS launch, which hit our integration pages.
• Recovery Already Underway: Working with Dev, we've already patched 340 of those 412 URLs (83% complete), and non-brand clicks stabilized in June.
• What's Next: On Friday we'll walk through our 60-day Q3 recovery sprint, prioritizing our top 8 integration pages + 4 comparison briefs to make up the gap.
• Action Needed: Quick engineering sign-off on the final 72 redirect rows linked in Asana.`
    },

    expansionQuarter: {
        id: 'expansionQuarter',
        label: 'Full-Funnel Expansion Win',
        clientName: 'PulseGrid RevOps (Mid-Market SaaS)',
        quarter: 'Q4 2026 Business Review',
        statusBadge: '118% NSM Attainment',
        statusClass: 'badge-green',
        rawMetrics: [
            { label: 'ga4_sessions_organic', value: '64,900', delta: '+28.4%', negative: false },
            { label: 'gsc_top3_keywords', value: '148', delta: '+54 kw', negative: false },
            { label: 'referring_domains', value: '312', delta: '+41 dom', negative: false },
            { label: 'avg_engagement_time', value: '2m 44s', delta: '+32s', negative: false },
            { label: 'mql_to_sql_rate', value: '33.5%', delta: '+6.2%', negative: false },
            { label: 'demo_form_submits', value: '114', delta: '+42.5%', negative: false }
        ],
        rawTableRows: [
            { url: '/compare/pulsegrid-vs-hubmatrix', sessions: '3,410', delta: '+88%', bounce: '31%', sqls: '24' },
            { url: '/templates/revops-forecast-sheet', sessions: '5,220', delta: '+64%', bounce: '38%', sqls: '18' },
            { url: '/solutions/multi-touch-attribution', sessions: '2,870', delta: '+51%', bounce: '36%', sqls: '17' },
            { url: '/guides/saas-ltv-cac-benchmarks', sessions: '4,980', delta: '+47%', bounce: '44%', sqls: '9' },
            { url: '/customers/series-c-case-study', sessions: '1,640', delta: '+39%', bounce: '29%', sqls: '11' }
        ],
        executiveHeadline: 'Exceeded Q4 pipeline goal at 118% ($1.65M) while cutting organic CAC by 27%, creating a high-confidence case to expand into Paid Search in Q1.',
        executiveSub: 'Why this matters: We proved which comparison and template messages convert B2B buyers organically, removing guesswork before scaling paid ad spend.',
        qbrKpis: [
            { label: 'Q4 Qualified Pipeline', value: '$1.65M', sub: '118% of $1.40M NSM target' },
            { label: 'Organic CAC Reduction', value: '-27%', sub: 'Driven by ungated templates & BOFU' },
            { label: 'Client CSAT Score', value: '5.0 / 5', sub: 'Ready for Q1 cross-sell pitch' }
        ],
        whatWorked: [
            'Ungating the RevOps Forecast Template earned 41 organic backlinks and 18 sales-qualified opportunities.',
            'BOFU comparison hub reached #1 organic + AI Overview citation across 9 high-intent buyer terms.',
            'Bi-weekly Asana sprint governance kept 100% of 18 planned deliverables shipping on time.'
        ],
        whatStalled: [
            'Competitors are bidding aggressively on PulseGrid\'s branded and comparison keywords in Google Ads, siphoning high-intent clicks above our #1 organic links.'
        ],
        nextQuarterPlan: [
            'Propose Q1 Cross-Sell: Launch defensive Paid Search + high-intent non-brand capture using our proven SEO comparison landing pages (+$7.5k/mo budget).',
            'Scale the ungated template playbook into 4 new CFO/RevOps calculators.',
            'Ask VP of Marketing (5.0 CSAT) for a warm peer referral or co-branded case study.'
        ],
        chartData: {
            labels: ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            sessions: [15200, 16900, 18400, 19800, 21900, 23200],
            pipelineK: [360, 410, 465, 510, 550, 590]
        },
        slackUpdate: `Happy Tuesday team! Huge milestone to celebrate ahead of our Q4 Business Review:

• Goal Crushed: We officially closed Q4 at 118% of our NSM target ($1.65M in organic qualified pipeline vs. $1.40M goal) and reduced organic CAC by 27%.
• Top Performer: Ungating the RevOps Forecast Template brought in 41 authoritative backlinks and 18 SQLs on its own.
• What We're Bringing to QBR: Since competitors are now bidding on top of our #1 comparison pages in Google Ads, we put together a 2-slide Q1 Paid Search defense + expansion forecast to protect those high-intent leads.
• Deck Preview: Dropped the QBR deck link in Asana if you want to flag anything before Thursday!`
    }
};
