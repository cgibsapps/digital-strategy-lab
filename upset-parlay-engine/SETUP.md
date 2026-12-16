# Upset Parlay Engine v2.5 — Deployment & Feature Guide

Private Matrix-themed route: **`https://cgibsonlab.com/upset-parlay-engine`**
Unlisted from every public page on `cgibsonlab.com`, protected by server-side HMAC-SHA256 cookies + `noindex, nofollow` middleware, and backed by 18-hour per-sport `PARLAY_KV` daily caching (1 Odds API pull per day unless manually refreshed).

---

## 1. Install v2.5 into Your Repo & Push

Unzip `upset-parlay-engine-v2.5-package.zip` directly inside the root of `digital-strategy-lab/`:

```bash
cd ~/path/to/digital-strategy-lab
unzip -o ~/Downloads/upset-parlay-engine-v2.5-package.zip
git status
git add upset-parlay-engine functions
git commit -m "Add Global Slate Date Window Filter (All Upcoming / Today Only / Future Days Only + 8 PM EST Auto-Skip) (v2.5)"
git push origin main
```

---

## 2. What’s New in v2.5 (0 Extra Odds API Credits)

* **Module 06 — `AUDIT & VAULT` now includes 3 integrated workspaces:**
  1. **`LOGGED TICKETS`:** Your cross-device `PARLAY_KV` Ticket Vault, Bonus Bet Budget tracker, free ESPN `[SYNC LIVE SCORES (0 CR)]` auto-grader (protecting manual spread/prop legs from ML overwrites), CLV tracker, and Live Cash-Out Fair Value & 1-Leg Cash Hedge Auditor.
  2. **`+ AUDIT & LOG CUSTOM SLIP`:** Build any 1–25 leg straight bet or parlay by mixing **Slate-Picked legs** (searchable click-to-add from today’s cached FanDuel games) and **Typed Custom legs** (spreads, totals, player props, futures, other sports). Supports exact 2-way Power Devig when opposite odds are given (or estimated 4.5% hold for props), optional **FanDuel Profit Boost / SGP Odds Override**, Toss-Up warnings, and 1-click Vault logging.
  3. **`PASTE / CSV BULK IMPORT`:** Paste a plain-text list of legs to load straight into the live auditor (auto-linking matching slate games), OR upload/paste a **Multi-Sport 118 ($0.09)** Google Sheet CSV or Engine CSV export to batch-import placed tickets into `PARLAY_KV` in 1 single write.
* **Zero KV / API Credit Changes:** `functions/api/parlay-slate.js` is completely unchanged, preserving your exact 18-hour daily `PARLAY_KV` cache keys (`upe-sport-v3-*`).

* **Global Slate Date Window Filter (`ALL UPCOMING` / `TODAY ONLY` / `FUTURE DAYS ONLY`):**
  * Lives right inside the Command Deck and filters Modules 01–05 plus the Custom Slip Auditor's Slate Picker simultaneously at **0 extra Odds API credits** (using the 6-day upcoming window already cached in `PARLAY_KV`).
  * Includes an optional **`Auto-skip today after 8 PM EST`** toggle and a late-evening prompt banner after 7:00 PM EST, while keeping your logged Vault tickets' live CLV & Cash-Out Fair Value linked to today's active games.
  * Date-window selection persists for the rest of the current Eastern day and automatically resets to `ALL UPCOMING` the next morning.
