# Rollcall & Smart Travel Command Suite — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/travel-command-suite/` (Clean shortcut: `https://cgibsonlab.com/travel-suite`)
**Track:** Track 04 • Planners & Utilities | **Modules Included:** 9

---

## 1. What This Workbench Is (Plain-English Overview)
Plan where to go, audit whether a deal is real, compare fly vs. drive, decode foreign fees, map layovers & jet lag, and stress-test a full group trip in one place.

Instead of asking visitors to click through 9 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Planning a real trip usually takes nine open browser tabs—weather averages in one, currency fees in another, flight connections in a third, and group room splits in a messy spreadsheet.
- **How It Works:** Switch across all nine travel modules inside one shared trip shell. Your trip name, destination, dates, and group size stay pinned in the Shared Trip Context bar while every tool keeps its state live as you jump between tabs.
- **Strategic Takeaway:** Shows how nine single-purpose consumer utilities combine into one coherent travel workflow—while preserving a clean privacy boundary between the zero-PII Rollcall Sandbox and live friend-trip hosting in Rollcall Live.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_travel-command-suite_v1` (zero servers, zero logins).

### Privacy Boundary With Rollcall Live (v2)
- Every module inside this workbench runs 100% locally in your browser with zero personally identifiable information (PII).
- When you are ready to coordinate a real friend trip with PINs and Cloudflare D1 sync, click **Launch Rollcall Live (v2)** in the top banner to open `/projects/rollcall-live/`.

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Shared Trip Context)
Click **Edit Context** to pin details across every tab:
- **Trip Name** (`e.g., OBX Labor Day or Lisbon Spring`)
- **Destination / Route** (`e.g., DCA -> LIS or Outer Banks, NC`)
- **Target Dates** (`e.g., Oct 8–14`)
- **Travelers** (`e.g., 2 adults or 10 friends`)
- Click **Copy Context Summary** to copy your pinned details + active module name to your clipboard.
- Click **Clear** to reset the strip.

### Module Navigation & Workflow Controls
1. Click any tab in the top module bar to switch tools instantly (the URL automatically updates to `?module=<slug>`).
2. Click **Copy Module Link** in the header to share a deep-link pointing straight to your currently active tab.
3. Click **Open Active Standalone** if you want the current module full-screen in its own browser tab.
4. Use the **Previous / Next** buttons beneath the workbench stage to step sequentially through the full workflow.

### All 9 Modules Inside This Workbench
| # | Module Tab | Group | Direct Deep-Link | What It Does |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Rollcall Sandbox** | `Group Hosting` | `/projects/travel-command-suite/?module=rollcall-sandbox` | Test 6 adaptive group-trip modes with anonymized rosters (Person 1–24, Kid 1–5): weighted room equity, solo-fronted house payback, cancel-out risk buffer, greedy debt simplifier, and airport carpool pods. |
| 2 | **Stampbook Atlas** | `Where & When` | `/projects/travel-command-suite/?module=stampbook` | Check off a destination once and watch it ripple across 195 countries, 7 Natural, New & Ancient Wonders, 63 US National Parks, 50 US states, Australia, and Seven Summits—plus Private & Public (“User-Created”) lists and a Where Next? recommender. |
| 3 | **Destination Dupes** | `Where & When` | `/projects/travel-command-suite/?module=destination-dupe-matcher` | Pick up to four travel vibes across 60 under-the-radar cities on all 6 livable continents that deliver the magic of famous tourist traps at 25–50% lower cost. |
| 4 | **Shoulder Season** | `Where & When` | `/projects/travel-command-suite/?module=shoulder-season-finder` | Type any city or island on Earth (or browse 36 curated classics and niche gems across all 6 continents) to pull real 12-month climate history and spot the best off-peak months. |
| 5 | **Deal Auditor** | `Cost & Money` | `/projects/travel-command-suite/?module=travel-deal-auditor` | Grade airline and hotel points redemptions in cents per point, or strip resort fees, parking, and carry-on charges off two listings to see which one is truly cheaper. |
| 6 | **Money & FX** | `Cost & Money` | `/projects/travel-command-suite/?module=travel-money-decoder` | Pulls live daily exchange rates across 20 currencies to show how much you lose clicking “Pay in USD” at foreign card readers, alongside clear local tipping and tax rules. |
| 7 | **Fly vs. Drive** | `Getting There` | `/projects/travel-command-suite/?module=door-to-door-calc` | Type any two real cities on Earth to compare true door-to-door time, group cost, and carbon footprint (including EV vs. Gas/Diesel and local metro links), plus 2 cool road-trip stops when driving wins. |
| 8 | **Layover Buffer** | `Getting There` | `/projects/travel-command-suite/?module=layover-buffer-calc` | Enter your real landing and departure times across 26 global hubs (or a custom airport) to get exact return-train cutoffs, a 1-stop city mission, and offline .ics alarms. |
| 9 | **Jet Lag Planner** | `Getting There` | `/projects/travel-command-suite/?module=jet-lag-planner` | Plug in your flight time zones, departure date, and bedtime to get a 5-day sunlight, caffeine, and sleep schedule, then download a real .ics file straight into your phone calendar. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
