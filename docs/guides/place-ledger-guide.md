# The Place Ledger — Detailed Project Guide & Step-by-Step User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/place-ledger/` (Clean shortcuts: `https://cgibsonlab.com/places` · `https://cgibsonlab.com/place-ledger`)  
**Domain:** Housing, Urbanism & Physical Space | **Sprint 1 Modules:** 4 Flagship Tools (Wing 01)

---

## 1. What The Place Ledger Is (Plain-English Overview)
**The Place Ledger** is a 100% browser-side decision workbench that strips away sticker-price illusions when choosing where and how to live.

Most online cost-of-living calculators only compare rent and groceries—making a walkable city like Washington, DC, Chicago, or New York look wildly overpriced next to a lower-cost car-dependent suburb or small town. The Place Ledger puts all four real currencies on the same balance sheet:
1. **Total Cash (H+T):** Housing plus true vehicle ownership (depreciation, insurance, fuel, repairs, parking) or transit/rideshare costs.
2. **Waking Life-Hours:** Unpaid highway commuting and car errands contrasted with active walking or readable transit time.
3. **Physical Space:** Private yards, garages, and quiet streets versus human-scale walkable blocks.
4. **Access & Social Serendipity:** Walkable restaurants, live music, career collisions, and accidental Tuesday-night friend run-ins.

### The Core "Aha" Moment
Land on **Module 01 (Big City Worth-It Grader)** and flip the hero toggle between **Sticker Rent Only** and **Reveal Hidden Costs (H+T + Time)**. Watch a "$900/month cheaper" suburban move shrink—or flip into a net loss—once AAA's late-2026 average vehicle cost ($1,072/month for a new car, or ~$520/month for a paid-off used car) and weekly driving hours hit the scale. Then try the **Growing Family** or **Quiet Remote Homebody** presets in the top bar to see the engine honestly award the lower-COL town an **A** when space and quiet genuinely match your life.

---

## 2. Why It Works
- **The Real-World Friction:** People routinely make six-figure housing and relocation choices off a single headline number ("rent is $800 cheaper there" or "renting is throwing money away") while overlooking silent five-figure drags like car depreciation, mortgage interest amortization, selling commissions, and daily windshield isolation.
- **Honest Math Guardrails (Zero Dogma):**
  - *Honest Counter-Cases Built In:* Two of the four top-bar presets (*Growing Family* and *Quiet Remote Homebody*) deliberately show scenarios where a suburb or small town wins mathematically and emotionally.
  - *Behavioral Candor in Rent vs. Buy:* Instead of assuming every renter robotically invests 100% of their monthly savings, Module 02 adds a **Renter Discipline Rate** slider (0%–100%) and calculates the exact tipping point where buying's "forced savings" beats lifestyle creep.
  - *Break-Even Mileage Honesty:* Module 03 calculates the exact weekly driving distance (~85–120 miles/week depending on parking) where owning a paid-off used car genuinely beats rideshare and weekend rentals.
  - *Physical Trade-Offs in the 15-Minute Sandbox:* Module 04 forces real urban physics—adding corner cafés without nearby density triggers a **Foot-Traffic Deficit** warning, and achieving 85%+ walkability transparently tightens street parking.
- **Strategic Takeaway:** Proves systems modeling, behavioral choice design, and direct-manipulation spatial interaction—turning a polarized cultural debate into a calm, self-directed life-math workbench.

---

## 3. How It Works Under the Hood
### File Architecture
```text
projects/place-ledger/
├── index.html                        # Workbench Shell, Shared Place Profile drawer, 4-tab rail, ? Tour
├── styles.css                        # Editorial Architectural Field-Ledger theme
├── data/
│   ├── placeBenchmarks.js            # 12 walkable cities, 8 car-dependent areas, 4 household presets, late-2026 constants
│   └── jargonAdditions.json          # 16 plain-English glossary definitions (title, plain, why, analogy)
└── js/
    ├── main.js                       # Shell bootstrap, ?module= routing, ?embed=true, Shared Profile sync
    ├── state.js                      # Persistent PlaceProfile + module state in localStorage
    ├── utils/
    │   ├── formatters.js             # Currency/percent formatters, after-tax hourly estimator, clipboard toast
    │   ├── worthItMath.js            # Module 01: H+T cash, commute valuation, weighted fit score & quadrant grade
    │   ├── rentBuyMath.js            # Module 02: 30-yr amortization, Phantom Costs, 3-curve net worth & tipping point
    │   ├── carTransitMath.js         # Module 03: AAA 2026 vehicle buckets, Mobility Wallet & break-even mileage curve
    │   └── sandboxMath.js            # Module 04: 6x6 Manhattan-distance walkability, tax yield & physics guardrails
    ├── modules/
    │   ├── worthItGrader.js          # Module 01 live DOM + SVG Worth-It Quadrant + stacked cost bars
    │   ├── rentBuyInvest.js          # Module 02 live DOM + SVG 3-line Net Worth chart + Phantom Cost X-Ray
    │   ├── carVsTransit.js           # Module 03 live DOM + Mobility Wallet bar + SVG Break-Even Mileage chart
    │   └── spatialSandbox.js         # Module 04 live 6x6 click/drag canvas + custom SVG tile icons + live gauges
    └── components/
        └── tooltipFallback.js        # Standalone jargon popover fallback if global site tooltip script is absent
```

