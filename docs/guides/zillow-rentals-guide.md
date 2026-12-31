# Zillow Rentals — Renter-to-Lease AI Prototype (Plain-English Guide)

## 1. What the Project Is (Plain-English Overview)
The **Zillow Rentals Renter-to-Lease AI Prototype** (`/zillow-rentals` and `/projects/zillow-rentals/`) is an intentionally lean 3-module product sandbox demonstrating how a Senior PM models conversion drop-off, balances two-sided marketplace trade-offs, and writes Fair Housing-aware PRDs.

* **Who it helps:** Product managers, designers, engineers, and marketplace leads evaluating where conversational AI Mode lifts real tour requests and lease applications—and where property-manager adoption is the real bottleneck.
* **Core "Aha" Moment:** Toggle real renter friction points (*hidden junk fees, vague pet rules, >24h landlord replies, repeat application fees*) in **Module 01** to watch Traditional Search Filter drop-off diverge from AI Mode—then weigh competing features in **Module 02** on a live 2×2 value-vs.-effort map.

## 2. Why It Works
* **Two-Sided Marketplace Realism:** A rental feature that delights renters can still stall if it creates extra manual work for leasing offices. Module 02 forces explicit scoring across **Renter Conversion**, **Property Manager Adoption**, **Revenue Impact**, and **Engineering Effort**.
* **Fair Housing & v1 Cutline Discipline:** Module 03 bakes Fair Housing guardrails and strict **IN v1 / OUT of v1** cutlines into every generated PRD.

## 3. How It Works Under the Hood
* `zillow-rentals/index.html` — Unlisted Senior PM overview page (`noindex, nofollow`) with Christian's personal note, AI prototyping callout, and links to both desk-break activities.
* `projects/zillow-rentals/index.html` + `data/rentals-data.js` + `js/app.js` — Client-side 3-module workbench with `localStorage` persistence (`cgibsonlab_zillow_rentals_v1`) and live SVG 2×2 scatter plot.
* **Desk-Break Activities:** `/projects/rental-red-flag-bingo/` (4×4 apartment euphemism bingo + shareable Renter Survival Score) and `/projects/studio-tetris/` (10×8 urban studio spatial floorplan puzzle).

## 4. Step-by-Step Instructions for Every Module & Control
1. **Module 01 — AI Rental Drop-Off Simulator:** Check/uncheck the 4 real-world renter friction points and drag the **Monthly Metro Renters** slider to watch side-by-side funnel bars and **Tour Request / Application Lift %** recalculate live.
2. **Module 02 — Two-Sided Roadmap Trade-Off Scorer:** Drag the 4 marketplace weight sliders (*Renter Conversion*, *PM Adoption*, *Revenue*, *Eng Effort Penalty*) to watch rankings and numbered dots move live on the **Value vs. Build Ease SVG Matrix**, or submit a custom feature bet using the form on the bottom right.
3. **Module 03 — Problem-to-PRD Brief Builder:** Pick 1 of 3 Rentals problem presets (*Surprise Monthly Fees*, *Unanswered Tour Requests*, *Vague Pet Tags*), edit any field in plain English, and click **Copy PRD Brief** to export clean Markdown ready for Notion, Confluence, or Google Docs.

## 5. Key Jargon Decoded
* **Two-Sided Marketplace:** A platform that must create value simultaneously for renters searching for homes and property managers listing them.
* **PRD (Product Requirements Document):** A concise blueprint aligning product, design, engineering, and legal on the customer problem, hypothesis, success metrics, and v1 cutline.
* **Fair Housing Standards:** Federal and local laws requiring objective, non-discriminatory housing search, listing display, and screening workflows.
