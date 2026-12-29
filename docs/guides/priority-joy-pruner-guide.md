# Priority Ranker & Joy-vs.-Obligation Pruner — User Guide

## 1. What the Project Is (Plain-English Overview)
Uses quick head-to-head forced-choice duels and a live 2x2 Joy vs. Drop-Cost matrix to expose low-joy Zombie Commitments, reclaim hours live on your grid, and draft polite exit scripts.

## 2. Why It Works
When people rate commitments independently, almost everything scores a 7 or 8 out of 10. Forced-choice matchups force honest trade-offs.

## 3. How It Works Under the Hood
Filters non-core commitments from `WeekStore`, runs up to 10 randomized pairwise duels, plots SVG coordinates by Joy (1–5) vs. Drop Cost (1–5), and updates or deletes blocks in `WeekStore`. All data stays 100% client-side in your browser's `localStorage` with zero backend servers or logins.

## 4. Step-by-Step Instructions
1. In **Step 1**, click whichever commitment you would keep in each head-to-head matchup (or add extra commitments via the quick-add bar).
2. Inspect the **Step 2 Joy vs. Cost-of-Quitting Map**—red dots in the bottom-left quadrant are your prime **Zombie Cut Targets**.
3. In **Step 3**, fine-tune any item's Joy or Drop Cost sliders, then click **Shrink 50%**, **Pause 30d**, or **Drop** to reclaim hours live.
4. Pick a tone (*Warm & Direct, Professional, Short & Firm*) in the **Ready-to-Send Exit Text** drawer and click **Copy Script**.

## 5. Key Jargon Decoded
- **168-Hour Budget:** Total hours in a 7-day week (7 × 24 = 168).
- **Open Margin:** Unscheduled waking hours left after sleep, committed obligations, passive screens, and planned analog time.
- **Zombie Commitment:** A recurring activity with low personal joy and a low real-world consequence of stopping.
- **Zero-Sum Trade-Off:** Because a week cannot expand past 168 hours, every hour added to one bucket must be subtracted from another.
- **Context-Switching Tax:** Lost startup and transition time caused by scattering small chores across many separate days.
- **RFC 5545 (.ics):** Standard calendar file format supported by Apple Calendar, Outlook, and Google Calendar.
