# Stampbook (Stage 2) — Free Cloudflare D1 Global Community Setup

Stampbook (`/projects/stampbook/`) works immediately in **Local Mode** with zero configuration. When you want Public (**"User-Created"**) bucket lists, community upvotes, adoption counters, 4-digit Author Edit PINs, short `?list=sb_...` share URLs, and self-moderating spam/report protection to sync globally across every visitor for **$0/month**, attach a free **Cloudflare D1** database in 3 quick steps (identical to Rollcall Live):

---

## Step 1: Create Your Free D1 Database
In **Cloudflare Dashboard → Storage & Databases → D1 SQL Database → Create Database**:
* Name it **`stampbook-db`** *(Cloudflare's free D1 tier includes 5 million row reads/day, 100,000 row writes/day, and 5 GB storage with zero idle pausing).*

---

## Step 2: Run the Stage 2 Schema Once
Paste the contents of `docs/stampbook-d1-schema.sql` into the Cloudflare D1 **Console** tab for `stampbook-db` and click **Execute** — OR run via Wrangler CLI from your repo root:

```bash
npx wrangler d1 execute stampbook-db --remote --file=./docs/stampbook-d1-schema.sql
```

This creates three lean tables:
* `stampbook_public_lists` — Public ("User-Created") bucket lists, salted SHA-256 4-digit Edit PIN hashes, adoption/upvote counts, and active/flagged status.
* `stampbook_rate_limits` — Hourly publish rate-limiting (max 8 lists/hour per daily-salted hashed IP — zero raw IPs stored).
* `stampbook_reactions` — Duplicate-report guard so 3 unique traveler flags auto-hide spam lists cleanly.

---

## Step 3: Bind `STAMPBOOK_DB` in Cloudflare Pages & Push
Open **Cloudflare Dashboard → Workers & Pages → `digital-strategy-lab` → Settings → Bindings**:
1. Click **Add → D1 Database** (for **Production** and **Preview**):
   * **Variable name:** `STAMPBOOK_DB` *(must be exact, all caps)*
   * **D1 database:** `stampbook-db`
2. *(Optional Admin Moderation Key):* Under **Settings → Variables and Secrets**, you can optionally add an encrypted secret named `STAMPBOOK_ADMIN_KEY` if you ever want to delete/edit any community list via API header `X-Stampbook-Admin` without knowing the author's PIN. (You can also edit or delete rows directly in Cloudflare Dashboard's D1 Console anytime.)
3. Push `functions/api/stampbook-lists.js` and the updated `projects/stampbook/` files to GitHub (or click **Retry deployment** in Cloudflare Pages so the new binding attaches).

---

## How to Verify Stage 2 Is Live
1. Hard-refresh `https://cgibsonlab.com/projects/stampbook/` (or open the **Stampbook Atlas** tab inside `/projects/travel-command-suite/`).
2. The top-right status pill will flip automatically from amber/local **Local Mode (D1-Ready)** to green **Live Cloud Sync (Cloudflare D1)**.
3. Open **Tab 03 — Community & Custom**, publish a test Public list with a 4-digit Edit PIN, then open an Incognito window (or your phone) to confirm it appears globally, upvotes/adoptions persist, and clicking **Share** copies a clean short `?list=sb_...` link!

## Privacy Boundary (Unchanged in Stage 2)
* **Always Local in Visitor Browser:** Personal stamps, trip years/memories, wishlists, and **Private** bucket lists never leave the visitor's device (zero accounts, zero PII).
* **Synced Globally in D1:** Strictly **Public ("User-Created")** lists, aggregate upvote/adoption counts, and daily-salted SHA-256 anti-spam hashes.
