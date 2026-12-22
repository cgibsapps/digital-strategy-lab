# FOIA & Oversight Deadline Tracker — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** 20-Day FOIA Clock • .ics Alerts  
**Live Tool:** `https://cgibsonlab.com/projects/foia-oversight-tracker/`  
**Source Folder:** `/projects/foia-oversight-tracker/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/foia-oversight-tracker))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Log your own public-records requests to calculate the federal 20-business-day statutory deadline (skipping U.S. holidays) with calendar reminders, or browse an embeddable watchdog docket.

Track your own real FOIA public-records requests with an automatic Federal 20-Business-Day Statutory Clock (skipping weekends and U.S. federal holidays), browser auto-save, and .ics calendar deadline alerts—or browse the public watchdog docket.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** FOIA requests take months and agencies routinely miss the 20-business-day legal deadline—leaving reporters and citizens guessing when to follow up, file an appeal, or publish an update.
* **Why This Approach Works:** Switch to Track My Own FOIA Requests to log real filings (auto-saved in browser localStorage ), calculate exact 20-business-day statutory deadlines excluding federal holidays, download .ics reminder alarms, or explore the 8-case public docket.
* **The Bigger Takeaway:** Combines public-facing investigative storytelling with a genuinely useful reporter/citizen statutory deadline utility.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Saves your progress automatically in browser `localStorage`
* Downloadable `.ics` calendar reminder export
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/data/casesData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: All Stages, 1. Request Filed, 2. Agency Delayed, 3. Lawsuit Filed, 4. Documents Won). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/foiaClock.js` | Calculation, formatting, scoring, or export engine — key functions: `toIso, addBusinessDays, computeFoiaDeadlines, generateFoiaIcs`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. FOIA requests take months and agencies routinely miss the 20-business-day legal deadline—leaving reporters and citizens guessing when to follow up, file an appeal, or publish an update.
2. Switch to Track My Own FOIA Requests to log real filings (auto-saved in browser localStorage ), calculate exact 20-business-day statutory deadlines excluding federal holidays, download .ics reminder alarms, or explore the 8-case public docket.
3. Combines public-facing investigative storytelling with a genuinely useful reporter/citizen statutory deadline utility.
4. Under federal FOIA law, agencies have 20 business days (excluding weekends and federal holidays) to issue a determination on a records request. Counting business days manually across Thanksgiving, MLK Day, or Memorial Day is tedious and error-prone.
5. Now upgraded with a private Track My Own FOIA Requests workspace: log your actual agency filings, see exact statutory due dates and overdue alerts, save locally in your browser, and download .ics follow-up calendar reminders.
6. Track your own real FOIA clock: Click Track My Own FOIA Requests in Section 1, enter an agency, request title, and filing date, and click + Add & Calculate 20-Day Clock .
7. Verify exact statutory deadlines: See your auto-calculated 10-Day Status Check-In , 20-Business-Day Statutory Due Date (skipping U.S. federal holidays), and whether the agency is overdue.
8. Export calendar deadline reminders: Click Download .ics Follow-Up Reminders on any personal request to drop 10-day and 20-day alerts into Apple or Google Calendar.
9. Or filter the Public Watchdog Docket: Switch back to Public Watchdog Docket to filter 8 active oversight cases and copy press summaries.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **2. Your Personal FOIA Deadlines ( Saved Locally)**
* **2. Public Oversight Docket ( of Cases Shown)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **All Stages**, **1. Request Filed**, **2. Agency Delayed**, **3. Lawsuit Filed**, **4. Documents Won**, **Procurement Official Visitor Logs & Contractor Meetings**, **Shell LLC Pass-Through Contributions to Independent Super PACs**, **Senior Regulator Stock Waiver & Recusal Records**, **Unregistered Foreign-Backed Policy Outreach Records**, **Agency Environmental Compliance Waiver Communications**, **White House & Cabinet Travel Reimbursement Receipts**, **Dark Money Nonprofit Political Activity Threshold Audits**

**4. Text, Number, Date & Paste Inputs**
* **FOIA Request Title / Topic** (`text` input) — e.g. *"e.g. EPA Local Water Testing Emails"*
* **Federal Agency** (`text` input) — e.g. *"e.g. EPA / DOJ / GSA"*
* **Date Filed** (`date` input)
* **Search by Agency, Topic, or Keyword** (`text` input) — e.g. *"Try: FEC, Treasury, EPA, contractor, travel..."*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Public Watchdog Docket`** · **`Track My Own FOIA Requests ()`** · **`+ Add & Calculate 20-Day Clock`** · **`Download .ics Follow-Up Reminders`** · **`Advance Stage`** · **`Delete`** · **`Copy Press & Social Summary`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Browser localStorage** | A small private storage locker built right inside your own web browser so a tool remembers your notes or progress without sending personal data to any server. | Gives you instant saving with zero logins and zero privacy leakage. |
| **FOIA (Freedom of Information Act)** | The U.S. federal law giving any citizen, journalist, or watchdog the legal right to request public records from federal agencies—with a 20-business-day statutory reply clock. | Knowing the exact business-day clock (excluding federal holidays) lets requesters follow up on time instead of letting requests gather dust. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mode=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/foia-oversight-tracker/`.
