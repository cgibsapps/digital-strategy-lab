export const GTM_TRACKS = {
  Acquisition: {
    foundations: 'Shared Dropbox Business Core: Dash search value, team folder security, and competitive positioning.',
    milestones: [
      { day: 'Day 15', focus: 'Run a 10 minute live Dropbox Dash discovery demo without reading slide notes.', managerCheck: 'Manager scores two open discovery prompts asynchronously via recorded clip.' },
      { day: 'Day 30', focus: 'Handle top three Google Workspace and SharePoint consolidation objections cleanly.', managerCheck: '5 minute live objection sparring round with verified FY27 pricing sheet.' },
      { day: 'Day 60', focus: 'Lead multi threaded mutual action plan with IT Admin and Procurement.', managerCheck: 'Deal inspection against real pipeline opportunity.' }
    ],
    opsOwner: 'Keisha Grant',
    completionPct: 96,
    observedPct: 61
  },
  Growth: {
    foundations: 'Shared Dropbox Business Core: Usage telemetry triggers, seat expansion math, and admin adoption.',
    milestones: [
      { day: 'Day 15', focus: 'Spot expansion triggers from active sharing spikes and storage alerts.', managerCheck: 'Audit three real team usage snapshots and draft expansion angles.' },
      { day: 'Day 30', focus: 'Position Dash and DocSend bundle upgrades to existing Business admins.', managerCheck: '5 minute renewal and upsell value recap review.' },
      { day: 'Day 60', focus: 'Build executive QBR deck proving reclaimed search hours per team.', managerCheck: 'Dry run review before client executive sponsor call.' }
    ],
    opsOwner: 'Greg Miller',
    completionPct: 93,
    observedPct: 57
  },
  BDR: {
    foundations: 'Shared Dropbox Business Core: ICP pain points, Virtual First workflows, and clean CRM handoffs.',
    milestones: [
      { day: 'Day 15', focus: 'Write three short prospecting notes anchored in scattered file search friction.', managerCheck: 'Review 5 outbound emails stripping generic jargon.' },
      { day: 'Day 30', focus: 'Navigate cold call gatekeepers and pivot cleanly to IT or Ops pain.', managerCheck: 'Listen to 3 recorded dials using the 4 point capability rubric.' },
      { day: 'Day 60', focus: 'Deliver clean AE handoff notes that never force buyers to repeat answers.', managerCheck: 'AE sign off score on 5 qualified meetings.' }
    ],
    opsOwner: 'Denise Alvarez',
    completionPct: 95,
    observedPct: 52
  },
  'Customer Success': {
    foundations: 'Shared Dropbox Business Core: Admin governance, migration checklists, and renewal health signals.',
    milestones: [
      { day: 'Day 15', focus: 'Guide a new Business admin through folder permission hygiene in 20 minutes.', managerCheck: 'Shadowed kickoff call scored on clarity and pacing.' },
      { day: 'Day 30', focus: 'Flag low adoption accounts 90 days ahead of renewal with concrete save plan.', managerCheck: 'Async review of two at risk Regalata Themall Inc. health cards.' },
      { day: 'Day 60', focus: 'Turn happy team champions into Dash expansion sponsors.', managerCheck: 'Observed QBR storytelling review.' }
    ],
    opsOwner: 'Pat O\'Donnell',
    completionPct: 92,
    observedPct: 62
  }
};

