# Content Decay & Refresh Triage — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** Drag-and-Drop .CSV • Sprint Export  
**Live Tool:** `https://cgibsonlab.com/projects/content-decay-triage/`  
**Source Folder:** `/projects/content-decay-triage/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/content-decay-triage))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Drop a Google Search Console or GA4 CSV export to sort aging pages into four clear buckets: Quick-Win Refresh, Rewrite, Merge & 301, or Leave Alone, then download your sprint CSV.

Drop a real .csv export from Google Search Console, GA4, or Sheets (or review the 10-URL sample audit) to automatically bucket aging pages into Quick-Win Refreshes, Conversion/AI Rewrites, Merge & 301 Redirects, or Leave Alone—and download your prioritized sprint CSV.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Older blog posts quietly lose Google traffic and leads over time, yet teams waste hours sorting spreadsheets instead of knowing which existing pages to update first.
* **Why This Approach Works:** Upload any real .csv audit file (or paste rows) to automatically sort pages into four clear action buckets, filter by sprint priority, copy a roadmap, or download a triaged .csv for Asana/Jira.
* **The Bigger Takeaway:** Focuses writer time on fast, high-return updates to pages Google already trusts—powered by real drag-and-drop spreadsheet ingestion and export.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* CSV spreadsheet upload and/or download
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/triageSummary.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/triageTable.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/auditData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: VaultGrid vs CrowdShield (2024), SOC 2 Cloud Compliance Automation, Kubernetes Runtime Security Architecture, Enterprise CSPM Readiness Checklist, What Is CNAPP? Complete Guide). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, splitCsvRow, parseAuditCsv, buildTriagedCsv, triggerCsvDownload, buildSprintPlanText`. |
| `js/utils/triageEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `classifyAuditRows`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Older blog posts quietly lose Google traffic and leads over time, yet teams waste hours sorting spreadsheets instead of knowing which existing pages to update first.
2. Upload any real .csv audit file (or paste rows) to automatically sort pages into four clear action buckets, filter by sprint priority, copy a roadmap, or download a triaged .csv for Asana/Jira.
3. Focuses writer time on fast, high-return updates to pages Google already trusts—powered by real drag-and-drop spreadsheet ingestion and export.
4. One of the fastest ways to boost a site’s leads isn’t publishing another brand-new blog post—it’s rescuing an existing high-intent page that slipped from position #3 to position #9 over the last six months.
5. Now upgraded with Drag-and-Drop .csv File Upload (recognizing both standard audit headers and common Google Search Console / GA4 column names) plus a Download Triaged Sprint CSV export ready for your project tracker.
6. Review the 4 triage buckets: Inspect the built-in 10-URL audit showing exact counts for Quick-Win Refresh , Rewrite for Conversions / AI , Merge & 301 Redirect , and Leave Alone .
7. Upload your own real .csv audit: Click Upload / Paste Custom CSV , drag-and-drop any .csv export from Search Console, GA4, or Sheets, and watch every URL get bucketed automatically.
8. Filter by sprint priority: Click Quick-Win Refresh to isolate striking-distance pages (Ranks #4–#15) that can rebound fastest.
9. Export your sprint backlog: Click Download Triaged CSV (for Excel/Asana/Jira) or Copy Refresh Sprint Plan .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Triage Scorecard ()**
* **2. Prioritized URL Action Queue ( shown)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **VaultGrid vs CrowdShield (2024)**, **SOC 2 Cloud Compliance Automation**, **Kubernetes Runtime Security Architecture**, **Enterprise CSPM Readiness Checklist**, **What Is CNAPP? Complete Guide**, **2022 AWS Misconfiguration Trends**, **Cloud Compliance Basics (Part 1)**, **Join Our 2023 Spring Security Webinar**, **VaultGrid Pricing & ROI Calculator**, **VaultGrid vs WizCore Platform Comparison**

**4. Text, Number, Date & Paste Inputs**
* **decayCsvFileInput** (`file` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Download Triaged CSV`** · **`Copy Refresh Sprint Plan`** · **`Show All URLs`** · **`Quick-Win Refresh`** · **`Rewrite for Conversions / AI`** · **`Merge & 301 Redirect`** · **`Leave Alone`** · **`Load Sample CSV`** · **`Triage Uploaded / Pasted URLs`** · **`Reset Built-In 10-URL Sample`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Content Decay** | When an older webpage slowly loses search traffic over months because its facts got stale or newer competitors published fresher answers. | Refreshing a decaying winner is usually faster and cheaper than writing a brand-new article from scratch. |
| **301 Redirect** | A permanent forwarding address on the web that automatically sends visitors and Google from an old URL straight to the new URL. | Protects your search rankings and prevents embarrassing '404 Page Not Found' errors during a site redesign. |
| **CSV (Comma-Separated Values)** | A universal plain-text spreadsheet format that opens cleanly in Excel, Google Sheets, and web tools everywhere. | Makes moving data into and out of lab tools effortless with zero vendor lock-in. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?bucket=...`, `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/content-decay-triage/`.
