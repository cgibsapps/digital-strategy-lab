# 90-Day Strategy Blueprint Builder — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** 90-Day Roadmap • Client Kickoff  
**Live Tool:** `https://cgibsonlab.com/projects/project-phase-blueprint/`  
**Source Folder:** `/projects/project-phase-blueprint/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/project-phase-blueprint))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Lay out realistic Month 1, 2, and 3 milestones for a new client or team initiative without overpromising week-one miracles.

Turn client onboarding into a custom, revenue-anchored 90-day foundation: match Month 1–3 milestones to each client’s real bottlenecks, embed Associate Director (AsD) goal-approval gates, and export a kickoff-ready strategy blueprint.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Dropping every new client into the same generic blog calendar on Day 1 ignores real starting roadblocks like missing sales tracking, technical site issues, or long buying cycles.
* **Why This Approach Works:** Choose a client starting situation, toggle real-world roadblocks on or off, check off the manager goal-approval list, and copy a customized Month 1-to-3 launch roadmap.
* **The Bigger Takeaway:** Treats onboarding as a custom setup phase so goals are grounded in real data and aligned with leadership before publishing begins.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/asdGate.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/blueprintConfig.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/roadmapOutput.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/blueprintData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Missing CRM / GA4 Attribution (can\, Long Enterprise Sales Cycle (90–180+ days to closed-won), Thin SME Access (busy engineers rarely review Google Docs), Validated Visit -> MQL -> SQL conversion rates inside client CRM, Completed SEMrush / Ahrefs Share of SERP & competitor gap audit). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildBlueprintSummary, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. Dropping every new client into the same generic blog calendar on Day 1 ignores real starting roadblocks like missing sales tracking, technical site issues, or long buying cycles.
2. Choose a client starting situation, toggle real-world roadblocks on or off, check off the manager goal-approval list, and copy a customized Month 1-to-3 launch roadmap.
3. Treats onboarding as a custom setup phase so goals are grounded in real data and aligned with leadership before publishing begins.
4. In a B2B agency, the first 30 to 60 days with a new client—often called the Project Phase —make or break the entire year. A startup with zero brand awareness needs a completely different launch sequence than an established SaaS company getting 40,000 monthly clicks that never turn into demos.
5. This blueprint builder forces custom strategic thinking from Day 1. It maps the exact audits, goal-setting approvals, and early revenue quick wins needed across Months 1, 2, and 3 so neither your team nor the client wastes a single sprint.
6. Compare starting realities: The tool opens on High Traffic, Low Pipeline . Click Brand-New B2B Site or Enterprise Rebrand & Migration to watch the 90-day milestones, North Star Metric, and first-launch assets rewrite themselves completely.
7. Inject real onboarding constraints: Toggle Missing CRM / GA4 Attribution or Heavy Technical SEO Debt on and off to see custom risk-mitigation tasks automatically injected into Month 1.
8. Verify the AsD Approval Gate: Check off items inside the Associate Director (AsD) Goal-Approval Gate so goals are vetted with GA4, CRM, SEMrush, and Ahrefs before the client presentation.
9. Export your kickoff blueprint: Click Copy Initial Strategy Blueprint to copy a complete 90-day roadmap ready for an internal AsD review or kickoff deck.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **3. Associate Director (AsD) Goal-Approval Gate & Export Preview**
* **1. Client Onboarding Archetype & Constraints**
* **2. Custom 90-Day Project Phase Roadmap**
* **North Star Target:**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Missing CRM / GA4 Attribution (can\**, **Long Enterprise Sales Cycle (90–180+ days to closed-won)**, **Thin SME Access (busy engineers rarely review Google Docs)**, **Validated Visit -> MQL -> SQL conversion rates inside client CRM**, **Completed SEMrush / Ahrefs Share of SERP & competitor gap audit**, **High Traffic, Low Pipeline**, **Audit Conversion Leaks & Align NSM**, **Retrofit Top Pages & Ship BOFU Hubs**, **Scale Winners & Run Q1 Business Review**, **Brand-New B2B Site**, **ICP Insights & Zero-Waste Architecture**, **Publish Core Buying Pages First**

**4. Text, Number, Date & Paste Inputs**
* **Client Name** (`text` input)
* **Average Contract Value** (`text` input)
* **Target North Star Metric (NSM)** (`text` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Preset`** · **`Copy Initial Strategy Blueprint`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **B2B (Business-to-Business)** | Companies that sell products or services to other companies rather than to everyday individual shoppers. | B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes. |
| **SaaS (Software as a Service)** | Software you rent through a monthly or yearly subscription in your web browser (like Slack, Figma, or Notion) instead of buying a disc once. | Because customers pay every month, keeping existing subscribers happy (low churn) is just as important as winning new ones. |
| **NSM (North Star Metric)** | The single most important goal a team rallies around—so everyone pulls in the same direction instead of chasing conflicting numbers. | When an NSM stalls, you trace the funnel step-by-step to find the exact broken gear. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |
| **CRM (Customer Relationship Management)** | The central digital address book and history log (like HubSpot or Salesforce) where teams track every client, donor, email, and deal. | Keeps relationships organized even when staff members change roles. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?preset=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/project-phase-blueprint/`.
