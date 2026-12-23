# DC Field, Nature & Weekend Guide — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/dc-field-weekend-guide/` (Clean shortcut: `https://cgibsonlab.com/dc-guide`)
**Track:** Track 03 • Smart Matchers & Discovery | **Modules Included:** 4

---

## 1. What This Workbench Is (Plain-English Overview)
Skip the tourist traps with a Metro-friendly DC neighborhood roulette, get an instant outdoor reset nudge, spot real local wildlife around you, and browse a native plant & ecology field guide.

Instead of asking visitors to click through 4 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Even people who live in Washington, DC fall into repeating the same three blocks—missing neighborhood gems, Rock Creek trails, and real urban biodiversity right outside.
- **How It Works:** Four local-first discovery guides inside one weekend companion: spin a neighborhood plan, pick a quick outdoor reset, check live local wildlife sightings, and identify native species.
- **Strategic Takeaway:** Blends open ecological APIs with genuine local taste to build useful, calm consumer utilities.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_dc-field-weekend-guide_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Weekend Plan Notes)
Click **Edit Context** to pin details across every tab:
- **Starting Neighborhood / Metro** (`e.g., Columbia Heights (Green Line)`)
- **Time Window** (`e.g., Saturday 10 AM – 3 PM`)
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
| 1 | **01 DC Roulette** | `Neighborhoods` | `/projects/dc-field-weekend-guide/?module=dc-weekend-roulette` | Pick a vibe, budget, and Metro line to spin up an opinionated Washington, DC neighborhood itinerary built around local parks, cafes, record shops, and good food. |
| 2 | **02 Touch Grass** | `Quick Reset` | `/projects/dc-field-weekend-guide/?module=touch-grass` | Need a real reset away from Slack and tabs? Generates a quick 20-minute screen-free walk or neighborhood mini-mission with a calm countdown timer. |
| 3 | **03 Local Wild** | `Live Nature` | `/projects/dc-field-weekend-guide/?module=local-wild` | Enter any U.S. ZIP code to pull recent real wildlife sightings around your neighborhood from iNaturalist and spin up a clean local nature story. |
| 4 | **04 Native Field Guide** | `Ecology` | `/projects/dc-field-weekend-guide/?module=native-field-guide` | Type your ZIP code to spot sneaky invasive ornamentals in your region and build a 3-plant native swap plan tailored to a sunny yard or shaded balcony. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
