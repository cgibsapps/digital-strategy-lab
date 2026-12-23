# Sports Reality & Probability Lab — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/sports-reality-lab/` (Clean shortcut: `https://cgibsonlab.com/sports-lab`)
**Track:** Track 02 • Honest Money, Odds & Deals | **Modules Included:** 5

---

## 1. What This Workbench Is (Plain-English Overview)
Strip the house cut off live betting odds, simulate 100 parlay tickets, calculate when tanking beats a wild-card chase, model pro-athlete career variance, dissect fluke game narratives, and match yourself to a global sport.

Instead of asking visitors to click through 5 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Sports coverage is flooded with hot takes and flashy parlay promos that hide basic probability, sample-size noise, and sportsbook margin.
- **How It Works:** Five plain-English public sports explainers and simulators in one lab—including live odds math, Monte Carlo ticket runs, and interactive fandom tools.
- **Strategic Takeaway:** Turns complex probability and sports analytics into fast, honest interactive stories anyone can play with in 30 seconds.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_sports-reality-lab_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Active Team / Matchup Notes)
Click **Edit Context** to pin details across every tab:
- **Team / League Focus** (`e.g., Washington Commanders or NBA`)
- **Debate to Test** (`e.g., Should we tank or push for the 7-seed?`)
- Click **Copy Context Summary** to copy your pinned details + active module name to your clipboard.
- Click **Clear** to reset the strip.

### Module Navigation & Workflow Controls
1. Click any tab in the top module bar to switch tools instantly (the URL automatically updates to `?module=<slug>`).
2. Click **Copy Module Link** in the header to share a deep-link pointing straight to your currently active tab.
3. Click **Open Active Standalone** if you want the current module full-screen in its own browser tab.
4. Use the **Previous / Next** buttons beneath the workbench stage to step sequentially through the full workflow.

### All 5 Modules Inside This Workbench
| # | Module Tab | Group | Direct Deep-Link | What It Does |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **Odds & Parlay Lab** | `Probability` | `/projects/sports-reality-lab/?module=odds-reality-lab` | Decode American betting lines (-2000 to +2000), strip the house cut off live games, stack up to 25 parlay legs, and run 100 simulated tickets to see how fast longshot parlays hit lottery odds. |
| 2 | **Playoff vs. Tank** | `Team Strategy` | `/projects/sports-reality-lab/?module=playoff-tank-calculator` | Pulls live standings across NFL, NBA, NHL, MLB, WNBA, MLS, and NWSL to test whether your team should push for a wild card or start eyeing draft lottery odds. |
| 3 | **Pro Athlete Sim** | `Variance` | `/projects/sports-reality-lab/?module=pro-athlete-simulator` | Compare the real funnel from youth travel leagues to a pro roster across seven sports, factoring in family costs, injury risk, and career length. |
| 4 | **Fluke Explainer** | `Variance` | `/projects/sports-reality-lab/?module=refs-rain-hamstrings` | We all blame the refs and the weather when our team loses. Guess how much each factor swings real game outcomes, then compare your gut instinct against the actual numbers. |
| 5 | **Global Sports Match** | `Fandom` | `/projects/sports-reality-lab/?module=global-sports-matcher` | Not sure which sport fits your attention span or sense of drama? Answer four quick questions to match with a global sport and learn its backstory in 60 seconds. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
