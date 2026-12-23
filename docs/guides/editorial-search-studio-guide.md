# Editorial, Plain-Language & Search Intelligence Studio — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/editorial-search-studio/` (Clean shortcut: `https://cgibsonlab.com/editorial-studio`)
**Track:** Track 01 • Clear Stories & Explainers | **Modules Included:** 7

---

## 1. What This Workbench Is (Plain-English Overview)
Turn dense PDFs into web briefings, calibrate voice for broad audiences, strip corporate jargon, grade AEO/GEO clarity, map SERP competition, defend high-intent niche topics, and triage decaying content.

Instead of asking visitors to click through 7 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Modern editorial leaders have to balance human clarity, accessibility, executive buy-in, traditional SEO, and AI answer engines without turning writers into robots.
- **How It Works:** Move from raw document conversion and voice calibration through pre-publish AEO grading and post-publish refresh triage inside one editorial command center.
- **Strategic Takeaway:** Proves hands-on editorial systems thinking—connecting reader empathy directly to measurable organic search and AI-citation readiness.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_editorial-search-studio_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Active Story / URL Context)
Click **Edit Context** to pin details across every tab:
- **Story / Page Topic** (`e.g., Annual Impact Report or Pricing FAQ`)
- **Primary Reader** (`e.g., First-time donor or CFO buyer`)
- **Target URL / Keyword** (`e.g., /guides/annual-impact`)
- Click **Copy Context Summary** to copy your pinned details + active module name to your clipboard.
- Click **Clear** to reset the strip.

### Module Navigation & Workflow Controls
1. Click any tab in the top module bar to switch tools instantly (the URL automatically updates to `?module=<slug>`).
2. Click **Copy Module Link** in the header to share a deep-link pointing straight to your currently active tab.
3. Click **Open Active Standalone** if you want the current module full-screen in its own browser tab.
4. Use the **Previous / Next** buttons beneath the workbench stage to step sequentially through the full workflow.

### All 7 Modules Inside This Workbench
| # | Module Tab | Group | Direct Deep-Link | What It Does |
| :--- | :--- | :--- | :--- | :--- |
| 1 | **PDF-to-Story** | `Draft & Clarify` | `/projects/editorial-search-studio/?module=pdf-to-story` | Drop any real PDF right in your browser to see its actual pages next to a clean web briefing. Automatically skips broken fonts and Form 10-K boilerplate, pulls key stats into charts, and exports HTML or Markdown. |
| 2 | **Big Tent Voice** | `Draft & Clarify` | `/projects/editorial-search-studio/?module=big-tent-calibrator` | Keep web, email, social, and fundraising copy sounding like one human brand instead of four separate departments talking past each other. |
| 3 | **Jargon Translator** | `Draft & Clarify` | `/projects/editorial-search-studio/?module=jargon-translator` | Paste bloated corporate memos or LinkedIn buzzwords and dial the honesty slider to see what the paragraph actually means in plain English. |
| 4 | **AEO/GEO Grader** | `Search & AI` | `/projects/editorial-search-studio/?module=aeo-grader` | Paste any draft to check reading grade, structure, AI answer readiness, and accessibility basics in seconds. Built to make pre-publish editorial QA fast and painless. |
| 5 | **Share of SERP** | `Search & AI` | `/projects/editorial-search-studio/?module=share-of-serp` | See who actually owns page one across organic links, AI Overviews, and video boxes, then export a focused content brief for the gaps worth chasing. |
| 6 | **Niche Keyword Case** | `Search & AI` | `/projects/editorial-search-studio/?module=low-volume-keyword-justifier` | Show why a niche B2B search term with 40 monthly searches and high buying intent can beat a 10,000-search vanity keyword on actual pipeline. |
| 7 | **Decay Triage** | `Refresh` | `/projects/editorial-search-studio/?module=content-decay-triage` | Drop a Google Search Console or GA4 CSV export to sort aging pages into four clear buckets: Quick-Win Refresh, Rewrite, Merge & 301, or Leave Alone, then download your sprint CSV. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
