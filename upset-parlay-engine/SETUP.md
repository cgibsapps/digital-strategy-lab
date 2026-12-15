# Upset Parlay Engine v2.3 — Deployment & Feature Guide

Private Matrix-themed route: **`https://cgibsonlab.com/upset-parlay-engine`**
Unlisted from every public page on `cgibsonlab.com`, protected by server-side HMAC-SHA256 cookies + `noindex, nofollow` middleware, and backed by 18-hour per-sport `PARLAY_KV` daily caching (1 Odds API pull per day unless manually refreshed).

---

## 1. Install v2.3 into Your Repo & Push

Unzip `upset-parlay-engine-v2.3-package.zip` directly inside the root of `digital-strategy-lab/`:

```bash
cd ~/path/to/digital-strategy-lab
unzip -o ~/Downloads/upset-parlay-engine-v2.3-package.zip
git status
git add upset-parlay-engine functions
git commit -m "Add Daily Most Probable & Most Lucrative 2-25 Leg Balanced Parlay Builder with Alternates & Toss-Up Analysis"
git push origin main
```

---

## 2. What’s New in v2.3 (0 Extra Odds API Credits)

* **Module 02 — Best Parlay Builder (2 to 25 Legs):**
  * **Most Probable, Balanced Overlap & Most Lucrative Modes:** Generates both flagship builds from today's morning FanDuel slate with a live head-to-head comparison banner.
  * **Even Sport Distribution:** Round-robin sport quota allocation spreads legs evenly across all active sports (NFL, NBA, NHL, NCAAB, Soccer) with a visual Sport Balance bar.
  * **Any Size 2–25 Legs:** Smooth slider, exact number input, and quick pills up to FanDuel's 25-leg maximum (automatically flagging FanDuel's $1,000,000 payout cap and compounded hold).
  * **Contextual Per-Leg Explanations:** Explains why each pick ranks best for its sport today (rank in sport, win prob / payout multiplier vs. sport average, hold tightness, record/splits, sharp edge).
  * **Toss-Up & Not-Guaranteed Risk Breakdown:** Every leg displays a factual Risk Tier badge + concrete risk bullets (exact loss rate, 3-way soccer draw danger, road vulnerability, opponent streak/margin, drift, plus live ESPN B2B/injury/weather intel on click).
  * **Alternate Leg Options & Game Removal:** Every leg includes `[ALTERNATES]` (Same-Sport swaps that preserve sport balance, Flip Side, and Other-Sport swaps) plus `[REMOVE GAME]` with automatic replacement and 1-click restore.
* **Zero KV / API Credit Changes:** Reuses your exact `upe-sport-v3-*` `PARLAY_KV` daily cache keys, `PARLAY_ENGINE_PASSWORD`, and `ODDS_API_KEY` automatically.
