// Outreach Templates (Q20), 5-Stage Escalation Ladder (Q21), Self-Serve Async Kits (Q22), JD Scorecard (Q5), Friction Log & GA4 Baselines

export const ESCALATION_STAGES = [
  { stage: 0, day: 0, label: 'Day 0 — Warm Request', tone: 'Warm & Collaborative', color: 'teal', hint: 'Initial async request with a 2-minute fill-in-the-blank prompt so no meeting is needed.' },
  { stage: 1, day: 2, label: 'Day 2 — Warm Casual Bump', tone: 'Casual & Light', color: 'blue', hint: 'Quick top-of-inbox nudge on Outlook or Teams so it doesn’t slip.' },
  { stage: 2, day: 4, label: 'Day 4 — Friendly Bump', tone: 'Friendly & Specific', color: 'amber', hint: 'Re-states the 2–3 exact items needed and offers to take rough bullets.' },
  { stage: 3, day: 8, label: 'Day 8 — Firm Deadline + Default Action', tone: 'Crisp & Clear', color: 'coral', hint: 'States exact publish date and what will publish by default unless you hear back.' },
  { stage: 4, day: 12, label: 'Day 12 — Polite Manager CC / Blocker Log', tone: 'Objective & Documented', color: 'crimson', hint: 'Polite CC to Kortnee Anderson + logged in Friction/Blocker tracker so delays never fall on you.' }
];

