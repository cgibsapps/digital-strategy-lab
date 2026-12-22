# CMS & Build-Path Selector — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** WordPress vs. Squarespace vs. Static  
**Live Tool:** `https://cgibsonlab.com/projects/cms-platform-selector/`  
**Source Folder:** `/projects/cms-platform-selector/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/cms-platform-selector))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Answer six plain-English questions about budget, editors, and custom features to pick the right website platform without over-engineering.

Help Account Executives and clients choose the right website build path before contracts are signed—weighing budget, staff tech comfort, CRM/donor integrations, and timeline across WordPress Custom Child Theme, WordPress + Divi, Squarespace, and Wix.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Agencies run into trouble when proposals sell complex custom WordPress sites to tiny nonprofits with no upkeep budget, or try to force heavy integrations onto simple builders.
* **Why This Approach Works:** Toggle six everyday client factors—budget, integrations, design needs, SEO scale, staff comfort, and timeline—to score four platforms, catch scope traps early, and copy a clear recommendation.
* **The Bigger Takeaway:** Helps account teams pitch the right website platform during sales discovery without pulling a developer into every early call.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/recommendationView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/scopingControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/selectorData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: 1. Project Budget & Ongoing Care, Lean (<$5K, no maintenance retainer), Mid-Range ($8K–$20K + care plan), Flagship ($25K+, custom engineering), 2. Custom CRM / Donation Integrations). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildRecommendationBrief, copyToClipboard`. |
| `js/utils/scoringEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `scorePlatforms`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Agencies run into trouble when proposals sell complex custom WordPress sites to tiny nonprofits with no upkeep budget, or try to force heavy integrations onto simple builders.
2. Toggle six everyday client factors—budget, integrations, design needs, SEO scale, staff comfort, and timeline—to score four platforms, catch scope traps early, and copy a clear recommendation.
3. Helps account teams pitch the right website platform during sales discovery without pulling a developer into every early call.
4. A great agency developer doesn’t force every client onto the exact same tech stack. A growing nonprofit with custom Bloomerang/Salesforce donor feeds and 60 SEO pages genuinely needs WordPress on Flywheel—while a lean 2-person local charity launching in 3 weeks is often much happier on Squarespace with zero plugin updates to worry about.
5. This scoping tool gives Account Executives a simple 30-second check during discovery so every proposal matches the client’s real budget, team, and long-term maintenance capacity.
6. Inspect a classic nonprofit build: The selector opens on Growing Nonprofit (Donor CRM + Blog) , recommending WordPress + Divi (Managed Care Plan) with exact hosting and maintenance rationale.
7. Compare four real agency scenarios: Click 2-Person Charity (No IT Staff) , Flagship Custom Brand / Complex UX , or Fast Event Microsite (2 Weeks) to watch the winning platform and warning cards shift dynamically.
8. Trigger a scope-trap alert: Toggle Custom CRM / Donation Integrations to Complex API / Custom Flows while keeping Budget on Lean (<$5K) to see the tool flag the mismatch upfront before sales promises it.
9. Export for the proposal: Click Copy Client Recommendation Brief to drop plain-English platform reasoning straight into a proposal or discovery recap email.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **2. Platform Recommendation & Guardrails**
* **1. Client Discovery Factors**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **1. Project Budget & Ongoing Care**, **Lean (<$5K, no maintenance retainer)**, **Mid-Range ($8K–$20K + care plan)**, **Flagship ($25K+, custom engineering)**, **2. Custom CRM / Donation Integrations**, **Basic Contact Form / Link-Out**, **Donor Forms, Events & Mailchimp**, **Complex API / Custom Flows / Members**, **3. Visual & Layout Complexity**, **Clean Modern Template**, **Tailored Brand Modules (Editable)**, **Bespoke Interactive UI / Custom Post Types**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Client Recommendation Brief`** · **`Reset`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **CRM (Customer Relationship Management)** | The central digital address book and history log (like HubSpot or Salesforce) where teams track every client, donor, email, and deal. | Keeps relationships organized even when staff members change roles. |
| **CMS (Content Management System)** | The dashboard software (like WordPress, Webflow, or Drupal) that lets non-coders edit text, upload photos, and publish pages on a website. | Picking the right CMS prevents editors from needing a developer just to fix a typo. |
| **UX (User Experience)** | How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish. | Good UX removes friction so people focus on the answer instead of fighting the interface. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |
| **PHP** | The server programming language that powers WordPress behind the scenes. Running outdated PHP versions slows sites down and opens security holes. | Keeping PHP current is one of the highest-impact steps in a WordPress care plan. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?preset=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/cms-platform-selector/`.
