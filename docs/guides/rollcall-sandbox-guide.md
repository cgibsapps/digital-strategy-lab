# Rollcall Sandbox (v1): Adaptive Group Trip Command Center — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** 6 Trip Modes • Weighted Room Math • Zero-PII Demo  
**Live Tool:** `https://cgibsonlab.com/projects/rollcall-sandbox/`  
**Source Folder:** `/projects/rollcall-sandbox/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/rollcall-sandbox))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (Plain-English Overview)

Rollcall Sandbox (v1) is a safe, zero-login public playground for testing an adaptive group-trip command center. It ships with 6 pre-filled real-world scenarios—headlined by a 24-adult, 5-kid Outer Banks beach house reunion—using 100% anonymized placeholders (`Person 1`–`Person 24`, `Kid 1`–`Kid 5`) so visitors can poke every slider, toggle, and calculator without touching personal data.

The core "aha" moment happens in the first 15 seconds: clicking a Trip Mode (like *Beach House*, *International*, or *Bach Weekend*) reshapes the dashboard's active modules and fairness rules automatically—applying Kids Free math, EUR FX buffers, Honoree Pays $0 redistribution, or Weighted Room Equity live.

## 2. Why It Works (Problem, Logic & Takeaway)

* **The Real-World Friction:** Group trips rarely break because of bad destinations—they break over awkward money math (one host fronting $7,400+ on a credit card), unfair flat splits between oceanfront Kings and bunk rooms, duplicate grocery runs, and uncoordinated airport rides.
* **The Math Behind the Calm:**
  * **Weighted Room Equity** assigns fair multipliers (`Primary En-Suite 1.25x`, `Standard Queen 1.0x`, `Shared Hall Bath 0.9x`, `Twin / Bunk 0.72x`) so nobody overpays for a bunk bed.
  * **Greedy Debt Simplification** condenses dozens of messy IOUs into the minimum number of clean Venmo/Zelle transfers.
  * **Cancel-Out Risk Buffer** lets hosts preview how much everyone's share jumps if 1–6 adults cancel before booking.
* **Honest Guardrails:** Destination benchmarks are curated nightly ranges (before cleaning fees, taxes, and holiday surges) designed for transparent group voting rather than live booking quotes.

## 3. How It Works Under the Hood

* **`projects/rollcall-sandbox/index.html`** — Semantic shell linking `/styles.css`, `/editorial-theme.css`, `/assets/lab-jargon-tooltips.js`, and ES module entry point.
* **`js/data/tripPresets.js`** — Separated anonymized data for all 6 Trip Modes and 8 destination house benchmarks.
* **`js/utils/tripMath.js`** — Pure functions for weighted room shares, greedy debt simplification, opt-in outing pricing, and airport Overlap Pods.
* **`js/services/tripStore.js`** — Repository Adapter (`LocalStorageAdapter` active now) showing the clean handoff path to Stage 2 (`rollcall-live`).
* **`js/main.js`** — Renders mode switcher, live KPIs, 6 interactive tabs, copyable nudges, and the JSON snapshot modal.

## 4. Step-by-Step Instructions for Every Segment & Element

1. **Switch Trip Modes (Top Preset Bar):** Click any of the 6 buttons (*Beach House 24A+5K*, *Everyone Flies*, *International*, *Hometown Host*, *Local Meetup*, *Bach Weekend*) to swap the entire scenario, currency, and active tabs.
2. **Copy Group RSVP Nudge (Trip Banner):** Click **Copy Group RSVP Nudge** to copy a ready-to-send message listing only unconfirmed guests.
3. **Roster & Rooms Tab:** Toggle **Weighted Room Equity** or **Honoree Pays $0**, change any adult's Room Tier dropdown, or click any **Payment Status** pill (`Committed → Deposit Paid → Balance Paid → Waived`) to update totals instantly.
4. **Payments & Payback Tab:** Drag the **Cancel-Out Risk Buffer** slider (0–6 drop-outs), log a new expense in the ledger form, inspect the **Minimum-Transfer Settle-Up Plan**, and click **Copy Friendly Venmo / Zelle Reminder**.
5. **Groceries & Supplies Tab:** View headcount-scaled quantities, click **Claim** or **Mark Bought** on any row, or add a new item below.
6. **Outing Voting Tab:** Click **Must Do**, **Down**, **Pass**, or **Hard Veto** on any outing card and watch the **Live Opt-In Cost** update strictly across opted-in guests.
7. **Destination Benchmarks Tab:** Review house nightly ranges matched automatically to your group's bedroom tier and click **+1 Ranked Vote**.
8. **Arrivals & Carpool Tab:** Inspect auto-grouped **Airport Overlap Pods** showing flyers landing at the same airport plus open driver seats.
9. **Storage Adapter & Reset Demo (Series Bar):** Inspect/copy/download the active trip JSON snapshot, reset the sandbox to defaults, or click **v2 · Rollcall Live** to run a real trip with friends.

## 5. Key Jargon Decoded

* **Weighted Room Equity:** Adjusting lodging shares by room quality (en-suite King vs. twin bunk) instead of charging every adult the same flat number.
* **Solo-Fronted Deposit:** A large booking payment put on one host's credit card upfront that the rest of the group pays back in milestones.
* **Cancel-Out Risk Buffer:** A quick stress test showing how much remaining guests' shares rise if people drop out before the balance is due.
* **Greedy Debt Simplification:** A math routine that matches the biggest debtor with the biggest creditor to settle group expenses in the fewest transfers.
* **Overlap Pod:** An automatic cluster of travelers arriving at the same airport around the same window so they can split a rental car or rideshare.
