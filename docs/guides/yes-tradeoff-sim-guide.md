# The 'Yes' Trade-Off Simulator — User Guide

## 1. What the Project Is (Plain-English Overview)
Enforces zero-sum 168-hour physics whenever you are tempted to take on a new project, board seat, hobby, or training plan—requiring you to fund 100% of its true hours before locking it in.

## 2. Why It Works
Most people underestimate new commitments by 15–35% (ignoring transit, prep, and recovery) and assume they will magically fit into an already full week.

## 3. How It Works Under the Hood
Computes `trueCost = statedHrs * (1 + overheadPct / 100)`, reads live bucket capacities from `WeekStore`, disables saving until `remaining === 0`, and applies trims across lowest-joy blocks when committed. All data stays 100% client-side in your browser's `localStorage` with zero backend servers or logins.

## 4. Step-by-Step Instructions
1. Click one of the 8 realistic presets in **Step 1** or type your own new commitment, stated weekly hours, and realistic prep/transit tax.
2. Compare the **Before vs. After 168h Bars** to see where your week gets squeezed.
3. In **Step 2**, drag the funding sliders (Screen Time, Open Margin, Commitments, Analog, or Sleep) until the meter reaches **100% Funded**—or click **Auto-Fund Cleanest Trade**.
4. Click **Lock In Trade & Add to Week** (writes to Tab 01 + downloads `.ics`), or click **Copy Polite 'No'** if the trade isn't worth the cost.

## 5. Key Jargon Decoded
- **168-Hour Budget:** Total hours in a 7-day week (7 × 24 = 168).
- **Open Margin:** Unscheduled waking hours left after sleep, committed obligations, passive screens, and planned analog time.
- **Zombie Commitment:** A recurring activity with low personal joy and a low real-world consequence of stopping.
- **Zero-Sum Trade-Off:** Because a week cannot expand past 168 hours, every hour added to one bucket must be subtracted from another.
- **Context-Switching Tax:** Lost startup and transition time caused by scattering small chores across many separate days.
- **RFC 5545 (.ics):** Standard calendar file format supported by Apple Calendar, Outlook, and Google Calendar.
