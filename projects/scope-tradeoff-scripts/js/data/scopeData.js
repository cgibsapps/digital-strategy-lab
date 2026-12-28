export const ASK_TYPES = {
    triviaGame: {
        id: 'triviaGame',
        label: 'Surprise Trivia Game by Friday',
        defaultAsk: 'get approval and build an entire interactive trivia game from scratch in under five days with a risky custom add on',
        estHours: '18 to 24 hrs',
        addonEstimate: '$3,400 custom interactive sprint + security sign off'
    },
    landingPage: {
        id: 'landingPage',
        label: 'Urgent Landing Page Rewrite',
        defaultAsk: 'rewrite the Q4 webinar landing page by Friday',
        estHours: '8–10 hrs',
        addonEstimate: '$1,500 one-time fast-track sprint'
    },
    micrositeAudit: {
        id: 'micrositeAudit',
        label: 'Ad-Hoc Microsite / Audit',
        defaultAsk: 'run a full SEO and redirect audit on our newly acquired product microsite',
        estHours: '14–18 hrs',
        addonEstimate: '$2,800 standalone technical audit'
    },
    competitorDeck: {
        id: 'competitorDeck',
        label: 'Extra Competitor Deep Dive',
        defaultAsk: 'build a 10-slide competitor content teardown for Monday\'s board meeting',
        estHours: '10–12 hrs',
        addonEstimate: '$1,900 executive intelligence add-on'
    },
    extraBlogs: {
        id: 'extraBlogs',
        label: 'Unplanned Extra Articles',
        defaultAsk: 'write and publish 3 extra product launch blog posts this month',
        estHours: '16–20 hrs',
        addonEstimate: '$3,200 content velocity boost'
    }
};

export const BANDWIDTH_LEVELS = [
    { id: 'tight', label: 'Tight (< 4 hrs left)' },
    { id: 'moderate', label: 'Moderate (4–8 hrs left)' },
    { id: 'maxed', label: 'Overbooked (0 hrs left)' }
];

export const CLIENT_MOODS = [
    { id: 'warm', label: 'Warm & Collaborative' },
    { id: 'stressed', label: 'Stressed / Executive Pressure' },
    { id: 'renewal', label: 'Renewal Approaching (High Sensitivity)' }
];
