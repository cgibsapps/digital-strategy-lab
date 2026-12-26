# The Place Ledger — Detailed Project Guide & Step-by-Step User Manual (v3.0 · Complete 3-Wing, 10-Module Suite)

**Live Workbench URL:** `https://cgibsonlab.com/projects/place-ledger/` (Clean shortcuts: `https://cgibsonlab.com/places` · `https://cgibsonlab.com/place-ledger`)  
**Domain:** Housing, Urbanism & Physical Space | **Architecture:** 3-Wing Flagship Workbench (10 Live Modules)

---

## 1. What The Place Ledger Is (Plain-English Overview)
**The Place Ledger** is a 100% browser-side Housing, Urbanism & Physical Space Workbench that strips away sticker-price illusions when deciding where and how to live. Instead of looking only at rent or home prices, it compares places across four honest currencies:
1. **Total Cash (H+T + Taxes):** Housing, true vehicle ownership (depreciation, insurance, fuel, repairs, parking), transit/rideshare, state/local tax shifts, and upfront moving friction.
2. **Waking Life-Hours:** Unpaid highway commuting, car errands, and weekend house/yard chores converted into full 16-hour waking days and your **True Effective Hourly Wage**.
3. **Usable Physical Space:** Separating daily lived-in rooms from dusty idle overhead—and counting walkable parks, cafes, libraries, and patios as your shared neighborhood living room.
4. **Real-World Belonging & Urban Physics:** Testing 15-minute block geometry, contrasting online niche precision against physical third places, mapping your 7-day orbit porosity, exposing the hidden parking tax, and sizing the 12–24 month **Social Rebuild Lag** when relocating.

---

## 2. Why It Works (Honest Counter-Cases Everywhere)
Most housing and city calculators either preach urbanism or ignore cars and human connection. Every wing of **The Place Ledger** bakes in candid counter-cases so you can trust the verdict:
- **Wing 01 (01–03):** *Growing Family* and *Quiet Remote Homebody* presets let lower-COL towns earn an **A**; the **Renter Discipline Rate** shows when buying's forced savings wins; the **Break-Even Mileage Curve** shows the exact weekly miles where a paid-off used car beats rideshare.
- **Wing 02 (04–08):** The **15-Minute Sandbox** flags tight street parking on walkable blocks; **Screens vs. Sidewalks** includes a *Rural Niche Hobbyist* counter-case where online communities are a genuine lifeline; **City as Your Living Room** awards a suburban house the win when a family actually uses 85%+ of its rooms daily; **Hidden Parking Tax** shows how unbundling lets drivers pay transparently without subsidizing car storage through everyone's rent.
- **Wing 03 Capstones (09–10):** **Commute & Errand Time Thief** shows how 100% remote work largely defeats the commute tax even in a suburb; **Relocation Reality Simulator** contrasts a *DC → Dallas* tax mirage against a *DC → Raleigh (Remote + Family Roots)* scenario where moving clearly wins.

---

