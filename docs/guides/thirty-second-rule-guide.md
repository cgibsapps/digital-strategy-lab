# “The 30-Second Rule” Songwriting Chart — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** 1970s–2020s Music Data • Quiz  
**Live Tool:** `https://cgibsonlab.com/projects/thirty-second-rule/`  
**Source Folder:** `/projects/thirty-second-rule/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/thirty-second-rule))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Ever notice how modern songs skip the intro and wrap up in under three minutes? Guess today’s numbers first, then see how streaming’s 30-second payout clock reshaped six decades of pop songwriting.

Ever wonder why modern pop and hip-hop songs start with the chorus at second 5, wrap up in under 3 minutes, and drop on 22-track albums? Guess how songwriting changed from the 1970s to the 2020s, then reveal the real trend lines driven by streaming’s 30-second payout threshold.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Most listeners feel like songs got shorter and faster recently without knowing the exact economic rule behind it: streaming platforms only count a paid stream once you listen past 30 seconds.
* **Why This Approach Works:** Log your gut guess for 2020s intro length, average song length, and typical album track count, then click Reveal the Data to inspect 6 decades of Chart.js songwriting trends and accessible tables.
* **The Bigger Takeaway:** Uses “guess first, reveal second” interactive data journalism to explain how platform payout algorithms quietly reshape creative culture.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. Most listeners feel like songs got shorter and faster recently without knowing the exact economic rule behind it: streaming platforms only count a paid stream once you listen past 30 seconds.
2. Log your gut guess for 2020s intro length, average song length, and typical album track count, then click Reveal the Data to inspect 6 decades of Chart.js songwriting trends and accessible tables.
3. Uses “guess first, reveal second” interactive data journalism to explain how platform payout algorithms quietly reshape creative culture.
4. In the 1980s, a hit song could take 25 seconds of slow synthesizer or guitar build-up before a singer opened their mouth. Today, if a listener skips at second 24, the artist earns $0.00 .
5. That single 30-second payout rule quietly shortened intros by ~75%, shaved nearly a full minute off hit singles, and encouraged labels to release bloated 22-track albums so one full listen counts as twice as many paid streams.
6. Log your gut guesses: Drag the 3 sliders to estimate 2020s Billboard Hot 100 averages for Intro Length (seconds) , Total Song Length (seconds) , and Major-Album Track Count .
7. Reveal 6 decades of songwriting shifts: Click Reveal 1970s–2020s Data to plot the full Chart.js decade curve alongside your guess markers.
8. Switch metrics on the chart: Click Intro Length , Avg Song Length , or Tracks Per Album to see how vinyl, CDs, radio, and streaming each reshaped song structure.
9. Share the story: Click Copy Songwriting Trend Summary to share the 30-second rule receipts with friends.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **1. Guess Today's 2020s Hit Song Averages First**
* **2. Six Decades of Songwriting Data**
* **2. How Formats & the 30-Second Rule Reshaped Music (1970s–2020s)**

**3. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **2020s Intro Length** *(range: 2 to 30)*
* **2020s Avg Song Length** *(range: 140 to 280)*
* **2020s Album Track Count** *(range: 8 to 28)*

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Songwriting Trend Summary`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/thirty-second-rule/`.
