export const AUDIT_PAGES = [
    {
        id: 'p1',
        subdomain: 'events',
        subdomainLabel: 'Signature Events',
        url: 'events.university.edu/founders-gala',
        owner: 'Jordan Ellis (Special Events)',
        risk: 'red',
        issueType: 'Expired Event Date',
        bounceRate: '68%',
        giftClicks: 'Low (0.9%)',
        lastUpdated: '9 months ago',
        finding: 'Still displays last year\'s March 2025 ticket deadline on Page 1 of Google; convert to "Save the Date 2026 + Recap Video" bridge page.',
        recommendedFix: 'Update headline/dates to 2026, swap expired ticket button for "Join 2026 VIP Waitlist" + Scholarship Gift CTA, and refresh meta title.'
    },
    {
        id: 'p2',
        subdomain: 'giving',
        subdomainLabel: 'Giving',
        url: 'giving.university.edu/planned-giving',
        owner: 'Dr. Denise Carter (Gift Planning)',
        risk: 'red',
        issueType: 'High Bounce / Low Gift Clicks',
        bounceRate: '71%',
        giftClicks: 'Low (0.6%)',
        lastUpdated: '14 months ago',
        finding: 'High organic search traffic from alumni, but dense legal jargon and a buried phone-only CTA cause 71% mobile bounce.',
        recommendedFix: 'Add a plain-English 3-path summary (Wills, IRA QCD, Beneficiary), lift "Request a 15-Min Conversation" above the fold, and add FAQ schema.'
    },
    {
        id: 'p3',
        subdomain: 'giving',
        subdomainLabel: 'Giving',
        url: 'giving.university.edu/first-gen-scholarships',
        owner: 'Marcus Reed (Annual Giving)',
        risk: 'amber',
        issueType: 'Stale Scholarship Cycle',
        bounceRate: '49%',
        giftClicks: 'Moderate (2.4%)',
        lastUpdated: '11 months ago',
        finding: 'References 2024–2025 scholarship award totals and features a graduated senior bio without noting their new career outcome.',
        recommendedFix: 'Swap in current 2026 impact figures, update the student profile into a "Where They Are Now" alumnus success spotlight, and verify fund link.'
    },
    {
        id: 'p4',
        subdomain: 'alumni',
        subdomainLabel: 'Alumni',
        url: 'alumni.university.edu/leadership-board',
        owner: 'Priya Nair (Alumni Relations)',
        risk: 'red',
        issueType: 'Departed Board Members',
        bounceRate: '44%',
        giftClicks: 'N/A',
        lastUpdated: '16 months ago',
        finding: 'Lists 3 former Alumni Association trustees whose terms ended last June and includes 2 missing headshot alt-text tags.',
        recommendedFix: 'Sync roster against current FY27 board slate, compress new portraits (<150KB), and add descriptive WCAG alt text to every photo.'
    },
    {
        id: 'p5',
        subdomain: 'alumni',
        subdomainLabel: 'Alumni',
        url: 'alumni.university.edu/regional-chapters',
        owner: 'Priya Nair (Alumni Relations)',
        risk: 'amber',
        issueType: 'Missing SEO Metadata',
        bounceRate: '53%',
        giftClicks: 'N/A',
        lastUpdated: '8 months ago',
        finding: 'Missing custom meta description and H2 city headings, causing alumni searching "[University] Atlanta alumni club" to miss the directory.',
        recommendedFix: 'Add city-level H2 anchors, crisp 145-char meta description, and check all 18 chapter contact email links for dead addresses.'
    },
    {
        id: 'p6',
        subdomain: 'events',
        subdomainLabel: 'Signature Events',
        url: 'events.university.edu/homecoming-schedule',
        owner: 'Tasha Coleman (Alumni Events)',
        risk: 'amber',
        issueType: 'PDF-Only Mobile Friction',
        bounceRate: '62%',
        giftClicks: 'Low (1.1%)',
        lastUpdated: '6 months ago',
        finding: 'Links exclusively to an 8-page static PDF booklet that fails mobile readers and screen readers; also omits Reunion Class Gift link.',
        recommendedFix: 'Convert schedule into filterable HTML tabs by day and embed a Reunion Class Giving banner right above registration.'
    },
    {
        id: 'p7',
        subdomain: 'giving',
        subdomainLabel: 'Giving',
        url: 'giving.university.edu/annual-fund',
        owner: 'Marcus Reed (Annual Giving)',
        risk: 'green',
        issueType: 'Healthy & Converting',
        bounceRate: '34%',
        giftClicks: 'Strong (5.8%)',
        lastUpdated: '3 weeks ago',
        finding: 'Fresh student quotes, fast mobile load (<1.2s), verified UTMs, and strong GA4 click-to-gift conversion.',
        recommendedFix: 'No urgent edits needed — protect layout and schedule routine pre-Fiscal-Year-Close review in May.'
    },
    {
        id: 'p8',
        subdomain: 'alumni',
        subdomainLabel: 'Alumni',
        url: 'alumni.university.edu/career-mentoring',
        owner: 'Devon Brooks (Alumni Career Services)',
        risk: 'green',
        issueType: 'Healthy & Fresh',
        bounceRate: '38%',
        giftClicks: 'N/A',
        lastUpdated: '1 month ago',
        finding: 'Clean heading structure, updated spring mentoring cohort dates, and strong organic traffic from graduating seniors.',
        recommendedFix: 'Keep monitored; add 1 cross-link to the Young Alumni Giving page during May Commencement week.'
    }
];

export const MAINTENANCE_CALENDAR = [
    {
        quarter: 'Q1 • Jan – Mar',
        title: 'Founders Gala & Tax-Receipt Season',
        tasks: [
            'Archive Year-End Giving banners & swap to Tax-Receipt FAQ links by Jan 5.',
            'Launch Founders Gala storytelling hub + cross-department asset audit.',
            'Run quarterly Screaming Frog broken-link & 404 sweep across all 3 subdomains.'
        ]
    },
    {
        quarter: 'Q2 • Apr – Jun',
        title: 'Commencement & Fiscal Year Close (June 30)',
        tasks: [
            'Audit every primary giving URL, fund code, and UTM link ahead of June 30.',
            'Publish Welcome New Graduates / Young Alumni transition hub.',
            'Refresh Scholarship Endowment pages with newly graduated scholar outcomes.'
        ]
    },
    {
        quarter: 'Q3 • Jul – Sep',
        title: 'Summer Governance & Homecoming Prep',
        tasks: [
            'Update Alumni Board & leadership rosters for the new academic year.',
            'Run full WCAG 2.1 AA accessibility & alt-text audit during summer downtime.',
            'Convert Homecoming schedules from static PDFs into mobile-first HTML hubs.'
        ]
    },
    {
        quarter: 'Q4 • Oct – Dec',
        title: 'Homecoming, Giving Tuesday & Year-End',
        tasks: [
            'Flip Homecoming hub to photo recap + Reunion Gift thank-you within 48 hrs.',
            'Stress-test mobile giving speed & Matching Challenge banners before Giving Tuesday.',
            'Verify Dec 31 online gift cut-off times, IRA/stock instructions & OUC holiday notices.'
        ]
    }
];
