# Upset Parlay Engine (v2.4) — Complete Architecture, Philosophy & Step-by-Step User Manual

**Live Private Route:** `https://cgibsonlab.com/upset-parlay-engine` *(Unlisted & Password-Gated)*  
**Theme:** Classic Matrix Construct (Black phosphor canvas, animated green Matrix rain, monospace precision)  
**Security:** Server-side `HMAC-SHA256` `HttpOnly` session cookies (`PARLAY_ENGINE_PASSWORD`) + `noindex, nofollow` middleware  
**Operating Cost:** **$0/month** (Cloudflare Pages + `PARLAY_KV` daily cache + The Odds API free tier + keyless ESPN live intel & scoreboards)

---

## 1. What This Project Is (Plain-English Overview)

Most sports bettors build parlays on gut feelings, favorite jerseys, or flashy +2500 lottery payouts—never realizing how steeply the sportsbook's hidden **House Cut (Vig)** multiplies with every added leg.

The **Upset Parlay Engine** is your private, math-first sports odds workbench. Every morning (or on manual refresh), it pulls live FanDuel odds alongside sharp consensus reference prices, strips out the hidden house margin using **Power Devigging**, auto-blocks extreme blowout traps, and lets you switch effortlessly across **4 experience levels**—from a total beginner ("I Know Nothing") all the way to a full Quant Terminal ("I Know Everything").

---

## 2. Why It Works (The Math & Guardrails)

1. **Power Devigging Beats Naive Math:** Standard odds calculators assume sportsbooks take an equal cut from favorites and underdogs. In reality, **Favorite-Longshot Bias** means books hide far heavier cuts on massive underdogs. Solving $\sum p_i^k = 1$ uncovers real win probabilities and exposes flashy "+3000" blowouts as mathematical traps.
2. **Protects Your Monthly Free API Budget:** One morning pull caches the entire multi-sport slate inside Cloudflare `PARLAY_KV`, so switching between all 4 skill tiers, generating 2–25 leg parlays, auditing custom slips, and checking ESPN scouting intel uses **0 extra Odds API credits**.
3. **Separates Entertainment Variance from Illusion:** In Tier 1, a play-money 10-ticket simulator lets beginners *feel* how often even mathematically optimized parlays finish a night at $0—replacing hype with honest probability literacy.
4. **Hedge & Cash-Out Honesty:** Inside the Ticket Vault, live Fair Value math exposes FanDuel's exact **Cash-Out Haircut %** and calculates the exact **Single-Leg Cash Hedge** stake so you can compare locking guaranteed profit vs. letting the ticket ride.

---

## 3. How It Works Under the Hood

| Layer | Files | Purpose |
| :--- | :--- | :--- |
| **Auth & Isolation** | `functions/upset-parlay-engine/_middleware.js`, `functions/api/_parlayAuthHelper.js`, `functions/api/parlay-auth.js` | Enforces `noindex, nofollow` and verifies your passkey against `PARLAY_ENGINE_PASSWORD`. |
| **Live Odds, Intel & Scores** | `functions/api/parlay-slate.js`, `functions/api/parlay-intel.js`, `functions/api/parlay-scores.js`, `functions/api/parlay-tickets.js` | Pulls & caches FanDuel + sharp odds (`includeLinks=true` for direct FanDuel betslip links), fetches zero-hallucination ESPN team L5/B2B/injuries/weather on demand, grades open Vault legs live via ESPN scoreboards, and syncs logged tickets in `PARLAY_KV`. |
| **Math & Parlay Engines** | `js/utils/mathEngine.js`, `js/utils/parlayBuilder.js`, `js/utils/scoutingEngine.js`, `js/utils/tierConfig.js` | Power / Additive / Proportional devigging, Kelly Criterion sizing, 2–25 leg balanced cross-sport parlay optimizer, alternate-leg swapper, and 4-tier UI configuration. |
| **6 Interactive Modules** | `noviceTutorial.js`, `upsetsBoard.js`, `quantTable.js`, `dailyOptimalParlay.js`, `parlayLab.js`, `matchupSandbox.js`, `mathExplainer.js`, `ticketVault.js`, `customSlipAuditor.js` | Modular Vanilla ES views rendering every skill tier and tool instantaneously on the client side. |

---

## 4. Step-by-Step Instructions for Every Segment & Element

### Stage 0: Matrix Passkey Gate & Top Command Bar
1. Visit `https://cgibsonlab.com/upset-parlay-engine` and enter your `PARLAY_ENGINE_PASSWORD` (use `[SHOW]` to verify, then click **`[JACK IN]`**).
2. In the **Top Command Bar**, check the active data badge (`LIVE FANDUEL SLATE` vs. `FALLBACK DEMO`), toggle **`[RAIN: ON/OFF]`**, click **`[REFRESH ALL ODDS]`** only when you want a fresh morning pull, or click **`[LOCK TERMINAL]`** to log out.

