# DAR Digital Ops Command Workbench — Plain-English Guide & User Manual

## 1. What the Project Is (Plain-English Overview)
The **DAR Digital Ops Command Workbench** (`/dar-command/`) is a hidden, password-gated operational dashboard built for managing a 3-domain university advancement web ecosystem (`alum.howard.edu`, `giving.howard.edu`, `dar.howard.edu`), Mailchimp alumni email campaigns, asynchronous stakeholder outreach, and monthly executive reporting from one screen.

* **The Problem It Solves:** In a niche solo web role where 95% of the week is spent waiting on colleagues across seven teams, reactive inbox checking keeps work invisible and forces unnecessary hallway or in-person chasing.
* **The Core "Aha" Moment:** Flip one switch in the top bar (or launch directly from the lock screen) to turn on **Interview Mode**, which scrubs colleague names, emails, donor names, and sensitive figures live—transforming your real daily work engine into an instant, NDA-safe portfolio demonstration.

## 2. Why It Works
* **Async-First Design (Replacing Meetings & Hallway Chasing):** Every request uses structured 2-minute fill-in-the-blank submission kits and a calm 5-stage follow-up ladder (`Day 0 Warm Request` → `Day 2 Casual Bump` → `Day 4 Friendly Bump` → `Day 8 Firm Deadline + Default Action` → `Day 12 Polite Manager CC / Blocker Log`). Colleagues get crystal-clear prompts they can answer in two minutes, and delays are objectively logged rather than silently falling on you.
* **Zero-Waiting Productivity:** Even when colleagues are slow to reply, the **Independent Solo Cleanup Queue** (seeded from your 709-URL sitemap audit and live screenshots) always gives you high-value, visible wins you can ship solo.
* **Executive Visibility Without Scope Creep:** The **Monthly 1-Page Impact Brief** turns GA4 snapshots, Mailchimp Open/CTR rates, solo technical fixes, and async hours saved into a calm, printable PDF or email summary that makes the business case for compensation growth and fully remote flexibility.

## 3. How It Works Under the Hood
* **Hidden Route Architecture:** Lives at `/dar-command/` with `<meta name="robots" content="noindex, nofollow">` and zero links in `index.html`, `hub.js`, `assets/lab-workbench-registry.js`, or `_redirects`.
* **Modular Client-Side Files (`dar-command/js/`):**
  * `data/ecosystemData.js` — Tracked pages across all 3 domains, Q8 team-embed checklist, Q11 709-URL sitemap cleanup queue, and Q12 missing-content matrix.
  * `data/orgData.js` — 7 DAR teams, 26+ staff with `Profiles.Howard.edu` audit flags, key gatekeepers, meeting cadence, and Interview Mode scrubbing maps.
  * `data/calendarMailData.js` — 12-month annual calendar anchored to real 2024–2026 sitemap campaigns and confirmed 2027 dates, Q14 lead times (24w / 10w / 8w / 4w), seasonal swap playbooks, and Mailchimp QA/segments.
  * `data/opsTemplatesData.js` — 8 Outlook/Teams outreach templates, 5-stage escalation ladder, 4 self-serve async kits, 10-row JD scorecard, Friction Log, and FY26 GA4 baselines.
  * `engine/privacyEngine.js` — Real-time Interview Mode anonymizer (Default: scrubs staff/leadership names, emails, donor names & dollar totals; Optional toggle: full Meridian University white-label).
  * `engine/dailyAdvisor.js` — Date-aware daily page recommendation engine, lead-time clock calculator, and automatic Day 2/4/8/12 escalation resolver.
  * `engine/stateStore.js` — Automatic browser `localStorage` persistence, JSON backup export/import, and Cloudflare D1/KV cloud sync adapter.
