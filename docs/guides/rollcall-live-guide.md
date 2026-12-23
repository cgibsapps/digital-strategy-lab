# Rollcall Live (v2): Real-Friends Group Trip & Hosting Hub — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** 10 Presets + Custom • Bulk Paste • Zero-Login PINs  
**Live Tool:** `https://cgibsonlab.com/projects/rollcall-live/`  
**Source Folder:** `/projects/rollcall-live/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/rollcall-live))  
**Backend Functions:** `/functions/api/rollcall-trips.js`, `/functions/api/rollcall-auth.js`, `/functions/api/_rollcallAuthHelper.js`  
**D1 Schema & Setup:** `docs/rollcall-d1-schema.sql` and `docs/rollcall-stage2-setup.md`  
**Plain-English Tooltips:** Enabled automatically via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (Plain-English Overview)

Rollcall Live (v2) is the real-world, free-to-run hosting app built for actual friend and family trips. Instead of forcing friends to sign up for accounts, creating a trip mints a random **Unguessable Token** URL locked by two simple numeric PINs: a set-once **6-digit Host PIN** for full organizer access and a changeable **4-digit Guest PIN** for instant friend voting, grocery claiming, arrival matching, and shared notes.

## 2. Why It Works (Problem, Logic & Takeaway)

* **Zero Sign-Up Friction:** Casual friends abandon group planning tools the second a login wall appears. A clean `?app=true` Pure App link plus a 4-digit PIN lets anyone vote or claim groceries in under 10 seconds on their phone.
* **Real Host Controls Without Bloat:** Hosts get a dedicated **Trip Details & Actual Costs** page for real lodging totals, cleaning fees, taxes, deposits, and extra costs—plus a **General Notes Board** separating `🔒 Private Host Only` notes (stripped server-side for guests) from `🌍 Shared with Guests` notes.
* **Dual-Mode Resilience ($0/Month):** Syncs live across phones via free **Cloudflare D1** once `ROLLCALL_DB` is bound, and falls back automatically to `localStorage` when testing locally.

## 3. How It Works Under the Hood

* **`projects/rollcall-live/js/data/presets.js`** — 10 anonymized trip blueprints (`Person 1..N`, `Kid 1..N`), 9-module catalog with plain-English use cases, and 12 destination benchmarks.
* **`projects/rollcall-live/js/utils/tripMath.js`** — Actual-cost rollups, weighted room math, forgiving bulk roster paste parser (supports `|`, `,`, or tabs), crypto random ID generator, and SHA-256 PIN hashing.
* **`projects/rollcall-live/js/services/storageAdapter.js`** — Automatically detects live `/api/rollcall-trips` + `/api/rollcall-auth` endpoints and seamlessly falls back to localStorage offline.
* **`functions/api/rollcall-*.js`** — Cloudflare Pages Functions enforcing Host vs. Guest permissions, server-minted unguessable trip IDs, set-once Host PIN immutability, changeable Guest PINs, and server-side stripping of private host notes for guests.

## 4. Step-by-Step Instructions for Every Segment & Element

1. **5-Step On-Load Tutorial:** First-time visitors walk through the 5 quick screens—or click **Skip Tutorial** anytime (replay via the top **Tutorial** button).
2. **Pick 1 of 10 Trip Suggestions OR Build Custom:** Click any starter blueprint (e.g., *Beach trip with 24 adults & 5 kids*, *International trip with 12 family members*, *Bachelor/Bachelorette for 12*) or scroll to **Build Your Own Trip From Scratch** and check which features apply to auto-wire your dashboard modules.
3. **Lock Your Unguessable Link & PINs:** Choose your **6-digit Host PIN** (locked once set) and **4-digit Guest PIN** (changeable anytime). Rollcall automatically generates a random unguessable URL (`?trip=rc_...`) that cannot be manually overridden.
4. **Customize Modules (`+ / − Modules` Button):** Hosts can turn any of the 9 modules on or off at any time while reading each module's plain-English use case.
5. **Trip Details & Actual Costs Tab:** Enter real base lodging, cleaning fees, taxes, deposit %, due date, occupancy/car caps, and add unlimited itemized extra costs (which also sync into the payment ledger).
6. **Roster & Rooms Tab (Inline Edit + Bulk Paste):** Type directly into any `Person 1` name box to rename inline, or click **Paste Your Roster (Bulk Import)**, copy the provided `Name | Group | Adult/Kid | Origin | Travel Mode | Airport | Room Tier` template, and import your real list in one click.
7. **Payments, Groceries, Outings, Destinations & Arrivals Tabs:** Track payback milestones, claim/buy groceries, vote with opt-out budget protection, compare 12 house-price benchmarks, and match airport arrivals into Overlap Pods.
8. **General Notes Board (`🔒 Private` vs `🌍 Shared`):** Capture anything without a dedicated tracker. Flip visibility per card; guests only ever see Shared notes.
9. **House Ops & Printable Sheet:** Fill in Wi-Fi, lockbox codes, checkout chores, and urgent care details, then click **Print / Save One-Page PDF**.
10. **Share Link & PIN Gate Button:** Copy your clean **Pure App Share Link** (`?app=true`), copy a ready-to-text invite, rotate your 4-digit Guest PIN, download a JSON backup, or click **Lock & Preview PIN Gate** to test the exact Guest experience.

## 5. Key Jargon Decoded

* **Unguessable Token:** A cryptographically random 20-character ID (`rc_...`) baked into the URL so nobody can guess or stumble onto your private trip page.
* **Cloudflare D1:** Cloudflare's free serverless SQLite edge database (5M reads/day, 100k writes/day free) that keeps friends' votes and claims synced across devices at $0/month.
* **Weighted Room Equity / Solo-Fronted Deposit / Greedy Debt Simplification / Overlap Pod:** Shared Rollcall concepts explained in live hover tooltips across the interface.
