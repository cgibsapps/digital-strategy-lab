// Per-Page Built-In Tutorials & Non-Task Knowledge Vault Seeds

export const TAB_THEMES = {
  brief:     { color: '#0B2D52', soft: '#E9EFF6', name: 'Deep Navy' },
  ecosystem: { color: '#1F6F54', soft: '#E8F5EF', name: 'Forest Green' },
  outreach:  { color: '#C2410C', soft: '#FDF0EA', name: 'Terracotta' },
  mailchimp: { color: '#6D3B7D', soft: '#F5EEF8', name: 'Royal Plum' },
  staff:     { color: '#0F6B75', soft: '#E8F5F6', name: 'Ocean Teal' },
  calendar:  { color: '#B45309', soft: '#FEF5E6', name: 'Warm Amber' },
  impact:    { color: '#374999', soft: '#EEF0FA', name: 'Executive Indigo' },
  settings:  { color: '#3F3A34', soft: '#F1EEE7', name: 'Warm Charcoal' }
};

export const TAB_TUTORIALS = {
  brief: {
    title: 'How to Use Your 9:00 AM Brief',
    purpose: 'This is your daily cockpit — open it first thing in the morning to see what needs action today without digging through Outlook, Teams, or spreadsheets.',
    sections: [
      { color: '#B02A37', name: 'Red Strip & Nudge Queue', desc: 'Shows urgent expirations (like Charter Day pricing) and colleague requests that have hit Day 2, 4, 8, or 12 without a reply.' },
      { color: '#1F6F54', name: 'Green Daily Page Suggestions', desc: 'Recommends 3–4 exact pages to touch today based on the active date, seasonal peaks, or quiet downtime windows.' },
      { color: '#6D3B7D', name: 'Purple Mailchimp Countdown', desc: 'Tracks days until the next Beyond the Yard send, QA checklist progress, and whether the web archive has been synced.' },
      { color: '#B45309', name: 'Amber Lead-Time & Blockers', desc: 'Alerts you when a 24-week or 8-week outreach window opens so you ask colleagues early instead of scrambling.' },
      { color: '#0B2D52', name: 'Navy 1-Click Launchers', desc: 'Pre-loads common emails straight into the Outreach Composer in one click.' }
    ],
    steps: [
      'Check the Active Date in the top bar (or use "Jump Season..." to preview any month of the year).',
      'Click "Draft Bump" on any overdue colleague request, or click "+ Add / Smart Paste" in the top bar whenever a new email/Wrike request lands in your inbox.',
      'If everyone is quiet today, pick one green "SOLO WIN" item so you still log measurable progress.'
    ]
  },
  ecosystem: {
    title: 'How to Use Web Ecosystem & Cleanup',
    purpose: 'Your living master inventory of alum, giving, and dar pages — replacing your static Google Sheet with live health flags, team-contact embeds, and a solo cleanup backlog.',
    sections: [
      { color: '#1F6F54', name: 'Section 1 — Page Playbook', desc: 'Every core page with why it needs updating, suggested refresh copy, Q8 Team-Contact embed checkboxes, and an Edit button to update details anytime.' },
      { color: '#0B2D52', name: 'Section 2 — Independent Solo Cleanup Queue', desc: 'High-impact fixes (16 test/lorem URLs, typos, Twitter→X, 400+ expired pages) you can ship solo during downtime without waiting on anyone.' },
      { color: '#B45309', name: 'Section 3 — Missing Content Matrix', desc: 'Strategic gaps visitors expect (non-sports events, 2024–2026 impact stats, Young Alumni hub) paired with who owns them.' }
    ],
    steps: [
      'Use the sub-view pills ("All" | "Page Playbook" | "Solo Cleanup" | "Missing Content") to focus on one section at a time.',
      'Click "Edit" on any page to update its notes, status, or owner, or click "+ Add / Smart Paste" → "Web Page" to add a new campaign page.',
      'Click "Mark Updated" when you finish a Drupal edit — it automatically increments your Monthly Impact Brief counter.'
    ]
  },
  outreach: {
    title: 'How to Use Outreach & Follow-Ups',
    purpose: 'Eliminates hallway chasing and unnecessary meetings by turning requests into 2-minute async Outlook/Teams messages tracked on your Day 0 → 2 → 4 → 8 → 12 escalation ladder.',
    sections: [
      { color: '#C2410C', name: 'Section 1 — 5-Stage Escalation Ladder', desc: 'Visual reminder of your tone at each stage: Day 0 warm → Day 2 casual → Day 4 friendly → Day 8 firm default action → Day 12 polite manager CC.' },
      { color: '#0B2D52', name: 'Section 2 — 1-Click Composer', desc: 'Pick a template, colleague, and page, then open directly in Outlook (mailto:) or copy a short Teams ping.' },
      { color: '#B02A37', name: 'Section 3 — Active Colleague Requests', desc: 'Automatically counts days since you sent each request and tells you which nudge button to click next.' },
      { color: '#1F6F54', name: 'Section 4 — Self-Serve Async Kits', desc: '2-minute fill-in-the-blank prompts you can paste to coworkers so they send complete info instead of vague 2-line emails.' }
    ],
    steps: [
      'Received a new Wrike task or Teams ask? Click "+ Add / Smart Paste" in the top bar, paste the message, and auto-populate a tracked item in 5 seconds.',
      'To ask someone for info, choose a template in the Composer, click "Open in Outlook", then click "+ Log Sent & Start Clock".',
      'When they finally reply, click "Mark Received" to clear the reminder.'
    ]
  },
  mailchimp: {
    title: 'How to Use Mailchimp & Email Studio',
    purpose: 'Runs your January 2027 Beyond the Yard takeover, links every email send to its paired website archive update, and turns raw tags into measurable campaigns.',
    sections: [
      { color: '#6D3B7D', name: 'Section 1 — Active Send, Pre-Flight QA & Web Sync', desc: '8-point pre-send checklist plus a 1-click button that logs your send and triggers the Beyond the Yard web archive update.' },
      { color: '#0F6B75', name: 'Section 2 — Tag Cleanup & Campaign Log', desc: 'Shows how to clean the 7 messy import tags into 6 real segments, plus lets you log Open Rate & CTR for every 2027 send.' },
      { color: '#1F6F54', name: 'Section 3 — Existing vs. Missing Email Pitches', desc: 'Maps what goes out today alongside 5 low-lift additions (Monthly Scorecard, New-Grad Welcome, Donor Impact) to elevate your role.' },
      { color: '#C2410C', name: 'Section 4 — Cross-Channel Repurposing Helper', desc: 'Paste one story once to instantly generate Drupal card copy, UTM-tagged Mailchimp copy, and an Events sidebar snippet.' }
    ],
    steps: [
      'Update the Active Issue title and send date at the top, and check off all 8 Pre-Flight QA boxes before hitting send in Mailchimp.',
      'After sending, click "Mark Sent & Trigger Web Sync" and log the campaign’s Open Rate / CTR in the Campaign Log.',
      'Use the Repurposing Helper to get auto-tagged UTM links so GA4 proves your newsletter drives web traffic.'
    ]
  },
  staff: {
    title: 'How to Use Staff, Teams, Cadence & Knowledge Vault',
    purpose: 'Your fully editable org map, colleague reach playbook, recurring meeting tracker, and non-task reference vault (access rules, office routing, and vendor notes).',
    sections: [
      { color: '#0F6B75', name: 'Section 1 — Key Colleagues & Gatekeepers (Editable)', desc: 'Tracks who holds what info, how fast they reply, and the best way to reach them — click Edit or + Add Colleague anytime someone changes roles.' },
      { color: '#374999', name: 'Section 2 — Knowledge & Non-Task Details Vault', desc: 'Stores all non-task institutional knowledge: tool access levels (Q3), political/routing rules, Drupal limits, and vendor contacts.' },
      { color: '#1F6F54', name: 'Section 3 — Meeting Cadence & Async Tracker', desc: 'Tracks current vs. proposed check-ins and lets you check off teams shifted to async-first (building your remote-work case).' },
      { color: '#B45309', name: 'Section 4 — 7-Team Roster & Profiles.Howard.edu Audit', desc: 'Full staff list per unit with 1-click On Site / Missing Profile toggles and + Add Staff buttons.' }
    ],
    steps: [
      'Someone joined, left, or switched roles? Click "Edit" or "+ Add Key Colleague" / "+ Add Staff" right here — no coding needed.',
      'Want to save a non-task rule (e.g., an OUC contact, brand rule, or GiveCampus quirk)? Add it to the Knowledge Vault.',
      'If you add a new person, fill in their optional "Interview Mode Alias" so Interview Mode automatically scrubs their name too!'
    ]
  },
  calendar: {
    title: 'How to Use Annual Calendar & Seasonal Playbooks',
    purpose: 'Maps Howard DAR’s real 12-month rhythm (proven by 2024–2026 sitemaps) and auto-calculates the exact date to send your first outreach using your 24w / 10w / 8w / 4w lead times.',
    sections: [
      { color: '#B45309', name: 'Section 1 — Lead-Time Clock Rules', desc: 'Your custom advance notice windows (24 weeks for flagship events/stats, 10w homepages, 8w newsletter/campaigns, 4w staff updates).' },
      { color: '#0B2D52', name: 'Section 2 — 12-Month Rhythm & Anchors', desc: 'Every confirmed event and campaign with auto-calculated "First Reach-Out" dates — click "+ Add Calendar Event" to add new dates anytime.' },
      { color: '#1F6F54', name: 'Section 3 — Seasonal Content Swap Playbooks', desc: 'Pre-built checklists for Charter Day, Golden Reunion, FY-End, Quiet Weeks, Homecoming, and Year-End so you never stare at a blank page.' }
    ],
    steps: [
      'Use "+ Add Calendar Event" whenever leadership announces a new reception, campaign, or deadline.',
      'Check the mono "First outreach" date under each anchor to stay months ahead of slow teams.',
      'During July or late December, follow the "Quiet Weeks" playbook to ship high-visibility cleanup wins.'
    ]
  },
  impact: {
    title: 'How to Use Completed Work Ledger, Export Studio & Impact Receipts',
    purpose: 'Automatically records everything you check off across the entire dashboard with dates, Before→After proof, and hours saved—then exports crisp, audience-tailored reports between any two dates.',
    sections: [
      { color: '#1F6F54', name: 'Section 1 — Automatic Completed Work Ledger', desc: 'Every page update, solo cleanup fix, colleague turnaround, Mailchimp send, team embed, and async meeting shift auto-logs here with its date and Before→After receipt.' },
      { color: '#6D3B7D', name: 'Section 2 — Date-Range Multi-Format Export Studio', desc: 'Pick any Start/End date + audience tone (Manager 1:1, Raise/Remote Case, Division Recap, Interview) and export a Summary Email, Styled PDF, CSV Spreadsheet, Text/Markdown Doc, or Standalone HTML report.' },
      { color: '#374999', name: 'Section 3 — Monthly 1-Page Executive Brief', desc: '1-click sync pulls your exact ledger totals alongside GA4 + Mailchimp KPIs for leadership.' },
      { color: '#B02A37', name: 'Section 4 — JD Scorecard & CMS Friction Receipts', desc: 'Maps your 10 job responsibilities and logs objective OUC/permission blockers so delays never fall on you.' }
    ],
    steps: [
      'Check off work normally on Tabs 1–5 — it automatically timestamps itself in Section 1 (or click "+ Log Completed Win" for ad-hoc wins).',
      'Before a 1:1, quarterly review, or raise/remote conversation, open Section 2, pick your date range and audience tone, and export the exact format you need (Email, PDF, CSV, TXT/MD, or HTML).',
      'Add a 1-line "Before → After" note to major wins so leadership never suffers from institutional amnesia 6 months later.'
    ]
  },
  settings: {
    title: 'How to Use Sync, Security & Interview Guardrails',
    purpose: 'Controls your Interview Mode scrubbing rules, JSON backups, and Cloudflare D1 cloud syncing between your work computer and home Mac.',
    sections: [
      { color: '#B45309', name: 'Section 1 — Interview Mode & Passcode Security', desc: 'Both Owner Mode and Interview Mode require a passcode. Unlocking with the Interview passcode hard-locks Interview Mode ON so private data can never be revealed.' },
      { color: '#0B2D52', name: 'Section 2 — Backup, Restore & Cloudflare D1 Sync', desc: 'Download a timestamped JSON backup anytime, import on another browser, or sync live to Cloudflare D1.' }
    ],
    steps: [
      'Before an interview, click "Lock" in the top bar and sign back in using your easy Interview passcode (default: demo2027) so your real live database is completely isolated.',
      'Export a JSON backup once a month as an extra safety copy.',
      'Set both DAR_COMMAND_PASSCODE (private) and DAR_INTERVIEW_PASSCODE (easy demo) in Cloudflare Pages Environment Variables.'
    ]
  }
};

