# “10-Campaign Traffic Control” Board — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** Add Real Campaigns • Auto-Saved • CSV  
**Live Tool:** `https://cgibsonlab.com/projects/campaign-traffic-control/`  
**Source Folder:** `/projects/campaign-traffic-control/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/campaign-traffic-control))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Track your own live email queue (auto-saved locally in your browser) across five stages, catch audience-overlap send collisions early, export CSV, and copy a Teams/Jira standup.

Run your real email campaign queue (or practice with 10 preloaded tickets): add your own campaigns, auto-save progress right in your browser, catch audience-overlap send collisions, export to .csv , and copy a formatted Teams/Jira daily standup recap.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Juggling ~10 live email campaigns at once means last-minute editorial photo swaps, peer QA bugs, and overlapping send dates can easily collide in subscribers’ inboxes if tracking lives in scattered chats.
* **Why This Approach Works:** Add your own real campaigns (auto-saved in browser localStorage ) or work through 10 preloaded tickets across 5 stages, catch audience-overlap collisions automatically, export your board to CSV, and copy a Teams/Jira standup.
* **The Bigger Takeaway:** Elevates a Kanban demo into a working zero-login campaign traffic board teams can actually use on Monday morning.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Saves your progress automatically in browser `localStorage`
* CSV spreadsheet upload and/or download
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/boardViews.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/campaignsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: 1. Intake, 2. HTML Build, 3. Peer QA, 4. Stakeholder, 5. Ready to Send). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/boardHelpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, detectCollisions, nextStageId, buildStandupRecap, copyToClipboard, buildCampaignsCsv`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Juggling ~10 live email campaigns at once means last-minute editorial photo swaps, peer QA bugs, and overlapping send dates can easily collide in subscribers’ inboxes if tracking lives in scattered chats.
2. Add your own real campaigns (auto-saved in browser localStorage ) or work through 10 preloaded tickets across 5 stages, catch audience-overlap collisions automatically, export your board to CSV, and copy a Teams/Jira standup.
3. Elevates a Kanban demo into a working zero-login campaign traffic board teams can actually use on Monday morning.
4. Enterprise email teams rarely ship one campaign at a time. On any given Tuesday, you are building next week’s editorial dispatch, peer-QAing a renewal trigger, waiting on legal copy, and spotting that two promos accidentally target the same segment at the same hour.
5. Now upgraded with + Add Your Own Campaign , automatic Browser Auto-Save ( localStorage ) so your real queue persists across page refreshes, and a 1-Click CSV Export for spreadsheets and Jira imports.
6. Add your own real campaign: Click + Add Campaign in Section 1 to log a real send with its send window, target segment, and stage—every edit auto-saves locally in your browser.
7. Resolve an audience collision & blocker: Click blocked ticket NG-402 , then hit Reschedule Collision and Resolve Blocker & Advance Stage to clear the amber warning bar.
8. Export your board anywhere: Click Export CSV to download your live campaign queue for Excel/Jira, or click Copy Teams / Jira Daily Standup .
9. Reset anytime: Click Reset Sample Queue to restore the built-in 10-campaign training scenario whenever you want.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Live Campaign Traffic Health**
* **2. Email Production Kanban (Click Any Ticket to Inspect)**
* **3. Active Ticket Inspector —**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **1. Intake**, **2. HTML Build**, **3. Peer QA**, **4. Stakeholder**, **5. Ready to Send**, **Weekly Science & Ocean Dispatch**, **Holiday Gift Subscription Push #2**, **Expeditions 2027 Arctic Voyages**, **Subscriber 14-Day Renewal Trigger**, **Breaking Wildlife Photo Essay**, **Paywall Abandonment Recovery**, **History Podcast Launch Alert**

**4. Dropdown Menus**
* **Campaign Type:** Choose the category or baseline that matches your situation *(options include: Batch Newsletter, Promo Campaign, Triggered Sequence, Multivariate Test)*.
* **Starting Stage:** Choose the category or baseline that matches your situation.

**5. Text, Number, Date & Paste Inputs**
* **Campaign Title** (`text` input) — e.g. *"e.g. Spring Member Survey"*
* **Send Window** (`text` input) — e.g. *"e.g. Thu 8:00 AM ET"*
* **Target Segment** (`text` input) — e.g. *"e.g. Paid Members"*

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Export CSV`** · **`Reset Sample Queue`** · **`Copy Teams / Jira Daily Standup`** · **`Save Campaign to Board`** · **`Reschedule Collision (Move to Thu 2:00 PM ET)`** · **`Remove Ticket From Board`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **QA (Quality Assurance)** | Systematically testing a website, email, or app before launch—checking links, mobile screens, dark mode, and forms—so real users don’t hit bugs. | Five minutes of disciplined QA saves hours of frantic post-launch apologies. |
| **CSV (Comma-Separated Values)** | A universal plain-text spreadsheet format that opens cleanly in Excel, Google Sheets, and web tools everywhere. | Makes moving data into and out of lab tools effortless with zero vendor lock-in. |
| **Browser localStorage** | A small private storage locker built right inside your own web browser so a tool remembers your notes or progress without sending personal data to any server. | Gives you instant saving with zero logins and zero privacy leakage. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/campaign-traffic-control/`.
