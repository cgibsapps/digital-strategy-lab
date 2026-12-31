# Zillow Rentals Renter to Lease AI Prototype (User Guide)

## 1. What the Project Is
The **Zillow Rentals Renter to Lease AI Prototype** (`/zillow-rentals` and `/projects/zillow-rentals/`) is a focused 3 module product sandbox showing how a Senior PM models conversion drop off, weighs two sided marketplace tradeoffs, and writes Fair Housing checked PRDs.

* **Who it helps:** Product managers, designers, engineers, and marketplace leads testing where conversational AI Mode lifts tour requests and applications, and where property manager adoption is the real bottleneck.
* **Core Turning Point:** Toggle real renter bottlenecks (*hidden junk fees, vague pet rules, slow replies, repeat application fees*) in **Module 01** to compare Traditional Filter drop off against AI Mode, then weigh competing roadmap bets on the live 2x2 matrix in **Module 02**.

## 2. Why It Works
* **Two Sided Marketplace Realism:** A feature renters love still stalls if it piles extra manual steps onto leasing offices. Module 02 scores **Renter Conversion**, **Property Manager Adoption**, **Revenue Impact**, and **Engineering Effort** side by side.
* **Fair Housing & v1 Cutline Discipline:** Module 03 builds Fair Housing guardrails and explicit **IN v1 / OUT of v1** cutlines straight into every generated PRD.

## 3. How It Works Under the Hood
* `zillow-rentals/index.html`: Unlisted Senior PM overview page (`noindex, nofollow`) with Christian's personal note, AI prototyping context, and links to both desk break games.
* `projects/zillow-rentals/index.html` + `data/rentals-data.js` + `js/app.js`: Client side 3 module workbench with `localStorage` persistence (`cgibsonlab_zillow_rentals_v2`) and a live SVG 2x2 matrix.
* **Desk Break Games:** `/projects/rental-red-flag-bingo/` (4x4 apartment euphemism bingo with shareable Renter Survival Score) and `/projects/studio-tetris/` (10x8 city studio floorplan puzzle).

## 4. Step by Step Instructions for Every Module
1. **Module 01 (AI Rental Drop Off Simulator):** Check or uncheck the 4 renter friction points and drag the **Monthly Metro Renters** slider to watch funnel bars and **Tour Request / Application Lift %** recalculate live.
2. **Module 02 (Two Sided Roadmap Tradeoff Scorer):** Drag the 4 marketplace weight sliders (*Renter Conversion*, *PM Adoption*, *Revenue*, *Eng Effort Penalty*) to watch rankings and numbered dots move on the **Value vs. Build Ease SVG Matrix**, or score a custom feature using the form at the bottom right.
3. **Module 03 (Problem to PRD Brief Builder):** Pick one of 3 Rentals problem presets (*Surprise Monthly Fees*, *Unanswered Tour Requests*, *Vague Pet Tags*), edit any box, and click **Copy PRD Brief** to grab clean Markdown for Notion, Confluence, or Google Docs.

## 5. Key Jargon Decoded
* **Two Sided Marketplace:** A platform that must work well for two groups at once, such as renters looking for homes and landlords listing them.
* **PRD (Product Requirements Document):** A short blueprint aligning product, design, engineering, and legal on the customer problem, hypothesis, success metrics, and v1 cutline.
* **Fair Housing Standards:** Federal and local laws requiring objective, fair housing search, listing display, and screening flows.
