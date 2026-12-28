export const CALL_PRESETS = {
    biweekly: {
        id: 'biweekly',
        label: 'Bi-Weekly NSM Check-In',
        clientName: 'Regalata Themall Inc.',
        pocName: 'LaTrell Jackson',
        callDate: 'Thursday, Dec 10',
        nsmStatus: '108% of Q4 SQL Pipeline Target ($1.08M vs. $1.00M goal)',
        wins: [
            'Published "Regalata Themall vs. Legacy Suites" comparison hub (already drove 6 demo requests in 10 days)',
            'Captured Google AI Overview citation for "kubernetes cost control software"',
            'Resolved 14 broken internal links flagged in Search Console'
        ].join('\n'),
        blockers: [
            'Pricing FAQ draft is waiting on Product Marketing sign-off before design can lock layout',
            'Need 15-minute call with Solutions Engineer for upcoming AWS integration guide'
        ].join('\n'),
        nextFocus: 'Lock explicit meeting objectives before next Thursday, ship 2 comparison pages, and cut filler SEO topics that do not answer real buyer questions.',
        actions: [
            { id: 'a1', task: 'Review & approve Pricing FAQ copy in Google Doc', owner: 'Client (LaTrell Jackson)', due: 'Tue Dec 15' },
            { id: 'a2', task: 'Send 5 SME interview questions for AWS guide', owner: 'Agency (Strategist)', due: 'Fri Dec 11' },
            { id: 'a3', task: 'Build Q1 comparison page creative briefs (x3)', owner: 'Agency (SEO Specialist)', due: 'Wed Dec 16' },
            { id: 'a4', task: 'Introduce Solutions Engineer in #client-growth Slack', owner: 'Client (LaTrell Jackson)', due: 'Mon Dec 14' }
        ]
    },
    kickoff: {
        id: 'kickoff',
        label: 'Kickoff & Goal Alignment',
        clientName: 'Savlanta Bananas',
        pocName: 'Devon',
        callDate: 'Tuesday, Dec 8',
        nsmStatus: 'Baseline Established — Target: 42 Organic SQLs ($840K Pipeline) in Q1',
        wins: [
            'Aligned with Associate Director & Client VP Marketing on 90-day North Star Metric',
            'Confirmed GA4, Google Search Console, and HubSpot CRM read access for full-funnel reporting',
            'Agreed on shared Slack channel norms + Tuesday/Friday deliverable drops'
        ].join('\n'),
        blockers: [
            'Staging CMS login for SEO Specialist still pending IT ticket approval',
            'Brand tone-of-voice guide needs final link from creative team'
        ].join('\n'),
        nextFocus: 'Complete technical crawl audit, Share of SERP gap map, and first 4 BOFU briefs.',
        actions: [
            { id: 'k1', task: 'Grant WordPress staging editor access to Agency pod', owner: 'Client (IT / Devon)', due: 'Thu Dec 10' },
            { id: 'k2', task: 'Share brand style guide & approved customer logos', owner: 'Client (Devon)', due: 'Fri Dec 11' },
            { id: 'k3', task: 'Run Screaming Frog technical crawl & redirect baseline', owner: 'Agency (SEO Specialist)', due: 'Mon Dec 14' },
            { id: 'k4', task: 'Deliver approved Q1 Goal Sheet & Asana sprint board', owner: 'Agency (Strategist)', due: 'Tue Dec 15' }
        ]
    },
    blocker: {
        id: 'blocker',
        label: 'Mid-Sprint Blocker Call',
        clientName: 'The Doomerist Consumerist Foundation',
        pocName: 'Elena',
        callDate: 'Wednesday, Dec 9',
        nsmStatus: '82% of Q4 Target — Recovery Sprint Active (48 hrs ahead of technical fix schedule)',
        wins: [
            'Engineering shipped 340 of 412 missing 301 redirects from CMS migration',
            'Non-brand clicks stabilized week-over-week across top 6 security landing pages'
        ].join('\n'),
        blockers: [
            'Legal compliance review has held 3 high-intent articles for 9 business days',
            'Remaining 72 redirect rules need QA verification on staging before Friday deploy'
        ].join('\n'),
        nextFocus: 'Clear legal queue using 1-page fact-check summaries and publish 3 queued BOFU pages.',
        actions: [
            { id: 'b1', task: 'Escalate 3 queued drafts with Legal using 1-page summary', owner: 'Client (Elena)', due: 'Thu Dec 10' },
            { id: 'b2', task: 'QA remaining 72 redirect pairs on staging environment', owner: 'Agency (SEO Specialist)', due: 'Thu Dec 10' },
            { id: 'b3', task: 'Re-submit updated XML sitemap in Google Search Console', owner: 'Agency (Strategist)', due: 'Fri Dec 11' },
            { id: 'b4', task: 'Post Friday Loom walkthrough of recovery metrics in Slack', owner: 'Agency (Strategist)', due: 'Fri Dec 11' }
        ]
    }
};
