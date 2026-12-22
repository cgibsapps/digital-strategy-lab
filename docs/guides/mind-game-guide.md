# The Mind Game — Starter Aptitude Labyrinth — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** Ender’s Game Inspired • Top 10 Free Tests  
**Live Tool:** `https://cgibsonlab.com/projects/mind-game/`  
**Source Folder:** `/projects/mind-game/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/mind-game))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

A dreamlike, non-leading aptitude fable distilled from the top 10 free career and personality tests. Play pure immersion or open the live right-hand Observer Sidebar to decode every choice the instant you make it.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **Why This Approach Works:** Distills the core traits of the Top 10 free aptitude tests into 12 surreal, story-driven chambers inspired by Ender’s Game , resolving across 30 ordered Primary-to-Secondary archetypes with an optional right-hand Observer Sidebar.
* **Why Build This:** Most free career quizzes rely on obvious agree/disagree statements (“I enjoy leading people”) that nudge you toward flattering answers, lock results behind email walls, and flatten real minds into stiff stereotypes.
* **What Makes It Different:** Every choice stays inside the story so you answer from honest gut instinct instead of interview mode, while Observer Mode lets you peek behind the curtain to test the scoring math live.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Custom SVG / Canvas live visual rendering
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/ambientCanvas.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/chamberView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/mirrorResults.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/observerSidebar.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/archetypes.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: The Pattern Alchemist, The Bridge-Builder in the Fog, The Zero-G Strategist, The Unbound Architect, The Horizon Cartographer). |
| `js/data/chambers.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: The Mousehole & The Threshold, The Giant, The Clearing Beyond the Giant, The Bridge of Two Voices, The Clockwork Orchard). |
| `js/data/topTenFrameworks.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: O*NET Interest Profiler (My Next Move), Big Five Personality Test (IPIP-NEO-120), VIA Character Strengths Survey, CareerExplorer (formerly Sokanu), HIGH5 Strengths & Career Test). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/pdfExporter.js` | Calculation, formatting, scoring, or export engine — key functions: `pdfSafe, slugify, exportMindGamePdf, paintPageBackdrop, addNewPage, ensureSpace`. |
| `js/services/psychometricEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `shuffleOptions, computeProfile, resolveOrderedArchetype, buildTopTenCrosswalk, buildMirrorExportText`. |
| `js/services/radarRenderer.js` | Calculation, formatting, scoring, or export engine — key functions: `drawConstellationRadar, renderRadarToDataUrl`. |
| `js/services/summaryCardExporter.js` | Calculation, formatting, scoring, or export engine — key functions: `drawRoundedRect, wrapCanvasText, slugify, exportShareableSummaryCardPng`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Most free career quizzes rely on obvious agree/disagree statements (“I enjoy leading people”) that nudge you toward flattering answers, lock results behind email walls, and flatten real minds into stiff stereotypes.
2. Distills the core traits of the Top 10 free aptitude tests into 12 surreal, story-driven chambers inspired by Ender’s Game , resolving across 30 ordered Primary-to-Secondary archetypes with an optional right-hand Observer Sidebar.
3. Every choice stays inside the story so you answer from honest gut instinct instead of interview mode, while Observer Mode lets you peek behind the curtain to test the scoring math live.
4. Pick your version: Launch Play With the Observer Sidebar (or open ?mode=observer ) to read what each choice signals right after you click, or start in Pure Experience for zero spoilers.
5. Test the scoring live: Inside the Observer Sidebar, toggle Show Raw Weights to see the hidden point math on every shuffled option, or press 1–4 / A–D on your keyboard to move quickly.
6. Explore the final Mirror: Finish all 12 chambers (or click Auto-Finish Test Run ) to inspect your 1-of-30 ordered archetype, see its flipped sibling pairing, open the Accessible Data Table , choose from three PDF themes (Twilight Keepsake, Dark Cover + Light Pages, or Print-Friendly Paper) to download a multi-page dossier, or click Save Shareable Summary Card (PNG) .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why Build This**
* **What Makes It Different**
* **Enter the Mind Game**
* **Play With the Observer Sidebar**
* **Download Your PDF Dossier or Keepsake Card**
* **6-Axis Aptitude Constellation**
* **Unfiltered Mirror Read**
* **How This Connects to the Top 10 Free Aptitude Tests**
* **Complete Chamber-by-Chamber Choice Debrief ( Chambers)**
* **Waiting for Your First Move**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **The Pattern Alchemist**, **The Bridge-Builder in the Fog**, **The Zero-G Strategist**, **The Unbound Architect**, **The Horizon Cartographer**, **The Mythic Frame-Maker**, **The Resonant Alchemist**, **The Audacious Auteur**, **The Clockwork Dreamer**, **The Luminous Explorer**, **The Diplomatic Oracle**, **The Lantern Weaver**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Observer Sidebar: OFF`** · **`← Previous Chamber`** · **`Download 3–4 Page PDF Dossier`** · **`Save Shareable Summary Card (PNG)`** · **`Copy Plain-Text Dossier`** · **`Play Again`** · **`Accessible Data Table`** · **`Hide Sidebar`** · **`Auto-Finish Test Run`** · **`Reset Run`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mode=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/mind-game/`.