export const OUTREACH_TEMPLATES = [
  {
    id: 'tpl-event',
    name: 'Request Event Details, Graphics & Ticket Link',
    defaultContactId: 'gk-bilal-timea',
    subject: 'Quick web details needed: {{topic}} (2-min reply — no meeting needed)',
    body: `Hi {{firstName}},

I’m getting {{pageName}} ready to feature {{topic}} so alumni and supporters can find it easily. To save us both a meeting, could you reply with these quick details by {{dueDate}}?

1. Event title, date, time & location (or virtual link):
2. Registration / ticket URL:
3. 2-sentence description (what alumni get out of attending):
4. Contact email for attendee questions (and any graphic/photo if ready):

Rough bullets are totally fine — I’ll format everything for the page and send you a quick preview link before it goes live.

Best,
Christian`
  },
  {
    id: 'tpl-newsletter',
    name: 'Request Monthly Newsletter Blurbs (Beyond the Yard)',
    defaultContactId: 'gk-kortnee',
    subject: 'Beyond the Yard — {{topic}} content call (due {{dueDate}})',
    body: `Hi {{firstName}},

I’m putting together the {{topic}} issue of Beyond the Yard (both the Mailchimp send and the web archive on alum.howard.edu).

Could you drop any priority stories, upcoming events, or giving links your team wants included by {{dueDate}}? Just reply with:
- Headline / topic:
- 2–3 bullet points (or link to draft):
- Target CTA link (registration, article, or GiveCampus page):
- Photo credit / link (if available):

Once everything is in, I’ll circulate the test preview for Comms + leadership sign-off and update the web archive the same day it sends.

Thanks,
Christian`
  },
  {
    id: 'tpl-stats',
    name: 'Request Updated Donor/Impact Stats & Quotes (Your Gift At Work)',
    defaultContactId: 'gk-crystal',
    subject: 'Updating Your Gift At Work (replacing 2023 numbers) — quick 4-stat check',
    body: `Hi {{firstName}},

I’m refreshing giving.howard.edu/your-gift-at-work, which is currently still displaying 2023 philanthropy figures. To get donors current proof of impact without needing a long meeting, could you confirm or share our latest approved numbers by {{dueDate}}?

1. Latest Endowment Total (currently shows $809M from 2023):
2. Latest Annual Total Gifts Raised (currently shows $60.4M):
3. Latest Alumni Giving Rate (currently shows 10%):
4. Latest Count of $100k+ Gifts (or another headline stat leadership prefers):

If any of those should be swapped for a better metric or paired with a recent student/donor quote, just let me know and I’ll build the refreshed section right away.

Best,
Christian`
  },
  {
    id: 'tpl-signoff',
    name: 'Request Page Copy Review & Sign-Off Before Publishing',
    defaultContactId: 'gk-kortnee',
    subject: 'Ready for quick review: {{pageName}} (target live: {{dueDate}})',
    body: `Hi {{firstName}},

I’ve updated {{pageName}} with the latest changes for {{topic}}. Here’s what changed:
- [Change 1]
- [Change 2]

Preview / Live Link: {{pageUrl}}

Could you give this a quick look and reply "good to go" (or flag any edits) by {{dueDate}}? Once confirmed, I’ll lock it in and log it in this month’s web update summary.

Best,
Christian`
  },
  {
    id: 'tpl-profile',
    name: 'Request New Staff Headshot, Title & Profiles.Howard.edu Bio',
    defaultContactId: 'gk-jennifer-oboh',
    subject: 'Quick 3-minute step to add you to DAR’s Meet the Team page',
    body: `Hi {{firstName}},

We’re updating DAR’s Meet the Team directory (our second most-visited page on dar.howard.edu) and adding direct team contacts to our key Giving and Alumni pages so donors and alumni can reach the right people faster.

Because our directory pulls automatically from Howard’s central profile system, could you take 3 minutes to submit or refresh your listing at https://profiles.howard.edu by {{dueDate}}?
- Preferred Name & Pronouns (standard capitalization)
- Exact Title & DAR Unit
- Howard Email Address & Headshot

Let me know once you submit (or reply with your title/bio if you’re also being featured on {{pageName}}) and I’ll verify it populates cleanly.

Best,
Christian`
  },
  {
    id: 'tpl-checkin',
    name: 'Pitch Biweekly 15-Min Check-In (or 2-Min Async Email Option)',
    defaultContactId: 'gk-maria',
    subject: 'Keeping {{topic}} web pages fresh without extra meetings',
    body: `Hi {{firstName}},

I’m setting up a lightweight system to keep {{pageName}} and your team’s upcoming campaigns updated automatically—so you don’t have to chase web edits at the last minute.

We can handle this whichever way is easiest for your calendar:
- Option A (Async — 2 min every other Monday): I send a 3-question check-in email; you reply "no changes" or drop rough bullets/links.
- Option B (Quick 15-min biweekly Teams sync): We run through upcoming events/campaigns for the next 60 days together.

Which option works better for your team starting next week?

Best,
Christian`
  },
  {
    id: 'tpl-nudge-gentle',
    name: 'Day 2 / Day 4 Gentle Follow-Up Nudge',
    defaultContactId: 'gk-bilal-timea',
    subject: 'Quick bump: {{topic}} for {{pageName}}',
    body: `Hi {{firstName}},

Floating this back to the top of your inbox in case it got buried! Whenever you have two minutes, even rough bullets or a registration link for {{topic}} is plenty for me to get {{pageName}} updated ahead of {{dueDate}}.

Thanks!
Christian`
  },
  {
    id: 'tpl-nudge-firm',
    name: 'Day 8 Firm Deadline / Default-Action Nudge',
    defaultContactId: 'gk-bilal-timea',
    subject: 'Publishing {{pageName}} on {{dueDate}} — defaulting unless edits arrive',
    body: `Hi {{firstName}},

Quick heads-up on timing: I’m scheduled to update {{pageName}} on {{dueDate}} so alumni/donors aren’t seeing outdated info for {{topic}}.

Unless I receive updated copy or links by {{dueDate}} at 2:00 PM, I’ll go ahead with our clean default update ({{defaultAction}}) so the page stays accurate, and we can always swap in additions later.

Just reply here if you’d like me to hold or tweak anything before then!

Best,
Christian`
  }
];

