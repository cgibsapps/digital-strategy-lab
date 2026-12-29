# Open Tabs Clutter Triager & Errand Batcher — User Guide

## 1. What the Project Is (Plain-English Overview)
Separates mental-clutter exhaustion from calendar load by sorting nagging tasks into 4 trays (with a 10-minute blitz timer) and collapsing scattered weekly chores into one batched Power Block.

## 2. Why It Works
Unfinished micro-tasks create the Zeigarnik effect (background mental drag), and spreading chores across 5–6 days wastes hours in startup/wrap-up context switching.

## 3. How It Works Under the Hood
Persists open tabs in `localStorage['the_168_lab_open_tabs_v1']`, models 18 min switching overhead per fragmented day vs. 15 min once when batched, and exports the batched Power Block to `WeekStore` and `.ics`. All data stays 100% client-side in your browser's `localStorage` with zero backend servers or logins.

## 4. Step-by-Step Instructions
1. Dump nagging unscheduled tasks in **Step 1** and watch your **Background Mental RAM Drag** meter drop as you assign each one to **10m Blitz**, **Batch**, **Park**, or **Delete**.
2. Hit **Start** on the **10-Minute Blitz Sprint** timer to knock out quick items immediately.
3. In **Step 2**, check off your recurring weekly chores (items you sent to **Batch** appear automatically) and set how many separate days you currently spread them across.
4. Pick your ideal Power Block day/time and click **Add Power Block to 168h Grid** or **Download Recurring .ics**.

## 5. Key Jargon Decoded
- **168-Hour Budget:** Total hours in a 7-day week (7 × 24 = 168).
- **Open Margin:** Unscheduled waking hours left after sleep, committed obligations, passive screens, and planned analog time.
- **Zombie Commitment:** A recurring activity with low personal joy and a low real-world consequence of stopping.
- **Zero-Sum Trade-Off:** Because a week cannot expand past 168 hours, every hour added to one bucket must be subtracted from another.
- **Context-Switching Tax:** Lost startup and transition time caused by scattering small chores across many separate days.
- **RFC 5545 (.ics):** Standard calendar file format supported by Apple Calendar, Outlook, and Google Calendar.
