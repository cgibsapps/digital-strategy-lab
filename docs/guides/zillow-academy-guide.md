# Zillow Academy — Scaled Agent Learning Ops Workbench (Plain-English Guide)

## 1. What the Project Is (Plain-English Overview)
The **Zillow Academy Learning Ops Workbench** (`/zillow-academy` and `/projects/zillow-academy/`) is a 6-tool browser-only operations portal designed to keep training across **Zillow Pro**, **Follow Up Boss**, **Listing Marketing**, and **Zillow Preferred** accurate, accessible, and easy for busy agents to use between showings.

* **Who it helps:** Real estate agents who need a 2-to-5-minute answer on their phone without digging through corporate menus—and the Learning Ops team who must keep Articulate Rise 360 courses, Vimeo clips, captions, and Docebo permissions fresh whenever Zillow ships product updates.
* **The 30-Second "Aha" Moment:** In **Tool 01**, click **Simulate FUB Product Release**. Three live courses immediately flip to *Needs Screenshot/Copy Update* and auto-generate an SME review brief. Jump to **Tool 04 (QA Gate)**, notice the Publish button stays hard-locked until missing Vimeo captions and screenshots are attached, clear the blockers, click Publish, and watch live **Catalog Freshness jump from 78% to 92%**.

## 2. Why It Works
* **Selective Dual View:** Real estate agents never want to see SCORM completion triggers, intake queues, or stale-asset logs. Only Tabs **01–02** switch between *Agent View* and *Learning Ops View*; Tabs **03–06** remain strictly internal to Learning Ops.
* **Preventative Architecture:** Most LMS teams only discover outdated screenshots weeks after a product ship when agents leave frustrated reviews. Tying release notes directly to Rise 360 IDs prevents broken training on Day 1.
* **Honest Guardrails:** All 8 courses, MAU counts, and ticket IDs are synthetic examples stored in browser `localStorage` with zero backend APIs or login walls.

## 3. How It Works Under the Hood
* `zillow-academy/index.html` — Unlisted role overview page (`noindex, nofollow`) with Christian's personal note, AI fluency framing, interactive triage examples, and links to both desk-break games.
* `projects/zillow-academy/index.html` — Interactive 6-tool workbench sharing `/assets/zillow-portal.css` (reused from the phone-native NPR shell, re-themed to `#006AFF` Zillow Blue, `#0D4599` Deep Blue, and `#111116` Charcoal).
* `projects/zillow-academy/data/academy-data.js` — Separated synthetic catalog data (8 courses, 3 releases, 4 dead-end searches, 4 intake tickets).
* `projects/zillow-academy/js/app.js` — Cross-tab state engine saved to `localStorage` (`cgibsonlab_zillow_academy_v1`) with deep-link URL sync (`?view=&module=`) and live Catalog Freshness math.
* **Desk-Break Activities:** `/projects/zestimate-roulette/` (60-second listing euphemism game) and `/projects/survive-open-house/` (3-round Zillow Preferred showing scenario).

## 4. Step-by-Step Instructions for Every Tool & Control
1. **Top Pulse Strip:** Watch **Catalog Freshness %**, **Needs Screenshot/Copy**, **QA Gate Blockers**, and **Active Agent MAU** recalculate live as you take action across any tab.
2. **View Switcher (Tabs 01–02):** Toggle between **Learning Ops View** and **Agent View (Zero Jargon)**.
3. **Tool 01 — Product-Release Drift Radar:** Pick a Zillow release, click **Simulate FUB Product Release**, inspect impacted courses, and click **Copy Brief** to share the SME checklist. In Agent View, read calm 60-second "What Changed" bullets or click **Flag an Outdated Screenshot** to log a live ticket into Tool 03.
4. **Tool 02 — 5-Minute Agent Guide Finder & Search Dead-End Map:** In Agent View, filter by time (`3 min`/`5 min`/`10 min`) and product, or submit a missing topic at the bottom. Switch to Learning Ops View to see failed searches and click **Create Findability Fix Ticket** to push them straight into Tool 03.
5. **Tool 03 — Content Update Intake & Turnaround Queue:** Click **Advance Status** on active tickets (`Queued → In QA → Published`) or submit a new SME request using the auto-scoring form (`P1` 2-day SLA, `P2` 5-day SLA, `P3` 10-day SLA).
6. **Tool 04 — Pre-Publish Accessibility & SCORM Release Gate:** Pick any course (`FUB-204` is pre-loaded with missing captions), check all 6 QA gates (or click **Attach Verified .vtt & Updated Screenshots**), and click the unlocked **Publish Verified Update to Zillow Academy** button.
7. **Tool 05 — Course Health, MAU & Freshness Pulse:** Filter by *Needs Action* or *Stale (>90d) / Duplicate*, then click **Flag for Program Manager Prioritization** to generate and copy a crisp executive cleanup brief.
8. **Tool 06 — Source-File & Revision Ledger:** Click any course to inspect its Articulate Rise 360 master ID, Vimeo URL, Canva thumbnail, `.vtt` caption file, and revision log, then click **Copy SME Handover Packet**.
9. **Top Chrome Actions:** Use **Copy Tool Link** to share an exact `?view=&module=` state, **Reset Demo** to restore the 78% baseline, or **? 30s Demo Guide** for a guided walkthrough.

## 5. Key Jargon Decoded
* **SCORM:** Standard course packaging format that tells Docebo when an agent actually completed a Rise 360 lesson.
* **LMS:** Learning Management System (like Docebo) hosting courses, quizzes, and tracking.
* **WCAG:** Web Content Accessibility Guidelines ensuring high contrast, readable structure, and video captions so agents can learn on mute or with assistive tech.
* **MAU:** Monthly Active Users—unique agents who actually used a course in the last 30 days.
* **SME:** Subject-Matter Expert (product marketer, trainer, or compliance lead) who verifies accuracy.
* **Follow Up Boss (FUB):** Zillow's real estate CRM where agents manage buyer leads, texts, and tour follow-up.
