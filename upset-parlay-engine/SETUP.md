# Upset Parlay Engine — Deployment & Cloudflare Password Guide

This standalone Matrix-themed project is designed to live privately at:
**`https://cgibsonlab.com/upset-parlay-engine`**

It is **not linked** from `index.html`, `hub.js`, `job-packs.js`, or any other page on your site, and automatically sends `X-Robots-Tag: noindex, nofollow, noarchive` headers via `functions/upset-parlay-engine/_middleware.js`.

---

## 1. Install into Your Repo & Push to GitHub

Unzip `upset-parlay-engine-package.zip` directly inside the root of your `digital-strategy-lab/` repository so the folders merge cleanly:

```text
digital-strategy-lab/
├── upset-parlay-engine/            <-- NEW (standalone Matrix app)
└── functions/
    ├── api/
    │   ├── _parlayAuthHelper.js    <-- NEW (HMAC-SHA256 cookie auth)
    │   ├── parlay-auth.js          <-- NEW (verifies PARLAY_ENGINE_PASSWORD)
    │   ├── parlay-slate.js         <-- NEW (auth-gated FanDuel + ESPN Scoreboard proxy)
│   └── parlay-intel.js         <-- NEW (auth-gated lazy ESPN L5/injuries/wire proxy)
    └── upset-parlay-engine/
        └── _middleware.js          <-- NEW (noindex + privacy headers)
```

Then push straight to Cloudflare Pages:

```bash
git status
git add upset-parlay-engine functions
git commit -m "Add password-protected Matrix Upset Parlay Engine"
git push origin main
```

---

## 2. Set (or Change) Your Password in Cloudflare Pages

1. Open **Cloudflare Dashboard → Workers & Pages → `digital-strategy-lab` → Settings → Variables and Secrets**.
2. Click **Add** → select **Secret** (encrypted):
   * **Variable name:** `PARLAY_ENGINE_PASSWORD`
   * **Value:** *(your chosen passkey)*
3. Confirm your existing **`ODDS_API_KEY`** secret is still present (this engine reuses it automatically for live FanDuel + Pinnacle/consensus odds!).
4. *(Optional)* To persist the morning odds cache across edge regions even longer, you can bind a Cloudflare KV Namespace named `PARLAY_KV` under **Settings → Bindings** — completely optional because the Cloudflare Edge Cache automatically caches each Eastern morning grab for 18 hours (with a 15-minute server-side refresh lockout).
5. Click **Save**, then trigger a quick **Retry deployment** (under **Deployments**) so the new secret takes effect.

### Changing the Password on the Go
Whenever you want to change the password:
1. Edit `PARLAY_ENGINE_PASSWORD` in Cloudflare Pages → **Settings → Variables and Secrets** and redeploy (~20 seconds, zero code edits).
2. Because every session cookie is HMAC-signed directly with `PARLAY_ENGINE_PASSWORD`, **all previous logins are invalidated immediately** the moment the new password goes live.

---

## 3. Local Testing with Wrangler (Optional)

Create or update `.dev.vars` in the repo root (ignored by Git):

```env
PARLAY_ENGINE_PASSWORD=my-local-pass
ODDS_API_KEY=your_odds_api_key
```

Then run:

```bash
npx wrangler pages dev .
```

Visit `http://localhost:8788/upset-parlay-engine` (if `.dev.vars` doesn't specify `PARLAY_ENGINE_PASSWORD`, localhost accepts `matrix-local`; production always fails closed until `PARLAY_ENGINE_PASSWORD` is configured in Cloudflare).

---

## 4. Odds API Credit Budget (500 Free Credits / Month)

* Standard morning grab (5 core sports: NFL, NBA, NHL, NCAAB, Soccer EPL) with `fanduel,pinnacle,draftkings,betmgm,caesars` costs **5 credits total** (1 credit/sport).
* 1 cached grab per morning × 30 days = **150 credits/month**, leaving **350 credits (~70 manual `[REFRESH FANDUEL ODDS]` clicks/month)**.
* Checking **Include Serie A & La Liga** adds +2 credits on that refresh.
