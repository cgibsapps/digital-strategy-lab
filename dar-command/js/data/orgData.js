// DAR Org Map, Staff Directory, Gatekeepers, Meeting Cadence & Interview Mode Scrubbing Dictionary

export const DAR_TEAMS = [
  {
    id: 'leadership',
    name: 'Leadership & Operations',
    leads: ['Princess Gamble (VP & Interim CDO)', 'Terri L. Burton (AVP, Dev Strategy & Ops)', 'Jennifer Blake (Dir. of Administration)'],
    keyStaff: [
      { name: 'Princess Gamble', title: 'VP & Interim Chief Development Officer', email: 'princess.gamble@howard.edu', listedOnSite: true, notes: 'Final approval on Beyond the Yard newsletter & annual Holiday Card.' },
      { name: 'Terri L. Burton', title: 'AVP, Development Strategy & Operations', email: 'terri.burton@howard.edu', listedOnSite: true, notes: 'Division strategy and operations oversight.' },
      { name: 'Jennifer Blake', title: 'Director of Administration', email: 'jennifer.blake@howard.edu', listedOnSite: true, notes: 'Administrative coordination.' },
      { name: 'Jeremy Randall', title: 'Executive Director, Dev Ops & Annual Giving', email: 'jeremy.randall@howard.edu', listedOnSite: true, notes: 'Controls GiveCampus platform access.' },
      { name: 'Crystal Page', title: 'Director of Advancement Services', email: 'crystal.page@howard.edu', listedOnSite: true, notes: 'Holds CRM/donor lists for Mailchimp and annual giving metrics.' },
      { name: 'Yvette Hall', title: 'Gift Processor', email: 'yvette.hall@howard.edu', listedOnSite: true, notes: 'Gift processing.' },
      { name: 'Jennifer Oboh', title: 'HR Manager', email: 'jennifer.oboh@howard.edu', listedOnSite: false, notes: 'Key partner to bake Profiles.Howard.edu into new-hire onboarding.' }
    ],
    owns: 'Division strategy, operations, CRM/data hygiene, gift processing, HR onboarding',
    publicPages: ['dar.howard.edu/', 'dar.howard.edu/our-mission', 'dar.howard.edu/meet-team']
  },
  {
    id: 'comms',
    name: 'Advancement Communications',
    leads: ['Kortnee Anderson (Interim Comms Director / Creative & Digital Comms Mgr)'],
    keyStaff: [
      { name: 'Kortnee Anderson', title: 'Interim Communications Director', email: 'kortnee.anderson@howard.edu', listedOnSite: true, notes: 'Direct manager. Handing off Beyond the Yard Mailchimp sends in Jan 2027.' },
      { name: 'Christian Gibson', title: 'Web Developer', email: 'christian.gibson@howard.edu', listedOnSite: true, notes: 'ALL-CAPS name formatting bug on live Meet the Team page.' },
      { name: 'Lauren Ivey', title: 'Communications Coordinator', email: 'lauren.ivey@howard.edu', listedOnSite: true, notes: 'Manages Wrike intake routing & email send dates; ALL-CAPS bug on Meet the Team.' },
      { name: 'Kelvin Childs', title: 'Development Writer', email: 'kelvin.childs@howard.edu', listedOnSite: true, notes: 'Newsletter articles & donor stories.' },
      { name: 'Keila Lau-Lopez', title: 'Graphic Designer', email: 'keila.lau-lopez@howard.edu', listedOnSite: true, notes: 'Handles web graphics & campaign collateral.' },
      { name: 'Senior Writer (Unlisted)', title: 'Senior Writer', email: '', listedOnSite: false, notes: 'Missing from Meet the Team — needs Profiles.Howard.edu submission.' },
      { name: 'Social Media Coordinator (Unlisted)', title: 'Social Media Coordinator', email: '', listedOnSite: false, notes: 'Missing from Meet the Team; owns Follow Us on Social Media page.' }
    ],
    owns: 'DAR websites (alum, giving, dar), writing, graphics, social media, Wrike intake, Beyond the Yard newsletter',
    publicPages: ['dar.howard.edu/Advancement-Communications-Project-Request', 'alum.howard.edu/stay-connected/beyond-yard-alumni-and-donor-newsletter', 'alum.howard.edu/stay-connected/follow-us-social-media']
  },
  {
    id: 'alumni',
    name: 'Alumni Relations & HUAA Liaison',
    leads: ['Bilal Badruddin, Ph.D. (Dir. Alumni Relations / HUAA Exec. Secretary)'],
    keyStaff: [
      { name: 'Bilal Badruddin, Ph.D.', title: 'Director of Alumni Relations', email: 'bilal.badruddin@howard.edu', listedOnSite: true, notes: 'Owns Homecoming, Reunions, HUAA liaison & alumni event calendar.' },
      { name: 'Timea M. Webster', title: 'Associate Director of Alumni Engagement', email: 'timea.webster@howard.edu', listedOnSite: true, notes: 'Alumni engagement programs & regional events.' },
      { name: 'Kaleab Debebe, MBA', title: 'Assistant Director, Alumni Relations', email: 'kaleab.debebe@howard.edu', listedOnSite: true, notes: 'Sole liaison to HUAA President Karen E. Shropshire.' },
      { name: 'Karen E. Shropshire', title: 'HUAA President (External Volunteer Board)', email: 'president@thehuaa.org', listedOnSite: true, notes: 'Never contacted directly — all outreach routed through Kaleab Debebe.' }
    ],
    owns: 'Alumni events, Homecoming, Golden Reunion, HUAA board/clubs/affinity groups, Bison Business Directory',
    publicPages: ['alum.howard.edu/', 'alum.howard.edu/events', 'alum.howard.edu/huaa-1', 'alum.howard.edu/stay-connected', 'alum.howard.edu/alumni-resources/bison-business-directory']
  },
  {
    id: 'annual',
    name: 'Annual Giving',
    leads: ['Felicia Johnson (Dir. Annual Giving — Unlisted on Meet the Team)'],
    keyStaff: [
      { name: 'Felicia Johnson', title: 'Director of Annual Giving', email: 'felicia.johnson@howard.edu', listedOnSite: false, notes: 'Listed on Ways to Give > Annual Giving, but missing from Meet the Team.' },
      { name: 'El Hadji Diagne', title: 'Associate Director, Reunion & Constituent Groups', email: 'ed.diagne@howard.edu', listedOnSite: false, notes: 'Listed on Annual Giving subpage, missing from Meet the Team.' },
      { name: 'DiAnté McGriff', title: 'Annual Giving Coordinator', email: 'diante.mcgriff@howard.edu', listedOnSite: true, notes: 'Annual giving coordination & campaigns.' }
    ],
    owns: 'Impact Howard Funds, Reunion & Class Giving, Annual Renewal Appeals (REN), Bison Strong, BisonFunder, Phone-A-Thon',
    publicPages: ['giving.howard.edu/ways-give/annual-giving', 'giving.howard.edu/areas-support/impact-howard-funds', 'giving.howard.edu/areas-support/reunion-and-class-giving']
  },
  {
    id: 'corporate',
    name: 'Corporate, Foundation & Institutional Giving',
    leads: ['Maria Martineau (Dir., Corporate Sponsorships)', 'Jose Cadiz-Carrasquillo (Dir., Institutional Giving)'],
    keyStaff: [
      { name: 'Maria Martineau', title: 'Director of Development, Corporate Sponsorships', email: 'maria.martineau@howard.edu', listedOnSite: true, notes: 'Fast responder. Owns Charter Day sponsorships, sponsor logos & tier guide.' },
      { name: 'Jose Cadiz-Carrasquillo', title: 'Director of Development, Institutional Giving', email: 'jose.cadiz@howard.edu', listedOnSite: true, notes: 'Note: email typo on live site (jose.cadia@howard.edu) — verify & fix.' },
      { name: 'Jenelle Howard', title: 'Director of Development, Business & Law', email: 'jenelle.howard@howard.edu', listedOnSite: true, notes: 'School-specific institutional fundraising.' },
      { name: 'Joshlyn Thomas, Ph.D.', title: 'Director of Development, Divinity, Ed & Social Work', email: 'joshlyn.thomas@howard.edu', listedOnSite: true, notes: 'School-specific institutional fundraising.' },
      { name: 'Shayla Thomas-Pollard', title: 'Institutional Giving Coordinator', email: 'shayla.thomas-pollard@howard.edu', listedOnSite: true, notes: 'Coordinates institutional giving requests.' }
    ],
    owns: 'Charter Day corporate sponsorships, foundation partnerships, school/college giving pages',
    publicPages: ['giving.howard.edu/CharterDaySponsorship', 'giving.howard.edu/ways-give/corporate-foundation-giving', 'alum.howard.edu/alumni-resources/bison-business-directory']
  },
  {
    id: 'major',
    name: 'Major, Individual & Planned Giving',
    leads: ['Nordene Bartley (Dir. of Development)', 'Shari Fleming (Dir. Planned Giving & Estate Admin)'],
    keyStaff: [
      { name: 'Nordene Bartley', title: 'Director of Development', email: 'nordene.bartley@howard.edu', listedOnSite: true, notes: 'Individual & major gift development.' },
      { name: 'Mike L. Desir', title: 'Major Gifts Officer', email: 'mike.desir@howard.edu', listedOnSite: true, notes: 'Major individual donor portfolio.' },
      { name: 'Shari Fleming', title: 'Director of Planned Giving & Estate Administration', email: 'shari.fleming@howard.edu', listedOnSite: false, notes: 'Missing from Meet the Team. Owns Planned Giving page, Legacy Society & Planned Giving newsletters.' },
      { name: 'Antinique M. Rawlings', title: 'Development Officer (Confirm Exact Title)', email: '', listedOnSite: false, notes: 'Missing from Meet the Team — confirm role & Profiles.Howard.edu.' }
    ],
    owns: 'Individual major gifts, Planned Giving, Legacy Society, Planned Giving Survey & Estate Planning Week',
    publicPages: ['giving.howard.edu/ways-give/individual-giving', 'giving.howard.edu/PlannedGiving']
  },
  {
    id: 'stewardship',
    name: 'Institutional Stewardship & Donor Relations',
    leads: ['Dawn Goodman, DMin (ED, Institutional Stewardship)'],
    keyStaff: [
      { name: 'Dawn Goodman, DMin', title: 'Executive Director, Institutional Stewardship', email: 'dawn.goodman@howard.edu', listedOnSite: true, notes: 'Fast responder. Her Institutional Stewardship page is the gold-standard blueprint for team-embedded web pages.' },
      { name: 'Lisa Hardin Knight', title: 'Associate Director, Donor Relations', email: 'lisa.knight@howard.edu', listedOnSite: true, notes: 'Donor recognition, impact stories & student/donor quotes.' },
      { name: 'Ashanti White, MSW', title: 'Grant Writer', email: 'ashanti.white@howard.edu', listedOnSite: true, notes: 'Grant proposals & compliance.' },
      { name: 'Akilah Hewitt', title: 'Grant Writer', email: 'akilah.hewitt@howard.edu', listedOnSite: false, notes: 'Featured on Institutional Stewardship page, missing from main Meet the Team.' }
    ],
    owns: 'Donor stewardship, impact reporting, Stories of Support, grant writing resources, Your Gift At Work stories',
    publicPages: ['giving.howard.edu/your-gift-work/institutional-stewardship', 'giving.howard.edu/your-gift-work/stories-support', 'giving.howard.edu/your-gift-at-work']
  }
];

