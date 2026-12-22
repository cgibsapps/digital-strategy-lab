# “Where Does Your $11.99 Go?” Streaming Calc — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** Music Economics • Chart.js  
**Live Tool:** `https://cgibsonlab.com/projects/streaming-payout-calc/`  
**Source Folder:** `/projects/streaming-payout-calc/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/streaming-payout-calc))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Compare Spotify, Apple Music, Tidal, and YouTube Music under Pro-Rata vs. User-Centric pools, and see how many thousand streams equal one $10 Bandcamp album or tour shirt.

See where your monthly music subscription actually flows: compare Spotify, Apple Music, Tidal, and YouTube Music, toggle Pro-Rata vs. User-Centric payout pools, and discover how many thousands of streams it takes to match one $10 Bandcamp album or $30 merch shirt.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Most listeners assume their $11.99 monthly subscription goes straight to the artists they listen to—when in reality, pro-rata pools send the bulk of that money to top-0.1% superstars while independent artists earn fractions of a cent.
* **Why This Approach Works:** Pick a streaming platform, dial your monthly listening hours and indie vs. superstar mix, toggle Pro-Rata vs. User-Centric payouts on Chart.js bars, and see exact Bandcamp album and merch-shirt stream equivalents.
* **The Bigger Takeaway:** Turns opaque music-industry royalty pooling into crisp consumer math—showing fans the most effective, transparent ways to actually support the artists they love.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/data/platformsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Spotify ($11.99/mo), Apple Music ($10.99/mo), Tidal ($10.99/mo), YouTube Music ($10.99/mo)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. Most listeners assume their $11.99 monthly subscription goes straight to the artists they listen to—when in reality, pro-rata pools send the bulk of that money to top-0.1% superstars while independent artists earn fractions of a cent.
2. Pick a streaming platform, dial your monthly listening hours and indie vs. superstar mix, toggle Pro-Rata vs. User-Centric payouts on Chart.js bars, and see exact Bandcamp album and merch-shirt stream equivalents.
3. Turns opaque music-industry royalty pooling into crisp consumer math—showing fans the most effective, transparent ways to actually support the artists they love.
4. Streaming made nearly all recorded music available for $11.99 a month, but its payout math is surprisingly counterintuitive. Under the standard Pro-Rata model, your fee gets tossed into one giant pool and divided by total platform streams—so even if you only listen to underground jazz or indie rock, most of your subscription still flows to chart-topping pop acts.
5. This calculator breaks down every dollar of your subscription and shows how buying even one digital album or t-shirt directly outweighs years of streaming.
6. Pick your platform & listening hours: Switch between Spotify , Apple Music , Tidal , and YouTube Music and slide your Monthly Listening Hours (5 to 120 hrs/mo).
7. Toggle Pro-Rata vs. User-Centric Payouts: Flip the Payout Pool Model button to see how much more money reaches your favorite indie artists if your $11.99 only paid the musicians you actually streamed.
8. Check the Direct Support Equivalents: See the exact number of streams required on your chosen platform to equal one $10 Bandcamp Album (~$8.50 net) or one $30 Tour T-Shirt (~$20 net).
9. Share the breakdown: Click Copy Streaming Math Summary to share the exact numbers with fellow music fans.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **1. Pick Your Streaming Platform, Listening Habits & Payout Pool**
* **2. Where Your $ Subscription Actually Goes ()**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Spotify ($11.99/mo)**, **Apple Music ($10.99/mo)**, **Tidal ($10.99/mo)**, **YouTube Music ($10.99/mo)**

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Monthly Listening: hrs/mo (~ streams)** *(range: 5 to 120)*
* **Your Indie / Mid-Tier Share: %** *(range: 10 to 100)*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Pro-Rata Pool (Reality Today)`** · **`User-Centric (What If?)`** · **`Copy Streaming Math Summary`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Pro-Rata Streaming Payout** | The big-pool payout system used by Spotify and Apple Music: every subscriber’s money goes into one giant bucket and gets split by total platform streams—so your $12/mo mostly pays megastars even if you only listen to indie bands. | Explains why indie artists earn fractions of a cent per stream even from superfans. |
| **User-Centric Streaming Payout** | An alternative payout model where YOUR monthly subscription money goes strictly to the specific artists YOU actually listened to that month. | Dramatically increases payouts for niche and indie musicians with loyal listeners. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/streaming-payout-calc/`.
