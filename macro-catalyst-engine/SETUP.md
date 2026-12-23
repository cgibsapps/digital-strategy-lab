# Macro Catalyst Engine v1.4 — Private Workbench Setup Guide

Private Lighter-Matrix Route: **`https://cgibsonlab.com/macro-catalyst-engine`**
Unlisted from every public page on `cgibsonlab.com`, protected by server-side HMAC-SHA256 cookies + `noindex, nofollow` middleware.

---

## 1. Install into `digital-strategy-lab` & Push

Unzip `macro-catalyst-engine-v1.4-package.zip` directly in the root of your `digital-strategy-lab/` repository:

```bash
cd ~/path/to/digital-strategy-lab
unzip -o ~/Downloads/macro-catalyst-engine-v1.4-package.zip
git status
git add macro-catalyst-engine functions
git commit -m "Add password-gated Macro Catalyst Engine workbench v1.4"
git push origin main
```

---

## 2. Cloudflare Pages Secrets & Bindings ($0 Free Tier)

Open **Cloudflare Dashboard → Workers & Pages → `digital-strategy-lab` → Settings → Variables and Secrets**:

1. **`MACRO_ENGINE_PASSWORD`** *(Required Secret)*
   - Controls your Daylight Matrix passkey screen. Changing this value and redeploying immediately invalidates all old sessions.
2. **`FINNHUB_API_KEY`** *(Optional but Highly Recommended — 100% Free)*
   - Create a free personal key at `https://finnhub.io/register` (60 calls/min free tier).
   - Unlocks live daily quotes for all tracked watchlist stocks PLUS live **Any-Ticker Hedge Fund X-Ray** (quote, company profile, P/E, margins, debt/equity, ROIC, beta, 52W range, Wall Street peers, analyst buy/hold/sell ratings, insider sentiment, 30-day news, **USA Spending federal contracts**, and **Senate lobbying disclosures**) for literally any US stock symbol!
   - *Without this key, the workbench still runs smoothly on its verified December 2026 baseline snapshot and 20+ pre-loaded stocks.*
3. **`MACRO_KV`** *(Optional KV Namespace Binding — Free Tier)*
   - Bind a Cloudflare KV namespace named `MACRO_KV` under **Settings → Bindings** to cache Finnhub quotes (6h), Any-Ticker X-Ray pulls (4h), and sync your Module 05 Prediction Scorecard across devices.
   - *Without `MACRO_KV`, predictions still save cleanly to browser `localStorage`.*

---

## 3. Test Locally Before Pushing (Optional)

Run a quick static server from `digital-strategy-lab/`:

```bash
python3 -m http.server 8080
```

Visit `http://localhost:8080/macro-catalyst-engine/` and enter **`PREVIEW`** at the passkey screen to test the entire Daylight Matrix UI, 7-Mode Strategy Switcher (including Mode_06 Causal Proxy & Mode_07 Planet & Human First) (including Mode_06 Causal Proxy), Jargon Tooltips, and Ticker X-Ray immediately.