export const GATEKEEPERS = [
  {
    id: 'gk-kortnee',
    name: 'Kortnee Anderson',
    role: 'Interim Communications Director',
    teamId: 'comms',
    email: 'kortnee.anderson@howard.edu',
    holds: 'Weekly priorities, Mailchimp handoff & calendar approval, site sign-offs',
    responsiveness: 'Nudges',
    bestChannel: 'In-Person (Goal: shift to async Monday Brief + Tue 1:1)',
    privateNote: 'Overloaded as interim director; pitching structured self-running Mailchimp + Monthly Impact Brief directly relieves her plate.'
  },
  {
    id: 'gk-lauren',
    name: 'Lauren Ivey',
    role: 'Communications Coordinator',
    teamId: 'comms',
    email: 'lauren.ivey@howard.edu',
    holds: 'Wrike intake routing, email send dates, supporting copy/assets',
    responsiveness: 'Nudges',
    bestChannel: 'Teams / In-Person',
    privateNote: 'Live Wrike form tells staff to email her for send dates; coordinate clean Wrike auto-tagging for Mailchimp sends.'
  },
  {
    id: 'gk-bilal-timea',
    name: 'Bilal Badruddin & Timea Webster',
    role: 'Director & Assoc. Director, Alumni Relations',
    teamId: 'alumni',
    email: 'bilal.badruddin@howard.edu; timea.webster@howard.edu',
    holds: 'Non-sports alumni events calendar, Homecoming, Golden Reunion, HUAA updates',
    responsiveness: 'Slow',
    bestChannel: 'In-Person + Written Follow-Up (Shift to Biweekly 2-Min Async Kit)',
    privateNote: 'Historically required repeated in-person chasing; Assoc. Director recently built an external Claude tool outside Drupal. Win trust back with fast turnaround + structured async intake.'
  },
  {
    id: 'gk-kaleab-karen',
    name: 'Kaleab Debebe (Liaison for Karen E. Shropshire)',
    role: 'Asst. Dir. Alumni Relations / HUAA Liaison',
    teamId: 'alumni',
    email: 'kaleab.debebe@howard.edu',
    holds: 'HUAA President welcome letter, regional club events, HUAA officers/chairs updates',
    responsiveness: 'Nudges',
    bestChannel: 'Email / Teams',
    privateNote: 'Never email HUAA President Karen Shropshire directly — always route through Kaleab.'
  },
  {
    id: 'gk-maria',
    name: 'Maria Martineau',
    role: 'Director, Corporate Sponsorships',
    teamId: 'corporate',
    email: 'maria.martineau@howard.edu',
    holds: 'Charter Day 103rd sponsor tiers, sponsor logos, Issuu guide updates',
    responsiveness: 'Fast',
    bestChannel: 'Email / Teams',
    privateNote: 'Reliable async partner — ideal pilot team for the biweekly async content check-in.'
  },
  {
    id: 'gk-elhadji',
    name: 'El Hadji Diagne',
    role: 'Assoc. Director, Annual Giving (Reunion & Constituent)',
    teamId: 'annual',
    email: 'ed.diagne@howard.edu',
    holds: 'Impact Howard Funds, Class of 1977 Golden Reunion & milestone class campaigns, REN/FYE appeals',
    responsiveness: 'Nudges',
    bestChannel: 'In-Person (Shift to Async Brief)',
    privateNote: 'Key owner for fixing Reunion & Class Giving page (still lists Back Together Again 2023).'
  },
  {
    id: 'gk-shari',
    name: 'Shari Fleming',
    role: 'Director, Planned Giving & Estate Administration',
    teamId: 'major',
    email: 'shari.fleming@howard.edu',
    holds: 'Planned Giving page updates, 2026–2027 Planned Giving newsletters, Jan survey & Oct Estate Planning Week',
    responsiveness: 'Nudges',
    bestChannel: 'Email / Teams',
    privateNote: 'Planned Giving past newsletters are stuck on Summer/Fall 2025.'
  },
  {
    id: 'gk-dawn-lisa',
    name: 'Dawn Goodman & Lisa Hardin Knight',
    role: 'Institutional Stewardship & Donor Relations',
    teamId: 'stewardship',
    email: 'dawn.goodman@howard.edu; lisa.knight@howard.edu',
    holds: 'Donor impact stories, Stories of Support, student/faculty quotes for Your Gift At Work',
    responsiveness: 'Fast',
    bestChannel: 'Email',
    privateNote: 'Fastest and cleanest async collaborators in DAR; already modeled the ideal team-embedded page.'
  },
  {
    id: 'gk-crystal',
    name: 'Crystal Page',
    role: 'Director of Advancement Services',
    teamId: 'leadership',
    email: 'crystal.page@howard.edu',
    holds: 'Fresh alumni/donor CSV lists or CRM sync confirmation for Mailchimp; annual giving & endowment stats for Your Gift At Work',
    responsiveness: 'Nudges',
    bestChannel: 'Email',
    privateNote: 'Essential January contact to verify whether Mailchimp syncs with CRM or needs scheduled monthly CSV refreshes.'
  },
  {
    id: 'gk-jennifer-oboh',
    name: 'Jennifer Oboh',
    role: 'HR Manager, DAR',
    teamId: 'leadership',
    email: 'jennifer.oboh@howard.edu',
    holds: 'New-hire onboarding checklist & staff departure list for Profiles.Howard.edu / Meet the Team',
    responsiveness: 'Nudges',
    bestChannel: 'Email',
    privateNote: 'Adding one line to HR onboarding ("Complete Profiles.Howard.edu") permanently solves the missing-staff problem.'
  }
];

