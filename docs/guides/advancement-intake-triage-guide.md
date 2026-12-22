# Advancement Web Request Triage — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** Web Intake • Deadlines  
**Live Tool:** `https://cgibsonlab.com/projects/advancement-intake-triage/`  
**Source Folder:** `/projects/advancement-intake-triage/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/advancement-intake-triage))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Help campus and nonprofit partners submit complete web requests up front and see realistic turnaround timelines automatically.

Replace vague last-minute “can you put this up by 3 PM?” emails with a structured intake calculator that checks asset readiness upfront, enforces realistic turnaround timelines, and outputs a ready-to-paste Project Ticket and polite Client Reply.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Last-minute emails missing approved copy, photos, or tested donation links derail planned launches and create frantic rework.
* **Why This Approach Works:** Choose the size of the web request, target launch date, and which materials are actually ready to flag missing blockers upfront and generate a clean project ticket plus a polite reply.
* **The Bigger Takeaway:** Sets calm, transparent expectations across campus partners so web projects launch smoothly and on time.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/intakeForm.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/intakeResult.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/intakeData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Quick Copy / Date Update, New Campaign Landing Page, Event Registration Hub, Major Donor / Flagship Microsite, Final Approved Copy (Proofread)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildPmTicket, buildStakeholderReply, copyToClipboard`. |
| `js/utils/triageLogic.js` | Calculation, formatting, scoring, or export engine — key functions: `evaluateIntake`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. Last-minute emails missing approved copy, photos, or tested donation links derail planned launches and create frantic rework.
2. Choose the size of the web request, target launch date, and which materials are actually ready to flag missing blockers upfront and generate a clean project ticket plus a polite reply.
3. Sets calm, transparent expectations across campus partners so web projects launch smoothly and on time.
4. Most web delays inside Advancement and Alumni Relations don’t happen during the build—they happen because a ticket gets submitted before the copy is approved or the online giving link is tested. That puts the web developer in an impossible spot when a deadline arrives.
5. This intake builder shifts that conversation to Day 1. It makes required assets and standard turnaround times transparent, turns every valid request into a clean Asana/Monday ticket, and writes a helpful, diplomatic reply whenever a deadline is too tight or key assets are missing.
6. Inspect a classic rush request: The tool opens on Last-Minute Gala Flyer Panic (a New Campaign Landing Page requested in 2 business days with only 1 of 4 assets ready). Notice the red Hold / Missing Blockers verdict and realistic SLA window.
7. Resolve the blockers live: Check off Approved Copy , High-Res Photos , Verified Giving-Form URL , and Leadership Sign-Off , then slide Business Days Until Launch up to 7 days . Watch the status flip to Cleared for Production .
8. Compare other Advancement requests: Click Alumni Chapter Quick Update or Giving Day Microsite Launch to see turnaround math scale automatically by project complexity.
9. Export both outputs: Switch between Project Management Ticket and Polite Stakeholder Reply on the right, then click Copy Active Output .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **1. Incoming Web Request Details**
* **2. Triage Decision & Ready Outputs**

**3. Mode, Tab & Preset Switchers**
Click any of these view/preset buttons to instantly switch modes or load realistic sample scenarios without refreshing the page:
* `Project Management Ticket` · `Polite Stakeholder Reply`

**4. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Quick Copy / Date Update**, **New Campaign Landing Page**, **Event Registration Hub**, **Major Donor / Flagship Microsite**, **Final Approved Copy (Proofread)**, **High-Res Photos + Credits / Releases**, **Verified Giving / Registration Form URL**, **Director / Department Sign-Off Confirmed**, **Last-Minute Gala Flyer Panic**, **Alumni Chapter Quick Update**, **Giving Day Microsite Launch**

**5. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Business Days Until Requested Launch** *(range: 1 to 15)*

**6. Text, Number, Date & Paste Inputs**
* **Project / Request Title** (`text` input)
* **Internal Requester & Unit** (`text` input)

**7. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`(d SLA)`** · **`Reset Sample`** · **`Copy Active Output`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SLA (Service Level Agreement)** | A clear written promise on response or turnaround speed—like 'urgent outages get a reply within 2 hours, routine tweaks within 2 business days.' | Prevents frustration because everyone knows what 'fast' actually means up front. |
| **Higher-Ed Advancement** | The combined umbrella of university fundraising, alumni relations, and donor communications that builds long-term financial support for a school. | Every click of friction on an advancement page costs real scholarship and research dollars. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?preset=...`, `?tab=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/advancement-intake-triage/`.
