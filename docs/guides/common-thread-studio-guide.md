# Common Thread Studio — DC Social Connection — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/common-thread-studio/` (Clean shortcut: `https://cgibsonlab.com/common-thread-studio`)
**Track:** Track 07 • Social & Human Experiments | **Modules Included:** 4

---

## 1. What This Workbench Is (Plain-English Overview)
Explore the entire Washington, DC speed-dating & social connection concept in one studio: consumer phone prototype, unit-economics blueprint, soft-75% pool simulator, and live Thursday-night host run-of-show.

Instead of asking visitors to click through 4 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Showing four separate cards for one product concept makes portfolio visitors wonder where to click first—and disconnects the business model from the live user experience.
- **How It Works:** Move seamlessly across Consumer App, Product Blueprint, Pool Simulator, and Live Host Pilot from one mode bar, with a synced Loom & Stitch / Golden Hour Patio theme switcher and a 1-click Pure App link for sending straight to friends.
- **Strategic Takeaway:** Demonstrates end-to-end product leadership—from market teardown and unit economics to matching math, consumer UX craft, and real-world event operations.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_common-thread-studio_v1` (zero servers, zero logins).

### Synced Theme Studio & Pure Consumer App Share Link
- Flip between **The Loom & Stitch** and **Golden Hour Patio** once in the top bar and watch all four modules sync via `localStorage.common_thread_theme`.
- Click **Copy Pure App Link** to copy a clean send-to-a-friend URL (`/projects/common-thread-app/?app=true&theme=...`) stripped of all portfolio framing.

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (DC Pilot Snapshot)
Click **Edit Context** to pin details across every tab:
- **DC Neighborhood** (`e.g., Dupont Circle or Logan Circle`)
- **Cohort Size** (`e.g., 16 or 24 guests`)
- **Target Pilot Night** (`e.g., Thursday 7:00 PM`)
- Click **Copy Context Summary** to copy your pinned details + active module name to your clipboard.
- Click **Clear** to reset the strip.

### Module Navigation & Workflow Controls
1. Click any tab in the top module bar to switch tools instantly (the URL automatically updates to `?module=<slug>`).
2. Click **Copy Module Link** in the header to share a deep-link pointing straight to your currently active tab.
3. Click **Open Active Standalone** if you want the current module full-screen in its own browser tab.
4. Use the **Previous / Next** buttons beneath the workbench stage to step sequentially through the full workflow.

### All 4 Modules Inside This Workbench
| # | Module Tab | Group | Direct Deep-Link | What It Does |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **01 Consumer App** | `Experience` | `/projects/common-thread-studio/?module=common-thread-app` | Send-to-a-friend consumer prototype in The Loom & Stitch and Golden Hour Patio themes: Thursday night planner, 14-question match quiz (with a visual art pick), live camera/photo vault, evening round cards, mystery clues, and working 72-hour match chat. |
| 2 | **02 Product & Economics** | `Strategy` | `/projects/common-thread-studio/?module=common-thread-blueprint` | Compare swipe apps, blind speed dating, and mystery dinner clubs side-by-side, step through a 5-stage phone wireframe and 4-layer human verification ladder, and stress-test real DC pilot profit math. |
| 3 | **03 Pool Simulator** | `Matching Math` | `/projects/common-thread-studio/?module=common-thread-simulator` | Take a 10-question forced-choice quiz with zero “right” answers, preview the peer-blind verification vault, watch soft-75% clustering beat random rooms across 16 or 24 DC seats, and test live 3-point date cards. |
| 4 | **04 Host Run-of-Show** | `Live Operations` | `/projects/common-thread-studio/?module=common-thread-pilot` | A working browser run-of-show companion for a 16-person DC test night: attendee intake & vault check-in, zero-repeat round-robin seating, live timer with 3-point phone cards, mystery clues, and morning-after Spark/Friend matching. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