### The Persistent 4-Tier Experience Switcher Bar
Flip anytime at the top (**0 API credits**, also bookmarkable via `?level=novice|casual|avid|sharp`):
* **LVL_01 — "I Know Nothing" (Training Construct):** Walks beginners through 5 live lessons using today's real games (Decoding `+`/`-` Odds with `$1/$10/$100` pretend toggle → Why 50/50 loses money at `-110` → Interactive 1–5 Leg Parlay Clicker → Big Payout Trap comparison → Play-Money 10-Ticket "Sweat Tonight" Simulator) plus Today's 5 Cleanest Upsets in plain English.
* **LVL_02 — "I Know Some" (Guided Casual):** Simplifies the screen to 3 clean tabs with plain-English paired labels (*House Cut (Vig)*, *Real Win Chance*) and 3 one-click risk presets (*Safer Hits*, *Balanced Sweet Spot*, *Big Swing*) with trap-blocking auto-locked ON.
* **LVL_03 — "I Am an Avid Bettor":** Full daily 6-module workbench with all controls, Budget Slicer, Round Robin, Staggered Sweat, ESPN Intel, and Ticket Vault.
* **LVL_04 — "I Know Everything" (Quant Terminal):** Switches Module 01 into a compact, sortable quant table with a live **Devig Switcher** (Power vs. Additive vs. Proportional), **Custom 0–100 Score Weight Sliders**, **Fractional Kelly Criterion** sizing column, inline `[INTEL]` expansion, **Team Exposure Matrix**, and full Quant CSV/JSON exports.

### Module 01 — Upsets Radar (or Quant Table in LVL_04)
1. Filter by sport pill (`ALL`, `NFL`, `NBA`, `NHL`, `MLB`, `MLS`, `EPL`, etc.) and toggle **Filter Traps** / **Hide Pre-4PM Early Locks**.
2. Click **`[SCOUT INTEL]`** on any card to lazy-load live ESPN records, L5 momentum, back-to-back fatigue, weather, and injuries (0 Odds API credits).
3. Click **`[PAIR IN SANDBOX]`** to test that team against other legs, or click **`[FANDUEL ↗]`** to jump straight to the market.

### Module 02 — Daily Best Parlay (2–25 Legs, Sport-Balanced + Swapper)
1. Slide **Leg Count** anywhere from **2 to 25 legs** and switch between **Most Probable**, **Balanced Overlap**, and **Most Lucrative** strategies.
2. Notice the engine balances across all active sports (preventing single-sport overload) and prints two plain-English blocks on every leg: **Why This Is the Best Pick for This Sport** and **Why It's Still a Toss-Up (Honest Risk)**.
3. Don't like a specific matchup? Click **`[SWAP / ALTERNATES]`** on that leg to view ranked alternate picks from the same sport and swap them in 1 click—then click **`[+ LOG TO VAULT]`**.

### Module 03 — Parlay & Budget Studio
1. Set your **Bet Mode** (`Cash` vs. `Bonus Bet — Stake Not Returned`), **Stake ($)**, **Leg Count**, **Batch Size**, and **Balance β Slider** (trade-off between hit probability and payout).
2. Switch tabs between **Single Parlays**, **Budget Slicer** (auto-splits a $20 Bonus Bet into diversified micro-tickets), **Round Robin**, and **Staggered Sweat**.
3. Export directly to Google Sheets via **`[EXPORT SHEETS CSV]`** or save tickets straight to Module 06.

### Module 04 — Pick a Matchup Sandbox
1. Select any game and side on the board to inspect its full Power-Devig breakdown, fair moneyline, sharp edge, and best cross-sport partner pairings.

### Module 05 — 5-Stage Math Explainer
1. Visualizes the exact 5-stage pipeline (Implied Probabilities → Market Hold → Power Devig → Bonus Bet Conversion → Parlay Compounding) using a live competitive upset vs. a real blowout trap side-by-side.

### Module 06 — Placed Ticket Vault, Custom Slip Auditor & Live Auto-Grader
1. **Logged Tickets List:** Tracks your active budget bar, lets you click **`[SYNC LIVE SCORES (0 CR)]`** to pull keyless ESPN live scores and auto-grade every leg (`WIN / LOSS / LIVE`), and opens the **Cash-Out Haircut & Single-Leg Hedge Auditor** whenever legs are live.
2. **Custom Slip Builder & Importer:** Switch to **Build Custom Slip** (pick live slate legs OR type any custom spread/total/player prop with manual odds) or **Paste / CSV Import** to audit any external FanDuel ticket before logging it to your Vault.

---

## 5. Key Jargon Decoded (Also Live as Hover/Tap Tooltips Inside the App)

Hover or tap any dotted-underline term anywhere in the terminal—including **Vig**, **Overround**, **Power Devig**, **Favorite-Longshot Bias**, **Moneyline**, **Parlay**, **EV**, **CLV**, **Kelly Criterion**, **Round Robin**, **Hedge**, **ATS**, **Bankroll**, and **Variance**—for instant plain-English explanations.
