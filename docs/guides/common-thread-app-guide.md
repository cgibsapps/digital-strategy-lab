# Common Thread: Real-Feel Interactive Web App — Complete Guide & Step-by-Step User Manual

**Track:** Track 07 — Social Connection & Human-Centered Experiments  
**Category Tag:** Common Thread • Part 4 of 4 • Interactive Web App  
**Live Tool:** `https://cgibsonlab.com/projects/common-thread-app/`  
**Source Folder:** `/projects/common-thread-app/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/common-thread-app))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Send-to-a-friend consumer prototype in The Loom & Stitch and Golden Hour Patio themes: Thursday night planner, 14-question match quiz (with a visual art pick), live camera/photo vault, evening round cards, mystery clues, and working 72-hour match chat.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Strategy docs and math simulators prove an idea on paper, but friends only really get a social app when they can tap through it like a real product on their phone.
* **Why This Approach Works:** A working consumer prototype featuring both The Loom & Stitch and Golden Hour Patio themes, a 14-question anti-steering quiz (including a visual art pick), live camera/photo vault verification, evening round cards, mystery clues, and a working 72-hour match chat.
* **The Bigger Takeaway:** Turns a dating concept into something you can actually text to a friend via ?app=true&theme=... to get honest gut reactions before building a backend.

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
| `js/components/activityCluesView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/hubView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/liveNightView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/morningRevealView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/onboardingView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/themeSwitcher.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/welcomeView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/appData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: 16 locals, 24 locals, Adams Morgan, Dupont Circle, Shaw). |
| `js/data/themes.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: The Loom & Stitch, Golden Hour Patio). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/appStore.js` | Calculation, formatting, scoring, or export engine — key functions: `getStoredSharedTheme, setStoredSharedTheme, createFreshAppState, loadAppState, saveAppState, populateDemoUser`. |
| `js/services/matchingService.js` | Calculation, formatting, scoring, or export engine — key functions: `extractUserTraits, scoreProfile, pairScore, getClusteredPool, getBondingPoints, getTailoredDateSpot`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, shuffleArray, formatClock, playSoftChime, copyToClipboard, renderDoorQrSvg`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Lab Notes & 30-Second Walkthrough : Test The Loom & Stitch vs. Golden Hour Patio live and side-by-side)
1. Strategy docs and math simulators prove an idea on paper, but friends only really get a social app when they can tap through it like a real product on their phone.
2. A working consumer prototype featuring both The Loom & Stitch and Golden Hour Patio themes, a 14-question anti-steering quiz (including a visual art pick), live camera/photo vault verification, evening round cards, mystery clues, and a working 72-hour match chat.
3. Turns a dating concept into something you can actually text to a friend via ?app=true&theme=... to get honest gut reactions before building a backend.
4. Both The Loom & Stitch and Golden Hour Patio run across all four parts of Common Thread. Pick either theme here and it follows you through the Blueprint, Simulator, Host Companion, and Interactive App.
5. Want a friend to test it without seeing the Lab wrapper? Click Share Pure App Link in the top bar to copy a clean standalone link locked to whichever theme you currently have open.
6. Compare both themes side-by-side: Click Compare Side-by-Side in the Theme Studio bar below to view The Loom & Stitch and Golden Hour Patio next to each other.
7. Try the 14-question quiz (or autofill): Answer questions covering weekend rhythm, kids, partner vibe, politics, outdoors, sports, music, and a 4-painting art pick, or tap Autofill remaining anytime.
8. Test Thursday night end-to-end: Try the camera/photo vault check, step into live evening rounds to see your answers show up in your 3 bonding points, and guess a mystery clue.
9. Share your favorite look: Click Share Pure App Link above to send a clean ?app=true&theme=... link to friends.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Need your host? We've got you.**
* **& mystery clue cards**
* **See you Thursday, .**
* **3 fun facts floating around your room**
* **Peer-blind, host-verified**
* **Say hi to .**
* **Who did you click with last night?**
* **Good news, .**
* **No mutual matches on those picks yet!**
* **Let's get your name on the list.**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **16 locals**, **24 locals**, **Adams Morgan**, **Dupont Circle**, **Shaw**, **Capitol Hill**, **real talks**, **skipping small talk**, **easy chemistry**, **team trivia**, **board games**, **wine & vinyl**

**4. Text, Number, Date & Paste Inputs**
* **Private 1-line note for Friday morning (only you see this)** (`text` input) — e.g. *"e.g., hilarious Lisbon story, ask about trivia!"*
* **Send a note...** (`text` input)
* **First name** (`text` input) — e.g. *"e.g., Jordan"*
* **Age (21+ for DC bar venues)** (`number` input)
* **Mobile number (SMS check)** (`tel` input) — e.g. *"(202) 555-0194"*
* **Your DC neighborhood** (`text` input) — e.g. *"Adams Morgan, Shaw..."*
* **One fun fact about you (used anonymously in the day-before room tease)** (`text` input) — e.g. *"e.g., once biked the entire C&O Canal towpath"*
* **vaultFileInput** (`file` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Share Pure App Link`** · **`next mystery clue →`** · **`fast-forward to friday 9am reveal →`** · **`Edit Profile`** · **`+1m`** · **`← Previous Table`** · **`Rotate to Table →`** · **`→` : `Skip Ahead to →`}`** · **`R:`** · **`Auto-Fill Sample Votes`** · **`Spark`** · **`Friend`** · **`Pass`** · **`Submit Private Picks & Reveal Matches →`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **PII (Personally Identifiable Information)** | Private details that can identify a real person—like full legal name, phone number, home address, email, or face photo. | Zero-PII web prototypes let anyone test an idea safely without risking real people’s privacy. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?app=...`, `?compare=...`, `?embed=...`, `?preview=...`, `?screen=...`, `?theme=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/common-thread-app/`.
