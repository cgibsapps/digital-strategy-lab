# “Touch Grass” 20-Minute Side-Quest — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** Offline Timer • Anti-Burnout  
**Live Tool:** `https://cgibsonlab.com/projects/touch-grass/`  
**Source Folder:** `/projects/touch-grass/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/touch-grass))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Need a real reset away from Slack and tabs? Generates a quick 20-minute screen-free walk or neighborhood mini-mission with a calm countdown timer.

A self-aware anti-burnout utility from someone who builds web apps all week: pick your free window, weather, and energy level to get one small screen-free micro-adventure, a piece of local nature or city trivia, and an optional break timer.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** When you finally get a 20-minute break between meetings, decision fatigue makes it far too easy to stay glued to your laptop or scroll your phone instead of actually resetting your brain.
* **Why This Approach Works:** Choose how many minutes you have (10, 20, or 45), the weather outside, and your current energy level to generate a concrete screen-free side quest with a built-in countdown timer and copyable card.
* **The Bigger Takeaway:** Reflects grounded team culture and real-world outdoor curiosity—recognizing that the best creative and strategic ideas usually show up after stepping away from the screen.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/grassControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/questCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/questsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: 10 Minutes, 20 Minutes, 45 Minutes, Sunny / Mild, Rainy). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, formatSeconds, buildQuestExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. When you finally get a 20-minute break between meetings, decision fatigue makes it far too easy to stay glued to your laptop or scroll your phone instead of actually resetting your brain.
2. Choose how many minutes you have (10, 20, or 45), the weather outside, and your current energy level to generate a concrete screen-free side quest with a built-in countdown timer and copyable card.
3. Reflects grounded team culture and real-world outdoor curiosity—recognizing that the best creative and strategic ideas usually show up after stepping away from the screen.
4. Building a 40-tool web portfolio is a lot of screen time. I also volunteer in coastal conservation and firmly believe that sustainable creative teams know when to close the laptop and step outside for 20 minutes.
5. Instead of vague self-care platitudes, this generator hands you one tiny, specific mission—spotting native trees on your block, catching architectural shadows, or walking without headphones—so you actually leave your desk.
6. Set your real-life window: Start on 20 Minutes + Sunny / Mild + Curious / Wandering , or switch to 10 Minutes , Rainy , or Freezing to see weather-smart indoor/outdoor quests.
7. Spin for a new mission: Click Reroll Side Quest until a challenge sparks your curiosity, and read the Field Note / Trivia paired with it.
8. Test the break timer: Click Start Break Timer to kick off a clean countdown right on the card (you can pause or reset anytime).
9. Challenge a coworker: Click Copy Side-Quest Card to drop a quick afternoon reset prompt into your team’s Slack channel.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Match Your Current Break**
* **2. Your Offline Side Quest**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **10 Minutes**, **20 Minutes**, **45 Minutes**, **Sunny / Mild**, **Rainy**, **Freezing**, **Low / Reset**, **Curious / Wandering**, **Active / Moving**, **Spot Three Different Street Trees on Your Block**, **Architectural Shadow & Texture Walk**, **10-Minute Sky & Horizon Reset**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reroll Side Quest`** · **`Copy Side-Quest Card`** · **`Spin Another Quest`** · **`Reset`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?energy=...`, `?minutes=...`, `?weather=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/touch-grass/`.
