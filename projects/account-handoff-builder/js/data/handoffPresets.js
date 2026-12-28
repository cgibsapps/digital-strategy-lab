export const READINESS_CHECKS = [
    { id: 'ga4Gsc', label: 'GA4 / GSC / SEMrush access verified' },
    { id: 'asana', label: 'Asana tasks & due dates reassigned' },
    { id: 'shadowCall', label: 'Incoming lead shadowed 1 live call' },
    { id: 'slackIntro', label: 'Warm Slack channel intro drafted' },
    { id: 'asdSignoff', label: 'Associate Director reviewed transition' },
    { id: 'renewalNote', label: 'Renewal date & expansion path logged' }
];

export const HANDOFF_PRESETS = {
    promotion: {
        id: 'promotion',
        label: 'Promotion Handoff (Healthy Account)',
        reason: 'Internal promotion to Associate Director — outgoing lead stays available as executive sponsor',
        clientName: 'Regalata Themall Inc.',
        mrr: '$12,500/mo (Content & SEO)',
        outgoingLead: 'Christian Gibson',
        incomingLead: 'Jordan Avery',
        primaryPoc: 'LaTrell Jackson (VP of Digital Strategy)',
        nsmGoal: '45 Organic SQLs / Quarter ($900K qualified pipeline) — currently pacing at 114%',
        stakeholderQuirks: 'The thing is, LaTrell hates meetings with unclear objectives and immediately tunes out anyone who says circle back or put a pin in it. Always bring the actual builder onto technical calls, not just the person who cuts checks.',
        landmines: 'Do NOT pitch broad top-of-funnel glossary articles — their previous agency wasted 6 months on vanity traffic and LaTrell still remembers it.',
        cadence: 'Bi-weekly Thursdays at 2 PM ET | Shared #regalata-growth Slack | Monthly deck on the 3rd business day',
        next30Days: '1. Publish 3 comparison hubs (Asana sprint)\n2. Deliver Q1 Paid Search cross-sell proposal (+$6k/mo)\n3. Prep Q4 Executive Business Review',
        checks: { ga4Gsc: true, asana: true, shadowCall: true, slackIntro: true, asdSignoff: true, renewalNote: false }
    },
    rescue: {
        id: 'rescue',
        label: 'At-Risk Pod Rescue',
        reason: 'Senior strategist stepping in to stabilize pacing and rebuild executive trust ahead of renewal',
        clientName: 'Savlanta Bananas',
        mrr: '$14,000/mo (Content & SEO — Renewal in 45 days)',
        outgoingLead: 'Alex Rivera',
        incomingLead: 'Christian Gibson',
        primaryPoc: 'Marcus Grant (Interim Head of Demand Gen)',
        nsmGoal: '$420K Quarterly Organic Pipeline — currently at 74% pacing',
        stakeholderQuirks: 'Marcus is brand new after our former champion left 3 weeks ago. He wants transparent root-cause ownership and fast 30-day wins — zero agency jargon.',
        landmines: 'Two promised technical briefs slipped 10 days last month due to unclear Asana handoffs. Over-communicate every delivery date and ship early.',
        cadence: 'Temporary weekly 20-min Tuesday check-ins + Friday Slack progress Loom until pacing crosses 95%',
        next30Days: '1. Ship 2 overdue comparison pages by Friday\n2. Deliver 1-page "Value Delivered & 30-Day Quick Wins" reset memo\n3. Align on Q1 renewal goals with Associate Director',
        checks: { ga4Gsc: true, asana: true, shadowCall: false, slackIntro: false, asdSignoff: true, renewalNote: true }
    },
    leave: {
        id: 'leave',
        label: 'Parental Leave Coverage',
        reason: 'Planned 10-week coverage transition with zero interruption to deliverables or meetings',
        clientName: 'The Doomerist Consumerist Foundation',
        mrr: '$11,000/mo (Content & Paid Search)',
        outgoingLead: 'Morgan Patel',
        incomingLead: 'Christian Gibson',
        primaryPoc: 'Devon Brooks (Director of Growth)',
        nsmGoal: '$600K Enterprise Pipeline / Quarter — currently steady at 105%',
        stakeholderQuirks: 'Devon is super collaborative in Slack and loves async Google Doc comments. Legal compliance requires 5 business days for any benchmark stat.',
        landmines: 'Never publish customer revenue quotes without written Legal approval logged in the Asana subtask.',
        cadence: 'Bi-weekly Wednesdays at 11 AM ET | Shared #brightledger-directive Slack',
        next30Days: '1. Keep 4 pre-approved BOFU drafts moving through design and Legal\n2. Run monthly GA4/SEMrush check-in on the 2nd\n3. Hold Q2 ideation workshop with Devon in Week 4',
        checks: { ga4Gsc: true, asana: true, shadowCall: true, slackIntro: false, asdSignoff: true, renewalNote: true }
    }
};
