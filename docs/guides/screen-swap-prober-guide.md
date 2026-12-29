# Screen-Time Swap & Interest Prober — User Guide

## 1. What the Project Is (Plain-English Overview)
Audits the exact hours you lose to passive screens, converts them into full 16-hour waking days per year, probes your real energy and curiosity, and swaps phone blocks for realistic offline activities.

## 2. Why It Works
Willpower alone fails against algorithmic feeds. Matching an offline replacement to your *actual energy level* at that time of day makes the swap stick.

## 3. How It Works Under the Hood
Reads all `category === 'screen'` blocks from `the_168_lab_week_v1`, scores 24 curated replacements across 5 preference dimensions, and writes swaps directly back to `WeekStore`. All data stays 100% client-side in your browser's `localStorage` with zero backend servers or logins.

## 4. Step-by-Step Instructions
1. Check the **Annual Screen-Drift X-Ray** at the top to see how many full 16-hour waking days per year your current passive screen blocks consume.
2. Click any screen window in **Step 1** and tag its trigger (*Morning Bed-Scroll, Post-Work Decompression, Couch Second-Screen, Late-Night Rabbit Hole*).
3. In **Step 2**, honestly select your energy level during that window, preferred mode, budget ceiling, and 1–3 curiosity domains.
4. In **Step 3**, click **Swap Into Window** on any top match to replace (or trim) the screen block directly on your 168-Hour Canvas, or export it via `.ics` / GCal.

## 5. Key Jargon Decoded
- **168-Hour Budget:** Total hours in a 7-day week (7 × 24 = 168).
- **Open Margin:** Unscheduled waking hours left after sleep, committed obligations, passive screens, and planned analog time.
- **Zombie Commitment:** A recurring activity with low personal joy and a low real-world consequence of stopping.
- **Zero-Sum Trade-Off:** Because a week cannot expand past 168 hours, every hour added to one bucket must be subtracted from another.
- **Context-Switching Tax:** Lost startup and transition time caused by scattering small chores across many separate days.
- **RFC 5545 (.ics):** Standard calendar file format supported by Apple Calendar, Outlook, and Google Calendar.
