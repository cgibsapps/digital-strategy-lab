# The 168 Lab — Suite User Guide

## 1. What The 168 Lab Is (Plain-English Overview)
Every person on earth gets the exact same weekly budget: **168 hours**. Yet most time-management tools assume you are perpetually over-scheduled and just need to hustle harder. **The 168 Lab** is an 8-module, 2-wing life organization workbench that diagnoses what is *actually* going on with your week—whether you are **Over-Packed**, **Screen-Leaking**, **Under-Scheduled**, or in the **Goldilocks Zone**—and gives you hands-on interactive tools to fix that specific problem and export real blocks straight to your calendar.

## 2. Why It Works
- **Different bottlenecks need different remedies:** Giving a burned-out over-scheduler more hobbies makes them miserable; telling an under-busy person to "cut commitments" leaves them drifting. Diagnosing your exact state first changes the entire playbook.
- **Zero-sum physics beats wishful thinking:** Every "yes" has to come out of another bucket (sleep, margin, screen time, or another obligation). Making trade-offs visible prevents quiet burnout.
- **Shared state across tabs:** You map your week once in Part 01, and Parts 02, 03, 05, and 06 all read and write to that exact same live schedule in your browser.
- **Co-mounted Lab power tools:** Instead of reinventing great tools already in the lab, The 168 Lab mounts **The Analog Button** (1,292 screen-free activities), **Anti-Algorithm Learning Diet**, and **The Ordinary Tuesday Architect** right alongside the five new weekly-time modules.

## 3. How It Works Under the Hood
- **Workbench Shell:** `projects/the-168-lab/index.html` mounts into `/assets/lab-workbench.js` (v2.0) with a 2-Wing Switcher (`Wing 01 · Audit & Rebalance` and `Wing 02 · Rhythm & Clear Headspace`).
- **Shared Local Engine:** `/projects/the-168-lab/shared/week-store.js` stores your weekly schedule in `localStorage` under `the_168_lab_week_v1` and syncs across iframes via `storage` events.
- **Calendar Export Engine:** `/projects/the-168-lab/shared/calendar-export.js` builds standards-compliant RFC 5545 `.ics` files (for Apple Calendar and Outlook) and one-click Google Calendar deep-links.
- **Privacy Boundary:** 100% client-side. No accounts, no calendar OAuth tokens, no cloud servers—your schedule never leaves your device.

## 4. Step-by-Step Instructions Across Both Wings
### Wing 01 — Audit & Rebalance Your 168 Hours
1. **Part 01 · 168-Hour Week Canvas (`week-168-canvas`):** Start with one of 4 presets or map your own sleep, work, screen time, admin, commitments, and analog blocks. Check your Busyness Gauge and click the recommended next step.
2. **Part 02 · Screen-Time Swap & Interest Prober (`screen-swap-prober`):** Select a passive screen window pulled from Part 01, tap your realistic energy and curiosity pulls, and swap those hours 1-for-1 for offline activities.
3. **Part 03 · Priority Ranker & Joy Pruner (`priority-joy-pruner`):** Run forced-choice head-to-head duels, inspect your Joy vs. Drop-Cost 2x2 matrix to catch Zombie Commitments, shrink or drop low-joy obligations, and copy a polite exit text.
4. **Part 04 · The Analog Button (`analog-button`):** Co-mounted from the lab—spin across 1,292 screen-free ideas with 21 qualifiers and block them straight to your calendar when you are under-scheduled.

### Wing 02 — Rhythm & Clear Headspace
5. **Part 05 · The "Yes" Trade-Off Simulator (`yes-tradeoff-sim`):** Drop in a tempting new commitment (with realistic prep/transit overhead) and fund 100% of its hours out of real buckets before saying yes.
6. **Part 06 · Open Tabs & Errand Batcher (`open-tabs-batcher`):** Clear nagging unscheduled mental tasks into 4 trays (with a 10-minute blitz timer) and collapse fragmented chores into one batched weekly `.ics` Power Block.
7. **Part 07 · Anti-Algorithm Learning Diet (`anti-algorithm-learning-diet`):** Co-mounted from Human OS—upgrade remaining screen time from algorithmic feeds to intentional deep curiosity.
8. **Part 08 · The Ordinary Tuesday Architect (`ordinary-tuesday-architect`):** Co-mounted from Human OS—zoom out from this week's grid to align your ordinary weekday, Not-To-Do List, and 50% Chaos Week rule.

## 5. Key Jargon Decoded
- **168-Hour Budget:** The exact number of hours in 7 days (7 × 24 = 168). Treating it as a hard ceiling exposes hidden overbooking.
- **Committed Load %:** Share of your waking hours locked into work, commute/admin, and recurring obligations.
- **Open Margin:** Unscheduled waking hours left after sleep, obligations, screen time, and planned analog activities.
- **Zombie Commitment:** A recurring obligation that delivers low joy/energy and has a low real-world consequence if you quit or scale it back.
- **Context-Switching Tax:** Mental startup and wrap-up time lost every time you fragment small errands across many days instead of batching them.
- **RFC 5545 (.ics):** The universal open calendar file format imported by Apple Calendar, Outlook, and Google Calendar.
