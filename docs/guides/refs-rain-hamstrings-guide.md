# “Refs, Rain & Hamstrings” Visualizer — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** Sports Myths • Chart.js  
**Live Tool:** `https://cgibsonlab.com/projects/refs-rain-hamstrings/`  
**Source Folder:** `/projects/refs-rain-hamstrings/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/refs-rain-hamstrings))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

We all blame the refs and the weather when our team loses. Guess how much each factor swings real game outcomes, then compare your gut instinct against the actual numbers.

Every fan swears the referees, a bad hamstring, or pouring rain ruined their whole season. Guess how often those three factors actually flip games across the NFL, NBA, MLB, and NHL—then compare your gut against what league data actually shows.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Sports conversations run on loud emotions and memorable highlights, making fans wildly overestimate how often referee calls or cold rain decide games while underestimating subtle forces like high wind or superstar injuries.
* **Why This Approach Works:** Pick a league, drag three quick sliders to log your gut guess, then click Reveal Reality to compare Your Guess vs. Fan Perception vs. League Data across Chart.js visuals and accessible data tables.
* **The Bigger Takeaway:** Demonstrates interactive data journalism: using a “guess first, reveal second” UX pattern that makes complex statistical evidence genuinely stick with everyday readers.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/guessPanel.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/realityPanel.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/impactData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: NFL (Football), Referee Calls, Key Player Injuries, Severe Weather, NBA (Basketball)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildRealitySummary, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Sports conversations run on loud emotions and memorable highlights, making fans wildly overestimate how often referee calls or cold rain decide games while underestimating subtle forces like high wind or superstar injuries.
2. Pick a league, drag three quick sliders to log your gut guess, then click Reveal Reality to compare Your Guess vs. Fan Perception vs. League Data across Chart.js visuals and accessible data tables.
3. Demonstrates interactive data journalism: using a “guess first, reveal second” UX pattern that makes complex statistical evidence genuinely stick with everyday readers.
4. One of the sharpest tricks in digital storytelling (used by outlets like The New York Times ) is letting readers draw their own guess before showing the real data. When you see how far your intuition sits from reality, you actually remember the insight.
5. This visualizer puts three classic sports excuses— Officiating , Key Injuries , and Severe Weather —on trial across four leagues, complete with Chart.js charts and full WCAG table parity.
6. Lock in your gut guess: Start in the NFL and drag the three sliders to estimate what percentage of games are meaningfully swung by Referee Calls , Key Injuries , and Severe Weather .
7. Reveal Perception vs. Reality: Click Reveal Data Reality to render the grouped Chart.js comparison showing Your Guess , Average Fan Belief , and Empirical League Reality .
8. Compare across sports: Switch to NBA , MLB , or NHL to see why wind wrecks baseball/football passing far more than snow, why NBA officiating is ~90% accurate overall yet magnified in the final 2 minutes, and why indoor sports sit at 0% weather impact.
9. Share the receipts: Click Copy Perception vs. Reality Summary to copy the league breakdown for your next sports debate.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Pick a League & Log Your Gut Guess First**
* **2. Perception vs. Reality Chart**
* **2. — Your Guess vs. Fan Perception vs. Reality**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **NFL (Football)**, **Referee Calls**, **Key Player Injuries**, **Severe Weather**, **NBA (Basketball)**, **MLB (Baseball)**, **Umpire Calls**, **NHL (Hockey)**

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **guess_** *(range: 0 to 70)*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Sliders`** · **`Copy Perception vs. Reality Summary`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **WCAG (Web Content Accessibility Guidelines)** | The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast. | Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read. |
| **UX (User Experience)** | How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish. | Good UX removes friction so people focus on the answer instead of fighting the interface. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?league=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/refs-rain-hamstrings/`.
