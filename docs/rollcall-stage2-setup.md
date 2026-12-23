# Rollcall Live (Stage 2) — Free Cloudflare D1 Multi-Friend Sync Setup

Rollcall Live (`/projects/rollcall-live/`) works immediately in **Local Mode** (browser `localStorage`) with zero configuration. When you are ready to text a live link to friends so everyone's votes, grocery claims, and arrival times sync across phones and laptops for **$0/month**, attach a free **Cloudflare D1** database in 3 quick steps:

## Step 1: Create Your Free D1 Database
In Cloudflare Dashboard → **Storage & Databases → D1 SQL Database → Create Database**:
* Name it **`rollcall-db`** (free tier includes 5M reads/day, 100k writes/day, and 5 GB storage — no idle pausing).

## Step 2: Run the Schema Once
Either paste the SQL from `docs/rollcall-d1-schema.sql` directly into the Cloudflare D1 **Console** tab and click **Execute**, or run via Wrangler CLI from your repo root:

```bash
npx wrangler d1 execute rollcall-db --remote --file=./docs/rollcall-d1-schema.sql
```

## Step 3: Bind `ROLLCALL_DB` + Signing Secret in Cloudflare Pages
Open Cloudflare Dashboard → **Workers & Pages → your `digital-strategy-lab` project → Settings → Bindings & Variables**:
1. Add a **D1 Database Binding** (for Production & Preview):
   * **Variable name:** `ROLLCALL_DB`
   * **D1 database:** `rollcall-db`
2. Add an encrypted **Environment Variable**:
   * **Variable name:** `ROLLCALL_SESSION_SECRET`
   * **Value:** Any long random string (32+ characters) used to HMAC-sign Host and Guest PIN sessions.
3. Trigger a fresh deploy (or push any commit). The status pill at the top of `/projects/rollcall-live/` will automatically flip from **Local Mode (D1-Ready)** to **Live Cloud Sync (Cloudflare D1)**!

## Sending a Trip Link to Friends
Once you create a trip, click **Share Link & PIN Gate → Copy Pure App Share Link**. It copies a clean standalone link (`https://cgibsonlab.com/projects/rollcall-live/?trip=rc_...&app=true`) that hides portfolio navigation and asks friends only for their name and your **4-digit Guest PIN**—zero accounts or passwords.
