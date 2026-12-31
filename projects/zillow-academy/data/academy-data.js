/**
 * Zillow Academy — Scaled Agent Learning Ops Workbench Data
 */
window.ZILLOW_ACADEMY_DATA = {
  modules: [
    { id: 'drift-radar', number: '01', viewScope: 'both', tag: 'Agent + Learning Ops', accent: '#006AFF',
      opsTitle: 'Product-Release Drift Radar', agentTitle: 'What Just Changed in Your Tools',
      opsSummary: 'Select a Zillow product ship (like Follow Up Boss Homes Tab) to flag every stale Rise 360 lesson, Vimeo clip, and screenshot—and auto-build an SME review brief.',
      agentSummary: 'Calm 60-second "What’s New" cards showing only the screen changes that affect your next showing—zero LMS clutter.',
      realWorldNote: 'Product teams ship fast, and training screenshots go stale quietly. Catching drift on release day prevents agents from hitting mismatched buttons during live client meetings.' },
    { id: 'guide-finder', number: '02', viewScope: 'both', tag: 'Agent + Learning Ops', accent: '#0D4599',
      opsTitle: 'Search Dead-End & Findability Map', agentTitle: '5-Minute Agent Guide Finder',
      opsSummary: 'Surfaces top failed agent searches, zero-result queries, and drop-off points so Learning Ops fixes findability with real data instead of guesses.',
      agentSummary: 'Zero-jargon quick finder: pick how many minutes you have between showings and get straight to the exact 2-to-5-minute workflow.',
      realWorldNote: 'Agents rarely have 45 minutes for a full course between showings. When search returns dead ends, they abandon the LMS and ping support instead.' },
    { id: 'intake-queue', number: '03', viewScope: 'ops-only', tag: 'Learning Ops Only', accent: '#006AFF',
      opsTitle: 'Content Update Intake & Turnaround Queue', agentTitle: 'Content Update Intake Queue',
      opsSummary: 'Turns scattered SME Slack pings into scored tickets (Compliance/Broken Flow vs. Product Change vs. Copy Polish) with SLA turnaround tracking and queue risk.',
      agentSummary: 'Internal Learning Ops workflow.',
      realWorldNote: 'Without structured intake scoring, loud "copy polish" asks jump ahead of silent broken links or compliance changes.' },
    { id: 'qa-gate', number: '04', viewScope: 'ops-only', tag: 'Learning Ops Only', accent: '#147A4F',
      opsTitle: 'Pre-Publish Accessibility & SCORM Release Gate', agentTitle: 'QA Release Gate',
      opsSummary: 'Hard-locked QA gate checking WCAG contrast, Vimeo captions/transcripts, Rise 360 SCORM completion triggers, links, and Docebo permissions before publish.',
      agentSummary: 'Internal Learning Ops workflow.',
      realWorldNote: 'One missing SCORM completion trigger or uncaptioned Vimeo clip creates dozens of support tickets and locks out agents watching on mute between appointments.' },
    { id: 'health-pulse', number: '05', viewScope: 'ops-only', tag: 'Learning Ops Only', accent: '#0D4599',
      opsTitle: 'Course Health, MAU & Freshness Pulse', agentTitle: 'Course Health Pulse',
      opsSummary: 'Tracks Monthly Active Users (MAU), stale (>90 day) modules, and duplicate/low-completion assets—with a 1-click Program Manager Prioritization Brief.',
      agentSummary: 'Internal Learning Ops workflow.',
      realWorldNote: 'Catalog bloat quietly ruins search quality. Retiring or merging duplicate low-MAU courses makes the good training twice as easy to find.' },
    { id: 'source-ledger', number: '06', viewScope: 'ops-only', tag: 'Learning Ops Only', accent: '#111116',
      opsTitle: 'Source-File & Revision Ledger', agentTitle: 'Source-File Ledger',
      opsSummary: 'Maps every published Zillow Academy course to its Articulate Rise 360 source, Vimeo ID, Canva thumbnail, caption .vtt file, and revision log so SME turnover never breaks a module.',
      agentSummary: 'Internal Learning Ops workflow.',
      realWorldNote: 'When an SME rotates off or leaves, orphaned Rise 360 copies and missing caption files turn a 10-minute edit into a full rebuild.' }
  ],
  releases: [
    { id: 'fub-homes-v24', name: 'Follow Up Boss Homes Tab & Zillow Reporting v2.4', date: 'Shipped Today · 9:00 AM PT', product: 'Follow Up Boss',
      summary: 'Moves buyer property alerts into the unified Homes Tab inside FUB and updates Zillow Preferred conversion reporting columns.',
      affectedCourseIds: ['FUB-101', 'FUB-204', 'ZPR-302'],
      agentBullets: [
        'Saved buyer searches and ShowingTime tour notes now live together under the new Homes Tab on every contact record.',
        'Smart Messages now pull live price-drop context directly from the Homes Tab without copy-pasting MLS links.',
        'Zillow Reporting in FUB now splits "Tour Requested" and "Tour Completed" into two separate columns.'
      ],
      smeOwner: 'Elena Rostova (FUB Enablement SME)' },
    { id: 'showcase-media-v31', name: 'Listing Marketing Showcase AI Sky & Floorplan Refresh', date: 'Scheduled Next Tuesday', product: 'Listing Marketing',
      summary: 'Adds 1-click interactive floorplan tagging and updated photographer delivery handoff inside Listing Showcase.',
      affectedCourseIds: ['LMK-110', 'LMK-205'],
      agentBullets: [
        'Interactive floorplans now attach room photos automatically when your Showcase photographer uploads.',
        'Sellers receive a single shareable pre-launch preview link instead of two separate emails.'
      ],
      smeOwner: 'Devon Brooks (Listing Media SME)' },
    { id: 'zpro-profile-v18', name: 'Zillow Pro Agent Profile & Review Request Flow', date: 'Shipped 14 Days Ago', product: 'Zillow Pro',
      summary: 'Streamlines post-closing review requests and adds verified neighborhood sales badges to Zillow Pro profiles.',
      affectedCourseIds: ['ZPO-102', 'ZPO-215'],
      agentBullets: [
        'You can now text a 1-tap past-client review link straight from your Zillow Pro dashboard.',
        'Verified local sales badges update automatically once MLS closing records sync.'
      ],
      smeOwner: 'Priya Nair (Zillow Pro Product Marketing)' }
  ],
  courses: [
    { id: 'FUB-101', title: 'Follow Up Boss Essentials: Speed-to-Lead in 5 Minutes', product: 'Follow Up Boss', duration: '5 min', mau: 4820, completionRate: 84, daysSinceVerified: 38, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE-FUB-101-v4.2', vimeoId: 'vimeo.com/zacademy/8924102', canvaThumb: 'ZA_Thumb_FUB101_v3.canva', captionFile: 'FUB101_en_US.vtt', sme: 'Elena Rostova',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026-11-22', note: 'Verified mobile app screenshots and Action Plan defaults.' }, { date: '2026-08-14', note: 'Added 2-minute speed-to-lead quick-reference PDF.' }],
      agentSummary: 'Set up instant lead routing, first-response text templates, and mobile push alerts so new buyers hear from you in under 2 minutes.' },
    { id: 'FUB-204', title: 'Follow Up Boss Smart Messages & Homes Tab Workflows', product: 'Follow Up Boss', duration: '4 min', mau: 3910, completionRate: 79, daysSinceVerified: 62, status: 'qa-blocked', duplicateRisk: false,
      riseId: 'RISE-FUB-204-v2.9', vimeoId: 'vimeo.com/zacademy/9012844', canvaThumb: 'ZA_Thumb_FUB204_v2.canva', captionFile: 'MISSING — Needs .vtt upload', sme: 'Elena Rostova',
      qa: { wcag: true, captions: false, scorm: true, links: true, docebo: true, screenshots: false },
      revisions: [{ date: '2026-10-29', note: 'Drafted Homes Tab walkthrough; Vimeo caption file still pending.' }, { date: '2026-07-19', note: 'Updated Smart List filter examples for buyer follow-up.' }],
      agentSummary: 'Use Smart Messages between showings to send personalized listing updates without typing from scratch on your phone.' },
    { id: 'ZPR-302', title: 'Zillow Preferred: Connection Quality & FUB Reporting', product: 'Zillow Preferred', duration: '6 min', mau: 3420, completionRate: 81, daysSinceVerified: 54, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE-ZPR-302-v3.1', vimeoId: 'vimeo.com/zacademy/9104431', canvaThumb: 'ZA_Thumb_ZPR302_v3.canva', captionFile: 'ZPR302_en_US.vtt', sme: 'Marcus Vance',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026-11-06', note: 'Refreshed Preferred connection metrics and Docebo branch rules.' }],
      agentSummary: 'Understand how response time, tour follow-through, and FUB status updates keep your Zillow Preferred performance strong.' },
    { id: 'ZPO-102', title: 'Zillow Pro Launchpad: Profile, Reviews & Buyer Alerts', product: 'Zillow Pro', duration: '5 min', mau: 5190, completionRate: 88, daysSinceVerified: 21, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE-ZPO-102-v5.0', vimeoId: 'vimeo.com/zacademy/9220118', canvaThumb: 'ZA_Thumb_ZPO102_v5.canva', captionFile: 'ZPO102_en_US.vtt', sme: 'Priya Nair',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026-12-10', note: 'Full refresh for Zillow Pro Q4 profile badges and 1-tap review flow.' }],
      agentSummary: 'Polish your Zillow Pro bio, request past-client reviews in 60 seconds, and turn on clean neighborhood activity alerts.' },
    { id: 'ZPO-215', title: 'Explaining the Zestimate in Listing Appointments', product: 'Zillow Pro', duration: '3 min', mau: 4110, completionRate: 91, daysSinceVerified: 44, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE-ZPO-215-v2.4', vimeoId: 'vimeo.com/zacademy/8834120', canvaThumb: 'ZA_Thumb_ZPO215_v2.canva', captionFile: 'ZPO215_en_US.vtt', sme: 'Priya Nair',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026-11-17', note: 'Added plain-English seller talking points for off-market renovations.' }],
      agentSummary: 'Three calm, honest sentences for explaining how a Zestimate starts the pricing conversation—and how to update missing home facts.' },
    { id: 'LMK-110', title: 'Listing Showcase: Pre-Shoot Prep & Seller Pitch', product: 'Listing Marketing', duration: '5 min', mau: 2890, completionRate: 76, daysSinceVerified: 29, status: 'healthy', duplicateRisk: false,
      riseId: 'RISE-LMK-110-v3.5', vimeoId: 'vimeo.com/zacademy/9188201', canvaThumb: 'ZA_Thumb_LMK110_v3.canva', captionFile: 'LMK110_en_US.vtt', sme: 'Devon Brooks',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026-12-02', note: 'Updated seller prep checklist and photographer booking screenshots.' }],
      agentSummary: 'Walk sellers through Listing Showcase benefits in 3 minutes and hand your photographer a zero-chaos shoot checklist.' },
    { id: 'LMK-205', title: 'Listing Marketing Legacy Video Walkthrough (2025)', product: 'Listing Marketing', duration: '12 min', mau: 340, completionRate: 41, daysSinceVerified: 146, status: 'stale', duplicateRisk: true,
      riseId: 'RISE-LMK-205-v1.1', vimeoId: 'vimeo.com/zacademy/7410092', canvaThumb: 'ZA_Thumb_LMK205_v1.canva', captionFile: 'LMK205_en_US.vtt', sme: 'Unassigned (Previous SME Rotated)',
      qa: { wcag: true, captions: true, scorm: false, links: false, docebo: true, screenshots: false },
      revisions: [{ date: '2026-08-06', note: 'Flagged as overlapping with LMK-110; low completion rate.' }],
      agentSummary: 'Older 12-minute listing media walkthrough slated to merge into LMK-110.' },
    { id: 'ZPR-109', title: 'Fair Housing & First-Showing Compliance Refresher', product: 'Zillow Preferred', duration: '5 min', mau: 4650, completionRate: 93, daysSinceVerified: 112, status: 'stale', duplicateRisk: false,
      riseId: 'RISE-ZPR-109-v4.0', vimeoId: 'vimeo.com/zacademy/8512904', canvaThumb: 'ZA_Thumb_ZPR109_v4.canva', captionFile: 'ZPR109_en_US.vtt', sme: 'Marcus Vance',
      qa: { wcag: true, captions: true, scorm: true, links: true, docebo: true, screenshots: true },
      revisions: [{ date: '2026-09-10', note: 'Annual Fair Housing scenario audit completed; due for Q1 verification.' }],
      agentSummary: 'Fast, practical language guardrails for answering buyer neighborhood questions objectively and staying 100% Fair Housing compliant.' }
  ],
  deadEndSearches: [
    { id: 'ds-1', query: 'fub smart messages between showings', searchesPerMonth: 612, zeroResultRate: 64, dropOffPoint: 'Search bar -> old 2024 webinar PDF', recommendedFix: 'Add synonym tag "FUB Smart Messages" to FUB-204 and pin 2-min quick card at top of search.', ticketCreated: false },
    { id: 'ds-2', query: 'fix wrong zestimate beds baths', searchesPerMonth: 485, zeroResultRate: 51, dropOffPoint: 'Agents type "wrong zestimate" but course is titled "Pricing Conversations"', recommendedFix: 'Add plain-English subtitle & search tags to ZPO-215 ("Claim Home & Update Facts").', ticketCreated: false },
    { id: 'ds-3', query: 'docebo certificate not showing complete', searchesPerMonth: 328, zeroResultRate: 78, dropOffPoint: 'Legacy LMK-205 SCORM completion trigger fails on iOS Safari', recommendedFix: 'Retire LMK-205 or re-export Rise 360 SCORM 2004 with 80% scroll completion trigger.', ticketCreated: false },
    { id: 'ds-4', query: 'showingtime lockbox jammed protocol', searchesPerMonth: 274, zeroResultRate: 44, dropOffPoint: 'Buried on slide 14 of a 20-minute onboarding deck', recommendedFix: 'Extract a standalone 90-second mobile card inside the Agent Guide Finder.', ticketCreated: false }
  ],
  intakeTickets: [
    { id: 'ZA-412', title: 'Upload missing Vimeo .vtt captions & Homes Tab screenshots for FUB-204', requester: 'Elena Rostova (FUB SME)', category: 'Compliance / Broken Flow', priority: 'P1', slaDays: 2, ageDays: 1, status: 'In QA', courseId: 'FUB-204' },
    { id: 'ZA-415', title: 'Annual Q1 Fair Housing refresher legal review (ZPR-109 >90 days)', requester: 'Legal & Compliance Ops', category: 'Compliance / Broken Flow', priority: 'P1', slaDays: 3, ageDays: 2, status: 'In Review', courseId: 'ZPR-109' },
    { id: 'ZA-418', title: 'Retire duplicate 2025 Listing Marketing video (LMK-205) & redirect links', requester: 'Learning Ops Audit', category: 'Product Change', priority: 'P2', slaDays: 5, ageDays: 3, status: 'Queued', courseId: 'LMK-205' },
    { id: 'ZA-421', title: 'Tighten intro headline copy on Zillow Pro Launchpad welcome slide', requester: 'Brand Marketing', category: 'Copy Polish', priority: 'P3', slaDays: 10, ageDays: 4, status: 'Queued', courseId: 'ZPO-102' }
  ],
  triageExamples: [
    { id: 't-caption', group: 'Accessibility & QA', label: 'A published FUB training video is missing Vimeo captions and transcripts.', route: 'HOTFIX', routeLabel: 'Same-Day Ops Hotfix (P1)', why: 'Agents frequently watch short clips on mute in a driveway or open-house kitchen, and missing captions fail WCAG 2.1 AA.', nextStep: 'Block new publishing in Tool 04 QA Gate, attach the verified .vtt file, and re-test mobile playback immediately.', moduleId: 'qa-gate' },
    { id: 't-fub-ship', group: 'Product Release Drift', label: 'Follow Up Boss ships a renamed tab ("Homes Tab") that changes 3 course screenshots.', route: 'SME_BRIEF', routeLabel: 'Drift Radar + 48-Hr SME Review (P2)', why: 'Old screenshots erode trust fast—agents think the training is outdated and stop using Zillow Academy.', nextStep: 'Run the Product-Release Drift Radar (Tool 01), auto-generate the 3-course SME review brief, and update Rise 360 blocks in one batch.', moduleId: 'drift-radar' },
    { id: 't-search', group: 'Agent Findability', label: '485 agents searched "fix wrong zestimate" last month and bounced off a zero-result page.', route: 'HOTFIX', routeLabel: '15-Minute Search Synonym Fix', why: 'You do not need a new course—ZPO-215 already answers this, but uses internal phrasing instead of how agents talk.', nextStep: 'Add plain-English search tags inside Docebo from Tool 02’s Search Dead-End Map and monitor zero-result drop next week.', moduleId: 'guide-finder' },
    { id: 't-copy', group: 'Stakeholder Request', label: 'A teammate sends a Slack DM asking to rewrite three adjective phrases in a healthy course.', route: 'QUEUE', routeLabel: 'Log as P3 Copy Polish (10-Day SLA)', why: 'Dropping P1 accessibility or product-drift fixes to chase minor phrasing tweaks burns ops capacity without helping agents.', nextStep: 'Route politely through Tool 03 Intake Queue so it bundles cleanly into the next scheduled Rise 360 export.', moduleId: 'intake-queue' },
    { id: 't-duplicate', group: 'Catalog Bloat', label: 'Two Listing Marketing courses cover the same topic—the 2025 one has 41% completion and broken links.', route: 'PM_ESCALATE', routeLabel: 'Flag for Program Manager Archive', why: 'Duplicate courses split MAU and confuse search results; archiving old assets improves Catalog Freshness overnight.', nextStep: 'Generate a 1-click Prioritization Brief from Tool 05 Health Pulse and archive LMK-205 with a redirect to LMK-110.', moduleId: 'health-pulse' }
  ],
  relatedLabTools: [
    { title: 'Content Decay & Freshness Triage', description: 'Scores stale web pages and guides by traffic impact and age so small content ops teams refresh what actually matters first.', url: '/projects/editorial-search-studio/?module=content-decay-triage' },
    { title: 'CMS Editor Training & Brand Sandbox', description: 'Hands-on training space teaching non-technical editors WCAG links, heading hierarchy, and clean publishing without breaking live pages.', url: '/projects/web-launch-care-suite/?module=cms-editor-sandbox' },
    { title: 'SME Interview & Nudge Kit', description: 'Structured templates for pulling clear answers out of busy subject-matter experts in 15 minutes instead of chasing 10 Slack threads.', url: '/projects/agency-ops-os/?module=sme-interview-kit' },
    { title: 'The Place Ledger (Housing & Urbanism Suite)', description: 'My 10-module personal project on cgibsonlab.com exploring real rent vs. buy math, walkability, and neighborhood trade-offs.', url: '/projects/place-ledger/' }
  ]
};