export const INITIAL_KNOWLEDGE_NOTES = [
  {
    id: 'kn-1',
    category: 'Access & Tools',
    title: 'Tool Access Matrix (Who Controls What)',
    body: 'Drupal CMS: Limited (drag-and-drop widgets only, controlled by OUC) • GA4: View-Only OUC dashboard • Search Console: None • Mailchimp: Full access (Newsletter handoff Jan 2027 from Kortnee) • GiveCampus: Limited (Jeremy Randall) • Donor CRM: None • Wrike: Limited (Lauren Ivey) • Adobe CC/Canva: Full (ETS, Graphic Designer Keila handles graphics) • DAM Photo Archive: Limited (OUC).',
    updatedAt: '2026-12-30'
  },
  {
    id: 'kn-2',
    category: 'Routing & Politics',
    title: 'HUAA President Karen E. Shropshire Routing Rule',
    body: 'Never contact HUAA President Karen E. Shropshire directly. All correspondence, welcome letter requests, and HUAA event updates must be routed through Kaleab Debebe (Assistant Director, Alumni Relations).',
    updatedAt: '2026-12-30'
  },
  {
    id: 'kn-3',
    category: 'Routing & Politics',
    title: 'Why Meet the Team Is Missing Active Staff (Profiles.Howard.edu)',
    body: 'dar.howard.edu/meet-team and giving.howard.edu/the-team auto-populate ONLY when staff submit their listing at Profiles.Howard.edu. Because HR onboarding does not require it yet, active directors (Felicia Johnson, El Hadji Diagne, Shari Fleming, Akilah Hewitt, Jennifer Oboh, Senior Writer, Social Media Coord.) are missing. Fix via monthly 1-line check-in with HR Manager Jennifer Oboh.',
    updatedAt: '2026-12-30'
  },
  {
    id: 'kn-4',
    category: 'Vendors & Contractors',
    title: 'External Contractor AGP — Charter Day Emails',
    body: 'Charter Day ticket promotion emails are sent by outside contractor AGP rather than DAR Comms. Always confirm AGP send dates & pricing changes (e.g., Dec 31 Early Bird $550 → Jan 1 $750) with Maria Martineau / Kortnee so website pages and contractor emails never contradict each other.',
    updatedAt: '2026-12-30'
  },
  {
    id: 'kn-5',
    category: 'Drupal / Tech Rules',
    title: 'Institutional Stewardship Page = Public Team-Embed Blueprint',
    body: 'giving.howard.edu/your-gift-work/institutional-stewardship (Dr. Dawn Goodman, Akilah Hewitt, Ashanti White) already uses approved Drupal widgets to show bios, service bullets, downloadable guides, and an intake form. Replicate this exact layout across all 10 Q8 target pages without needing custom CSS from OUC.',
    updatedAt: '2026-12-30'
  },
  {
    id: 'kn-6',
    category: 'Drupal / Tech Rules',
    title: 'Wrike Form Routing & Bypass Context',
    body: 'dar.howard.edu/Advancement-Communications-Project-Request embeds a Wrike form stating email/Teams requests are prohibited and directs supporting files/email send dates to Lauren Ivey. Coworkers bypass it out of habit — counter this by offering 2-minute async submission kits and logging every side-channel request in your Outreach Tracker.',
    updatedAt: '2026-12-30'
  }
];
