# Native vs. Invasive Field Guide — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** ZIP Lookup • 6 U.S. Ecoregions  
**Live Tool:** `https://cgibsonlab.com/projects/native-field-guide/`  
**Source Folder:** `/projects/native-field-guide/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/native-field-guide))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Type your ZIP code to spot sneaky invasive ornamentals in your region and build a 3-plant native swap plan tailored to a sunny yard or shaded balcony.

Enter any U.S. ZIP code to spot common invasive lookalikes in your ecoregion, then build a custom 3-plant native replacement plan for a balcony, yard, or community park.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Everyday nature lovers want to plant for wildlife, but invasive ornamentals look nearly identical to native species—and generic plant lists ignore whether someone has a sunny yard or a shaded apartment balcony.
* **Why This Approach Works:** Enter any 5-digit U.S. ZIP code to load regional invasive lookalikes with side-by-side ID cues, pick 3 space-matched native swaps, and toggle Strategist Mode to inspect the full supporter funnel.
* **The Bigger Takeaway:** Demonstrates how to turn hands-on conservation education into a scalable, ZIP-personalized digital product that bridges organic search discovery, email welcome series, and membership conversion.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Custom SVG / Canvas live visual rendering
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/lookalikeDeck.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/strategistOverlay.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/swapBuilder.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/regions.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Balcony / Container, Balcony, Home Yard, Community Park, Mid-Atlantic & Northeast). |
| `js/data/strategyBlueprint.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Organic SEO & AEO Search, ZIP-Personalized Interactive Tool, Segmented Email Welcome Series, Habitat Action & Membership ROI). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/geoPhotoApi.js` | Calculation, formatting, scoring, or export engine — key functions: `fetchJsonWithTimeout, resolveLocationByZip, fetchTaxonPhoto, hydratePlantPhotos`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, copyToClipboard, getBotanicalSvg, buildExportPlanText`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Everyday nature lovers want to plant for wildlife, but invasive ornamentals look nearly identical to native species—and generic plant lists ignore whether someone has a sunny yard or a shaded apartment balcony.
2. Enter any 5-digit U.S. ZIP code to load regional invasive lookalikes with side-by-side ID cues, pick 3 space-matched native swaps, and toggle Strategist Mode to inspect the full supporter funnel.
3. Demonstrates how to turn hands-on conservation education into a scalable, ZIP-personalized digital product that bridges organic search discovery, email welcome series, and membership conversion.
4. Pulling invasive vines out of a coastal preserve makes one truth obvious: people rarely plant invasives on purpose—they buy them at garden centers because they look just like native favorites. Without a simple, local side-by-side guide, well-meaning gardeners accidentally crowd out the pollinators and birds they hoped to help.
5. This field guide pairs nationwide ZIP-code ecoregion matching with a practical 3-plant swap planner—and adds a behind-the-scenes Strategist Mode showing how interactive stewardship tools turn casual web visitors into long-term supporters.
6. Start local or jump regions: The guide opens on Washington, DC (20001) . Click Outer Banks, NC , Bozeman, MT , or Seattle, WA —or type any 5-digit U.S. ZIP code—to load that ecoregion’s invasive lookalikes and native flora.
7. Spot the lookalike: Step through the side-by-side Invasive vs. Native cards using the Next/Previous buttons (or swipe on mobile) to compare leaf cues, berries, and ecological impact.
8. Pick 3 native swaps for your space: Choose Balcony / Container , Home Yard , or Community Park and select 3 plants to fill your live Local Habitat Plan tray.
9. Flip on Strategist Mode & export: Toggle Strategist Mode: OFF → ON in the toolbar to reveal the 4-stage supporter funnel, GA4 events, and CRM tags—then click Copy My 3-Plant Plan to export your checklist.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **Loading Washington, DC&hellip;**
* **Regional Invasive Lookalikes**
* **Pick 3 Native Replacements for Your Space**
* **Step 1 Funnel Blueprint • Organic Search & Trust Hook**
* **How Residential Habitat Tools Convert Organic Searchers Into Lifelong Supporters**
* **Step 2 Funnel Blueprint • Personalized Capture & Supporter Routing**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Balcony / Container**, **Balcony**, **Home Yard**, **Community Park**, **Mid-Atlantic & Northeast**, **English Ivy vs. Virginia Creeper**, **Bradford Pear vs. Serviceberry**, **Japanese Barberry vs. Sweetspire**, **Southeast & Coastal Plain**, **Chinese Privet vs. Yaupon Holly**, **Kudzu vs. Coral Honeysuckle**, **Japanese Honeysuckle vs. Carolina Jessamine**

**4. Text, Number, Date & Paste Inputs**
* **Enter Any U.S. ZIP Code** (`text` input) — e.g. *"e.g. 20001"*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Load Local Guide`** · **`Washington, DC`** · **`Outer Banks, NC`** · **`Bozeman, MT`** · **`Seattle, WA`** · **`← Prev`** · **`Next →`** · **`/3)`}`** · **`Reset Picks`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **AEO (Answer Engine Optimization)** | Writing web pages with clear, direct answers up front so AI tools (like ChatGPT, Perplexity, and Google AI Overviews) can quote you accurately. | People increasingly read the AI summary instead of clicking 10 blue links—clear structure gets your work cited. |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **CRM (Customer Relationship Management)** | The central digital address book and history log (like HubSpot or Salesforce) where teams track every client, donor, email, and deal. | Keeps relationships organized even when staff members change roles. |
| **Donor Stewardship** | How an organization thanks donors and reports back on the real-world impact of their gift AFTER they donate—not just asking for money again. | Strong stewardship is the #1 driver of whether first-time donors give a second year. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?strategist=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/native-field-guide/`.