export const MEETING_CADENCE = [
  { id: 'mt-1', team: 'Kortnee Anderson (1:1)', status: 'Current', cadence: 'Weekly (Tuesday)', mode: 'Live / Remote-Ready', asyncAlternative: 'Send Monday 4 PM "3-Bullet Status + Decisions Needed" brief so 1:1 takes 10 min on Teams (zero in-person required).', pulls: 'Weekly priorities, Mailchimp sign-off, blocker escalations, Monthly Impact Brief review.' },
  { id: 'mt-2', team: 'Advancement Comms Team Huddle', status: 'Current', cadence: 'Weekly (Tuesday)', mode: 'Live / Teams', asyncAlternative: 'Post 60-second web/email queue snapshot in Teams before huddle.', pulls: 'New articles from Kelvin/Senior Writer, graphics from Keila, social promos, Wrike tasks from Lauren.' },
  { id: 'mt-3', team: 'Alumni Relations Team', status: 'Proposed', cadence: 'Biweekly', mode: 'Async Form First (15-min Teams optional)', pulls: 'Non-sports alumni events (next 60 days), HUAA club events, Homecoming/Golden Reunion milestones, spotlight nominations.' },
  { id: 'mt-4', team: 'Annual Giving Team', status: 'Proposed', cadence: 'Biweekly', mode: 'Async Form First', pulls: 'Upcoming appeals (REN, Bison Strong, FYE, CYE), class giving pages, GiveCampus links & goals.' },
  { id: 'mt-5', team: 'Corporate & Institutional Giving', status: 'Proposed', cadence: 'Biweekly', mode: 'Async Email Check-In', pulls: 'Charter Day sponsor tiers/logos, corporate gift announcements, school/college priority updates.' },
  { id: 'mt-6', team: 'Major & Individual Giving', status: 'Proposed', cadence: 'Biweekly', mode: 'Async Email Check-In', pulls: 'Major gift stories, donor quotes, new endowed scholarship/fund pages.' },
  { id: 'mt-7', team: 'Planned Giving Team', status: 'Proposed', cadence: 'Biweekly / Monthly', mode: 'Async Email Check-In', pulls: 'Quarterly Planned Giving newsletters, Jan survey, Oct Estate Planning Awareness Week content.' },
  { id: 'mt-8', team: 'Leadership & Advancement Services', status: 'Proposed', cadence: 'Biweekly / Monthly', mode: 'Async Brief + Quarterly Review', pulls: 'Annual endowment/giving stats (Your Gift At Work), fresh Mailchimp audience exports, strategic priorities.' },
  { id: 'mt-9', team: 'DAR HR Team (Jennifer Oboh)', status: 'Proposed', cadence: 'Monthly (1st Monday)', mode: '1-Line Async Roster Check', pulls: 'New hires needing Profiles.Howard.edu links + departing staff to remove from Meet the Team & team-embedded pages.' }
];