### Core Math & Scoring Logic
- **After-Tax Hourly Wage (`formatters.js`):** Estimates blended federal/FICA/state taxes (20%–34% scaled smoothly by gross income) divided by `2,000 * adults` working hours per year.
- **Worth-It Grader (`worthItMath.js`):** Sums Housing + Car Cash (adjusted for local insurance multiplier and city parking) + Transit/Rideshare for pure Cash H+T. Adds weekly commute hours valued at your chosen `0%–100%` wage slider (with walkable/transit commutes discounted 35% for active/readable time) plus event/airport friction. Plots `trueNetDelta` against weighted `fitAdvantageCity` on a 4-quadrant SVG matrix.
- **Rent vs. Buy (`rentBuyMath.js`):** Runs a month-by-month 30-year mortgage amortization alongside home appreciation, property tax, HOA escalation (3%/yr), maintenance, PMI (when LTV > 80%), and 3% buy / 7% sell closing friction. Compares against a renter investing the exact upfront cash (down payment + closing costs) plus `100%` or `renterDisciplinePct%` of each month's cash savings into an index fund—and runs a 14-step binary search to find the exact Discipline Tipping Point.
- **Car vs. Transit (`carTransitMath.js`):** Separates fixed ownership costs (depreciation/loan, insurance, parking, registration, base maintenance) from variable per-mile costs (fuel + wear) to plot monthly spend across 0–360 weekly miles and solve analytically for the paid-off used-car break-even threshold.
- **15-Minute Sandbox (`sandboxMath.js`):** Scores every cell in the 6×6 grid by its Manhattan block distance from **Your Front Door** (center index 14), weighting closer shops, transit, and parks higher while penalizing surface parking and strip malls for land waste, walk gaps, and summer heat.

### Storage & Privacy Boundary
- Runs **100% offline in your browser** using zero APIs, zero servers, and zero logins.
- Your edits save locally under browser `localStorage` key `cgibsonlab_suite_ctx_place-ledger_v1`. Click **Reset** in the top-right header at any time to restore factory 2026 baselines.

---

## 4. Step-by-Step Instructions for Every Segment & Element

### Top Header & Shared Place Profile Bar
1. **Quick Tour (`? Quick Tour`):** Opens a skippable 3-slide orientation explaining the hidden-cost flip, shared profile sync, and honest counter-cases.
2. **Copy Module Link:** Copies a direct deep-link (`?module=worth-it-grader`, `?module=rent-buy-invest`, `?module=car-vs-transit`, or `?module=spatial-sandbox`) straight to your clipboard.
3. **Reset:** Clears custom slider adjustments and restores late-2026 default benchmarks.
4. **Shared Place Profile (`Edit Profile & Presets ▾`):**
   - Click any of the **4 Household Presets** (*DC Urban Pro*, *Growing Family*, *Quiet Remote Homebody*, or *Two-Car Suburb Illusion*) to update all four modules simultaneously.
   - Or manually adjust **Annual Household Income**, **Adults in Household (1 vs. 2)**, **Walkable City (Place A)**, **Car-Dependent Area (Place B)**, and **Planning Horizon (3–20 years)**.

### Module 01 · The Big City Worth-It Grader
1. **Sticker Rent Only vs. Reveal Hidden Costs Switch:** Click back and forth at the top right to see the "cheap move" sticker gap transform once cars, transit, commute time, and drive friction are layered in.
2. **Hero Verdict Banner & SVG Quadrant:** Inspect your letter grade (`A+` through `C`), named quadrant (*Urban Bargain*, *Earned Urban Premium*, *Lower-COL / Suburb Win*, etc.), and live pin position on the Cost vs. Life-Fit scatter plot.
3. **Column A (Wallet & Time Audit):** Switch Place A or Place B cities, adjust monthly housing, select car counts (`0 Cars` through `2 New Cars`), tune transit/rideshare and weekly commute hours, and slide the **Commute Time Valuation (0%–100%)** dial (set to `0%` for pure cash-only H+T math).
4. **Column B (What Energizes Your Week):** Rate 6 urban-access drivers and 4 space/quiet drivers from `1` (Meh) to `5` (Essential). Watch the Life-Fit score and quadrant pin move live.
5. **Copy My Place Verdict:** Exports a crisp plain-English summary of your numbers and verdict to your clipboard.

