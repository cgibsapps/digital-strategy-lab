/* ==========================================================================
   NPR Station Fundraising Portal — Data File (v4)
   Explicit viewScope per tab:
     - 'station-only' -> 01 Tier Benefits (made for stations; also openable by NPR staff)
     - 'both'         -> 02–06 (NPR Team View | Local Station View switcher shown)
     - 'team-only'    -> 07–08 (hidden from Local Station View; no Station toggle)
   All station call letters, names, and dollar figures are made-up examples.
   ========================================================================== */

window.NPR_PORTAL_DATA = {
  meta: {
    version: '4.0.0',
    title: 'NPR Station Fundraising Portal',
    subtitle: 'Simple tools for Collaboration, Music, and Membership stations — showing only the views each side actually needs.',
    author: 'Christian Gibson',
    labHome: '/',
    nprHome: '/npr/',
    portalUrl: '/projects/npr-network-portal/'
  },

  modules: [
    {
      id: 'benefits',
      number: '01',
      viewScope: 'station-only',
      teamTitle: 'Tier Benefits',
      stationTitle: 'My Tier Benefits',
      tag: 'Station Page',
      teamSummary: 'Plain-English benefits page showing stations exactly what comes with Collaboration, Music, and Membership, what is required vs. optional, and how to claim each item.',
      stationSummary: 'See everything that comes with your station’s tier, what is required for FY27 Q3 funding, what is optional, and how to claim each benefit in a click.',
      realWorldNote: 'Many station leads inherit their role mid-year and are not sure what their tier includes. One clear page removes guesswork and cuts down basic email questions.',
      helpsWith: ['FY27 tier benefits clarity', 'Required vs. optional rules', 'How to claim each benefit'],
      accent: '#237BBD',
      whenToCall: 'Built for local stations first — any NPR staffer can also open this same page to double-check a tier rule without needing a separate internal dashboard.'
    },
    {
      id: 'readiness',
      number: '02',
      viewScope: 'both',
      teamTitle: 'Station Deadline Tracker',
      stationTitle: 'My Funding Checklist',
      tag: 'Both Views',
      teamSummary: 'See all stations in one table, spot who is close to missing FY27 Q3 funding, catch stations that requested a 10-minute help call, and know who to call today.',
      stationSummary: 'Track your own station’s FY27 Q3 checklist, check off finished items, and click "Ask NPR for a 10-Min Help Call" to flag the NPR team to call you.',
      realWorldNote: 'Small 2-person teams usually are not ignoring NPR+ or Streamline on purpose. They are busy running pledge drives and just need a simple 1-page checklist they can hand to finance or IT.',
      helpsWith: ['FY27 Q3 funding deadlines', 'NPR+ and Streamline setup', 'Instant help-call requests'],
      accent: '#D62021',
      whenToCall: 'Send a clear email checklist when there is plenty of time. Pick up the phone if a station asks for a call, has less than 21 days left, or missed two emails.'
    },
    {
      id: 'resources',
      number: '03',
      viewScope: 'both',
      teamTitle: 'Shared Resource Library',
      stationTitle: 'Shared Resource Library',
      tag: 'Both Views',
      teamSummary: 'Live tracker for the 50% Month-1 station access goal, clear "Checked for FY27" stamps, and the updated Collaborative Fundraising Guidelines with a Before vs. After view.',
      stationSummary: 'Find every up-to-date guide in one place — no old desktop PDFs — read the updated Collaborative Fundraising Guidelines, or send a quick question to NPR.',
      realWorldNote: 'Busy station staff often save an old PDF on their computer and rely on outdated rules for two years. Linking directly from newsletters and replies keeps everyone on the current FY27 guide.',
      helpsWith: ['50% Month-1 access goal', 'How stations actually find it', 'FY27 Collaborative Guidelines'],
      accent: '#237BBD',
      whenToCall: 'Point stations straight to the live FY27 guide via monthly newsletters and saved replies. Call directly if a local edge case or donor trust question comes up.'
    },
    {
      id: 'onboarding',
      number: '04',
      viewScope: 'both',
      teamTitle: 'Training & Calendar',
      stationTitle: 'Training & Calendar',
      tag: 'Both Views',
      teamSummary: 'Manage small-group training checklists, monthly newsletters and Office Hours, and internal NPR promo team delivery dates (hidden from stations).',
      stationSummary: 'A pressure-free 90-day guide built for busy staff — every step shows roughly how long it takes and what you will actually get out of doing it.',
      realWorldNote: 'New fundraising leads often inherit half-finished accounts and feel stretched thin. Explaining why a task saves time makes it much easier to pick up when they have 15 spare minutes.',
      helpsWith: ['Small-group training', 'NPR Studio track', 'Office Hours & promo dates'],
      accent: '#111111',
      whenToCall: 'Group training, short videos, and clear checklists handle the basics. Offer a friendly 15-minute welcome call when a station hires a brand-new lead.'
    },
    {
      id: 'tours',
      number: '05',
      viewScope: 'both',
      teamTitle: 'NPR HQ Tour Requests',
      stationTitle: 'Request an HQ Tour',
      tag: 'Both Views',
      teamSummary: 'Score incoming NPR headquarters tour requests with a fair 100-point guide, send kind replies when studio dates are full, and log results after visits.',
      stationSummary: 'Submit a simple donor tour request, see how priority works before you promise a date to a donor, and check your station’s request status.',
      realWorldNote: 'Saying no to a loyal station feels awkward when rules are fuzzy. A plain-English point guide keeps limited studio slots fair and respectful.',
      helpsWith: ['Fair HQ tour priority', 'Simple request form', '30/90-day gift follow-up'],
      accent: '#D62021',
      whenToCall: 'Use the point guide for intake and clear updates. Have a real planning call before the tour and check back afterward on joint gift outcomes.'
    },
    {
      id: 'consent',
      number: '06',
      viewScope: 'both',
      teamTitle: 'Donor Permission & Review',
      stationTitle: 'My Donor Permissions',
      tag: 'Both Views',
      teamSummary: 'Enforce the 4-box written permission lock before NPR acts on a matched major donor, and prepare a fair 1-page summary for the Director if teams disagree.',
      stationSummary: 'See shared donor matches connected to your station, know outreach stays locked until you say "yes", and approve or pause a match in one click.',
      realWorldNote: 'Stations work hard to earn donor trust and worry national outreach could hurt local renewals. A clear permission lock proves local relationships come first.',
      helpsWith: ['Written "yes" before outreach', 'Multi-station overlap', '1-page Director summary'],
      accent: '#237BBD',
      whenToCall: 'Never handle shared major donors by automatic email. Always talk directly to get written permission, and pass a fair 1-page summary to the Director if contested.'
    },
    {
      id: 'inbox',
      number: '07',
      viewScope: 'team-only',
      teamTitle: 'Shared Inbox & Replies',
      stationTitle: '',
      tag: 'NPR Team Only',
      teamSummary: 'Manage the shared Network Philanthropy inbox, spot repeat questions that belong in the newsletter, and copy warm, plain-English replies linked to FY27 guides.',
      stationSummary: '',
      realWorldNote: 'When the same question shows up 15+ times in the inbox, answering one email at a time wastes hours — it is time to update a guide or cover it on Office Hours.',
      helpsWith: ['Standardized inbox replies', 'Repeat-question alerts', 'Live links instead of PDFs'],
      accent: '#111111',
      whenToCall: 'Internal NPR team tool only (hidden from local stations). Stations send questions inside Shared Resource Library so they never see an inbox queue.'
    },
    {
      id: 'council',
      number: '08',
      viewScope: 'team-only',
      teamTitle: 'Council & Station Notes',
      stationTitle: '',
      tag: 'NPR Team Only',
      teamSummary: 'Build 60-minute Advisory Council agendas with volunteer co-chairs, compare council feedback with quieter small-station emails, and save Salesforce-style call notes.',
      stationSummary: '',
      realWorldNote: 'Larger stations usually have more time to serve on committees. Checking inbox counts and station suggestions protects smaller Music and Membership voices.',
      helpsWith: ['Advisory Council agendas', 'Hearing smaller stations', 'Shared Salesforce notes'],
      accent: '#D62021',
      whenToCall: 'Internal NPR team tool only (hidden from local stations). Stations share topic suggestions from Shared Resource Library instead of seeing internal CRM notes.'
    }
  ],

  tierDetails: {
    Collaboration: {
      name: 'Collaboration Tier',
      tagline: 'Mid-size and larger stations partnering closely with NPR on joint philanthropy and network funding.',
      fundingRule: 'To receive FY27 Q3 NPR Network funding, Collaboration stations need NPR+ and Streamline active. Basic Donor Data Matching is optional.',
      fundingRequired: true,
      accent: '#237BBD',
      includedNow: [
        { item: 'Shared Resource Library (FY27 verified guides)', howToClaim: 'Bookmark the library — no login needed. Updated rules and 1-page handouts stay live here.', moduleId: 'resources', cta: 'Open Library' },
        { item: 'Small-group training & NPR Studio learning path', howToClaim: 'Pick your pace in Training & Calendar. New leads can use the friendly Catch-Up list.', moduleId: 'onboarding', cta: 'See Training' },
        { item: 'Monthly newsletters & live Open Office Hours', howToClaim: 'Join Week 2 Office Hours anytime to ask questions live or anonymously.', moduleId: 'onboarding', cta: 'View Calendar' },
        { item: 'Joint major-donor coordination with NPR gift officers', howToClaim: 'NPR keeps outreach locked until your station confirms your history and says "yes" in writing.', moduleId: 'consent', cta: 'My Permissions' },
        { item: 'Priority consideration for NPR HQ donor tours', howToClaim: 'Submit requests 4 to 6 weeks ahead for donors traveling to Washington, DC.', moduleId: 'tours', cta: 'Request Tour' }
      ],
      requiredForFunding: [
        { item: 'NPR+ activated', note: 'Member-benefit podcast bundle offered to recurring supporters.' },
        { item: 'Streamline donation setup complete', note: 'Shared online giving flow ready for listeners.' }
      ],
      optionalPrograms: [
        { item: 'Basic Donor Data Matching', note: 'Not required for funding. Safely spots supporters who give to both your station and NPR, with full station permission controls before any national call.' }
      ],
      missedDeadlineNote: 'If a required item slips past the FY27 Q3 deadline, your station could miss its planned NPR Network revenue distribution for that cycle. Flag us early via "Ask NPR for a 10-Min Help Call" in My Funding Checklist and we will help unblock it.'
    },
    Music: {
      name: 'Music Tier',
      tagline: 'Classical, jazz, and independent music stations balancing small teams with loyal arts and music supporters.',
      fundingRule: 'To receive FY27 Q3 NPR Network funding, Music stations need NPR+ and Streamline active. Basic Donor Data Matching is optional.',
      fundingRequired: true,
      accent: '#D62021',
      includedNow: [
        { item: 'Music-friendly NPR+ & Streamline examples', howToClaim: 'Use the 1-page setup sheet and music-specific talking points inside Shared Resource Library.', moduleId: 'resources', cta: 'Open Library' },
        { item: 'Music Station Peer Chats & small-group training', howToClaim: 'Hear how other classical, jazz, and AAA stations frame NPR perks without losing local voice.', moduleId: 'onboarding', cta: 'See Calendar' },
        { item: 'Collaborative music & arts donor coordination', howToClaim: 'Written station permission is required before NPR reaches out to any matched supporter.', moduleId: 'consent', cta: 'My Permissions' },
        { item: 'NPR HQ donor tour access (incl. music-focused asks)', howToClaim: 'Request 4 to 6 weeks ahead; virtual producer Q&As are ready when studio dates fill up.', moduleId: 'tours', cta: 'Request Tour' },
        { item: 'Dedicated Music Station Corner in monthly emails', howToClaim: 'Read music-relevant highlights first instead of digging past news-only headlines.', moduleId: 'resources', cta: 'See Newsletter Example' }
      ],
      requiredForFunding: [
        { item: 'NPR+ activated', note: 'Podcast perk bundle works for music listeners too — peer tips show how.' },
        { item: 'Streamline donation setup complete', note: 'Use the 1-page IT/finance handoff sheet to finish quickly.' }
      ],
      optionalPrograms: [
        { item: 'Basic Donor Data Matching', note: 'Optional, never required. Helps spot arts patrons supporting both your station and NPR Music.' }
      ],
      missedDeadlineNote: 'If NPR+ or Streamline is still open at the FY27 Q3 cutoff, your station may miss that cycle’s NPR Network funding distribution. Click "Ask NPR for a 10-Min Help Call" in My Funding Checklist anytime you need a hand.'
    },
    Membership: {
      name: 'Membership Tier',
      tagline: 'Community and smaller local stations (often 1 to 3 staff) where simple, self-serve support matters most.',
      fundingRule: 'Good news: NPR+ and Streamline are NOT required for a Membership Tier funding distribution, and Basic Donor Data Matching is completely optional.',
      fundingRequired: false,
      accent: '#111111',
      includedNow: [
        { item: 'Full Shared Resource Library (FY27 plain-English guides)', howToClaim: 'Open anytime with no password — start with "What Your Tier Includes" or "Fix a Problem".', moduleId: 'resources', cta: 'Open Library' },
        { item: 'Bite-sized NPR Studio training (15-min chapters)', howToClaim: 'Watch only what helps you right now, or use the New Lead Catch-Up list.', moduleId: 'onboarding', cta: 'See Training' },
        { item: 'Monthly newsletter & anonymous Office Hours Q&A', howToClaim: 'Send questions privately before Week 2 Office Hours if you prefer not to speak up on Zoom.', moduleId: 'onboarding', cta: 'View Calendar' },
        { item: 'HQ public tour welcomes & virtual producer Q&As', howToClaim: 'Private staff-hosted slots go first to major collaborative asks, so we keep warm virtual and public options ready for loyal local supporters.', moduleId: 'tours', cta: 'Request Tour' },
        { item: 'Direct way to suggest Advisory Council topics', howToClaim: 'Send a 2-sentence suggestion inside Shared Resource Library — no committee seat needed.', moduleId: 'resources', cta: 'Send Suggestion' }
      ],
      requiredForFunding: [],
      optionalPrograms: [
        { item: 'NPR+ and Streamline', note: 'Optional for Membership Tier, though helpful whenever your team wants simpler online giving or podcast perks.' },
        { item: 'Basic Donor Data Matching', note: 'Optional, never required. Protected by the exact same written-permission rule before NPR contacts any matched donor.' }
      ],
      missedDeadlineNote: 'Membership Tier stations do not lose a required funding distribution over NPR+ or Streamline. You can move at your own pace and reach out whenever a question comes up.'
    }
  },

  tierComparisonRows: [
    { feature: 'Shared Resource Library (FY27 guides & checklists)', col: 'Included', mus: 'Included', mem: 'Included' },
    { feature: 'Monthly newsletter & Open Office Hours (live + anonymous Q&A)', col: 'Included', mus: 'Included', mem: 'Included' },
    { feature: 'NPR Studio training & New Lead Catch-Up guide', col: 'Included', mus: 'Included', mem: 'Included' },
    { feature: 'NPR+ & Streamline (FY27 Q3 funding distribution)', col: 'Required for funding', mus: 'Required for funding', mem: 'Optional' },
    { feature: 'Basic Donor Data Matching', col: 'Optional', mus: 'Optional', mem: 'Optional' },
    { feature: 'Written station permission before NPR contacts matched major donors', col: 'Protected', mus: 'Protected', mem: 'Protected' },
    { feature: 'NPR HQ private donor tour priority', col: 'High priority (active joint ask)', mus: 'High priority (active joint ask)', mem: 'Queue + Virtual / Public welcome' },
    { feature: 'Direct email support & 10-min help calls when stuck', col: 'Included', mus: 'Included', mem: 'Included' }
  ],

  collaborativeGuidelinesDiff: {
    version: 'FY27 Plain-English Edition',
    lastUpdated: 'Checked for FY27 Q1',
    summary: 'Updated to replace dense legal wording with everyday English so busy 2-person station teams and board members can read the exact rules in 3 minutes.',
    changes: [
      {
        topic: 'When NPR Can Contact a Matched Major Donor',
        before: '"Absent timely counter-notification following match transmission, network advancement personnel may initiate exploratory cultivation."',
        after: 'NPR never contacts a matched mid-level or major donor until your station gives a clear written "yes" first. No reply never counts as yes.'
      },
      {
        topic: 'When Two Nearby Stations Share a Donor',
        before: '"Multi-market affinity overlap requires secondary cross-entity reconciliation prior to solicitation clearance."',
        after: 'We pause outreach and speak directly with every local station connected to that donor so everyone agrees on who leads and how thank-yous are shared.'
      },
      {
        topic: 'What Happens If NPR and a Station Disagree',
        before: '"Unresolved exceptions are routed to executive leadership per standard escalation protocols."',
        after: 'The Senior Manager does not decide alone. They write a fair 1-page summary showing the giving facts, your station’s side in your own words, and 3 clear options for the Director.'
      },
      {
        topic: 'Privacy & Optional Basic Donor Data Matching',
        before: '"Participating stations transmit hashed constituent tables pursuant to the data addendum."',
        after: 'Basic Donor Data Matching is optional for funding. A 1-page board handout explains plainly how data stays protected and how local renewals come first.'
      }
    ]
  },

  whenToCallExamples: [
    {
      id: 'wc-benefits',
      label: 'A Music station emails to ask what benefits come with their tier this year',
      group: 'Basic Information',
      route: 'TECH_FIRST',
      routeLabel: 'Send Benefits Link + Saved Reply',
      why: 'Many stations ask this same question. Sending a warm email linking straight to the plain-English Tier Benefits page gives them an answer right away and lets them share it with their boss.',
      nextStep: 'Only offer a phone call if the person is brand new and taking over a messy setup.',
      moduleId: 'benefits'
    },
    {
      id: 'wc-deadline',
      label: 'A Collaboration station has 18 days left to finish setup (or clicks "Ask NPR for a 10-Min Help Call")',
      group: 'Funding at Risk / Help Requested',
      route: 'HUMAN_CALL',
      routeLabel: 'Pick Up the Phone Today',
      why: 'Either real station money is close to a deadline or the station literally raised their hand for a human call. A friendly 10-minute chat quickly uncovers whether they need an IT helper, a finance signature, or help with one form.',
      nextStep: 'Save a quick note in Council & Station Notes after the call and email a 3-step checklist.',
      moduleId: 'readiness'
    },
    {
      id: 'wc-matching',
      label: 'A Membership station asks why they should join Basic Donor Data Matching if it is optional',
      group: 'Optional Program',
      route: 'HYBRID',
      routeLabel: 'Send Simple Guide, Then Call High-Interest Stations',
      why: 'Start by sending the short 2-page guide explaining how matching works and that NPR never calls a donor without station permission. Follow up by phone where joint fundraising could help a station the most.',
      nextStep: 'Keep it completely pressure-free — matching is never required for funding.',
      moduleId: 'resources'
    },
    {
      id: 'wc-overlap',
      label: 'A $25,000 donor gives to NPR and also gives to two neighboring local stations',
      group: 'Shared Major Donor',
      route: 'HUMAN_CALL',
      routeLabel: 'Always Talk Directly (Outreach Locked)',
      why: 'Major donor relationships should never be handled by automatic email. Keep NPR outreach locked until both stations confirm their connection, say "yes" in writing, and agree on how to work together.',
      nextStep: 'If the stations do not agree, do not pick a side yourself. Write a fair 1-page summary for the Director.',
      moduleId: 'consent'
    },
    {
      id: 'wc-disagree',
      label: 'A station asks NPR not to contact one of their longtime local donors',
      group: 'Disagreement',
      route: 'DIRECTOR_PACKET',
      routeLabel: 'Write a 1-Page Summary for the Director',
      why: 'This role does not decide contested cases alone. Gather the exact giving facts, write down the station’s point of view fairly, list 3 clear options, and pass the 1-page summary to the Director.',
      nextStep: 'Talk with the station lead first so you describe their side accurately.',
      moduleId: 'consent'
    },
    {
      id: 'wc-tour',
      label: 'A Membership station asks for a private NPR HQ tour for a loyal $5,000 donor next month',
      group: 'Limited HQ Tour Spots',
      route: 'TECH_FIRST',
      routeLabel: 'Use Fair Point Guide + Offer Kind Alternative',
      why: 'Run the simple HQ tour point guide so every station is treated fairly. If private studio spots are full for active major gifts, send a warm reply offering a public tour welcome or a live virtual Q&A with a producer.',
      nextStep: 'Call the station lead if the donor is considering a larger joint gift not reflected on the form.',
      moduleId: 'tours'
    }
  ],

  stations: [
    {
      id: 'wblu',
      callLetters: 'WBLU-FM',
      name: 'Blue Ridge Public Radio (Example)',
      market: 'Small Regional Market',
      tier: 'Collaboration',
      devLead: 'Maya Lin-Torres',
      staffSize: '3 fundraising staff',
      daysToDeadline: 16,
      nudgesSent: 2,
      revenueAtStake: 42000,
      helpCallRequested: false,
      helpCallRequestedAt: '',
      helpCallNote: '',
      repoAccessedMonth1: true,
      repoAccessVia: 'Monthly newsletter link',
      checklist: { tierBriefed: true, nprPlus: true, streamline: false, donorMatching: false },
      realSituation: 'Maya just returned from family leave. Their Streamline form is ready, but it is sitting on a university finance desk waiting for one signature.',
      lastContact: '12 days ago (Email reminder #2 was not opened)'
    },
    {
      id: 'ksnd',
      callLetters: 'KSND-FM',
      name: 'Sonoran Desert Classical & Jazz (Example)',
      market: 'Southwest Music Station',
      tier: 'Music',
      devLead: 'Devon Brooks',
      staffSize: '2 fundraising staff',
      daysToDeadline: 19,
      nudgesSent: 2,
      revenueAtStake: 28500,
      helpCallRequested: false,
      helpCallRequestedAt: '',
      helpCallNote: '',
      repoAccessedMonth1: false,
      repoAccessVia: '',
      checklist: { tierBriefed: true, nprPlus: false, streamline: false, donorMatching: false },
      realSituation: 'Devon thought NPR+ was mostly for news stations and was unsure how to explain podcast perks to classical music listeners during a pledge drive.',
      lastContact: '9 days ago (Clicked the guide link, did not finish form)'
    },
    {
      id: 'wgrd',
      callLetters: 'WGRD-FM',
      name: 'Great Lakes Public Media (Example)',
      market: 'Midwest News & Music',
      tier: 'Collaboration',
      devLead: 'Hannah Kowalski',
      staffSize: '5 fundraising staff',
      daysToDeadline: 48,
      nudgesSent: 1,
      revenueAtStake: 64000,
      helpCallRequested: false,
      helpCallRequestedAt: '',
      helpCallNote: '',
      repoAccessedMonth1: true,
      repoAccessVia: 'Support reply link',
      checklist: { tierBriefed: true, nprPlus: true, streamline: true, donorMatching: false },
      realSituation: 'Their board treasurer had privacy questions about optional Basic Donor Data Matching and wants a simple 1-page handout explaining the permission rules.',
      lastContact: '6 days ago (Joined Q2 Office Hours)'
    },
    {
      id: 'kpln',
      callLetters: 'KPLN-FM',
      name: 'High Plains Community Radio (Example)',
      market: 'Rural Mountain West',
      tier: 'Membership',
      devLead: 'Samir Patel (New — Day 24)',
      staffSize: '1.5 staff (wears many hats)',
      daysToDeadline: 52,
      nudgesSent: 1,
      revenueAtStake: 0,
      helpCallRequested: false,
      helpCallRequestedAt: '',
      helpCallNote: '',
      repoAccessedMonth1: false,
      repoAccessVia: '',
      checklist: { tierBriefed: false, nprPlus: false, streamline: true, donorMatching: false },
      realSituation: 'Samir is new and took over messy notes from the last person. He is not sure what Membership Tier includes and feels hesitant to ask basic questions in a big group call.',
      lastContact: '14 days ago (Added to New Staff Group #4)'
    },
    {
      id: 'wbay',
      callLetters: 'WBAY-FM',
      name: 'Chesapeake Sounds Public Music (Example)',
      market: 'Mid-Atlantic Music Station',
      tier: 'Music',
      devLead: 'Elena Vasquez',
      staffSize: '4 fundraising staff',
      daysToDeadline: 63,
      nudgesSent: 0,
      revenueAtStake: 35000,
      helpCallRequested: false,
      helpCallRequestedAt: '',
      helpCallNote: '',
      repoAccessedMonth1: true,
      repoAccessVia: 'NPR Studio bookmark',
      checklist: { tierBriefed: true, nprPlus: true, streamline: true, donorMatching: true },
      realSituation: 'All set for FY27! Elena is a great person to invite to share a quick 3-minute story with other Music stations about how they set up NPR+ smoothly.',
      lastContact: '3 days ago (Sent an HQ Tour Request)'
    },
    {
      id: 'kcas',
      callLetters: 'KCAS-FM',
      name: 'Cascade Valley News & Arts (Example)',
      market: 'Pacific Northwest University Station',
      tier: 'Collaboration',
      devLead: 'Marcus Vance',
      staffSize: '4 fundraising staff',
      daysToDeadline: 34,
      nudgesSent: 1,
      revenueAtStake: 51000,
      helpCallRequested: false,
      helpCallRequestedAt: '',
      helpCallNote: '',
      repoAccessedMonth1: false,
      repoAccessVia: '',
      checklist: { tierBriefed: true, nprPlus: true, streamline: false, donorMatching: true },
      realSituation: 'Waiting on updated audio promos from NPR before starting their spring Streamline push so their on-air schedule lines up.',
      lastContact: '5 days ago (Emailed shared inbox)'
    },
    {
      id: 'wptc',
      callLetters: 'WPTC-FM',
      name: 'Piedmont Public Radio (Example)',
      market: 'Southeast News & Talk',
      tier: 'Collaboration',
      devLead: 'Rachel Osei',
      staffSize: '6 fundraising staff',
      daysToDeadline: 71,
      nudgesSent: 0,
      revenueAtStake: 58000,
      helpCallRequested: false,
      helpCallRequestedAt: '',
      helpCallNote: '',
      repoAccessedMonth1: false,
      repoAccessVia: '',
      checklist: { tierBriefed: true, nprPlus: true, streamline: true, donorMatching: true },
      realSituation: 'Strong partner, and recently asked for help sorting out a $35,000 donor who listens to both WPTC and a nearby station.',
      lastContact: 'Yesterday (Donor permission phone call)'
    },
    {
      id: 'krio',
      callLetters: 'KRIO-FM',
      name: 'Rio Grande Bilingual Radio (Example)',
      market: 'Borderland Community Station',
      tier: 'Membership',
      devLead: 'Carlos Mendoza',
      staffSize: '2 fundraising staff',
      daysToDeadline: 26,
      nudgesSent: 1,
      revenueAtStake: 0,
      helpCallRequested: false,
      helpCallRequestedAt: '',
      helpCallNote: '',
      repoAccessedMonth1: false,
      repoAccessVia: '',
      checklist: { tierBriefed: false, nprPlus: false, streamline: false, donorMatching: false },
      realSituation: 'Rarely has budget to fly to national meetings. Needs short, plain-English quarterly emails with clear steps and zero insider jargon.',
      lastContact: '18 days ago (Opened monthly newsletter)'
    }
  ],

  repositoryItems: [
    {
      id: 'res-guidelines',
      title: 'Collaborative Fundraising Guidelines (Plain-English FY27 Update)',
      taskGroup: 'overlap',
      taskLabel: 'Shared Donor Rules',
      verifiedDate: 'Updated for FY27',
      status: 'current',
      isGuidelines: true,
      stationAdoptionPct: 68,
      monthlyOpens: 142,
      readTime: '3-min read',
      summary: 'Replaces old legal-sounding PDF rules with clear everyday English: written station permission first, multi-station overlap steps, and the 1-page Director review process.',
      keyTakeaway: 'NPR never contacts a matched mid-level or major donor until the local station says "yes" in writing first.',
      fullPreview: [
        '1. Written Permission First: When a donor matches both your station and NPR, outreach stays locked until your station sends a clear written "yes". No reply never counts as yes.',
        '2. When Two Stations Share a Donor: We pause and speak with every station involved before any joint outreach, making sure thank-yous and credit are shared fairly.',
        '3. If We Disagree: The Senior Manager gathers verified giving facts, your station’s position in your own words, and 3 options into a 1-page summary for the Director to decide.',
        '4. Optional Data Matching: Joining Basic Donor Data Matching is optional for funding — the same permission rule protects every matched donor.'
      ]
    },
    {
      id: 'res-tier-benefits',
      title: 'What Your Station Tier Includes (1-Page Chart)',
      taskGroup: 'claim',
      taskLabel: 'Check Your Benefits',
      verifiedDate: 'Checked for FY27',
      status: 'current',
      stationAdoptionPct: 74,
      monthlyOpens: 189,
      readTime: '2-min read',
      summary: 'Side-by-side list of fundraising benefits, funding requirements, and support contacts for Collaboration, Music, and Membership stations.',
      keyTakeaway: 'Shows clearly what is required for FY27 Q3 funding (NPR+ and Streamline) and what is optional (Basic Donor Data Matching).',
      fullPreview: [
        'Collaboration & Music Tiers: NPR+ and Streamline are required if your station plans to receive an FY27 Q3 NPR Network funding distribution. Basic Donor Data Matching is optional.',
        'Membership Tier: NPR+, Streamline, and Basic Donor Data Matching are all optional. Full access to guides, newsletters, Office Hours, and NPR Studio is included.',
        'Quick Link: Open Tab 01 (My Tier Benefits) to see your own station’s exact list and click-by-click instructions.'
      ]
    },
    {
      id: 'res-matching-case',
      title: 'Why Try Basic Donor Data Matching (Board Handout)',
      taskGroup: 'claim',
      taskLabel: 'Check Your Benefits',
      verifiedDate: 'Checked for FY27',
      status: 'current',
      stationAdoptionPct: 54,
      monthlyOpens: 96,
      readTime: '2-min read',
      summary: 'A short 2-page handout station leads can forward to their GM or board. Answers privacy questions and shows how small teams find shared major donors safely.',
      keyTakeaway: 'Includes a ready-to-forward paragraph for board members who worry about donor privacy or losing local gifts.',
      fullPreview: [
        'Forward-to-Your-Board Note: "Basic Donor Data Matching is completely optional. It compares donor lists securely to spot supporters who already love both our station and NPR. NPR cannot contact any matched major donor without our written yes first."',
        'Why stations join anyway: Even small shops often uncover 10 to 20 generous supporters who care about both local and national reporting.'
      ]
    },
    {
      id: 'res-streamline-kit',
      title: 'Streamline & NPR+ Setup Kit for Small Teams (1 to 3 Staff)',
      taskGroup: 'setup',
      taskLabel: 'NPR+ & Streamline Setup',
      verifiedDate: 'Checked for FY27',
      status: 'current',
      stationAdoptionPct: 61,
      monthlyOpens: 121,
      readTime: '1-page kit',
      summary: 'A simple 1-page handoff sheet a fundraising lead can hand to an IT helper, web vendor, or university finance office to finish setup without translating long manuals.',
      keyTakeaway: 'Saves small teams from having to turn long policy emails into technical tickets on their own.',
      fullPreview: [
        'Step 1 (Finance / GM — 10 min): Confirm primary payout account and sign the Streamline addendum.',
        'Step 2 (Web / IT Helper — 20 min): Add the donation link and test one $5 live check.',
        'Step 3 (NPR+ Toggle — 15 min): Connect your station feed so donors receive sponsor-free podcast perks.'
      ]
    },
    {
      id: 'res-tour-policy',
      title: 'NPR HQ Donor Tour Rules & Request Checklist',
      taskGroup: 'claim',
      taskLabel: 'Check Your Benefits',
      verifiedDate: 'Updated for FY27',
      status: 'current',
      stationAdoptionPct: 49,
      monthlyOpens: 78,
      readTime: '2-min read',
      summary: 'Explains how private HQ tour slots are scheduled based on station tier, joint fundraising goals, and host availability — plus warm virtual options when studio dates fill up.',
      keyTakeaway: 'Reminds stations to check 4 to 6 weeks early before promising a specific date to a donor.',
      fullPreview: [
        'How Priority Works: Private staff-hosted studio slots go first to active joint major-gift visits (Collaboration & Music focus) when NPR hosts are free.',
        'When Private Slots Are Full: We immediately offer reserved spots on NPR’s guided public tour OR a private 25-minute Zoom Q&A with a producer.'
      ]
    },
    {
      id: 'res-broken-triage',
      title: 'Something Not Working? Where to Get Fast Help',
      taskGroup: 'broken',
      taskLabel: 'Fix a Problem',
      verifiedDate: 'Needs Q2 Update',
      status: 'needs-refresh',
      stationAdoptionPct: 37,
      monthlyOpens: 64,
      readTime: '1-min chart',
      summary: 'Shows exactly who to contact for NPR+ feed errors, Streamline payout questions, late audio promos, or donor match questions — with clear expected reply times.',
      keyTakeaway: 'Fewer stations are opening this page yet, so it belongs near the top of next month’s station newsletter.',
      fullPreview: [
        'NPR+ feed / podcast perk broken -> Audience Revenue Support (typically 1 business day).',
        'Streamline payout question -> Member Partnership & Finance Ops (typically 2 business days).',
        'Missing audio promos or late files -> Network Philanthropy Support Inbox (same-day escalation).'
      ]
    }
  ],

  inboxMacros: [
    {
      id: 'mac-optional-match',
      title: '“Do we have to join Basic Donor Data Matching to get our funding?”',
      repeatCount: 19,
      route: 'TECH_FIRST',
      routeLabel: 'Send Saved Reply + Live Library Link',
      docRef: 'Why Try Basic Donor Data Matching',
      subject: 'Quick answer on Basic Donor Data Matching for {{STATION}}',
      body: 'Hi {{LEAD}},\n\nShort answer first: Basic Donor Data Matching is completely optional. You do NOT need it to receive your FY27 Q3 NPR Network funding (only NPR+ and Streamline are required for eligible Collaboration and Music stations).\n\nIf your team ever has time to look at it, here are two reasons stations find it helpful:\n1. You stay in control. NPR never reaches out to a matched major donor without getting a clear "yes" from your station first.\n2. It helps you spot donors who already love both your station and NPR, so you can build stronger gifts together.\n\nHere is the live, up-to-date handout inside the Shared Resource Library (no login needed): cgibsonlab.com/projects/npr-network-portal/?view=station&module=resources\n\nNo rush at all. If you or your board want to talk it through for 10 minutes next week, just reply with two times that work for you.\n\nBest,\nNetwork Philanthropy Team'
    },
    {
      id: 'mac-missing-assets',
      title: '“Where are the coordinated audio promos and digital fundraising files?”',
      repeatCount: 14,
      route: 'TECH_FIRST',
      routeLabel: 'Send Saved Reply + Check Team Deadlines',
      docRef: 'FY27 Q2 Promo Schedule',
      subject: 'Fundraising promos and drop dates for {{STATION}}',
      body: 'Hi {{LEAD}},\n\nThank you for checking in. I know how tight on-air and pledge drive schedules get when promo files are hard to find.\n\nThe current digital fundraising and audio promo files live in the Shared Resource Library here: cgibsonlab.com/projects/npr-network-portal/?view=station&module=resources\n\nIf a specific spot or link is missing for {{STATION}}, reply with the campaign name and I will check with our Audio Promos team today.\n\nBest,\nNetwork Philanthropy Team'
    },
    {
      id: 'mac-new-lead',
      title: '“I am the new fundraising lead and took over half-finished NPR+ and Streamline accounts.”',
      repeatCount: 11,
      route: 'HYBRID',
      routeLabel: 'Add to Small-Group Training + Offer 15-Min Call',
      docRef: 'Training & Calendar (New Lead Catch-Up)',
      subject: 'Welcome to {{STATION}}, {{LEAD}} — easy catch-up plan',
      body: 'Hi {{LEAD}},\n\nWelcome to {{STATION}}! Stepping into a fundraising role mid-year is a lot to juggle, and many station leads take over half-finished notes.\n\nHere is an easy way to get started whenever you have a spare 15 minutes:\n1. Open the New Lead Catch-Up checklist (zero judgment, short steps showing what you get out of each one): cgibsonlab.com/projects/npr-network-portal/?view=station&module=onboarding\n2. Check your FY27 tier benefits in one glance here: cgibsonlab.com/projects/npr-network-portal/?module=benefits\n\nI would also love to do a quick 15-minute phone hello next week just to hear what matters most to your station right now. No slides, just a quick chat.\n\nWarmly,\nNetwork Philanthropy Team'
    },
    {
      id: 'mac-donor-overlap',
      title: '“We think NPR contacted one of our major donors. What happened?”',
      repeatCount: 7,
      route: 'HUMAN_CALL',
      routeLabel: 'Call Right Away + Check Permission Log',
      docRef: 'Collaborative Fundraising Guidelines (FY27)',
      subject: 'Following up right away on your donor question — {{STATION}}',
      body: 'Hi {{LEAD}},\n\nThank you for telling me right away. Local donor trust comes first, and I want to get you clear facts as quickly as possible.\n\nI have paused any outreach on our side while I check the donor record, giving history, and permission log in Salesforce. Can we get on a quick 10-minute phone call today or tomorrow morning so I can share everything I find and hear {{STATION}}’s side directly?\n\nIf we still disagree on next steps after looking at the facts together, I will write up your station’s point of view fairly for our Director to review.\n\nTalk soon,\nNetwork Philanthropy Team'
    }
  ],

  onboardingTracks: {
    collaboration: {
      label: 'Collaboration Tier',
      audience: 'For mid-size and larger stations working with NPR on joint fundraising and network funding.',
      steps: [
        { phase: 'First 30 Days', timeEst: '~45 min (can split into 3 parts)', task: 'Try the NPR Studio fundraising intro course', benefit: 'Saves hours of hunting through old emails by showing where every NPR tool and report lives.', channel: 'Self-Guided' },
        { phase: 'First 30 Days', timeEst: '~5 min', task: 'Check your NPR+ and Streamline status on My Funding Checklist', benefit: 'Gives you peace of mind early that your FY27 Q3 funding distribution has no hidden surprises.', channel: 'Self-Guided' },
        { phase: 'Days 31 to 60', timeEst: '~30 min live', task: 'Join a small-group Q&A on the updated Collaborative Fundraising Guidelines', benefit: 'Walk away knowing exactly how written donor permission protects your local donors.', channel: 'Group Session' },
        { phase: 'Days 31 to 60', timeEst: '~3 min read', task: 'Skim the 2-page handout on optional Basic Donor Data Matching', benefit: 'Gives you a ready-to-forward paragraph so you never have to write board privacy answers from scratch.', channel: 'Self-Guided' },
        { phase: 'Days 61 to 90', timeEst: '~20 min chat', task: 'Meet your regional NPR gift officer to talk about shared major donors', benefit: 'Puts a real face to a name so joint donor planning feels easy and respectful when a big gift comes up.', channel: '1-on-1 Call' },
        { phase: 'Days 61 to 90', timeEst: '~2 min', task: 'Bookmark the Shared Resource Library & check your station contact list', benefit: 'Makes sure future promo alerts and funding reminders go to the right person on your team.', channel: 'Self-Guided' }
      ]
    },
    music: {
      label: 'Music Tier',
      audience: 'For classical, jazz, and independent music stations with small teams and loyal arts supporters.',
      steps: [
        { phase: 'First 30 Days', timeEst: '~20 min video', task: 'Watch "NPR+ and Streamline for Music Stations"', benefit: 'Shows real wording music stations use so podcast perks still sound natural to classical and jazz listeners.', channel: 'Self-Guided' },
        { phase: 'First 30 Days', timeEst: '~10 min handoff', task: 'Forward the 1-page setup sheet to your IT or finance helper', benefit: 'Takes the technical translation work off your plate and keeps FY27 Q3 funding safe.', channel: 'Self-Guided' },
        { phase: 'Days 31 to 60', timeEst: '~30 min live', task: 'Drop into a Music Station Peer Chat', benefit: 'Borrow tested pledge-drive and Tiny Desk donor ideas directly from stations your size.', channel: 'Group Session' },
        { phase: 'Days 31 to 60', timeEst: '~2 min', task: 'Sign up for the Monthly Station Newsletter (with the Music Corner)', benefit: 'Gets you promo drop dates early without digging through news-heavy network announcements.', channel: 'Self-Guided' },
        { phase: 'Days 61 to 90', timeEst: '~15 min chat', task: 'Optional: talk through whether Basic Donor Data Matching fits your arts patrons', benefit: 'Spots generous music supporters who may already love both your station and NPR Music.', channel: '1-on-1 Call' }
      ]
    },
    membership: {
      label: 'Membership Tier',
      audience: 'Often 1-to-3 person local stations where every spare minute counts.',
      steps: [
        { phase: 'First 30 Days', timeEst: '~3 min read', task: 'Save "My Tier Benefits" and "Where to Get Fast Help"', benefit: 'Gives you one bookmark that tells you what you get and who fixes things fast — zero guesswork.', channel: 'Self-Guided' },
        { phase: 'First 30 Days', timeEst: '~15 min chapter', task: 'Try one short chapter of NPR Studio essentials', benefit: 'Built to fit between a meeting and a pledge break so you learn only what helps you today.', channel: 'Self-Guided' },
        { phase: 'Days 31 to 60', timeEst: '~20 min drop-in', task: 'Drop into monthly Open Office Hours (anonymous questions welcome)', benefit: 'Get a quick plain-English answer to any nagging question without booking a formal meeting.', channel: 'Group Session' },
        { phase: 'Days 61 to 90', timeEst: '~5 min check', task: 'Optional: skim the Basic Donor Data Matching board handout', benefit: 'Keeps a simple answer handy if a board member ever asks how donor matching works.', channel: 'Self-Guided' }
      ]
    },
    recovery: {
      label: 'New Lead Catch-Up',
      audience: 'For brand-new fundraising leads who took over half-finished accounts and want a calm, judgment-free reset.',
      steps: [
        { phase: 'When You Have Time (Week 1)', timeEst: '~5 min', task: 'Glance at your station’s 4-box Funding Checklist', benefit: 'Shows you in 60 seconds what the last person already finished vs. what is still open — no inbox digging.', channel: 'Self-Guided' },
        { phase: 'When You Have Time (Week 1)', timeEst: '~15 min chat', task: 'Optional friendly welcome phone call (no pop quiz)', benefit: 'Hand off any confusing loose ends to us and walk away with a short, realistic plan.', channel: '1-on-1 Call' },
        { phase: 'No Rush (Weeks 2 to 4)', timeEst: '~15 min', task: 'Finish anything tied to funding deadlines first; skip optional items for now', benefit: 'Protects your station’s budget right away without piling extra projects onto your first month.', channel: 'Email + Call' },
        { phase: 'Later On (Weeks 5 to 8)', timeEst: '~30 min live', task: 'Join the next small-group training chat', benefit: 'Lets you meet 3 or 4 fellow station leads at your stage so you never feel like you are figuring this out alone.', channel: 'Group Session' }
      ]
    }
  },

  cadenceEvents: [
    { id: 'cad-1', month: 'FY27 Q2 · Week 1', type: 'Newsletter', title: 'Monthly Station Fundraising Update', owner: 'Sr. Manager + Comms', focus: 'FY27 Q3 funding reminders, one plain-English guide spotlight (linked straight to Shared Resource Library), and upcoming promo dates.' },
    { id: 'cad-2', month: 'FY27 Q2 · Week 2', type: 'Office Hours', title: 'Open Help Desk: Streamline & NPR+ Q&A', owner: 'Sr. Manager + Audience Revenue', focus: 'Live screen-share help and an anonymous question box for small-team questions.' },
    { id: 'cad-3', month: 'FY27 Q2 · Week 3', type: 'Group Training', title: 'New Staff Group #4: Updated Guidelines Made Simple', owner: 'Sr. Manager', focus: 'Short walkthrough of donor matching, written station permission, and HQ tour requests.' },
    { id: 'cad-4', month: 'FY27 Q2 · Week 4', type: 'Peer Chat', title: 'Music Station Chat: Talking About NPR+ With Music Listeners', owner: 'Sr. Manager + Elena (WBAY)', focus: 'Real station leads share how they talk about NPR perks without losing their local music sound.' }
  ],

  internalSlas: [
    { id: 'sla-1', team: 'Digital Fundraising', asset: 'Spring Giving Toolkit & Tracking Links', dueDate: '14 days before campaign', cushion: '2 weeks for stations', status: 'on-track', owner: 'Digital Fundraising Lead' },
    { id: 'sla-2', team: 'Audio Promos', asset: '30-Second Customizable NPR+ & Streamline Spots', dueDate: '21 days before pledge drive', cushion: '3 weeks for on-air scheduling', status: 'at-risk', owner: 'Audio Promos Producer' },
    { id: 'sla-3', team: 'Communications', asset: 'FY27 Q3 Funding Deadline Reminder Email', dueDate: '30 days before deadline', cushion: '1 month for GM/board review', status: 'needs-nudge', owner: 'Station Comms Partner' },
    { id: 'sla-4', team: 'Member Partnership', asset: 'Monthly List of New Station Fundraising Leads', dueDate: '1st Monday each month', cushion: 'Keeps group invites current', status: 'on-track', owner: 'Member Partnership Ops' }
  ],

  sampleTours: [
    {
      id: 'tour-1',
      stationId: 'wbay',
      station: 'WBAY-FM (Chesapeake Sounds)',
      tier: 'Music',
      prospectName: 'Dr. & Mrs. Sterling (Music Journalism Supporters)',
      prospectValue: 75000,
      stage: 'Active Joint Cultivation',
      hostAvailability: 'Available',
      rationale: 'Station GM and NPR gift officer are working together on a 3-year $75,000 music journalism gift. The donors will be in DC for a concert weekend.',
      score: 88,
      decision: 'Top Priority',
      loggedOutcome: 'Tour finished. Joint $75,000 gift proposal scheduled for Q3.'
    },
    {
      id: 'tour-2',
      stationId: 'wgrd',
      station: 'WGRD-FM (Great Lakes Public Media)',
      tier: 'Collaboration',
      prospectName: 'Midwest Civic Foundation Program Officer',
      prospectValue: 160000,
      stage: 'Ready to Ask Soon',
      hostAvailability: 'Busy — Needs 3 Weeks',
      rationale: 'Joint regional reporting grant. Visiting the DC newsroom helps unlock matching funding for multiple stations.',
      score: 94,
      decision: 'Top Priority',
      loggedOutcome: 'Pre-tour planning call booked with NPR gift officer and station lead.'
    },
    {
      id: 'tour-3',
      stationId: 'kpln',
      station: 'KPLN-FM (High Plains Community Radio)',
      tier: 'Membership',
      prospectName: 'Longtime Local Sustainer Family ($1,800/yr)',
      prospectValue: 5000,
      stage: 'Thank-You Visit Only',
      hostAvailability: 'Busy — Needs 3 Weeks',
      rationale: 'Wonderful longtime station member visiting DC with family. No joint major gift ask is planned right now.',
      score: 41,
      decision: 'Offer Kind Alternative (Public Tour or Virtual Q&A)',
      loggedOutcome: 'Sent a warm reply and set up a private 25-minute Zoom Q&A with a DC reporter. Station was very happy.'
    }
  ],

  consentCases: [
    {
      id: 'case-multi-overlap',
      stationIds: ['wptc', 'wblu'],
      title: 'Donor Gives to Two Nearby Stations ($35,000)',
      donorLabel: 'Household #M-4821 (Lives near WPTC, weekend home near WBLU)',
      tier: 'Collaboration',
      stationsInvolved: 'WPTC-FM (Piedmont) and WBLU-FM (Blue Ridge)',
      givingHistory: 'WPTC: $5,000/yr for 6 years. WBLU: $1,200/yr for 3 years. NPR Direct: $2,500 one-time gift.',
      stationPosition: 'WPTC-FM sees this family as a key donor for their spring building campaign and worries a separate NPR ask could reduce their local gift. WBLU-FM is happy to partner if they stay included in thank-yous.',
      donorSignal: 'The donor came to an NPR live event and asked how they could support joint investigative reporting in the Southeast.',
      isContested: true,
      consentChecks: { relationshipConfirmed: true, affirmativeConsent: false, multiStationAligned: false, jointCreditLogged: false },
      options: [
        'Option 1 (Work Together): WPTC-FM leads the spring relationship and an NPR gift officer joins one shared meeting. WBLU-FM is included on thank-yous.',
        'Option 2 (Wait 6 Months): Pause any NPR ask until WPTC-FM finishes its spring campaign, then check back in FY27 Q4.',
        'Option 3 (Local Station Only): Let WPTC-FM handle this cycle alone and note the donor’s interest in joint reporting for next year.'
      ],
      recommendedNext: 'Send this fair 1-page summary to the Director of Network Philanthropy to decide. Do not contact the donor or make the final call alone.'
    },
    {
      id: 'case-music-joint',
      stationIds: ['wbay'],
      title: 'Shared Music Donor — Station Said Yes ($75,000)',
      donorLabel: 'Household #M-7714 (Arts & Tiny Desk Supporter)',
      tier: 'Music',
      stationsInvolved: 'WBAY-FM (Chesapeake Sounds)',
      givingHistory: 'WBAY: $10,000/yr for 4 years. NPR Direct: $5,000 annual gift to Music Desk.',
      stationPosition: 'WBAY-FM’s fundraising lead welcomes a joint gift plan pairing local music shows with NPR Music, as long as WBAY stays a co-lead.',
      donorSignal: 'Loves live music discovery and asked how local music stations and NPR Music work together.',
      isContested: false,
      consentChecks: { relationshipConfirmed: true, affirmativeConsent: true, multiStationAligned: true, jointCreditLogged: true },
      options: [
        'Option 1 (Start Joint Plan): Introduce the NPR gift officer directly to Elena at WBAY to build a shared proposal and plan an HQ visit.',
        'Option 2 (Thank-You First): Host the HQ tour purely as a thank-you, then follow up 30 days later about a joint gift.'
      ],
      recommendedNext: 'All four permission boxes are checked! Connect the NPR gift officer with WBAY’s lead and save the joint plan in Salesforce.'
    },
    {
      id: 'case-legacy-dispute',
      stationIds: ['wgrd'],
      title: 'Longtime Local Supporter — Timing Worry ($20,000)',
      donorLabel: 'Household #M-3109 (18-Year Local Member, Recent $15,000 Fund Gift)',
      tier: 'Collaboration',
      stationsInvolved: 'WGRD-FM (Great Lakes Public Media)',
      givingHistory: 'WGRD: $1,500/yr for 18 years. Recent $15,000 Donor-Advised Fund gift split between NPR and WGRD.',
      stationPosition: 'WGRD-FM is about to launch a local endowment campaign and worries national major-gift calls right now could split a longtime supporter’s budget.',
      donorSignal: 'Their first large fund gift shows they now have the capacity to give above regular membership levels.',
      isContested: true,
      consentChecks: { relationshipConfirmed: true, affirmativeConsent: false, multiStationAligned: true, jointCreditLogged: false },
      options: [
        'Option 1 (Wait 90 Days): Hold all NPR outreach until WGRD finishes its local campaign, then discuss a joint thank-you call.',
        'Option 2 (Joint Thank-You Only): Send one co-signed thank-you letter from NPR and WGRD with no ask at all.',
        'Option 3 (Director Call): Have the Director of Network Philanthropy speak directly with WGRD’s General Manager.'
      ],
      recommendedNext: 'Share this fair 1-page summary with the Director so WGRD’s local timing concern is respected.'
    }
  ],

  councilThemes: [
    {
      id: 'th-1',
      theme: 'Small Stations (1 to 3 Staff) Need Simpler Streamline & NPR+ Setup Help',
      councilMentions: 2,
      quietInboxMentions: 27,
      blindSpot: true,
      affectedTiers: ['Music', 'Membership', 'Small Collaboration'],
      summary: 'Only came up twice on the Advisory Council (where bigger stations are well represented), yet 27 small stations emailed asking for simpler finance and IT setup instructions.',
      actionProposal: 'Put the 1-page IT/Finance Handoff Sheet in the Q2 newsletter and spend Week 2 Office Hours walking through it live.'
    },
    {
      id: 'th-2',
      theme: 'Send Coordinated Audio Promos Earlier Before Pledge Drives',
      councilMentions: 9,
      quietInboxMentions: 18,
      blindSpot: false,
      affectedTiers: ['Collaboration', 'Music'],
      summary: 'Both council members and inbox emails say the same thing: when audio promos arrive less than 10 days before a drive, local staff cannot fit them into the on-air schedule.',
      actionProposal: 'Set a clear 3-week early target with Audio Promos and list exact drop dates at the top of every monthly newsletter.'
    },
    {
      id: 'th-3',
      theme: 'Give Station Leads a Simple 1-Pager to Share With Their Boards on Donor Matching',
      councilMentions: 6,
      quietInboxMentions: 15,
      blindSpot: false,
      affectedTiers: ['Collaboration', 'Music', 'Membership'],
      summary: 'Fundraising leads understand the matching rules, but their local boards still ask careful questions about privacy and local donor protection.',
      actionProposal: 'Publish a friendly 1-page "Share With Your Board" sheet explaining that NPR never calls matched donors without station permission.'
    },
    {
      id: 'th-4',
      theme: 'Include Music Station Examples in General Network Emails',
      councilMentions: 1,
      quietInboxMentions: 19,
      blindSpot: true,
      affectedTiers: ['Music'],
      summary: 'Music station leads told the inbox they stop opening network emails when the first three headlines are only about news shows.',
      actionProposal: 'Add a short "Music Station Corner" section to every monthly email and host a Music-only peer chat in Q2.'
    }
  ],

  crmLogs: [
    { date: '2026-12-22', station: 'WBLU-FM', tier: 'Collaboration', channel: 'Phone Call', mode: '1-on-1 Call', summary: 'Found out Streamline form is waiting on university finance signature. Emailed 1-page handoff sheet.', owner: 'Sr. Manager' },
    { date: '2026-12-20', station: 'WBAY-FM', tier: 'Music', channel: 'HQ Tour Form', mode: 'Scoring + Call', summary: 'Scored $75k Tiny Desk supporter visit (88/100 Top Priority). Connected Elena with NPR gift officer.', owner: 'Sr. Manager' },
    { date: '2026-12-18', station: 'KPLN-FM', tier: 'Membership', channel: 'Group #4', mode: 'Group Training', summary: 'New lead Samir Patel joined the New Lead Catch-Up track and booked an optional 15-minute hello call.', owner: 'Sr. Manager' },
    { date: '2026-12-16', station: 'WPTC-FM', tier: 'Collaboration', channel: 'Permission Check', mode: 'Director Summary', summary: 'Paused outreach on shared $35k donor and sent a fair 1-page summary to the Director.', owner: 'Director Review' }
  ],

  relatedLabTools: [
    {
      title: 'Advancement & Mission Hub',
      url: '/projects/advancement-mission-hub/',
      description: 'Tools from my advancement and nonprofit work: planning giving campaigns, sorting staff requests, and keeping donor pages up to date.'
    },
    {
      title: 'Email & Lifecycle Studio',
      url: '/projects/email-lifecycle-studio/',
      description: 'Check email deliverability, decide when to send vs. skip an email, and keep supporter messages clear and respectful.'
    },
    {
      title: 'Editorial & Plain-Language Studio',
      url: '/projects/editorial-search-studio/',
      description: 'Turn dense policy documents into plain English that busy readers and non-native English speakers can understand fast.'
    },
    {
      title: 'Healthy Workplace & Team Ops',
      url: '/projects/workplace-culture-os/',
      description: 'Practical tools for clearer team communication, smoother staff handoffs, and helping new hires settle in without guesswork.'
    }
  ]
};
