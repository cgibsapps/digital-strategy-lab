# Account Health & Expansion Radar — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** Client Retention • Early Warning  
**Live Tool:** `https://cgibsonlab.com/projects/account-health-radar/`  
**Source Folder:** `/projects/account-health-radar/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/account-health-radar))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Score key client relationships across communication, results, and stakeholder changes to spot quiet churn risks months before renewal.

Interactive agency pod dashboard simulating 6 concurrent B2B SaaS accounts to catch early churn signals, protect 96% monthly retainer retention, and trigger expansion or referral playbooks at the right moment.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Agencies lose monthly retainers when teams only track weekly tasks and miss early warning signs—like a main client contact leaving or satisfaction slipping—or miss great moments to grow happy accounts.
* **Why This Approach Works:** Adjust goal progress, satisfaction ratings, contact changes, and Slack responsiveness across six sample accounts to trigger early leadership warnings or referral and upsell playbooks.
* **The Bigger Takeaway:** Demonstrates commercial ownership—protecting recurring client revenue while spotting natural moments to expand relationships.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/accountInspector.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/accountRoster.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/podSummary.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/accounts.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: NexaCloud Security, StrataOps RevTech, BrightLedger FinOps, Veridian PeopleOS, Quorum Data Mesh). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/healthEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `evaluateAccount, buildPlaybook, evaluatePod`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, formatCurrency, buildActionMemo, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. Agencies lose monthly retainers when teams only track weekly tasks and miss early warning signs—like a main client contact leaving or satisfaction slipping—or miss great moments to grow happy accounts.
2. Adjust goal progress, satisfaction ratings, contact changes, and Slack responsiveness across six sample accounts to trigger early leadership warnings or referral and upsell playbooks.
3. Demonstrates commercial ownership—protecting recurring client revenue while spotting natural moments to expand relationships.
4. In an agency, keeping clients happy and renewing their contracts is just as important as writing great content. Clients rarely cancel out of nowhere—usually, there are warning signs weeks in advance, like their main marketing contact quitting, replies going quiet in Slack, or results falling behind the quarterly goal.
5. On the flip side, when a client is thrilled (giving a 5 out of 5 satisfaction score) or their champion moves to a new company, those are the exact moments to ask for a referral or add another service. This dashboard turns those instincts into a simple green/yellow/red radar with ready-to-send action plans.
6. Review the agency pod health: Look at the top KPI bar across all 6 simulated clients ($68,500 total monthly retainers). Notice how one at-risk account pulls projected retention below the 96% target .
7. Inspect an at-risk client: The tool opens on NexaCloud Security (flagged At Risk because its main contact just left and goal attainment dropped to 72%). Read the auto-generated Internal Escalation Brief written for your Associate Director.
8. Simulate a turnaround or win: Drag the NSM Goal Attainment slider up to 105% , set CSAT Score to 5.0 , and switch Primary Contact Status to New Job (Alumni Referral!) . Watch the status flip to Expansion Ready and rewrite the playbook into a referral and cross-sell pitch.
9. Export the playbook: Click through the other accounts in the roster (like StrataOps or BrightLedger ) and click Copy Action Brief to grab a ready-to-share internal escalation or account growth memo.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **3. Account Simulator —**
* **2. Client Account Roster**
* **1. Live Agency Pod Scorecard (6 B2B Accounts)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **NexaCloud Security**, **StrataOps RevTech**, **BrightLedger FinOps**, **Veridian PeopleOS**, **Quorum Data Mesh**, **Halcyon MedTech SaaS**

**4. Dropdown Menus**
* **Primary Contact Status:** Choose the category or baseline that matches your situation.
* **Shared Slack Engagement:** Choose the category or baseline that matches your situation.

**5. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **NSM Goal Attainment %** *(range: 45 to 135)*
* **CSAT Score (1.0–5.0)** *(range: 2.5 to 5.0)*

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Action Brief`** · **`Reset All 6 Accounts`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **B2B (Business-to-Business)** | Companies that sell products or services to other companies rather than to everyday individual shoppers. | B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes. |
| **SaaS (Software as a Service)** | Software you rent through a monthly or yearly subscription in your web browser (like Slack, Figma, or Notion) instead of buying a disc once. | Because customers pay every month, keeping existing subscribers happy (low churn) is just as important as winning new ones. |
| **MRR (Monthly Recurring Revenue)** | The predictable subscription income a business collects every single month. | The heartbeat metric of subscription businesses—smoother and more reliable than one-off sales. |
| **KPI (Key Performance Indicator)** | One of the handful of core numbers that actually proves whether a team or campaign is succeeding. | Separates real progress from 'vanity metrics' like raw social likes. |
| **NSM (North Star Metric)** | The single most important goal a team rallies around—so everyone pulls in the same direction instead of chasing conflicting numbers. | When an NSM stalls, you trace the funnel step-by-step to find the exact broken gear. |
| **CSAT (Customer Satisfaction Score)** | A quick rating (usually 1 to 5 stars) asking clients or users how happy they are with your work right now. | A sudden dip in CSAT is an early smoke alarm before a client cancels. |
| **Churn (Customer Churn Rate)** | The percentage of customers or subscribers who cancel or stop renewing over a month or year. | High churn is like trying to fill a leaky bucket—fixing retention multiplies every growth effort. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?account=...`, `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/account-health-radar/`.
