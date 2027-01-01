# Redwood Talent & Learning Studio: User Guide & Architecture Manual

## 1. What the Project Is

**Redwood Talent & Learning Studio** is an interactive 6 tool learning operations workbench (paired with an overview landing page and two quick browser desk break games) built by Christian Gibson for internal Talent and Learning work at Redwood Software.

It solves a familiar internal training bottleneck: HR partners, operations leads, and people managers hold valuable knowledge inside rough documents and Slack threads, yet rarely have time to turn those notes into clean courses, captioned videos, or well organized 360Learning spaces. When teams paste rough notes into unguided AI chat, tone drifts, policy details get invented, and accessibility checks get skipped.

The studio brings six connected habits into one browser workspace: writing and versioning shared Claude Skills, previewing tight 60 second captioned learning videos, pulling work through a WIP capped Kanban board, locking 360Learning publication behind a 6 point QA gate, diagnosing HRIS integration issues cleanly, and coaching SME authors with light, friendly check ins.

## 2. Why It Works

Most internal learning backlogs suffer from four hidden points of drag:

1. **Prompt Drift:** When every author writes one off AI prompts, outputs vary wildly in tone, reading level, and structure. Saving tested rules inside versioned Markdown skill files gives everyone a dependable starting point while forcing explicit `[HUMAN REVIEW REQUIRED]` locks around any policy date or HR number.
2. **The 45 Minute Course Reflex:** Stakeholders regularly ask for a full mandatory course when a 1 line Slack update, a 1 page job aid, or a 60 second captioned video would change behavior faster. Pairing format selection with a WIP cap of 3 active builds on the Kanban board keeps high impact leadership work moving.
3. **Avoidable Publishing Bugs:** Missing WebVTT captions, low contrast slides, or Articulate Rise SCORM packages stuck at 99 percent completion create instant learner support tickets. A hard locked publish button catches all six checks before anything goes live in 360Learning.
4. **Blame Shifting on Integration Incidents:** When 14 new hires log into 360Learning on Monday morning and see an empty dashboard, teams can lose days guessing whether the culprit is LMS configuration, an HRIS field rename, or a vendor bug. Comparing observed versus expected payloads points straight to the real owner so learners get unblocked immediately.

All sample scenarios, employee names, HRIS payloads, and tickets are synthetic examples running strictly in your browser with no private Redwood records or external APIs.

## 3. How It Works Under the Hood

### File Architecture
* `redwood-talent/index.html`: Dedicated overview landing page featuring the candid builder note, 30 second walkthrough card, interactive decision gate, tool showcase cards with floating rationale popovers, desk break game links, and related live lab tools.
* `projects/redwood-talent/index.html`: Main 6 tool interactive workbench shell with sticky top rail, live pulse strip, Selective Dual View switcher, desktop tab rail, mobile bottom sheet picker, and 30 second guided tour modal.
* `projects/redwood-talent/data/talent-data.js`: Modular synthetic dataset holding 6 tool definitions, 5 decision gate scenarios, 4 exportable Markdown Claude Skills with version logs, 3 raw HR/manager source dumps, 3 playable 60 second video storyboards, 6 Kanban pull cards, 4 QA gate courses, 4 HRIS and 360Learning tickets, 3 internal learning spaces, and 5 SME author coaching records.
* `projects/redwood-talent/js/app.js`: Client side state engine managing cross tab synchronization, live metric calculation, in browser animated video playback, WebVTT (.vtt) and Markdown (.md) file downloads, Kanban WIP limit detection, locked QA publishing, and copyable escalation and monthly reports.
* `assets/redwood-portal.css`: Shared editorial stylesheet using Redwood crimson, warm cedar charcoal, forest pine, and paper canvas tokens.
* `projects/need-a-course-or-not/` and `projects/spot-the-ai-slop/`: Two standalone browser desk break mini apps.
* `docs/blueprints/redwood-talent.json`, `need-a-course-or-not.json`, and `spot-the-ai-slop.json`: Structured X Ray specs read automatically by the site wide Blueprint Drawer.

### Persistence & Privacy
All interactive changes (selected skill, Kanban card moves, cleared QA blockers, published courses, ticket diagnoses, and logged SME check ins) save privately inside your own browser `localStorage` under the dedicated key `cgibsonlab_redwood_talent_v1`. Clicking **Reset Demo** clears that key and restores the starting state immediately. No user accounts, tracking databases, or external AI API keys are used.

## 4. Step by Step Instructions for Every Segment and Element

### Overview Page (`/redwood-talent/`)
1. **Hero Action Buttons:** Jump directly into Talent & Learning View, SME Skill View, the locked 360Learning QA Gate, or scroll down to the two desk break games.
2. **All 6 Talent & Learning Tools Grid:** Hover or tap **Why this helps real teams** on any card to read the operational rationale popover, or launch either view directly.
3. **Decision Gate:** Click any of the five internal Redwood scenarios on the left to inspect whether to build a course, share a skill, run a 15 minute coaching check, or escalate to HRIS.
4. **Just for Fun Section:** Launch either standalone desk break mini app in a single click.

### Workbench Shell (`/projects/redwood-talent/`)
1. **Live Pulse Strip:** Watch **Shared Claude Skills**, **Kanban Active WIP**, **360Learning Publish Ready**, and **SME Skill Adoption** update in real time as you interact across tools.
2. **Selective Dual View Bar:** On Tabs 01 and 02, toggle between **Talent & Learning View** and **SME Author / Learner View**. On Tabs 03 through 06, the bar switches automatically to an internal workspace badge.
3. **Top Rail Actions:** Use **Copy Tool Link** to share a direct deep link to your current view and tab, **Reset Demo** to restore default data, or **? 30s Guide** to step through the 3 step walkthrough modal.

