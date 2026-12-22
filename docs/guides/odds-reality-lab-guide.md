# Sports Odds-to-Reality & Parlay Lab — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** Live FanDuel Feed • 100-Ticket Sim  
**Live Tool:** `https://cgibsonlab.com/projects/odds-reality-lab/`  
**Source Folder:** `/projects/odds-reality-lab/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/odds-reality-lab))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Decode American betting lines (-2000 to +2000), strip the house cut off live games, stack up to 25 parlay legs, and run 100 simulated tickets to see how fast longshot parlays hit lottery odds.

Demystify American betting odds (-2000 to +2000): see your exact break-even win rate, strip the house cut off live FanDuel matchups, get plain-English guidance on when to stop adding parlay legs (plus higher-probability alternatives from today’s slate), and compare your real odds against U.S. lotteries.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Sportsbooks display cryptic numbers like -240 or +650 that obscure true win probabilities and hidden house cuts—while flashy multi-leg parlays disguise how fast your real chance of cashing collapses.
* **Why This Approach Works:** Decode any odds from -2000 to +2000 with break-even math, inspect exact no-vig fair lines on live FanDuel games, get live “When to Stop” parlay guidance paired with safer same-size slate recommendations, and stress-test picks with Straight Bets, a 100-Ticket Simulator, and a Leg Decay Chart.
* **The Bigger Takeaway:** Organizes five layered probability tools into a calm, progressive tabbed interface—pairing a secure Cloudflare secret proxy (ODDS_API_KEY) with transparent, consumer-friendly financial literacy.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Live open-data / API requests: /api/sports, https://site.api.espn.com
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/liveLinesCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/lotteryScale.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/parlayInsights.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/parlayLab.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/singleOddsCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/oddsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Flipping a Fair Coin (Heads), Winning Any Prize on a $2 Scratch-Off, Rolling a Specific Number on a 6-Sided Die, Winning Any Powerball Prize (Starts at $4), Powerball: Match 3 White Balls ($7)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/oddsService.js` | Calculation, formatting, scoring, or export engine — key functions: `clampOdds, parseDirectEspnOdds, fetchLeagueOdds`. |
| `js/utils/oddsMath.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, normalizeAmericanOdds, formatAmerican, americanToImpliedProb, americanToDecimal, decimalToAmerican`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Sportsbooks display cryptic numbers like -240 or +650 that obscure true win probabilities and hidden house cuts—while flashy multi-leg parlays disguise how fast your real chance of cashing collapses.
2. Decode any odds from -2000 to +2000 with break-even math, inspect exact no-vig fair lines on live FanDuel games, get live “When to Stop” parlay guidance paired with safer same-size slate recommendations, and stress-test picks with Straight Bets, a 100-Ticket Simulator, and a Leg Decay Chart.
3. Organizes five layered probability tools into a calm, progressive tabbed interface—pairing a secure Cloudflare secret proxy (ODDS_API_KEY) with transparent, consumer-friendly financial literacy.
4. You don’t have to bet on sports to see American odds on every broadcast today. Most fans have no intuitive feel for what -110 or +650 means in real percentages—or that winning half of your -110 picks still loses money over time.
5. This literacy lab turns opaque sportsbook math into plain English: inspect real two-way house cuts on live games, stack up to 25 color-coded parlay legs , and explore three focused Reality Check tabs (Straight Bets vs. Parlay, 100-Ticket Simulator, and Leg Decay Chart) without visual clutter.
6. Decode odds & break-even rate (-2000 to +2000): Type any exact line (like -110 or +450 ) into Type Exact Odds —or drag the smooth slider—to see Implied Win %, your Break-Even Win Rate , and click + Add to Parlay .
7. Strip the vig off live games: In Section 2, click Fair Line on any live FanDuel / ESPN matchup to see the sportsbook’s exact real hold (%) and both teams’ true no-vig odds, or click a team button to add it to your slip.
8. Build a parlay & watch the “When to Stop” Advisor: Type custom odds in Section 3 (or click 5-Leg Favorites , 10-Leg Mixed , or 25-Leg Lottery Ticket ). Watch each leg’s House-Edge Spectrum border, read the plain-English stopping point banner, and click Try This Safer Slate Parlay to compare a higher-probability combo from the current matchup slate.
9. Stress-test in the 3-Tab Reality Check: Flip across Parlay vs. Straight Bets (see why missing 1 leg pays $0), 100-Ticket Simulator (click Simulate 100 Tickets to watch 100 runs play out), and Leg Decay Chart —then click Copy Odds & Parlay Reality Report .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Educational Disclaimer & Free Gambling Addiction Help**
* **What This Tool Is (And Is Not)**
* **Free, Confidential Gambling Support Resources**
* **2. FanDuel / Matchup Slate (Click to Add Leg)**
* **5. Everyday & U.S. Lottery Reality Scale**
* **4. Parlay Reality Check — Deep Dive**
* **3. Parlay Trap Lab ( / 25 Legs)**
* **1. Single-Odds Decoder (-2000 to +2000)**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Flipping a Fair Coin (Heads)**, **Winning Any Prize on a $2 Scratch-Off**, **Rolling a Specific Number on a 6-Sided Die**, **Winning Any Powerball Prize (Starts at $4)**, **Powerball: Match 3 White Balls ($7)**, **Powerball: Match 4 White Balls ($100)**, **Powerball: Match 5 White Balls ($1M)**, **Powerball Grand Jackpot**, **Mega Millions Grand Jackpot**

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **American Odds Slider (-2000 to +2000)** *(range: -1900 to 1900)*

**5. Text, Number, Date & Paste Inputs**
* **Pick label (optional)** (`text` input) — e.g. *"Pick name (optional, e.g. Ravens ML)"*
* **American odds (-2000 to +2000)** (`text` input) — e.g. *"Odds (-2000..+2000)"*
* **Type Exact Odds:** (`text` input) — e.g. *"-115 or +1450"*
* **Sample Stake ($):** (`number` input)

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Fair Line`** · **`Refresh Lines`** · **`Simulate 100 Tickets Again`** · **`Try This Safer -Leg Slate Parlay`** · **`Try This Safer Slate Parlay`** · **`Copy Odds & Parlay Reality Report`** · **`+ Add Custom Leg`** · **`5-Leg Favorites (-250)`** · **`10-Leg Mixed`** · **`25-Leg Lottery Ticket`** · **`+ Heavy Fav (-1200)`** · **`+ Coin Flip (-110)`** · **`+ Longshot (+650)`** · **`Clear All`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Vig / Hold (The House Cut)** | The hidden percentage fee a sportsbook bakes into the odds so both sides add up to more than 100%—guaranteeing the house a cut regardless of who wins. | Spotting low-vig games (under 4.5%) keeps you from starting every ticket in a deep math hole. |
| **Parlay** | Bundling 2 or more separate picks onto one ticket for a bigger combined payout. Every single pick must win—if even one misses, the whole ticket loses. | Because the house cut multiplies with every added leg, keeping parlays tight and selective matters enormously. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?odds=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/odds-reality-lab/`.
