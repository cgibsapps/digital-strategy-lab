# Content Freshness & Donor-Funnel Auditor — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Site Hygiene • Donor Funnels  
**Live Tool:** `https://cgibsonlab.com/projects/advancement-freshness-auditor/`  
**Source Folder:** `/projects/advancement-freshness-auditor/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/advancement-freshness-auditor))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Spot stale event dates, broken giving links, and outdated staff pages across large nonprofit and university sites.

Turn quiet CMS weeks into proactive site governance: monitor Giving, Alumni, and Signature Event subdomains for expired dates, stale scholarship cycles, and donor-funnel friction—paired with a 12-month higher-ed maintenance calendar and one-click owner check-in emails.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Between major events, websites quietly collect expired gala dates, outdated scholarship numbers, departed board members, and confusing giving pages that cost real donations.
* **Why This Approach Works:** Filter a health audit across Giving, Alumni, and Event sites, review a 12-month higher-ed maintenance calendar, and click any flagged page to draft a friendly check-in email to its campus owner.
* **The Bigger Takeaway:** Uses downtime proactively to keep multi-site content accurate, easy to find on Google, and ready for donors.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/freshSummary.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/maintenanceCalendar.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/ownerEmail.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/pageQueue.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/freshnessData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Founders Gala & Tax-Receipt Season, Commencement & Fiscal Year Close (June 30), Summer Governance & Homecoming Prep, Homecoming, Giving Tuesday & Year-End). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildOwnerCheckInEmail, buildAuditExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Between major events, websites quietly collect expired gala dates, outdated scholarship numbers, departed board members, and confusing giving pages that cost real donations.
2. Filter a health audit across Giving, Alumni, and Event sites, review a 12-month higher-ed maintenance calendar, and click any flagged page to draft a friendly check-in email to its campus owner.
3. Uses downtime proactively to keep multi-site content accurate, easy to find on Google, and ready for donors.
4. Between big launches like Homecoming, Year-End Giving, and Founders Gala, web queues often slow down for a week or two. That downtime is a golden opportunity to catch silent site rot before an alum clicks a broken scholarship link or sees last year’s gala date still sitting on Page 1 of Google.
5. This governance radar organizes multi-subdomain monitoring into clear risk flags, pairs every issue with a friendly check-in email for the campus owner, and maps a seasonal calendar so refreshes happen on schedule all year.
6. Scan the multi-subdomain health scorecard: Look across Giving , Alumni , and Signature Events to see how many pages have expired dates, conversion friction, or SEO gaps.
7. Filter by subdomain or risk: Click Giving Subdomain or High Risk Only to isolate donor-facing pages costing real gifts (like a 71% bounce rate on the Planned Giving hub).
8. Draft a friendly owner check-in: Click any flagged row on the left to generate a polite, zero-nag Copy-Refresh Check-In Email tailored to that campus partner, then hit Copy Owner Check-In Email .
9. Review the seasonal calendar: Scroll down to inspect the 12-Month Higher-Ed Maintenance Calendar showing which audits to run during quiet windows before major campus peaks.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Multi-Subdomain Freshness Scorecard**
* **4. 12-Month Higher-Ed Maintenance Calendar (Proactive Downtime Cadence)**
* **3. Owner Copy-Refresh Check-In**
* **2. Flagged Pages Queue ( shown)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Founders Gala & Tax-Receipt Season**, **Commencement & Fiscal Year Close (June 30)**, **Summer Governance & Homecoming Prep**, **Homecoming, Giving Tuesday & Year-End**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Quarterly Freshness Audit`** · **`Copy Owner Check-In Email`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **CMS (Content Management System)** | The dashboard software (like WordPress, Webflow, or Drupal) that lets non-coders edit text, upload photos, and publish pages on a website. | Picking the right CMS prevents editors from needing a developer just to fix a typo. |
| **Higher-Ed Advancement** | The combined umbrella of university fundraising, alumni relations, and donor communications that builds long-term financial support for a school. | Every click of friction on an advancement page costs real scholarship and research dollars. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?filter=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/advancement-freshness-auditor/`.
