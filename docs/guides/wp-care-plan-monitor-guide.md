# 30-Site WordPress Care Plan Monitor — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Multi-Site WP • Security  
**Live Tool:** `https://cgibsonlab.com/projects/wp-care-plan-monitor/`  
**Source Folder:** `/projects/wp-care-plan-monitor/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/wp-care-plan-monitor))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Track plugin updates, PHP versions, backups, and security checks across a multi-site agency portfolio in one calm dashboard.

Manage multi-client WordPress hosting and security proactively across Flywheel and DigitalOcean: triage plugin vulnerabilities and PHP upgrades, step sites safely through Backup → Staging QA → Production Push, and generate plain-English Monthly Client Care Plan Reports.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Maintaining dozens of client websites risks broken plugin updates—and clients often cancel monthly care plans when they cannot see the behind-the-scenes security work protecting their site.
* **Why This Approach Works:** Filter a multi-client WordPress fleet across Flywheel and DigitalOcean, step flagged sites safely through Backup, Staging Test, and Live Push, and copy a plain-English monthly care report.
* **The Bigger Takeaway:** Turns quiet server upkeep and security patching into clear monthly value that retains recurring agency revenue.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/fleetRoster.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/fleetSummary.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/siteInspector.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/fleetData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Oakwood Food Bank, Piedmont Arts Council, Carolina Youth Mentoring, Triangle Habitat Coalition, Wake Literacy Network). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildMonthlyCareReport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Maintaining dozens of client websites risks broken plugin updates—and clients often cancel monthly care plans when they cannot see the behind-the-scenes security work protecting their site.
2. Filter a multi-client WordPress fleet across Flywheel and DigitalOcean, step flagged sites safely through Backup, Staging Test, and Live Push, and copy a plain-English monthly care report.
3. Turns quiet server upkeep and security patching into clear monthly value that retains recurring agency revenue.
4. Maintaining 30+ nonprofit and business WordPress websites isn’t about clicking “Update All” on live production servers and crossing your fingers. One bad WooCommerce or Divi update on Friday afternoon can knock out a client’s donation page.
5. Just as important: when you keep a client’s site rock-solid all year, they never see the hacks you prevented or the backups you verified—so they start wondering what their monthly care plan pays for. This dashboard makes safe staging updates fast and automatically writes the monthly value report AEs send to retain hosting revenue.
6. Scan the agency fleet health: Look at the top KPI bar across 8 representative client sites hosted on Flywheel and DigitalOcean (representing an agency care-plan portfolio). Filter by Critical Security or Staging Warnings .
7. Inspect a flagged WordPress site: The inspector opens on Oakwood Food Bank (flagged Critical Plugin Patch ). Notice the safe 3-step deployment pipeline on the right.
8. Run a safe staging-to-live push: Click 1. Snapshot Backup → 2. Test on Staging → 3. Push to Production . Watch the site flip cleanly to Healthy & Protected and lift overall fleet uptime/health live.
9. Prove monthly care-plan value: Click Copy Monthly Care Plan Report to grab a plain-English client email showing updates applied, security blocks, and backup verification.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **2. Managed Client Sites ()**
* **1. Agency Care Plan Fleet Scorecard**
* **3. Site Inspector —**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Oakwood Food Bank**, **Piedmont Arts Council**, **Carolina Youth Mentoring**, **Triangle Habitat Coalition**, **Wake Literacy Network**, **Blue Ridge Community Clinic**, **North State Civic Trust**, **Durham Makers Collective**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Fleet Simulation`** · **`Copy Monthly Care Plan Report`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **KPI (Key Performance Indicator)** | One of the handful of core numbers that actually proves whether a team or campaign is succeeding. | Separates real progress from 'vanity metrics' like raw social likes. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |
| **QA (Quality Assurance)** | Systematically testing a website, email, or app before launch—checking links, mobile screens, dark mode, and forms—so real users don’t hit bugs. | Five minutes of disciplined QA saves hours of frantic post-launch apologies. |
| **PHP** | The server programming language that powers WordPress behind the scenes. Running outdated PHP versions slows sites down and opens security holes. | Keeping PHP current is one of the highest-impact steps in a WordPress care plan. |
| **Staging Site** | A private practice copy of your website where you safely test plugin updates, redesigns, and new features before pushing them to live visitors. | Breaks happen in private instead of in front of donors, customers, or your boss. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/wp-care-plan-monitor/`.
