# Common Thread: Product & Economics Blueprint — Complete Guide & Step-by-Step User Manual

**Track:** Track 07 — Social Connection & Human-Centered Experiments  
**Category Tag:** Common Thread • Part 1 of 4 • DC Event Math  
**Live Tool:** `https://cgibsonlab.com/projects/common-thread-blueprint/`  
**Source Folder:** `/projects/common-thread-blueprint/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/common-thread-blueprint))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Compare swipe apps, blind speed dating, and mystery dinner clubs side-by-side, step through a 5-stage phone wireframe and 4-layer human verification ladder, and stress-test real DC pilot profit math.

A straight-talking look at why modern dating apps and secretive social clubs fall short, paired with a clickable 5-stage phone walkthrough, a peer-blind verification ladder, and a live Washington, DC event budget calculator.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Swipe apps turn dating into quick photo judgments and texting that goes nowhere. Traditional speed dating throws random strangers into awkward five-minute interviews, and trendy dinner clubs often rely on velvet-rope mystery instead of actual compatibility.
* **Why This Approach Works:** Compare four dating formats side-by-side, tap through Common Thread’s 5-stage evening flow (from honest quiz prompts to 3 live talking points and a post-date hangout), check out the 4-layer human verification setup, and test real DC pilot numbers.
* **The Bigger Takeaway:** Puts behavioral research, real-world safety habits, and honest local event math in one place so you can stress-test the idea before building a full backend.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Saves your progress automatically in browser `localStorage`
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/economicsCalc.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/journeyWireframe.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/landscapeCompare.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/trustLadder.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/blueprintData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Swipe Apps (Hinge / Bumble), Traditional Blind Speed Dating, Mystery Dinner Clubs (e.g., 222 / Timeleft), Anti-Steering Quiz, Q1 • Saturday Morning Reality). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/economicsEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `calculateEconomics`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, formatCurrency, copyToClipboard, downloadJson`. |
| `js/utils/themeSync.js` | Calculation, formatting, scoring, or export engine — key functions: `getInitialTheme, applySharedTheme, initThemeToggle`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Workflow
1. Open `https://cgibsonlab.com/projects/common-thread-blueprint/`—everything loads instantly in your browser with sample data pre-filled so you can see how the tool behaves right away.
2. Hover or tap any **dotted-underline term** anywhere on the page if you ever want a quick plain-English refresher on industry jargon.
3. Adjust the controls below to match your real-world scenario, inspect the live updated outputs, and copy or export your finished result.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Curated Event Unit Economics & Logistics Modeler**
* **Walk Through a Full Common Thread Night (5 Stages)**
* **Behavioral Science Rationale**
* **Product & UX Design Rule**
* **Anti-222 Tone Check ("Warm, Not Mysterious")**
* **Pilot Success Metric to Track**
* **How Common Thread Fixes the Dating Landscape**
* **Peer-Blind, Platform-Verified Trust Ladder**
* **What Other Attendees See**
* **What Common Thread Verifies**

**3. Mode, Tab & Preset Switchers**
Click any of these view/preset buttons to instantly switch modes or load realistic sample scenarios without refreshing the page:
* `:`

**4. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Swipe Apps (Hinge / Bumble)**, **Traditional Blind Speed Dating**, **Mystery Dinner Clubs (e.g., 222 / Timeleft)**, **Anti-Steering Quiz**, **Q1 • Saturday Morning Reality**, **Why we ask it this way**, **Vault Verification**, **✓ Phone & 21+ Gate Passed**, **✓ Solo Face Photo + 3-Sec Liveness Check**, **Day-Before Tease**, **Inside Tomorrow**, **What to expect**

**5. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Ticket Price per Attendee** *(range: 25 to 65)*
* **Venue Space Fee / Minimum Gap** *(range: 0 to 500)*
* **Post-Date Group Activity Supplies / Snacks (per seat)** *(range: 0 to 20)*
* **On-Site Host & Door Check-In Stipend** *(range: 0 to 350)*
* **Expected Flake / No-Show Buffer** *(range: 0 to 20)*

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`16 Seats (Standard)`** · **`24 Seats (DC Max)`** · **`Copy DC Pilot Business Brief`** · **`Download Spec JSON`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **UX (User Experience)** | How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish. | Good UX removes friction so people focus on the answer instead of fighting the interface. |
| **PII (Personally Identifiable Information)** | Private details that can identify a real person—like full legal name, phone number, home address, email, or face photo. | Zero-PII web prototypes let anyone test an idea safely without risking real people’s privacy. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?comp=...`, `?embed=...`, `?preset=...`, `?stage=...`, `?theme=...`, `?trust=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/common-thread-blueprint/`.
