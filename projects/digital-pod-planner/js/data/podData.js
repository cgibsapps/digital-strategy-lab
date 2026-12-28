export const POD_ROLES = [
    { id: 'design', label: 'Digital Content & Design', capHrs: 32 },
    { id: 'video', label: 'Video Producer', capHrs: 32 },
    { id: 'social', label: 'Social Media Manager', capHrs: 32 },
    { id: 'fundraising', label: 'Digital Fundraising Coord.', capHrs: 32 }
];

export const BASE_TASKS = [
    {
        id: 't1', title: 'The Doomerist Consumerist Foundation Impact Rollout (Web + Imagery + Launch)',
        priority: 'Core', pausable: false, paused: false, breaking: false,
        hrs: { design: 10, video: 8, social: 8, fundraising: 8 }
    },
    {
        id: 't2', title: 'Weekly Newsletter & Donor Stewardship Digest',
        priority: 'Core', pausable: false, paused: false, breaking: false,
        hrs: { design: 5, video: 2, social: 4, fundraising: 9 }
    },
    {
        id: 't3', title: 'Evergreen "How FOIA Works" 90-Second Explainer Video',
        priority: 'Evergreen', pausable: true, paused: false, breaking: false,
        hrs: { design: 4, video: 12, social: 4, fundraising: 2 }
    },
    {
        id: 't4', title: 'Regalata Themall Inc. Website Refresh (Verify You Are Talking to the Actual Builder)',
        priority: 'Planned', pausable: true, paused: false, breaking: false,
        hrs: { design: 8, video: 2, social: 2, fundraising: 4 }
    },
    {
        id: 't5', title: 'Monthly Social Engagement Audit & Hashtag Experiment',
        priority: 'Evergreen', pausable: true, paused: false, breaking: false,
        hrs: { design: 2, video: 2, social: 9, fundraising: 3 }
    }
];

export const BREAKING_TASK = {
    id: 'breaking-1',
    title: 'SURPRISE: Major Campaign Kept Quiet Until 3 Weeks Out (Overheard Near the Water Fountain)',
    priority: 'URGENT', pausable: false, paused: false, breaking: true,
    hrs: { design: 10, video: 11, social: 11, fundraising: 10 }
};
