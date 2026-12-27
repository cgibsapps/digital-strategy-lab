/* ==========================================================================
   NPR Network Philanthropy Station Portal — Modular Data Layer
   Synthetic station archetypes, FY27 policy rubrics, onboarding tracks,
   inbox macros, contested-case scenarios, and plain-English glossary.
   All station call letters & financials below are realistic illustrative
   archetypes built for interview demonstration (no proprietary NPR data).
   ========================================================================== */

window.NPR_PORTAL_DATA = {
  meta: {
    title: 'NPR Network Philanthropy Portal',
    subtitle: 'Collaboration, Music & Membership Tiers — Scale Systems + Human Judgment Workbench',
    fiscalTarget: 'FY27 Q2–Q3 Readiness',
    author: 'Christian Gibson',
    labHome: '/',
    nprHome: '/npr/',
    portalUrl: '/projects/npr-network-portal/'
  },

  modules: [
    {
      id: 'readiness',
      number: '01',
      shortTitle: 'Readiness Radar',
      title: 'Revenue-Distribution & Readiness Radar',
      eyebrow: 'FY27 Q3 Adoption & Benefit Protection',
      summary: 'Tracks Collaboration, Music, and Membership stations across Basic Donor Data Matching, NPR+, and Streamline—flagging benefit loss before it happens and routing nudges vs. 1:1 calls.',
      unlistedFriction: 'Small-shop capacity blindness: a 2-person Music station rarely resists Streamline on principle; they just lack an IT admin to translate policy memos into setup tickets.',
      deliverables: ['Basic Donor Data Matching pitch', 'NPR+ & Streamline FY27 Q3 completion', 'At-risk benefit early warning'],
      accent: '#C8322B',
      techRule: 'Automated 60-day readiness check & ROI explainer; human 1:1 call triggers automatically at <21 days or after 2 unanswered nudges.'
    },
    {
      id: 'resources',
      number: '02',
      shortTitle: 'Resource Hub & Inbox',
      title: 'Living Guidelines Repository & Inbox Triage',
      eyebrow: '50% Month-1 Adoption & Standardized Inbox',
      summary: 'Task-first station library with FY27 verification stamps, usage telemetry, and an inbox macro builder that turns repeated station emails into durable self-serve answers.',
      unlistedFriction: 'Version drift in local folders: busy Development Leads download a 2024 PDF once and rely on outdated rules until a donor dispute erupts.',
      deliverables: ['50% station access in Month 1', 'Collaborative Fundraising Guidelines updates', 'Standardized Network Philanthropy inbox'],
      accent: '#235789',
      techRule: 'Standardized macro + verified doc link for policy/how-to questions; live call only when local edge cases or donor trust are at stake.'
    },
    {
      id: 'onboarding',
      number: '03',
      shortTitle: 'Cohort Launchpad',
      title: 'Cohort Onboarding, NPR Studio & Internal SLAs',
      eyebrow: 'FY27 Q2 Cadence & Cross-Team Accountability',
      summary: '30-60-90 cohort syllabi by tier, an FY27 Q2 webinar/office-hour/newsletter calendar, and an SLA tracker holding Digital Fundraising, Audio Promos, and Comms to station-friendly lead times.',
      unlistedFriction: 'The "missed the memo" cliff: new Dev Leads inherit half-finished NPR+ setups and feel too embarrassed to ask basic questions in a crowded webinar.',
      deliverables: ['Cohort onboarding at scale', 'NPR Studio fundraiser onboarding', 'FY27 Q2 office hours & SLA tracking'],
      accent: '#1F6E58',
      techRule: 'Cohort tracks, recordings, and asynchronous checklists handle baseline onboarding; 15-min human welcome reserved for leadership transitions or merged shops.'
    },
    {
      id: 'tours',
      number: '04',
      shortTitle: 'HQ Tour Scorer',
      title: 'NPR HQ Donor Tour Policy & Stewardship Log',
      eyebrow: 'Transparent Prioritization & Outcome Tracking',
      summary: 'Documented intake rubric weighing station tier, collaborative prospect value, and host capacity—generating fair approvals, graceful alternatives, and 30/90-day solicitation logs.',
      unlistedFriction: 'VIP access politics: without an open, documented rubric, saying "not this date" to a loyal Membership station feels personal instead of mission-driven.',
      deliverables: ['Tier + prospect-value HQ tour policy', 'Business-rationale intake system', 'Post-tour solicitation outcome logging'],
      accent: '#B45309',
      techRule: 'Policy rubric scores intake and drafts clear rationales automatically; human alignment call runs pre-tour and 30/90 days post-tour for collaborative prospects.'
    },
    {
      id: 'consent',
      number: '05',
      shortTitle: 'Consent & Case Briefs',
      title: 'Donor-Match Affirmative Consent & Director Briefs',
      eyebrow: 'Zero-Poaching Trust Gate & Escalation Packets',
      summary: 'Hard-stop affirmative consent workflow for matched mid/major prospects, multi-station overlap coordination, and a 1-page Director packet builder for contested cases.',
      unlistedFriction: 'Fear of national poaching: stations worry national major-gift outreach will cannibalize local renewals unless consent receipts and joint stewardship credit are unmistakable.',
      deliverables: ['Affirmative consent before NPR acts', 'Multi-station overlap & joint cultivation', 'Director-ready contested-case packets'],
      accent: '#6D3B7D',
      techRule: 'Zero automation on persuasion here—systems enforce the consent lock and assemble facts, while humans own consent calls and the Director adjudicates contested cases.'
    },
    {
      id: 'council',
      number: '06',
      shortTitle: 'Council & Pulse',
      title: 'Advisory Council Hub & Network Intelligence',
      eyebrow: 'Co-Chair Partnership & Quiet-Station Equity',
      summary: 'Balances Collaborative Philanthropy Advisory Council feedback against anonymized inbox/CRM signals from smaller stations, plus builds co-chair agendas and CRM continuity logs.',
      unlistedFriction: 'Loudest-room bias: volunteer councils naturally over-represent better-staffed stations; pairing council notes with quiet-station ticket clusters protects Music & Membership voices.',
      deliverables: ['Advisory Council co-chair management', 'CRM continuity & internal SME briefs', 'Conference & network forum synthesis'],
      accent: '#0F6B75',
      techRule: 'Automated clustering spots systemic patterns across hundreds of stations; human co-chair prep and internal advocacy translate those signals into policy improvements.'
    }
  ],

  decisionGateScenarios: [
    {
      id: 'dg-tier-benefits',
      label: 'Station asks what benefits come with Music Tier in FY27',
      category: 'Comprehension & Eligibility',
      route: 'TECH_FIRST',
      routeLabel: 'Use Systems / Tech First',
      why: 'High-volume, repeatable clarity question. Answer with a warm standardized inbox macro + direct link to the FY27 Verified Tier Guide so the station can bookmark it and share internally.',
      humanTrigger: 'Switch to a 15-min call only if the lead is brand-new and navigating a multi-station merger.',
      moduleId: 'resources'
    },
    {
      id: 'dg-revenue-cliff',
      label: 'Collaboration station is 18 days from losing NPR Network revenue distribution',
      category: 'Benefit At Risk',
      route: 'HUMAN_CALL',
      routeLabel: 'Make the 1:1 Human Call Now',
      why: 'Two automated nudges went unanswered and real operating dollars are on the line. A warm 10-minute phone call uncovers whether an IT bottleneck or staff vacancy is blocking Streamline.',
      humanTrigger: 'Log the call in Salesforce/CRM immediately and send a 3-step plain-English follow-up checklist.',
      moduleId: 'readiness'
    },
    {
      id: 'dg-data-matching',
      label: 'Membership station wonders why to join Basic Donor Data Matching if optional',
      category: 'Voluntary Adoption',
      route: 'HYBRID',
      routeLabel: 'Systems First -> Targeted Call for High-Upside',
      why: 'Start with a clear peer case snapshot + interactive lift estimator showing zero cannibalization. Follow up 1:1 with top-opportunity Music and Collaboration stations that still hesitate.',
      humanTrigger: 'Prioritize live outreach by collaborative fundraising upside rather than spreading calls evenly.',
      moduleId: 'readiness'
    },
    {
      id: 'dg-major-overlap',
      label: 'Major donor ($25k+) matches NPR Network + two neighboring stations',
      category: 'Donor Trust & Overlap',
      route: 'HUMAN_CALL',
      routeLabel: 'Mandatory Human Outreach (Consent Locked)',
      why: 'Never automate major-donor coordination. Keep NPR outreach hard-locked until both stations confirm their relationship, give affirmative consent, and agree on joint cultivation roles.',
      humanTrigger: 'If stations disagree on lead stewardship, stop negotiating unilaterally and build a Director Contested-Case Packet.',
      moduleId: 'consent'
    },
    {
      id: 'dg-contested-case',
      label: 'Station objects to NPR approaching a legacy sustainer matched at major level',
      category: 'Contested Case',
      route: 'DIRECTOR_PACKET',
      routeLabel: 'Prepare Director Brief (Do Not Adjudicate)',
      why: 'The role explicitly prepares contested cases for the Director—verified facts, the station’s fair position, and 3 clear options—rather than adjudicating them solo.',
      humanTrigger: 'Speak with the station lead first so their perspective is represented accurately in the 1-page packet.',
      moduleId: 'consent'
    },
    {
      id: 'dg-hq-tour',
      label: 'Membership station requests an NPR HQ tour for a $5k annual donor next month',
      category: 'Scarce Resource Policy',
      route: 'TECH_FIRST',
      routeLabel: 'Policy Rubric + Warm Alternative Note',
      why: 'Run the transparent HQ Tour Priority Rubric (tier + collaborative prospect value + host availability). Document the rationale and offer a high-touch virtual studio briefing if HQ slots are full.',
      humanTrigger: 'Call the station lead if a donor has high multi-year collaborative upside not reflected in their last gift.',
      moduleId: 'tours'
    }
  ],

  stations: [
    {
      id: 'wblu',
      callLetters: 'WBLU-FM',
      name: 'Blue Ridge Public Radio (Archetype)',
      market: 'Appalachian Regional • Small Market',
      tier: 'Collaboration',
      devLead: 'Maya Lin-Torres',
      staffSize: '3-person dev shop',
      daysToDeadline: 16,
      nudgesSent: 2,
      revenueAtStake: 42000,
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: false,
        donorMatching: false
      },
      unlistedFriction: 'Dev Director just returned from family leave; Streamline billing handoff is stuck waiting on a university licensee finance signature.',
      collabUpside: 'High — 14 matched mid-level prospects in regional university corridor.',
      lastContact: '12 days ago (Automated Nudge #2 — unopened)'
    },
    {
      id: 'ksnd',
      callLetters: 'KSND-FM',
      name: 'Sonoran Desert Classical & Jazz (Archetype)',
      market: 'Southwest Metro • Music Format',
      tier: 'Music',
      devLead: 'Devon Brooks',
      staffSize: '2-person dev shop (shares ops with GM)',
      daysToDeadline: 19,
      nudgesSent: 2,
      revenueAtStake: 28500,
      checklist: {
        tierBriefed: true,
        nprPlus: false,
        streamline: false,
        donorMatching: false
      },
      unlistedFriction: 'Assumed NPR+ only helps all-news stations and hesitated to spend pledge-drive airtime explaining podcast perks to classical listeners.',
      collabUpside: 'Medium-High — strong arts patron base interested in Tiny Desk & music journalism.',
      lastContact: '9 days ago (Automated Nudge #2 — clicked FAQ, no form)'
    },
    {
      id: 'wgrd',
      callLetters: 'WGRD-FM',
      name: 'Great Lakes Public Media (Archetype)',
      market: 'Midwest Mid-Size • News/Music Dual',
      tier: 'Collaboration',
      devLead: 'Hannah Kowalski',
      staffSize: '5-person dev team',
      daysToDeadline: 48,
      nudgesSent: 1,
      revenueAtStake: 64000,
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: true,
        donorMatching: false
      },
      unlistedFriction: 'Board treasurer raised privacy questions about voluntary Basic Donor Data Matching—needs plain-English one-pager showing opt-in consent protections.',
      collabUpside: 'Very High — 38 suspected overlapping major-gift households.',
      lastContact: '6 days ago (Attended Q2 Office Hours)'
    },
    {
      id: 'kpln',
      callLetters: 'KPLN-FM',
      name: 'High Plains Community Radio (Archetype)',
      market: 'Rural Mountain West • Community Licensee',
      tier: 'Membership',
      devLead: 'Samir Patel (New — Day 24)',
      staffSize: '1.5 FTE (wears membership + underwriting hats)',
      daysToDeadline: 52,
      nudgesSent: 1,
      revenueAtStake: 0,
      checklist: {
        tierBriefed: false,
        nprPlus: false,
        streamline: true,
        donorMatching: false
      },
      unlistedFriction: 'Inherited a messy spreadsheet from predecessor; unsure what Membership Tier even includes and shy about asking basic questions in large webinars.',
      collabUpside: 'Low-Medium — high satisfaction impact if given clear self-serve onboarding.',
      lastContact: '14 days ago (Enrolled in Cohort 4)'
    },
    {
      id: 'wbay',
      callLetters: 'WBAY-FM',
      name: 'Chesapeake Sounds Public Music (Archetype)',
      market: 'Mid-Atlantic Coastal • AAA Music',
      tier: 'Music',
      devLead: 'Elena Vasquez',
      staffSize: '4-person dev team',
      daysToDeadline: 63,
      nudgesSent: 0,
      revenueAtStake: 35000,
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: true,
        donorMatching: true
      },
      unlistedFriction: 'Model adopter—great candidate to co-share a 3-minute peer story on why Music stations benefit from NPR+ and Basic Donor Data Matching.',
      collabUpside: 'High — active Tiny Desk donor cultivation prospect ($75k potential).',
      lastContact: '3 days ago (Submitted HQ Tour Inquiry)'
    },
    {
      id: 'kcas',
      callLetters: 'KCAS-FM',
      name: 'Cascade Valley News & Arts (Archetype)',
      market: 'Pacific Northwest • University Licensee',
      tier: 'Collaboration',
      devLead: 'Marcus Vance',
      staffSize: '4-person dev team',
      daysToDeadline: 34,
      nudgesSent: 1,
      revenueAtStake: 51000,
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: false,
        donorMatching: true
      },
      unlistedFriction: 'Waiting on updated audio promo assets from NPR Comms to launch Streamline spring messaging; worried about missing FY27 Q3 window.',
      collabUpside: 'High — joint climate reporting fund prospect in early talks.',
      lastContact: '5 days ago (Inbox ticket #412)'
    },
    {
      id: 'wptc',
      callLetters: 'WPTC-FM',
      name: 'Piedmont Public Radio (Archetype)',
      market: 'Southeast Growing Metro • News/Talk',
      tier: 'Collaboration',
      devLead: 'Rachel Osei',
      staffSize: '6-person dev team',
      daysToDeadline: 71,
      nudgesSent: 0,
      revenueAtStake: 58000,
      checklist: {
        tierBriefed: true,
        nprPlus: true,
        streamline: true,
        donorMatching: true
      },
      unlistedFriction: 'Strong partner, but recently expressed concern about a matched $35k donor who also listens to a neighboring metro station.',
      collabUpside: 'Very High — co-chair prospect for Advisory Council working group.',
      lastContact: 'Yesterday (Consent confirmation call)'
    },
    {
      id: 'krio',
      callLetters: 'KRIO-FM',
      name: 'Rio Grande Bilingual Radio (Archetype)',
      market: 'Borderland Regional • Community Licensee',
      tier: 'Membership',
      devLead: 'Carlos Mendoza',
      staffSize: '2-person dev shop',
      daysToDeadline: 26,
      nudgesSent: 1,
      revenueAtStake: 0,
      checklist: {
        tierBriefed: false,
        nprPlus: false,
        streamline: false,
        donorMatching: false
      },
      unlistedFriction: 'Rarely attends DC conferences or councils; needs concise quarterly digests and bilingual donor-matching explainer without jargon.',
      collabUpside: 'Medium — strong foundation interest in bilingual local journalism.',
      lastContact: '18 days ago (Newsletter opened — clicked Guidelines)'
    }
  ],

  repositoryItems: [
    {
      id: 'res-guidelines',
      title: 'Collaborative Fundraising Guidelines (FY27 Plain-English Edition)',
      taskGroup: 'overlap',
      taskLabel: 'Donor Overlap & Guidelines',
      tiers: ['Collaboration', 'Music', 'Membership'],
      verifiedDate: 'Verified FY27 Q1',
      status: 'current',
      stationAdoptionPct: 68,
      monthlyOpens: 142,
      summary: 'Exact rules for matched prospects, affirmative consent before outreach, multi-station overlap, and credit sharing—rewritten in plain English with 4 real-world examples.',
      keyTakeaway: 'NPR never acts on a matched mid/major donor without documented affirmative station consent first.'
    },
    {
      id: 'res-tier-benefits',
      title: 'What Your Tier Includes: Side-by-Side Benefits & Eligibility Matrix',
      taskGroup: 'claim',
      taskLabel: 'Claim a Tier Benefit',
      tiers: ['Collaboration', 'Music', 'Membership'],
      verifiedDate: 'Verified FY27 Q1',
      status: 'current',
      stationAdoptionPct: 74,
      monthlyOpens: 189,
      summary: 'One-page breakdown showing every fundraising benefit, revenue-distribution requirement, and support channel for Collaboration, Music, and Membership stations.',
      keyTakeaway: 'Clarifies what is required for FY27 Q3 revenue distribution (NPR+ & Streamline) vs. optional high-upside programs (Basic Donor Data Matching).'
    },
    {
      id: 'res-matching-case',
      title: 'Why Join Basic Donor Data Matching (Even Though It’s Optional)',
      taskGroup: 'claim',
      taskLabel: 'Claim a Tier Benefit',
      tiers: ['Collaboration', 'Music', 'Membership'],
      verifiedDate: 'Verified FY27 Q1',
      status: 'current',
      stationAdoptionPct: 54,
      monthlyOpens: 96,
      summary: 'Board-ready 2-page explainer addressing donor privacy, zero local cannibalization, and how small shops uncover collaborative major prospects they already share.',
      keyTakeaway: 'Includes a copy-paste FAQ paragraph Development Leads can forward straight to skeptical station boards.'
    },
    {
      id: 'res-streamline-kit',
      title: 'Streamline & NPR+ Fast-Track Kit for 1-to-3 Person Shops',
      taskGroup: 'setup',
      taskLabel: 'NPR+ & Streamline Setup',
      tiers: ['Collaboration', 'Music'],
      verifiedDate: 'Verified FY27 Q1',
      status: 'current',
      stationAdoptionPct: 61,
      monthlyOpens: 121,
      summary: 'Step-by-step IT & finance handoff checklist so a non-technical Development Lead can hand 1 page to their university finance office or web vendor and finish in 2 weeks.',
      keyTakeaway: 'Eliminates the #1 delay on FY27 Q3 revenue distribution readiness: translating policy memos into IT tickets.'
    },
    {
      id: 'res-tour-policy',
      title: 'NPR HQ Donor Tour Policy & Request Checklist',
      taskGroup: 'claim',
      taskLabel: 'Claim a Tier Benefit',
      tiers: ['Collaboration', 'Music', 'Membership'],
      verifiedDate: 'Updated for FY27',
      status: 'current',
      stationAdoptionPct: 49,
      monthlyOpens: 78,
      summary: 'Transparent scoring guide explaining how HQ tour slots balance station tier, collaborative prospect value, and host capacity—plus high-touch virtual alternatives.',
      keyTakeaway: 'Sets clear expectations 4–6 weeks out so stations never promise a donor a studio date before internal clearance.'
    },
    {
      id: 'res-broken-triage',
      title: 'Something Isn’t Working? 3-Minute Escalation & Ticket Routing Map',
      taskGroup: 'broken',
      taskLabel: 'Something Isn’t Working',
      tiers: ['Collaboration', 'Music', 'Membership'],
      verifiedDate: 'Needs Q2 Refresh',
      status: 'needs-refresh',
      stationAdoptionPct: 37,
      monthlyOpens: 64,
      summary: 'Routes NPR+ feed errors, Streamline payout discrepancies, promo-asset delays, and CRM match questions straight to the right owner with SLA response times.',
      keyTakeaway: 'Low open rate signals stations are emailing the shared inbox directly instead of finding this map—flagged for newsletter spotlight.'
    }
  ],

  inboxMacros: [
    {
      id: 'mac-optional-match',
      title: '“Is Basic Donor Data Matching required for our revenue distribution?”',
      repeatCount: 19,
      route: 'TECH_FIRST',
      routeLabel: 'Send Standardized Macro + One-Pager',
      docRef: 'Why Join Basic Donor Data Matching',
      subject: 'Quick clarity on Basic Donor Data Matching + FY27 Q3 checklist for {{STATION}}',
      body: 'Hi {{LEAD}},\n\nShort answer first: Basic Donor Data Matching is completely optional—it is NOT required to receive your FY27 Q3 NPR Network revenue distribution (only NPR+ and Streamline participation are required for eligible Collaboration and Music stations).\n\nThat said, we still recommend it when your team has bandwidth for two practical reasons:\n1. Zero surprise outreach: NPR never contacts a matched mid/major donor without your station’s affirmative consent first.\n2. Hidden collaborative upside: stations your size often discover 10–25 shared prospects where joint cultivation lifts both local and network giving.\n\nHere is our 2-page plain-English board explainer (verified for FY27): [Link: Why Join Basic Donor Data Matching].\n\nNo pressure at all—if your board or GM wants a quick 10-minute walkthrough, just reply with two times next week.\n\nWarmly,\nNetwork Philanthropy Team'
    },
    {
      id: 'mac-missing-assets',
      title: '“Where are the coordinated audio promos / digital fundraising assets?”',
      repeatCount: 14,
      route: 'TECH_FIRST',
      routeLabel: 'Send Macro + Check Internal SLA Board',
      docRef: 'FY27 Q2 Asset Calendar',
      subject: 'Coordinated fundraising assets & drop dates for {{STATION}}',
      body: 'Hi {{LEAD}},\n\nThanks for flagging this—I know how tight local traffic and pledge scheduling get when promo dates slip.\n\nThe current coordinated digital fundraising and audio promo toolkit is live here: [Link: Shared Repository — FY27 Coordinated Assets]. The next scheduled drop from Digital Fundraising and Audio Promos is locked for the 1st Tuesday of next month so your team has a full 14-day local scheduling cushion.\n\nIf a specific audio spot or tracking link is missing for {{STATION}}, reply with the campaign name and I will escalate directly with our internal Audio Promos lead today.\n\nBest,\nNetwork Philanthropy Team'
    },
    {
      id: 'mac-new-lead',
      title: '“I’m the new Dev Lead and inherited a half-finished NPR+ / Streamline setup.”',
      repeatCount: 11,
      route: 'HYBRID',
      routeLabel: 'Enroll in Cohort + Offer 15-Min Welcome Call',
      docRef: 'Cohort Onboarding & NPR Studio Launchpad',
      subject: 'Welcome to the Network, {{LEAD}} — easy catch-up plan for {{STATION}}',
      body: 'Hi {{LEAD}},\n\nFirst, welcome to {{STATION}} and to the public media development community! Stepping into a role mid-cycle is a lot, and you are definitely not the first person to inherit half-finished notes.\n\nTo save you hours of digging:\n1. I’ve added you to our next small-group Cohort Onboarding session (zero judgment, practical walkthrough of NPR Studio, NPR+, and Streamline).\n2. Here is our 1-page "Inherited Setup Recovery" checklist so you can see exactly where {{STATION}} stands today: [Link: Streamline & NPR+ Fast-Track Kit].\n\nSince you’re navigating a transition, I’d also love to grab a quick 15-minute 1:1 hello next week just to hear your local priorities—no slide deck, just listening.\n\nWarmly,\nNetwork Philanthropy Team'
    },
    {
      id: 'mac-donor-overlap',
      title: '“We think NPR contacted one of our major donors—what happened?”',
      repeatCount: 7,
      route: 'HUMAN_CALL',
      routeLabel: 'Pick Up the Phone Immediately + Audit Consent Log',
      docRef: 'Collaborative Fundraising Guidelines (FY27)',
      subject: 'Following up immediately on your donor inquiry — {{STATION}}',
      body: 'Hi {{LEAD}},\n\nThank you for bringing this straight to me—local donor trust is foundational to everything we do, and I want to get you exact answers quickly.\n\nI have paused any pending outreach on our side while I verify the match record, giving history, and consent log in our CRM. Can we connect by phone for 10 minutes today or tomorrow morning so I can walk through every fact transparently and hear {{STATION}}’s perspective firsthand?\n\nIf there is a genuine disagreement on next steps after we review the record, I will document your station’s position accurately in a Director review brief rather than letting it sit in limbo.\n\nTalk soon,\nNetwork Philanthropy Team'
    }
  ],

  onboardingTracks: {
    collaboration: {
      label: 'Collaboration Tier Lead',
      audience: 'Mid-to-large multi-platform stations partnering on joint philanthropy & revenue distributions.',
      steps: [
        { phase: 'Days 1–30', task: 'Complete NPR Studio Fundraiser Orientation (45-min self-paced module)', channel: 'Self-Serve Tech' },
        { phase: 'Days 1–30', task: 'Verify NPR+ & Streamline revenue-distribution status on Readiness Radar', channel: 'Self-Serve Tech' },
        { phase: 'Days 31–60', task: 'Join Cohort Roundtable on Collaborative Fundraising Guidelines & Consent Rules', channel: 'Cohort Live' },
        { phase: 'Days 31–60', task: 'Review Basic Donor Data Matching board one-pager & run lift estimate', channel: 'Self-Serve Tech' },
        { phase: 'Days 61–90', task: 'Meet regional NPR Gift Officer for joint mid/major prospect mapping', channel: 'Targeted 1:1' },
        { phase: 'Days 61–90', task: 'Bookmark HQ Tour Policy & log primary station contacts in CRM', channel: 'Self-Serve Tech' }
      ]
    },
    music: {
      label: 'Music Tier Lead',
      audience: 'Classical, jazz, and AAA public music stations balancing small teams with high arts-patron affinity.',
      steps: [
        { phase: 'Days 1–30', task: 'Watch 20-min "NPR+ & Streamline for Music Stations" plain-English primer', channel: 'Self-Serve Tech' },
        { phase: 'Days 1–30', task: 'Hand 1-page IT/Finance ticket kit to licensee ops to clear FY27 Q3 eligibility', channel: 'Self-Serve Tech' },
        { phase: 'Days 31–60', task: 'Attend Music-Peer Office Hours (Tiny Desk, arts sponsorships & donor matching)', channel: 'Cohort Live' },
        { phase: 'Days 31–60', task: 'Subscribe to Monthly Station Philanthropy Digest + coordinated promo alerts', channel: 'Self-Serve Tech' },
        { phase: 'Days 61–90', task: 'Opt into Basic Donor Data Matching or flag top 3 collaborative music prospects', channel: 'Targeted 1:1' }
      ]
    },
    membership: {
      label: 'Membership Tier Lead',
      audience: 'Often 1-to-3 person local shops where satisfaction depends on zero-friction self-service.',
      steps: [
        { phase: 'Days 1–30', task: 'Download 1-page Membership Tier Benefits & "Who to Call When Stuck" card', channel: 'Self-Serve Tech' },
        { phase: 'Days 1–30', task: 'Complete NPR Studio Essentials (bite-sized 15-min chapters for busy solo leads)', channel: 'Self-Serve Tech' },
        { phase: 'Days 31–60', task: 'Drop into monthly Open Office Hours (anonymous Q&A box enabled)', channel: 'Cohort Live' },
        { phase: 'Days 61–90', task: 'Run optional Basic Donor Data Matching check + verify station directory contacts', channel: 'Self-Serve Tech' }
      ]
    },
    recovery: {
      label: 'Inherited-Mess Recovery (New Lead)',
      audience: 'Unlisted real-world reality: new Dev Leads who inherited incomplete setups and need a judgment-free reset.',
      steps: [
        { phase: 'Week 1', task: 'Request a 1-page "Current State Snapshot" (what is active vs. missing—no jargon)', channel: 'Self-Serve Tech' },
        { phase: 'Week 1', task: 'Optional 15-min friendly 1:1 welcome call (zero quiz, pure triage)', channel: 'Targeted 1:1' },
        { phase: 'Weeks 2–4', task: 'Clear any revenue-distribution blockers first before tackling optional programs', channel: 'Hybrid Support' },
        { phase: 'Weeks 5–8', task: 'Plug into next peer cohort so you have 3 neighboring station leads on speed dial', channel: 'Cohort Live' }
      ]
    }
  },

  cadenceEvents: [
    { id: 'cad-1', month: 'FY27 Q2 • Week 1', type: 'Newsletter', title: 'Monthly Network Philanthropy Digest', owner: 'Sr. Manager + Comms', focus: 'FY27 Q3 revenue-distribution countdown, 1 verified guide highlight, upcoming asset drop dates.' },
    { id: 'cad-2', month: 'FY27 Q2 • Week 2', type: 'Office Hours', title: 'Open Office Hours: Streamline & NPR+ Unblocker', owner: 'Sr. Manager + Audience Revenue', focus: 'Live screen-share troubleshooting + anonymous Q&A box for small-shop questions.' },
    { id: 'cad-3', month: 'FY27 Q2 • Week 3', type: 'Cohort Session', title: 'NPR Studio Cohort #4: Collaborative Guidelines in Practice', owner: 'Sr. Manager', focus: 'Interactive walkthrough of donor matching, affirmative consent, and HQ tour intake.' },
    { id: 'cad-4', month: 'FY27 Q2 • Week 4', type: 'Roundtable', title: 'Music Tier Peer Exchange: Selling NPR+ to Music Listeners', owner: 'Sr. Manager + Peer Host (WBAY)', focus: 'Peer-led examples showing how classical/jazz stations position network perks without losing local voice.' }
  ],

  internalSlas: [
    { id: 'sla-1', team: 'Digital Fundraising', asset: 'Spring Coordinated Giving Toolkit & UTM Links', dueDate: '14 days before campaign', cushion: '14-day station lead time', status: 'on-track', owner: 'Digital Fundraising Lead' },
    { id: 'sla-2', team: 'Audio Promos', asset: 'NPR+ & Streamline 30-Second Customizable Station Spots', dueDate: '21 days before pledge drive', cushion: '21-day traffic window', status: 'at-risk', owner: 'Audio Promos Producer' },
    { id: 'sla-3', team: 'Communications', asset: 'FY27 Q3 Revenue-Distribution Station Announcement Copy', dueDate: '30 days before deadline', cushion: '30-day board/GM review', status: 'needs-nudge', owner: 'Station Comms Partner' },
    { id: 'sla-4', team: 'Member Partnership', asset: 'Updated Tier Roster & New Dev Lead Transition Feed', dueDate: '1st Monday monthly', cushion: 'Feeds Cohort invites', status: 'on-track', owner: 'Member Partnership Ops' }
  ],

  sampleTours: [
    {
      id: 'tour-1',
      station: 'WBAY-FM (Chesapeake Sounds)',
      tier: 'Music',
      prospectName: 'Dr. & Mrs. Sterling (Tiny Desk / Music Journalism Prospect)',
      prospectValue: 75000,
      stage: 'Active Joint Cultivation',
      hostAvailability: 'Available',
      rationale: 'Station GM and NPR Gift Officer co-cultivating a 3-year $75k music journalism gift; donors traveling to DC for Kennedy Center weekend.',
      score: 88,
      decision: 'Priority Fast-Track',
      loggedOutcome: 'Tour completed — joint $75k proposal scheduled for Q3.'
    },
    {
      id: 'tour-2',
      station: 'WGRD-FM (Great Lakes Public Media)',
      tier: 'Collaboration',
      prospectName: 'Midwest Civic Foundation Program Officer',
      prospectValue: 160000,
      stage: 'Pre-Solicitation Briefing',
      hostAvailability: 'Tight — Needs 3 Weeks',
      rationale: 'Collaborative regional reporting desk grant; HQ newsroom conversation unlocks multi-station match.',
      score: 94,
      decision: 'Priority Fast-Track',
      loggedOutcome: 'Pre-tour alignment call booked with NPR Gift Officer & Station Dev Lead.'
    },
    {
      id: 'tour-3',
      station: 'KPLN-FM (High Plains Community Radio)',
      tier: 'Membership',
      prospectName: 'Longtime Annual Sustainer Family ($1,800/yr)',
      prospectValue: 5000,
      stage: 'General Stewardship',
      hostAvailability: 'Tight — Needs 3 Weeks',
      rationale: 'Beloved local sustainer visiting DC with grandchildren; no collaborative major solicitation planned.',
      score: 41,
      decision: 'Graceful Alternative (Virtual Studio Briefing / Public Tour)',
      loggedOutcome: 'Sent warm policy note + booked private Zoom Q&A with DC reporter; station thrilled.'
    }
  ],

  consentCases: [
    {
      id: 'case-multi-overlap',
      title: 'Two-Station Commuter Overlap ($35k Major Prospect)',
      donorLabel: 'Household #M-4821 (Lives in WPTC market, weekend home in WBLU footprint)',
      tier: 'Collaboration',
      stationsInvolved: 'WPTC-FM (Piedmont) + WBLU-FM (Blue Ridge)',
      givingHistory: 'WPTC: $5,000/yr for 6 yrs · WBLU: $1,200/yr for 3 yrs · NPR Direct: $2,500 one-time gift.',
      stationPosition: 'WPTC-FM views the household as a core capital-campaign prospect and worries parallel NPR outreach will dilute their spring ask. WBLU-FM is open to joint stewardship if credited.',
      donorSignal: 'Donor recently attended an NPR live event and explicitly asked about supporting collaborative investigative journalism across the Southeast.',
      isContested: true,
      consentChecks: { relationshipConfirmed: true, affirmativeConsent: false, multiStationAligned: false, jointCreditLogged: false },
      options: [
        'Option A (Joint Cultivation): WPTC-FM leads the spring relationship with an NPR Gift Officer joining a single co-branded briefing; WBLU-FM receives stewardship acknowledgment.',
        'Option B (Defer 6 Months): Pause NPR Network solicitation until WPTC-FM completes its spring ask, then revisit collaborative investigative pitch in FY27 Q4.',
        'Option C (Station-Led Solo): Respect WPTC-FM’s sole lead status on this cycle; log donor interest in collaborative reporting for future station-initiated referral.'
      ],
      recommendedNext: 'Escalate this 1-page factual packet to the Director of Network Philanthropy for adjudication—do not act on the match or adjudicate unilaterally.'
    },
    {
      id: 'case-music-joint',
      title: 'Collaborative Music Prospect — Clean Consent Path ($75k)',
      donorLabel: 'Household #M-7714 (Arts Patron & Tiny Desk Enthusiast)',
      tier: 'Music',
      stationsInvolved: 'WBAY-FM (Chesapeake Sounds)',
      givingHistory: 'WBAY: $10,000/yr for 4 yrs · NPR Direct: $5,000 annual gift to Music Desk.',
      stationPosition: 'WBAY-FM Dev Lead welcomes a joint solicitation pairing local music programming with NPR Music Desk access—provided WBAY stays co-lead on stewardship.',
      donorSignal: 'High affinity for live music discovery; explicitly asked how local stations and NPR Music collaborate.',
      isContested: false,
      consentChecks: { relationshipConfirmed: true, affirmativeConsent: true, multiStationAligned: true, jointCreditLogged: true },
      options: [
        'Option A (Proceed to Joint Plan): Connect NPR Gift Officer directly with Elena Vasquez (WBAY) to draft a 50/50 collaborative proposal and schedule HQ tour.',
        'Option B (Stewardship First): Host HQ tour first as pure gratitude, then follow up 30 days later with a joint ask.'
      ],
      recommendedNext: 'All affirmative consent gates cleared—connect NPR Gift Officer with WBAY Dev Lead and log joint cultivation milestones in CRM.'
    },
    {
      id: 'case-legacy-dispute',
      title: 'Contested Legacy Sustainer — Local Cannibalization Fear ($20k)',
      donorLabel: 'Household #M-3109 (18-Year Station Sustainer, Recent $15k DAF Gift)',
      tier: 'Collaboration',
      stationsInvolved: 'WGRD-FM (Great Lakes Public Media)',
      givingHistory: 'WGRD: $1,500/yr × 18 yrs · Recent $15k Donor-Advised Fund gift split between NPR and WGRD.',
      stationPosition: 'WGRD-FM is concerned that national major-gift cultivation right before their annual endowment push could split a longtime loyalist’s capacity.',
      donorSignal: 'First major DAF gift signals newfound philanthropic capacity beyond standard membership level.',
      isContested: true,
      consentChecks: { relationshipConfirmed: true, affirmativeConsent: false, multiStationAligned: true, jointCreditLogged: false },
      options: [
        'Option A (Respect Local Window): Hold NPR outreach for 90 days through WGRD’s endowment close, then propose a joint stewardship call.',
        'Option B (Co-Signed Thank You Only): Send a joint NPR + WGRD gratitude note with zero ask to build trust before any solicitation.',
        'Option C (Director-to-GM Alignment Call): Director of Network Philanthropy speaks directly with WGRD GM to clarify collaborative guidelines.'
      ],
      recommendedNext: 'Prepare this objective brief for Director review so WGRD’s legitimate local stewardship concern is respected transparently.'
    }
  ],

  councilThemes: [
    {
      id: 'th-1',
      theme: 'Streamline & NPR+ Technical Friction at 1–3 Person Shops',
      councilMentions: 2,
      quietInboxMentions: 27,
      blindSpot: true,
      affectedTiers: ['Music', 'Membership', 'Small Collaboration'],
      summary: 'Barely raised on the Advisory Council (mostly staffed by larger shops), yet accounts for 38% of inbox tickets from small stations struggling with licensee finance handoffs.',
      actionProposal: 'Ship the 1-page "Finance/IT Handoff Ticket" inside the FY27 Q2 digest and dedicate Week 2 Office Hours to live troubleshooting.'
    },
    {
      id: 'th-2',
      theme: 'Lead-Time Cushion on Coordinated Audio Promos',
      councilMentions: 9,
      quietInboxMentions: 18,
      blindSpot: false,
      affectedTiers: ['Collaboration', 'Music'],
      summary: 'Strong consensus across both council voices and inbox logs: when coordinated audio spots arrive <10 days before pledge drives, local traffic teams can’t slot them.',
      actionProposal: 'Lock a 21-day SLA with Audio Promos and publish firm drop dates at the top of every monthly newsletter.'
    },
    {
      id: 'th-3',
      theme: 'Plain-English Proof That Donor Matching Won’t Poach Local Donors',
      councilMentions: 6,
      quietInboxMentions: 15,
      blindSpot: false,
      affectedTiers: ['Collaboration', 'Music', 'Membership'],
      summary: 'Development Leads understand the rules, but their local Boards and GMs still ask skeptical questions about national overlap.',
      actionProposal: 'Publish a 1-page "Forward-to-Your-Board" Consent Guarantee with concrete joint-stewardship stories from peer stations.'
    },
    {
      id: 'th-4',
      theme: 'Music Tier Identity Inside News-Heavy Network Communications',
      councilMentions: 1,
      quietInboxMentions: 19,
      blindSpot: true,
      affectedTiers: ['Music'],
      summary: 'Quiet-station signal: Music station Dev Leads stop opening general network emails when the first three headlines only reference newsroom programming.',
      actionProposal: 'Add a dedicated "Music Tier Corner" block to every monthly digest and co-host a Music-only peer roundtable in FY27 Q2.'
    }
  ],

  crmLogs: [
    { date: '2026-12-22', station: 'WBLU-FM', tier: 'Collaboration', channel: '1:1 Phone Call', mode: 'Human Call', summary: 'Uncovered university finance signature bottleneck on Streamline; sent 1-page handoff PDF.', owner: 'Sr. Manager' },
    { date: '2026-12-20', station: 'WBAY-FM', tier: 'Music', channel: 'HQ Tour Intake', mode: 'Policy + Call', summary: 'Scored $75k Tiny Desk prospect (88/100 Fast-Track); connected Elena Vasquez with NPR Gift Officer.', owner: 'Sr. Manager' },
    { date: '2026-12-18', station: 'KPLN-FM', tier: 'Membership', channel: 'Cohort #4', mode: 'System / Cohort', summary: 'New Dev Lead Samir Patel joined Inherited-Mess Recovery track; booked optional 15-min hello.', owner: 'Sr. Manager' },
    { date: '2026-12-16', station: 'WPTC-FM', tier: 'Collaboration', channel: 'Consent Audit', mode: 'Director Brief', summary: 'Paused outreach on overlapping $35k commuter prospect; prepared 1-page Director packet.', owner: 'Director Review' }
  ],

  glossary: {
    'Basic Donor Data Matching': {
      title: 'Basic Donor Data Matching',
      plain: 'A secure check comparing a station’s donor list with NPR’s donor records to spot generous supporters who give to both.',
      why: 'Even when optional, it helps stations uncover shared major-gift prospects without cold-calling strangers—and NPR only acts with station consent.'
    },
    'NPR+': {
      title: 'NPR+',
      plain: 'A member-benefit podcast bundle (sponsor-free shows and bonus episodes) that stations offer donors in exchange for recurring support.',
      why: 'For eligible Collaboration and Music stations, activating NPR+ is required to qualify for FY27 Q3 NPR Network revenue distributions.'
    },
    'Streamline': {
      title: 'Streamline',
      plain: 'A unified donation and digital giving platform that makes it easier for listeners to support their local public radio station online.',
      why: 'Completing Streamline onboarding is a core FY27 Q3 requirement for eligible stations expecting an NPR Network revenue distribution.'
    },
    'Affirmative Consent': {
      title: 'Affirmative Consent',
      plain: 'An explicit "yes" from a local station before NPR reaches out to a matched mid-level or major donor.',
      why: 'Silence never counts as permission—requiring a clear yes protects local station trust and prevents fears of donor poaching.'
    },
    'Contested Case': {
      title: 'Contested Case',
      plain: 'A donor overlap situation where a local station and NPR have competing views on who should lead outreach or how to time an ask.',
      why: 'The Senior Manager gathers verified facts, the station’s position, and options into a crisp brief so the Director makes a fair call.'
    },
    'Collaborative Prospect': {
      title: 'Collaborative Prospect',
      plain: 'A mid-level or major donor whose passion spans both a local station and national NPR journalism or music.',
      why: 'Coordinating cultivation together often unlocks larger, more joyful gifts than either organization asking separately.'
    },
    'Federated Network': {
      title: 'Federated Network',
      plain: 'A partnership of independent, locally owned member stations sharing national programming and fundraising infrastructure—not top-down branch offices.',
      why: 'Because stations are autonomous, trust and clear communication beat mandates every single time.'
    },
    'SLA': {
      title: 'SLA (Service Level Agreement)',
      plain: 'A clear promise between internal teams about when fundraising toolkits, promos, or answers will be delivered.',
      why: 'When NPR teams hit internal SLAs early, small 2-person station shops actually have time to use the assets.'
    }
  }
};
