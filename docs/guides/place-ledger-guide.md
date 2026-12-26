# The Place Ledger — Detailed Project Guide & Step-by-Step User Manual (v2 · 2 Wings, 8 Modules)

**Live Workbench URL:** `https://cgibsonlab.com/projects/place-ledger/` (Clean shortcuts: `https://cgibsonlab.com/places` · `https://cgibsonlab.com/place-ledger`)  
**Domain:** Housing, Urbanism & Physical Space | **Architecture:** 2-Wing Workbench (8 Live Modules)

---

## 1. What The Place Ledger Is (Plain-English Overview)
**The Place Ledger** is a 100% browser-side Housing, Urbanism & Physical Space Workbench that replaces single-number sticker illusions with an honest four-currency balance sheet:
1. **Total Cash (H+T):** Housing plus real vehicle ownership (depreciation, insurance, fuel, repairs, parking) or transit/rideshare costs.
2. **Waking Life-Hours:** Unpaid highway commuting, car errands, and weekend house/yard chores contrasted with walkable routines.
3. **Actually Used Physical Space:** Separating rooms you live in every day from dusty idle overhead—and counting walkable parks, cafes, libraries, and patios as your shared neighborhood living room.
4. **Real-World Belonging & Urban Physics:** Contrasting online niche precision against physical third places, mapping your 7-day orbit porosity, designing a 15-minute block tile by tile, and exposing how "free" parking secretly taxes non-drivers.

### The Core "Aha" Moments
- **Wing 01 (Money, Cars & City Math — 3 Modules):** Flip **Sticker Rent Only** to **Reveal Hidden Costs** in Module 01 to watch AAA's late-2026 vehicle cost ($1,072/mo new car) reshape a "cheaper" move, test your real **Renter Discipline Rate** in Module 02, and build a **Car-Free Mobility Allowance Wallet** in Module 03.
- **Wing 02 (Space, Blocks & Belonging — 5 Modules):** Paint a 6×6 city block in Module 04, watch 12 months of **Screens vs. Sidewalks** weak-tie compounding in Module 05, click individual rooms on a 2,455 sq ft NAHB late-2026 floor plan in Module 06, simulate 3 low-friction weekly routine swaps on a 7-day **Orbit Radar** in Module 07, and drag **Parking Minimums** down to zero in Module 08 to watch asphalt turn back into walkable storefronts and lower rent.

---

## 2. Why It Works
- **Real-World Benchmarks (Late 2026):** Anchored in AAA's $12,863/yr ($1,072/mo) new-car cost, late-2026 ~7.15% mortgage rates, NAHB/Census Q3 2026 average new single-family home size (2,455 sq ft), Parking Reform Network & 2026 100-City parking-mandate data (~$39k structured garage space; Dallas & Denver 2025 minimum eliminations), and 2026 U.S. social-connection survey benchmarks (nearly 70% gather <=1–2x/mo; 43.9% say virtual chats do not equal in-person presence).
- **Honest Counter-Cases Everywhere (Zero Urbanist Dogma):**
  - *Growing Family* & *Quiet Remote Homebody* presets let lower-COL towns win an **A** in Module 01.
  - *Renter Discipline Slider* proves when buying's forced savings beats renting in Module 02.
  - *Paid-Off Used Car Break-Even Curve* pinpoints the exact weekly miles where owning a car wins in Module 03.
  - *Rural Niche Hobbyist* shows when virtual friends are an irreplaceable lifeline in Module 05.
  - *Family of 4 + Workshop* proves when 88% daily utilization makes a 2,455 sq ft house a true bargain in Module 06.

---