## 3. How It Works Under the Hood
### Complete File Architecture (10 Modules, Zero Servers)
```text
projects/place-ledger/
├── index.html                           # 3-Wing Workbench Shell, Shared Place Profile drawer, 10 keep-alive panels, ? Tour
├── styles.css                           # Editorial Architectural Field-Ledger theme + responsive mobile compaction
├── data/
│   ├── placeBenchmarks.js               # 20 U.S. walkable & car-dependent cities (rent, home, taxes, career density), 4 presets
│   └── jargonAdditions.json             # 30 plain-English housing, finance, mobility & urbanism tooltips
└── js/
    ├── main.js                          # 3-Wing switcher, ?wing=1|2|3, ?module=, ?embed=true, Shared Profile sync
    ├── state.js                         # Backwards-compatible localStorage state across all 10 modules
    ├── components/
    │   └── tooltipFallback.js           # Standalone jargon popover fallback if global lab script is absent
    ├── utils/
    │   ├── formatters.js                # Currency/percent formatters, after-tax hourly wage, clipboard toast
    │   ├── worthItMath.js               # 01: H+T cash, commute valuation, weighted fit score & quadrant grade
    │   ├── rentBuyMath.js               # 02: 30-yr amortization, Phantom Costs, 3-curve net worth & tipping point
    │   ├── carTransitMath.js            # 03: AAA 2026 car buckets, Mobility Wallet & analytical break-even miles
    │   ├── sandboxMath.js               # 04: 6x6 Manhattan-distance walkability, tax yield & urban physics alerts
    │   ├── screensSidewalksMath.js      # 05: 12-month weak ties, inner-circle depth, Filter Precision & Unplug Fragility
    │   ├── livingRoomMath.js            # 06: 2,455 sq ft room-utilization audit, shared living room & chore hours
    │   ├── orbitMath.js                 # 07: 7-day orbit porosity scoring & 3 low-friction swap simulations
    │   ├── parkingTaxMath.js            # 08: 4-acre land-split math, bundled rent surcharge, walk gap & heat spike
    │   ├── commuteTimeMath.js           # 09: 16-hr waking days stolen, dead vs. reclaimed time & True Effective Wage
    │   └── relocationMath.js            # 10: 5-yr cash/tax shift, moving/car friction, career optionality & social rebuild lag
    └── modules/
        ├── worthItGrader.js             # 01 UI + SVG Worth-It Quadrant
        ├── rentBuyInvest.js             # 02 UI + SVG 3-Line Net Worth Chart + Phantom Cost X-Ray
        ├── carVsTransit.js              # 03 UI + Mobility Wallet Bar + SVG Break-Even Curve
        ├── spatialSandbox.js            # 04 UI + Direct-Manipulation 6x6 Block Grid
        ├── screensVsSidewalks.js        # 05 UI + SVG 12-Month Trajectory + Social Constellation Rings
        ├── cityLivingRoom.js            # 06 UI + Clickable 2,455 sq ft House Blueprint + Shared City Room Toggles
        ├── orbitDiagnostic.js           # 07 UI + 7-Day Selector + SVG Concentric Orbit Radar + 3 Swap Cards
        ├── parkingTaxXray.js            # 08 UI + Live Morphing 2D 4-Acre Overhead District Map SVG
        ├── commuteTimeThief.js          # 09 UI + 365-Day Waking-Year Calendar Wall + Effective Wage Waterfall
        └── relocationSimulator.js       # 10 UI + 5-Yr Break-Even Trajectory SVG + 4-Pillar Stay-vs-Move Scorecard
```

### Privacy & Persistence
- Runs **100% locally in your browser** with zero APIs, zero servers, and zero logins.
- All edits persist privately under `localStorage` key `cgibsonlab_suite_ctx_place-ledger_v1`. Click **Reset** in the header anytime to restore factory late-2026 defaults.

---

## 4. Step-by-Step Instructions for All 3 Wings & 10 Modules

### Shared Shell Controls
1. **Shared Place Profile (`Edit Profile & Presets ▾`):** Pick one of 4 household presets (*DC Urban Pro*, *Growing Family*, *Quiet Remote Homebody*, *Two-Car Suburb Illusion*) or set your own income, adults, cities, and horizon. Every module updates immediately.
2. **3-Wing Switcher:** Switch seamlessly between **Wing 01 (01–03)**, **Wing 02 (04–08)**, and **Wing 03 Capstones (09–10)**, step sequentially with **Previous / Next**, or share any direct `?module=<slug>` link via **Copy Module Link**.

### Wing 01 · Money, Cars & City Math (01–03)
- **01 · Big City Worth-It Grader (`?module=worth-it-grader`):** Flip **Sticker Rent Only** vs. **Reveal Hidden Costs (H+T + Time)**, tune rents, car counts, commute hours, time valuation (`0%–100%`), and 10 priority sliders to see your **A+ to C** grade and SVG Quadrant pin.
- **02 · Rent vs. Buy vs. Invest (`?module=rent-buy-invest`):** Pick a city chip, slide your **Renter Discipline Rate (`0%–100%`)**, and compare the 3-curve net worth chart, Year-1 Phantom Cost X-Ray, and Discipline Tipping Point.
- **03 · Car vs. Transit Decoder (`?module=car-vs-transit`):** Choose a vehicle archetype, audit loan/depreciation vs. insurance/gas/parking, configure your **Mobility Allowance Wallet**, and check the **Paid-Off Used Car Break-Even Mileage**.

