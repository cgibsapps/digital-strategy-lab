/* ==========================================================================
   NPR Station Fundraising Portal — Data File
   Plain, easy-to-read examples for Collaboration, Music, and Membership
   stations. All station call letters, names, and dollar amounts below are
   made-up examples created to show how the tools work.
   ========================================================================== */

window.NPR_PORTAL_DATA = {
  meta: {
    title: 'NPR Station Fundraising Portal',
    subtitle: 'Simple tools for Collaboration, Music, and Membership stations',
    fiscalTarget: 'FY27 Q2 to Q3 Goals',
    author: 'Christian Gibson',
    labHome: '/',
    nprHome: '/npr/',
    portalUrl: '/projects/npr-network-portal/'
  },

  modules: [
    {
      id: 'readiness',
      number: '01',
      shortTitle: 'Station Deadline Tracker',
      title: 'Station Deadline Tracker',
      tag: 'Funding Deadlines & Calls',
      summary: 'See which stations are ready for FY27 Q3 funding deadlines, which ones need a helpful email reminder, and which ones need a real phone call right away.',
      realWorldNote: 'A 2-person station usually is not ignoring NPR+ or Streamline on purpose. They are busy running pledge drives and just need a simple 1-page checklist they can hand to their finance or IT helper.',
      helpsWith: ['FY27 Q3 funding deadlines', 'NPR+ and Streamline setup', 'Optional Donor Data Matching'],
      accent: '#D62021',
      whenToCall: 'Send a clear email checklist when there is plenty of time. Pick up the phone if a station has less than 21 days left or has not replied to two emails.'
    },
    {
      id: 'resources',
      number: '02',
      shortTitle: 'Guides & Email Replies',
      title: 'Guides & Email Replies',
      tag: 'Shared Library & Inbox',
      summary: 'Keep every fundraising guide up to date in one place with clear "Checked for FY27" dates, and reply to common station emails quickly in plain English.',
      realWorldNote: 'Busy station staff often save an old PDF to their desktop and use it for two years. Putting a clear "Checked for FY27" date at the top stops confusion before it starts.',
      helpsWith: ['50% station use in Month 1', 'Updated fundraising rules', 'Shared email inbox replies'],
      accent: '#237BBD',
      whenToCall: 'Use a clear saved reply and guide link for basic how-to questions. Call the station directly if a real donor relationship or a sensitive mistake is involved.'
    },
    {
      id: 'onboarding',
      number: '03',
      shortTitle: 'New Staff Training & Schedule',
      title: 'New Staff Training & Schedule',
      tag: 'Group Training & Deadlines',
      summary: 'Help new station fundraising leads learn in small groups, keep a steady schedule of monthly webinars and newsletters, and make sure NPR teams send promo materials on time.',
      realWorldNote: 'New fundraising leads often take over half-finished accounts from the person before them. A small, friendly catch-up guide helps them get up to speed without feeling embarrassed in a big meeting.',
      helpsWith: ['Group training for new staff', 'NPR Studio training track', 'Monthly webinars & NPR team deadlines'],
      accent: '#111111',
      whenToCall: 'Group training, short videos, and checklists cover the basics for everyone. Offer a friendly 15-minute phone hello when a station hires a brand-new lead or goes through a big change.'
    },
    {
      id: 'tours',
      number: '04',
      shortTitle: 'NPR HQ Tour Requests',
      title: 'NPR HQ Tour Requests',
      tag: 'Fair Scoring & Follow-Up',
      summary: 'A fair, clear point system to review donor tour requests for NPR headquarters, write kind replies when dates are full, and track fundraising results after the tour.',
      realWorldNote: 'Saying no to a loyal station feels awkward when there are no clear rules. A simple point system makes choices fair, easy to explain, and respectful of every station.',
      helpsWith: ['Fair HQ tour priority rules', 'Simple request form', 'Follow-up after donor visits'],
      accent: '#D62021',
      whenToCall: 'Use the point system to review requests and send clear updates. Have a real planning call before the tour and check in after the visit whenever a joint gift is in the works.'
    },
    {
      id: 'consent',
      number: '05',
      shortTitle: 'Donor Permission & Review',
      title: 'Donor Permission & Review',
      tag: 'Station Permission First',
      summary: 'Lock outreach so NPR never contacts a shared major donor without a clear "yes" from the local station, and write a fair 1-page summary for the Director if two teams disagree.',
      realWorldNote: 'Local stations work hard to earn donor trust and worry that national outreach could hurt local giving. Showing a clear permission lock proves local relationships come first.',
      helpsWith: ['Clear "yes" before NPR calls', 'Multiple-station donor overlap', '1-page summary for the Director'],
      accent: '#237BBD',
      whenToCall: 'Never handle shared major donors by automated email. Always talk directly with the station to get a clear "yes", and send a fair 1-page summary to the Director if there is a disagreement.'
    },
    {
      id: 'council',
      number: '06',
      shortTitle: 'Council Meetings & Station Notes',
      title: 'Council Meetings & Station Notes',
      tag: 'Listening to Every Station',
      summary: 'Plan Advisory Council meetings with volunteer co-chairs, compare council feedback with emails from quieter small stations, and save simple call notes for other NPR teams.',
      realWorldNote: 'Larger stations often have more time to sit on committees. Checking inbox questions from smaller Music and Membership stations makes sure their needs are on the meeting agenda too.',
      helpsWith: ['Advisory Council agendas', 'Listening to smaller stations', 'Shared CRM station notes'],
      accent: '#111111',
      whenToCall: 'Use simple email counts to notice patterns across hundreds of stations. Use live co-chair calls and internal meetings to fix those problems with real people.'
    }
  ],

  whenToCallExamples: [
    {
      id: 'wc-benefits',
      label: 'A Music station emails to ask what benefits come with their tier this year',
      group: 'Basic Information',
      route: 'TECH_FIRST',
      routeLabel: 'Send Clear Guide + Saved Reply',
      why: 'Many stations ask this same question. Sending a warm, plain-English email with a link to the up-to-date FY27 guide gives them an answer right away and lets them share it with their boss.',
      nextStep: 'Only offer a phone call if the person is brand new and taking over a messy setup.',
      moduleId: 'resources'
    },
    {
      id: 'wc-deadline',
      label: 'A Collaboration station has 18 days left to finish setup or they will lose funding',
      group: 'Funding at Risk',
      route: 'HUMAN_CALL',
      routeLabel: 'Pick Up the Phone Today',
      why: 'They already missed two email reminders and real station money is on the line. A friendly 10-minute call quickly finds out if they are waiting on an IT helper, a finance signature, or just need help with one form.',
      nextStep: 'Save a quick note in Salesforce after the call and email a 3-step checklist.',
      moduleId: 'readiness'
    },
    {
      id: 'wc-matching',
      label: 'A Membership station asks why they should join Basic Donor Data Matching if it is optional',
      group: 'Optional Program',
      route: 'HYBRID',
      routeLabel: 'Send Simple Guide, Then Call High-Interest Stations',
      why: 'Start by sending a short 1-page guide explaining how matching works and that NPR never calls a donor without station permission. Then follow up by phone with Music and Collaboration stations that could raise a lot more together.',
      nextStep: 'Put your phone time where joint fundraising can help a station the most.',
      moduleId: 'readiness'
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
      routeLabel: 'Use Fair Point System + Offer Kind Alternative',
      why: 'Run the simple HQ tour point system so every station is treated fairly. If private studio spots are full for active major gifts, send a warm reply offering a public tour welcome or a live virtual Q&A with a producer.',
      nextStep: 'Call the station lead if the donor is considering a much larger joint gift that did not show up on the form.',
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
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: false,
        donorMatching: false
      },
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
      checklist: {
        tierBriefed: true,
        nprPlus: false,
        streamline: false,
        donorMatching: false
      },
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
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: true,
        donorMatching: false
      },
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
      checklist: {
        tierBriefed: false,
        nprPlus: false,
        streamline: true,
        donorMatching: false
      },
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
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: true,
        donorMatching: true
      },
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
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: false,
        donorMatching: true
      },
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
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: true,
        donorMatching: true
      },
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
      checklist: {
        tierBriefed: false,
        nprPlus: false,
        streamline: false,
        donorMatching: false
      },
      realSituation: 'Rarely has budget to fly to national meetings. Needs short, plain-English quarterly emails with clear steps and zero insider jargon.',
      lastContact: '18 days ago (Opened monthly newsletter)'
    }
  ],

  repositoryItems: [
    {
      id: 'res-guidelines',
      title: 'Shared Fundraising Rules (Plain-English FY27 Guide)',
      taskGroup: 'overlap',
      taskLabel: 'Shared Donor Rules',
      verifiedDate: 'Checked for FY27',
      status: 'current',
      stationAdoptionPct: 68,
      monthlyOpens: 142,
      summary: 'Explains how donor matching works, how NPR gets station permission before calling, what happens when two stations share a donor, and how gift credit is shared.',
      keyTakeaway: 'NPR never contacts a matched mid-level or major donor until the local station says "yes" first.'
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
      summary: 'Side-by-side list of fundraising benefits, funding requirements, and support contacts for Collaboration, Music, and Membership stations.',
      keyTakeaway: 'Shows clearly what is required for FY27 Q3 funding (NPR+ and Streamline) and what is optional (Basic Donor Data Matching).'
    },
    {
      id: 'res-matching-case',
      title: 'Why Try Basic Donor Data Matching (Even Though It Is Optional)',
      taskGroup: 'claim',
      taskLabel: 'Check Your Benefits',
      verifiedDate: 'Checked for FY27',
      status: 'current',
      stationAdoptionPct: 54,
      monthlyOpens: 96,
      summary: 'A short 2-page handout station leads can forward to their boss or board. Answers privacy questions and shows how small teams find shared major donors safely.',
      keyTakeaway: 'Includes a ready-to-forward paragraph for board members who worry about donor privacy or losing local gifts.'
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
      summary: 'A simple 1-page handoff sheet that a fundraising lead can give to their IT helper, web vendor, or university finance office to finish setup in about 2 weeks.',
      keyTakeaway: 'Saves small teams from having to translate long technical documents on their own.'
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
      summary: 'Explains how private HQ tour slots are scheduled based on station tier, joint fundraising goals, and host availability, plus fun virtual options when studio dates are full.',
      keyTakeaway: 'Reminds stations to check 4 to 6 weeks early before promising a specific date to a donor.'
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
      summary: 'Shows exactly who to contact for NPR+ feed errors, Streamline payout questions, late audio promos, or donor match questions, with clear reply times.',
      keyTakeaway: 'Fewer stations are opening this page yet, so it should go near the top of next month’s station newsletter.'
    }
  ],

  inboxMacros: [
    {
      id: 'mac-optional-match',
      title: '“Do we have to join Basic Donor Data Matching to get our funding?”',
      repeatCount: 19,
      route: 'TECH_FIRST',
      routeLabel: 'Send Saved Reply + 2-Page Handout',
      docRef: 'Why Try Basic Donor Data Matching',
      subject: 'Quick answer on Basic Donor Data Matching for {{STATION}}',
      body: 'Hi {{LEAD}},\n\nShort answer first: Basic Donor Data Matching is completely optional. You do NOT need it to receive your FY27 Q3 NPR Network funding (only NPR+ and Streamline are required for eligible Collaboration and Music stations).\n\nIf your team ever has time to look at it, here are two reasons stations find it helpful:\n1. You stay in control. NPR never reaches out to a matched major donor without getting a clear "yes" from your station first.\n2. It helps you spot donors who already love both your station and NPR, so you can build stronger gifts together.\n\nHere is a short 2-page handout you can share with your GM or board anytime: [Link: Why Try Basic Donor Data Matching].\n\nNo rush at all. If you or your board want to talk it through for 10 minutes next week, just reply with two times that work for you.\n\nBest,\nNetwork Philanthropy Team'
    },
    {
      id: 'mac-missing-assets',
      title: '“Where are the coordinated audio promos and digital fundraising files?”',
      repeatCount: 14,
      route: 'TECH_FIRST',
      routeLabel: 'Send Saved Reply + Check Team Deadlines',
      docRef: 'FY27 Q2 Promo Schedule',
      subject: 'Fundraising promos and drop dates for {{STATION}}',
      body: 'Hi {{LEAD}},\n\nThank you for checking in. I know how tight on-air and pledge drive schedules get when promo files are hard to find.\n\nThe current digital fundraising and audio promo files are ready here: [Link: Shared Library — FY27 Fundraising Files]. Our next set of files is scheduled to arrive on the first Tuesday of next month so your team has at least two full weeks to get them on the air.\n\nIf a specific spot or link is missing for {{STATION}}, just reply with the campaign name and I will check with our Audio Promos team today.\n\nBest,\nNetwork Philanthropy Team'
    },
    {
      id: 'mac-new-lead',
      title: '“I am the new fundraising lead and took over half-finished NPR+ and Streamline accounts.”',
      repeatCount: 11,
      route: 'HYBRID',
      routeLabel: 'Add to Small-Group Training + Offer 15-Min Call',
      docRef: 'New Staff Training & Schedule',
      subject: 'Welcome to {{STATION}}, {{LEAD}} — easy catch-up plan',
      body: 'Hi {{LEAD}},\n\nWelcome to {{STATION}}! Stepping into a fundraising role in the middle of the year is a lot to juggle, and many station leads take over half-finished notes.\n\nHere is an easy way to get started without digging through old emails:\n1. I added you to our next small-group New Staff Training session (friendly walkthrough of NPR Studio, NPR+, and Streamline, with plenty of time for questions).\n2. Here is a simple 1-page setup checklist so you can see what is already done for {{STATION}} and what is still open: [Link: Streamline & NPR+ Setup Kit].\n\nSince you are settling into a new role, I would also love to do a quick 15-minute phone hello next week just to hear what matters most to your station right now. No slides, just a quick chat.\n\nWarmly,\nNetwork Philanthropy Team'
    },
    {
      id: 'mac-donor-overlap',
      title: '“We think NPR contacted one of our major donors. What happened?”',
      repeatCount: 7,
      route: 'HUMAN_CALL',
      routeLabel: 'Call Right Away + Check Permission Log',
      docRef: 'Shared Fundraising Rules (FY27)',
      subject: 'Following up right away on your donor question — {{STATION}}',
      body: 'Hi {{LEAD}},\n\nThank you for telling me right away. Local donor trust comes first, and I want to get you clear facts as quickly as possible.\n\nI have paused any outreach on our side while I check the donor record, giving history, and permission log in Salesforce. Can we get on a quick 10-minute phone call today or tomorrow morning so I can share everything I find and hear {{STATION}}’s side directly?\n\nIf we still disagree on next steps after looking at the facts together, I will write up your station’s point of view fairly for our Director to review.\n\nTalk soon,\nNetwork Philanthropy Team'
    }
  ],

  onboardingTracks: {
    collaboration: {
      label: 'Collaboration Tier',
      audience: 'For mid-size and larger stations working with NPR on joint fundraising and network funding.',
      steps: [
        { phase: 'First 30 Days', task: 'Finish the short NPR Studio fundraising intro course (45 minutes, at your own pace)', channel: 'Self-Guided' },
        { phase: 'First 30 Days', task: 'Check your NPR+ and Streamline status on the Station Deadline Tracker', channel: 'Self-Guided' },
        { phase: 'Days 31 to 60', task: 'Join a small-group Q&A on Shared Fundraising Rules and donor permission', channel: 'Group Session' },
        { phase: 'Days 31 to 60', task: 'Read the 2-page handout on optional Basic Donor Data Matching', channel: 'Self-Guided' },
        { phase: 'Days 61 to 90', task: 'Meet your regional NPR gift officer to talk about shared major donors', channel: '1-on-1 Call' },
        { phase: 'Days 61 to 90', task: 'Bookmark the NPR HQ Tour Rules and check that your station contacts are up to date', channel: 'Self-Guided' }
      ]
    },
    music: {
      label: 'Music Tier',
      audience: 'For classical, jazz, and independent music stations with small teams and loyal arts supporters.',
      steps: [
        { phase: 'First 30 Days', task: 'Watch the 20-minute "NPR+ and Streamline for Music Stations" plain-English video', channel: 'Self-Guided' },
        { phase: 'First 30 Days', task: 'Give the 1-page setup sheet to your IT or finance helper to stay on track for FY27 Q3', channel: 'Self-Guided' },
        { phase: 'Days 31 to 60', task: 'Join Music Station Office Hours (hear how other music stations talk about NPR+ and Tiny Desk)', channel: 'Group Session' },
        { phase: 'Days 31 to 60', task: 'Sign up for the Monthly Station Newsletter and promo drop reminders', channel: 'Self-Guided' },
        { phase: 'Days 61 to 90', task: 'Decide whether to try optional Basic Donor Data Matching or flag top joint music donors', channel: '1-on-1 Call' }
      ]
    },
    membership: {
      label: 'Membership Tier',
      audience: 'Often 1-to-3 person local stations that need clear, fast self-serve answers without extra meetings.',
      steps: [
        { phase: 'First 30 Days', task: 'Save the 1-page "What Your Membership Tier Includes" and "Where to Get Help" guide', channel: 'Self-Guided' },
        { phase: 'First 30 Days', task: 'Take the short NPR Studio starter lessons (broken into 15-minute parts)', channel: 'Self-Guided' },
        { phase: 'Days 31 to 60', task: 'Drop into monthly Open Office Hours (you can submit questions anonymously too)', channel: 'Group Session' },
        { phase: 'Days 61 to 90', task: 'Check whether optional Basic Donor Data Matching makes sense for your shop', channel: 'Self-Guided' }
      ]
    },
    recovery: {
      label: 'New Lead Catch-Up',
      audience: 'For brand-new fundraising leads who took over half-finished setups and want a friendly fresh start.',
      steps: [
        { phase: 'Week 1', task: 'Get a simple 1-page summary showing what your station has finished and what is still open', channel: 'Self-Guided' },
        { phase: 'Week 1', task: 'Optional 15-minute friendly welcome phone call (no pop quiz, just helpful answers)', channel: '1-on-1 Call' },
        { phase: 'Weeks 2 to 4', task: 'Fix anything tied to funding deadlines first, and leave optional items for later', channel: 'Email + Call' },
        { phase: 'Weeks 5 to 8', task: 'Join the next small group so you know a few other station leads you can email anytime', channel: 'Group Session' }
      ]
    }
  },

  cadenceEvents: [
    { id: 'cad-1', month: 'FY27 Q2 · Week 1', type: 'Newsletter', title: 'Monthly Station Fundraising Update', owner: 'Sr. Manager + Comms', focus: 'FY27 Q3 funding reminders, one plain-English guide spotlight, and upcoming promo file dates.' },
    { id: 'cad-2', month: 'FY27 Q2 · Week 2', type: 'Office Hours', title: 'Open Help Desk: Streamline & NPR+ Q&A', owner: 'Sr. Manager + Audience Revenue', focus: 'Live screen-share help and an anonymous question box for small-team questions.' },
    { id: 'cad-3', month: 'FY27 Q2 · Week 3', type: 'Group Training', title: 'New Staff Group #4: Shared Fundraising Rules Made Simple', owner: 'Sr. Manager', focus: 'Step-by-step walkthrough of donor matching, station permission rules, and HQ tour requests.' },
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
      description: 'Tools from my fundraising and nonprofit work: planning giving campaigns, sorting staff requests, and keeping donor pages up to date.'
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
  ],

  glossary: {
    'Basic Donor Data Matching': {
      title: 'Basic Donor Data Matching',
      plain: 'A safe way to compare a station’s donor list with NPR’s donor list to see who already gives to both.',
      why: 'It is optional for funding, and it helps stations spot shared major donors without risking local gifts because NPR asks permission first.'
    },
    'NPR+': {
      title: 'NPR+',
      plain: 'A thank-you perk bundle (sponsor-free podcasts and bonus episodes) that stations give to recurring supporters.',
      why: 'Collaboration and Music stations need NPR+ turned on to qualify for FY27 Q3 NPR Network funding.'
    },
    'Streamline': {
      title: 'Streamline',
      plain: 'A shared online donation tool that makes giving to a local public radio station faster and easier.',
      why: 'Finishing Streamline setup (along with NPR+) is required for eligible stations to receive FY27 Q3 NPR Network funding.'
    },
    'Affirmative Consent': {
      title: 'Clear Station Permission (Affirmative Consent)',
      plain: 'Getting an explicit "yes" from a local station before NPR reaches out to a shared mid-level or major donor.',
      why: 'No reply never counts as a "yes". Requiring clear permission protects local trust.'
    },
    'Contested Case': {
      title: 'Disagreement Case (Contested Case)',
      plain: 'A situation where a local station and NPR disagree about who should contact a shared donor or when to ask.',
      why: 'Instead of deciding alone, the Senior Manager writes a fair 1-page summary of the facts and options for the Director.'
    },
    'Collaborative Prospect': {
      title: 'Shared Major Donor (Collaborative Prospect)',
      plain: 'A generous supporter who cares deeply about both their local station and national NPR programs.',
      why: 'When a station and NPR work together nicely, the donor has a better experience and often gives more.'
    },
    'Federated Network': {
      title: 'Independent Station Network (Federated Network)',
      plain: 'A group of locally owned, independent radio stations that choose to partner with NPR rather than being run from headquarters.',
      why: 'Because stations are independent, clear communication and respect work much better than top-down orders.'
    },
    'SLA': {
      title: 'Delivery Promise (SLA)',
      plain: 'A simple promise between internal teams about when promo files, links, or answers will be ready.',
      why: 'When NPR teams deliver early, small 2-person station teams actually have time to put promos on the air.'
    }
  }
};
