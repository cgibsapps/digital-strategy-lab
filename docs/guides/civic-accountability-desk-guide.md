# Civic Transparency & Accountability Desk — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/civic-accountability-desk/` (Clean shortcut: `https://cgibsonlab.com/civic-desk`)
**Track:** Track 01 • Clear Stories & Explainers | **Modules Included:** 4

---

## 1. What This Workbench Is (Plain-English Overview)
Decode campaign-finance filings in plain English, track live FOIA requests and agency deadlines, orchestrate 4-channel rapid-response launches, and stress-test grassroots email fundraising against donor fatigue.

Instead of asking visitors to click through 4 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Watchdog and democracy teams have to turn dense legal filings and FOIA documents into clear public stories within hours—without burning out their email lists.
- **How It Works:** Brings your four core public-interest prototypes together into one newsroom-style desk covering research decoding, oversight tracking, rapid launch, and sustainable grassroots fundraising.
- **Strategic Takeaway:** Built directly for public-interest digital directors balancing speed, legal accuracy, plain-English translation, and list stewardship.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_civic-accountability-desk_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Active Matter / Filing Context)
Click **Edit Context** to pin details across every tab:
- **Investigation / Issue** (`e.g., Agency Ethics Waiver Review`)
- **Target Agency / Filing** (`e.g., FEC Q3 or DOJ FOIA`)
- **Release Window** (`e.g., Thursday 9:00 AM ET`)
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
| 1 | **01 Follow the Money** | `Research` | `/projects/civic-accountability-desk/?module=follow-the-money-decoder` | Plain-English breakdown of Corporate PACs, Super PACs, Dark Money 501(c)(4)s, and foreign lobbying (FARA). Shows what voters can see, what stays hidden, and the red flags investigators watch. |
| 2 | **02 FOIA Tracker** | `Oversight` | `/projects/civic-accountability-desk/?module=foia-oversight-tracker` | Log your own public-records requests to calculate the federal 20-business-day statutory deadline (skipping U.S. holidays) with calendar reminders, or browse an embeddable watchdog docket. |
| 3 | **03 Rapid Response** | `Launch` | `/projects/civic-accountability-desk/?module=rapid-response-kit` | Enter one verified research finding and primary receipt to draft a web explainer, 60-second video script, social thread, and donor email at once, with an automatic check for charged language. |
| 4 | **04 Grassroots Sim** | `Fundraising` | `/projects/civic-accountability-desk/?module=grassroots-fundraising-sim` | Test how weekly email volume and tone (fact-first vs. urgent clickbait) affect 90-day small-dollar revenue, unsubscribes, and supporter trust when managing a fundraising firm. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
