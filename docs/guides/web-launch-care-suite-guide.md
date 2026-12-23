# Website Launch & CMS Care Suite — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/web-launch-care-suite/` (Clean shortcut: `https://cgibsonlab.com/web-launch`)
**Track:** Track 06 • Website & Email Checkers | **Modules Included:** 6

---

## 1. What This Workbench Is (Plain-English Overview)
Guide a website from platform selection through editor training, creative-to-dev handoff, live Cloudflare DoH DNS checks, 301 redirect preflight, and ongoing WordPress care monitoring.

Instead of asking visitors to click through 6 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Website launches break in predictable places: wrong CMS choice, messy Figma-to-dev specs, accidentally wiping MX email records at DNS cutover, or dropping legacy SEO redirects.
- **How It Works:** Six chronological launch stages in one workbench—including live Cloudflare DNS-over-HTTPS lookups right inside Stage 04 so you protect email delivery during real domain cutovers.
- **Strategic Takeaway:** Bridges strategy, editorial governance, and front-end/DNS engineering into one repeatable launch checklist.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_web-launch-care-suite_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Active Site Launch Context)
Click **Edit Context** to pin details across every tab:
- **Primary Domain** (`e.g., example.org`)
- **CMS / Stack** (`e.g., WordPress, Drupal, or Astro`)
- **Target Cutover** (`e.g., Tuesday 10:00 AM ET`)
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
| 1 | **01 CMS Selector** | `Plan` | `/projects/web-launch-care-suite/?module=cms-platform-selector` | Answer six plain-English questions about budget, editors, and custom features to pick the right website platform without over-engineering. |
| 2 | **02 Editor Sandbox** | `Train` | `/projects/web-launch-care-suite/?module=cms-editor-sandbox` | Safe practice space where non-technical editors learn heading hierarchy, alt text, and link hygiene before touching a live university or nonprofit website. |
| 3 | **03 Dev Handoff** | `Build` | `/projects/web-launch-care-suite/?module=creative-dev-handoff` | Catch missing mobile breakpoints, giant uncompressed assets, and contrast issues before Figma files hit developer build. |
| 4 | **04 Live DNS Check** | `Launch` | `/projects/web-launch-care-suite/?module=dns-launch-preflight` | Type any real domain to inspect live A, CNAME, MX, SPF, and DMARC records with actual TTLs, separate web cutover edits from protected email records, and copy a client launch notice. |
| 5 | **05 301 Redirects** | `Launch` | `/projects/web-launch-care-suite/?module=seo-redirect-preflight` | Check Google desktop/mobile snippet length, or drop a real redirect CSV to catch loops and chains, auto-flatten them, and download deployable Cloudflare, Apache, or Nginx files. |
| 6 | **06 WP Care Plan** | `Maintain` | `/projects/web-launch-care-suite/?module=wp-care-plan-monitor` | Track plugin updates, PHP versions, backups, and security checks across a multi-site agency portfolio in one calm dashboard. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
