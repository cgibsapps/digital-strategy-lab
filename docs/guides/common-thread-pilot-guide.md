# Common Thread: Live DC Pilot Companion MVP — Complete Guide & Step-by-Step User Manual

**Track:** Track 07 — Social Connection & Human-Centered Experiments  
**Category Tag:** Common Thread • Part 3 of 4 • Live Host MVP  
**Live Tool:** `https://cgibsonlab.com/projects/common-thread-pilot/`  
**Source Folder:** `/projects/common-thread-pilot/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/common-thread-pilot))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

A working browser run-of-show companion for a 16-person DC test night: attendee intake & vault check-in, zero-repeat round-robin seating, live timer with 3-point phone cards, mystery clues, and morning-after Spark/Friend matching.

A working browser tool to run a real 16- or 24-person Thursday night in Washington, DC. It handles guest intake and door check-in, zero-repeat seating charts, a live round timer with 3-point phone cards, post-date mystery clues, and Friday morning Spark/Friend matching.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Even great in-person dating ideas fall apart on event night when hosts are stuck juggling clipboards, spreadsheets, phone timers, stand-in guests, and clunky post-event forms.
* **Why This Approach Works:** Pre-loaded with a realistic 16-person DC test night saved right in your browser. Click through all four host and guest views (Attendee Intake, Host Control Room, Live Night Deck, and Morning Match Engine) with zero server setup needed.
* **The Bigger Takeaway:** Turns product strategy and matching math into a calm, workable run-of-show tool with clean privacy boundaries and a ready-to-bind Cloudflare D1 schema for real paid events.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Saves your progress automatically in browser `localStorage`
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/hostControl.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/intakePanel.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/liveNightDeck.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/matchEnginePanel.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/pilotSeedData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Weekend Pace, Talk Style, Social Battery, Plans vs. Flow, Curiosity & Play). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/pilotStore.js` | Calculation, formatting, scoring, or export engine — key functions: `loadPilotState, createFreshState, savePilotState`. |
| `js/services/roundRobinEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `computePairScore, buildBondingPoints, pickDcDateSpot, buildRoundRobinSchedule, computeMutualMatches, simulateRealisticVotes`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, formatClock, playSoftChime, copyToClipboard, downloadJson`. |
| `js/utils/themeSync.js` | Calculation, formatting, scoring, or export engine — key functions: `getInitialTheme, applySharedTheme, initThemeToggle`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Workflow
1. Open `https://cgibsonlab.com/projects/common-thread-pilot/`—everything loads instantly in your browser with sample data pre-filled so you can see how the tool behaves right away.
2. Hover or tap any **dotted-underline term** anywhere on the page if you ever want a quick plain-English refresher on industry jargon.
3. Adjust the controls below to match your real-world scenario, inspect the live updated outputs, and copy or export your finished result.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Door Check-In Roster (Match Against Private Vault Photo)**
* **Round 1 Seating Preview (Zero Repeats Across All Rounds)**
* **Add a Verified Guest to the Local DC Pilot Roster**
* **of : Live Speed-Date Cards`}**
* **Meet**
* **Compute Mutual Sparks, Friend Pods & DC Date Nudges**
* **Mutual Spark Matches (72h Expiring Chat + DC Spot)**
* **Mutual Friend Connections (Optional Follow-Up Hang)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Weekend Pace**, **Talk Style**, **Social Battery**, **Plans vs. Flow**, **Curiosity & Play**, **Common Thread DC Pilot #01: Adams Morgan**, **Maya**, **Priya**, **Hannah**, **Elena**, **Aisha**, **Claire**

**4. Dropdown Menus**
* **DC Neighborhood:** Choose the category or baseline that matches your situation.
* **Seating Rotation Track:** Choose the category or baseline that matches your situation *(options include: Track A (Stationary Tables), Track B (Rotating Seats))*.
* **Connection Intent (Honest, Zero Pressure):** Choose the category or baseline that matches your situation *(options include: Romance-First, Romance + Open to Friends, Curious & Testing It Out)*.
* **Preview Phone Screen As Attendee::** Choose the category or baseline that matches your situation.
* **Cast Next-Morning Private Votes As::** Choose the category or baseline that matches your situation.

**5. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **dim_** *(range: 10 to 90)*

**6. Text, Number, Date & Paste Inputs**
* **First Name (Shown Live on Table Cards)** (`text` input) — e.g. *"e.g., Taylor"*
* **One Fun Fact for the Day-Before Room Tease & Post-Date Clue Game** (`text` input) — e.g. *"e.g., once biked the entire C&O Canal towpath"*
* **pilotPhotoInput** (`file` input)

**7. Toggle Switches & Checkboxes**
Flip these guardrails, filters, or scenario modifiers on/off to see how your results change:
* **Age Gate Check**

**8. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Check In All Guests`** · **`Generate Zero-Repeat Seating Chart`** · **`Copy Room Tease`** · **`Add Verified Guest to DC Pilot Roster`** · **`+1 Min`** · **`Reset`** · **`Post-Date Group Activity`** · **`Auto-Simulate Full Room Votes`** · **`Reset Sandbox`** · **`Spark`** · **`Friend`** · **`Pass`** · **`Copy Host Run-of-Show & Match Report`** · **`Download Pilot JSON`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Browser localStorage** | A small private storage locker built right inside your own web browser so a tool remembers your notes or progress without sending personal data to any server. | Gives you instant saving with zero logins and zero privacy leakage. |
| **PII (Personally Identifiable Information)** | Private details that can identify a real person—like full legal name, phone number, home address, email, or face photo. | Zero-PII web prototypes let anyone test an idea safely without risking real people’s privacy. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?tab=...`, `?theme=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/common-thread-pilot/`.
