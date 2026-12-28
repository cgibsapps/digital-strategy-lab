export const DELIVERABLE_TYPES = {
    copyUpdate: {
        id: 'copyUpdate',
        label: 'Quick Copy / Date Update',
        standardDays: 2,
        priority: 'P3 • Routine Maintenance',
        needsGivingUrl: false
    },
    landingPage: {
        id: 'landingPage',
        label: 'New Campaign Landing Page',
        standardDays: 6,
        priority: 'P1 • Revenue / Fundraising',
        needsGivingUrl: true
    },
    eventHub: {
        id: 'eventHub',
        label: 'Event Registration Hub',
        standardDays: 5,
        priority: 'P2 • Alumni Engagement',
        needsGivingUrl: true
    },
    donorMicrosite: {
        id: 'donorMicrosite',
        label: 'Major Donor / Flagship Microsite',
        standardDays: 12,
        priority: 'P1 • Flagship Initiative',
        needsGivingUrl: true
    }
};

export const REQUIRED_ASSETS = [
    { id: 'copy', label: 'Final Approved Copy (Proofread)' },
    { id: 'photos', label: 'High-Res Photos + Credits / Releases' },
    { id: 'givingUrl', label: 'Verified Giving / Registration Form URL' },
    { id: 'signoff', label: 'Director / Department Sign-Off Confirmed' }
];

export const INTAKE_PRESETS = {
    waterFountain: {
        id: 'waterFountain',
        label: 'Water Fountain 3 Week Ambush',
        requester: 'LaTrell Jackson (Major Campaigns)',
        projectTitle: 'Major Campaign Kept Quiet Until 3 Weeks Out',
        deliverableType: 'donorMicrosite',
        daysRequested: 4,
        assets: { copy: false, photos: false, givingUrl: false, signoff: false }
    },
    triviaRush: {
        id: 'triviaRush',
        label: 'Build a Trivia Game by Friday',
        requester: 'LaTrell Jackson (Live Events)',
        projectTitle: 'Custom Event Trivia Game With Unvetted Add On',
        deliverableType: 'eventHub',
        daysRequested: 3,
        assets: { copy: true, photos: false, givingUrl: true, signoff: false }
    },
    galaPanic: {
        id: 'galaPanic',
        label: 'Last-Minute Gala Flyer Panic',
        requester: 'LaTrell Jackson (Special Events)',
        projectTitle: 'Spring Founders Gala Sponsorship Page',
        deliverableType: 'landingPage',
        daysRequested: 2,
        assets: { copy: false, photos: false, givingUrl: true, signoff: false }
    },
    alumniUpdate: {
        id: 'alumniUpdate',
        label: 'Alumni Chapter Quick Update',
        requester: 'Nadia Okafor (Chapel Hill & Savannah Chapters)',
        projectTitle: 'Update Savannah Forsyth Park Chapter Mixer Time & Venue',
        deliverableType: 'copyUpdate',
        daysRequested: 3,
        assets: { copy: true, photos: true, givingUrl: true, signoff: true }
    },
    givingMicrosite: {
        id: 'givingMicrosite',
        label: 'Giving Day Microsite Launch',
        requester: 'Devon Brooks (Doomerist Consumerist Foundation)',
        projectTitle: '24-Hour Giving Day Priority Fund Hub',
        deliverableType: 'donorMicrosite',
        daysRequested: 14,
        assets: { copy: true, photos: true, givingUrl: false, signoff: true }
    }
};
