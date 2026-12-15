# Upset Parlay Engine v2.1 — Deployment, 4-Tier Switcher & Cloudflare Guide

Private Matrix-themed route: **`https://cgibsonlab.com/upset-parlay-engine`**
Unlisted from every public page on `cgibsonlab.com` and protected by server-side HMAC-SHA256 cookies + `noindex, nofollow` middleware.

---

## 1. Install v2.1 into Your Repo & Push

Unzip `upset-parlay-engine-v2.1-package.zip` directly inside the root of `digital-strategy-lab/`:

```bash
cd ~/path/to/digital-strategy-lab
unzip -o ~/Downloads/upset-parlay-engine-v2.1-package.zip
git status
git add upset-parlay-engine functions
git commit -m "Add 4-tier experience switcher (Novice Training Construct, Guided Casual, Avid, Sharp Quant Terminal)"
git push origin main
```

---

## 2. What’s New in v2.1 (0 Extra Odds API Credits)

* **4-Tier Experience Switcher** (persisted in `localStorage`, plus direct URL overrides `?level=novice`, `?level=casual`, `?level=avid`, `?level=sharp`):
  1. **I Know Nothing (`novice`):** Interactive 5-lesson "Training Construct" powered by today’s real cached games (`+`/`-` odds translator, `-110` house-cut coin-flip math, 1–5 leg parlay decay clicker, trap-longshot demo, and a Play-Money "Sweat Tonight" 10-ticket simulator).
  2. **I Know Some (`casual`):** Simplified 3-tab plain-English interface with 3 one-click presets (`Safer Hits`, `Balanced Sweet Spot`, `Big Swing`) and automatic guardrails locked ON.
  3. **I Am an Avid Bettor (`avid`):** Full v2.0 5-module studio (2–6L Parlay Generator, Budget Slicer, Round Robin, Staggered Sweat, ESPN live intel, KV Ticket Vault, Cashout/Hedge Auditor).
  4. **I Know Everything (`sharp`):** High-density sortable Quant Scanner table with live Devig Model Switcher (`Power` / `Additive` / `Proportional`), custom 0–100 score weight sliders, Fractional Kelly Criterion sizing, inline ESPN intel row expansion, Team Exposure Matrix, and full Quant CSV/JSON exports.

---

## 3. Existing Cloudflare Secrets & Bindings (Unchanged)

Reuses your existing `PARLAY_ENGINE_PASSWORD`, `PARLAY_KV`, and `ODDS_API_KEY` (or optional `PARLAY_ODDS_API_KEY`) with zero changes needed in Cloudflare Dashboard.