### Tool 01: Shared AI Skill Lab & Prompt Pack
1. Choose one of the three messy source note dumps in the **Incoming Messy Source Notes** dropdown (default: *New Manager 1 on 1 Feedback Notes*).
2. Click **Apply Shared Skill + Preview Video Storyboard** to generate the structured adult learning outline, inspect two red **Human Review Required** flags, and view the storyboard summary.
3. Click **Send to Tool 04 QA Gate** to jump straight to the locked publishing checklist, or click **Play 60s Captioned Video (Tool 02)** to preview the animated clip.
4. Scroll to the **Shared Claude Skills Library** to switch between all 4 Markdown skill files, inspect their version test logs, copy Markdown text, or click **Download .md** to save a starter file.
5. Flip the top switcher to **SME Author View** to test the simplified 3 step prompt copy card built for non technical HR and manager authors.

### Tool 02: Raw to Ready Course & Video Storyboarder
1. Select one of three internal Redwood scenarios at the top (*First Time Manager*, *Day 15 Remote Onboarding*, or *Performance Review Prep*).
2. Click **Play 60s Preview**, drag the timeline scrubber, jump between the 4 timed scene buttons, or toggle **CC: ON / OFF** to inspect synchronized captions.
3. Click **Download .vtt** or **Copy .vtt** to export the valid WebVTT caption file.
4. Compare the **Format Selector** rationale card on the left, then switch to **Learner Preview** to view the uncluttered employee video and takeaway card.

### Tool 03: Talent & Learning Kanban Pull Board
1. Fill out **Log a New Stakeholder Request** and pick an underlying need to test the automatic Format Recommender before adding a card to Triage.
2. Click **Pull Active**, **Advance**, or **Back** on any Kanban card to move work across columns.
3. Pull a 4th card into **In Progress (WIP Cap: 3)** to trigger the live red WIP Cap Exceeded warning banner and Pulse Strip alert.

### Tool 04: 360Learning, SCORM & Caption QA Gate
1. Keep **First Time Manager: Calm 1 on 1 Feedback** selected (Catalog Publish Readiness starts at 75 percent, with 3 of 4 builds live).
2. Notice the **Publish to 360Learning** button stays locked while **Synchronized WebVTT Captions** and **SCORM / 360Learning Completion Trigger** remain blocked.
3. Click **Clear Blocker** on both red rows to unlock the publish button, then click **Publish to 360Learning Now** to watch Catalog Publish Readiness climb from **75% to 100%** and automatically move Kanban card KB 101 to Done.

### Tool 05: Learner Support & HRIS Sync Troubleshooter
1. Switch between the 4 internal tickets (*14 New Hires Missing Onboarding*, *Rise SCORM Stuck at 99 Percent*, *Promoted Manager Missing Leadership Space*, and *Safari Video Captions Freeze*).
2. Inspect the side by side **Observed Log / Payload** and **Expected Clean State** cards.
3. Under **Step 1**, choose whether root cause belongs to **360Learning Config**, **HRIS Sync Mapping**, or **Vendor Bug** to see instant diagnostic guidance.
4. Under **Step 2**, click **Copy Escalation Packet** to copy a ready to send ticket summary with repro steps and payload diffs.

### Tool 06: Learning Spaces & SME Coaching Pulse
1. Review freshness and first pass QA metrics across **New Hire Onboarding**, **People Leader Lab**, and **HR & Compliance Hub**.
2. Click any SME author on the left (such as Greg Miller or Terrence Cole) to preview a tailored, friendly 15 minute skill coaching message, copy it, or click **Mark Check In Sent** to update live SME Skill Adoption on the top Pulse Strip.
3. Inspect the SVG comparison chart and click **Copy Monthly Report** to grab a ready Senior Manager summary.

### Desk Break Mini Apps
* **Does This Really Need a 45 Minute Course?** (`/projects/need-a-course-or-not/`): Click **Start 60 Second Triage**, route all 5 workplace asks into the leanest format before time expires, and review your L&D Sanity Score.
* **Spot the AI Slop Before It Hits 360Learning** (`/projects/spot-the-ai-slop/`): Inspect 5 raw AI lesson snippets, identify the primary quality blocker, click **Run Shared Skill** to view the cleaned rewrite side by side, and check your Editor Score.

## 5. Key Jargon Decoded

* **360Learning:** A collaborative company learning platform where instructional designers and internal experts publish courses, organize group spaces, and track onboarding and leadership training.
* **HRIS (Human Resources Information System):** The central employee system holding start dates, departments, job titles, and reporting managers that feeds automated LMS enrollment rules.
* **Kanban:** A visual pull workflow board organizing work from triage to done so teams pull new tasks only as active capacity opens up.
* **WIP (Work In Progress Limit):** A deliberate cap on concurrent active builds that prevents constant task switching and speeds up completed deliveries.
* **WebVTT (.vtt):** A standard timed text file format displaying synchronized captions on web training videos for accessibility and sound off viewing.
* **Articulate Rise:** A browser based course authoring tool used to build clean, responsive lessons and export them as SCORM packages into an LMS.
* **SCORM:** A technical packaging standard that lets courses built in authoring tools like Articulate Rise report learner progress and completion back to an LMS.
* **Claude Skills:** Versioned Markdown instruction files paired with tone guardrails and checklists that help teams and SMEs produce reliable, consistent drafts in Claude.
* **WCAG:** Web Content Accessibility Guidelines covering color contrast, keyboard navigation, alt text, and video captions so every employee can use internal training cleanly.
