# Advancement & Mission Digital Ops Hub — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/advancement-mission-hub/` (Clean shortcut: `https://cgibsonlab.com/advancement-hub`)
**Track:** Track 05 • Running Teams & Campaigns | **Modules Included:** 4

---

## 1. What This Workbench Is (Plain-English Overview)
Plan annual giving campaigns, triage incoming campus and stakeholder web requests, audit stale donor-funnel pages, and prep accessible event media kits from one mission-sector hub.

Instead of asking visitors to click through 4 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** University advancement and nonprofit digital teams juggle high-stakes giving days alongside constant stakeholder page requests and aging web content.
- **How It Works:** Unites four purpose-built mission-sector tools into one hub so fundraising strategy, intake governance, web hygiene, and event media work in lockstep.
- **Strategic Takeaway:** Shows deep domain fluency in higher-ed advancement and nonprofit digital leadership.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_advancement-mission-hub_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Institution / Campaign Context)
Click **Edit Context** to pin details across every tab:
- **Institution / Nonprofit** (`e.g., Alumni & Annual Giving`)
- **Active Giving Campaign** (`e.g., Giving Day 2027`)
- **Donor / Dollar Goal** (`e.g., 1,500 donors / $450k`)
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
| 1 | **01 Giving Blueprint** | `Campaigns` | `/projects/advancement-mission-hub/?module=giving-campaign-blueprint` | Map out a full fundraising campaign across email, landing pages, social, and donor follow-ups so development and comms teams launch on the same page. |
| 2 | **02 Request Triage** | `Governance` | `/projects/advancement-mission-hub/?module=advancement-intake-triage` | Help campus and nonprofit partners submit complete web requests up front and see realistic turnaround timelines automatically. |
| 3 | **03 Freshness Audit** | `Web Hygiene` | `/projects/advancement-mission-hub/?module=advancement-freshness-auditor` | Spot stale event dates, broken giving links, and outdated staff pages across large nonprofit and university sites. |
| 4 | **04 Event Media Kit** | `Events` | `/projects/advancement-mission-hub/?module=event-media-studio` | Crop and compress real photos under 200KB right in your browser, test WCAG overlay text contrast, and write clean alt text without opening Photoshop. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
