# Share of SERP & AI Surface Auditor — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** Search Landscape • Briefs  
**Live Tool:** `https://cgibsonlab.com/projects/share-of-serp/`  
**Source Folder:** `/projects/share-of-serp/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/share-of-serp))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

See who actually owns page one across organic links, AI Overviews, and video boxes, then export a focused content brief for the gaps worth chasing.

Competitive search-visibility audit mapping brand ownership across AI Overviews, comparison pages, review directories, organic guides, and community threads—converting gaps straight into writer-ready Creative Briefs.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Ranking on Google is no longer just about regular links—buyers also check AI summaries, comparison pages, review sites, and community threads where competitors may be winning.
* **Why This Approach Works:** Explore three sample software categories (or paste your own spreadsheet data), filter by how close a buyer is to purchasing, and click any missing spot to build a ready-to-assign creative brief.
* **The Bigger Takeaway:** Shows how I turn competitor search gaps directly into clear, prioritized writing assignments for a content team.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/categoryControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/gapBriefDrawer.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/serpBreakdown.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/datasets.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: AI Overview, AI Answers, Organic Guide, Organic, Comparison / BOFU). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/analyzer.js` | Calculation, formatting, scoring, or export engine — key functions: `analyzeSerpRows`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, formatNumber, buildCreativeBriefText, parseCustomImport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. Ranking on Google is no longer just about regular links—buyers also check AI summaries, comparison pages, review sites, and community threads where competitors may be winning.
2. Explore three sample software categories (or paste your own spreadsheet data), filter by how close a buyer is to purchasing, and click any missing spot to build a ready-to-assign creative brief.
3. Shows how I turn competitor search gaps directly into clear, prioritized writing assignments for a content team.
4. When a software buyer searches Google today, they do not just click the first blog post. They read Google’s AI summary at the top, skim a head-to-head comparison page, check user ratings on G2, and ask peers on Reddit. If your client only shows up in one of those spots while competitors own the other four, you lose the deal before the buyer ever visits your website.
5. This auditor makes those blind spots impossible to miss. It adds up who owns Page 1 across every search surface and lets a strategist click any missing topic to generate a complete, ready-to-assign Creative Brief in one second.
6. Audit the default category: The tool opens on Cloud Security (VaultGrid) . Look at the top Share of SERP bar to see how much of Page 1 VaultGrid owns compared to competitors across all 5 discovery surfaces.
7. Zoom into high-intent buyer searches: Click BOFU (Ready to Buy) in the Funnel Stage filter. Notice how VaultGrid is losing critical comparison and AI Overview spots right where buyers make vendor shortlists.
8. Turn a gap into an assignment: Click any red or amber keyword row in the Priority Visibility Gaps list—like “VaultGrid vs CrowdShield” —to populate the structured Creative Brief on the right.
9. Test custom data & export: Click Copy Creative Brief to copy the writer handoff, or open Paste Custom CSV / JSON to test your own keyword audit rows.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **1. Choose Category Dataset & Funnel Lens**
* **3. Priority Visibility Gaps**
* **4. Auto-Generated Creative Brief**
* **2. Share of SERP Ownership — ()**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **AI Overview**, **AI Answers**, **Organic Guide**, **Organic**, **Comparison / BOFU**, **Comparison**, **G2 / Directories**, **Directories**, **Reddit / Community**, **Community**, **Cloud Security (VaultGrid)**, **RevOps & CRM (PipelineOS)**

**4. Text, Number, Date & Paste Inputs**
* Input field: *"Paste CSV or JSON rows here..."*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Load Sample CSV`** · **`Audit Pasted Data`** · **`Reset to Built-In Datasets`** · **`Copy Creative Brief`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SERP (Search Engine Results Page)** | The exact page of links, AI summaries, maps, and questions you see right after typing something into Google. | Knowing who already owns the SERP tells you whether you have a real shot at being seen. |
| **BOFU (Bottom of the Funnel)** | Content written for someone who is almost ready to buy—like pricing comparisons, vs.-pages, or real ROI calculators. | BOFU pages get fewer total clicks than broad blog posts, but convert into real customers at much higher rates. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |
| **CSV (Comma-Separated Values)** | A universal plain-text spreadsheet format that opens cleanly in Excel, Google Sheets, and web tools everywhere. | Makes moving data into and out of lab tools effortless with zero vendor lock-in. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?dataset=...`, `?embed=...`, `?funnel=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/share-of-serp/`.
