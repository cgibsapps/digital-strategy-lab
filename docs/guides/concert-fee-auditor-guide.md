# Concert Fee & Festival Pass Auditor — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** Fee Stripper • Paste Real Posters  
**Live Tool:** `https://cgibsonlab.com/projects/concert-fee-auditor/`  
**Source Folder:** `/projects/concert-fee-auditor/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/concert-fee-auditor))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Expose hidden ticketing and resale markups on single shows, or paste a real festival poster and check off only the bands you care about to get your honest Cost Per Act.

Strip hidden service, parking, and resale fees off concert tickets—or switch to Festival Value Check , paste any real festival lineup poster , click the exact artists you actually want to see, and compute your honest Cost Per Must-See Act .

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** A “$65 concert ticket” quietly turns into $118 at checkout after fees and parking—and a $450 festival wristband looks cheap until you check off how few bands on the poster you genuinely want to see.
* **Why This Approach Works:** Use Mode 1 (Ticket Fee Stripper) to expose hidden checkout inflation %, or Mode 2 (Festival Value Check) to paste a real festival poster list, click off your must-see bands, and compare Cost Per Act against standalone club shows.
* **The Bigger Takeaway:** Delivers instant consumer pricing transparency for live-music fans—turning a real festival poster into honest per-act value math in 20 seconds.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. A “$65 concert ticket” quietly turns into $118 at checkout after fees and parking—and a $450 festival wristband looks cheap until you check off how few bands on the poster you genuinely want to see.
2. Use Mode 1 (Ticket Fee Stripper) to expose hidden checkout inflation %, or Mode 2 (Festival Value Check) to paste a real festival poster list, click off your must-see bands, and compare Cost Per Act against standalone club shows.
3. Delivers instant consumer pricing transparency for live-music fans—turning a real festival poster into honest per-act value math in 20 seconds.
4. Ticketing checkout screens separate “face value” from service charges, facility fees, and resale markups until you’re already committed.
5. Now upgraded with a Paste a Real Festival Lineup checker in Mode 2: paste any festival poster (bullet list, comma list, or Artist (Time, Stage) schedule), tap only the artists you care about seeing, and watch your real Cost Per Must-See Act update live.
6. Strip hidden ticket fees: In Mode 1: Ticket Fee Stripper , test presets like Arena Show + Fees vs. Resale Markup Trap to expose the exact Hidden Fee Markup % .
7. Paste a real festival lineup: Click Mode 2: Festival Value Check , paste a festival poster list into the blue Paste Real Festival Lineup box, and click Load Lineup Chips .
8. Check off only the bands you care about: Click the artist chips you genuinely want to see—your Must-See Acts counter and Real Cost Per Act recalculate automatically.
9. Share the verdict: Click Copy Concert Math Verdict to paste your honest breakdown (including your checked artists) into your group chat.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **Choose Your Live-Music Reality Check**
* **Ticket Fee Stripper — Face Value vs. Real Checkout Cost**
* **Festival Pass Value Check — True Cost Per Must-See Act**

**3. Mode, Tab & Preset Switchers**
Click any of these view/preset buttons to instantly switch modes or load realistic sample scenarios without refreshing the page:
* `Mode 1: Ticket Fee Stripper` · `Mode 2: Festival Value Check (Paste Lineup)`

**4. Text, Number, Date & Paste Inputs**
* **Face Value / Ticket ($)** (`number` input)
* **Number of Tickets** (`number` input)
* **Service & Order Fees / Ticket ($)** (`number` input)
* **Facility / Venue Charge / Ticket ($)** (`number` input)
* **Resale Markup Above Face / Ticket ($)** (`number` input)
* **Parking / Transit Total ($)** (`number` input)
* **Festival Wristband Price ($)** (`number` input)
* **Ticketing & Shipping Fees ($)** (`number` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Concert Math Verdict`** · **`Load Sample Poster`** · **`Load Lineup Chips`** · **`Clear Pasted Lineup`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mode=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/concert-fee-auditor/`.
