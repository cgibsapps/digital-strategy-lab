# Music Industry, Craft & Live-Show Lab — Detailed Project Guide & User Manual

**Live Workbench URL:** `https://cgibsonlab.com/projects/music-culture-lab/` (Clean shortcut: `https://cgibsonlab.com/music-lab`)
**Track:** Track 02 • Honest Money, Odds & Deals | **Modules Included:** 8

---

## 1. What This Workbench Is (Plain-English Overview)
Decode how streaming pools pay artists, stress-test indie tour P&L, dissect songwriting hooks and sample clearances, discover verified indie bands, map festival clashes, and audit ticket fees.

Instead of asking visitors to click through 8 separate pages, this flagship workbench brings every connected tool under one clean, tabbed roof with instant `?module=` deep-links and a shared workflow context bar.

## 2. Why It Works
- **The Problem:** Music fans and working artists constantly hear half-truths about streaming pennies, festival pricing, and what makes a label truly independent.
- **How It Works:** Two connected wings inside one workbench: Music Economics & Craft (royalties, touring, songwriting, samples) and Live Shows & Indie Discovery (ListenBrainz/MusicBrainz discovery, listening room, festival clashes, and ticket fee audits).
- **Strategic Takeaway:** Combines live open-data APIs, transparent financial modeling, and cultural curiosity into a single interactive music workbench.
- **Zero-Breakage Guardrail:** Every original standalone tool remains intact at `/projects/<slug>/`, so existing bookmarks, GitHub source links, and live APIs continue to work identically.

## 3. How It Works Under the Hood
- **Shell & Registry:** Powered by `/assets/lab-workbench-registry.js`, `/assets/lab-workbench.js`, and `/assets/lab-workbench.css` alongside `/editorial-theme.css` and `/assets/lab-jargon-tooltips.js`.
- **Keep-Alive Tab Mounting:** Each module mounts lazily on first click and remains alive in the DOM when you switch tabs—so form entries, uploaded files, and charts are never wiped when jumping between steps.
- **Seamless Auto-Height Sizing:** Same-origin `ResizeObserver` and `MutationObserver` listeners dynamically adjust module height to eliminate nested scrollbars.
- **Local Privacy:** Shared Context fields are stored only in `localStorage` under `cgibsonlab_suite_ctx_music-culture-lab_v1` (zero servers, zero logins).

## 4. Step-by-Step Instructions for Every Element

### Shared Context Bar (Shared Artist / Show Scratchpad)
Click **Edit Context** to pin details across every tab:
- **Artist / Band Focus** (`e.g., MJ Lenderman or Khruangbin`)
- **Show or Festival** (`e.g., 9:30 Club or All Things Go`)
- **Ticket / Merch Budget** (`e.g., $180 weekend`)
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
| 1 | **Streaming Payouts** | `Economics & Craft` | `/projects/music-culture-lab/?module=streaming-payout-calc` | Compare Spotify, Apple Music, Tidal, and YouTube Music under Pro-Rata vs. User-Centric pools, and see how many thousand streams equal one $10 Bandcamp album or tour shirt. |
| 2 | **Tour P&L** | `Economics & Craft` | `/projects/music-culture-lab/?module=indie-tour-economics` | Step into a tour manager’s shoes across band size, van vs. flights, hotels, guarantees, and 20% venue merch cuts to see why packed club tours still lose money. |
| 3 | **30-Second Rule** | `Economics & Craft` | `/projects/music-culture-lab/?module=thirty-second-rule` | Ever notice how modern songs skip the intro and wrap up in under three minutes? Guess today’s numbers first, then see how streaming’s 30-second payout clock reshaped six decades of pop songwriting. |
| 4 | **Sample DNA** | `Economics & Craft` | `/projects/music-culture-lab/?module=sample-dna-explainer` | Trace famous breakbeats from 1969 soul B-sides to modern records, then compare Master Samples vs. Interpolations to see why clearing one loop keeps classic mixtapes off streaming. |
| 5 | **Indie Signal** | `Live & Discovery` | `/projects/music-culture-lab/?module=indie-signal` | Drop in your favorite artists to discover underground bands via ListenBrainz and MusicBrainz, complete with transparent major-label backing detection and 30-second previews. |
| 6 | **Listening Room** | `Live & Discovery` | `/projects/music-culture-lab/?module=indie-listening-room` | Browse hand-picked indie records with staff-pick liner notes, genre moods, and instant 30-second audio previews built to feel like flipping bins at a local record store. |
| 7 | **Festival Clashes** | `Live & Discovery` | `/projects/music-culture-lab/?module=festival-clash-planner` | Paste any real 3-day festival schedule, click the sets you want to catch, flag overlapping clashes and long stage walks before you’re sprinting in crowds, and export an offline calendar. |
| 8 | **Ticket Fee Auditor** | `Live & Discovery` | `/projects/music-culture-lab/?module=concert-fee-auditor` | Expose hidden ticketing and resale markups on single shows, or paste a real festival poster and check off only the bands you care about to get your honest Cost Per Act. |

## 5. Key Jargon Decoded
Technical, financial, and operational terms inside both this workbench shell and its child modules are automatically highlighted with hover/tap plain-English definitions powered by `/assets/lab-jargon-tooltips.js`. For module-specific deep dives, consult each individual manual in `docs/guides/<module-slug>-guide.md`.
