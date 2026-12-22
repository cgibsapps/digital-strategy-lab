# Diplomatic Scope & Trade-Off Scripts — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** Diplomatic Boundaries  
**Live Tool:** `https://cgibsonlab.com/projects/scope-tradeoff-scripts/`  
**Source Folder:** `/projects/scope-tradeoff-scripts/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/scope-tradeoff-scripts))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Clear, friendly wording for saying “yes, we can add that, here is what moves to next sprint” without sounding defensive.

Handle casual out-of-scope Slack “quick favors” like a seasoned consultant—protecting team capacity, retainer margins, and client CSAT with three ready-to-send diplomatic options.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Saying yes to every casual last-minute Slack favor burns out the creative team, while pushing back bluntly hurts client satisfaction.
* **Why This Approach Works:** Pick the surprise request, remaining monthly hours, and client mood to generate three polite, ready-to-send replies: swap a planned task, schedule it next month, or offer a small add-on sprint.
* **The Bigger Takeaway:** Protects team capacity and project margins while keeping client relationships warm and collaborative.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/scopeConfig.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/scriptsGrid.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/scopeData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Urgent Landing Page Rewrite, Ad-Hoc Microsite / Audit, Extra Competitor Deep Dive, Unplanned Extra Articles, Tight (< 4 hrs left)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, getEmpathyOpener, generateThreeScripts, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Saying yes to every casual last-minute Slack favor burns out the creative team, while pushing back bluntly hurts client satisfaction.
2. Pick the surprise request, remaining monthly hours, and client mood to generate three polite, ready-to-send replies: swap a planned task, schedule it next month, or offer a small add-on sprint.
3. Protects team capacity and project margins while keeping client relationships warm and collaborative.
4. When an agency builds a warm relationship with a client, casual Slack asks happen every week: “Quick favor—can you rewrite our webinar page by Friday?” New strategists often freeze or quietly work late to avoid awkwardness.
5. The secret is never saying a flat “that’s out of scope.” Instead, you give the client control over a clear, respectful choice: swap something planned, queue it for next month, or add a small fast-track sprint. This generator writes all three options for you in seconds.
6. Pick a common Slack ask: The tool opens on Urgent Landing Page Rewrite with Tight (< 4 hrs left) bandwidth. Click Ad-Hoc Microsite / Audit or Extra Competitor Deep Dive to see the trade-offs adapt.
7. Match the client’s mood: Toggle Client Sentiment from Warm & Collaborative to Stressed / Executive Pressure to see the opening empathy line soften while keeping your boundary firm.
8. Compare the 3 consultant plays: Review the recommended badge across Option A: The Sprint Swap , Option B: Next-Month Queue , and Option C: The Soft Upsell .
9. Paste into Slack: Click Copy Script on whichever option best fits your relationship and Asana sprint board.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **1. Describe the Unplanned Slack Request**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Urgent Landing Page Rewrite**, **Ad-Hoc Microsite / Audit**, **Extra Competitor Deep Dive**, **Unplanned Extra Articles**, **Tight (< 4 hrs left)**, **Moderate (4–8 hrs left)**, **Overbooked (0 hrs left)**, **Warm & Collaborative**, **Stressed / Executive Pressure**, **Renewal Approaching (High Sensitivity)**

**4. Text, Number, Date & Paste Inputs**
* **Client First Name** (`text` input)
* **Specific Extra Request** (`text` input)
* **Planned Deliverable to Protect / Swap** (`text` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Defaults`** · **`Copy Script`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **CSAT (Customer Satisfaction Score)** | A quick rating (usually 1 to 5 stars) asking clients or users how happy they are with your work right now. | A sudden dip in CSAT is an early smoke alarm before a client cancels. |
| **Scope Creep** | When tiny 'can we also add this real quick?' requests quietly pile up until a project blows past its budget and deadline. | Handling scope politely with clear trade-offs ('yes, if we move X to Phase 2') protects both quality and sanity. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?ask=...`, `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/scope-tradeoff-scripts/`.
