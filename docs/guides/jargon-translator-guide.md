# Corporate Jargon-to-Human Translator — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** Plain English • Humor  
**Live Tool:** `https://cgibsonlab.com/projects/jargon-translator/`  
**Source Folder:** `/projects/jargon-translator/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/jargon-translator))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Paste bloated corporate memos or LinkedIn buzzwords and dial the honesty slider to see what the paragraph actually means in plain English.

Paste a painfully stiff work email—or generate peak corporate speak—and dial the truth meter from Boardroom Polite to What They Actually Mean to Blunt Coworker in Slack .

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Corporate buzzwords hide simple decisions behind vague phrases like “align on cross-functional synergies,” wasting everyone’s time trying to guess what is actually being asked.
* **Why This Approach Works:** Paste any buzzword-heavy sentence (or click Generate Peak Corporate Speak), move the 3-level Honesty Dial, inspect the highlighted phrase-by-phrase breakdown and Jargon Density Score, and copy the plain-English rewrite.
* **The Bigger Takeaway:** Shows a strong editorial voice and a healthy sense of humor—reminding teams that clear, respectful plain English beats buzzword theater every time.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/jargonInput.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/jargonOutput.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/jargonDictionary.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Classic Alignment Email, Friday 4:30 PM , Already Plain Human). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/translatorEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, translateJargon, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Corporate buzzwords hide simple decisions behind vague phrases like “align on cross-functional synergies,” wasting everyone’s time trying to guess what is actually being asked.
2. Paste any buzzword-heavy sentence (or click Generate Peak Corporate Speak), move the 3-level Honesty Dial, inspect the highlighted phrase-by-phrase breakdown and Jargon Density Score, and copy the plain-English rewrite.
3. Shows a strong editorial voice and a healthy sense of humor—reminding teams that clear, respectful plain English beats buzzword theater every time.
4. Plain language is one of my favorite hills to die on in digital strategy. Half the time a project slows down, it isn’t because the work is hard—it’s because an email said “let’s socialize the North Star deliverables offline to maximize bandwidth” instead of “please read the draft by Thursday.”
5. This translator pokes gentle fun at office buzzwords while actually working on any text you paste into the box, flagging 24+ classic corporate phrases live.
6. Spin up peak office-speak: Start with the preloaded email or click Generate Peak Corporate Speak to cycle through realistic boardroom classics.
7. Turn up the Honesty Dial: Click between 1. Boardroom Polite , 2. What They Actually Mean , and 3. Blunt Coworker in Slack to watch the exact same paragraph get progressively more honest.
8. Paste your own real email: Type or paste any sentence using words like circle back , bandwidth , synergy , boil the ocean , or per my last email to watch the live Jargon Density Score and phrase decoder update in real time.
9. Share the clean rewrite: Click Copy Plain-Human Translation to grab the decoded version.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Paste Corporate Speak**
* **2. Plain-Human Translation**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Classic Alignment Email**, **Friday 4:30 PM **, **Already Plain Human**

**4. Text, Number, Date & Paste Inputs**
* Input field: *"Paste any buzzword-heavy work email here..."*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Generate Peak Corporate Speak`** · **`Copy Plain-Human Translation`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?dial=...`, `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/jargon-translator/`.
