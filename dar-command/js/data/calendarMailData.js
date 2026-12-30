// Annual DAR Calendar (Proven by 2024–2026 Sitemaps & Confirmed 2027 Anchors), Lead Times (Q14), Seasonal Playbooks & Mailchimp Studio

export const LEAD_TIME_RULES = [
  { type: 'Major Annual Event Site (Charter Day / Homecoming / Reunions)', weeksBefore: 24, nudgeCadence: 'Weekly' },
  { type: 'Annual Stats & Impact Stories (Your Gift At Work / Giving Homepage)', weeksBefore: 24, nudgeCadence: 'Weekly' },
  { type: 'Homepage Hero / Promo / Featured Event Swap', weeksBefore: 10, nudgeCadence: 'Weekly' },
  { type: 'Monthly Newsletter & Web Archive (Beyond the Yard)', weeksBefore: 8, nudgeCadence: 'Weekly' },
  { type: 'Ad-Hoc Campaign / Scholarship Page', weeksBefore: 8, nudgeCadence: 'Weekly' },
  { type: 'Routine Staff Directory / HUAA Leadership Update', weeksBefore: 4, nudgeCadence: 'Weekly' }
];

export const ANNUAL_CALENDAR = [
  {
    id: 'cal-jan',
    month: 1,
    window: 'January',
    seasonType: 'Peak Prep',
    isDowntime: false,
    anchors: [
      { date: '2027-01-01', title: 'Charter Day Regular Ticket Flip ($550 → $750)', leadWeeks: 1, site: 'giving', ownerId: 'gk-maria' },
      { date: '2027-01-15', title: 'Planned Giving Survey Launch (/plannedgivingsurvey)', leadWeeks: 8, site: 'giving', ownerId: 'gk-shari' },
      { date: '2027-01-20', title: 'January Beyond the Yard Mailchimp + Web Archive', leadWeeks: 8, site: 'alum', ownerId: 'gk-kortnee' },
      { date: '2027-01-25', title: 'COAS Night of Honors & Dental/Hinman Receptions', leadWeeks: 8, site: 'giving', ownerId: 'gk-maria' }
    ],
    pagesImpacted: 'CharterDay, CharterDayDinner, PlannedGiving, Your Gift At Work, Beyond the Yard, ALUM Homepage',
    dailyFocus: 'Execute Jan 1 Charter Day price flip & double-block fix; kick off Your Gift At Work stats outreach to Crystal Page; launch first Mailchimp Beyond the Yard send under your ownership.'
  },
  {
    id: 'cal-feb',
    month: 2,
    window: 'February',
    seasonType: 'Campaign Surge',
    isDowntime: false,
    anchors: [
      { date: '2027-02-02', title: 'Annual Renewal Appeals (REN27 / RENF / RENH)', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' },
      { date: '2027-02-12', title: 'ASB Radiothon Campaign (/HUASB27Radiothon)', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' },
      { date: '2027-02-15', title: 'Charter Day 2027 Honoree & Speaker Bios Go Live', leadWeeks: 24, site: 'giving', ownerId: 'gk-bilal-timea' },
      { date: '2027-02-18', title: 'February Beyond the Yard + Charter Day Last Call', leadWeeks: 8, site: 'alum', ownerId: 'gk-kortnee' }
    ],
    pagesImpacted: 'CharterDayConvocation, Alumni Award, CharterDaySponsorship, Giving Homepage, REN27 pages',
    dailyFocus: 'Publish 160th Convocation keynote & 2027 Alumni Award honorees; add confirmed 103rd Charter Day sponsors with Maria; start 24-week outreach for October Homecoming.'
  },
  {
    id: 'cal-mar',
    month: 3,
    window: 'March',
    seasonType: 'Flagship Peak',
    isDowntime: false,
    anchors: [
      { date: '2027-03-05', title: '160th Charter Day Convocation (Confirmed)', leadWeeks: 24, site: 'giving', ownerId: 'gk-kortnee' },
      { date: '2027-03-06', title: '103rd Charter Day Dinner — Omni Shoreham (Confirmed)', leadWeeks: 24, site: 'giving', ownerId: 'gk-maria' },
      { date: '2027-03-18', title: 'Charter Day Recap Swap + March Beyond the Yard', leadWeeks: 8, site: 'alum', ownerId: 'gk-kortnee' },
      { date: '2027-03-29', title: 'Bison Strong Senior Balance-Clearing Launch', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' }
    ],
    pagesImpacted: 'All 5 Charter Day pages, ALUM Homepage, GIVING Homepage, Bison Strong, Reunions',
    dailyFocus: 'Pre-weekend QA on March 3–4; flip Charter Day pages from "Buy Tickets" to "Thank You + Recap + Still Give" on March 8; pivot homepage promos to Golden Reunion (Apr 9 hotel cutoff) & Bison Strong.'
  },
  {
    id: 'cal-apr',
    month: 4,
    window: 'April',
    seasonType: 'Reunion & Senior Push',
    isDowntime: false,
    anchors: [
      { date: '2027-04-09', title: 'Golden Reunion 2027 Hotel Discount Cutoff (Confirmed)', leadWeeks: 10, site: 'alum', ownerId: 'gk-bilal-timea' },
      { date: '2027-04-15', title: 'President’s Commencement Dinner & Milestone Class Campaigns', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' },
      { date: '2027-04-20', title: 'April Beyond the Yard (Commencement & Golden Reunion)', leadWeeks: 8, site: 'alum', ownerId: 'gk-kortnee' },
      { date: '2027-04-26', title: '24-Week First Outreach: Homecoming 2027', leadWeeks: 24, site: 'alum', ownerId: 'gk-bilal-timea' }
    ],
    pagesImpacted: 'Events/Reunions, Reunion & Class Giving, Bison Strong, ALUM Homepage',
    dailyFocus: 'Highlight Apr 9 hotel deadline, verify Class of 1977 & milestone class giving links with El Hadji, and send 24-week Homecoming kickoff brief to Alumni Relations.'
  },
  {
    id: 'cal-may',
    month: 5,
    window: 'May',
    seasonType: 'Flagship Peak',
    isDowntime: false,
    anchors: [
      { date: '2027-05-06', title: 'Golden Reunion Weekend 2027 — Class of 1977 (May 6–9 Confirmed)', leadWeeks: 24, site: 'alum', ownerId: 'gk-bilal-timea' },
      { date: '2027-05-08', title: 'Howard University Commencement + New Grad Welcome', leadWeeks: 10, site: 'alum', ownerId: 'gk-kortnee' },
      { date: '2027-05-14', title: 'President’s Spring Appeal Letter (/presidentletter27)', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' },
      { date: '2027-05-26', title: 'Bison at the Beach & May Beyond the Yard', leadWeeks: 8, site: 'giving', ownerId: 'gk-bilal-timea' }
    ],
    pagesImpacted: 'Reunions, Giving Homepage, President Appeal, New-Grad Email Series',
    dailyFocus: 'Swap Golden Reunion to recap after May 10; trigger New-Grad Welcome email pitch; prep Fiscal Year-End (June 30) countdown banners & GiveCampus links.'
  },
  {
    id: 'cal-jun',
    month: 6,
    window: 'June',
    seasonType: 'Fiscal Year-End Push',
    isDowntime: false,
    anchors: [
      { date: '2027-06-05', title: 'Bison Strong Final Graduate Impact Results', leadWeeks: 8, site: 'alum', ownerId: 'gk-dawn-lisa' },
      { date: '2027-06-15', title: 'Fiscal Year-End (FY27) Giving Countdown', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' },
      { date: '2027-06-30', title: 'Fiscal Year-End Close (June 30 Deadline)', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' }
    ],
    pagesImpacted: 'Giving Homepage, Impact Howard Funds, FYE27 Landing Page, Beyond the Yard',
    dailyFocus: 'Keep FY-End giving CTA above the fold on giving.howard.edu & dar.howard.edu; send 24-week Calendar Year-End & Charter Day 2028 early planning markers.'
  },
  {
    id: 'cal-jul',
    month: 7,
    window: 'July',
    seasonType: 'True Downtime / Optimization',
    isDowntime: true,
    anchors: [
      { date: '2027-07-10', title: 'Annual Sitemap Sunset & Solo UX/CRO Sprint', leadWeeks: 4, site: 'all', ownerId: 'gk-kortnee' },
      { date: '2027-07-15', title: 'Annual Meet the Team & Team-Embedded Page Audit', leadWeeks: 4, site: 'dar', ownerId: 'gk-jennifer-oboh' },
      { date: '2027-07-22', title: 'HUAA Club & Affinity Officer Roster Refresh', leadWeeks: 4, site: 'alum', ownerId: 'gk-kaleab-karen' }
    ],
    pagesImpacted: 'All 3 domains — technical cleanup, broken links, Meet the Team, HUAA directories',
    dailyFocus: 'Quietest month of the year: execute solo UX/CRO queue, batch-unpublish expired campaign URLs, refresh Your Gift At Work with FY27 close numbers, and publish a Mid-Year Digital Ops Impact Brief.'
  },
  {
    id: 'cal-aug',
    month: 8,
    window: 'August',
    seasonType: 'Back-to-School Pivot',
    isDowntime: false,
    anchors: [
      { date: '2027-08-19', title: 'Back-to-School Campaign Launch (/HUBacktoSchool27)', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' },
      { date: '2027-08-25', title: 'Homecoming 2027 Site Launch & Registration Live', leadWeeks: 24, site: 'alum', ownerId: 'gk-bilal-timea' },
      { date: '2027-08-28', title: 'Howard Connect & Fall Reunion Prep', leadWeeks: 8, site: 'giving', ownerId: 'gk-bilal-timea' }
    ],
    pagesImpacted: 'Homecoming, Back-to-School campaign, ALUM Homepage, Beyond the Yard',
    dailyFocus: 'Pivot out of summer cleanup into fall momentum: launch Back-to-School giving page & publish full Homecoming 2027 itinerary + Open House schedule.'
  },
  {
    id: 'cal-sep',
    month: 9,
    window: 'September',
    seasonType: 'Fall Ramp-Up',
    isDowntime: false,
    anchors: [
      { date: '2027-09-10', title: 'Fall Appeal & Back the Yard Campaign', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' },
      { date: '2027-09-18', title: '160th Opening Convocation Coverage', leadWeeks: 4, site: 'alum', ownerId: 'gk-kortnee' },
      { date: '2027-09-24', title: 'September Beyond the Yard (Homecoming Guide Edition)', leadWeeks: 8, site: 'alum', ownerId: 'gk-kortnee' }
    ],
    pagesImpacted: 'ALUM Homepage, Homecoming, Events, Beyond the Yard, Giving Homepage',
    dailyFocus: 'Drive Homecoming registration & School/College Open House pages; send 8-week Calendar Year-End & Giving Tuesday brief to Annual Giving; prep Oct Estate Planning Week with Shari Fleming.'
  },
  {
    id: 'cal-oct',
    month: 10,
    window: 'October',
    seasonType: 'Flagship Peak',
    isDowntime: false,
    anchors: [
      { date: '2027-10-15', title: 'Homecoming 2027 Weekend + Divine Nine Brunch + Open Houses', leadWeeks: 24, site: 'alum', ownerId: 'gk-bilal-timea' },
      { date: '2027-10-21', title: 'National Estate Planning Awareness Week (Oct 21–27)', leadWeeks: 8, site: 'giving', ownerId: 'gk-shari' },
      { date: '2027-10-28', title: 'AfroTech Partnership & Homecoming Recap', leadWeeks: 8, site: 'alum', ownerId: 'gk-kortnee' }
    ],
    pagesImpacted: 'Homecoming, PlannedGiving, ALUM Homepage, Beyond the Yard',
    dailyFocus: 'Live Homecoming event QA & quick-turn photo/recap swap; feature Estate Planning Checklist on Planned Giving + Mailchimp; lock November CYE & Class of 1978 Golden Reunion pages.'
  },
  {
    id: 'cal-nov',
    month: 11,
    window: 'November',
    seasonType: 'Year-End Giving Peak',
    isDowntime: false,
    anchors: [
      { date: '2027-11-05', title: 'Calendar Year-End Campaign Launch (/cye27)', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' },
      { date: '2027-11-18', title: 'Next Year’s Golden Reunion (Class of 1978) Campaign Launch', leadWeeks: 24, site: 'giving', ownerId: 'gk-elhadji' },
      { date: '2027-11-30', title: 'Giving Tuesday + Matching Gifts Push', leadWeeks: 8, site: 'giving', ownerId: 'gk-elhadji' }
    ],
    pagesImpacted: 'Giving Homepage, /cye27, /matchinggifts, Beyond the Yard',
    dailyFocus: 'Put Giving Tuesday & Matching Gifts front-and-center on Giving & ALUM; verify tax-deductible year-end giving copy; confirm Charter Day 2028 Early Bird dates with Maria.'
  },
  {
    id: 'cal-dec',
    month: 12,
    window: 'December',
    seasonType: 'Year-End Close + Late-Dec Downtime',
    isDowntime: true,
    anchors: [
      { date: '2027-12-04', title: 'Bison at Basel (Miami) HUAA Events Feature', leadWeeks: 8, site: 'alum', ownerId: 'gk-kaleab-karen' },
      { date: '2027-12-12', title: 'Annual DAR Holiday Card Email (DAR President Approval)', leadWeeks: 8, site: 'alum', ownerId: 'gk-kortnee' },
      { date: '2027-12-15', title: 'Charter Day 2028 Early Bird Ticket Launch', leadWeeks: 24, site: 'giving', ownerId: 'gk-maria' },
      { date: '2027-12-31', title: 'Calendar Year-End Gift Cutoff + Early Bird Expiration', leadWeeks: 4, site: 'giving', ownerId: 'gk-elhadji' }
    ],
    pagesImpacted: 'CharterDay, CharterDayDinner, Giving Homepage, Beyond the Yard, Holiday Card Mailchimp',
    dailyFocus: 'Ship Holiday Card + December Beyond the Yard early; pre-schedule Jan 1 price-flip edits before winter break; use Dec 22–30 quiet days for annual sitemap & link audit.'
  }
];

export const SEASONAL_PLAYBOOKS = [
  {
    id: 'pb-charter-day',
    title: 'Charter Day Weekend (Jan–Mar)',
    window: 'Jan 1 – Mar 15',
    heroSwap: 'Swap ALUM & GIVING top promo to 160th Convocation + 103rd Dinner scholarship impact; update ticket pricing Jan 1 ($550 → $750).',
    ctaChecklist: ['Verify GiveCampus registration link', 'Confirm Omni Shoreham hotel room block & 20008 zip', 'Publish 2027 keynote speaker & 4 Alumni Award honoree bios mid-Feb', 'Update 103rd Corporate Sponsors accordion with Maria Martineau'],
    postEventFlip: 'Monday after Dinner (Mar 8): swap "Buy Tickets" CTA to "Missed Charter Day? Support Student Scholarships + Watch Recap Video".'
  },
  {
    id: 'pb-reunion-commencement',
    title: 'Golden Reunion & Commencement (Apr–May)',
    window: 'Apr 1 – May 20',
    heroSwap: 'Feature Class of 1977 Golden Reunion (May 6–9) + Bison Strong senior balance-clearing push.',
    ctaChecklist: ['Highlight April 9 hotel cutoff countdown', 'Update Reunion & Class Giving page to current milestone classes', 'Replace 2026 Reunion YouTube title with 2027 welcome video', 'Coordinate May President’s Spring Appeal & New-Grad Welcome email'],
    postEventFlip: 'Mid-May: switch to Commencement photo gallery + "Welcome Class of 2027 Alumni — Update Your Contact Info".'
  },
  {
    id: 'pb-fye',
    title: 'Fiscal Year-End Push (June)',
    window: 'Jun 1 – Jun 30',
    heroSwap: 'Unify GIVING & DAR homepage CTAs around June 30 Fiscal Year-End student impact deadline.',
    ctaChecklist: ['Confirm FYE landing page slug & GiveCampus form with El Hadji', 'Highlight Impact Howard unrestricted funds + Matching Gifts', 'Archive expired spring campus events'],
    postEventFlip: 'July 1: remove June 30 urgency copy immediately; transition into Summer Optimization Window.'
  },
  {
    id: 'pb-quiet-weeks',
    title: 'Quiet Weeks / Summer & Winter Downtime (July & Late Dec)',
    window: 'July 1–31 & Dec 20–31',
    heroSwap: 'Evergreen "Your Gift At Work" student testimonial + Howard Magazine latest issue + Bison Business Directory spotlight.',
    ctaChecklist: ['Unpublish 15–20 expired sitemap URLs per week', 'Audit Meet the Team against HR roster (Profiles.Howard.edu)', 'Verify all 8 Giving Opportunities GiveCampus buttons', 'Compile Half-Year / Year-End 1-Page Impact Brief for leadership'],
    postEventFlip: 'August 15: pivot to Back-to-School & Homecoming launch.'
  },
  {
    id: 'pb-homecoming',
    title: 'Back to the Yard & Homecoming (Aug–Oct)',
    window: 'Aug 18 – Oct 25',
    heroSwap: 'Launch Homecoming theme banner, School/College Open House directory, and Divine Nine Brunch fundraising card.',
    ctaChecklist: ['Verify all ticketed alumni event links (YardFest Alumni Tent, VIP Day Party, Young Alumni Brunch)', 'Pair September Beyond the Yard as the official Homecoming Digital Guide', 'Promote Oct 21–27 National Estate Planning Awareness Week on Planned Giving'],
    postEventFlip: 'Day after Homecoming: flip to "Thank You / Best Sights Recap + Divine Nine & Homecoming Impact Totals".'
  },
  {
    id: 'pb-cye',
    title: 'Giving Tuesday & Calendar Year-End (Nov–Dec)',
    window: 'Nov 1 – Dec 31',
    heroSwap: 'Lead with tax-deductible Year-End Scholarship Impact + Giving Tuesday Matching Gifts.',
    ctaChecklist: ['Launch /cye27 and next year’s Golden Reunion class page', 'QA Annual DAR Holiday Card in Mailchimp (DAR President approval)', 'Launch Charter Day Early Bird mid-Dec with explicit Dec 31 expiration reminder'],
    postEventFlip: 'Jan 1: flip Early Bird to regular rate & archive CYE tax-deadline banners.'
  }
];

export const MAILCHIMP_DATA = {
  currentTags: [
    { tag: 'Contact Import December 13 2025 10:25 am', status: 'Messy Import Tag', fix: 'Merge into clean Audience Source field + archive raw timestamp tag.' },
    { tag: '3.18.2025 Alumni Email Load', status: 'Messy Import Tag', fix: 'Verify with Crystal Page whether newer 2026–2027 alumni grads have been imported.' },
    { tag: 'February 2024 Newsletter', status: 'Stale One-Off Tag', fix: 'Retire old single-issue tags; track sends via Campaign reports instead.' },
    { tag: '2024', status: 'Ambiguous Year Tag', fix: 'Replace with structured fields (Grad Year, Last Gift FY, Region).' },
    { tag: 'Alumni', status: 'Keep (Core Segment)', fix: 'Convert into live Segment: Alumni — Engaged (Opened/Clicked last 180d).' },
    { tag: 'Friends', status: 'Keep (Core Segment)', fix: 'Separate Non-Alumni Donors & Friends for tailored Giving/Event invites.' },
    { tag: 'Staff', status: 'Keep (Internal QA)', fix: 'Use Staff tag as mandatory Test-Send & Proofing segment before every live blast.' }
  ],
  recommendedSegments: [
    'All Active Alumni (Non-Bounced)',
    'Recent Grads / Young Alumni (Last 10 Years)',
    'Milestone Reunion Classes (e.g., Class of 1977 & ’82/’87/’92/’97/’02/’07)',
    'Engaged Readers (Opened or Clicked in Last 6 Months)',
    'DMV Local Alumni (DC / MD / VA — for Campus & Charter Day Events)',
    'Internal Proofing & Leadership Approval List (Comms + DAR President)'
  ],
  existingEmails: [
    {
      id: 'em-bty',
      name: 'Beyond the Yard Monthly Newsletter',
      status: 'Active — Handing Off to You Jan 2027',
      audience: 'Alumni & Friends',
      frequency: 'Monthly (3rd Wed/Thu)',
      writers: 'Kelvin Childs, Senior Writer, Alumni Relations',
      approvers: 'Comms Team + DAR President (Princess Gamble)',
      webPair: 'Update alum.howard.edu/stay-connected/beyond-yard-alumni-and-donor-newsletter + ALUM Homepage Alumni Spotlight cards.',
      action: 'Own end-to-end starting Jan 2027; add UTM tags + monthly Open/CTR tracking (never tracked before!).'
    },
    {
      id: 'em-holiday',
      name: 'Annual DAR Holiday Card',
      status: 'Active (Annual)',
      audience: 'Alumni & Donors',
      frequency: 'Annual (Mid-December)',
      writers: 'Comms Team + Graphic Designer',
      approvers: 'DAR President (Princess Gamble)',
      webPair: 'Optional homepage holiday hero card on dar.howard.edu & alum.howard.edu.',
      action: 'Keep; build reusable accessible HTML template + start approval 8 weeks out.'
    },
    {
      id: 'em-cd-agp',
      name: 'Charter Day Ticket Emails (Sent by Contractor AGP)',
      status: 'External Contractor Gap',
      audience: 'Alumni / Prospects (Unsure of exact list)',
      frequency: 'Seasonal (Dec–Mar)',
      writers: 'AGP Contractor',
      approvers: 'Leadership / Corporate Giving',
      webPair: 'Must stay synced with CharterDay & CharterDayDinner ticket prices ($550 → $750 Jan 1) & hotel links.',
      action: 'Request send calendar from Kortnee/Maria so web pages and newsletter never contradict AGP’s ticket emails.'
    }
  ],
  missingEmailsPitch: [
    {
      id: 'mp-1',
      name: '1. Monthly Performance Scorecard (Zero Extra Sends — Instant Win)',
      why: 'Comms currently never checks Mailchimp performance. Reporting Open Rate, CTR, Top Clicked Story, and Web Traffic lift after your very first January send immediately proves strategic value.',
      effort: '15 min/month',
      priority: 'Pitch First (Jan)'
    },
    {
      id: 'mp-2',
      name: '2. New-Grad Welcome Automation (3-Email Drip)',
      why: 'Captures Class of 2027 in May/June while Howard pride is highest: Email 1 Welcome + Update Contact Info → Email 2 Alumni Career/Directory Benefits → Email 3 Find Your Local HUAA Club.',
      effort: 'Build once, runs automatically',
      priority: 'High ROI (Spring Pitch)'
    },
    {
      id: 'mp-3',
      name: '3. Non-Ask Donor Impact & "Your Gift At Work" Dispatch (2x/Year)',
      why: 'Balances fundraising asks with pure gratitude & proof (student scholarship stories + annual metrics). Boosts retention and directly feeds the Your Gift At Work page.',
      effort: 'Low (reuses web stories)',
      priority: 'High ROI (Q1/Q3)'
    },
    {
      id: 'mp-4',
      name: '4. Quarterly Regional & Campus Event Digest (DMV + Top Metro Hubs)',
      why: 'Gives alumni non-sports events worth attending and drives submissions to /submit-huaa-event, solving the empty Alumni Events calendar problem.',
      effort: 'Low (pulls from biweekly async kit)',
      priority: 'Medium (Q2 Pitch)'
    },
    {
      id: 'mp-5',
      name: '5. Post-Event Recap & "Still Give" Bridge (Charter Day, Golden Reunion, Homecoming)',
      why: 'High open-rate storytelling email 5–7 days after flagship weekends with recap video, photos, and a soft scholarship link for alumni who couldn’t attend.',
      effort: 'Low (reuses web recap)',
      priority: 'High ROI (March Pilot)'
    }
  ],
  preflightChecklist: [
    { id: 'qa-1', label: 'Audience & Segment verified (not accidentally blasting a stale 2024 import tag or unsubscribed list)' },
    { id: 'qa-2', label: 'CRM / CSV list freshness confirmed with Crystal Page (Advancement Services)' },
    { id: 'qa-3', label: 'Every link clicked & verified (zero broken slugs, zero expired Early Bird prices)' },
    { id: 'qa-4', label: 'UTM parameters appended (?utm_source=mailchimp&utm_medium=email&utm_campaign=bty_2027_01)' },
    { id: 'qa-5', label: 'All images have descriptive Alt Text (WCAG accessibility) and crisp mobile/dark-mode contrast' },
    { id: 'qa-6', label: 'Subject line (<55 chars) + Preview/Preheader text filled in (no "View this email in your browser" preview leak)' },
    { id: 'qa-7', label: 'Test send reviewed by Comms team + final approval logged from DAR President (Princess Gamble)' },
    { id: 'qa-8', label: 'Paired Web Update Triggered: Beyond the Yard web archive + Homepage promo card updated same day' }
  ]
};
