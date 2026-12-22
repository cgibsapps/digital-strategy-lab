# Zero-Drop Account Handoff Builder — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** Team Transitions • Continuity  
**Live Tool:** `https://cgibsonlab.com/projects/account-handoff-builder/`  
**Source Folder:** `/projects/account-handoff-builder/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/account-handoff-builder))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Package institutional knowledge, client quirks, logins, and active deadlines so team transitions feel effortless to the client.

Prevent client churn during internal promotions or pod shifts by capturing stakeholder quirks, active landmines, and 30-day deliverables into a clean 1-Page Internal Brief and warm Client Intro Email.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Clients get nervous during internal promotions or team changes when important context—like executive preferences or past frustrations—gets buried in old chats.
* **Why This Approach Works:** Fill out a quick 2-minute intake and readiness checklist to generate both a 1-page internal briefing for the new lead and a warm, reassuring intro email for the client.
* **The Bigger Takeaway:** Turns risky internal account transitions into smooth handoffs that protect client trust and retention.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/handoffForm.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/handoffPreview.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/handoffPresets.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: GA4 / GSC / SEMrush access verified, Asana tasks & due dates reassigned, Incoming lead shadowed 1 live call, Warm Slack channel intro drafted, Associate Director reviewed transition). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, getReadinessStats, buildInternalBrief, buildClientIntroEmail, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Clients get nervous during internal promotions or team changes when important context—like executive preferences or past frustrations—gets buried in old chats.
2. Fill out a quick 2-minute intake and readiness checklist to generate both a 1-page internal briefing for the new lead and a warm, reassuring intro email for the client.
3. Turns risky internal account transitions into smooth handoffs that protect client trust and retention.
4. Nothing makes a client nervous faster than getting handed to a new account lead who asks basic questions they already answered six months ago. Most handoff docs only list logins and links—they leave out the real relationship details that actually keep an account healthy.
5. This builder forces every transition to capture the human side alongside the numbers: North Star goals, stakeholder personalities, active landmines, and the exact deliverables due in the next 30 days.
6. Inspect a realistic transition: The tool opens on Promotion Handoff (Healthy Account) for StrataOps RevTech . Click At-Risk Pod Rescue or Parental Leave Coverage to see how risk flags and client messaging adapt.
7. Check the Transition Readiness Checklist: Tick off pre-handoff items (like Shadowed 1 Live Call and Asana Tasks Reassigned ) and watch the readiness score update live.
8. Edit stakeholder context: Tweak the Stakeholder Quirks & Preferences or Active Landmines fields to see the 1-Page Internal Brief update in real time.
9. Switch & export both deliverables: Toggle between 1-Page Internal Brief and Client Intro Email , then click Copy Active Document to share with your pod or client.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **1. Capture Account Context**
* **2. Ready-to-Send Handoff Kit**

**3. Mode, Tab & Preset Switchers**
Click any of these view/preset buttons to instantly switch modes or load realistic sample scenarios without refreshing the page:
* `1-Page Internal Brief` · `Client Intro Email`

**4. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **GA4 / GSC / SEMrush access verified**, **Asana tasks & due dates reassigned**, **Incoming lead shadowed 1 live call**, **Warm Slack channel intro drafted**, **Associate Director reviewed transition**, **Renewal date & expansion path logged**, **Promotion Handoff (Healthy Account)**, **At-Risk Pod Rescue**, **Parental Leave Coverage**

**5. Text, Number, Date & Paste Inputs**
* **Client Name** (`text` input)
* **Retainer & Scope** (`text` input)
* **Outgoing Strategist** (`text` input)
* **Incoming Strategist** (`text` input)
* **Primary Client Contact** (`text` input)
* **North Star Goal & Current Pacing** (`text` input)

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Sample`** · **`Copy Active Document`** · **`Copy Both Brief + Email`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Churn (Customer Churn Rate)** | The percentage of customers or subscribers who cancel or stop renewing over a month or year. | High churn is like trying to fill a leaky bucket—fixing retention multiplies every growth effort. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?preset=...`, `?tab=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/account-handoff-builder/`.
