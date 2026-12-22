# “Skip the Overcrowded Classic” Dupe Matcher — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** 60 Global Niche Spots • 12 Vibes  
**Live Tool:** `https://cgibsonlab.com/projects/destination-dupe-matcher/`  
**Source Folder:** `/projects/destination-dupe-matcher/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/destination-dupe-matcher))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Pick up to four travel vibes across 60 under-the-radar cities on all 6 livable continents that deliver the magic of famous tourist traps at 25–50% lower cost.

Mix and match across 12 travel vibes , all 6 livable continents , and your budget to explore 60 under-the-radar niche destinations (10 per continent)—each replacing an overcrowded classic at 25–50% lower cost, with Top 6 results and a Show More toggle.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Social media funnels millions of travelers into the exact same 15 overcrowded cities (Santorini, Venice, Kyoto, Tulum)—driving up prices and eroding the local magic people traveled to find.
* **Why This Approach Works:** Select up to 4 vibes from 12 categories (Food, Coastal, Ruins, Hot Springs, Wildlife, Craft Drinks, Car-Free Rail, etc.), filter by continent and budget, browse 60 global niche dupes (6 at a time or expand for more), and toggle Strategist Mode.
* **The Bigger Takeaway:** Combines deep global editorial curation (60 secondary destinations across every livable continent) with multi-attribute matching and destination-marketing conversion architecture.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/dupeView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/dupesData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Walkable Food & Markets, Coastal Nature & Beaches, Arts & Architecture, Live Music & Nightlife, Slow Cafe Culture). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/dupeMatcher.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, getVibeLabel, rankAllDupes, buildDupeExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. Social media funnels millions of travelers into the exact same 15 overcrowded cities (Santorini, Venice, Kyoto, Tulum)—driving up prices and eroding the local magic people traveled to find.
2. Select up to 4 vibes from 12 categories (Food, Coastal, Ruins, Hot Springs, Wildlife, Craft Drinks, Car-Free Rail, etc.), filter by continent and budget, browse 60 global niche dupes (6 at a time or expand for more), and toggle Strategist Mode.
3. Combines deep global editorial curation (60 secondary destinations across every livable continent) with multi-attribute matching and destination-marketing conversion architecture.
4. You don’t have to fight cruise-ship crowds in Bruges, Dubrovnik, or Santorini to get medieval canals, Adriatic stone cliffs, or whitewashed coastal sunsets. Almost every famous bucket-list city has a cooler, friendlier, far less crowded twin waiting one train or short flight away.
5. Now expanded to 60 niche global dupes (10 on every livable continent) and 12 travel vibes —so whether you crave ancient ruins, volcanic hot springs, wildlife reserves, craft beer, or car-free train towns, you get a deep, genuinely surprising shortlist.
6. Pick up to 4 travel vibes: Mix from 12 vibes —like Walkable Food & Markets , History & Ancient Ruins , Wellness & Hot Springs , Wildlife & Parks , or Train-Friendly / Car-Free —to rank all 60 destinations live.
7. Explore every livable continent: Filter by North America , South America , Europe , Africa , Asia , or Oceania (10 niche gems each) and choose your Budget Tier .
8. Dig deeper into recommendations: Browse your Top 6 Matches immediately, then click Show More Matches to reveal additional runner-ups from the 60-city catalog.
9. Toggle Strategist Mode & export: Click Strategist Mode to inspect the tourism-marketing funnel lens, or hit Copy Dupe Shortlist to copy your matched recommendations.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **1. Dial Your Trip Vibes (12 Options), Continent & Budget**
* **How Tourism Boards & Travel Brands Turn Dupe Quizzes Into Revenue**
* **2. Your Top Under-the-Radar Niche Dupes**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Walkable Food & Markets**, **Coastal Nature & Beaches**, **Arts & Architecture**, **Live Music & Nightlife**, **Slow Cafe Culture**, **Mountain & Outdoor Trails**, **History & Ancient Ruins**, **Wine, Beer & Craft Drinks**, **Wildlife & National Parks**, **Wellness & Hot Springs**, **Bookshops & Indie Design**, **Train-Friendly / Car-Free**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Filters`** · **`Copy Dupe Shortlist`** · **`Show More Matches (+6)`** · **`Back to Top 6`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/destination-dupe-matcher/`.
