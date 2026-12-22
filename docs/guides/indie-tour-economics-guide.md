# “Can This Band Afford to Tour?” Simulator — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** 12-City Tour P&L • Merch Cuts  
**Live Tool:** `https://cgibsonlab.com/projects/indie-tour-economics/`  
**Source Folder:** `/projects/indie-tour-economics/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/indie-tour-economics))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Step into a tour manager’s shoes across band size, van vs. flights, hotels, guarantees, and 20% venue merch cuts to see why packed club tours still lose money.

See why packed 300-capacity club shows can still lose money: adjust band size, van vs. flights, hotels, food per diems, club guarantees, booking-agent cuts, and notorious 20% venue merch cuts across a 12-city tour to see what each musician actually takes home.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Fans see a sold-out club and assume the band is rolling in cash—missing the brutal math of van rentals, gas, hotels, booking commissions, and venue merch cuts that regularly push mid-sized bands into debt.
* **Why This Approach Works:** Dial in band size (1–5 members), transport mode, nightly club guarantee, merch sales per show, and venue merch cut (0% vs. 20%) across 12 cities to see total Tour P&L, net pay per member per day, and a Chart.js cost breakdown.
* **The Bigger Takeaway:** Combines empathetic cultural storytelling with clean P&L financial modeling so everyday concertgoers understand the real economics of live music.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. Fans see a sold-out club and assume the band is rolling in cash—missing the brutal math of van rentals, gas, hotels, booking commissions, and venue merch cuts that regularly push mid-sized bands into debt.
2. Dial in band size (1–5 members), transport mode, nightly club guarantee, merch sales per show, and venue merch cut (0% vs. 20%) across 12 cities to see total Tour P&L, net pay per member per day, and a Chart.js cost breakdown.
3. Combines empathetic cultural storytelling with clean P&L financial modeling so everyday concertgoers understand the real economics of live music.
4. Over the last few years, dozens of beloved indie artists have canceled tours even after selling thousands of tickets. Hotel rates, van leases, and gas jumped 35%+ while club guarantees barely budged—making the merch table the thin line between breaking even and going broke.
5. This interactive P&L simulator lets you step into a tour manager’s shoes and watch how one change—like a 20% venue merch cut or hiring a sound engineer—flips a whole tour from profit to red ink.
6. Load a real-world band tier: Click DIY 4-Piece in a Van , Rising Club Headliner , or Fly-Date Showcase to see realistic 12-city numbers.
7. Test the notorious Venue Merch Cut: Switch Venue Merch Cut from 0% (Indie Venue) to 20% (Corporate Venue Cut) and watch thousands of dollars vanish straight out of the band’s take-home pay.
8. Check Net Pay Per Musician Per Day: Look past gross revenue to the Take-Home Per Band Member card—many bands earn less than minimum wage even when every show looks full.
9. Export the Tour P&L: Click Copy 12-City Tour P&L to share the breakdown.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **1. Build Your 12-City Indie Tour Budget**
* **2. Tour P&L Reality ( Shows / Days on the Road)**

**3. Dropdown Menus**
* **Band Members:** Choose the category or baseline that matches your situation *(options include: Musician)*.
* **Venue Merch Cut:** Choose the category or baseline that matches your situation *(options include: 0% (Artist-Friendly Indie Club), 15% (Mid-Size Venue Cut), 20% (Corporate Venue Cut), 25% (Aggressive Room Cut))*.
* **Transport Mode:** Choose the category or baseline that matches your situation *(options include: Tour Van + Gas/Tolls, Fly-Dates + Gear Check)*.

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Club Guarantee / Show: $** *(range: 300 to 5000)*
* **Merch Sales / Show: $** *(range: 100 to 2500)*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Sound Tech ($250/d)`** · **`Agent Cut (15%)`** · **`Copy 12-City Tour P&L`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Venue Merch Cut** | The percentage (often 15%–25%) a concert venue takes out of every t-shirt or vinyl record a band sells at the merch table. | Because streaming pays pennies, merch is often what pays for tour van gas—making high venue cuts painful. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/indie-tour-economics/`.
