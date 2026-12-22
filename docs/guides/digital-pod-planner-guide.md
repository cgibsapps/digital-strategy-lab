# 4-Person Digital Pod & Messaging Planner — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** 4-Role Team Math • Auto-Saved • CSV  
**Live Tool:** `https://cgibsonlab.com/projects/digital-pod-planner/`  
**Source Folder:** `/projects/digital-pod-planner/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/digital-pod-planner))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Balance weekly hours across Design, Video, Social, and Fundraising, simulate breaking news spikes to make visible trade-offs, save locally, and copy a Senior Staff brief.

Run a real weekly plan for a 4-specialist digital pod (Content & Design, Video, Social, and Fundraising): add your own weekly tasks (auto-saved in your browser), simulate breaking-news spikes, pause lower-priority work visibly, and export to .csv or a Senior Staff Brief.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** When breaking political or organizational news drops mid-week, urgent requests pile onto the same small creative team—causing silent burnout unless leadership makes visible trade-offs.
* **Why This Approach Works:** Add your team’s real weekly projects (auto-saved in browser localStorage ) or test the baseline queue, inject breaking news to spot overload, pause evergreen items cleanly, and export a CSV or Senior Staff Brief.
* **The Bigger Takeaway:** Upgrades a capacity mockup into a practical Monday-morning team bandwidth planner with zero logins and instant leadership reporting.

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
| `js/data/podData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Digital Content & Design, Video Producer, Social Media Manager, Digital Fundraising Coord., Weekly Newsletter & Donor Stewardship Digest). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. When breaking political or organizational news drops mid-week, urgent requests pile onto the same small creative team—causing silent burnout unless leadership makes visible trade-offs.
2. Add your team’s real weekly projects (auto-saved in browser localStorage ) or test the baseline queue, inject breaking news to spot overload, pause evergreen items cleanly, and export a CSV or Senior Staff Brief.
3. Upgrades a capacity mockup into a practical Monday-morning team bandwidth planner with zero logins and instant leadership reporting.
4. Leading a 4-person digital pod in a fast-moving news environment is a balancing act. You have planned launches, donor emails, video shoots, and web updates—and then breaking news hits at 10:15 AM on Wednesday.
5. Now upgraded with + Add Your Own Task , automatic Browser Auto-Save ( localStorage ) so your real weekly plan persists across reloads, and 1-Click CSV Export alongside the Senior Staff Brief.
6. Add your team’s real weekly work: Click + Add Task in Section 2 to add a real project with estimated hours for Design, Video, Social, and Fundraising—changes auto-save locally in your browser.
7. Simulate a rapid-response spike: Click Inject Breaking Ethics News! to watch specialist bandwidth meters turn red (>100%).
8. Make calm leadership trade-offs: Toggle evergreen tasks to Pause → Next Week (or click Auto-Rebalance Pod ) until every specialist returns to green.
9. Export your weekly plan: Click Export CSV for your team tracker, or Copy Weekly Messaging & Senior Staff Brief for leadership meetings.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Live 4-Person Digital Pod Bandwidth (32 Focus Hrs/Wk Each)**
* **2. Weekly Messaging Queue & Trade-Off Controls ( Tasks)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Digital Content & Design**, **Video Producer**, **Social Media Manager**, **Digital Fundraising Coord.**, **Weekly Newsletter & Donor Stewardship Digest**, **Evergreen **, **Website Homepage Archive Refresh (With Backend Web Vendor)**, **Monthly Social Engagement Audit & Hashtag Experiment**

**4. Text, Number, Date & Paste Inputs**
* **Project / Initiative Name** (`text` input) — e.g. *"e.g. Q2 Donor Video Series"*
* **Design (h)** (`number` input)
* **Video (h)** (`number` input)
* **Social (h)** (`number` input)
* **Fundr. (h)** (`number` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Auto-Rebalance Pod`** · **`Reset Baseline`** · **`Export CSV`** · **`Copy Weekly Messaging & Senior Staff Brief`** · **`Add to Week`** · **`Remove`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **QA (Quality Assurance)** | Systematically testing a website, email, or app before launch—checking links, mobile screens, dark mode, and forms—so real users don’t hit bugs. | Five minutes of disciplined QA saves hours of frantic post-launch apologies. |
| **CSV (Comma-Separated Values)** | A universal plain-text spreadsheet format that opens cleanly in Excel, Google Sheets, and web tools everywhere. | Makes moving data into and out of lab tools effortless with zero vendor lock-in. |
| **Browser localStorage** | A small private storage locker built right inside your own web browser so a tool remembers your notes or progress without sending personal data to any server. | Gives you instant saving with zero logins and zero privacy leakage. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/digital-pod-planner/`.
