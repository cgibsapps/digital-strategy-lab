# Content Ops Capacity & Triage Simulator — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** Team Bandwidth • Intake  
**Live Tool:** `https://cgibsonlab.com/projects/ops-triage/`  
**Source Folder:** `/projects/ops-triage/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/ops-triage))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Visualize what happens when urgent requests pile onto a lean content team, and show clear trade-offs before burnout hits.

Interactive operational governance sandbox demonstrating intake prioritization, team vs. freelancer capacity math, Legal/QA review buffers, and burnout prevention across multi-division institutions.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** When Advancement, Admissions, Academic Affairs, Legal, and Executive Comms all treat their requests as urgent, unstructured intake leads to missed deadlines, skipped QA checks, and team burnout.
* **Why This Approach Works:** Pick an institutional crunch scenario, adjust internal team and freelancer hours, toggle Legal and WCAG/Editorial QA buffers, and route each request (In-House, Freelance, or Defer) to balance the sprint.
* **The Bigger Takeaway:** This models how I turn chaotic stakeholder requests into transparent capacity trade-offs—protecting rapid-response agility and review quality while giving leadership a clear prioritization brief.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/intakeQueue.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/resourceControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/warRoomDashboard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/scenarios.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Tier 1 • Rapid Response, Tier 2 • Priority Campaign, Tier 3 • Evergreen / Routine, University Giving Day + Breaking News, Breaking Federal Research Grant Landing Page & Press Kit). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildTriageBrief, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. When Advancement, Admissions, Academic Affairs, Legal, and Executive Comms all treat their requests as urgent, unstructured intake leads to missed deadlines, skipped QA checks, and team burnout.
2. Pick an institutional crunch scenario, adjust internal team and freelancer hours, toggle Legal and WCAG/Editorial QA buffers, and route each request (In-House, Freelance, or Defer) to balance the sprint.
3. This models how I turn chaotic stakeholder requests into transparent capacity trade-offs—protecting rapid-response agility and review quality while giving leadership a clear prioritization brief.
4. Most content teams don’t have a talent problem—they have a volume and priority problem. Inside a busy university or national nonprofit, Admissions, Advancement, Legal, and Executive Comms all have real deadlines, and every single one feels urgent to the person asking.
5. Without a clear way to measure team bandwidth, “yes” becomes the default answer. That is how people end up working nights, skipping accessibility checks, or scrambling when breaking news drops. This simulator turns gut-feel debates into simple capacity math so leadership can see the real trade-offs before committing the team.
6. Spot the initial crunch: The tool opens on University Giving Day + Breaking News with all six requests piled onto the core team—putting utilization at 155% (60 hours over capacity).
7. Test cutting corners: Toggle the Legal or Editorial & WCAG QA buffers to Bypassed . Utilization drops on paper, but the Risk Index spikes because high-stakes pages ship without review. Turn both buffers back to Protected .
8. Route the work: Keep Tier-1 items In-House , route the Giving Day Appeal to a Freelancer (notice how review hours still stay in-house), keep the Financial Aid Guide in-house, and click Defer on the two Tier-3 evergreen requests.
9. Grab the brief: Core utilization lands right at the 85% sustainable ceiling (leaving a 17-hour rapid-response cushion), and the Leadership Prioritization Brief updates automatically to copy and share. (Or click Auto-Balance Sprint to see it in one click.)

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **Cross-Division Intake Queue**
* **Sprint Health & Governance Readout**
* **Auto-Generated Leadership Prioritization Brief**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Tier 1 • Rapid Response**, **Tier 2 • Priority Campaign**, **Tier 3 • Evergreen / Routine**, **University Giving Day + Breaking News**, **Breaking Federal Research Grant Landing Page & Press Kit**, **Giving Day Multi-Channel Appeal & Match-Challenge Emails**, **Admitted Student Financial Aid & FAFSA Walkthrough Guide**, **New Interdisciplinary Data Science Certificate Pages**, **Departmental Bio & Headshot Archive Refresh (45 Profiles)**, **Board of Trustees Digital Impact Scorecard & Briefing**, **National Nonprofit: Court Ruling + Annual Report**, **Court Ruling Rapid-Response Explainer & Know-Your-Rights Card**

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Core Team Capacity** *(range: 60 to 160)*
* **Freelance & Vendor Pool** *(range: 0 to 80)*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Triage Brief`** · **`In-House`** · **`Freelancer`** · **`Defer`** · **`Auto-Balance Sprint`** · **`Reset Raw Intake`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **WCAG (Web Content Accessibility Guidelines)** | The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast. | Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read. |
| **QA (Quality Assurance)** | Systematically testing a website, email, or app before launch—checking links, mobile screens, dark mode, and forms—so real users don’t hit bugs. | Five minutes of disciplined QA saves hours of frantic post-launch apologies. |
| **Higher-Ed Advancement** | The combined umbrella of university fundraising, alumni relations, and donor communications that builds long-term financial support for a school. | Every click of friction on an advancement page costs real scholarship and research dollars. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/ops-triage/`.