export const LEGACY_LIBRARY_DOCS = [
  { id: 'D01', title: 'FY27 Dropbox Business & Dash Core Pitch', status: 'verified', owner: 'Keisha Grant', reviewDate: '2027-04-01', note: 'Single source of truth for Acquisition and Growth.' },
  { id: 'D02', title: 'BDR Outbound Discovery & Call Openers v3', status: 'verified', owner: 'Denise Alvarez', reviewDate: '2027-03-15', note: 'Verified scripts synced to current ICP triggers.' },
  { id: 'D03', title: 'Security & Admin Governance FAQ (SOC 2 / SSO)', status: 'verified', owner: 'Carlos Mendez', reviewDate: '2027-04-15', note: 'Signed off by InfoSec and Solutions Engineering.' },
  { id: 'D04', title: 'Growth Expansion & Dash Bundle Math Guide', status: 'verified', owner: 'Greg Miller', reviewDate: '2027-03-30', note: 'Includes approved multi seat ROI calculators.' },
  { id: 'D05', title: 'Customer Success 90 Day Renewal Save Playbook', status: 'verified', owner: 'Pat O\'Donnell', reviewDate: '2027-04-10', note: 'Aligned with Virtual First async kickoff templates.' },
  { id: 'D06', title: 'Manager Day 15, 30, 60 Coaching Rubric Pack', status: 'verified', owner: 'Keisha Grant', reviewDate: '2027-05-01', note: 'Used across all four GTM tracks.' },
  { id: 'D07', title: 'Copy of Business Pitch Deck FINAL v2.pptx', status: 'duplicate', owner: 'Unassigned', reviewDate: 'Unknown', note: 'Duplicate of D01 with minor slide order drift. Merge & redirect.' },
  { id: 'D08', title: 'BDR Scripts Draft (Old Highspot Folder).docx', status: 'duplicate', owner: 'Unassigned', reviewDate: 'Unknown', note: 'Duplicate of D02. Remove so AI search stops splitting hits.' },
  { id: 'D09', title: 'Security Q&A Backup Copy.pdf', status: 'duplicate', owner: 'Unassigned', reviewDate: 'Unknown', note: 'Duplicate of D03 exported last quarter.' },
  { id: 'D10', title: 'Growth Upsell Notes_Shared_Copy.gdoc', status: 'duplicate', owner: 'Unassigned', reviewDate: 'Unknown', note: 'Duplicate of D04 living in personal folder.' },
  { id: 'D11', title: '2024 Pricing & Discount Matrix DO NOT USE.pdf', status: 'stale', owner: 'Former Employee', reviewDate: 'Expired', note: 'High risk: AI search surfaced old seat tiers to two new reps last week.' },
  { id: 'D12', title: 'Legacy Paper Only Onboarding Deck.pptx', status: 'stale', owner: 'Former Employee', reviewDate: 'Expired', note: 'Outdated product packaging. Retire immediately.' },
  { id: 'D13', title: 'Pre Dash Competitive Battlecard 2025.pdf', status: 'stale', owner: 'Unassigned', reviewDate: 'Expired', note: 'Missing Dash universal search differentiation. Archive.' },
  { id: 'D14', title: 'Old In Person Office Ramp Checklist.docx', status: 'stale', owner: 'Unassigned', reviewDate: 'Expired', note: 'Conflicts with Virtual First onboarding model. Retire.' }
];

export const CAPABILITY_SKILLS = [
  {
    id: 'sk1',
    name: 'Dash Discovery Framing',
    completion: 97,
    observed: 64,
    fieldUsage: '68% of recorded calls',
    coachPrompt: '5 Minute Role Play: Play a busy Operations VP at Savlanta Bananas who says "We already pay for Google Drive." Rep must ask two questions about cross app search time before pitching Dash.'
  },
  {
    id: 'sk2',
    name: 'Pricing & Bundle Defense',
    completion: 94,
    observed: 49,
    fieldUsage: '44% of late stage deals',
    coachPrompt: '5 Minute Role Play: Procurement pushes for a 25% blanket discount on day one. Rep must anchor on consolidated DocSend + Dash seat savings instead of folding immediately.'
  },
  {
    id: 'sk3',
    name: 'Security & Permissions Confidence',
    completion: 92,
    observed: 55,
    fieldUsage: '59% of IT reviews',
    coachPrompt: '5 Minute Role Play: IT Admin worries AI search exposes HR salary folders. Rep explains inherited permissions clearly without inventing compliance certifications.'
  },
  {
    id: 'sk4',
    name: 'Multi Threaded Handoff Quality',
    completion: 93,
    observed: 63,
    fieldUsage: '71% of AE to CS transitions',
    coachPrompt: '5 Minute Role Play: Practice a 90 second async Loom recap summarizing buyer goals, technical risks, and Day 30 success criteria so Customer Success never starts cold.'
  }
];

