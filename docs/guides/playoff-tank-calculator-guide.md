# Playoff Path & Tank-a-Thon Calculator — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** 7 Pro Leagues • Live ESPN API  
**Live Tool:** `https://cgibsonlab.com/projects/playoff-tank-calculator/`  
**Source Folder:** `/projects/playoff-tank-calculator/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/playoff-tank-calculator))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Pulls live standings across NFL, NBA, NHL, MLB, WNBA, MLS, and NWSL to test whether your team should push for a wild card or start eyeing draft lottery odds.

Pick any team across the NFL, NBA, NHL, MLB, WNBA, MLS, or NWSL to see in plain English what they must do in their remaining games to make the playoffs—or how hard they need to tank for the #1 draft pick (with live offseason detection).

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Sports standings tables throw raw win-loss numbers at fans without telling them the two things they actually want to know: how many games their team has to win to make the playoffs, or whether it is time to root for the #1 draft pick.
* **Why This Approach Works:** Choose one of 7 North American pro leagues and pick any team to check live season status, see exact Playoff vs. #1 Pick scenarios, toggle remaining games Win or Loss, and copy a plain-English stretch-run summary.
* **The Bigger Takeaway:** Shows live serverless API integration (/api/sports), real calendar-aware state handling for offseason leagues, and clear rule-based scenario modeling across seven distinct league formats.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Live open-data / API requests: /api/sports, https://site.api.espn.com, https://site.web.api.espn.com
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/leagueBar.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/teamDashboard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/leaguesData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: NFL, Kansas City Chiefs, Buffalo Bills, Pittsburgh Steelers, Baltimore Ravens). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/sportsService.js` | Calculation, formatting, scoring, or export engine — key functions: `getStatClient, parseOverallClient, parseEspnClientStandings, walk, fetchLeagueStandings`. |
| `js/utils/playoffMath.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, isLeagueInSeason, computeTeamScore, analyzeTeamPaths, buildStretchReport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. Sports standings tables throw raw win-loss numbers at fans without telling them the two things they actually want to know: how many games their team has to win to make the playoffs, or whether it is time to root for the #1 draft pick.
2. Choose one of 7 North American pro leagues and pick any team to check live season status, see exact Playoff vs. #1 Pick scenarios, toggle remaining games Win or Loss, and copy a plain-English stretch-run summary.
3. Shows live serverless API integration (/api/sports), real calendar-aware state handling for offseason leagues, and clear rule-based scenario modeling across seven distinct league formats.
4. Late in a sports season, every fan splits into one of two camps: doing frantic playoff math on napkins or checking Tankathon to see how many losses lock up the #1 overall draft pick.
5. This calculator pulls live ESPN standings through our free /api/sports edge function, automatically recognizes which leagues are currently in-season versus in their offseason (including MLS, WNBA, MLB, and NWSL), and translates complicated tiebreakers and cut-lines into a 10-second game plan.
6. Check a live in-season team: Start in the NFL and pick a bubble team or contender from the team selector to see their exact Playoff Path and #1 Draft Pick / Tank Path side by side.
7. Simulate their remaining games: Toggle upcoming games between Win (W) and Loss (L) (or click Win Out / Full Tank ) to watch their projected record, playoff cut-line, and draft position flip live.
8. Test an offseason league: Click NWSL , WNBA , MLB , or MLS to see the live Offseason Notice (including NWSL’s real post-2024 no-draft CBA note), then click Simulate Mid-Season Stretch to test the math anyway.
9. Share the math: Click Copy Stretch-Run Report to paste your team’s exact rooting guide into a group chat.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **1. Pick a Pro League & Team**
* **2. Live Playoff & Draft Math**
* **2. ()**
* **Is Currently in Its Offseason**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **NFL**, **Kansas City Chiefs**, **Buffalo Bills**, **Pittsburgh Steelers**, **Baltimore Ravens**, **Houston Texans**, **Los Angeles Chargers**, **Denver Broncos**, **Indianapolis Colts**, **Miami Dolphins**, **Cincinnati Bengals**, **New York Jets**

**4. Dropdown Menus**
* **Select Your Team Clubs)` : ''}:** Choose the category or baseline that matches your situation.

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Refresh Live Standings`** · **`Simulate Mid-Season Stretch for`** · **`Next Game`** · **`Return to Offseason Notice`** · **`Copy Stretch-Run Report`** · **`Win Out`** · **`Full Tank`** · **`Clear Sim`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?league=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/playoff-tank-calculator/`.
