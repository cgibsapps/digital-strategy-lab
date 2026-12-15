# Upset Parlay Engine v2.0 — Deployment, Cloudflare Secrets & GitHub Privacy Guide

Private Matrix-themed route: **`https://cgibsonlab.com/upset-parlay-engine`**
Unlisted from every public page on `cgibsonlab.com` and protected by server-side HMAC-SHA256 cookies + `noindex, nofollow` middleware.

---

## 1. Install v2.0 into Your Repo & Push

Unzip `upset-parlay-engine-v2-package.zip` directly inside the root of `digital-strategy-lab/`:

```bash
cd ~/path/to/digital-strategy-lab
unzip -o ~/Downloads/upset-parlay-engine-v2-package.zip
git status
git add upset-parlay-engine functions
git commit -m "Upgrade Upset Parlay Engine to v2.0 (Ticket Vault, Cashout Auditor, 1-Cr Refresh, B2B/ATS/Weather, Deep Links)"
git push origin main
```

---

## 2. Cloudflare Pages Secrets & Bindings

1. **`PARLAY_ENGINE_PASSWORD`** *(Required Secret)*: Controls the Matrix passkey screen. Changing it in Cloudflare and redeploying immediately invalidates all old sessions.
2. **`PARLAY_KV`** *(Recommended KV Binding)*: Powers:
   * Per-sport 18-hour daily caching (1-credit single-sport refreshes + 2-credit Serie A/La Liga toggle).
   * Morning Open odds snapshots (for live `STEAM`/`DRIFT` badges and Closing Line Value).
   * Cross-device **Ticket Vault** persistence (Module 05).
   * 3-hour caching of ESPN L5/B2B/ATS/Weather/Injury matchup intel.
3. **`ODDS_API_KEY`** *(Existing Secret)* — or optionally add a separate **`PARLAY_ODDS_API_KEY`** secret if you want to isolate this private engine's 500-credit monthly quota from the public `odds-reality-lab` tool.

---

## 3. Keeping This Project Off Public GitHub (Whenever You're Ready)

Because `digital-strategy-lab` is currently pushed to `github.com/cgibsapps/digital-strategy-lab`, if that repo is Public, anyone browsing GitHub can see the `upset-parlay-engine/` folder (your password itself is safe in Cloudflare Secrets, never in Git). Two clean ways to hide it whenever you want:

* **Option A (Fastest — 30 seconds):** Switch `cgibsapps/digital-strategy-lab` to **Private** in GitHub (**Settings → Danger Zone → Change visibility → Private**). Cloudflare Pages deploys seamlessly from private GitHub repos on the Free tier, and `cgibsonlab.com` stays 100% public.
* **Option B (Keep `digital-strategy-lab` Public, hide ONLY the parlay tool):** Move `upset-parlay-engine/` and its `functions/api/parlay-*.js` files into a separate **Private** GitHub repo deployed to its own Cloudflare Pages project (e.g., `engine.cgibsonlab.com`), then `git rm -r upset-parlay-engine functions/upset-parlay-engine functions/api/parlay-*.js functions/api/_parlayAuthHelper.js` from your public lab repo.
