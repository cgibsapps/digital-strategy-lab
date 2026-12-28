export const INTAKE_TIERS = {
    tier1: { label: 'Tier 1 • Rapid Response', badgeClass: 'tier-1' },
    tier2: { label: 'Tier 2 • Priority Campaign', badgeClass: 'tier-2' },
    tier3: { label: 'Tier 3 • Evergreen / Routine', badgeClass: 'tier-3' }
};

export const SCENARIOS = {
    waterFountainCrunch: {
        id: 'waterFountainCrunch',
        title: 'Water Fountain Surprise + Trivia Rush',
        context: 'Your boss is out of town and you happen to overhear a casual hallway conversation revealing a major campaign that other teams knew about for months launches in three weeks. That same afternoon, LaTrell Jackson drops a rush request to build a brand new trivia game before Friday.',
        defaultInternalHours: 96,
        defaultFreelanceHours: 30,
        requests: [
            {
                id: 'wf-major-campaign',
                title: 'Major Campaign Hub Discovered 3 Weeks Before Launch',
                division: 'Executive Comms & External Affairs',
                tier: 'tier1',
                deadline: '72 Hours',
                baseHours: 28,
                legalHours: 6,
                qaHours: 4,
                canOutsource: false,
                description: 'Campaign messaging had been circulating elsewhere in the organization for months without alerting the web team. Needs fast landing page architecture, clear contact info, and visual storytelling immediately.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'wf-trivia-game',
                title: 'Brand New Interactive Trivia Game for Live Event (LaTrell Jackson)',
                division: 'Special Events (Savlanta Bananas)',
                tier: 'tier2',
                deadline: '4 Days',
                baseHours: 22,
                legalHours: 4,
                qaHours: 4,
                canOutsource: true,
                description: 'First time the organization has ever built a live trivia app. Requires security review on an unvetted add on feature and written confirmation that the team will actually use what gets built.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'wf-haunted-pdf',
                title: 'Rescue Haunted House Page Covered in Static PDFs & Dead Buttons',
                division: 'The Doomerist Consumerist Foundation',
                tier: 'tier2',
                deadline: '1 Week',
                baseHours: 18,
                legalHours: 2,
                qaHours: 3,
                canOutsource: true,
                description: 'Inherited campaign microsite where someone slapped raw PDFs and JPEGs onto pages hoping visitors would not notice the buttons did not work.',
                defaultRoute: 'freelance'
            },
            {
                id: 'wf-search-contact',
                title: 'Fix Broken Site Search Bar & Buried Address/Contact Page',
                division: 'Core Web Operations (Regalata Themall Inc.)',
                tier: 'tier2',
                deadline: '5 Days',
                baseHours: 14,
                legalHours: 0,
                qaHours: 3,
                canOutsource: false,
                description: 'Visitors are bouncing immediately because the search bar returns nothing and basic contact details take five clicks to locate.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'wf-unclear-meeting',
                title: 'Undefined "Circle Back" Strategy Deck With Zero Clear Goal',
                division: 'Regional Advisory Board',
                tier: 'tier3',
                deadline: '2 Weeks',
                baseHours: 12,
                legalHours: 0,
                qaHours: 2,
                canOutsource: true,
                description: 'Request asks to put a pin in current roadmap items and build a shiny slide deck without stating a single decision or objective.',
                defaultRoute: 'defer'
            }
        ]
    },
    givingDayCrunch: {
        id: 'givingDayCrunch',
        title: 'University Giving Day + Breaking News',
        context: '48 hours before Annual Giving Day, a major federal research grant announcement drops—while Admissions, Academic Affairs, and General Counsel all submit urgent web, email, and social requests.',
        defaultInternalHours: 110,
        defaultFreelanceHours: 35,
        requests: [
            {
                id: 'grant-rapid-response',
                title: 'Breaking Federal Research Grant Landing Page & Press Kit',
                division: 'Provost & Executive Comms',
                tier: 'tier1',
                deadline: '24 Hours',
                baseHours: 24,
                legalHours: 6,
                qaHours: 4,
                canOutsource: false,
                description: 'Rapid-response Drupal hub, leadership statement, and social graphics requiring General Counsel & federal sponsor sign-off.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'giving-day-journey',
                title: 'Giving Day Multi-Channel Appeal & Match-Challenge Emails',
                division: 'Advancement & Alumni Relations',
                tier: 'tier2',
                deadline: '48 Hours',
                baseHours: 28,
                legalHours: 3,
                qaHours: 5,
                canOutsource: true,
                description: 'Segmented Mailchimp donor appeals, live match-thermometer web banner, and alumni ambassador social kit.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'admissions-financial-aid',
                title: 'Admitted Student Financial Aid & FAFSA Walkthrough Guide',
                division: 'Enrollment & Admissions',
                tier: 'tier2',
                deadline: 'This Friday',
                baseHours: 22,
                legalHours: 2,
                qaHours: 4,
                canOutsource: true,
                description: 'Plain-language web guide and parent email sequence ahead of deposit deadlines; requires WCAG table and form checks.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'grad-school-microsite',
                title: 'New Interdisciplinary Data Science Certificate Pages',
                division: 'Graduate School',
                tier: 'tier3',
                deadline: 'End of Month',
                baseHours: 24,
                legalHours: 0,
                qaHours: 4,
                canOutsource: true,
                description: 'Three new curriculum pages and faculty Q&A profiles for fall recruitment.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'faculty-directory-cleanup',
                title: 'Departmental Bio & Headshot Archive Refresh (45 Profiles)',
                division: 'College of Arts & Sciences',
                tier: 'tier3',
                deadline: 'Flexible',
                baseHours: 18,
                legalHours: 0,
                qaHours: 3,
                canOutsource: true,
                description: 'Routine CMS bio updates, alt-text remediation, and taxonomy tagging across three subdomains.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'board-trustee-deck',
                title: 'Board of Trustees Digital Impact Scorecard & Briefing',
                division: 'Office of the President',
                tier: 'tier1',
                deadline: '72 Hours',
                baseHours: 16,
                legalHours: 4,
                qaHours: 3,
                canOutsource: false,
                description: 'Executive GA4/Looker performance synthesis and donor-conversion readout for Friday’s board packet.',
                defaultRoute: 'inhouse'
            }
        ]
    },

    nonprofitPolicyBlitz: {
        id: 'nonprofitPolicyBlitz',
        title: 'National Nonprofit: Court Ruling + Annual Report',
        context: 'A federal appellate ruling lands the same week your flagship Annual Impact Report goes to press—triggering simultaneous requests from Legal, Policy, Development, and Field Affiliates.',
        defaultInternalHours: 105,
        defaultFreelanceHours: 40,
        requests: [
            {
                id: 'injunction-explainer',
                title: 'Court Ruling Rapid-Response Explainer & Know-Your-Rights Card',
                division: 'Litigation & Legal Team',
                tier: 'tier1',
                deadline: '12 Hours',
                baseHours: 22,
                legalHours: 8,
                qaHours: 4,
                canOutsource: false,
                description: 'High-stakes public legal explainer and downloadable multilingual rights card requiring strict attorney sign-off.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'hill-policy-brief',
                title: '2-Page District Impact Memo & Hill Briefing Leave-Behind',
                division: 'Federal Policy & Gov Affairs',
                tier: 'tier1',
                deadline: '36 Hours',
                baseHours: 18,
                legalHours: 4,
                qaHours: 3,
                canOutsource: false,
                description: 'State-by-state economic ROI leave-behind ahead of Thursday’s House subcommittee markup.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'annual-impact-report',
                title: '2026 Interactive Annual Impact Report & Donor Microsite',
                division: 'Development & Major Gifts',
                tier: 'tier2',
                deadline: 'This Friday',
                baseHours: 32,
                legalHours: 3,
                qaHours: 6,
                canOutsource: true,
                description: 'Interactive web report, accessible PDF layout, and major-donor stewardship email roll-out.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'affiliate-social-toolkit',
                title: '50-State Affiliate Social & Local Press Partner Toolkit',
                division: 'Field & Affiliate Relations',
                tier: 'tier2',
                deadline: '4 Days',
                baseHours: 20,
                legalHours: 2,
                qaHours: 3,
                canOutsource: true,
                description: 'Customizable Canva graphics, local op-ed templates, and newsletter blurbs for regional chapters.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'evergreen-seo-refresh',
                title: 'Core Issue Pillar Pages SEO & AEO/GEO Restructuring',
                division: 'Digital Strategy & Web',
                tier: 'tier3',
                deadline: 'Next Sprint',
                baseHours: 20,
                legalHours: 0,
                qaHours: 4,
                canOutsource: true,
                description: 'Rewriting six evergreen policy explainer pages with Q&A headings and structured summaries for AI search.',
                defaultRoute: 'inhouse'
            }
        ]
    },

    enrollmentAuditSprint: {
        id: 'enrollmentAuditSprint',
        title: 'Multi-Site CMS Migration + Accessibility Deadline',
        context: 'Two weeks before a mandatory Section 508 / WCAG compliance milestone, three academic and administrative units request new campaign landing pages and video features.',
        defaultInternalHours: 100,
        defaultFreelanceHours: 30,
        requests: [
            {
                id: 'wcag-remediation-sprint',
                title: 'Critical WCAG 2.1 AA Audit Fixes Across Top 25 Flagship Pages',
                division: 'Web Governance & Compliance',
                tier: 'tier1',
                deadline: '72 Hours',
                baseHours: 26,
                legalHours: 4,
                qaHours: 6,
                canOutsource: false,
                description: 'Heading hierarchy, form labels, contrast fixes, and PDF remediation required before federal compliance review.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'summer-bridge-campaign',
                title: 'First-Gen Summer Bridge Program Recruitment Funnel',
                division: 'Student Success & Advising',
                tier: 'tier2',
                deadline: 'This Friday',
                baseHours: 24,
                legalHours: 2,
                qaHours: 4,
                canOutsource: true,
                description: 'Landing page, SMS/email drip sequence, and student testimonial social reels.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'alumni-weekend-hub',
                title: 'Homecoming & Alumni Weekend Registration Portal',
                division: 'Alumni Association',
                tier: 'tier2',
                deadline: 'Next Wednesday',
                baseHours: 22,
                legalHours: 1,
                qaHours: 4,
                canOutsource: true,
                description: 'Event schedule hub, sponsor recognition blocks, and reminder email workflows.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'podcast-video-series',
                title: 'Faculty Research Spotlight Short-Form Video Series (4 Clips)',
                division: 'Public Relations',
                tier: 'tier3',
                deadline: 'Flexible',
                baseHours: 24,
                legalHours: 0,
                qaHours: 3,
                canOutsource: true,
                description: 'Editing vertical social clips with burned-in captions and full web transcripts.',
                defaultRoute: 'inhouse'
            },
            {
                id: 'intranet-sop-wiki',
                title: 'Internal CMS Publishing Playbook & Intake Form Overhaul',
                division: 'Content Operations',
                tier: 'tier3',
                deadline: 'End of Month',
                baseHours: 16,
                legalHours: 0,
                qaHours: 2,
                canOutsource: false,
                description: 'Documenting repeatable editorial templates, naming conventions, and SLA turnaround rules.',
                defaultRoute: 'inhouse'
            }
        ]
    }
};