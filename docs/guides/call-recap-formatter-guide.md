# Call Prep, Recap & Asana Formatter — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** Client Recaps • Asana Tasks  
**Live Tool:** `https://cgibsonlab.com/projects/call-recap-formatter/`  
**Source Folder:** `/projects/call-recap-formatter/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/call-recap-formatter))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Turn rough meeting notes into a crisp client follow-up email with owners, due dates, and copy-pasteable Asana tasks in two minutes.

Turn messy call notes into three clean, ready-to-send outputs in one click: a friendly shared-channel Slack recap, an executive client email, and copy-paste Asana task cards with owners and due dates.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Managing 6 to 10 client accounts eats hours every week rewriting rough meeting notes into Slack updates, follow-up emails, and project tasks.
* **Why This Approach Works:** Enter quick bullet notes and action items once (or load a sample call) to instantly create a friendly Slack recap, an executive email, and copy-paste Asana task cards with clear owners and dates.
* **The Bigger Takeaway:** Keeps agency and client teams aligned after every call while cutting repetitive admin cleanup time.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/formattedOutput.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/notesEditor.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/presets.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Bi-Weekly NSM Check-In, Kickoff & Goal Alignment, Mid-Sprint Blocker Call). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, splitLines, buildSlackRecap, buildEmailRecap, buildAsanaExport, buildAllFormatsBundle`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. Managing 6 to 10 client accounts eats hours every week rewriting rough meeting notes into Slack updates, follow-up emails, and project tasks.
2. Enter quick bullet notes and action items once (or load a sample call) to instantly create a friendly Slack recap, an executive email, and copy-paste Asana task cards with clear owners and dates.
3. Keeps agency and client teams aligned after every call while cutting repetitive admin cleanup time.
4. When you run back-to-back client calls all day, the real bottleneck isn’t the meeting—it’s the 30 minutes of cleanup afterward. If you skip the recap, clients forget what they promised to review. If you skip updating Asana, writers and designers don’t know priorities changed.
5. This simple formatter does the repetitive formatting for you. Write your notes once in plain English, and grab the exact version you need for Slack, Gmail, and Asana in seconds.
6. Load a real call scenario: The tool opens on Bi-Weekly NSM Check-In for MetricStack Cloud . Click Kickoff & Goal Alignment or Mid-Sprint Blocker Call to see how tone and structure automatically adjust.
7. Edit live or add a task: Change any line in Wins & Deliverables Shipped or click + Add Action Item to add a new task with an owner (Agency vs. Client) and due date.
8. Switch output channels: Click between Slack Recap , Client Email , and Asana Tasks + CSV on the right to inspect all three formatted versions built from the same notes.
9. Ship in one click: Hit Copy Active Output (or Copy All 3 Formats ) to paste straight into your client channel and project tracker.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **2. Ready-to-Send Outputs**
* **1. Quick Rough Call Notes**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Bi-Weekly NSM Check-In**, **Kickoff & Goal Alignment**, **Mid-Sprint Blocker Call**

**4. Text, Number, Date & Paste Inputs**
* **Action item...** (`text` input)
* **Owner** (`text` input)
* **Due date** (`text` input)
* **Client Account** (`text` input)
* **Main Contact First Name** (`text` input)
* **Meeting Date** (`text` input)
* **NSM / Goal Pacing** (`text` input)
* **Next 14-Day Sprint Focus** (`text` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Active Output`** · **`Copy All 3 Formats`** · **`Reset Sample`** · **`+ Add Action Item`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **NSM (North Star Metric)** | The single most important goal a team rallies around—so everyone pulls in the same direction instead of chasing conflicting numbers. | When an NSM stalls, you trace the funnel step-by-step to find the exact broken gear. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |
| **CSV (Comma-Separated Values)** | A universal plain-text spreadsheet format that opens cleanly in Excel, Google Sheets, and web tools everywhere. | Makes moving data into and out of lab tools effortless with zero vendor lock-in. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?preset=...`, `?tab=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/call-recap-formatter/`.
