export const TOPICS = ['All Topics', 'Money in Politics', 'Conflicts of Interest', 'FOIA Delays', 'Agency Oversight'];

export const STAGE_LABELS = [
    { num: 0, label: 'All Stages' },
    { num: 1, label: '1. Request Filed' },
    { num: 2, label: '2. Agency Delayed' },
    { num: 3, label: '3. Lawsuit Filed' },
    { num: 4, label: '4. Documents Won' }
];

export const TRACKED_CASES = [
    {
        id: 'CASE-101',
        title: 'Procurement Official Visitor Logs & Contractor Meetings',
        agency: 'General Services Administration (GSA)',
        topic: 'Conflicts of Interest',
        stage: 4,
        daysElapsed: 142,
        outcomeNote: '340 pages released following federal court schedule.',
        whyItMatters: 'Shows whether private bidding firms received undisclosed back-channel meetings before winning $42M in taxpayer contracts.'
    },
    {
        id: 'CASE-102',
        title: 'Shell LLC Pass-Through Contributions to Independent Super PACs',
        agency: 'Federal Election Commission (FEC)',
        topic: 'Money in Politics',
        stage: 3,
        daysElapsed: 198,
        outcomeNote: 'Administrative complaint escalated to federal court after agency deadlock.',
        whyItMatters: 'Tests whether pop-up LLCs with zero employees can legally hide million-dollar political donors from public FEC filings.'
    },
    {
        id: 'CASE-103',
        title: 'Senior Regulator Stock Waiver & Recusal Records',
        agency: 'Office of Government Ethics / Treasury',
        topic: 'Conflicts of Interest',
        stage: 4,
        daysElapsed: 96,
        outcomeNote: 'Ethics waiver memos published in full; policy updated.',
        whyItMatters: 'Ensures officials overseeing regulated industries divest conflicting holdings or formally recuse themselves from decisions.'
    },
    {
        id: 'CASE-104',
        title: 'Unregistered Foreign-Backed Policy Outreach Records',
        agency: 'Department of Justice (DOJ / FARA Unit)',
        topic: 'Money in Politics',
        stage: 2,
        daysElapsed: 68,
        outcomeNote: 'Past statutory 20-business-day FOIA clock; administrative appeal filed.',
        whyItMatters: 'Clarifies how consistently federal prosecutors enforce foreign-lobbying disclosure rules when former officials advise overseas entities.'
    },
    {
        id: 'CASE-105',
        title: 'Agency Environmental Compliance Waiver Communications',
        agency: 'Environmental Protection Agency (EPA)',
        topic: 'Agency Oversight',
        stage: 3,
        daysElapsed: 164,
        outcomeNote: 'Federal judge ordered rolling monthly document production.',
        whyItMatters: 'Helps local communities see which industrial facilities requested clean-water or air-quality exemptions and why.'
    },
    {
        id: 'CASE-106',
        title: 'White House & Cabinet Travel Reimbursement Receipts',
        agency: 'Department of Transportation / OMB',
        topic: 'FOIA Delays',
        stage: 2,
        daysElapsed: 54,
        outcomeNote: 'Agency invoked "unusual circumstances" extension without release date.',
        whyItMatters: 'Tracks whether taxpayer-funded official travel stayed properly separated from partisan fundraising appearances.'
    },
    {
        id: 'CASE-107',
        title: 'Dark Money Nonprofit Political Activity Threshold Audits',
        agency: 'Internal Revenue Service (IRS)',
        topic: 'Money in Politics',
        stage: 1,
        daysElapsed: 19,
        outcomeNote: 'Initial public-interest FOIA request submitted with expedited fee waiver.',
        whyItMatters: 'Examines how tax-exempt 501(c)(4) rules are enforced when organizations spend heavily on election-year ads.'
    },
    {
        id: 'CASE-108',
        title: 'Emergency Disaster Grant Allocation Decision Memos',
        agency: 'FEMA / Homeland Security',
        topic: 'Agency Oversight',
        stage: 4,
        daysElapsed: 118,
        outcomeNote: '215 pages of scoring rubrics released and posted online.',
        whyItMatters: 'Confirms disaster relief dollars follow objective community-need criteria rather than political favoritism.'
    },
    {
        id: 'CASE-109',
        title: 'DC Statehood & Federal Taxation Without Representation Analysis',
        agency: 'Office of Management & Budget (OMB)',
        topic: 'Agency Oversight',
        stage: 2,
        daysElapsed: 84,
        outcomeNote: 'Still waiting on federal fiscal impact memos showing how much DC residents pay in federal taxes without a single voting seat in Congress.',
        whyItMatters: 'Washington, DC residents pay more federal taxes than multiple states while lacking full voting representation. Plain English public records show how absurd the status quo looks up close.'
    },
    {
        id: 'CASE-110',
        title: 'Wealthy Corporate Subsidy & Tax Abatement Cost Ledgers',
        agency: 'Treasury / Commerce Oversight',
        topic: 'Money in Politics',
        stage: 3,
        daysElapsed: 132,
        outcomeNote: 'Escalated after agency redacted the dollar value of tax breaks awarded to billionaire backed development LLCs.',
        whyItMatters: 'Most people do not fully grasp how much public money subsidizes the ultra wealthy or how different public services would look if billionaires paid their fair share.'
    }
];