// Interview Mode Anonymization Map
// Level 1 (Default ON per Q25): Scrubs Staff/Leadership Names, Emails, Specific Donors/Gift Figures
// Level 2 (Optional White-Label toggle): Also scrubs Howard University / DAR / domains / candid notes
export const SCRUB_MAP_STAFF_AND_SENSITIVE = [
  ['Princess Gamble', 'VP of Advancement (Demo)'],
  ['Terri L. Burton', 'AVP, Strategy & Operations'],
  ['Jennifer Blake', 'Director of Administration'],
  ['Jeremy Randall', 'Exec. Director, Dev Ops'],
  ['Crystal Page', 'Director, Advancement Services'],
  ['Yvette Hall', 'Gift Processing Lead'],
  ['Jennifer Oboh', 'Division HR Manager'],
  ['Kortnee Anderson', 'Jordan Ellis (Interim Comms Director)'],
  ['Kortnee', 'Jordan (Manager)'],
  ['Christian Gibson', 'Alex Rivera (Web Developer)'],
  ['CHRISTIAN GIBSON', 'Alex Rivera'],
  ['Kelvin Childs', 'Morgan Shaw (Development Writer)'],
  ['Keila Lau-Lopez', 'Samira Patel (Graphic Designer)'],
  ['Lauren Ivey', 'Taylor Brooks (Comms Coordinator)'],
  ['LAUREN IVEY', 'Taylor Brooks'],
  ['Lauren', 'Taylor (Coordinator)'],
  ['Bilal Badruddin, Ph.D.', 'Dr. Marcus Cole (Dir. Alumni Relations)'],
  ['Bilal Badruddin', 'Dr. Marcus Cole'],
  ['Bilal', 'Marcus'],
  ['Timea M. Webster', 'Camille Brooks (Assoc. Dir. Alumni Engagement)'],
  ['Timea Webster', 'Camille Brooks'],
  ['Kaleab Debebe, MBA', 'Devon Grant (Asst. Dir. Alumni Relations)'],
  ['Kaleab Debebe', 'Devon Grant'],
  ['Kaleab D.', 'Devon G.'],
  ['Kaleab', 'Devon'],
  ['Karen E. Shropshire', 'Alumni Board President'],
  ['Karen Shropshire', 'Alumni Board President'],
  ['Karen', 'Board President'],
  ['Felicia Johnson', 'Nadia Sterling (Dir. Annual Giving)'],
  ['El Hadji Diagne', 'Andre Baptiste (Assoc. Dir. Annual Giving)'],
  ['DiAnté McGriff', 'Chris Lawson (Annual Giving Coord.)'],
  ['Maria Martineau', 'Elena Vance (Dir. Corporate Sponsorships)'],
  ['Jose Cadiz-Carrasquillo', 'Carlos Mendez (Dir. Institutional Giving)'],
  ['Jenelle Howard', 'Simone Hayes (Dir. Dev, Business & Law)'],
  ['Joshlyn Thomas, Ph.D.', 'Dr. Priya Nair (Dir. Dev, Graduate Schools)'],
  ['Shayla Thomas-Pollard', 'Maya Lin (Institutional Giving Coord.)'],
  ['Nordene Bartley', 'Rachel Bennett (Dir. of Development)'],
  ['Mike L. Desir', 'Daniel Mercer (Major Gifts Officer)'],
  ['Shari Fleming', 'Claire Dawson (Dir. Planned Giving)'],
  ['Antinique M. Rawlings', 'Jordan Reed (Development Officer)'],
  ['Dawn Goodman, DMin', 'Dr. Denise Carter (ED, Institutional Stewardship)'],
  ['Dawn Goodman', 'Dr. Denise Carter'],
  ['Lisa Hardin Knight', 'Hannah Morales (Assoc. Dir. Donor Relations)'],
  ['Ashanti White, MSW', 'Brianna Foster (Grant Writer)'],
  ['Ashanti White', 'Brianna Foster'],
  ['Akilah Hewitt', 'Tessa Howard (Grant Writer)'],
  ['President Vinson', 'Former University President'],
  ['Vinson', 'Former Leadership'],
  ['Wayne A. I. Frederick, M.D., MBA', 'Interim University President'],
  ['Don Christian', 'Prior-Year Keynote Speaker'],
  ['Donald B. Christian', 'Prior-Year Keynote Speaker'],
  ['Dr. Jelani Cobb', 'Honoree A (Journalism)'],
  ['Herbert B. Dixon, Jr.', 'Honoree B (Law)'],
  ['Kamilah Forbes', 'Honoree C (Fine Arts)'],
  ['Dr. James K. Fortson', 'Honoree D (Medicine)'],
  ['Brooklyn King', 'Scholarship Recipient A'],
  ['Mariah Cooley', 'Scholarship Recipient B'],
  ['Eddie C. Brown and C. Sylvia Brown', 'Lead Alumni Donors'],
  ['Eddie C. Brown', 'Lead Alumni Donor'],
  ['James E. Newby', 'Endowment Donor A'],
  ['Patricia E. Newby', 'Endowment Donor B'],
  ['$809M', '$XXXM (Demo Metric)'],
  ['$60.4M', '$XX.XM (Demo Metric)'],
  ['$550', '$[Early Tier]'],
  ['$750', '$[Standard Tier]'],
  ['$250,000', '$[Tier 1]'],
  ['$100,000', '$[Tier 2]'],
  ['$29,283', '$XX,XXX'],
  ['$5M', '$XM'],
  ['@howard.edu', '@university-demo.edu'],
  ['@thehuaa.org', '@alumni-board-demo.org'],
  ['AGP', 'External Event Contractor']
];