export const AI_PLAYBOOK_DRAFTS = [
  {
    id: 'pb1',
    title: 'Acquisition Playbook: Positioning Dropbox Dash Against Scattered Enterprise Search',
    draft: 'Open the call by asking how many minutes teams waste hunting across Slack, Drive, and email before a client review. Show how Dash connects those sources while respecting existing folder permissions. Close with a 14 day pilot scoped to one high friction department like Marketing or Legal.',
    gates: [
      { id: 'acc', label: 'Accuracy Check: Confirmed Dash permission inheritance and supported connector list match current release.' },
      { id: 'com', label: 'Commercial Nuance: Removed vague ROI guarantees; anchored pilot scope on one measurable team workflow.' },
      { id: 'ins', label: 'Instructional Clarity: Includes a 5 minute manager practice prompt instead of passive reading.' }
    ]
  },
  {
    id: 'pb2',
    title: 'Customer Success Playbook: Turning Storage Admins Into Multi Product Champions',
    draft: 'Start the 90 day pre renewal check with real team sharing and external link data instead of asking "how are things going." Highlight where external proposal sharing creates risk, then introduce DocSend tracking alongside clean admin controls.',
    gates: [
      { id: 'acc', label: 'Accuracy Check: Verified DocSend plan tier eligibility for existing Business customers.' },
      { id: 'com', label: 'Commercial Nuance: Positioned expansion around audit visibility rather than fear tactics.' },
      { id: 'ins', label: 'Instructional Clarity: Structured for async pre read plus a 10 minute live check in.' }
    ]
  }
];

export const FILE_RESCUE_CARDS = [
  { file: 'Pricing_DO_NOT_USE_v4.pdf', meta: 'Modified 2024 | Owner: Left Company', answer: 'archive', why: 'Expired pricing causes immediate AI search errors. Archive out of live index.' },
  { file: 'Q3_Pitch_OLD_Copy2.pptx', meta: '98% identical to FY27 Master Deck', answer: 'merge', why: 'Near duplicate deck confuses reps and search rankings. Merge into master.' },
  { file: 'FY27_BDR_Discovery_Verified.docx', meta: 'Owner: Denise Alvarez | Reviewed This Week', answer: 'verify', why: 'Clear owner, current date, clean naming. Keep verified.' },
  { file: 'Final_v7_ACTUAL_FINAL_Dash.pdf', meta: 'Duplicate upload of verified Dash one pager', answer: 'merge', why: 'Classic naming sprawl. Merge and keep one canonical file.' },
  { file: '2023_Office_Badge_Onboarding.pdf', meta: 'Pre Virtual First office tour guide', answer: 'archive', why: 'Outdated pre Virtual First policy. Archive immediately.' },
  { file: 'Admin_Security_FAQ_FY27.md', meta: 'Owner: Carlos Mendez | InfoSec Signed Off', answer: 'verify', why: 'Current, owned, and technically verified.' }
];

export const ASYNC_SCENARIOS = [
  {
    prompt: 'Two sentences in the BDR playbook have a typo in a product name. Someone suggests a 40 minute alignment call with 6 people.',
    answer: 'thread',
    why: 'Structured Comment Thread. Fix a 2 sentence factual edit directly in the doc in 90 seconds.'
  },
  {
    prompt: 'You finished a clean redesign of the Day 30 onboarding path and want managers across four time zones to review before Friday.',
    answer: 'loom',
    why: '2 Minute Loom / Doc. Walkthrough video plus written summary lets every time zone review on their own schedule.'
  },
  {
    prompt: 'Sales Leadership and Product Marketing strongly disagree on FY27 Dash bundle positioning two days before SKO launch.',
    answer: 'call',
    why: 'Focused Live Call. High stakes cross team disagreement with tight deadline needs real time resolution and a clear decision owner.'
  },
  {
    prompt: 'Monthly enablement newsletter metrics are ready to share with stakeholders.',
    answer: 'loom',
    why: '2 Minute Loom / Doc. Pure status reporting never needs a live meeting.'
  },
  {
    prompt: 'Three managers ask slightly different questions about how to score the new Pricing Defense role play rubric.',
    answer: 'thread',
    why: 'Structured Comment Thread. Answering visibly inside the rubric doc resolves all three questions and updates the permanent reference.'
  },
  {
    prompt: 'A new rep is visibly stuck and losing confidence after two tough discovery calls in a row.',
    answer: 'call',
    why: 'Focused Live Call. Human coaching and morale moments deserve real live conversation.'
  }
];
