# Creative-to-Dev Handoff Validator — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Design-to-Dev • Mobile QA  
**Live Tool:** `https://cgibsonlab.com/projects/creative-dev-handoff/`  
**Source Folder:** `/projects/creative-dev-handoff/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/creative-dev-handoff))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Catch missing mobile breakpoints, giant uncompressed assets, and contrast issues before Figma files hit developer build.

Protect design fidelity before a single line of WordPress code is written: inspect the 7 classic mockup-to-build friction points with live “Breaks in Build vs. Dev-Ready” visual previews and export a clean Creative-to-Dev Handoff Spec Sheet.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Static desktop designs often break during real WordPress builds when mobile stacking, button states, text length, or color contrast are left undefined.
* **Why This Approach Works:** Click through seven common design-to-build traps, switch live previews from broken to build-ready, and copy a clear handoff checklist that aligns designers and developers.
* **The Bigger Takeaway:** Protects the creative team's visual design while cutting last-minute layout fixes and accessibility errors.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/handoffHeader.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/specList.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/visualDemo.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/handoffChecks.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: 1. Mobile Stacking & Breakpoints, 2. Button Hover, Active & Keyboard Focus States, 3. Low WCAG Color Contrast, 4. Dynamic CMS Text Overflow, 5. Heavy Custom Font Weights). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildHandoffSpecSheet, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. Static desktop designs often break during real WordPress builds when mobile stacking, button states, text length, or color contrast are left undefined.
2. Click through seven common design-to-build traps, switch live previews from broken to build-ready, and copy a clear handoff checklist that aligns designers and developers.
3. Protects the creative team's visual design while cutting last-minute layout fixes and accessibility errors.
4. Inside a creative agency, friction between designers and developers rarely happens because anyone did bad work—it happens because static design files hide real-world web behavior. A 3-word headline looks great in Adobe XD or Figma, until the client logs into WordPress and types a 14-word title that breaks the card grid on iPhone.
5. This validator turns those seven predictable traps into a friendly 2-minute pre-build review that both designers and developers actually enjoy using.
6. Inspect the 7 handoff traps: Start on 1. Mobile Stacking & Breakpoints . Look at the live visual simulator on the right showing why desktop columns crush text on a 390px phone screen.
7. Toggle Breaks vs. Dev-Ready: Click Mark Dev-Ready on the active spec card (or click between Low WCAG Color Contrast and Dynamic CMS Text Overflow ) to watch the live visual preview snap cleanly into a production-ready component.
8. Check the overall readiness meter: Click Approve All 7 Specs to watch the Handoff Readiness Score climb to 100% Cleared for Dev .
9. Export for Asana / Monday.com: Click Copy Handoff Spec Sheet to drop a clear, jargon-free sign-off note into the creative handoff ticket.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **Handoff Readiness Score: / (%)**
* **1. Seven Handoff Friction Points**
* **2. Live Visual Preview —**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **1. Mobile Stacking & Breakpoints**, **2. Button Hover, Active & Keyboard Focus States**, **3. Low WCAG Color Contrast**, **4. Dynamic CMS Text Overflow**, **5. Heavy Custom Font Weights**, **6. Uncropped Hero Focal Points**, **7. Page Builder vs. Custom CSS Scope**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Approve All 7 Specs`** · **`Reset`** · **`Copy Handoff Spec Sheet`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **WCAG (Web Content Accessibility Guidelines)** | The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast. | Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read. |
| **CMS (Content Management System)** | The dashboard software (like WordPress, Webflow, or Drupal) that lets non-coders edit text, upload photos, and publish pages on a website. | Picking the right CMS prevents editors from needing a developer just to fix a typo. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?spec=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/creative-dev-handoff/`.