export const SELF_SERVE_KITS = [
  {
    id: 'kit-event',
    title: '2-Minute Event Submission Kit',
    forWho: 'Alumni Relations, HUAA Clubs, School Events',
    copyText: `DAR WEB EVENT SUBMISSION (Reply in 2 min — no meeting needed)
• Event Name:
• Date, Start/End Time & Timezone:
• Location (Venue + Street Address + Zip, OR Virtual):
• Registration / Ticket Link:
• 2-Sentence Description (Why alumni should attend):
• Contact Email for Questions:
• Target Publish Date & Graphic/Photo Link (if any):`
  },
  {
    id: 'kit-bty',
    title: 'Beyond the Yard Newsletter Blurb Kit',
    forWho: 'Writers, Annual Giving, Alumni Relations, Stewardship',
    copyText: `BEYOND THE YARD — NEWSLETTER ITEM SUBMISSION
• Target Month Issue:
• Section (Feature / Hilltop Highlight / Alumni Spotlight / Giving / Athletics):
• Headline:
• 2–3 Sentence Summary (or link to full article):
• Primary CTA Button Label + URL:
• Photo Link + Alt Text / Caption:`
  },
  {
    id: 'kit-profile',
    title: 'Meet the Team & Page-Embed Bio Kit',
    forWho: 'DAR HR (Jennifer Oboh), New Hires & Unlisted Staff',
    copyText: `DAR STAFF PROFILE & PUBLIC PAGE CONTACT KIT
• Full Name (Standard Case) & Credentials:
• Exact Job Title & DAR Team/Unit:
• Howard Email Address (verify spelling):
• Pronouns (optional):
• 3–4 Bullet Points: "What I Can Help You With" (for team-embedded pages):
• Completed Profiles.Howard.edu? [Yes / Need Link]
• High-Res Headshot Link:`
  },
  {
    id: 'kit-impact',
    title: 'Donor Impact Story & Stat Kit (Your Gift At Work)',
    forWho: 'Institutional Stewardship, Donor Relations & Advancement Services',
    copyText: `YOUR GIFT AT WORK — IMPACT STORY / STAT SUBMISSION
• Story / Stat Type (Student Quote / Donor Spotlight / Annual Metric):
• Headline Stat or Dollar Impact:
• Quote (2–3 sentences) + Name, Class Year & Major/Title:
• Approved Photo Link + Photo Release Confirmed? [Yes / Pending]:
• Related Giving Fund URL (GiveCampus or giving.howard.edu):`
  }
];

export const JD_SCORECARD = [
  { id: 'jd-1', num: 1, title: 'Drupal CMS coordination, page creation, design & templates', status: 'Partially Doing', blocker: 'OUC restricts CSS/custom components; limited to drag-and-drop widgets.', move: 'Standardize the Institutional Stewardship team-embed layout as a reusable DAR page blueprint across 10 key pages.', track: true },
  { id: 'jd-2', num: 2, title: 'Coordinating CMS training & building a cadre of DAR content editors', status: 'Never Asked', blocker: 'No management mandate yet.', move: 'Replace risky CMS logins with 2-Minute Self-Serve Async Submission Kits so teams feed clean content without breaking layouts.', track: false },
  { id: 'jd-3', num: 3, title: 'Working directly with OUC & its website vendor on site issues', status: 'Never Asked', blocker: 'OUC gatekeeping; never formally introduced as technical liaison.', move: 'Open crisp, evidence-backed OUC tickets (starting with the 709-URL http:// sitemap SEO bug) to establish technical credibility.', track: true },
  { id: 'jd-4', num: 4, title: 'Tracking website analytics (GA4) & monitoring SEO recommendations', status: 'Blocked (Mostly)', blocker: 'GA4 is View-Only (OUC-built dashboard); zero Google Search Console access.', move: 'Combine GA4 snapshots + Mailchimp CTR + Sitemap/SEO audits into a Monthly 1-Page Impact Brief for leadership.', track: true },
  { id: 'jd-5', num: 5, title: 'Running project management / intake system for DAR web requests', status: 'Blocked (Mostly)', blocker: 'Wrike is controlled by Comms Coordinator; colleagues bypass it via hallway/Teams.', move: 'Track all Wrike + side-channel requests in your Command Log with clear turnaround SLAs so your throughput is undeniable.', track: true },
  { id: 'jd-6', num: 6, title: 'Producing web graphics, landing pages & digital campaign collateral', status: 'Don’t Want (Covered)', blocker: 'Handled by dedicated Graphic Designer (Keila Lau-Lopez).', move: 'Stay cleanly in your lane — request sized hero/email assets via async brief rather than duplicating Keila’s role.', track: false },
  { id: 'jd-7', num: 7, title: 'Gathering content from staff, faculty, administrators & students', status: 'Partially Doing', blocker: 'Colleagues ignore ad-hoc meeting invites; 95% of week spent waiting.', move: 'Deploy the 5-Stage Escalation Ladder (Day 0→2→4→8→12) + Async Submission Kits to automate collection without meetings.', track: true },
  { id: 'jd-8', num: 8, title: 'Monitoring DAR site content regularly for timeliness & accuracy', status: 'Doing It', blocker: 'Manual page-by-page checking with no calendar triggers.', move: 'Use the Seasonal Playbook + Daily Page Advisor + 709-URL Cleanup Queue to catch expirations (like Jan 1 Charter Day flip) before anyone notices.', track: true },
  { id: 'jd-9', num: 9, title: 'Photographing, videotaping & editing DAR/University events', status: 'Outdated / Never Asked', blocker: 'Not part of current role expectation.', move: 'Keep out of scope; request approved event B-roll/photos from OUC DAM or event photographers.', track: false },
  { id: 'jd-10', num: 10, title: 'Establishing and documenting DAR web best practices', status: 'Partially Doing', blocker: 'No existing processes or standards — wide open runway!', move: 'Biggest raise/remote lever: own the DAR Web + Email Governance Playbook, QA checklists, and Monthly Impact Brief.', track: true }
];

