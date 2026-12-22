# “Should I Leave the Airport?” Calculator — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** Real Clock Cutoffs • 26 Hubs • .ics  
**Live Tool:** `https://cgibsonlab.com/projects/layover-buffer-calc/`  
**Source Folder:** `/projects/layover-buffer-calc/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/layover-buffer-calc))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Enter your real landing and departure times across 26 global hubs (or a custom airport) to get exact return-train cutoffs, a 1-stop city mission, and offline .ics alarms.

Enter your actual flight landing time and next departure time across 26 global hub airports (or enter any custom airport transit time) to get exact clock-time cutoffs (“Board return train by 3:25 PM”), a Go/Risky/Stay verdict, and a 1-click .ics layover alarm file.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** A 5-hour layover sounds huge until deplaning, passport control, round-trip airport rail, and re-clearing security eat 4 hours—and doing mental clock math in a foreign time zone risks a missed connection.
* **Why This Approach Works:** Pick any of 26 global hubs (or Custom Airport), enter your real flight date, landing time, and next departure time, view your minute-by-minute clock timeline, and download an offline .ics alarm reminder for your return cutoff.
* **The Bigger Takeaway:** Upgrades abstract buffer math into an actionable real-clock travel timeline with offline calendar alerts travelers can actually rely on at the gate.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Downloadable `.ics` calendar reminder export
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/layoverView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/airportsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Washington Reagan National (DCA), Washington Dulles International (IAD), Baltimore/Washington Intl (BWI), New York JFK International (JFK), Newark Liberty International (EWR)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/layoverMath.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, formatMins, parseHHMM, formatClock, calculateLayoverBudget, addDaysIso`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. A 5-hour layover sounds huge until deplaning, passport control, round-trip airport rail, and re-clearing security eat 4 hours—and doing mental clock math in a foreign time zone risks a missed connection.
2. Pick any of 26 global hubs (or Custom Airport), enter your real flight date, landing time, and next departure time, view your minute-by-minute clock timeline, and download an offline .ics alarm reminder for your return cutoff.
3. Upgrades abstract buffer math into an actionable real-clock travel timeline with offline calendar alerts travelers can actually rely on at the gate.
4. Leaving Amsterdam Schiphol or Washington Reagan (DCA) for two hours is effortless thanks to 15-minute direct trains right into the heart of the city. Trying the same thing at Heathrow, JFK, or Dulles during international rush hour can cost you your connecting flight.
5. Now upgraded with Real Flight Clock Cutoffs and .ics Layover Alarms : plug in your real arrival and departure times to get an exact step-by-step clock timeline and calendar alerts that buzz when it’s time to head back to the airport.
6. Pick your airport (or choose Custom Airport): Start on Amsterdam Schiphol (AMS) or select Custom Airport (Enter Transit Mins) for any regional hub worldwide.
7. Enter your real flight times: Set your Layover Date , Flight Lands At , and Next Flight Departs At —the calculator computes exact total layover hours and usable downtown minutes automatically.
8. Check your Real-Clock Cutoffs: Read the blue Minute-by-Minute Clock Timeline showing exact local times to exit customs, arrive downtown, board your return train , hit TSA, and reach your gate.
9. Download offline phone alarms: Click Download .ics Layover Alarms to drop a hard “Head Back to Airport NOW” alert directly into Apple or Google Calendar.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **1. Enter Your Real Flight Times & Hub Airport**
* **2. Real-Clock Timeline & Verdict ( • h Layover)**
* **` : `Recommended Escape From `}**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Washington Reagan National (DCA)**, **Washington Dulles International (IAD)**, **Baltimore/Washington Intl (BWI)**, **New York JFK International (JFK)**, **Newark Liberty International (EWR)**, **Boston Logan International (BOS)**, **Chicago O\**, **Hartsfield-Jackson Atlanta (ATL)**, **Denver International (DEN)**, **Los Angeles International (LAX)**, **San Francisco International (SFO)**, **Seattle-Tacoma International (SEA)**

**4. Dropdown Menus**
* **Hub Airport:** Choose the category or baseline that matches your situation *(options include: ★ Custom Airport (Enter Transit Mins))*.
* **Flight Type:** Choose the category or baseline that matches your situation *(options include: Domestic Connection, International (Customs))*.
* **Security & Bags:** Choose the category or baseline that matches your situation *(options include: PreCheck/GE + Light Bag, Standard Line + Light Bag, PreCheck/GE + Bag Storage, Standard Line + Bag Storage)*.

**5. Text, Number, Date & Paste Inputs**
* **Layover Date** (`date` input)
* **Flight Lands At (Local Time)** (`time` input)
* **Next Flight Departs At (Local Time)** (`time` input)
* **One-Way Transit to City (mins)** (`number` input)
* **Airport Transit Speed** (`text` input)

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Download .ics Layover Alarms`** · **`Copy Layover Plan`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?airport=...`, `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/layover-buffer-calc/`.