### Wing 02 · Space, Blocks & Belonging (04–08)
- **04 · 15-Minute Block Sandbox (`?module=spatial-sandbox`):** Pick a starter preset, choose one of 8 architectural brushes, and click or drag across the 6×6 block around **Your Front Door** to watch walkability, yards, quiet, parking ease, tax yield, and urban-physics warnings shift live.
- **05 · Screens vs. Sidewalks (`?module=screens-vs-sidewalks`):** Load one of 4 social presets, adjust weekly third-place visits, friend distance, online hours, and spontaneity, and inspect **Tuesday-Night Hang Odds**, **Unplug Fragility**, the **12-Month Trajectory Curve**, and **Social Constellation Rings**.
- **06 · City as Your Living Room (`?module=city-living-room`):** Click individual rooms on the **2,455 sq ft house floor plan** to mark daily used vs. idle space, toggle up to 5 walkable **Shared Neighborhood Rooms**, and compare **Cost per Actually Used Sq Ft** plus annual chore hours saved.
- **07 · Third-Place Orbit Diagnostic (`?module=orbit-diagnostic`):** Map your Monday–Sunday routine to measure **Orbit Porosity (0–100)** on the Concentric Orbit Radar, then toggle 3 low-friction weekly routine swaps to watch your orbit expand live.
- **08 · Hidden Parking Tax X-Ray (`?module=parking-tax-xray`):** Drag **Required Spaces / Apt** and **Retail / 1k SF**, swap parking construction type, or click **Apply 2026 Reform** and **Unbundle Parking** to watch a 4-acre district morph between asphalt and walkable storefronts.

### Wing 03 · Time & Relocation Capstones (09–10)
- **09 · Commute & Errand Time Thief (`?module=commute-time-thief`):**
  1. Tap a preset (*Suburban Car Commuter*, *Hybrid Metro / Walkable*, *100% Remote*, or *Super-Commuter Trap*) or dial your one-way commute minutes, in-office days, weekly car errands, monthly transport spend, travel mode, and reclaimable reading/exercise %.
  2. Inspect your **365-Day Waking Year Wall** (each terracotta square = one full 16-hour waking day stolen by traffic/car errands; each teal square = reclaimed reading/exercise time).
  3. Read the **Effective Hourly Wage Waterfall** to see how unpaid travel hours and transport bills compress your nominal after-tax hourly pay—plus the exact monthly rent premium that would break even.
  4. Click **Copy Audit** to copy your waking-day and wage summary.
- **10 · Relocation Reality Simulator (`?module=relocation-simulator`):**
  1. Pick one of 4 real-world test moves (*DC → North Dallas*, *NYC → Chicago*, *DC → Raleigh Family + Roots*, or *Sunbelt Suburb → DC Career Leap*)—or click **Sync Top Profile** to pull your exact Place A & Place B cities from the Shared Profile.
  2. Set any Origin City → Target City across all 20 curated U.S. benchmarks (each carrying real late-2026 state/local effective income tax rates and employer-density scores), expected salary change (`-20%` to `+30%`), horizon (`2–10 years`), remote portability, renter vs. home-sale move type, car-buying friction, and existing local roots (`0–100`).
  3. Read the **Stay vs. Move Break-Even Trajectory SVG** comparing Pure Cash & Tax Delta against Full Life-Adjusted Delta (factoring commute hours, career optionality, and the 12–24 month **Social Rebuild Lag**), alongside the **4-Pillar Executive Scorecard**.
  4. Click **Copy Executive Stay-vs-Move Brief** to export your full decision memo.

---

## 5. Key Jargon Decoded (30 Live Tooltips)
Hover or tap any dotted-underline term inside the workbench for a plain-English flashcard covering all 30 built-in terms: **H+T Index**, **Phantom Costs**, **Opportunity Cost**, **Depreciation**, **15-Minute City**, **Third Place**, **Weak Ties**, **Missing Middle**, **Renter Discipline**, **Amortization**, **Closing Friction**, **Tax Productivity**, **Serendipity Dividend**, **Break-Even Mileage**, **Surface Parking Tax**, **Effective Hourly Rate**, **Filter Precision**, **Unplug Fragility**, **Ambient Presence**, **Cost per Used Sq Ft**, **Shared Living Room**, **Orbit Porosity**, **Parking Minimums**, **Unbundled Parking**, **True Effective Wage**, **Dead-Time Tax**, **Moving Friction**, **State Tax Mirage**, **Career Optionality**, and **Social Rebuild Lag**.