export const SCRUB_MAP_FULL_WHITELABEL = [
  ['Howard University', 'Meridian University'],
  ['alum.howard.edu', 'alumni.meridian.edu'],
  ['giving.howard.edu', 'giving.meridian.edu'],
  ['dar.howard.edu', 'advancement.meridian.edu'],
  ['Profiles.Howard.edu', 'Profiles.Meridian.edu'],
  ['Howard', 'Meridian'],
  ['HUAA', 'MAA (Alumni Assoc.)'],
  ['Bison', 'Meridian'],
  ['Beyond the Yard', 'Monthly Alumni Digest'],
  ['Charter Day', 'Founders Gala'],
  ['Omni Shoreham Hotel Washington D.C.', 'Grand Civic Hotel'],
  ['Omni Shoreham Hotel', 'Grand Civic Hotel'],
  ['OUC', 'Central Web/IT'],
  ['DAR', 'Advancement'],
  ['Wrike', 'Intake Queue']
];

export const FRICTION_POLISH_MAP = [
  ['Overloaded as interim director; pitching structured self-running Mailchimp + Monthly Impact Brief directly relieves her plate.', 'Executive sponsor transitioning newsletter workflow to dedicated digital ops cadence.'],
  ['Historically required repeated in-person chasing; Assoc. Director recently built an external Claude tool outside Drupal. Win trust back with fast turnaround + structured async intake.', 'High-volume event stakeholder; moving to standardized biweekly async content intake to accelerate publishing.'],
  ['Never email HUAA President Karen Shropshire directly — always route through Kaleab.', 'Board communications routed through designated Alumni Relations liaison.'],
  ['Reliable async partner — ideal pilot team for the biweekly async content check-in.', 'High-velocity stakeholder model for async content intake.'],
  ['95% of my weekly work is waiting on others.', 'Primary bottleneck identified as asynchronous stakeholder asset collection.'],
  ['Slow', 'Long Lead Time'],
  ['Nudges', 'Scheduled Follow-Up']
];
