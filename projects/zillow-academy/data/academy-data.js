/**
 * Zillow Academy Learning Ops Workbench Data
 * Sample 8 course catalog across Zillow Pro, Follow Up Boss, Listing Marketing, and Zillow Preferred.
 */
window.ZILLOW_ACADEMY_DATA = {
  modules: [
    {
      id: 'drift-radar', number: '01', viewScope: 'both', tag: 'Agent + Learning Ops', accent: '#006AFF',
      opsTitle: 'Product Release Drift Radar',
      agentTitle: 'What Just Changed in Your Tools',
      opsSummary: 'Pick a Zillow product ship like the Follow Up Boss Homes Tab to flag every stale Rise 360 lesson, Vimeo clip, and screenshot, then auto draft an SME review brief.',
      agentSummary: 'Short 60 second updates showing only the screen changes that affect your next showing, without LMS clutter.',
      realWorldNote: 'Product teams ship fast, and training screenshots go stale quietly. Catching drift on release day stops agents from staring at mismatched buttons during a live client meeting.'
    },
    {
      id: 'guide-finder', number: '02', viewScope: 'both', tag: 'Agent + Learning Ops', accent: '#0D4599',
      opsTitle: 'Search Dead End & Findability Map',
      agentTitle: '5 Minute Agent Guide Finder',
      opsSummary: 'Shows the top failed agent searches and bounce points so Learning Ops fixes findability with actual search logs instead of guesses.',
      agentSummary: 'Pick how many minutes you have between showings and jump straight to the exact 2 to 5 minute walkthrough.',
      realWorldNote: 'Nobody has 45 minutes for a full course in a driveway. When a search bar returns dead ends, agents close the tab and message support instead.'
    },
    {
      id: 'intake-queue', number: '03', viewScope: 'ops-only', tag: 'Learning Ops Only', accent: '#006AFF',
      opsTitle: 'Content Update Intake & Turnaround Queue',
      agentTitle: 'Content Update Intake Queue',
      opsSummary: 'Turns scattered SME Slack pings into scored tickets (Compliance or Broken Flow, Product Change, Copy Polish) with SLA tracking and queue risk.',
      agentSummary: 'Internal Learning Ops queue.',
      realWorldNote: 'Without clear intake scoring, loud phrasing tweaks jump ahead of silent broken links or compliance updates.'
    },
    {
      id: 'qa-gate', number: '04', viewScope: 'ops-only', tag: 'Learning Ops Only', accent: '#147A4F',
      opsTitle: 'Pre Publish Accessibility & SCORM Release Gate',
      agentTitle: 'QA Release Gate',
      opsSummary: 'Locked QA checklist covering WCAG contrast, Vimeo captions, Rise 360 SCORM completion triggers, live links, and Docebo permissions before anything publishes.',
      agentSummary: 'Internal Learning Ops gate.',
      realWorldNote: 'One missing SCORM completion trigger or uncaptioned Vimeo clip creates support tickets and locks out agents watching on mute between appointments.'
    },
    {
      id: 'health-pulse', number: '05', viewScope: 'ops-only', tag: 'Learning Ops Only', accent: '#0D4599',
      opsTitle: 'Course Health, MAU & Freshness Pulse',
      agentTitle: 'Course Health Pulse',
      opsSummary: 'Tracks Monthly Active Users (MAU), stale modules older than 90 days, and duplicate low completion assets, with a 1 click Program Manager Prioritization Brief.',
      agentSummary: 'Internal Learning Ops dashboard.',
      realWorldNote: 'Old duplicate courses quietly ruin search quality. Archiving stale training makes the useful lessons twice as easy to find.'
    },
    {
      id: 'source-ledger', number: '06', viewScope: 'ops-only', tag: 'Learning Ops Only', accent: '#111116',
      opsTitle: 'Source File & Revision Ledger',
      agentTitle: 'Source File Ledger',
      opsSummary: 'Maps every live Zillow Academy course to its Articulate Rise 360 source, Vimeo URL, Canva thumbnail, caption file, and revision log so SME turnover never breaks a module.',
      agentSummary: 'Internal Learning Ops ledger.',
      realWorldNote: 'When an SME switches teams, orphaned Rise 360 files and missing caption tracks turn a 10 minute update into a full rebuild.'
    }
  ],
  releases: [
    {
      id: 'fub-homes-v24',
      name: 'Follow Up Boss Homes Tab & Zillow Reporting v2.4',
      date: 'Shipped Today · 9:00 AM PT',
      product: 'Follow Up Boss',
      summary: 'Moves buyer property alerts into the unified Homes Tab inside FUB and splits Zillow Preferred conversion reporting columns.',
      affectedCourseIds: ['FUB-101', 'FUB-204', 'ZPR-302'],
      agentBullets: [
        'Saved buyer searches and ShowingTime tour notes now sit together under the Homes Tab on every contact record.',
        'Smart Messages now pull live price drop details from the Homes Tab so you stop copy pasting MLS links.',
        'Zillow Reporting in FUB now separates Tour Requested and Tour Completed into two columns.'
      ],
      smeOwner: 'Tanya Cho (FUB Enablement SME)'
    },
    {
      id: 'showcase-media-v31',
      name: 'Listing Marketing Showcase Floorplan & Media Refresh',
      date: 'Scheduled Next Tuesday',
      product: 'Listing Marketing',
      summary: 'Adds 1 click interactive floorplan tagging and a simpler photographer upload flow inside Listing Showcase.',
      affectedCourseIds: ['LMK-110', 'LMK-205'],
      agentBullets: [
        'Interactive floorplans now attach room photos automatically when your photographer finishes uploading.',
        'Sellers get one shareable preview link instead of digging through two separate emails.'
      ],
      smeOwner: 'Bob Kowalski (Listing Media SME)'
    },
    {
      id: 'zpro-profile-v18',
      name: 'Zillow Pro Agent Profile & Review Request Flow',
      date: 'Shipped 14 Days Ago',
      product: 'Zillow Pro',
      summary: 'Shortens past client review requests and adds verified neighborhood sales badges to Zillow Pro profiles.',
      affectedCourseIds: ['ZPO-102', 'ZPO-215'],
      agentBullets: [
        'You can text a 1 tap past client review link straight from your Zillow Pro dashboard.',
        'Verified local sales badges update automatically once MLS closing records sync.'
      ],
      smeOwner: 'Keisha Grant (Zillow Pro Product Marketing)'
    }
  ],
  courses: [
    {
      id: 'FUB-101', title: 'Follow Up Boss Essentials: Fast Lead Response in 5 Minutes', product: 'Follow Up Boss', duration: '5 min', mau: 4820, completionRate: 84, daysSinceVerified: 38, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE_FUB_101_v4.2', vimeoId: 'vimeo.com/zacademy/8924102', canvaThumb: 'ZA_Thumb_FUB101_v3.canva', captionFile: 'FUB101_en_US.vtt', sme: 'Tanya Cho',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026.11.22', note: 'Verified mobile app screenshots and Action Plan defaults.' }, { date: '2026.08.14', note: 'Added 2 minute lead response cheat sheet.' }],
      agentSummary: 'Set up instant lead routing, first response text templates, and phone alerts so new buyers hear from you in under 2 minutes.'
    },
    {
      id: 'FUB-204', title: 'Follow Up Boss Smart Messages & Homes Tab Workflows', product: 'Follow Up Boss', duration: '4 min', mau: 3910, completionRate: 79, daysSinceVerified: 62, status: 'qa-blocked', duplicateRisk: false,
      riseId: 'RISE_FUB_204_v2.9', vimeoId: 'vimeo.com/zacademy/9012844', canvaThumb: 'ZA_Thumb_FUB204_v2.canva', captionFile: 'MISSING (Needs .vtt upload)', sme: 'Tanya Cho',
      qa: { wcag: true, captions: false, scorm: true, links: true, docebo: true, screenshots: false },
      revisions: [{ date: '2026.10.29', note: 'Drafted Homes Tab walkthrough; Vimeo caption file still missing.' }, { date: '2026.07.19', note: 'Updated Smart List filter examples for buyer updates.' }],
      agentSummary: 'Use Smart Messages between showings to send specific listing updates without typing from scratch on your phone.'
    },
    {
      id: 'ZPR-302', title: 'Zillow Preferred: Connection Quality & FUB Reporting', product: 'Zillow Preferred', duration: '6 min', mau: 3420, completionRate: 81, daysSinceVerified: 54, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE_ZPR_302_v3.1', vimeoId: 'vimeo.com/zacademy/9104431', canvaThumb: 'ZA_Thumb_ZPR302_v3.canva', captionFile: 'ZPR302_en_US.vtt', sme: 'Greg Miller',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026.11.06', note: 'Refreshed Preferred connection metrics and Docebo branch rules.' }],
      agentSummary: 'See how response speed, tour updates, and FUB status tracking keep your Zillow Preferred performance solid.'
    },
    {
      id: 'ZPO-102', title: 'Zillow Pro Launchpad: Profile, Reviews & Buyer Alerts', product: 'Zillow Pro', duration: '5 min', mau: 5190, completionRate: 88, daysSinceVerified: 21, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE_ZPO_102_v5.0', vimeoId: 'vimeo.com/zacademy/9220118', canvaThumb: 'ZA_Thumb_ZPO102_v5.canva', captionFile: 'ZPO102_en_US.vtt', sme: 'Keisha Grant',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026.12.10', note: 'Full refresh for Zillow Pro Q4 profile badges and 1 tap review flow.' }],
      agentSummary: 'Tighten your Zillow Pro bio, ask past clients for a review in 60 seconds, and switch on neighborhood activity alerts.'
    },
    {
      id: 'ZPO-215', title: 'Explaining the Zestimate in Listing Appointments', product: 'Zillow Pro', duration: '3 min', mau: 4110, completionRate: 91, daysSinceVerified: 44, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE_ZPO_215_v2.4', vimeoId: 'vimeo.com/zacademy/8834120', canvaThumb: 'ZA_Thumb_ZPO215_v2.canva', captionFile: 'ZPO215_en_US.vtt', sme: 'Keisha Grant',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026.11.17', note: 'Added direct seller talking points for recent kitchen renovations.' }],
      agentSummary: 'Three direct sentences for explaining how a Zestimate starts the pricing conversation, plus how to update missing home facts.'
    },
    {
      id: 'LMK-110', title: 'Listing Showcase: Pre Shoot Prep & Seller Pitch', product: 'Listing Marketing', duration: '5 min', mau: 2890, completionRate: 76, daysSinceVerified: 29, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE_LMK_110_v3.5', vimeoId: 'vimeo.com/zacademy/9188201', canvaThumb: 'ZA_Thumb_LMK110_v3.canva', captionFile: 'LMK110_en_US.vtt', sme: 'Bob Kowalski',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026.12.02', note: 'Updated seller prep checklist and photographer booking screens.' }],
      agentSummary: 'Walk sellers through Listing Showcase in 3 minutes and hand your photographer a clear shoot checklist.'
    },
    {
      id: 'LMK-205', title: 'Listing Marketing Legacy Video Walkthrough (2025)', product: 'Listing Marketing', duration: '12 min', mau: 340, completionRate: 41, daysSinceVerified: 146, status: 'stale', duplicateRisk: true,
      riseId: 'RISE_LMK_205_v1.1', vimeoId: 'vimeo.com/zacademy/7410092', canvaThumb: 'ZA_Thumb_LMK205_v1.canva', captionFile: 'LMK205_en_US.vtt', sme: 'Unassigned (Previous SME Rotated)',
      qa: { wcag: true, captions: true, scorm: false, links: false, docebo: true, screenshots: false },
      revisions: [{ date: '2026.08.06', note: 'Flagged as overlapping with LMK 110; mostly old PDFs and JPEGs with dead links.' }],
      agentSummary: 'Older 12 minute listing media walkthrough slated to merge into LMK 110.'
    },
    {
      id: 'ZPR-109', title: 'Fair Housing & First Showing Compliance Refresher', product: 'Zillow Preferred', duration: '5 min', mau: 4650, completionRate: 93, daysSinceVerified: 112, status: 'stale', duplicateRisk: false,
      riseId: 'RISE_ZPR_109_v4.0', vimeoId: 'vimeo.com/zacademy/8512904', canvaThumb: 'ZA_Thumb_ZPR109_v4.canva', captionFile: 'ZPR109_en_US.vtt', sme: 'Greg Miller',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026.09.10', note: 'Annual Fair Housing scenario review finished; due for Q1 sign off.' }],
      agentSummary: 'Practical phrasing guardrails for answering buyer neighborhood questions objectively while staying Fair Housing compliant.'
    }
  ],
  deadEndSearches: [
    { id: 'ds-1', query: 'fub smart messages between showings', searchesPerMonth: 612, zeroResultRate: 64, dropOffPoint: 'Search bar points to an old 2024 webinar PDF instead of the actual steps', recommendedFix: 'Add synonym tag "FUB Smart Messages" to FUB 204 and pin a 2 minute card at the top.', ticketCreated: false },
    { id: 'ds-2', query: 'fix wrong zestimate beds baths', searchesPerMonth: 485, zeroResultRate: 51, dropOffPoint: 'Agents type "wrong zestimate" while the lesson title says "Pricing Conversations"', recommendedFix: 'Add normal search keywords to ZPO 215 ("Claim Home & Update Facts").', ticketCreated: false },
    { id: 'ds-3', query: 'docebo certificate not showing complete', searchesPerMonth: 328, zeroResultRate: 78, dropOffPoint: 'Old LMK 205 SCORM trigger fails on iOS Safari', recommendedFix: 'Retire LMK 205 or re export Rise 360 SCORM 2004 with an 80% scroll completion trigger.', ticketCreated: false },
    { id: 'ds-4', query: 'showingtime lockbox jammed protocol', searchesPerMonth: 274, zeroResultRate: 44, dropOffPoint: 'Buried on slide 14 of a 20 minute onboarding deck with way too much text', recommendedFix: 'Pull it out as a standalone 90 second mobile card inside the Agent Guide Finder.', ticketCreated: false }
  ],
  intakeTickets: [
    { id: 'ZA 412', title: 'Upload missing Vimeo .vtt captions & Homes Tab screenshots for FUB 204', requester: 'Tanya Cho (FUB SME)', category: 'Compliance or Broken Flow', priority: 'P1', slaDays: 2, ageDays: 1, status: 'In QA', courseId: 'FUB-204' },
    { id: 'ZA 415', title: 'Annual Q1 Fair Housing refresher legal sign off (ZPR 109 past 90 days)', requester: 'Legal & Compliance Ops', category: 'Compliance or Broken Flow', priority: 'P1', slaDays: 3, ageDays: 2, status: 'In Review', courseId: 'ZPR-109' },
    { id: 'ZA 418', title: 'Retire duplicate 2025 Listing Marketing video (LMK 205) & redirect dead links', requester: 'Learning Ops Audit', category: 'Product Change', priority: 'P2', slaDays: 5, ageDays: 3, status: 'Queued', courseId: 'LMK-205' },
    { id: 'ZA 421', title: 'LaTrell Jackson asked to circle back and put a pin in intro slide copy', requester: 'LaTrell Jackson (Stakeholder)', category: 'Copy Polish', priority: 'P3', slaDays: 10, ageDays: 4, status: 'Queued', courseId: 'ZPO-102' }
  ],
  triageExamples: [
    { id: 't-caption', group: 'Accessibility & QA', label: 'A published FUB training video is missing Vimeo captions and transcripts.', route: 'HOTFIX', routeLabel: 'Same Day Ops Hotfix (P1)', why: 'Agents watch short clips on mute in driveways and open house kitchens all day, and missing captions fail WCAG 2.1 AA.', nextStep: 'Hold publishing inside Tool 04 QA Gate, attach the verified .vtt file, and retest mobile playback immediately.', moduleId: 'qa-gate' },
    { id: 't-fub-ship', group: 'Product Release Drift', label: 'Follow Up Boss ships a renamed tab ("Homes Tab") that changes 3 course screenshots.', route: 'SME_BRIEF', routeLabel: 'Drift Radar + 48 Hour SME Review (P2)', why: 'Old screenshots wreck trust fast. Once an agent spots two mismatched buttons, they stop opening Zillow Academy.', nextStep: 'Run Tool 01 Product Release Drift Radar, generate the 3 course SME brief, and update Rise 360 blocks in one batch.', moduleId: 'drift-radar' },
    { id: 't-search', group: 'Agent Findability', label: '485 agents searched "fix wrong zestimate" last month and hit a dead end.', route: 'HOTFIX', routeLabel: '15 Minute Search Synonym Fix', why: 'You do not need a brand new course. ZPO 215 already answers it, just under internal phrasing nobody types.', nextStep: 'Add everyday search tags inside Docebo from Tool 02 and watch the bounce rate drop next week.', moduleId: 'guide-finder' },
    { id: 't-copy', group: 'Stakeholder Request', label: 'Someone drops a Friday Slack message asking to tweak three adjectives in a healthy course.', route: 'QUEUE', routeLabel: 'Log as P3 Copy Polish (10 Day SLA)', why: 'Dropping P1 accessibility or product drift work to chase word tweaks burns ops capacity without helping agents.', nextStep: 'Route it cleanly through Tool 03 Intake Queue so it bundles into the next scheduled Rise 360 export.', moduleId: 'intake-queue' },
    { id: 't-duplicate', group: 'Catalog Bloat', label: 'Two Listing Marketing courses cover the same topic, and the 2025 version has 41% completion and dead links.', route: 'PM_ESCALATE', routeLabel: 'Flag for Program Manager Archive', why: 'Duplicate lessons split MAU and clutter search results. Archiving the haunted 2025 module lifts Catalog Freshness right away.', nextStep: 'Generate a 1 click Prioritization Brief from Tool 05 and redirect LMK 205 straight into LMK 110.', moduleId: 'health-pulse' }
  ],
  relatedLabTools: [
    { title: 'Content Decay & Freshness Triage', description: 'Scores aging web pages and guides by traffic impact and age so small content ops teams refresh what actually matters first.', url: '/projects/editorial-search-studio/?module=content-decay-triage' },
    { title: 'CMS Editor Training & Brand Sandbox', description: 'Practice space where editors learn WCAG links, heading hierarchy, and clean publishing before touching live pages.', url: '/projects/web-launch-care-suite/?module=cms-editor-sandbox' },
    { title: 'SME Interview & Nudge Kit', description: 'Short templates for getting straight answers from busy subject matter experts in 15 minutes instead of chasing 10 Slack threads.', url: '/projects/agency-ops-os/?module=sme-interview-kit' },
    { title: 'The Place Ledger (Housing & Cities)', description: 'My personal housing lab on cgibsonlab.com comparing rent versus buy math, walkability, and neighborhood tradeoffs.', url: '/projects/place-ledger/' }
  ]
};
