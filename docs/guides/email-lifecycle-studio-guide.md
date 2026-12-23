# Email & Lifecycle Marketing Studio — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/email-lifecycle-studio/` (Clean shortcut: `https://cgibsonlab.com/email-studio`)
**Track:** Track 06 • Website & Email Checkers | **Modules Included:** 4

---

## 1. What This Workbench Is (Plain-English Overview)
Run the complete lifecycle workflow in order: architect triggered journeys, decide who to send or suppress, preflight-QA real HTML emails with 1-click UTM tagging, and validate A/B segment tests.

Instead of asking visitors to click through 4 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** High-volume email teams lose subscribers and sender reputation when journey design, suppression rules, HTML QA, and A/B test math happen in disconnected silos.
- **How It Works:** Follow the four chronological CRM stages from left to right while pinning your campaign name, audience, and goal in the shared brief bar.
- **Strategic Takeaway:** Showcases senior CRM and lifecycle operations discipline—protecting deliverability, dark-mode rendering, clean attribution, and honest statistical rigor.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_email-lifecycle-studio_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Shared Campaign Brief)
Click **Edit Context** to pin details across every tab:
- **Campaign / Flow Name** (`e.g., Fall Subscriber Welcome Series`)
- **Target Audience** (`e.g., 90-day active readers`)
- **Primary UTM Campaign** (`e.g., 2026_fall_welcome`)
- **Primary KPI** (`e.g., Click-to-open >= 14%`)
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
| 1 | **01 Journey Architect** | `Plan` | `/projects/email-lifecycle-studio/?module=lifecycle-journey-studio` | Toggle website click events and weekly email caps to see automated lifecycle branches fire, Liquid dynamic blocks swap content, and fatigue guardrails kick in. |
| 2 | **02 Send or Suppress** | `Guardrails` | `/projects/email-lifecycle-studio/?module=send-or-suppress` | Six fast stakeholder scenarios protecting a 2-million-subscriber list from spam-folder traps, balancing inbox reputation, revenue, and unsubscribe risk. |
| 3 | **03 HTML Preflight QA** | `QA & Tag` | `/projects/email-lifecycle-studio/?module=email-preflight-qa` | Upload your own .html email file, test Desktop, Mobile, and Dark Mode, auto-tag every link with clean UTMs in one click, pass eight QA gates, and download the cleaned file. |
| 4 | **04 A/B Segment Lab** | `Measure` | `/projects/email-lifecycle-studio/?module=multivariate-segment-lab` | Drop in your own A/B test sends, clicks, and conversions for instant 95% z-test confidence and sample-size guidance, or test how Apple Mail Privacy Protection skews open rates. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