### Module 02 · Rent vs. Buy vs. Invest
1. **City Preset Chips:** Tap *Washington, DC*, *New York City*, *San Francisco*, *Chicago*, *Austin*, *Philadelphia*, or *Pittsburgh* to load late-2026 realistic median prices, rents, taxes, and HOA fees.
2. **Behavioral Candor Slider (Renter Discipline Rate):** Drag between `0%` and `100%` to set what share of monthly rent savings you will realistically invest in an index fund. Watch the amber dashed line move relative to the terracotta Buy line and check the **Discipline Tipping Point** callout below the chart.
3. **Assumptions Grid:** Fine-tune Home Price, Comparable Rent, Down Payment %, Mortgage Rate, Property Tax, HOA, Maintenance %, Appreciation, Rent Growth, and Index Return.
4. **Year-1 "Throwing Money Away" X-Ray:** Compare the owner's unrecoverable monthly burn (Interest + Property Tax + Insurance + HOA + Maintenance + Down-Payment Opportunity Cost) directly against monthly rent.
5. **Copy Rent vs. Buy Brief:** Copies your full horizon comparison and verdict.

### Module 03 · True Car vs. Transit / Rideshare Decoder
1. **Vehicle Archetype Chips:** Load *Avg New Car (AAA 2026)*, *Paid-Off Used Sedan*, *New Large SUV/Truck*, or *Two-Car Suburban Household*.
2. **Side A (Real Monthly Car Drain):** Adjust Loan/Depreciation, Auto Insurance, Weekly Miles, MPG, Maintenance, Parking, and Registration/Tolls. Inspect the horizontal percentage breakdown to see why depreciation and insurance—not gas—dominate.
3. **Side B (Mobility Allowance Wallet):** Dial in your replacement mix—Unlimited Transit Pass, Monthly Uber/Lyft Rides, Weekend Rental Days/Year, Regional Rail Trips/Year, and E-Bike upkeep. The stacked wallet bar shows how much cash stays unspent every month and what it compounds to over 10 years at 7.5%.
4. **Break-Even Mileage Curve:** Read the vertical `You (X mi/wk)` line against the three curves to see the exact weekly mileage where a paid-off used car crosses below rideshare + transit.

### Module 04 · 15-Minute Neighborhood Trade-Off Sandbox
1. **Neighborhood Presets:** Load *Adams Morgan / Streetcar Block*, *Auto-Centric Sunbelt Suburb*, *Balanced Missing-Middle*, or *Clean Slate (All Yards)*.
2. **Tile Brush Palette:** Choose from 8 architectural tiles (*Rowhouse*, *4-Over-1 Mid-Rise*, *Corner Café*, *Transit Stop*, *Pocket Park*, *Single-Family Yard*, *Surface Parking Lot*, or *Big-Box Strip*).
3. **Direct-Manipulation 6×6 Grid:** Click—or click and drag—across any square surrounding **Your Front Door** (locked center tile) to redesign the 15-minute walk radius. Read the **Tile Inspector** below the grid for each tile's exact physical trade-off.
4. **Live Urban Physics Meters & Reality Checks:** Watch Walkable Errands %, Avg Errand Minutes, Private Space, Vitality, Quiet, Parking Ease, Tax Productivity, and Estimated Monthly Transport Cost recalculate live—and trigger honest guardrail alerts like *Foot-Traffic Deficit* or *Tight Street Parking*.
5. **Copy Snapshot:** Exports your custom neighborhood stats to clipboard.

---

## 5. Key Jargon Decoded
Hover or tap any dotted-underline term inside the app to read its interactive flashcard:
- **H+T Index (Housing + Transportation):** Rent or mortgage combined with real car/transit costs—the honest total cost of living in a location.
- **Phantom Costs:** Monthly homeownership expenses that build zero equity (interest, property tax, HOA, insurance, maintenance, and down-payment opportunity cost).
- **Renter Discipline Rate:** The percentage of monthly cash saved by renting that you genuinely invest rather than spend.
- **Amortization:** How each fixed mortgage payment splits between interest and equity—heavily weighted toward bank interest in the first 7–10 years.
- **Closing Friction:** The ~9%–11% round-trip cost of buying (2%–4%) and later selling (6%–8%) a home.
- **Vehicle Depreciation:** The silent yearly drop in a vehicle's resale value—usually the largest hidden expense of car ownership.
- **Break-Even Mileage:** The weekly driving distance where owning a modest used car becomes cheaper than transit, rideshare, and rentals.
- **15-Minute Neighborhood:** A block geometry where daily errands, green space, and social life sit within a 15-minute walk or bike ride.
- **Missing Middle Housing:** Human-scale rowhouses, duplexes, and small apartments bridging single-family yards and tall towers.
- **Third Place & Weak Ties:** Everyday neighborhood hangouts (cafés, parks, pubs) and casual local acquaintances that generate effortless belonging.
- **Tax Productivity:** How much municipal tax value a block produces per acre to fund sidewalks, parks, libraries, and services.
