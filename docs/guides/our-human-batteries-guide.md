# Our Human Batteries — Complete 8-Module Two-Wing Guide & Step-by-Step User Manual

**Track:** Track 04 — Everyday Life & Culture (`human-play` district)  
**Category Tag:** 8-Module Physiology & Energy Mechanics Workbench • 2 Balanced Wings • Zero Logins  
**Live Workbench:** `https://cgibsonlab.com/projects/our-human-batteries/` (Shortcuts: `/batteries` or `/energy`)  
**Plain-English Tooltips:** Enabled automatically via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (Plain-English Overview)
**Our Human Batteries** is an 8-module interactive workbench organized cleanly into **two 4-module wings** (`Clocks, Fuel & Focus` + `Load, Stress & Sleep Architecture`). All eight simulators share one browser-local **Shared Energy Profile** (wake time, bedtime, chronotype, caffeine metabolism speed, and current life stress) so everyday physiology becomes transparent, draggable physics instead of vague wellness clichés.

### Wing 01 · Clocks, Fuel & Focus (Parts 01–04)
1. **Caffeine Half-Life & Sleep-Debt Curve Simulator** (`/projects/caffeine-sleep-curve/`) — Drag daily drinks on a 48-hour curve to see bedtime residual caffeine, calculate your Hard Curfew, and expose the 7-day sleep-debt illusion.
2. **Circadian Light & Focus Window Mapper** (`/projects/circadian-focus-mapper/`) — Tune morning outdoor daylight and evening screens to map Peak Focus, Post-Lunch Trough, and **DLMO**, then drag workday blocks to cut friction.
3. **Ultradian Focus & "Fake Rest" Designer** (`/projects/ultradian-focus-designer/`) — Compare 4-hour nonstop grinds, 25/5 Pomodoro, and 90/20 Ultradian waves—and quantify the battery tax of phone-scroll "Fake Rest."
4. **Post-Meal Energy & Crash Curve Lab** (`/projects/post-meal-energy-lab/`) — Pure meal-composition energy physics (zero calorie dieting): test lunch archetypes, **Fiber & Protein First** sequencing, and a **12-Minute Post-Meal Walk** to flatten the 3:15 PM brain-fog cliff.

### Wing 02 · Load, Stress & Sleep Architecture (Parts 05–08)
5. **Sustainable Training Load (Zone 2 vs. Burnout) Planner** (`/projects/sustainable-training-planner/`) — Build a 7-day workout board, expose the moderate-hard "Gray Zone" trap, scale recovery capacity by life stress, and test 1-click **Bad Week Auto-Downshift**.
6. **The Allostatic Stress Bucket** (`/projects/allostatic-stress-bucket/`) — Stack short sleep, calls, hard workouts, commutes, and drinks into one shared vessel to see why one tiny 5:30 PM email sparks overflow—and test which recovery valves drain fastest.
7. **Breath Mechanics & Vagal Brake Pacer** (`/projects/breath-vagal-pacer/`) — Run a 60-second animated diaphragm pacer paired with a live **Respiratory Sinus Arrhythmia** heart-rate wave showing physically why longer exhales calm your nervous system.
8. **Nightcap, Room Temp & Sleep Architecture X-Ray** (`/projects/sleep-architecture-xray/`) — Explore an 8-hour stepped **Sleep Stage Hypnogram** exposing why evening drinks speed sleep onset while shredding second-half REM, plus bedroom temp and the counterintuitive **Warm Bath Effect**.

## 2. Why It Works
* **Balanced 4 + 4 Two-Wing Navigation:** Because the suite holds 8 modules split 4 + 4 across two distinct wings, `assets/lab-workbench.js` automatically activates the clutter-free **2-Tier Wing + Tab Switcher** (showing only 4 numbered tabs at a time on desktop and grouped sections in the mobile bottom sheet).
* **Cross-Module Biological Feedback:** Your bedtime anchors both the Caffeine Curfew (Part 01) and the 8-hour Sleep Hypnogram clock (Part 08); your wake time & chronotype align both Circadian Focus (Part 02) and the Post-Meal Circadian Dip overlay (Part 04); syncing your Allostatic Stress Bucket (Part 06) dynamically shifts your safe Training Load ceiling (Part 05).
* **Honest Educational Guardrails:** Zero logins, zero tracking, zero medical prescriptions—every model displays clear assumptions and Grade-9 formulas inside both the page details and the **How It's Built** X-Ray drawer.

## 3. How It Works Under the Hood
* **Workbench Shell (`projects/our-human-batteries/index.html`):** Runs on `assets/lab-workbench.js` v2.0 with keep-alive iframe mounting, `?module=` deep-linking, skippable 3-slide `? Tour`, and 2-wing switching.
* **Shared State (`assets/human-batteries-shared.js`):** Persists your baseline profile in browser `localStorage` (`our_human_batteries_profile_v1`), mirrors a summary into the Workbench Notes drawer, and generates RFC 5545 `.ics` calendar reminders.
* **Shared Clinical Field Notebook Styling (`assets/human-batteries-shared.css`):** Archival paper `#F9F7F2`, graph hairlines, `Fraunces` + `Plus Jakarta Sans` + `IBM Plex Mono`, and physiological color tokens.

## 4. Step-by-Step Instructions for Every Segment & Element
1. **Tune Your Shared Energy Profile:** Click **Tune Baseline ▾** at the top of any module to set wake time, bedtime, chronotype, caffeine metabolism, and life stress. All 8 modules stay synced privately in your browser.
2. **Flip Between Wings:** Click **Clocks, Fuel & Focus** or **Load, Stress & Sleep Architecture** in the top studio bar to move smoothly between the 4 daytime energy tools and the 4 load/recovery/sleep tools without losing your inputs.
3. **Export Real Calendar Guardrails:** Parts 01, 02, 03, and 04 generate instant `.ics` calendar blocks (Caffeine Curfew, Deep Strategy + DLMO Wind-Down, 90/20 Focus Waves, and 12-Min Post-Lunch Walk).
4. **Inspect Any Element:** Click **How It's Built** in the top bar for a 5-tab plain-English breakdown or launch live **Element X-Ray** beacons over any control.

## 5. Key Jargon Decoded
Hover or tap any dotted-underlined term across the workbench—including **Half-Life**, **Adenosine**, **DLMO**, **Ultradian Rhythm**, **Attention Residue**, **Glycemic Swing**, **GLUT4**, **Zone 2**, **ACWR**, **Allostatic Load**, **HPA Axis**, **Respiratory Sinus Arrhythmia**, **Sleep Architecture**, **Hypnogram**, **REM Sleep**, and **Warm Bath Effect**—for instant high-school-level explanations and everyday analogies.