## 3. How It Works Under the Hood
### Complete File Architecture
```text
projects/place-ledger/
├── index.html                           # 2-Wing Workbench Shell, Shared Place Profile drawer, ? Tour
├── styles.css                           # Editorial Architectural Field-Ledger theme + Wing 02 interactive styles
├── data/
│   ├── placeBenchmarks.js               # 12 walkable cities, 8 car-dependent areas, 4 presets, 2026 constants
│   └── jargonAdditions.json             # 24 plain-English urbanism, finance & belonging tooltips
└── js/
    ├── main.js                          # 2-Wing switcher, ?wing= / ?module= / ?embed=true routing, Shared Profile sync
    ├── state.js                         # Backwards-compatible localStorage state across all 8 modules
    ├── components/
    │   └── tooltipFallback.js           # Standalone jargon popover fallback if site tooltip script is absent
    ├── utils/
    │   ├── formatters.js                # Currency/percent formatters, after-tax hourly wage, clipboard toast
    │   ├── worthItMath.js               # 01: H+T cash, commute valuation, weighted fit score & quadrant grade
    │   ├── rentBuyMath.js               # 02: 30-yr amortization, Phantom Costs, 3-curve net worth & tipping point
    │   ├── carTransitMath.js            # 03: AAA 2026 buckets, Mobility Wallet & analytical break-even miles
    │   ├── sandboxMath.js               # 04: 6x6 Manhattan-distance walkability, tax yield & urban physics alerts
    │   ├── screensSidewalksMath.js      # 05: 12-month weak ties, inner-circle depth, Filter Precision & Unplug Fragility
    │   ├── livingRoomMath.js            # 06: 2,455 sq ft room-utilization audit, shared living room & chore hours
    │   ├── orbitMath.js                 # 07: 7-day orbit porosity scoring & low-friction swap simulation
    │   └── parkingTaxMath.js            # 08: 4-acre land-split math, bundled rent surcharge, walk gap & heat spike
    └── modules/
        ├── worthItGrader.js             # 01 UI + SVG Worth-It Quadrant
        ├── rentBuyInvest.js             # 02 UI + SVG 3-Line Net Worth Chart + Phantom Cost X-Ray
        ├── carVsTransit.js              # 03 UI + Mobility Wallet Bar + SVG Break-Even Curve
        ├── spatialSandbox.js            # 04 UI + Direct-Manipulation 6x6 Block Grid
        ├── screensVsSidewalks.js        # 05 UI + SVG 12-Month Trajectory + Social Constellation Rings
        ├── cityLivingRoom.js            # 06 UI + Clickable SVG Floor Plan + Shared City Room Toggles
        ├── orbitDiagnostic.js           # 07 UI + 7-Day Selector + SVG Concentric Orbit Radar + 3 Swap Cards
        └── parkingTaxXray.js            # 08 UI + Live Morphing 2D 4-Acre Overhead District Map SVG
```

### Storage & Privacy Boundary
- Runs **100% client-side** with zero servers, zero logins, and zero API bills.
- Saves privately in browser `localStorage` under `cgibsonlab_suite_ctx_place-ledger_v1`. Click **Reset** in the header to restore default 2026 baselines.

---

## 4. Step-by-Step Instructions for Every Wing & Module

### Top Shell & 2-Wing Switcher
1. **Shared Place Profile (`Edit Profile & Presets ▾`):** Choose one of 4 household presets (*DC Urban Pro*, *Growing Family*, *Quiet Remote Homebody*, *Two-Car Suburb Illusion*) or tune income, adults, cities, and planning horizon. Every module updates immediately.
2. **Wing Switcher (`Wing 01` vs. `Wing 02`):** Switch between **Wing 01: Money, Cars & City Math (Modules 01–03)** and **Wing 02: Space, Blocks & Belonging (Modules 04–08)**—or deep-link directly via `?wing=1`, `?wing=2`, or `?module=<slug>`.

### Wing 01 · Money, Cars & City Math
- **01 · Big City Worth-It Grader (`?module=worth-it-grader`):** Toggle **Sticker Rent Only** vs. **Reveal Hidden Costs (H+T + Time)**, adjust Place A/B rents, car counts, commute hours, time valuation (`0%–100%`), and 10 lifestyle priority sliders to see your **A+ to C** grade and SVG Quadrant pin.
- **02 · Rent vs. Buy vs. Invest (`?module=rent-buy-invest`):** Pick a city chip, slide your **Renter Discipline Rate (0%–100%)**, and inspect the 3-curve net worth chart, Year-1 Phantom Cost X-Ray, and Discipline Tipping Point.
- **03 · Car vs. Transit Decoder (`?module=car-vs-transit`):** Choose a vehicle archetype, inspect where every dollar goes (Loan/Depreciation vs. Insurance vs. Fuel), configure your **Mobility Allowance Wallet**, and check the exact **Paid-Off Used Car Break-Even Mileage**.

