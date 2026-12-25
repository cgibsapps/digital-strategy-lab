# "How It's Built" Blueprint Drawer, Live Element X-Ray & High-School Jargon Tooltips (v2.0)

Every project, multi-module workbench, standalone tool, private engine, and the homepage on **cgibsonlab.com** now includes an integrated, plain-English learning system designed so non-programmers, non-mathematicians, non-scientists, and curious high schoolers can understand—and duplicate—every moving piece.

---

## 1. The Four Zero-Clutter Learning Layers

1. **Compact `? Tour` (Workbenches):** 30-second 3-slide orientation on what a multi-module workbench is for.
2. **In-App `How It's Built` Blueprint Drawer:** One button in every workbench top bar (and a sleek floating pill on standalone/private pages) opens a 5-tab plain-English guide synced live to the active module:
   * **Tab 1 — Big Picture:** Everyday explanation, real-world analogy, and a 3-part Ingredients List (Built-In Fact Tables, Live Free Feeds vs. Offline, Privacy & Where Your Work Lives).
   * **Tab 2 — How the Brain Works:** Numbered plain-English logic (`Input → Rule → Output`), Grade-9 math translations, and a Worked Example with real numbers.
   * **Tab 3 — Every Element:** Directory of every slider, dropdown, toggle, button, table, and chart—explaining what it does, what happens behind the scenes, and how to build it yourself.
   * **Tab 4 — Build It Yourself:** Plain-English File Map, Step-by-Step Build Recipe from a blank folder, No-Code/Spreadsheet mental model, and a 1-click **Copy Complete Build Blueprint** button.
   * **Tab 5 — Jargon Decoded:** Auto-generated flashcards for every specialized word found in that module.
3. **Live Element X-Ray Mode:** Clicking **Launch Live Element X-Ray on Page** (or the floating **X-Ray** pill) places numbered orange badges (`1`, `2`, `3`...) directly over the live interactive sliders, toggles, dropdowns, buttons, tables, and charts on the screen—including dynamically JS-rendered controls inside same-origin workbench iframes. Clicking any badge opens a plain-English card explaining that exact element without triggering the button underneath. Press `Esc` or click **Exit X-Ray** to return to normal use.
4. **High-School Jargon Tooltip Engine v2.0 (265 Terms):** Upgraded `assets/lab-jargon-tooltips.js` preserves all 176 domain terms and adds 89 everyday Web, Math, Logic, Science, Systems, and Business terms with a **"Think of it like..."** analogy inside every hover/tap popover—running automatically inside live tools, the Blueprint Drawer, and X-Ray popups.

## 2. How It Works Under the Hood (Centralized Zero-Bloat Architecture)

* **`assets/lab-blueprint-drawer.js` + `.css`:** Renders the slide-over 5-tab reader, fetches `/docs/blueprints/<slug>.json`, and runs the same-origin Live Element X-Ray highlighter.
* **`assets/lab-jargon-tooltips.js` v2.0 + `.css`:** Annotates all 265 terms automatically via `MutationObserver`, exposes `window.CGIBSONLAB_JARGON`, and auto-mounts the Blueprint Drawer on standalone pages while staying cleanly hidden on `?embed=true` workbench iframes and `?app=true` friend-share pure apps.
* **`assets/lab-workbench.js` + `.css`:** Adds the `How It's Built` top-bar button, `⋯` menu entries, and `window.LAB_WORKBENCH_API` bridge so switching `?module=` tabs keeps the Blueprint Drawer and iframe Element X-Ray 100% synced across all 15 workbenches.
* **`docs/blueprints/<slug>.json` (118 files):** One human-readable JSON blueprint per workbench (15), public module/standalone (100), private engine (2), and the lab homepage (`_lab-home`).
