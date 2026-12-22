# Fly vs. Drive vs. Train Calculator — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** Any Two Real Cities • EV/Gas/Diesel CO₂e  
**Live Tool:** `https://cgibsonlab.com/projects/door-to-door-calc/`  
**Source Folder:** `/projects/door-to-door-calc/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/door-to-door-calc))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Type any two real cities on Earth to compare true door-to-door time, group cost, and carbon footprint (including EV vs. Gas/Diesel and local metro links), plus 2 cool road-trip stops when driving wins.

Type any two real cities on Earth (or pick a preset corridor up to 1,200 miles / 1,931 km) to compare true door-to-door time, group cost, and climate footprint (CO₂e) across Flying, Driving (Electric EV, Gas, or Diesel), and Train—with local metro links and 2 route stops whenever driving wins.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Airlines advertise a “1-hour flight” while hiding 3.5+ extra hours of airport transit and TSA lines, group bag fees, and how sharply per-person carbon emissions differ across flying, trains, and EV vs. gas/diesel road trips.
* **Why This Approach Works:** Type any real starting city and destination (geocoded live via the free Open-Meteo API) or pick a preset corridor, choose 1–4 travelers and EV/Gas/Diesel driving, and compare true door-to-door time, cost, and group CO₂e.
* **The Bigger Takeaway:** Combines live keyless geocoding, great-circle highway estimation, and EPA carbon math into an everyday travel utility that works for any real trip.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/corridorControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/corridorOutput.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/corridorsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Washington, DC → New York City (225 mi / 362 km), Philadelphia Reading Terminal Market (PA), Princeton University & Palmer Square (NJ), Washington, DC → Raleigh, NC (280 mi / 451 km), Carytown & Virginia Museum of Fine Arts, Richmond (VA)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/routeGeoService.js` | Calculation, formatting, scoring, or export engine — key functions: `geocodeCity, haversineMiles, buildLiveCityCorridor`. |
| `js/utils/corridorMath.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, miToKm, kgToLbs, formatHrs, calculateCorridorComparison, buildCorridorExport`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Airlines advertise a “1-hour flight” while hiding 3.5+ extra hours of airport transit and TSA lines, group bag fees, and how sharply per-person carbon emissions differ across flying, trains, and EV vs. gas/diesel road trips.
2. Type any real starting city and destination (geocoded live via the free Open-Meteo API) or pick a preset corridor, choose 1–4 travelers and EV/Gas/Diesel driving, and compare true door-to-door time, cost, and group CO₂e.
3. Combines live keyless geocoding, great-circle highway estimation, and EPA carbon math into an everyday travel utility that works for any real trip.
4. When deciding whether to fly, drive, or take Amtrak, total group size and vehicle type flip the math dramatically. Flying scales both ticket prices and CO₂ emissions per person, whereas driving an Electric (EV), Gas, or Diesel car splits both cost and emissions across everyone in the cabin.
5. Now upgraded so you can type any two real cities (like Richmond, VA → Burlington, VT or Austin → New Orleans ) to compute real driving distance in miles & km, compare EV/Gas/Diesel climate impact, and get 2 route-stop suggestions whenever driving wins.
6. Type any two real cities: Enter a Starting City and Destination City in the top Route Any Two Real Cities bar (try Richmond, VA to Burlington, VT ) and click Calculate Real Route .
7. Or test a preset corridor: Pick from 9 curated East/West Coast corridors (with exact Metro/Subway airport lines) or the 100–1,200 mile custom slider.
8. Compare EV vs. Gas vs. Diesel & group size: Switch Vehicle Type and bump Travelers from 1 to 4 to watch total CO₂e (kg & lbs) and the Best Overall Value badge update live.
9. Export your trip math: Click Copy Door-to-Door Comparison to paste the full time, cost, CO₂e, and route-stop breakdown into your group chat.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Route Any Two Real Cities or Pick a Corridor**
* **2 Cool Stops Along Your Drive ( → )**
* **2. True Door-to-Door & Climate Verdict ( mi / km)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Washington, DC → New York City (225 mi / 362 km)**, **Philadelphia Reading Terminal Market (PA)**, **Princeton University & Palmer Square (NJ)**, **Washington, DC → Raleigh, NC (280 mi / 451 km)**, **Carytown & Virginia Museum of Fine Arts, Richmond (VA)**, **Occoneechee Mountain Overlook, Hillsborough (NC)**, **Washington, DC → Boston, MA (440 mi / 708 km)**, **New Haven Pizza Corridor — Wooster Street (CT)**, **Mystic Seaport & Downtown Drawbridge (CT)**, **Washington, DC → Atlanta, GA (640 mi / 1,030 km)**, **Downtown Charlottesville & Monticello Overlook (VA)**, **Falls Park on the Reedy, Greenville (SC)**

**4. Dropdown Menus**
* **Active Route / Preset Corridor:** Choose the category or baseline that matches your situation.
* **Travelers:** Choose the category or baseline that matches your situation *(options include: Traveler)*.
* **Vehicle Type (Driving):** Choose the category or baseline that matches your situation.
* **Airport / Station Access:** Choose the category or baseline that matches your situation *(options include: Metro / Subway Transit, Rideshare / Taxi, Drive & Airport Parking)*.
* **TSA / Bags:** Choose the category or baseline that matches your situation *(options include: Standard TSA + Carry-On, TSA PreCheck + Carry-On, Standard TSA + Checked Bag, TSA PreCheck + Checked Bag)*.

**5. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Custom One-Way Distance** *(range: 100 to 1200)*

**6. Text, Number, Date & Paste Inputs**
* **Starting City (Any City on Earth)** (`text` input) — e.g. *"e.g. Richmond, VA or Austin, TX"*
* **Destination City** (`text` input) — e.g. *"e.g. Burlington, VT or New Orleans, LA"*

**7. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Door-to-Door Comparison`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |
| **EV (Expected Value)** | The average profit or loss you’d expect per bet if you played the exact same odds thousands of times. Positive (+EV) means the math is in your favor; Negative (-EV) favors the house. | Even a +EV bet loses plenty of individual nights—it measures long-term price quality, not a guarantee. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?corridor=...`, `?embed=...`, `?vehicle=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/door-to-door-calc/`.
