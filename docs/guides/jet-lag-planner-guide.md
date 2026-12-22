# Jet Lag & Sleep Shift Planner — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** Circadian Math • Real .ics Export  
**Live Tool:** `https://cgibsonlab.com/projects/jet-lag-planner/`  
**Source Folder:** `/projects/jet-lag-planner/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/jet-lag-planner))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Plug in your flight time zones, departure date, and bedtime to get a 5-day sunlight, caffeine, and sleep schedule, then download a real .ics file straight into your phone calendar.

Enter your home time zone, destination time zone, departure date, and normal bedtime to generate a science-backed 3-day pre-flight and arrival schedule—complete with sunlight windows, darkness/sunglasses times, caffeine cutoffs, and a one-click .ics calendar download.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Most travelers land in Europe or Asia completely exhausted and lose the first two days of their trip because they guess at when to drink coffee, chase sunlight, or force sleep.
* **Why This Approach Works:** Select your home and destination UTC offsets, trip start date, and regular sleep window to calculate eastbound vs. westbound shift direction, render a 5-day light/caffeine/sleep roadmap, and download a standard .ics calendar file directly from your browser.
* **The Bigger Takeaway:** Demonstrates practical zero-backend utility engineering—turning circadian biology into clear daily habits and generating real RFC 5545 calendar files client-side.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Downloadable `.ics` calendar reminder export
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/jetInput.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/jetPlan.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/timezonesData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Honolulu / Hawaii (UTC-10), Los Angeles / Seattle / Pacific (UTC-8), Denver / Phoenix / Mountain (UTC-7), Chicago / Austin / Central (UTC-6), Washington, DC / NYC / Eastern (UTC-5)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/circadianMath.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, formatClockHour, addDaysIso, buildCircadianPlan, icsDateStamp, generateIcsContent`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. Most travelers land in Europe or Asia completely exhausted and lose the first two days of their trip because they guess at when to drink coffee, chase sunlight, or force sleep.
2. Select your home and destination UTC offsets, trip start date, and regular sleep window to calculate eastbound vs. westbound shift direction, render a 5-day light/caffeine/sleep roadmap, and download a standard .ics calendar file directly from your browser.
3. Demonstrates practical zero-backend utility engineering—turning circadian biology into clear daily habits and generating real RFC 5545 calendar files client-side.
4. Eastbound flights (like Washington, DC to London or Rome) feel much harder than westbound flights because your body clock naturally prefers staying up later rather than falling asleep earlier.
5. Timing bright outdoor sunlight and avoiding light at the wrong hours shifts your internal clock up to twice as fast. This planner builds your exact day-by-day windows and exports them straight into Apple, Google, or Outlook Calendar via a single .ics click.
6. Pick a classic long-haul jump: Start on US East (EST / UTC-5) → London / Lisbon (UTC+0) or try Tokyo (UTC+9) or Sydney (UTC+10) to see how eastbound vs. westbound shift direction changes your light timing.
7. Match your real bedtime & flight date: Adjust Normal Bedtime and Departure Date to tailor every wake, caffeine cutoff, and sunlight block to your actual routine.
8. Review the 5-day roadmap: Scan 3 Days Before Flight through Day 2 at Destination to see exact Seek Bright Sunlight , Wear Sunglasses / Dim Lights , and Caffeine Cutoff windows.
9. Drop it into your calendar: Click Download .ics Calendar File to export real reminders directly to Apple or Google Calendar (or click Copy Text Schedule ).

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **1. Enter Your Flight Time Zones & Normal Bedtime**
* **2. Your 5-Day Circadian Adaptation Roadmap**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Honolulu / Hawaii (UTC-10)**, **Los Angeles / Seattle / Pacific (UTC-8)**, **Denver / Phoenix / Mountain (UTC-7)**, **Chicago / Austin / Central (UTC-6)**, **Washington, DC / NYC / Eastern (UTC-5)**, **Buenos Aires / São Paulo (UTC-3)**, **London / Lisbon / Dublin (UTC+0)**, **Paris / Rome / Madrid / Berlin (UTC+1)**, **Cape Town / Cairo / Athens (UTC+2)**, **Nairobi / Istanbul / Dubai-ish (UTC+3)**, **Mumbai / Delhi (UTC+5.5)**, **Bangkok / Hanoi / Jakarta (UTC+7)**

**4. Dropdown Menus**
* **Home Time Zone:** Choose the category or baseline that matches your situation.
* **Destination Time Zone:** Choose the category or baseline that matches your situation.
* **Normal Bedtime:** Choose the category or baseline that matches your situation *(options include: 9:30 PM (Early Bird), 10:30 PM (Classic), 11:00 PM (Standard), 12:00 AM (Night Owl))*.

**5. Text, Number, Date & Paste Inputs**
* **Departure Date** (`date` input)

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Download .ics Calendar File`** · **`Copy Text Schedule`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/jet-lag-planner/`.
