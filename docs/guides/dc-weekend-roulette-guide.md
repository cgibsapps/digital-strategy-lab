# “Skip the National Mall” DC Roulette — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** Washington, DC • Local Picks  
**Live Tool:** `https://cgibsonlab.com/projects/dc-weekend-roulette/`  
**Source Folder:** `/projects/dc-weekend-roulette/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/dc-weekend-roulette))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Pick a vibe, budget, and Metro line to spin up an opinionated Washington, DC neighborhood itinerary built around local parks, cafes, record shops, and good food.

An opinionated Washington, DC micro-itinerary spinner for days you want real neighborhoods, independent bookstores, green trails, and neighborhood eats without fighting tourist bus traffic.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Generic DC travel guides send everyone to the exact same five monuments, while deciding where to actually spend a Saturday afternoon with friends often turns into 20 minutes of scrolling maps.
* **Why This Approach Works:** Pick a weekend mood and DC quadrant or Metro corridor to spin a curated 3-stop neighborhood loop with honest local notes, a Reroll button, and a one-click text-to-a-friend itinerary.
* **The Bigger Takeaway:** Shows local curiosity, opinionated editorial curation, and clean filter-plus-randomizer UX—and doubles as a genuine Washington, DC conversation starter.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/dcControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/dcItinerary.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/dcRoutes.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Any Mood, Arts & Coffee, Neighborhood Eats Under $25, Park Walk + Bakery, Rainy-Day Culture). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildFriendText, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Generic DC travel guides send everyone to the exact same five monuments, while deciding where to actually spend a Saturday afternoon with friends often turns into 20 minutes of scrolling maps.
2. Pick a weekend mood and DC quadrant or Metro corridor to spin a curated 3-stop neighborhood loop with honest local notes, a Reroll button, and a one-click text-to-a-friend itinerary.
3. Shows local curiosity, opinionated editorial curation, and clean filter-plus-randomizer UX—and doubles as a genuine Washington, DC conversation starter.
4. Living in Washington, DC means realizing quickly that the best version of the city happens a few Metro stops away from the monuments—in bookshops off Connecticut Ave, shaded paths through Rock Creek, Saturday stalls at Eastern Market, and vinyl/coffee corners along H Street and Shaw.
5. This weekend roulette packages that neighborhood energy into a 10-second planner you can actually text to a friend on Saturday morning.
6. Pick your Saturday mood: Start on Arts & Coffee , or switch to Neighborhood Eats Under $25 , Park Walk + Bakery , or Rainy-Day Culture .
7. Narrow by DC quadrant (optional): Click All DC , NW Corridor , NE / NoMa & H St , or SE / Capitol Hill & Waterfront to match your Metro line.
8. Spin for a fresh loop: Click Reroll Weekend Plan to shuffle through another curated 3-stop neighborhood itinerary.
9. Send it to a friend: Hit Copy Text-to-a-Friend Plan to copy a short, ready-to-text afternoon game plan.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **1. Dial In Your Weekend Vibe**
* **2. Your Curated 3-Stop DC Loop**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Any Mood**, **Arts & Coffee**, **Neighborhood Eats Under $25**, **Park Walk + Bakery**, **Rainy-Day Culture**, **All DC**, **NW Corridor**, **NE / NoMa & H St**, **SE / Capitol Hill & Waterfront**, **Dupont Bookshops & Kalorama Galleries**, **Kramers & Dupont Circle**, **The Phillips Collection**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reroll Weekend Plan`** · **`Copy Text-to-a-Friend Plan`** · **`Spin Another DC Loop`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **UX (User Experience)** | How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish. | Good UX removes friction so people focus on the answer instead of fighting the interface. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mood=...`, `?quadrant=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/dc-weekend-roulette/`.
