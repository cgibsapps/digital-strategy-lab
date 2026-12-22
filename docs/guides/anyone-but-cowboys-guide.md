# “Anyone But the Cowboys” NFL Matcher — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** 31 NFL Teams • Pure Personality  
**Live Tool:** `https://cgibsonlab.com/projects/anyone-but-cowboys/`  
**Source Folder:** `/projects/anyone-but-cowboys/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/anyone-but-cowboys))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

A tongue-in-cheek NFL fandom matcher that pairs your ZIP code, tolerance for heartbreak, and vibe with one of the 31 acceptable franchises.

First, five completely factual reasons your favorite NFL team should not be the Dallas Cowboys. Next, a 10-factor personality, ZIP-distance, color, hobby, animal, food, and weather matcher across the 31 other NFL franchises.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Too many casual football fans default to rooting for the Dallas Cowboys out of 1990s inertia—signing up for endless national-TV hype, blinding stadium sun glare, and a 30-year NFC Championship drought.
* **Why This Approach Works:** Enter your ZIP code plus 9 quirky personal inputs (winning appetite, hobbies, #1 & #2 color palettes, age era, favorite animal, weather tolerance, tailgate food, and 2-minute warning nerves) to score all 31 other NFL teams and mint a Fandom Transfer Certificate.
* **The Bigger Takeaway:** Pairs multi-attribute weighted scoring and geographic Haversine distance math with sharp, unmistakable personality—proving serious UX engineering can still make people laugh out loud.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/caseAgainst.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/nflResults.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/quizForm.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/nfl31Teams.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: 30-Year NFC Title Drought, Maximum Hype, Zero Underdog Credit, The Blinding Stadium Sun Glare, Inventive Playoff Heartbreaks, 31 Cooler Identities Waiting for You). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/nflMatcher.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, resolveZipCoords, haversineMiles, scoreAll31Teams, buildTransferCertificate, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. Too many casual football fans default to rooting for the Dallas Cowboys out of 1990s inertia—signing up for endless national-TV hype, blinding stadium sun glare, and a 30-year NFC Championship drought.
2. Enter your ZIP code plus 9 quirky personal inputs (winning appetite, hobbies, #1 & #2 color palettes, age era, favorite animal, weather tolerance, tailgate food, and 2-minute warning nerves) to score all 31 other NFL teams and mint a Fandom Transfer Certificate.
3. Pairs multi-attribute weighted scoring and geographic Haversine distance math with sharp, unmistakable personality—proving serious UX engineering can still make people laugh out loud.
4. Life is too short to spend every January watching a 4th-quarter heartbreak from a team that calls itself “America’s Team” while haven’t reached an NFC Championship Game since the Clinton administration.
5. Built with genuine Washington, DC rivalry spirit (and 31 meticulously mapped NFL franchises with real stadium coordinates), this matcher calculates exact miles from your ZIP code and blends serious preferences with hilariously specific quirks to find the team you were actually meant to cheer for.
6. Review the 5-point indictment: Glance at the opening 5 Factual Reasons Not to Pick Dallas briefing card.
7. Enter your ZIP code & proximity vibe: Type any 5-digit U.S. ZIP (try 20001 for DC, 75201 for Dallas to trigger a cheeky Texas Drift Alert , or your real ZIP) and pick Hometown Loyalty , Road-Trip Range , or Pure Chaos (Farthest Team) .
8. Dial in all 10 quirky traits: Adjust your Winning Appetite , Free-Time Hobbies , #1 & #2 Color Palettes , Favorite Animal , Tailgate Food , and 2-Minute Warning Nerves to watch your Top 3 non-Cowboys teams recalculate instantaneously.
9. Make it official: Click Copy Official Fandom Transfer Certificate to send your newly assigned franchise to your friends.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **Exhibit A: 5 Factual Reasons Not to Pick the Dallas Cowboys**
* **2. Your Top 3 Non-Cowboys Franchises**
* **1. Your 10-Factor Personality, Proximity & Quirks Profile**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **30-Year NFC Title Drought**, **Maximum Hype, Zero Underdog Credit**, **The Blinding Stadium Sun Glare**, **Inventive Playoff Heartbreaks**, **31 Cooler Identities Waiting for You**, **Hometown Loyalty (Closest Stadium to My ZIP)**, **Road-Trip Range (Regional, Not Necessarily Next Door)**, **Pure Geographic Chaos (Farthest Team Possible!)**, **Distance Doesn\**, **Ring Chaser (Give Me a Proven Winner Now)**, **Rising Young Contender (Exciting Core on the Come-Up)**, **Lovable Chaos (Wild Games, Unpredictable Plot Twists)**

**4. Dropdown Menus**
* **q_:** Choose the category or baseline that matches your situation.

**5. Text, Number, Date & Paste Inputs**
* **1. Your U.S. ZIP** (`text` input) — e.g. *"e.g. 20001"*

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Official Fandom Transfer Certificate`** · **`Randomize My Quirks`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **UX (User Experience)** | How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish. | Good UX removes friction so people focus on the answer instead of fighting the interface. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?zip=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/anyone-but-cowboys/`.