* **Serverless Sync & Auth (`functions/api/` + `docs/`):**
  * `functions/api/dar-auth.js` — Verifies passcode against Cloudflare env var `DAR_COMMAND_PASSCODE` (falls back to `bison-ops-2027` locally) and issues an HMAC-signed session token.
  * `functions/api/dar-state.js` — Syncs your workspace JSON to Cloudflare D1 (`DAR_COMMAND_DB`) or KV (`DAR_COMMAND_KV`) so your work computer and home Mac stay in sync.
  * `docs/dar-command-d1-schema.sql` — Single-table SQL schema for Cloudflare D1.

## 4. Step-by-Step Instructions for Every Section
1. **Lock Screen:** Enter your passcode to unlock your real workspace, OR click **Launch Interview Mode** / **Full White-Label Demo** to enter with sensitive details scrubbed before anything renders.
2. **Top Command Bar:** Use **Active Date** (or **Jump Season...**) to test any week of the year. Click **Interview Mode: OFF/ON** at any moment to scrub/unscrub live.
3. **Tab 1 — 9 AM Brief:** Your morning home screen showing (1) overdue follow-up nudges, (2) daily seasonal page suggestions, (3) Mailchimp countdown & QA progress, (4) upcoming 24w/8w outreach triggers and logged blockers, and (5) 1-click Outlook/Teams outreach launchers.
4. **Tab 2 — Web Ecosystem & Cleanup:** Filter pages by domain or health state, check off **Team block live** as you roll out the Institutional Stewardship template across 10 key pages, click **Mark Updated** to increment your monthly counter, and work through the **Independent Solo Cleanup Queue** during downtime.
5. **Tab 3 — Outreach & Follow-Ups:** Pick any of the 8 templates + recipient + page, then click **Open in Outlook (`mailto`)**, **Copy Short Teams Ping**, or **+ Log Sent & Start Clock** to arm the automatic Day 2/4/8/12 ladder. Use the bottom **Self-Serve Kits** to paste 2-minute intake prompts into Teams or email.
6. **Tab 4 — Mailchimp & Email:** Track the active *Beyond the Yard* issue, complete the 8-point Pre-Flight QA Checklist, click **Mark Sent & Trigger Web Sync** to pair email sends with web archive updates, review the 7-tag cleanup plan and 5 missing email pitches, and paste any story into the **Cross-Channel Repurposing Helper** for instant Drupal + UTM-tagged Mailchimp + Sidebar copy.
7. **Tab 5 — Staff, Teams & Cadence:** Reference gatekeeper reach playbooks, check off **Running Async** as you shift teams off in-person meetings, and audit missing `Profiles.Howard.edu` staff across all 7 DAR units.
8. **Tab 6 — Annual Calendar & Playbooks:** Inspect all 12 months with auto-calculated "First Reach-Out" dates (based on your 24w/10w/8w/4w rules) and follow the 6 Seasonal Content Swap Playbooks.
9. **Tab 7 — Impact Brief & Receipts:** Update monthly GA4, Mailchimp, and ops totals, then click **Print / Save 1-Page PDF** or **Copy Executive Email** to send leadership a crisp monthly brief. Use the **JD Scorecard** and **CMS Friction & OUC Ticket Log** to track permission blockers objectively.
10. **Tab 8 — Sync & Guardrails:** Fine-tune Interview Mode options, export/import JSON backups, trigger manual cloud sync, or reset to seed data.

## 5. Key Jargon Decoded
* **UTM Parameters (`utm_source`, `utm_medium`, `utm_campaign`):** Short tracking tags added to the end of a link in Mailchimp so Google Analytics can prove how many website visits came from your newsletter.
* **CTR (Click-Through Rate):** The percentage of email recipients who clicked at least one link—much more reliable than Open Rate, which Apple Mail Privacy Protection inflates.
* **Canonical URL:** The single "official" web address search engines should index when duplicate pages exist across domains (such as `dar.howard.edu` vs. `giving.howard.edu`).
* **HMAC Session Token:** A tamper-proof digital pass signed on Cloudflare's server after you enter your passcode so your browser can save updates securely without exposing your password.
* **Cloudflare D1:** Cloudflare's free serverless SQLite database that syncs your dashboard JSON cleanly across work and home computers.
