# “Beat the Crowds” Travel Finder — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** Any Place on Earth • Live Open-Meteo  
**Live Tool:** `https://cgibsonlab.com/projects/shoulder-season-finder/`  
**Source Folder:** `/projects/shoulder-season-finder/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/shoulder-season-finder))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Type any city or island on Earth (or browse 36 curated classics and niche gems across all 6 continents) to pull real 12-month climate history and spot the best off-peak months.

Type any city, town, or island on Earth —or browse 36 curated classics and niche gems across all 6 livable continents—to pull real 12-month climate data from Open-Meteo and pinpoint the exact 2–3 shoulder-season months when weather stays great and prices drop 25–40%.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Most travelers book trips during peak summer or holiday weeks—paying top dollar to stand in hour-long museum lines—because it is hard to see which quiet months still have comfortable weather for their exact destination.
* **Why This Approach Works:** Type any place worldwide (powered by Open-Meteo Geocoding + 12-month historical Archive API) or filter 36 curated spots across all 6 continents, dial your comfort sliders, inspect the Chart.js seasonality curve, and copy your top travel window.
* **The Bigger Takeaway:** Chains three keyless public Open-Meteo APIs (Geocoding, Archive, Forecast) with transparent Live vs. Modeled data banners and destination-marketing seasonality UX.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/controlsBar.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/seasonDashboard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/destinationsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: All 6 Continents (36), North America (6), South America (6), Europe (6), Africa (6)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/weatherService.js` | Calculation, formatting, scoring, or export engine — key functions: `fetchLiveWeather, searchPlaces, inferContinent, modelSeasonalityCurves, buildCustomDestination`. |
| `js/utils/seasonMath.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, fToC, scoreMonths, buildSeasonPlanExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Most travelers book trips during peak summer or holiday weeks—paying top dollar to stand in hour-long museum lines—because it is hard to see which quiet months still have comfortable weather for their exact destination.
2. Type any place worldwide (powered by Open-Meteo Geocoding + 12-month historical Archive API) or filter 36 curated spots across all 6 continents, dial your comfort sliders, inspect the Chart.js seasonality curve, and copy your top travel window.
3. Chains three keyless public Open-Meteo APIs (Geocoding, Archive, Forecast) with transparent Live vs. Modeled data banners and destination-marketing seasonality UX.
4. Going to Lisbon in October, Oaxaca in November, or Kotor in May feels like a completely different trip than going in July: hotel rates drop 25–40%, neighborhood restaurants have open tables, and the weather is often better than mid-summer heatwaves.
5. Now you aren’t limited to a fixed list—type any place you want to visit (like Reykjavik , Savannah , Chiang Mai , or Bend, Oregon ) and the tool dynamically geocodes it, aggregates 365 days of real Open-Meteo temperature and rain data into 12 monthly normals, and builds your shoulder-season sweet spots on the fly.
6. Type any destination you want: Enter any city or town into Search Any Place on Earth (try Reykjavik , Savannah , or Bariloche ) and click Search Place —the tool pulls real 12-month climate history from Open-Meteo automatically.
7. Or explore 36 curated global spots: Click any continent pill (all 6 livable continents) or Niche Gems Only and pick from the dropdown.
8. Tune your comfort sliders: Adjust Ideal High Temp , Rain Tolerance , and Crowd & Price Priority to watch your Top 3 Sweet-Spot Months and 12-month Chart.js curve recalculate live.
9. Save your timing plan: Click Copy Shoulder-Season Plan to paste your target travel months and estimated savings into your trip notes.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Search Any Place on Earth or Browse 36 Global Destinations**
* **2. Best Shoulder-Season Windows & 12-Month Curve**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **All 6 Continents (36)**, **North America (6)**, **South America (6)**, **Europe (6)**, **Africa (6)**, **Asia (6)**, **Oceania (6)**, **New York City, USA**, **Oaxaca City, Mexico**, **Québec City, Canada**, **Santa Fe, New Mexico**, **Banff & Canmore, Canada**

**4. Dropdown Menus**
* **Curated Destination ( matching):** Choose the category or baseline that matches your situation.

**5. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Ideal High Temp** *(range: 48 to 88)*
* **Rain Tolerance** *(range: 1 to 3)*
* **Crowd & Price Priority** *(range: 1 to 3)*

**6. Text, Number, Date & Paste Inputs**
* **Search Any Place on Earth:** (`text` input) — e.g. *"Type any city, town, or island (e.g. Reykjavik, Savannah, Chiang Mai, Bend OR)..."*

**7. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Refresh Live Weather`** · **`Back to 36 Curated`** · **`Copy Shoulder-Season Plan`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **UX (User Experience)** | How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish. | Good UX removes friction so people focus on the answer instead of fighting the interface. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |
| **Shoulder Season** | The sweet-spot months right before or right after peak tourist season (like May or September in Europe) when weather is still great but crowds and prices drop sharply. | Often delivers 90% of the peak-season experience for 40% less money and half the lines. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?dest=...`, `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/shoulder-season-finder/`.