export const INITIAL_FRICTION_LOG = [
  { id: 'fr-1', date: '2026-12-30', owner: 'OUC (Central Web)', category: 'Technical SEO', title: 'All 3 Drupal XML Sitemaps output http:// instead of https:// (709 URLs)', impact: 'Dilutes canonical HTTPS signals across alum, giving, and dar.', status: 'Ready to Submit' },
  { id: 'fr-2', date: '2026-12-30', owner: 'OUC (Central Web)', category: 'CMS Permissions', title: 'No custom component/CSS editing in Drupal — caused stakeholder to build external Claude site', impact: 'Assoc. Director of Alumni Relations bypassed Howard ecosystem after rushed Drupal constraints.', status: 'Documented Receipt' },
  { id: 'fr-3', date: '2026-12-30', owner: 'OUC (Central Web)', category: 'Analytics / SEO Access', title: 'GA4 is View-Only and zero Google Search Console access', impact: 'Limits custom conversion funnels & automated search error monitoring (JD Accountability #4).', status: 'Access Requested / Logged' },
  { id: 'fr-4', date: '2026-12-30', owner: 'DAR HR / Operations', category: 'Process Gap', title: 'Profiles.Howard.edu is not part of DAR HR onboarding', impact: 'Active directors (Annual Giving, Planned Giving, Grant Writer, Comms) missing from Meet the Team (1,581 FY26 users).', status: 'Proposed Monthly Fix' },
  { id: 'fr-5', date: '2026-12-30', owner: 'Advancement Services / Comms', category: 'Email Data Hygiene', title: 'Mailchimp has 7 ad-hoc import tags and 0 active segments; CRM sync status unconfirmed', impact: 'Prevents targeted young-alumni, regional DMV, and donor-stewardship email journeys.', status: 'Jan 2027 Audit Action' }
];

