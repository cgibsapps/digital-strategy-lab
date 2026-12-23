# Flagship Workbench Shell (v2.0) — Plain-English System Guide

## 1. What This Upgrade Is (Plain-English Overview)
Every multi-module workbench on **cgibsonlab.com** (all 13 flagship suites housing 81 connected modules) runs on one shared shell: `/assets/lab-workbench.js`, `/assets/lab-workbench.css`, and `/assets/lab-workbench-registry.js`.

This v2.0 maintenance upgrade solves five UX friction points across the entire lab at once—without rewriting a single underlying module:
- **Clear "One Theme" Framing:** Visually fuses the part selector directly to the live tool stage so every workbench feels like one multi-room instrument rather than separate apps stapled together.
- **Unmistakable Part Selector:** Replaces passive-looking pill clouds with a labeled **`SWITCH PART · 1 of N`** tab rail, numbered part buttons (`01`, `02`, `03`), and clean wing filters for larger suites.
- **Auto-Open Skippable 3-Slide Tutorial:** Explains *why* the bench exists, *how* the parts connect (with clickable jump links), and *how* to use the controls on a visitor's first visit—memorized per suite in `localStorage` so it never repeats unless they tap **`? Tour`**.
- **Strict Word & Click Diet:** Compresses the workbench header, notes bar, and utility links into a single 48px bar (`← Lab`, Suite Title, collapsible `Notes`/`Notebook`, `? Tour`, and `⋯` More menu) and strips the 80+ module-chip clutter off homepage suite cards.
- **Mobile Scroll Relief:** Caps sticky phone navigation at `94px`, swaps wrapped pill clouds for a tap-to-open **Bottom Sheet picker**, compacts embedded tool spacing on phones, and adds an automatic floating **`Results ↓` / `Inputs ↑`** jump pill on tall modules.

---

## 2. Why It Works
- **Recognition Over Explanation:** Putting the "how and why" inside a 30-second skippable modal lets the actual workbench stay lean and interactive immediately after dismiss.
- **Single-Source Maintenance:** Because all 13 `/projects/<suite>/index.html` shells load the shared runtime, improving the shell upgrades all 13 workbenches and injects mobile compaction rules across all 81 embedded same-origin modules automatically.
- **Zero-Breakage Deep Links:** Every existing `?module=<slug>` URL, standalone `/projects/<slug>/` link, Human OS 8-artifact backup, Common Thread synced theme toggle, and Travel Rollcall Live handoff keeps working cleanly.

---

## 3. How It Works Under the Hood
- **`assets/lab-workbench-registry.js`:** Adds a structured `tour` object (`themeLabel`, `headline`, `why`, `tip`), a 1-line `shortTagline`, and crisp 6–8 word `hint` strings for every module across all 13 workbenches.
- **`assets/lab-workbench.js` (v2.0):**
  - Reads `document.body.dataset.suite` and looks up the suite in `window.LAB_WORKBENCH_REGISTRY`.
  - Streamlines `.wb-nav-inner` into the compact top bar, mounts `#wbCollapsibleDrawer` (Notes + Human OS JSON backup / Rollcall callout), and wires the `⋯` More menu.
  - Builds the unified `.wb-studio` container with desktop `SWITCH PART` tabs, optional wing filters (`All` + section buttons for 7+ module suites), and the sticky mobile switcher + `#wbBottomSheet` picker.
  - Mounts `#wbTourModal` and checks `localStorage['wb_tour_seen_<suiteId>_v1']` (plus `?tour=1` override).
  - Injects `#wb-embed-normalize` CSS into every same-origin module iframe—including `@media (max-width: 768px)` compaction rules, horizontal table scrolling, and auto-collapse of secondary `<details>` elements—and tracks scroll depth to toggle `#wbMobileJumpPill` (`Results ↓` ↔ `Inputs ↑`).
- **`assets/lab-workbench.css` (v2.0):** Hides legacy verbose `.wb-header` and `.tool-notes-drawer` blocks on workbench pages and styles the unified studio card, bottom sheet, tutorial modal, and mobile jump pill without breaking sticky positioning.
- **`index.html` & `styles.css`:** Removes `.module-chips` and duplicate `Guide` buttons from all 13 homepage `.suite-card` articles and tightens card descriptions to 1–2 scannable lines (preserving the live 85-module Quick-Jump search bar and full 7-track archive below).

---

## 4. Step-by-Step Instructions for Every Element
1. **First-Visit Skippable Tour (`#wbTourModal`):**
   - Opens automatically the first time someone visits a workbench.
   - **Slide 1 (Why This Bench Exists):** Explains the single connecting theme in plain English.
   - **Slide 2 (How the Parts Fit Together):** Lists every numbered part grouped by section; clicking any part jumps straight to it and closes the tour.
   - **Slide 3 (How to Use It):** Summarizes switching parts, optional Notes, and `? Tour`.
   - Tap **`Skip Tour ×`** (top-right), **`Skip Tour`** (bottom-left), click outside, or press **`Esc`** at any time to dismiss permanently for that workbench.
2. **Compact Top Bar:**
   - **`← Lab`** returns to the homepage.
   - **`Notes` / `Trip Notes` / `Notebook 0/8`** toggles the optional browser-local context drawer (and Human OS 1-click JSON export/import). A warm dot appears whenever notes are saved.
   - **`Loom | Golden`** (Common Thread Studio only) switches the visual theme live across all 4 parts.
   - **`? Tour`** replays the 3-slide tutorial anytime.
   - **`⋯` More Menu** holds **`Copy Direct Part Link`**, **`Open Active Part Standalone ↗`**, suite-specific shortcuts (**Rollcall Live**, **Pure Consumer App**), **`Read Full Written Guide ↗`**, and **`Replay Workbench Tour`**.
3. **Desktop Part Selector (`SWITCH PART · X of Y`):**
   - On 7–12 module suites, click any wing button (e.g., `Account Health`, `Pod & Traffic`, `Playbooks & Escalations`) or `All` to filter tabs cleanly.
   - Click any numbered tab (`01`, `02`, ...) or use Left/Right arrow keys to switch parts while keeping every other part's inputs alive in memory.
4. **Mobile Sticky Switcher & Jump Pill (`≤ 768px`):**
   - Tap **`‹`** or **`›`** to step through parts sequentially.
   - Tap the center pill (**`02/09 · Stampbook Atlas ▾`**) to open the grouped **Bottom Sheet** picker.
   - On tall calculator/simulator screens, tap the floating bottom-right **`Results ↓`** pill to jump straight to your output—and **`Inputs ↑`** to jump straight back to the controls.

---

## 5. Key Terms Decoded
- **`localStorage`:** Private storage built directly into your browser. Used here to remember that you've already seen a workbench tour (`wb_tour_seen_<suite>_v1`) and to keep your optional Notes private with zero accounts or servers.
- **Keep-Alive Tab Mounting:** Instead of destroying a tool when you switch to another part of a workbench, the shell keeps its frame alive in memory so your sliders, notes, and results are still waiting when you click back.
- **Bottom Sheet:** A mobile-native drawer that slides up from the bottom thumb zone so you can scan and pick from 4–12 modules without scrolling past a giant wall of wrapped buttons.
