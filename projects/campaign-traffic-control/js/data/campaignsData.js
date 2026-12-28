export const STAGES = [
    { id: 'intake', label: '1. Intake' },
    { id: 'build', label: '2. HTML Build' },
    { id: 'qa', label: '3. Peer QA' },
    { id: 'review', label: '4. Stakeholder' },
    { id: 'ready', label: '5. Ready to Send' }
];

export const INITIAL_CAMPAIGNS = [
    {
        id: 'NG-401', title: 'Doomerist Consumerist Impact Letter (Photo Led)', type: 'Batch Newsletter',
        stage: 'ready', sendSlot: 'Thu 8:00 AM ET', segment: 'All Engaged (480k)',
        owner: 'You', blocked: false, blockerText: 'Cleared all 8 QA checks and seed-list tests.'
    },
    {
        id: 'NG-402', title: 'Savlanta Bananas Fall Event Blast (Merge Tag Bug)', type: 'Promo Campaign',
        stage: 'qa', sendSlot: 'Thu 8:00 AM ET', segment: 'All Engaged (480k)',
        owner: 'You (Peer QA)', blocked: true,
        blockerText: 'Peer QA caught a broken merge tag greeting readers with someone else\'s name plus an 8 AM collision with the Impact Letter.'
    },
    {
        id: 'NG-403', title: 'Regalata Themall Inc. Houston & Savannah Tour', type: 'Promo Campaign',
        stage: 'review', sendSlot: 'Fri 10:00 AM ET', segment: 'Travel Browsers (115k)',
        owner: 'You', blocked: true,
        blockerText: 'LaTrell Jackson asked to add concrete proof of where event proceeds go before final approval.'
    },
    {
        id: 'NG-404', title: 'Subscriber 14-Day Renewal Trigger', type: 'Triggered Sequence',
        stage: 'ready', sendSlot: 'Automated (Daily)', segment: 'Renewing Cohort',
        owner: 'You', blocked: false, blockerText: 'Liquid fallback tokens verified; live monitoring green.'
    },
    {
        id: 'NG-405', title: 'Breaking Wildlife Photo Essay', type: 'Batch Newsletter',
        stage: 'build', sendSlot: 'Fri 2:00 PM ET', segment: 'Wildlife Readers (220k)',
        owner: 'You', blocked: true,
        blockerText: 'Editorial swapped lead snow-leopard photo 2 hours ago — needs <200KB resize & alt-text update in HTML.'
    },
    {
        id: 'NG-406', title: 'Paywall Abandonment Recovery', type: 'Triggered Sequence',
        stage: 'qa', sendSlot: 'Automated (2h Delay)', segment: 'Paywall Hitters',
        owner: 'Teammate (You QA)', blocked: false, blockerText: 'In your Peer QA queue — verify mobile button tap target & UTMs.'
    },
    {
        id: 'NG-407', title: 'History Podcast Launch Alert', type: 'Cross-Promo',
        stage: 'build', sendSlot: 'Mon 9:00 AM ET', segment: 'History Segment (165k)',
        owner: 'You', blocked: false, blockerText: 'Template assembled; adding Apple/Spotify tracking links.'
    },
    {
        id: 'NG-408', title: '45-Day Unengaged Sunset Check', type: 'List Health Trigger',
        stage: 'review', sendSlot: 'Automated (Day 45)', segment: 'Dormant 45d+',
        owner: 'You', blocked: false, blockerText: 'Awaiting manager sign-off on preference-center opt-down copy.'
    },
    {
        id: 'NG-409', title: 'Print+Digital Bundle Upsell Test', type: 'Multivariate Test',
        stage: 'intake', sendSlot: 'Tue 11:00 AM ET', segment: 'Digital-Only Subs (95k)',
        owner: 'You', blocked: true,
        blockerText: 'Missing 2nd subject-line variant from Copy team in Jira intake ticket.'
    },
    {
        id: 'NG-410', title: 'Kids Magazine Family Renewal', type: 'Promo Campaign',
        stage: 'intake', sendSlot: 'Wed 9:00 AM ET', segment: 'Family Buyers (72k)',
        owner: 'You', blocked: false, blockerText: 'Brief complete; scheduled for HTML build tomorrow morning.'
    }
];
