# 168-Hour Week Canvas & Busyness Gauge — User Guide

## 1. What the Project Is (Plain-English Overview)
Maps your entire 7-day week against a hard 168-hour ceiling and diagnoses whether you are Over-Packed, Screen-Leaking, Under-Scheduled, or in the Goldilocks Zone.

## 2. Why It Works
Visualizing all 7 buckets in one stacked bar turns vague feelings of 'I feel busy' or 'where did my week go?' into concrete numbers.

## 3. How It Works Under the Hood
Reads/writes `localStorage['the_168_lab_week_v1']` via `/projects/the-168-lab/shared/week-store.js` and generates `.ics` and Google Calendar links via `calendar-export.js`. All data stays 100% client-side in your browser's `localStorage` with zero backend servers or logins.

## 4. Step-by-Step Instructions
1. Click any of the 4 preset pills (*Screen-Leaking Drift, Burned-Out Over-Scheduler, Quiet Under-Scheduled, Balanced Goldilocks*) to see how each state looks.
2. Adjust the **Sleep / Night** slider (5h–10h) to set your real waking-hour ceiling.
3. Read the **Busyness Gauge & Verdict Box** on the right—click its primary button to jump straight to the matching workbench tool.
4. Click any block on the **7-Day Weekly Grid** (or use the Day Tabs on mobile) to edit its title, day, start time, duration, joy score, or drop cost—or export it directly to `.ics` / Google Calendar.
5. If you are Under-Scheduled, scroll to **Drop Analog Anchors** to add curated screen-free rituals in one click, then click **Download All Analog (.ics)**.

## 5. Key Jargon Decoded
- **168-Hour Budget:** Total hours in a 7-day week (7 × 24 = 168).
- **Open Margin:** Unscheduled waking hours left after sleep, committed obligations, passive screens, and planned analog time.
- **Zombie Commitment:** A recurring activity with low personal joy and a low real-world consequence of stopping.
- **Zero-Sum Trade-Off:** Because a week cannot expand past 168 hours, every hour added to one bucket must be subtracted from another.
- **Context-Switching Tax:** Lost startup and transition time caused by scattering small chores across many separate days.
- **RFC 5545 (.ics):** Standard calendar file format supported by Apple Calendar, Outlook, and Google Calendar.
