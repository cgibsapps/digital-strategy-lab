# B2B Growth & Executive Strategy Workbench — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/growth-strategy-workbench/` (Clean shortcut: `https://cgibsonlab.com/growth-workbench`)
**Track:** Track 02 • Honest Money, Odds & Deals | **Modules Included:** 6

---

## 1. What This Workbench Is (Plain-English Overview)
Model LTV:CAC payback, blueprint 90-day phases, design demand generation programs, multiply flagship assets across channels, simulate mid-year budget pivots, and translate channel metrics into CFO-ready QBRs.

Instead of asking visitors to click through 6 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Growth decks often fall apart because acquisition math, campaign execution, mid-year pivots, and executive reporting live in separate templates that disagree with each other.
- **How It Works:** Pin one client or business unit in the shared context bar and walk straight from unit economics through campaign architecture, pivot stress-testing, and quarterly executive translation.
- **Strategic Takeaway:** Demonstrates commercial fluency—translating marketing activity into unit economics, payback windows, and board-level tradeoffs.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_growth-strategy-workbench_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Client / Business Unit Context)
Click **Edit Context** to pin details across every tab:
- **Client / Company** (`e.g., Northstar SaaS`)
- **Avg Deal Size / ACV** (`e.g., $24,000/yr`)
- **Planning Window** (`e.g., Q1–Q2 2027`)
- Click **Copy Context Summary** to copy your pinned details + active module name to your clipboard.
- Click **Clear** to reset the strip.

### Module Navigation & Workflow Controls
1. Click any tab in the top module bar to switch tools instantly (the URL automatically updates to `?module=<slug>`).
2. Click **Copy Module Link** in the header to share a deep-link pointing straight to your currently active tab.
3. Click **Open Active Standalone** if you want the current module full-screen in its own browser tab.
4. Use the **Previous / Next** buttons beneath the workbench stage to step sequentially through the full workflow.

### All 6 Modules Inside This Workbench
| # | Module Tab | Group | Direct Deep-Link | What It Does |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **01 LTV:CAC Modeler** | `Unit Math` | `/projects/growth-strategy-workbench/?module=ltv-cac-modeler` | Connect monthly content budgets to qualified pipeline, payback windows, and customer lifetime value so marketing plans speak the same math as finance. |
| 2 | **02 90-Day Blueprint** | `Roadmap` | `/projects/growth-strategy-workbench/?module=project-phase-blueprint` | Lay out realistic Month 1, 2, and 3 milestones for a new client or team initiative without overpromising week-one miracles. |
| 3 | **03 Demand Architect** | `Campaigns` | `/projects/growth-strategy-workbench/?module=customer-gen-architect` | Build a focused campaign brief around real buyer questions instead of gated whitepapers nobody wants to fill out a form for. |
| 4 | **04 Channel Multiplier** | `Campaigns` | `/projects/growth-strategy-workbench/?module=cross-channel-multiplier` | Take one strong piece of original research or storytelling and map how it cleanly adapts across web, newsletter, LinkedIn, video, and partner channels. |
| 5 | **05 Pivot Simulator** | `Adaptation` | `/projects/growth-strategy-workbench/?module=strategy-pivot-simulator` | Rebalance team hours mid-quarter when priorities shift, showing clearly what speeds up and what pauses. |
| 6 | **06 QBR Translator** | `Executive` | `/projects/growth-strategy-workbench/?module=qbr-translator` | Skip the 40-slide traffic dump. Plug in quarterly campaign numbers to frame what worked, what stalled, and what changes next in plain language executives care about. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
