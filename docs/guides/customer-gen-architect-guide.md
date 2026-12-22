# Customer Generation Campaign Architect — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** Buyer-Led Planning • Briefs  
**Live Tool:** `https://cgibsonlab.com/projects/customer-gen-architect/`  
**Source Folder:** `/projects/customer-gen-architect/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/customer-gen-architect))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Build a focused campaign brief around real buyer questions instead of gated whitepapers nobody wants to fill out a form for.

Turn real buyer pain points and competitor flaws into buyer-led content campaigns: contrast the outdated gated-eBook MQL trap against Customer Generation, and generate a 3-asset campaign pack with creative briefs.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Locking boring PDF guides behind email forms inflates lead counts on paper, but most of those contacts have no interest in buying and get ignored by sales teams.
* **Why This Approach Works:** Start with a real customer frustration and a competitor weakness, compare the old gated-PDF approach against an open buyer-first campaign, and generate a 3-piece campaign brief.
* **The Bigger Takeaway:** Builds honest, high-trust campaigns around real buyer objections so writers and designers create work that actually closes deals.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/cgAssets.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/cgCompare.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/cgConfig.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/campaignPresets.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Cloud Security (Hidden Agent Overhead), RevOps CRM (Custom-Object Fees), Global Payroll (Slow Ticket Support)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildThreeCampaignAssets, buildCampaignBriefText, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. Locking boring PDF guides behind email forms inflates lead counts on paper, but most of those contacts have no interest in buying and get ignored by sales teams.
2. Start with a real customer frustration and a competitor weakness, compare the old gated-PDF approach against an open buyer-first campaign, and generate a 3-piece campaign brief.
3. Builds honest, high-trust campaigns around real buyer objections so writers and designers create work that actually closes deals.
4. Old-school B2B marketing chased “MQLs” by locking boring checklists behind lead forms so marketing could brag about 500 downloads—even when 490 of those people never wanted a sales call. Customer Generation flips that script: ungate your smartest insights, expose real competitor trade-offs, and build campaigns for buyers who are actually trying to solve a painful problem right now.
5. This architect takes one sharp audience insight plus one competitor weakness and turns them into a complete 3-asset campaign pack your writers and designers can build immediately.
6. Pick an audience insight: The tool opens on Cloud Security (Hidden Agent Overhead) . Click RevOps CRM (Custom-Object Fees) or Global Payroll (Slow Ticket Support) to see how each competitor weakness drives a totally different campaign angle.
7. Contrast the two playbooks: Click between Compare Side-by-Side , Old MQL Trap , and Customer Generation Playbook to see why ungated, buyer-led assets win far higher sales-qualified pipeline.
8. Customize live for any brand: Edit the Buyer Pain Point or Competitor Weakness boxes and watch the 3 supporting campaign assets update instantaneously.
9. Hand off to creative: Click Copy Campaign & Creative Brief to copy a complete multi-asset assignment ready for Asana.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **3. Multi-Asset Campaign Pack:**
* **2. Old MQL Trap vs. Customer Generation**
* **1. Anchor Ideation on Buyer Pain & Competitor Flaws**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Cloud Security (Hidden Agent Overhead)**, **RevOps CRM (Custom-Object Fees)**, **Global Payroll (Slow Ticket Support)**

**4. Text, Number, Date & Paste Inputs**
* **Target ICP** (`text` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Campaign & Creative Brief`** · **`Reset Sample`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **B2B (Business-to-Business)** | Companies that sell products or services to other companies rather than to everyday individual shoppers. | B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes. |
| **MQL (Marketing Qualified Lead)** | Someone who showed interest in your marketing (like downloading a guide or attending a webinar) and fits your target customer profile. | Warning: chasing high MQL counts with gated PDFs often floods sales teams with people who never wanted to buy. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |
| **CRM (Customer Relationship Management)** | The central digital address book and history log (like HubSpot or Salesforce) where teams track every client, donor, email, and deal. | Keeps relationships organized even when staff members change roles. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mode=...`, `?preset=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/customer-gen-architect/`.
