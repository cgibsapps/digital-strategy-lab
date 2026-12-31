/**
 * Zillow Corporate Affairs — Comms Impact & Signal Workbench Data
 */
window.ZILLOW_COMMS_DATA = {
  modules: [
    { id: 'measurement-plan', number: '01', viewScope: 'both', tag: 'Executive + Insights Desk', accent: '#006AFF',
      opsTitle: 'Pre-Launch Measurement Plan Builder', execTitle: 'Executive Campaign Measurement Brief',
      opsSummary: 'Lock in business goals and 3 outcome KPIs (message pull-through, reputation shift, AEO/GEO share) before launch—explicitly blocking pure vanity metrics.',
      execSummary: 'Clean 1-page pre-launch sign-off card showing the business goal, 3 agreed outcome targets, and what we refuse to waste agency hours measuring.',
      realWorldNote: 'Comms teams lose credibility when measurement is bolted on after a launch. Blocking pure vanity metrics before Day 1 aligns PR, social, and leadership upfront.' },
    { id: 'decision-matrix', number: '02', viewScope: 'both', tag: 'Executive + Insights Desk', accent: '#0D4599',
      opsTitle: '"Scale / Adjust / Stop" Decision Matrix', execTitle: 'Budget & Channel Decision Board',
      opsSummary: 'Separates high-volume vanity noise from high-impact reputation drivers across earned, owned, social, and events—with interactive scoring weights.',
      execSummary: 'Zero-clutter executive verdicts telling channel leads exactly where to Scale budget, Adjust hooks, or Stop low-signal spend.',
      realWorldNote: 'A viral thread with 1.4M impressions looks huge in a weekly slide deck—until you measure 4% message pull-through next to a research release earning 76% Tier-1 pickup.' },
    { id: 'signal-scorer', number: '03', viewScope: 'ops-only', tag: 'Insights Desk Only', accent: '#006AFF',
      opsTitle: 'Message Pull-Through & Signal Scorer', execTitle: 'Signal Scorer',
      opsSummary: 'Scores messy press clips, social threads, and event coverage by Outlet Tier, Narrative Pull-Through, and Reputation Risk into one trustworthy composite score.',
      execSummary: 'Insights Desk workflow.',
      realWorldNote: 'Raw media clip dumps overwhelm executives. Scoring pull-through on specific narratives ("AI-native real estate," "housing access") makes imperfect data actionable.' },
    { id: 'aeo-tracker', number: '04', viewScope: 'ops-only', tag: 'Insights Desk Only', accent: '#147A4F',
      opsTitle: 'SEO / AEO / GEO Narrative Visibility Tracker', execTitle: 'SEO / AEO / GEO Tracker',
      opsSummary: 'Compares how Zillow’s owned research and narrative rank in Google Search vs. AI Answer Engines (ChatGPT, Perplexity, AI Overviews) for core housing queries.',
      execSummary: 'Insights Desk workflow.',
      realWorldNote: 'Buyers and reporters increasingly ask AI engines "is 2026 a good time to buy?" before clicking search links. Spotting where outdated narratives dominate AI answers is modern reputation defense.' },
    { id: 'reactive-triage', number: '05', viewScope: 'ops-only', tag: 'Insights Desk Only', accent: '#0D4599',
      opsTitle: 'Reactive Moment Triage Calculator', execTitle: 'Reactive Moment Triage',
      opsSummary: 'Scores breaking news (mortgage rate swings, policy/FTC headlines, viral posts) by Velocity, Reputation Exposure, and Audience Relevance to output a fast call.',
      execSummary: 'Insights Desk workflow.',
      realWorldNote: 'Over-reacting to a low-reach rumor amplifies it; under-reacting to a high-velocity policy headline lets someone else define the frame.' },
    { id: 'pulse-synthesizer', number: '06', viewScope: 'ops-only', tag: 'Insights Desk Only', accent: '#111116',
      opsTitle: 'AI Weekly Pulse Synthesizer', execTitle: 'Weekly Pulse Memo',
      opsSummary: 'Toggle raw mock inputs from media clips, GA4/GSC, and social listening to draft a clean Monday Leadership Memo—explicitly flagging where Human Judgment is Required.',
      execSummary: 'Insights Desk workflow.',
      realWorldNote: 'AI is great at clustering 200 clips in 10 seconds, and terrible at detecting sarcasm or policy nuance. Explicitly marking "Human Judgment Required" builds executive trust.' }
  ],
  campaigns: [
    { id: 'ai-mode-launch', name: 'Zillow AI Mode Launch', goal: 'Position Zillow as the trusted, transparent leader in AI-native home search (without triggering Fair Housing or data-accuracy skepticism).', owner: 'Product Comms + Corporate Affairs', defaultKpis: ['pullThrough', 'aeoShare', 'reputationShift'] },
    { id: 'q3-affordability', name: 'Q3 Housing Affordability & Inventory Report', goal: 'Earn Tier-1 national and local housing-beat citations that reinforce Zillow Research as the gold-standard public voice on affordability.', owner: 'Economic Research Comms + Media Relations', defaultKpis: ['pullThrough', 'tier1Pickup', 'aeoShare'] },
    { id: 'preferred-trust', name: 'Zillow Preferred Agent Partnership Push', goal: 'Clarify how Zillow Preferred supports local buyers and agents while countering outdated industry misconceptions in trade press and AI answers.', owner: 'B2B Comms + Industry Affairs', defaultKpis: ['reputationShift', 'pullThrough', 'tradeSentiment'] }
  ],
  kpiCatalog: [
    { id: 'pullThrough', label: 'Core Message Pull-Through (%)', type: 'outcome', target: '>= 65% of Tier-1 & trade coverage', why: 'Measures whether audiences repeat our actual point—not just our brand name.' },
    { id: 'aeoShare', label: 'AEO / GEO Citation Share (%)', type: 'outcome', target: '+12 pts across ChatGPT, Perplexity & AI Overviews', why: 'Tracks whether AI answer engines cite Zillow’s fresh research over stale takes.' },
    { id: 'reputationShift', label: 'Net Reputation / Trust Shift', type: 'outcome', target: '+8 pts favorable among buyers & policymakers', why: 'Captures durable brand trust beyond a 24-hour news spike.' },
    { id: 'tier1Pickup', label: 'Tier-1 & Local Housing-Beat Pickup', type: 'outcome', target: '25+ substantive stories (not brief mentions)', why: 'High-authority journalism compounds both public trust and GEO citations.' },
    { id: 'tradeSentiment', label: 'Agent & Industry Trade Sentiment', type: 'outcome', target: '>= 70% neutral-to-positive framing', why: 'Directly protects B2B partnership health and adoption.' },
    { id: 'rawImpressions', label: 'Raw Social Impressions / Potential Reach', type: 'vanity', target: 'BLOCKED', why: 'Vanity Trap: 1.4M passive scroll impressions with 4% message pull-through does not move reputation or business goals.' },
    { id: 'totalLikes', label: 'Total Likes / Emoji Reactions', type: 'vanity', target: 'BLOCKED', why: 'Vanity Trap: Entertainment engagement often rewards memes without shifting housing trust.' }
  ],
  matrixInitiatives: [
    { id: 'init-research', name: 'Q3 Housing Affordability Research Release', channel: 'Earned + Owned Research', volumeLabel: '42K reads', rawReachScore: 28, pullThrough: 76, tier1Pickup: 76, aeoDelta: 15, reputationLift: 84, costEfficiency: 88, note: '42K targeted reads, 76% Tier-1 journalist pickup, and +15% AEO citation share across AI answer engines.' },
    { id: 'init-viral-social', name: 'Viral Hot-Take Social Thread ("Wildest 2026 Listings")', channel: 'Organic Social', volumeLabel: '1.4M impressions', rawReachScore: 98, pullThrough: 4, tier1Pickup: 8, aeoDelta: 0, reputationLift: 18, costEfficiency: 35, note: 'Huge 1.4M vanity reach, but only 4% core message pull-through and zero lift on housing-access or AI search authority.' },
    { id: 'init-ai-briefing', name: 'Zillow AI Mode Press Briefing & Live Demo', channel: 'Earned Media + Events', volumeLabel: '118K readers', rawReachScore: 54, pullThrough: 72, tier1Pickup: 68, aeoDelta: 11, reputationLift: 78, costEfficiency: 76, note: 'Strong journalist hands-on clarity drove accurate "AI-native real estate" framing across tech and housing desks.' },
    { id: 'init-paid-event', name: 'Generic Industry Conference Booth Sponsorship', channel: 'Events (Paid)', volumeLabel: '1,200 badge scans', rawReachScore: 22, pullThrough: 16, tier1Pickup: 5, aeoDelta: 0, reputationLift: 24, costEfficiency: 20, note: 'High agency & travel spend for low narrative impact; badge scans rarely convert to policy or press influence.' },
    { id: 'init-local-data', name: 'Local Metro Rent & Inventory Data Cards (25 Cities)', channel: 'Owned + Local Press', volumeLabel: '86K reads', rawReachScore: 46, pullThrough: 69, tier1Pickup: 62, aeoDelta: 13, reputationLift: 74, costEfficiency: 82, note: 'Local TV and city reporters reuse metro-specific charts verbatim—high trust and durable SEO/GEO authority.' }
  ],
  mediaClips: [
    { id: 'cl-1', title: 'WSJ: “How AI Search Tools Are Changing the Way First-Time Buyers Narrow Neighborhoods”', source: 'Wall Street Journal', channel: 'Earned Media', tier: 'Tier 1', tierScore: 95, narrative: 'AI-Native Real Estate', pullThrough: 82, risk: 'Low', riskPenalty: 0, summary: 'Quotes Zillow spokesperson accurately on conversational filters and Fair Housing guardrails.' },
    { id: 'cl-2', title: 'TikTok Thread (1.4M views): “Look at this absurd $900K carpet-bathroom house I found”', source: 'TikTok / Creator', channel: 'Social', tier: 'Viral Social', tierScore: 45, narrative: 'Brand Mention Only', pullThrough: 4, risk: 'Low', riskPenalty: 5, summary: 'Fun organic awareness, zero substantive housing narrative pull-through.' },
    { id: 'cl-3', title: 'Local Housing Policy Substack: “Do Automated Home Estimates Push Property Taxes Higher?”', source: 'Policy Newsletter', channel: 'Trade / Policy', tier: 'Tier 2 Policy', tierScore: 78, narrative: 'Pricing Transparency', pullThrough: 28, risk: 'Elevated', riskPenalty: 25, summary: 'Conflates Zestimates with county tax assessments—needs a calm, fact-based explainer link before local reporters echo it.' },
    { id: 'cl-4', title: 'Inman Panel Recap: “Inside Zillow Preferred’s Push for Faster Buyer Tour Follow-Through”', source: 'Inman News', channel: 'Events + Trade', tier: 'Tier 1 Trade', tierScore: 88, narrative: 'Agent Partnership', pullThrough: 74, risk: 'Low', riskPenalty: 0, summary: 'Highlights concrete agent response benchmarks and verified tour conversion data.' }
  ],
  aeoQueries: [
    { id: 'q-1', query: 'is 2026 a good time to buy a house', seoRank: '#1 (Zillow Research)', aeoShare: 68, dominantVoice: 'Zillow Research + NAR', status: 'Leading', gapNote: 'AI Overviews and Perplexity cite Zillow’s Q3 inventory & rate-lock analysis directly thanks to clear summary tables.', actionBrief: 'Refresh top summary bullet block monthly with latest mortgage-rate sensitivity table to hold #1 citation share.' },
    { id: 'q-2', query: 'how Zillow Preferred works for buyers and agents', seoRank: '#2 (Help Center PDF)', aeoShare: 24, dominantVoice: 'Outdated 2024 Reddit & Forum Threads', status: 'At Risk', gapNote: 'Competitor blogs and 2-year-old Reddit threads dominate ChatGPT & Perplexity answers because official copy is buried inside PDFs and login walls.', actionBrief: 'Publish one clean, un-gated plain-English FAQ page with structured FAQPage schema explaining Zillow Preferred in 5 bullets.' },
    { id: 'q-3', query: 'most accurate home value estimator 2026', seoRank: '#1 (Zestimate Page)', aeoShare: 54, dominantVoice: 'Zillow + Redfin Split', status: 'Contested', gapNote: 'AI engines cite median error rates for on-market vs. off-market homes—competitors win when Zillow’s latest accuracy table isn’t scannable at the top.', actionBrief: 'Place updated on-market/off-market median error benchmarks in a clean HTML table above the fold on the Zestimate accuracy hub.' },
    { id: 'q-4', query: 'rent vs buy calculator honest hidden costs', seoRank: '#3 (Interactive Tool)', aeoShare: 31, dominantVoice: 'NYT + Bankrate Guides', status: 'Opportunity', gapNote: 'Zillow’s interactive calculator ranks well in Google SEO, but AI engines quote editorial competitors that spell out closing costs and maintenance formulas in text.', actionBrief: 'Add a 200-word plain-English methodology summary right below the calculator so AEO crawlers can cite Zillow’s math.' }
  ],
  reactivePresets: [
    { id: 'rx-rate-swing', name: '30-Year Mortgage Rate Drops 35 bps After Fed Announcement', velocity: 82, exposure: 40, relevance: 92, context: 'High consumer curiosity and breaking housing-beat demand—low legal risk, huge proactive opportunity for Zillow economists.' },
    { id: 'rx-ftc-policy', name: 'Federal Policy / FTC Inquiry Headline on Digital Real Estate Listings', velocity: 88, exposure: 94, relevance: 90, context: 'High-stakes regulatory and reputation exposure requiring airtight alignment across PR, Public Policy, Legal, and Social.' },
    { id: 'rx-viral-meme', name: 'Viral Meme Thread Roasting a Listing’s Neon Carpeted Basement', velocity: 74, exposure: 12, relevance: 38, context: 'Fast social velocity, near-zero reputation risk—classic moment to monitor lightly or pass cleanly to Social.' },
    { id: 'rx-zestimate-rumor', name: 'Viral TikTok Claims “Zestimates Secretly Inflate County Property Taxes”', velocity: 78, exposure: 66, relevance: 74, context: 'Spreading misconception touching consumer trust; benefits from a calm, plain-English targeted statement and creator fact sheet.' }
  ],
  pulseSources: {
    clips: { label: 'Earned Media Clips (42 clips this week)', bullets: ['Q3 Housing Affordability Report earned 76% Tier-1 housing-beat pull-through across WSJ, AP, and 19 metro outlets.', 'Zillow AI Mode press demo generated accurate Fair Housing guardrail coverage across tech trades.'], humanFlag: 'Human Judgment Required: Two local policy blogs mixed up Zestimates with county tax appraisals—confirm with Policy whether a short explainer note is warranted or best left un-amplified.' },
    search: { label: 'GA4 + GSC Search & AEO/GEO Signals', bullets: ['Zillow Research held 68% AI Answer Engine citation share on "is 2026 a good time to buy a house."', 'Gap flagged: "how Zillow Preferred works" still surfaces 2024 Reddit threads in 76% of tested AI answers.'], humanFlag: 'Human Judgment Required: Publishing an un-gated Zillow Preferred FAQ needs Product Marketing + Legal sign-off on exact partner phrasing.' },
    social: { label: 'Social Listening & Viral Conversation', bullets: ['Wild-listing thread hit 1.4M impressions (+210% WoW reach), but drove only 4% core narrative pull-through.', 'Recommendation: Keep lighthearted listings fun, but do not count meme reach toward Corporate Affairs reputation KPIs.'], humanFlag: 'Human Judgment Required: Automated sentiment tagged 180 ironic buyer comments ("love paying $3k for a closet lol") as "Positive"—manual sarcasm audit adjusted net sentiment down 9 pts.' }
  },
  gateExamples: [
    { id: 'g-vanity', group: 'Budget Allocation', label: 'A social thread hit 1.4M views, while a research release got 42K reads and 76% Tier-1 press pickup.', route: 'SCALE_RESEARCH', routeLabel: 'Scale Research / Reframe Social Hook', why: 'Impressions measure passive scrolling; Tier-1 journalist citations and +15% AEO share build durable housing authority.', nextStep: 'Run the Vanity Trap Demo inside Tool 02 to show leadership why reallocating agency hours toward metro research wins.', moduleId: 'decision-matrix' },
    { id: 'g-aeo', group: 'AI Search Reputation', label: 'ChatGPT & Perplexity answer "how Zillow Preferred works" using an outdated 2024 Reddit rant.', route: 'AEO_FIX', routeLabel: 'Publish Plain-English FAQ + Schema', why: 'AI engines skip gated PDFs and pull from open, scannable prose—if you don’t publish a clear answer, forums write it for you.', nextStep: 'Inspect Tool 04 (SEO/AEO/GEO Tracker) and export the Narrative Action Brief for Owned Content + Product Marketing.', moduleId: 'aeo-tracker' },
    { id: 'g-policy', group: 'Reactive News', label: 'A breaking federal policy headline mentions real estate portals on a Tuesday morning.', route: 'ALIGN', routeLabel: 'Cross-Functional Alignment (PR + Policy + Social)', why: 'High velocity + high reputation exposure means siloed social replies or hasty quotes create real legal risk.', nextStep: 'Run Tool 05 Reactive Triage Calculator to issue a unified 1-page escalation brief before anyone responds externally.', moduleId: 'reactive-triage' },
    { id: 'g-ai-memo', group: 'Responsible AI Reporting', label: 'An automated social sentiment tool reports +18% positive sentiment on a sarcastic rent-price thread.', route: 'HUMAN_CHECK', routeLabel: 'Flag for Human Judgment Before Leadership Memo', why: 'Blindly pasting AI summaries into a VP memo destroys trust fast—flagging sarcasm and nuance shows true AI fluency.', nextStep: 'Toggle raw inputs inside Tool 06 (AI Weekly Pulse Synthesizer) to see explicit "Human Judgment Required" guardrails.', moduleId: 'pulse-synthesizer' }
  ],
  relatedLabTools: [
    { title: 'AEO / GEO & Plain-Language Grader', description: 'Scores real draft pages on answer-first clarity, citation-ready structure, and AI search readability.', url: '/projects/editorial-search-studio/?module=aeo-grader' },
    { title: 'Share of SERP & Narrative Gap Analyzer', description: 'Maps who actually owns search results for core questions and drafts plain-English content gap briefs.', url: '/projects/editorial-search-studio/?module=share-of-serp' },
    { title: 'QBR Executive Translator', description: 'Turns raw noisy campaign exports into crisp executive decisions ("Scale, Adjust, Stop") without vanity padding.', url: '/projects/growth-strategy-workbench/?module=qbr-translator' },
    { title: 'The Place Ledger (Housing & Urbanism Suite)', description: 'My 10-module personal project on cgibsonlab.com comparing real city rent vs. buy math, cars, and neighborhood trade-offs.', url: '/projects/place-ledger/' }
  ]
};
