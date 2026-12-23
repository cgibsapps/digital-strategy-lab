# Human Operating System Workbench — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/human-os-workbench/` (Clean shortcut: `https://cgibsonlab.com/human-os-workbench`)
**Track:** Track 07 • Social & Human Experiments | **Modules Included:** 8

---

## 1. What This Workbench Is (Plain-English Overview)
Audit your decade, practice staying calm in heated moments, rewire fixed self-talk, design identity-affirming home habits, curate a clickbait-free learning diet, and run a weekly family seminar.

Instead of asking visitors to click through 8 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Personal growth insights from great books fade fast when each exercise lives in a separate notebook or isolated web page with no unified household record.
- **How It Works:** All eight Human OS modules now share one unified workbench with a live 8-artifact completion meter that reads your browser storage directly—plus 1-click JSON export and restore so you can back up your entire household notebook safely.
- **Strategic Takeaway:** Turns eight thoughtful behavioral tools into one cohesive personal operating system with zero cloud accounts, zero tracking, and portable user-owned backups.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_human-os-workbench_v1` (zero servers, zero logins).

### Built-In Household Values Notebook Sync
- Reads all 8 Human OS browser storage keys automatically (`humanos_ordinary_tuesday_v1`, `humanos_consultant_scripts_v1`, `humanos_praise_sheet_v1`, `humanos_stimulus_gap_v1`, `humanos_gardener_v1`, `humanos_home_cue_v1`, `humanos_learning_diet_v1`, `humanos_monday_seminar_v1`).
- Displays a live `X of 8 Artifacts Saved` meter and green checkmarks on completed tabs.
- Includes 1-click **Export Household Backup (.json)** and **Import Backup** so your data stays 100% private and portable.

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Household Focus Banner)
Click **Edit Context** to pin details across every tab:
- **Household / Name** (`e.g., Gibson Household`)
- **Season Theme** (`e.g., Calm mornings & curious evenings`)
- **Weekly Seminar Slot** (`e.g., Monday 7:30 PM`)
- Click **Copy Context Summary** to copy your pinned details + active module name to your clipboard.
- Click **Clear** to reset the strip.

### Module Navigation & Workflow Controls
1. Click any tab in the top module bar to switch tools instantly (the URL automatically updates to `?module=<slug>`).
2. Click **Copy Module Link** in the header to share a deep-link pointing straight to your currently active tab.
3. Click **Open Active Standalone** if you want the current module full-screen in its own browser tab.
4. Use the **Previous / Next** buttons beneath the workbench stage to step sequentially through the full workflow.

### All 8 Modules Inside This Workbench
| # | Module Tab | Group | Direct Deep-Link | What It Does |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **01 Tuesday Architect** | `Vision & Habits` | `/projects/human-os-workbench/?module=ordinary-tuesday-architect` | Score 8 life domains on a live radar chart to detect your single Lead Domino, script an aligned 2036 everyday Tuesday, run a Chaos Week 50% Rule stress test, and export a recurring Sunday Pivot .ics calendar block. |
| 2 | **02 Conflict Sim** | `Calm Under Stress` | `/projects/human-os-workbench/?module=upstairs-downstairs-sim` | Practice 12 high-heat parenting and couples moments beside an animated Hand Model nervous-system gauge—comparing Manager fixes against Connect & Redirect Consultant responses and building a printable Pocket Card. |
| 3 | **03 Praise X-Ray** | `Calm Under Stress` | `/projects/human-os-workbench/?module=praise-monologue-xray` | Decode hidden fixed-mindset traps inside 32 everyday compliments, critiques, and self-talk lines—or paste any custom sentence to X-ray it into Process Praise and build a household Scripting Sheet. |
| 4 | **04 Stimulus Gap** | `Calm Under Stress` | `/projects/human-os-workbench/?module=stimulus-response-lab` | Click-sort stressful situations into Outside Control vs. Inside Agency trays, watch your Stress Gauge shift from Toxic Fog to Healthy Agency, run a 5-second pause timer, and export a Logotherapy If-Then card. |
| 5 | **05 Gardener vs. Carpenter** | `Parenting & Environment` | `/projects/human-os-workbench/?module=gardener-carpenter-diagnostic` | Answer 12 balanced, anti-steering trade-offs to map your instincts across Soil Building vs. Outcome Control and Gift Economy vs. Nuclear Sanctuary, then build your Surrender List and Stewardship Ledger. |
| 6 | **06 Home Cue Studio** | `Parenting & Environment` | `/projects/human-os-workbench/?module=home-cue-studio` | Audit 4 everyday home zones using James Clear’s Four Laws of Behavior Change, build Habit Stacks and seasonal traditions, and draft a framed 4-promise Truth Foundation Manifesto. |
| 7 | **07 Learning Diet** | `Curiosity & Weekly Sync` | `/projects/human-os-workbench/?module=anti-algorithm-learning-diet` | Balance 25 deep-growth domains with 10 active-rest pressure valves on a live Intellectual Nutrition Plate—launching 105 long-form YouTube queries in one click and saving theses to a local Action Archive. |
| 8 | **08 Monday Seminar** | `Curiosity & Weekly Sync` | `/projects/human-os-workbench/?module=monday-seminar-engine` | Run a guided 3-step weekly couple’s seminar across all 8 curriculum books (or any custom topic) with a pacing clock, Blind Debrief privacy notes, Hypothetical Test cards, and a printable Master Family Values Notebook. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
