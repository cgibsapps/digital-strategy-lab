# Common Thread: Compatibility Pool Simulator — Complete Guide & Step-by-Step User Manual

**Track:** Track 07 — Social Connection & Human-Centered Experiments  
**Category Tag:** Common Thread • Part 2 of 4 • Soft-75% Matching  
**Live Tool:** `https://cgibsonlab.com/projects/common-thread-simulator/`  
**Source Folder:** `/projects/common-thread-simulator/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/common-thread-simulator))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Take a 10-question forced-choice quiz with zero “right” answers, preview the peer-blind verification vault, watch soft-75% clustering beat random rooms across 16 or 24 DC seats, and test live 3-point date cards.

Take a quick 10-question quiz with no “right” answers, try the peer-blind verification check, watch soft-75% clustering build a 16- or 24-person DC room from a 64-person waitlist, and preview live 3-point date cards and next-morning reveals.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Random speed-dating rooms are total hit-or-miss, while strict hard-cutoff matching (“everyone must hit 75%+”) leaves half the waitlist stranded on a weeknight.
* **Why This Approach Works:** Your answers across 5 everyday dimensions feed a soft-75% room matcher that compares random seating against a clustered 16- or 24-person DC pool. From there, it turns real overlap into 3 live talking points and post-date mystery clues.
* **The Bigger Takeaway:** Shows how balanced questions and clear matching math can quietly build a much better room without turning real people into visible compatibility scores.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Saves your progress automatically in browser `localStorage`
* Custom SVG / Canvas live visual rendering
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/nightOfPreview.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/poolSimulator.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/quizRunner.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/vaultPreview.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/dcWaitlist.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit. |
| `js/data/questions.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Weekend Pace, Talk Style, Social Battery, Plans vs. Flow, Curiosity & Play). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/matchingEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `scoreUserProfile, computeCompatibility, simulatePools, generateBondingPoints, suggestDcDateSpot, simulateMorningReveal`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, shuffleArray, copyToClipboard, downloadJson`. |
| `js/utils/themeSync.js` | Calculation, formatting, scoring, or export engine — key functions: `getInitialTheme, applySharedTheme, initThemeToggle`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Workflow
1. Open `https://cgibsonlab.com/projects/common-thread-simulator/`—everything loads instantly in your browser with sample data pre-filled so you can see how the tool behaves right away.
2. Hover or tap any **dotted-underline term** anywhere on the page if you ever want a quick plain-English refresher on industry jargon.
3. Adjust the controls below to match your real-world scenario, inspect the live updated outputs, and copy or export your finished result.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Step Inside Your Clustered DC Room**
* **Day-Before Pool Tease (Sent 24h Ahead, Zero Homework)**
* **Say hi to**
* **Friday 9:00 AM • Private Mutual Match Reveal**
* **Random Speed Dating vs. Common Thread DC Pool ( Seats)**
* **Build Your 5-Dimension Vibe Profile ( / )**
* **How Human Verification Works Without Spoiling the Blind Reveal**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Weekend Pace**, **Talk Style**, **Social Battery**, **Plans vs. Flow**, **Curiosity & Play**

**4. Text, Number, Date & Paste Inputs**
* **localPhotoInput** (`file` input)

**5. Toggle Switches & Checkboxes**
Flip these guardrails, filters, or scenario modifiers on/off to see how your results change:
* **Peek Score**

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Spark (Romantic)`** · **`Friend (Platonic)`** · **`Pass`** · **`Is it ?`** · **`Simulate Next-Morning Reveal ( vote cast)`** · **`Copy Pool Simulation Summary`** · **`Download Simulation JSON`** · **`16 Seats (8 Rounds)`** · **`24 Seats (DC Max)`** · **`Draw Fresh 64-Person Waitlist`** · **`Load Quick Demo Profile`** · **`Reset Quiz`** · **`← Previous`** · **`Next →`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **PII (Personally Identifiable Information)** | Private details that can identify a real person—like full legal name, phone number, home address, email, or face photo. | Zero-PII web prototypes let anyone test an idea safely without risking real people’s privacy. |
| **Forced-Choice Question (Anti-Steering)** | A quiz prompt that makes you pick between two equally appealing real-world trade-offs instead of a boring 1-to-5 'Strongly Agree' slider where everyone picks the 'nice' answer. | Reveals genuine personality and compatibility instead of socially polite guesses. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?pool=...`, `?theme=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/common-thread-simulator/`.
