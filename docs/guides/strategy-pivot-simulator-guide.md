# Living Strategy Pivot Simulator — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** Mid-Year Reallocation  
**Live Tool:** `https://cgibsonlab.com/projects/strategy-pivot-simulator/`  
**Source Folder:** `/projects/strategy-pivot-simulator/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/strategy-pivot-simulator))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Rebalance team hours mid-quarter when priorities shift, showing clearly what speeds up and what pauses.

Strategies shouldn’t collect dust after kickoff: simulate real mid-contract business pivots, reallocate monthly production hours from stalling tactics into proven revenue drivers, and generate an executive Strategy Revision Proposal.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Clients lose trust when teams keep following an outdated January plan after business priorities, target buyers, or Google search results shift halfway through the year.
* **Why This Approach Works:** Pick from four realistic mid-year curveballs, review what to Pause, Keep, and Accelerate, adjust how many monthly hours shift into the new plan, and copy a clear revision proposal.
* **The Bigger Takeaway:** Shows how I treat strategy as a living plan—cutting tactics that stall and moving effort into what drives results right now.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/pivotBrief.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/pivotComparison.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/pivotControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/pivotScenarios.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Client Pivots Upmarket (Enterprise), AI Overviews Ate Top Traffic, High Clicks, Zero Demos, Sudden Product Launch). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, calculatePivotOutcome, buildRevisionProposal, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Clients lose trust when teams keep following an outdated January plan after business priorities, target buyers, or Google search results shift halfway through the year.
2. Pick from four realistic mid-year curveballs, review what to Pause, Keep, and Accelerate, adjust how many monthly hours shift into the new plan, and copy a clear revision proposal.
3. Shows how I treat strategy as a living plan—cutting tactics that stall and moving effort into what drives results right now.
4. In B2B tech, priorities rarely stay frozen for twelve months. Halfway through the year, a client decides to chase bigger Enterprise contracts, moves up a product launch by 60 days, or watches Google AI Overviews absorb half their old blog clicks.
5. Weak agencies just keep cranking out the old editorial calendar because “that’s what we agreed to in January.” Strong strategists proactively pause what isn’t converting and shift writer hours into what moves the client’s real goal right now.
6. Pick a mid-year curveball: The tool opens on Client Pivots Upmarket (Enterprise) . Click AI Overviews Ate Top Traffic , High Clicks, Zero Demos , or Sudden Product Launch to see each customized pivot plan.
7. Inspect the Keep / Pause / Accelerate matrix: See exactly which legacy tactics get cut so your team doesn’t burn out trying to do “both the old plan and the new plan.”
8. Adjust the production reallocation slider: Drag the Hours Shifted Into Revised Strategy slider from 20% to 75% and watch projected quarterly NSM attainment climb back past 100% .
9. Export for AsD & client sign-off: Click Copy Strategy Revision Proposal to grab a ready-to-present pivot memo for your Associate Director and client team.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **3. Ready-to-Share Strategy Revision Proposal**
* **2. Original vs. Revised Strategy Impact**
* **Before: Original Kickoff Strategy**
* **After: Revised Living Strategy**
* **Pause Immediately**
* **Keep & Defend ( hrs)**
* **Accelerate ( hrs)**
* **1. Select Mid-Contract Curveball & Reallocate Hours**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Client Pivots Upmarket (Enterprise)**, **AI Overviews Ate Top Traffic**, **High Clicks, Zero Demos**, **Sudden Product Launch**

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Hours Shifted Into Revised Strategy ( hrs/mo retainer)** *(range: 15 to 85)*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Strategy Revision Proposal`** · **`Reset`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **B2B (Business-to-Business)** | Companies that sell products or services to other companies rather than to everyday individual shoppers. | B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes. |
| **ROI (Return on Investment)** | How much money or value you got back compared to what you spent—(Gain minus Cost) divided by Cost. | The universal plain-English test executives use to decide whether to keep funding a project. |
| **NSM (North Star Metric)** | The single most important goal a team rallies around—so everyone pulls in the same direction instead of chasing conflicting numbers. | When an NSM stalls, you trace the funnel step-by-step to find the exact broken gear. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?scenario=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/strategy-pivot-simulator/`.
