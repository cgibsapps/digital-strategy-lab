# Pre-Publish SEO & Redirect Preflight — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** CSV Upload • _redirects / .htaccess  
**Live Tool:** `https://cgibsonlab.com/projects/seo-redirect-preflight/`  
**Source Folder:** `/projects/seo-redirect-preflight/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/seo-redirect-preflight))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Check Google desktop/mobile snippet length, or drop a real redirect CSV to catch loops and chains, auto-flatten them, and download deployable Cloudflare, Apache, or Nginx files.

Two essential launch-day utilities in one workspace: preview live Google desktop/mobile snippet truncation with a 10-point on-page gate, and drag-and-drop real .csv redirect maps to catch chains/loops and download deployable _redirects , .htaccess , or nginx.conf files.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Cut-off Google titles, sloppy URLs, and broken redirect chains quietly hurt search rankings after routine website publishes or migrations.
* **Why This Approach Works:** Preview desktop/mobile Google snippets with a 10-point QA gate, or drop any real .csv redirect sheet to detect loops/chains, auto-flatten rules, and download ready-to-deploy Cloudflare, Apache/WordPress, or Nginx config files.
* **The Bigger Takeaway:** Turns launch-day SEO QA into a real deployable developer handoff—eliminating copy-paste syntax errors during site migrations.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* CSV spreadsheet upload and/or download
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/redirectChecker.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/snippetChecker.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/preflightData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Too-Long Draft (Needs Trim), Clean Optimized Sample, Enterprise Cloud Security Guide (2026) | VaultGrid, Primary keyword used naturally in first 100 words, 40–60 word direct answer placed near top (AEO/GEO)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, truncateForSerp, evaluateSnippet, buildQaSignoffText, buildRedirectReportText, copyToClipboard`. |
| `js/utils/redirectValidator.js` | Calculation, formatting, scoring, or export engine — key functions: `parseRedirectLines, validateRedirects, autoCleanRedirects, normalizeUploadedRedirectCsv, generateDeployableRedirects`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Cut-off Google titles, sloppy URLs, and broken redirect chains quietly hurt search rankings after routine website publishes or migrations.
2. Preview desktop/mobile Google snippets with a 10-point QA gate, or drop any real .csv redirect sheet to detect loops/chains, auto-flatten rules, and download ready-to-deploy Cloudflare, Apache/WordPress, or Nginx config files.
3. Turns launch-day SEO QA into a real deployable developer handoff—eliminating copy-paste syntax errors during site migrations.
4. Even great content strategies lose rankings to tiny, preventable publishing glitches—like a title tag that cuts off mid-sentence on mobile or a migration spreadsheet that sends URL A to B to C (or worse, loops forever).
5. Now upgraded with Drag-and-Drop .csv Upload (from Screaming Frog, GA4, or Google Sheets) and 1-Click Deployable Exports ( _redirects , .htaccess , and nginx.conf ) so cleaned rules go straight into production.
6. Catch snippet truncation live: On SERP Snippet & On-Page QA , inspect the red truncation warnings in the Google preview, then click Load Clean Optimized Sample and hit Copy QA Sign-Off .
7. Open the 301 Redirect Validator: Click 301 Redirect Map Validator at the top—either inspect the broken sample or drop your own .csv redirect sheet into the upload zone.
8. Auto-flatten chains & fix loops: Click Auto-Flatten Chains & Clean Rules to resolve every error and flip Launch Status to CLEAR .
9. Download deployable server rules: Click Download _redirects (Cloudflare/Netlify), Download .htaccess (Apache/WordPress), or Download nginx.conf .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Upload .CSV or Paste 301 Redirect Pairs**
* **2. Launch Safety Audit**
* **1. Page Metadata & Slug**
* **2. Live Google Preview & QA Gate**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Too-Long Draft (Needs Trim)**, **Clean Optimized Sample**, **Enterprise Cloud Security Guide (2026) | VaultGrid**, **Primary keyword used naturally in first 100 words**, **40–60 word direct answer placed near top (AEO/GEO)**, **Clean H1 -> H2 -> H3 hierarchy (single H1 only)**, **3+ descriptive internal links to BOFU solution pages**, **Descriptive WCAG alt text added to all images & charts**, **Clear primary CTA visible above the fold & at bottom**, **FAQ / Article JSON-LD schema validated**, **Self-referencing canonical URL confirmed**, **Tables & comparison matrices tested at 390px mobile**

**4. Text, Number, Date & Paste Inputs**
* **redirectCsvInput** (`file` input)
* **Target Primary Keyword** (`text` input)
* **SEO Title Tag (Ideal: 50–60 chars)** (`text` input)
* **URL Slug** (`text` input)
* **On-Page H1 Heading** (`text` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Load Broken Launch Sample`** · **`Auto-Flatten Chains & Clean Rules`** · **`Copy Redirect Map`** · **`Download _redirects (Cloudflare/Netlify)`** · **`Download .htaccess (Apache/WP)`** · **`Download nginx.conf`** · **`Copy Dev Fix Report`** · **`Load Too-Long Draft`** · **`Load Clean Optimized Sample`** · **`Desktop Preview`** · **`Mobile Preview`** · **`Copy QA Sign-Off`** · **`SERP Snippet & On-Page QA`** · **`301 Redirect Map Validator`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **SERP (Search Engine Results Page)** | The exact page of links, AI summaries, maps, and questions you see right after typing something into Google. | Knowing who already owns the SERP tells you whether you have a real shot at being seen. |
| **301 Redirect** | A permanent forwarding address on the web that automatically sends visitors and Google from an old URL straight to the new URL. | Protects your search rankings and prevents embarrassing '404 Page Not Found' errors during a site redesign. |
| **Redirect Loop** | A broken forwarding setup where Page A sends visitors to Page B, and Page B sends them right back to Page A forever—crashing the page. | Catching loops before launch prevents instant downtime and lost traffic. |
| **Meta Description** | The short 1–2 sentence preview blurb that shows up underneath your page title on Google search results. | Think of it as a tiny movie trailer—clear descriptions earn way more clicks. |
| **QA (Quality Assurance)** | Systematically testing a website, email, or app before launch—checking links, mobile screens, dark mode, and forms—so real users don’t hit bugs. | Five minutes of disciplined QA saves hours of frantic post-launch apologies. |
| **CSV (Comma-Separated Values)** | A universal plain-text spreadsheet format that opens cleanly in Excel, Google Sheets, and web tools everywhere. | Makes moving data into and out of lab tools effortless with zero vendor lock-in. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?tab=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/seo-redirect-preflight/`.
