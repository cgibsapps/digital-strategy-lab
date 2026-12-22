# “Big Tent” Audience Calibrator — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** Audience Voice • Messaging  
**Live Tool:** `https://cgibsonlab.com/projects/big-tent-calibrator/`  
**Source Folder:** `/projects/big-tent-calibrator/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/big-tent-calibrator))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Keep web, email, social, and fundraising copy sounding like one human brand instead of four separate departments talking past each other.

Interactive multi-audience brand stewardship matrix demonstrating how a single core mission adapts across distinct personas, channels, and supporter funnel stages without fracturing brand voice.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Mission-driven organizations rarely speak to one uniform audience—yet teams often blast identical copy across channels, alienating key segments or diluting their core brand identity.
* **Why This Approach Works:** Filter by sector or search by keyword, pick a civic theme, toggle between four tailored personas, and switch channels (Web, Email, Social) to inspect live copy, tone, and funnel shifts.
* **The Bigger Takeaway:** This models the editorial governance playbook I use to align web, email, social, and fundraising teams around shared values while tailoring execution to each audience's real-world motivations.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/controlDeck.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/filterBar.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/messagePreview.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/rationalePanel.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/config.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: All Sectors, Environment, Food & Wildlife, Rights & Labor, Arts & AI Rights, Education & Civic Access). |
| `js/data/themes.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Protecting Regional Waterways, Rural Outdoorsperson, Anglers, hunters & boaters, Urban Family, Neighborhood parents & park visitors). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildCreativeBrief, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Mission-driven organizations rarely speak to one uniform audience—yet teams often blast identical copy across channels, alienating key segments or diluting their core brand identity.
2. Filter by sector or search by keyword, pick a civic theme, toggle between four tailored personas, and switch channels (Web, Email, Social) to inspect live copy, tone, and funnel shifts.
3. This models the editorial governance playbook I use to align web, email, social, and fundraising teams around shared values while tailoring execution to each audience's real-world motivations.
4. Mission-driven organizations rarely talk to just one type of person—yet most teams send the exact same message to everyone because customizing copy for every channel feels overwhelming. When you talk to a rural landowner, a busy parent, a Capitol Hill staffer, and a major donor the exact same way, nobody feels heard.
5. This matrix shows how to hold onto one shared core mission while adjusting the framing, tone, and call to action so each audience sees their own priorities reflected.
6. Pick a mission theme: Start on Protecting Regional Waterways , or use the sector pills and search bar at the top to filter across 10 different mission areas (from Higher Ed to Visual Artist AI Rights).
7. Switch audiences on the same topic: Click through the four personas— Rural Outdoorsperson , Urban Family , Capitol Hill Staffer , and Institutional & Major Donor . Watch how the headline, emotional hook, and guardrails shift while the Unifying Brand Anchor stays steady.
8. Compare channels across the funnel: Toggle between Web Hub , Email , and Social to see how each touchpoint moves a supporter from awareness to trust, action, or donor retention.
9. Export the creative brief: Click Copy Creative Brief to copy a ready-to-use brief you can hand directly to a writer, designer, or social media manager.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Calibrated Channel Execution**
* **Editorial & Brand Rationale**
* **Core Emotional Hook**
* **Voice & Tone Calibration**
* **Funnel Role ()**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **All Sectors**, **Environment, Food & Wildlife**, **Rights & Labor**, **Arts & AI Rights**, **Education & Civic Access**, **1. Awareness**, **2. Trust & Relevance**, **3. Mobilization**, **4. Donor Retention**, **Web Hub**, **Email**, **Social**

**4. Text, Number, Date & Paste Inputs**
* **Search themes, personas, or keywords** (`search` input) — e.g. *"Search themes, personas, or topics (e.g., AI, donors, farmers, Hill)..."*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Creative Brief`** · **`Show All Themes`** · **`Reset filters`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Donor Stewardship** | How an organization thanks donors and reports back on the real-world impact of their gift AFTER they donate—not just asking for money again. | Strong stewardship is the #1 driver of whether first-time donors give a second year. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/big-tent-calibrator/`.
