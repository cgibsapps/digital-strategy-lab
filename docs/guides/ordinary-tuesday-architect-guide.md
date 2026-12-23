# The Ordinary Tuesday Architect — Plain-English User Guide

## 1. What the Project Is (Plain-English Overview)
A 10-year life design workbench that turns an honest 8-domain audit into one high-leverage Lead Domino, an everyday 2036 Tuesday vision, a 90-day seasonal sprint, and a chaos-proof fallback.

## 2. Why It Works
Most 10-year plans fail because they either stay vague vacation daydreams or ask you to overhaul eight parts of your life simultaneously. By detecting your single Lead Domino (weighted by how strongly it lifts neighboring domains), translating abstract goals into an ordinary weekday rhythm, and adding the 50% Rule + If-Then Friction Map, this tool keeps momentum realistic even during messy weeks.

## 3. How It Works Under the Hood
Client-side Vanilla ES modules (`js/data/blueprintData.js`, `js/main.js`, `js/utils/labShell.js`). Renders an inline SVG 8-axis radar chart with WCAG table parity, computes Lead Domino priority (`(11 - score) * rippleWeight`), persists all inputs automatically to browser `localStorage` (`humanos_ordinary_tuesday_v1`), and generates valid RFC-5545 recurring `.ics` calendar files client-side with zero backend or PII.

## 4. Step-by-Step Instructions for Every Segment & Element
1. **Tab 1 — 360° Life Audit & Lead Domino:** Drag each of the 8 sliders (Health, Finance, Relationships, Purpose, Passion, Career, Learning, Time Mastery) on gut instinct—or click *Load Realistic Sample Profile*. Watch the live SVG radar update and read the dark Lead Domino box identifying which single domain creates the biggest ripple lift.
2. **Tab 2 — 2036 Ordinary Tuesday:** Write your Deep Why, Morning/Mid-Day/Evening weekday rhythm, and Legacy note in the present tense (Identity Shift phrasing).
3. **Tab 3 — Macro-to-Micro Roadmap:** Set your 3-Year Milestone, click a Year Theme chip (or write your own), map 4 seasonal themes/metrics, fill out up to 3 concrete 90-day mini-goals, and list 2–3 current eliminations in the Not-To-Do box.
4. **Tab 4 — Chaos Stress Test & Export:** Click *Simulate a Chaos Week* to generate your 50% Rule + If-Then Friction Map fallback, click *Download Sunday Pivot Calendar (.ics)* to add a recurring Sunday 6:30 PM check-in to Apple/Google/Outlook Calendar, or copy/print your clean 1-page blueprint.

## 5. Key Jargon Decoded
- **Lead Domino:** The single lowest-scoring or highest-leverage area of your life that, once fixed, naturally lifts adjacent areas.
- **50% Rule:** Treating a half-finished 90-day goal as useful data rather than failure and carrying the remaining half forward without guilt.
- **Friction Map:** Pre-deciding a tiny 5-minute backup habit before stress hits so you never abandon the routine completely.
- **Sunday Pivot:** A 10–20 minute Sunday check-in that converts quarterly goals into actual calendar blocks for the coming week.
