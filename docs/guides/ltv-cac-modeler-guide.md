# Content-to-Pipeline & LTV:CAC Modeler — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** B2B Pipeline • Payback Charts  
**Live Tool:** `https://cgibsonlab.com/projects/ltv-cac-modeler/`  
**Source Folder:** `/projects/ltv-cac-modeler/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/ltv-cac-modeler))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Connect monthly content budgets to qualified pipeline, payback windows, and customer lifetime value so marketing plans speak the same math as finance.

Interactive revenue calculator translating monthly SEO and content retainers into qualified sales pipeline, unit economics, and 12-month payback timelines.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Many content reports focus on clicks and pageviews, while business leaders decide budgets based on how many paying customers a campaign brings in and how fast it pays for itself.
* **Why This Approach Works:** Pick from three software company profiles, adjust deal size and monthly budget sliders, and compare broad blog traffic against buyer-focused pages on a live 12-month revenue chart.
* **The Bigger Takeaway:** Connects SEO and content planning directly to the revenue and payback numbers executives care about.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/controlPanel.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/metricsSummary.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/revenueChart.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/presets.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Mid-Market SaaS, Mid-Market, SMB Product-Led (PLG), SMB PLG, Enterprise Cloud). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/calculator.js` | Calculation, formatting, scoring, or export engine — key functions: `calculateForecast`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, formatCurrency, formatNumber, buildForecastBrief, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Many content reports focus on clicks and pageviews, while business leaders decide budgets based on how many paying customers a campaign brings in and how fast it pays for itself.
2. Pick from three software company profiles, adjust deal size and monthly budget sliders, and compare broad blog traffic against buyer-focused pages on a live 12-month revenue chart.
3. Connects SEO and content planning directly to the revenue and payback numbers executives care about.
4. Getting thousands of clicks to a blog post feels great on paper, but clicks alone do not pay for a $10,000-a-month marketing budget. Software leaders need to know one thing before renewing a content strategy: if we spend money creating articles and landing pages today, will the customers we win bring in far more revenue than we spent to get them?
5. This calculator translates everyday website traffic into plain-English business math. It shows why writing fewer, high-intent buyer guides often beats chasing high-volume blog traffic—and gives you a one-click financial summary ready for client kickoff meetings.
6. Inspect the traffic-first trap: The tool opens on Mid-Market SaaS set to Traffic-First (TOFU Heavy) . Notice how it generates over 35,400 visits , yet lands at a weak 1.9x LTV:CAC ratio (below the healthy 3.0x B2B benchmark).
7. Shift toward buyer intent: Click Buyer-Intent (BOFU Focus) in the Content Strategy Mix bar. Raw traffic drops by more than half, yet qualified pipeline more than triples to $1.50M and LTV:CAC jumps to a healthy 6.4x .
8. Test other business sizes: Switch presets to SMB Product-Led (PLG) or Enterprise Cloud , or drag the Average Contract Value and Monthly Retainer sliders to stress-test the break-even timeline on the chart.
9. Export the executive brief: Click Show Accessible Data Table to inspect the month-by-month numbers, then hit Copy Revenue Forecast Brief to copy a client-ready summary.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Client Economics & Content Mix**
* **2. CFO-Ready Unit Economics ()**
* **3. 12-Month Investment vs. Cumulative New ARR**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Mid-Market SaaS**, **Mid-Market**, **SMB Product-Led (PLG)**, **SMB PLG**, **Enterprise Cloud**, **Enterprise**, **Traffic-First (TOFU Heavy)**, **Balanced Full-Funnel**, **Buyer-Intent (BOFU Focus)**

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Average Contract Value (ACV)** *(range: 2400 to 100000)*
* **Monthly Content & SEO Retainer** *(range: 4000 to 25000)*
* **Steady-State Monthly Organic Visits** *(range: 600 to 15000)*
* **Annual Customer Churn Rate** *(range: 5 to 35)*
* **Gross Margin** *(range: 60 to 90)*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Defaults`** · **`Copy Revenue Forecast Brief`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **BOFU (Bottom of the Funnel)** | Content written for someone who is almost ready to buy—like pricing comparisons, vs.-pages, or real ROI calculators. | BOFU pages get fewer total clicks than broad blog posts, but convert into real customers at much higher rates. |
| **TOFU (Top of the Funnel)** | Broad, beginner-friendly articles aimed at people just starting to learn about a topic—long before they are ready to buy. | Great for building awareness, but easy to over-invest in if you ignore ready-to-buy pages. |
| **B2B (Business-to-Business)** | Companies that sell products or services to other companies rather than to everyday individual shoppers. | B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes. |
| **SaaS (Software as a Service)** | Software you rent through a monthly or yearly subscription in your web browser (like Slack, Figma, or Notion) instead of buying a disc once. | Because customers pay every month, keeping existing subscribers happy (low churn) is just as important as winning new ones. |
| **LTV:CAC Ratio** | Compares how much total profit a customer brings in over their whole relationship (LTV) against what it cost in marketing and sales to win them (CAC). | A healthy 3:1 ratio means every $1 spent winning a customer brings back $3 in lifetime value. |
| **LTV (Customer Lifetime Value)** | The total gross profit a business expects to earn from one customer over the entire time they stay subscribed or keep buying. | Tells you how much you can smartly afford to spend to acquire a new customer. |
| **CAC (Customer Acquisition Cost)** | The total marketing, ad, content, and sales money spent divided by the number of brand-new paying customers won. | If your CAC is higher than what a customer pays you, growing faster actually loses money faster. |
| **ACV (Annual Contract Value)** | The average yearly dollar value of a single customer contract—ignoring one-time setup fees. | A $50,000 ACV product only needs a few closed deals per year from an article to pay for an entire content program. |
| **ARR (Annual Recurring Revenue)** | Predictable yearly subscription revenue (basically Monthly Recurring Revenue multiplied by 12). | How investors and executives measure the scale of subscription companies. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mix=...`, `?preset=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/ltv-cac-modeler/`.
