# Vanity Metrics to QBR Story Translator — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** Reporting • Charts • Slack  
**Live Tool:** `https://cgibsonlab.com/projects/qbr-translator/`  
**Source Folder:** `/projects/qbr-translator/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/qbr-translator))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Skip the 40-slide traffic dump. Plug in quarterly campaign numbers to frame what worked, what stalled, and what changes next in plain language executives care about.

Side-by-side reporting studio comparing cluttered GA4/SEMrush data dumps against executive Quarterly Business Review (QBR) narratives and proactive bi-weekly Slack updates.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Clients tune out or panic when reports look like confusing Google Analytics spreadsheets—especially if broad blog traffic dips even while real sales leads are climbing.
* **Why This Approach Works:** Switch between a cluttered raw data export, a side-by-side comparison, and a plain-English Quarterly Business Review across three realistic quarters, plus copy a ready-to-send Slack update.
* **The Bigger Takeaway:** Translates messy analytics into calm executive stories that explain what worked, what stalled, and what changes next.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/commsGenerator.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/executiveQbrView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/rawExportView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/qbrScenarios.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Traffic Dip, Pipeline Surge, ga4_sessions_organic, ga4_bounce_rate, gsc_avg_position, semrush_total_kw). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildQbrSummaryText, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Clients tune out or panic when reports look like confusing Google Analytics spreadsheets—especially if broad blog traffic dips even while real sales leads are climbing.
2. Switch between a cluttered raw data export, a side-by-side comparison, and a plain-English Quarterly Business Review across three realistic quarters, plus copy a ready-to-send Slack update.
3. Translates messy analytics into calm executive stories that explain what worked, what stalled, and what changes next.
4. Most clients do not have time to decode a 12-column spreadsheet of bounce rates, average keyword positions, and session graphs every two weeks. Worse, raw numbers without context can cause unnecessary panic—for example, if blog clicks drop because Google started answering basic questions with AI summaries, even while actual sales demos went up 34%.
5. This before-and-after translator shows how a great Account Strategist turns raw analytics into three clear answers every executive wants: What worked? What stalled (and why)? What are we changing next?
6. Compare the before & after: The workspace opens in Side-by-Side Compare on Traffic Dip, Pipeline Surge . On the left, raw GA4 numbers look scary ( −14% sessions ); on the right, the Executive QBR explains how buyer-intent pages pushed qualified pipeline up +34% to hit 112% of the quarterly goal .
7. Test a tough turnaround quarter: Switch the scenario to Behind Pace (Turnaround) to see how to communicate honestly when results miss target—pairing clear root-cause diagnosis with a concrete 60-day recovery plan.
8. Flip into presentation mode: Click Executive QBR View at the top to hide the raw data dump and inspect the full-width chart (plus Show Accessible Data Table for screen-reader parity).
9. Grab the client updates: Scroll to the bottom communication bar and click Copy Bi-Weekly Slack Update or Copy Executive QBR Summary to export publication-ready client messages.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Proactive Client Communication & Export Kit**
* **After: Executive QBR Narrative**
* **What Worked**
* **What Stalled & Why**
* **Next-Quarter Shifts**
* **Before: Raw GA4 & SEMrush Data Dump**
* **Choose scenario and reporting view**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Traffic Dip, Pipeline Surge**, **ga4_sessions_organic**, **ga4_bounce_rate**, **gsc_avg_position**, **semrush_total_kw**, **pages_per_session**, **demo_form_submits**, **Q3 Qualified Pipeline**, **NSM Attainment**, **BOFU Share of SERP**, **Behind Pace (Turnaround)**, **crawl_errors_5xx_404**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Bi-Weekly Slack Update`** · **`Copy Executive QBR Summary`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **B2B (Business-to-Business)** | Companies that sell products or services to other companies rather than to everyday individual shoppers. | B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes. |
| **SQL (Sales Qualified Lead)** | A real prospect who has been vetted by sales as having an actual need, budget, and timeline to buy. | Far more meaningful than raw pageviews or email downloads. |
| **NSM (North Star Metric)** | The single most important goal a team rallies around—so everyone pulls in the same direction instead of chasing conflicting numbers. | When an NSM stalls, you trace the funnel step-by-step to find the exact broken gear. |
| **QBR (Quarterly Business Review)** | A recurring 3-month check-in meeting where a team or agency shows leadership what worked, what stalled, and what the plan is for next quarter. | Great QBRs tell a plain-English business story instead of dumping 40 cluttered spreadsheet slides. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mode=...`, `?scenario=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/qbr-translator/`.
