# Our Human Batteries — Complete Workbench Guide & Step-by-Step User Manual

**Track:** Track 04 — Everyday Life & Culture (`human-play` district)  
**Category Tag:** 5-Module Physiology & Energy Mechanics Workbench • Zero Logins  
**Live Workbench:** `https://cgibsonlab.com/projects/our-human-batteries/` (Shortcut: `/batteries` or `/energy`)  
**Plain-English Tooltips:** Enabled automatically via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (Plain-English Overview)
**Our Human Batteries** is a 5-module interactive workbench that treats everyday human energy like transparent physics instead of vague wellness clichés. Under one shared **Energy Profile** (your wake time, bedtime, chronotype, caffeine metabolism speed, and current life stress), you can explore:

1. **Caffeine Half-Life & Sleep-Debt Curve Simulator** (`/projects/caffeine-sleep-curve/`) — Drag daily drinks along a 48-hour curve to see bedtime residual caffeine and test the 7-day sleep-debt adaptation illusion.
2. **Circadian Light & Focus Window Mapper** (`/projects/circadian-focus-mapper/`) — Map your biological alertness wave from morning outdoor light and evening screen brightness, then drag workday blocks to cut calendar friction.
3. **Sustainable Training Load (Zone 2 vs. Burnout) Planner** (`/projects/sustainable-training-planner/`) — Build a 7-day workout board, expose the moderate-hard "Gray Zone" trap, and watch a 12-week Fitness vs. Fatigue curve respond to life stress and a 1-click Auto-Downshift.
4. **Ultradian Focus & "Fake Rest" Designer** (`/projects/ultradian-focus-designer/`) — Compare 4-hour nonstop grinds, 25/5 Pomodoro, and 90/20 Ultradian waves—and see the exact battery tax of spending breaks scrolling your phone.
5. **Breath Mechanics & Vagal Brake Pacer** (`/projects/breath-vagal-pacer/`) — Run a 60-second animated breathing reset paired with a live Respiratory Sinus Arrhythmia heart-rate wave showing physically why longer exhales calm your nervous system.

## 2. Why It Works
* **One Shared Biological Account:** Sleep debt, late caffeine, bright evening screens, high work stress, and moderate-hard workouts all draw from the same nervous system. Changing one parameter in the top **Shared Energy Profile** strip updates every sibling module automatically.
* **Direct Manipulation Over Lectures:** Instead of reading an article telling you not to drink coffee at 3:00 PM, you grab the 2:45 PM iced latte chip, slide it to 12:15 PM, and watch bedtime residual caffeine drop under 35 mg in real time.
* **Honest Educational Guardrails:** Every module clearly states that individual biology varies and exposes its exact Grade-9 formulas inside both the page's collapsible methodology drawer and the 5-tab **How It's Built** blueprint drawer.

## 3. How It Works Under the Hood
* **Workbench Shell (`projects/our-human-batteries/index.html`):** Runs on `assets/lab-workbench.js` v2.0 with keep-alive iframe mounting, `?module=` deep-linking, skippable 3-slide `? Tour`, and mobile bottom-sheet switching.
* **Shared State (`assets/human-batteries-shared.js`):** Persists your baseline profile in browser `localStorage` (`our_human_batteries_profile_v1`), mirrors a summary into the workbench Notes drawer (`cgibsonlab_suite_ctx_our-human-batteries_v1`), and provides an RFC 5545 `.ics` calendar file generator.
* **Shared Visual System (`assets/human-batteries-shared.css`):** Warm archival paper Clinical Field Notebook aesthetic using `Fraunces`, `Plus Jakarta Sans`, `IBM Plex Mono`, and physiological accents (amber caffeine, indigo melatonin, eucalyptus recovery, terracotta overload).
* **Privacy:** 100% browser-local. Zero accounts, zero wearable OAuth, zero analytics tracking.

## 4. Step-by-Step Instructions for Every Segment & Element
1. **Tune Your Shared Energy Profile:** Click **Tune Baseline ▾** at the top of any module to enter your wake time, target bedtime, chronotype, caffeine half-life speed, and current life stress. All 5 modules sync immediately.
2. **Switch Parts Freely:** Click numbered tabs **`01`** through **`05`** in the top `SWITCH PART` rail (or use the bottom-sheet picker on mobile). Every slider and chart stays alive in memory while you move between parts.
3. **Export Real Calendar Guardrails:** Parts 01, 02, and 04 include 1-click **`.ics`** download buttons that add your personal Caffeine Curfew, Deep Strategy Window, Wind-Down DLMO cue, or 90/20 Focus Waves straight into Apple Calendar, Google Calendar, or Outlook.
4. **Inspect the Math:** Open **How It's Built** in the top bar anytime to read plain-English formulas or launch **Element X-Ray** over any live control.

## 5. Key Jargon Decoded
* **Half-Life:** The time it takes your body to clear 50% of a substance (average ~5 hours for caffeine).
* **Adenosine:** A natural fatigue molecule that builds up every hour you stay awake; caffeine temporarily blocks its receptors without removing it.
* **DLMO (Dim-Light Melatonin Onset):** The evening timestamp when your brain begins releasing melatonin in low light.
* **Zone 2:** Comfortable, conversational aerobic exercise that builds endurance base without spiking cortisol.
* **ACWR (Acute:Chronic Workload Ratio):** This week's training load divided by your 4-week rolling base (`0.80–1.25x` is the sustainable sweet spot).
* **Ultradian Rhythm:** Your brain's ~90-minute natural focus-and-rest wave during waking hours.
* **Respiratory Sinus Arrhythmia (RSA):** The healthy physical coupling where heart rate speeds up slightly on inhale and slows down on long exhale via the Vagus Nerve.
