# Zillow Academy Learning Ops Workbench (User Guide)

## 1. What the Project Is
The **Zillow Academy Learning Ops Workbench** (`/zillow-academy` and `/projects/zillow-academy/`) is a 6 tool browser portal built to keep training across **Zillow Pro**, **Follow Up Boss**, **Listing Marketing**, and **Zillow Preferred** accurate, accessible, and quick for busy agents to open between showings.

* **Who it helps:** Real estate agents who need a 2 to 5 minute walkthrough on their phone, plus the Learning Ops team keeping Articulate Rise 360 courses, Vimeo clips, captions, and Docebo permissions current when Zillow ships product updates.
* **The 30 Second Turning Point:** Open **Tool 01** and click **Simulate FUB Product Release**. Three live courses flip to *Needs Screenshot or Copy Update* and draft an SME review brief. Jump into **Tool 04 (QA Gate)**, see that Publish stays locked until missing Vimeo captions and screenshots are attached, clear them, hit Publish, and watch live **Catalog Freshness jump from 78% to 92%**.

## 2. Why It Works
* **Selective Dual View:** Agents never want to scroll past SCORM triggers, ticket queues, or stale asset logs. Only Tabs **01 and 02** switch between *Agent View* and *Learning Ops View*. Tabs **03 to 06** stay strictly on the Learning Ops desk.
* **Catching Drift Before Complaints:** Most LMS teams hear a screenshot went stale weeks after launch when an agent leaves a frustrated note. Linking product release notes straight to Rise 360 IDs stops bad training on Day 1.
* **Data Boundaries:** All 8 courses, MAU counts, and ticket IDs are fictional sample data saved in browser `localStorage`, with no backend database or login wall.

## 3. How It Works Under the Hood
* `zillow-academy/index.html`: Unlisted role overview page (`noindex, nofollow`) with Christian's personal note, AI prototyping context, interactive triage examples, and links to both desk break games.
* `projects/zillow-academy/index.html`: Interactive 6 tool workbench sharing `/assets/zillow-portal.css` (Zillow Blue `#006AFF`, Deep Blue `#0D4599`, Charcoal `#111116`).
* `projects/zillow-academy/data/academy-data.js`: Separated sample catalog (8 courses, 3 product releases, 4 dead end searches, 4 intake tickets).
* `projects/zillow-academy/js/app.js`: Cross tab state saved to `localStorage` (`cgibsonlab_zillow_academy_v2`) with URL query sync (`?view=&module=`) and live Catalog Freshness calculations.
* **Desk Break Games:** `/projects/zestimate-roulette/` (60 second listing euphemism game set in Houston, Chapel Hill, and Savannah) and `/projects/survive-open-house/` (3 round Zillow Preferred showing scenario).

## 4. Step by Step Instructions for Every Tool
1. **Top Pulse Strip:** Watch **Catalog Freshness %**, **Needs Screenshot or Copy**, **QA Gate Blockers**, and **Active Agent MAU** update live as you make changes across any tab.
2. **View Switcher (Tabs 01 and 02):** Switch between **Learning Ops View** and **Agent View**.
3. **Tool 01 (Product Release Drift Radar):** Pick a Zillow release, click **Simulate FUB Product Release**, review impacted modules, and click **Copy Brief** to share the SME checklist. In Agent View, read short change notes or click **Flag an Outdated Screenshot** to log a live ticket into Tool 03.
4. **Tool 02 (5 Minute Agent Guide Finder & Search Dead End Map):** In Agent View, filter by time (`3 min`, `5 min`, `10 min`) and product, or submit a missing search topic at the bottom. Switch to Learning Ops View to view top failed searches and click **Create Fix Ticket** to route them into Tool 03.
5. **Tool 03 (Content Update Intake & Turnaround Queue):** Click **Advance Status** on active tickets (`Queued` to `In QA` to `Published`) or submit a new SME request through the severity scoring form (`P1` 2 day SLA, `P2` 5 day SLA, `P3` 10 day SLA).
6. **Tool 04 (Pre Publish Accessibility & SCORM Release Gate):** Pick a course (`FUB 204` starts locked with missing captions), check all 6 QA gates (or click **Attach Verified .vtt & Updated Screenshots**), and click the unlocked **Publish Verified Update to Zillow Academy** button.
7. **Tool 05 (Course Health, MAU & Freshness Pulse):** Filter by *Needs Action* or *Stale (90d+) / Duplicate*, then click **Flag for Program Manager Prioritization** to build and copy a cleanup brief.
8. **Tool 06 (Source File & Revision Ledger):** Click any course to inspect its Articulate Rise 360 master ID, Vimeo URL, Canva thumbnail, `.vtt` caption file, and revision log, then click **Copy SME Handover Packet**.
9. **Top Bar Controls:** Click **Copy Tool Link** to share the exact `?view=&module=` view, **Reset Demo** to restore the 78% baseline, or **? 30s Guide** for the walkthrough modal.

## 5. Key Jargon Decoded
* **SCORM:** Standard course package format that tells Docebo when an agent finished a Rise 360 lesson.
* **LMS:** Learning Management System (such as Docebo) hosting courses, videos, and completion records.
* **WCAG:** Web Content Accessibility Guidelines ensuring readable contrast, tidy headings, and captions for agents watching on mute.
* **MAU:** Monthly Active Users, counting unique agents who opened a course in the last 30 days.
* **SME:** Subject Matter Expert (product marketer, trainer, or compliance lead) checking accuracy.
* **Follow Up Boss (FUB):** Zillow's real estate CRM where agents organize buyer leads, texts, and tour updates.
