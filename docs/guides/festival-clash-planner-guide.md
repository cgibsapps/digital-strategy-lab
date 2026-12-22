# Festival Clash & Stamina Planner — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** Paste Multi-Day Lineups • .ics Export  
**Live Tool:** `https://cgibsonlab.com/projects/festival-clash-planner/`  
**Source Folder:** `/projects/festival-clash-planner/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/festival-clash-planner))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Paste any real 3-day festival schedule, click the sets you want to catch, flag overlapping clashes and long stage walks before you’re sprinting in crowds, and export an offline calendar.

Paste any real multi-day festival schedule (like Artist (9:05, Main Stage) ) or test the built-in sample day: click the sets you want across dynamic stage columns, flag overlapping clashes, tight stage walks, and hydration gaps, and export an offline-ready .ics calendar.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Festivalgoers circle 15 bands on a multi-day poster without realizing headliners overlap, cross-grounds walks take 15 minutes in crowds, and 7 straight hours without water or shade ruins the night.
* **Why This Approach Works:** Paste a full 1-to-3 day festival set-time list directly into the importer (or add custom acts), switch between auto-detected day tabs, search and click artists across dynamic stage columns, and download a real .ics schedule.
* **The Bigger Takeaway:** Pairs forgiving client-side text parsing (multi-day dates, nested parentheses, past-midnight sets) with interval-conflict detection and offline-ready .ics calendar generation.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Downloadable `.ics` calendar reminder export
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/data/festivalData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Main Field, Pine Grove Tent, River Stage, Discovery Dome). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/lineupParser.js` | Calculation, formatting, scoring, or export engine — key functions: `slugify, parseDateHeader, parseSingleClock, parseTimeToken, parseSetLine, addDaysIso`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. Festivalgoers circle 15 bands on a multi-day poster without realizing headliners overlap, cross-grounds walks take 15 minutes in crowds, and 7 straight hours without water or shade ruins the night.
2. Paste a full 1-to-3 day festival set-time list directly into the importer (or add custom acts), switch between auto-detected day tabs, search and click artists across dynamic stage columns, and download a real .ics schedule.
3. Pairs forgiving client-side text parsing (multi-day dates, nested parentheses, past-midnight sets) with interval-conflict detection and offline-ready .ics calendar generation.
4. Anyone who has sprinted half a mile across a crowded festival field only to catch the last two songs of a set knows that poster lineups lie about time.
5. Now you can paste an entire multi-day festival schedule straight from an article, Reddit thread, or notes app—like Sabrina Carpenter (9:05, Coachella Stage) —and the planner automatically detects each day, builds every stage column, handles past-midnight headliners like 12:05 AM , flags clashes and stamina gaps, and exports an .ics calendar that works even when cell service dies.
6. Paste your real festival lineup: Open the Paste a Festival Lineup box in Section 1, paste a multi-day list in Artist (Time, Stage) format (with day headers like Friday, April 10, 2026 ), choose a default set length, and click Parse & Load Lineup .
7. Switch days & filter artists fast: Click any auto-detected Day Tab and use the Filter Artists or Stages box to spot your must-see acts across all stage columns, then click sets to add them.
8. Spot clashes & sprint warnings: Check Section 2 for red Set Clash alerts, amber Tight Stage Sprint warnings, and Stamina & Hydration reminders.
9. Export for offline cell-service survival: Click Download .ics Calendar File (current day or full multi-day weekend) or Copy Pocket Schedule .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **1. Paste Any Festival Lineup & Click Sets Across Stages ( Stages)**
* **2. Your Itinerary — ( Sets Selected)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Main Field**, **Pine Grove Tent**, **River Stage**, **Discovery Dome**

**4. Dropdown Menus**
* **Est. Set Length (when end time isn't listed)::** Choose the category or baseline that matches your situation *(options include: 45 mins, 55 mins, 60 mins)*.
* **Stage:** Choose the category or baseline that matches your situation.

**5. Text, Number, Date & Paste Inputs**
* **Active Day Date:** (`date` input)
* **Filter artists or stages on ...** (`search` input)
* **Add Single Custom Artist** (`text` input) — e.g. *"e.g. Khruangbin"*
* **Start Time** (`time` input)
* **End Time** (`time` input)

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Sample Day`** · **`Clear Box`** · **`Parse & Load Lineup`** · **`+ Add Set`** · **`Days (.ics)` : 'Download .ics Calendar File'}`** · **`Copy Pocket Schedule`** · **`Remove`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/festival-clash-planner/`.