### Wing 02 · Space, Blocks & Belonging
- **04 · 15-Minute Block Sandbox (`?module=spatial-sandbox`):**
  1. Pick a starter neighborhood preset (*Adams Morgan / Streetcar Block*, *Auto-Centric Sunbelt Suburb*, *Balanced Missing-Middle*, or *Clean Slate*).
  2. Select any of the 8 architectural brushes and click or drag across the 6×6 block around **Your Front Door**.
  3. Watch Walkable Errands %, Avg Errand Minutes, Private Space, Vitality, Quiet, Parking Ease, City Tax Productivity, and honest urban-physics warnings update live.
- **05 · Screens vs. Sidewalks (`?module=screens-vs-sidewalks`):**
  1. Load one of 4 social presets (*Virtual-First*, *Walkable Urban Presence*, *Hybrid Bridge*, or *Rural Niche Hobbyist*).
  2. Adjust Weekly Third-Place Visits, Travel Time to Nearest Friend, Online Community Hours, Spontaneity Rate, Local Niche Peer Density, and Work Mode.
  3. Inspect **Tuesday-Night Hang Odds**, **Unplug Fragility**, the **12-Month Trajectory Curve**, and your **Social Constellation Rings**.
- **06 · City as Your Living Room (`?module=city-living-room`):**
  1. Pick a preset (*Urban Solo/Couple*, *Family of 4 + Workshop*, or *Tiny 520 sq ft Studio*).
  2. **Click rooms directly on the SVG 2,455 sq ft house blueprint** to toggle them between *USED* (teal) and *IDLE* (hatched), and adjust monthly cost and weekly lawn/chore hours.
  3. On the right, tune your urban apartment size/cost and toggle up to 5 walkable **Shared Neighborhood Rooms** (Park, Corner Café, Library, Patio, Gym) to compare **Cost per Actually Used Sq Ft** and annual chore hours saved.
- **07 · Third-Place & Orbit Diagnostic (`?module=orbit-diagnostic`):**
  1. Load a preset (*Closed Windshield Loop*, *Remote Home Capsule*, or *Porous Walkable Orbit*) or pick each day's routine from Monday through Sunday.
  2. Read your **Porosity Score (0–100)**, Windshield Hours, and Casual Touchpoints on the **Concentric Orbit Radar SVG**.
  3. Click any of the **3 Low-Friction Routine Swaps** (*Tuesday Anchor*, *Thursday Zero-Key Hang*, *Saturday Foot Loop*) to watch your radar expand outward live.
- **08 · Hidden Parking Tax & Sprawl X-Ray (`?module=parking-tax-xray`):**
  1. Tap a policy chip (*Reform-Leading Walkable 0.0 Min*, *Moderate Urban 1.0*, *Traditional Sunbelt 2.0*, or *Big-Box Asphalt Sea*) or click **Apply 2026 Reform**.
  2. Drag **Required Spaces / Apt** and **Required Retail / 1k SF**, swap **Parking Construction Type** (*Surface* vs. *Structured Garage* vs. *Underground*), and toggle **Unbundle Parking from Rent**.
  3. Watch the **2D 4-Acre Overhead District Map** physically shrink or expand storefronts vs. asphalt parking bays while tracking Hidden Car-Free Renter Tax, Homes Lost to Parking, Storefront Walk Gap, Tax Yield per Acre, and Summer Heat-Island Spike.

---

## 5. Key Jargon Decoded (24 Live Tooltips)
Hover or tap any dotted-underline term inside the workbench for a plain-English flashcard covering: **H+T Index**, **Phantom Costs**, **Opportunity Cost**, **Depreciation**, **15-Minute City**, **Third Place**, **Weak Ties**, **Missing Middle**, **Renter Discipline**, **Amortization**, **Closing Friction**, **Tax Productivity**, **Serendipity Dividend**, **Break-Even Mileage**, **Surface Parking Tax**, **Effective Hourly Rate**, **Filter Precision**, **Unplug Fragility**, **Ambient Presence**, **Cost per Used Sq Ft**, **Shared Living Room**, **Orbit Porosity**, **Parking Minimums**, and **Unbundled Parking**.
