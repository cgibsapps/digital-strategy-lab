# CMS Editor Training & Brand Sandbox — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Editor Training • WCAG  
**Live Tool:** `https://cgibsonlab.com/projects/cms-editor-sandbox/`  
**Source Folder:** `/projects/cms-editor-sandbox/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/cms-editor-sandbox))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Safe practice space where non-technical editors learn heading hierarchy, alt text, and link hygiene before touching a live university or nonprofit website.

Self-service Drupal training for staff, faculty, and student contributors: practice spotting and fixing 6 common CMS mistakes, then use the Central Comms (OUC) Approval Router to know when edits can publish immediately versus when sign-off is required.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Training staff, faculty, and students one-on-one takes hours every semester, yet messy Word formatting, huge raw photos, and vague links still sneak onto live pages.
* **Why This Approach Works:** Click through six common website editing mistakes to see the clean, accessible fix in action, then answer three quick questions to learn when edits can publish right away versus when central communications must review.
* **The Bigger Takeaway:** Scales website training into a self-service tool that protects brand standards and accessibility across campus.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/editorSimulator.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/oucRouter.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/sandboxData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: 1. Messy Microsoft Word Paste, 2. Uncompressed 9MB Raw Event Photo, 3. Vague , 4. Skipped Heading Order (H1 -> H4), 5. Off-Brand Colors & ALL-CAPS Walls). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, resolveApprovalRoute, buildTrainingCheatSheet, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. Training staff, faculty, and students one-on-one takes hours every semester, yet messy Word formatting, huge raw photos, and vague links still sneak onto live pages.
2. Click through six common website editing mistakes to see the clean, accessible fix in action, then answer three quick questions to learn when edits can publish right away versus when central communications must review.
3. Scales website training into a self-service tool that protects brand standards and accessibility across campus.
4. Coordinating a cadre of website content editors across Advancement, Alumni Relations, and partner units is rewarding—until someone accidentally pastes raw Microsoft Word code or uploads an uncompressed 9-megabyte camera photo that freezes mobile pages on Giving Day.
5. Instead of burying rules in a 30-page PDF manual nobody opens, this interactive sandbox lets new editors see real before-and-after fixes in 30 seconds and removes guesswork about what needs Central Communications (OUC) approval.
6. Audit the 6 common Drupal mistakes: Start in the “Spot & Fix” Editor Simulator at 0 / 6 Fixed . Click Fix It on individual cards—like Messy Word Paste or Vague “Click Here” Links —to compare the broken HTML against the clean, accessible fix.
7. Watch governance hit 100%: Click Fix All 6 Mistakes (or toggle them one by one) to see the live Brand & WCAG Readiness meter climb from red to green.
8. Route an institutional change: Scroll to the Central Comms (OUC) Approval Router and toggle between a Routine Event Date / Typo Fix , a New Flagship Fundraising Page , and a Template / Brand Color Change .
9. Export for onboarding: Click Copy Editor Training & Routing Guide to drop a ready-to-share cheat sheet into a new editor’s welcome email.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **1. "Spot & Fix" Drupal Editor Simulator**
* **2. Central Comms (OUC) Approval Router**
* **Event Schedule**
* **Evening Program**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **1. Messy Microsoft Word Paste**, **2. Uncompressed 9MB Raw Event Photo**, **3. Vague **, **4. Skipped Heading Order (H1 -> H4)**, **5. Off-Brand Colors & ALL-CAPS Walls**, **6. Missing or Filename Alt Text**, **Routine Copy / Date / Bio Update**, **New Fundraising Landing Page**, **Template / Brand Visual / Nav Change**, **Uses Existing Brand Templates Only**, **Introduces New Colors, Logos, or Custom Layout**, **Departmental / Routine Page**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Fix All 6 Mistakes`** · **`Reset Broken State`** · **`Copy Editor Training & Routing Guide`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **WCAG (Web Content Accessibility Guidelines)** | The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast. | Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read. |
| **Alt Text (Alternative Text)** | A short plain-English description attached to an image so screen readers can describe it aloud to blind or low-vision visitors. | Required for accessible websites and also helps images appear when a slow connection fails to load them. |
| **CMS (Content Management System)** | The dashboard software (like WordPress, Webflow, or Drupal) that lets non-coders edit text, upload photos, and publish pages on a website. | Picking the right CMS prevents editors from needing a developer just to fix a typo. |
| **OUC (Office of University Communications)** | A university’s central communications, brand, and web strategy team—coordinating messaging across schools, newsrooms, and fundraising. | Balancing urgent stakeholder requests with clear intake triage keeps university web teams focused on high-impact work. |
| **Higher-Ed Advancement** | The combined umbrella of university fundraising, alumni relations, and donor communications that builds long-term financial support for a school. | Every click of friction on an advancement page costs real scholarship and research dollars. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/cms-editor-sandbox/`.
