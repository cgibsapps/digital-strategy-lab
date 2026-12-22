# “Local Wild” Citizen-Science Story Starter — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** Live iNaturalist API • ZIP Lookup  
**Live Tool:** `https://cgibsonlab.com/projects/local-wild/`  
**Source Folder:** `/projects/local-wild/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/local-wild))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Enter any U.S. ZIP code to pull recent real wildlife sightings around your neighborhood from iNaturalist and spin up a clean local nature story.

Turn live local wildlife observations from open biodiversity data into plain-language stories, seasonal social copy, and neighborhood stewardship tips.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Citizen-science platforms hold millions of real-time local wildlife sightings, but raw taxonomic tables rarely connect with everyday readers or inspire conservation action.
* **Why This Approach Works:** Enter any 5-digit U.S. ZIP code (or click a regional preset) to pull recent research-grade sightings from iNaturalist and auto-assemble a 3-species editorial kit tailored by audience lens.
* **The Bigger Takeaway:** Shows how lean digital teams can pair open ecological APIs with clear editorial templates and built-in alt-text hygiene to localize storytelling across dozens of regions at scale.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Custom SVG / Canvas live visual rendering
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/storyCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/strategistOverlay.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/editorialTemplates.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Everyday Neighbors, Backyard Habitat, Outdoor Stewards, Organic SEO & AEO Discovery, Zero-Friction Interactive Tool). |
| `js/data/presets.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit. |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/wildlifeApi.js` | Calculation, formatting, scoring, or export engine — key functions: `fetchJsonWithTimeout, resolveZipCode, selectTopThreeDiverse, queryINaturalist, fetchLocalWildlife`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, getCurrentSeason, toCamelHashtag, formatDateDaysAgo, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Citizen-science platforms hold millions of real-time local wildlife sightings, but raw taxonomic tables rarely connect with everyday readers or inspire conservation action.
2. Enter any 5-digit U.S. ZIP code (or click a regional preset) to pull recent research-grade sightings from iNaturalist and auto-assemble a 3-species editorial kit tailored by audience lens.
3. Shows how lean digital teams can pair open ecological APIs with clear editorial templates and built-in alt-text hygiene to localize storytelling across dozens of regions at scale.
4. Citizen-science platforms hold millions of real-time local wildlife sightings, but raw species tables rarely make someone stop scrolling or care about the habitat outside their door. Turning scientific logs into warm, local storytelling usually takes hours of manual research and rewriting per region.
5. This tool bridges that gap—pairing open biodiversity data with repeatable editorial templates, built-in WCAG alt-text hygiene, and a behind-the-scenes funnel view so lean teams can localize content across dozens of communities at once.
6. Explore live local sightings: The page opens on Washington, DC (20001) using recent research-grade iNaturalist observations. Click Bozeman, MT or Outer Banks, NC —or enter any 5-digit U.S. ZIP code—to generate a fresh 3-species kit.
7. Shift voice & species focus: Toggle Audience Voice between Everyday Neighbors , Backyard Habitat , and Outdoor Stewards to watch the copy adapt instantaneously, or filter by Birds , Mammals , Pollinators & Insects , or Flora .
8. Look behind the curtain: Click Strategist Mode: OFF in the toolbar to flip it ON , revealing the 4-stage supporter funnel banner along with per-species SEO/AEO targets, GA4 events, and CRM routing tags.
9. Export the deliverable: Click Copy Species Kit on any card—or Copy Full 3-Species Kit at the top—to grab publication-ready copy, starter WCAG alt-text, and (when enabled) the full strategy blueprint.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Leadership Takeaway**
* **Loading Washington, DC&hellip;**
* **Under the Hood: Editorial & Technical Architecture**
* **Funnel & Measurement Blueprint**
* **How This Citizen-Science Widget Converts Casual Visitors Into Long-Term Supporters**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Everyday Neighbors**, **Backyard Habitat**, **Outdoor Stewards**, **Organic SEO & AEO Discovery**, **Zero-Friction Interactive Tool**, **Contextual Email Welcome Series**, **Advocacy & Membership ROI**

**4. Text, Number, Date & Paste Inputs**
* **Enter any U.S. ZIP Code** (`text` input) — e.g. *"e.g. 20001"*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Generate Story Kit`** · **`Washington, DC`** · **`Bozeman, MT`** · **`Outer Banks, NC`** · **`Everyday Neighbors`** · **`Backyard Habitat`** · **`Outdoor Stewards`** · **`Wildlife Mix`** · **`Birds`** · **`Mammals`** · **`Pollinators & Insects`** · **`Flora`** · **`Copy Full 3-Species Kit`** · **`Copy Species Kit`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **AEO (Answer Engine Optimization)** | Writing web pages with clear, direct answers up front so AI tools (like ChatGPT, Perplexity, and Google AI Overviews) can quote you accurately. | People increasingly read the AI summary instead of clicking 10 blue links—clear structure gets your work cited. |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **WCAG (Web Content Accessibility Guidelines)** | The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast. | Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |
| **CRM (Customer Relationship Management)** | The central digital address book and history log (like HubSpot or Salesforce) where teams track every client, donor, email, and deal. | Keeps relationships organized even when staff members change roles. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |
| **Donor Stewardship** | How an organization thanks donors and reports back on the real-world impact of their gift AFTER they donate—not just asking for money again. | Strong stewardship is the #1 driver of whether first-time donors give a second year. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?strategist=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/local-wild/`.
