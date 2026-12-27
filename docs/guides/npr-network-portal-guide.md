# NPR Station Fundraising Portal — Plain-English User Guide

**NPR Overview Page:** `https://cgibsonlab.com/npr/`  
**NPR Team View (My Role):** `https://cgibsonlab.com/projects/npr-network-portal/?view=team`  
**Local Station View (What Stations See):** `https://cgibsonlab.com/projects/npr-network-portal/?view=station`  
**Plain-English Word Tooltips:** Included automatically through `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is

The **NPR Station Fundraising Portal** has **two connected views** across 6 simple tools built for **Collaboration, Music, and Membership tier public radio stations**:

* **NPR Team View (`?view=team`):** The back-office tools the Senior Manager (and team) use every day—tracking funding deadlines across all stations, answering repeat emails, checking internal NPR promo schedules, scoring HQ tours fairly, locking donor outreach until stations say "yes", and preparing 1-page summaries for the Director.
* **Local Station View (`?view=station`):** The calm, private, single-station page a local station manager sees—with zero internal NPR clutter or other stations’ data. Written in plain everyday English so even a brand-new staffer or someone speaking English as a second or third language can use it immediately.
* **Who built it:** Christian Gibson (currently working in advancement, and previously worked with 30+ nonprofit clients). Even though I have researched NPR’s member tiers and fundraising programs, I know I still have a lot to learn about how NPR and local stations work together every day—so I built this set of 6 simple tools to show how I might help busy local stations.

---

## 2. Why Two Connected Views Work Better

Technology should do more than help people see and use a process more easily. Its main job is to give people back the time and space for real human relationships to flourish.

* **Live two-way connection:** Both views share the same browser state (`localStorage`). If you switch to **Local Station View** as `WBLU-FM`, check off a setup step, submit an HQ tour request, approve/pause a shared donor match, or suggest an Advisory Council topic, switching back to **NPR Team View** immediately shows that update live.
* **Honest demo data:** All 8 stations (`WBLU-FM`, `KSND-FM`, `WGRD-FM`, `KPLN-FM`, `WBAY-FM`, `KCAS-FM`, `WPTC-FM`, `KRIO-FM`) are pretend examples created just to show how both views work together.

---

## 3. How It Works Under the Hood

* **`npr/index.html`** — Dedicated NPR overview page styled in NPR Red (`#D62021`), Black (`#111111`), and Blue (`#237BBD`). Explains both views side by side, lists all 6 tools with direct buttons into either view, includes the interactive "When to Email vs. Call" guide, and links to live related tools on `cgibsonlab.com`.
* **`projects/npr-network-portal/`**
  * `index.html` — Top dual-view switcher (`NPR Team View` | `Local Station View` + station preview picker), 6-tab navigation bar, and skippable 3-step intro (`?tour=1`).
  * `styles.css?v=3` — NPR brand palette with high-contrast controls and clean print styling for the 1-page Director summary.
  * `data/portal-data.js?v=3` — All 8 example stations, tier benefit summaries, guides, saved email replies, 90-day training checklists, tour requests, shared donor cases, and council topics.
  * `js/engine.js?v=3` — Pure calculation and email/summary builder functions shared across both views.
  * `js/app.js?v=3` — Renders either the full NPR Team View or the simplified Local Station View across all 6 tabs and keeps `?view=`, `?module=`, and `?station=` in sync in the browser URL.

---

## 4. Step-by-Step Guide to All 6 Tools (Both Views)

1. **Tool 01 — Station Deadline Tracker (Team) / My Funding Checklist (Station)**
   * *Team View:* Filter all 8 stations by tier or urgency, see which stations need a phone call today, toggle checkboxes, copy tailored outreach emails, or click **See What [Station] Sees →**.
   * *Station View:* See only your station’s tier benefits and 4-step FY27 checklist, check off finished items, or click **Ask NPR for a 10-Min Help Call**.
2. **Tool 02 — Guides & Email Replies (Team) / Guides & Get Help (Station)**
   * *Team View:* Review FY27 guide dates and open rates, build saved replies for common inbox questions, and track when a repeat question hits 15+ emails.
   * *Station View:* Browse plain-English guides with "Checked for FY27" stamps and send a quick question straight to the NPR support inbox.
3. **Tool 03 — New Staff Training & Schedule (Team) / Training & Calendar (Station)**
   * *Team View:* Manage 90-day group training checklists, add top email questions to monthly Office Hours, and track internal NPR promo team delivery dates (hidden from stations).
   * *Station View:* Follow your own 90-day checklist (or the friendly **New Lead Catch-Up** track) and view upcoming Office Hours and webinars.
4. **Tool 04 — NPR HQ Tour Requests (Team) / Request an HQ Tour (Station)**
   * *Team View:* Score incoming tour requests with a fair 100-point guide, copy kind replies when dates are full, and log results 30 and 90 days after visits.
   * *Station View:* Submit a simple tour request for your station with clear expectations up front and check the status of your station’s requests.
5. **Tool 05 — Donor Permission & Review (Team) / My Donor Permissions (Station)**
   * *Team View:* Enforce the 4-box written permission lock before NPR acts on a matched major donor, and edit/copy/print a fair **1-Page Disagreement Summary** for the Director.
   * *Station View:* See any matched major donors tied to your station and click **Say "Yes"** or **Pause — Please Call Us First** in one click.
6. **Tool 06 — Council Meetings & Station Notes (Team) / Share Station Feedback (Station)**
   * *Team View:* Compare Advisory Council topics against small-station inbox emails, build a 60-minute co-chair agenda, and save quick Salesforce call notes.
   * *Station View:* Suggest any topic for the next Advisory Council or Office Hours in two plain sentences—even if your station is too small to sit on a committee.

---

## 5. Key Terms in Plain English

* **Basic Donor Data Matching:** Comparing a station’s donor list with NPR’s list to spot shared supporters. Optional for funding, and NPR never contacts a matched major donor without station permission.
* **NPR+:** A sponsor-free podcast thank-you perk bundle stations offer recurring donors. Required (with Streamline) for Collaboration and Music stations receiving FY27 Q3 funding.
* **Streamline:** Shared online donation tool for public radio stations. Required (with NPR+) for eligible stations receiving FY27 Q3 funding.
* **Clear Station Permission (Affirmative Consent):** Getting an explicit written "yes" from a local station before NPR contacts a shared major donor. No reply never counts as yes.
* **Disagreement Case (Contested Case):** When a station and NPR disagree on outreach timing or lead role. The Senior Manager gathers facts and options into a fair 1-page summary for the Director.