export const INITIAL_OUTREACH_ITEMS = [
  {
    id: 'out-1',
    title: 'Charter Day 2027 — Confirm 103rd Sponsors & Jan 1 $750 Flip',
    contactId: 'gk-maria',
    pageId: 'pg-cd-sponsor',
    channel: 'Email',
    sentDate: '2026-12-30',
    dueDate: '2027-01-05',
    defaultAction: 'Flip ticket copy to $750 regular rate on Jan 1 and keep 102nd sponsor archive labeled clearly until 103rd logos arrive',
    status: 'Waiting',
    notes: 'Fast responder — also confirm AGP email send dates.'
  },
  {
    id: 'out-2',
    title: 'Your Gift At Work — Updated FY25/FY26 Endowment & Giving Metrics',
    contactId: 'gk-crystal',
    pageId: 'pg-giving-ygaw',
    channel: 'Email',
    sentDate: '2026-12-26',
    dueDate: '2027-01-15',
    defaultAction: 'Hide empty Announcements widget and replace stale 2023 numbers with latest verified Donor Impact Report metrics',
    status: 'Waiting',
    notes: 'Also confirm whether Mailchimp syncs with CRM or uses manual CSV uploads.'
  },
  {
    id: 'out-3',
    title: 'Q1 2027 Non-Sports Alumni Events + Golden Reunion Video Title',
    contactId: 'gk-bilal-timea',
    pageId: 'pg-alum-events',
    channel: 'Email + Teams',
    sentDate: '2026-12-22',
    dueDate: '2027-01-08',
    defaultAction: 'Feature Charter Day 2027 & Golden Reunion 2027 promos above campus athletics schedule',
    status: 'Waiting',
    notes: 'Pitch 2-minute biweekly async Event Kit to eliminate in-person chasing.'
  },
  {
    id: 'out-4',
    title: 'HUAA President Welcome Letter (Karen E. Shropshire) + Q1 HUAA Events',
    contactId: 'gk-kaleab-karen',
    pageId: 'pg-alum-huaa',
    channel: 'Email',
    sentDate: '2026-12-20',
    dueDate: '2027-01-12',
    defaultAction: 'Remove expired Bison at Basel card and highlight Submit an HUAA Event form',
    status: 'Waiting',
    notes: 'Route strictly through Kaleab Debebe.'
  },
  {
    id: 'out-5',
    title: 'January Beyond the Yard Content Lock & Mailchimp Handoff Confirmation',
    contactId: 'gk-kortnee',
    pageId: 'pg-alum-bty',
    channel: 'Teams / 1:1',
    sentDate: '2026-12-28',
    dueDate: '2027-01-06',
    defaultAction: 'Backfill Oct–Dec 2026 archive on alum.howard.edu and prep January template with UTM tracking',
    status: 'Waiting',
    notes: 'Pitch Monthly 1-Page Web + Email Impact Brief during Tuesday 1:1.'
  },
  {
    id: 'out-6',
    title: 'Planned Giving 2026–2027 Newsletters, Jan Survey & Team Bio Card',
    contactId: 'gk-shari',
    pageId: 'pg-giving-planned',
    channel: 'Email',
    sentDate: '2026-12-29',
    dueDate: '2027-01-14',
    defaultAction: 'Archive Summer/Fall 2025 newsletter block and prepare Institutional Stewardship-style contact card',
    status: 'Waiting',
    notes: 'Ask Shari to complete Profiles.Howard.edu as well.'
  }
];

export const GA4_BASELINE_STATS = {
  period: 'Fiscal 2026 Baseline (dar.howard.edu)',
  totalUsers: 4095,
  newUsers: 4006,
  engagedSessions: 2408,
  engagementRate: 45.9,
  totalViews: 6716,
  topPages: [
    { path: '/', users: 2530, sessions: 3093, engagement: '38.7%' },
    { path: '/meet-team', users: 1581, sessions: 2159, engagement: '70.4%' },
    { path: '/contact', users: 290, sessions: 359, engagement: '58.5%' },
    { path: '/our-mission', users: 137, sessions: 179, engagement: '78.8%' },
    { path: '/LOHUScholarship', users: 43, sessions: 48, engagement: '52.1%' }
  ],
  marchPeak: {
    label: 'March 2026 (Charter Day Surge)',
    totalUsers: 4987,
    views: 12014,
    viewsGrowth: '+159.0%',
    engagementRate: '39.9%'
  }
};
