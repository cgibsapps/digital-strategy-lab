# Jeopardy Scoresheet & Live Host: Project Guide & User Manual

## 1. What the Project Is

Jeopardy Scoresheet & Live Host is a reusable 6 player trivia hosting board built for **The Third Place** section of cgibsonlab.com. It replaces fragile Excel spreadsheets during living room game nights with a synchronized 60 clue board, a full spreadsheet tracker, automatic Daily Double and Final Jeopardy calculators, and a complete export suite covering PDF, email, Excel, CSV, Markdown, JSON, group chat cards, and shareable snapshot links.

The app opens ready for **Show #5825 (Friday, January 1, 2010)** using standard Season 26 dollar values ($200 to $1,000 in Round 1 and $400 to $2,000 in Double Jeopardy), while letting any host rename categories, swap in custom question sets, or adjust point scales in seconds.

The core turning point happens when hosting shifts from managing spreadsheet formulas to actually enjoying the room. Nobody has to debug a broken `SUMIF` cell while six friends argue over whether a Daily Double wager exceeded the official ceiling.

## 2. Why It Works

Most homemade trivia sheets fall apart in the same three places:

1. **Daily Double ceilings get messy fast.** Official rules let a player wager up to their current score or the highest clue value in that round, whichever is higher. Doing that math aloud slows down the room. Here, the clue modal calculates each player's pre clue score automatically and offers a single True Daily Double button.
2. **Multi player buzzes break simple grids.** In a six person living room match, two friends often buzz wrong before a third friend nails the clue. Standard single winner dropdowns cannot track that without manual adjustments. Every clue here accepts independent Correct, Wrong, or None toggles for all six players.
3. **Recaps die on the host's laptop.** After Final Jeopardy, everyone asks for the final standings and accuracy stats. Built in PDF generation, mail app links, Gmail compose links, rich HTML tables, Excel workbooks, and downloadable PNG podium cards let the host share the finished scorecard before coats are even on.

**Honest Guardrail:** This tool tracks scores, wagers, categories, and optional host notes. It does not bundle copyrighted broadcast clue text, so hosts pair it with their own trivia notes, a live television episode, or an episode archive.

## 3. How It Works Under the Hood

The project uses vanilla HTML, CSS, and ES Modules with zero build steps, zero logins, and zero backend cost on Cloudflare Pages. Data, scoring logic, export engines, and UI renderers live in separate files so rules or presets can be tweaked safely:

* `projects/jeopardy-scoresheet/index.html`: Semantic layout shell, top navigation linking back to `/#district-third-place` and sibling game Red Handed, sticky scoreboard mount, three view tabs, modal shell, and hidden print layout mount.
* `projects/jeopardy-scoresheet/styles.css`: Responsive layout styling, tabular numeric formatting, `?embed=true` iframe mode, and dedicated `@media print` scorecard rules.
* `projects/jeopardy-scoresheet/js/data/defaults.js`: Episode presets (`show5825`, `blankCustom`, `sampleGameNight`), Season 26 clue values, and fresh 60 clue grid builder.
* `projects/jeopardy-scoresheet/js/engine/scoringEngine.js`: Pure calculation functions for clue deltas, Round 1 and Round 2 subtotals, Daily Double ceilings, Final Jeopardy eligibility, Coryat Score, competition tie ranks (1, 1, 3), Lead Gap, and Runaway Game detection.
* `projects/jeopardy-scoresheet/js/engine/exportEngine.js`: In browser exporters including a native PDF 1.4 binary writer, styled print report builder, `mailto:` and Gmail compose builders, rich HTML clipboard table copier, Office SpreadsheetML multi tab `.xls` writer with live `=SUM()` formulas, UTF 8 BOM CSV writer, HTML5 Canvas PNG podium card renderer, Markdown and JSON exporters, and URL hash snapshot encoder (`#game=...`).
* `projects/jeopardy-scoresheet/js/components/`: Modular renderers for `scoreboardStrip.js`, `boardView.js`, `trackerView.js`, `standingsView.js`, and `exportModal.js`.
* `projects/jeopardy-scoresheet/js/main.js`: Central state controller, `localStorage` auto save (`cgibsonlab_jeopardy_scoresheet_v2`), 50 step Undo stack (`Cmd/Ctrl + Z`), and event delegation.

**Privacy Boundary:** Everything stays privately inside your browser's `localStorage`. Nothing is uploaded to a server or database. Email recipients saved in the Export Hub remain strictly on your device (`cgibsonlab_jeopardy_email_prefs_v1`).

## 4. Step by Step Instructions for Every Segment and Element

### Top Navigation Bar

1. **Back to The Third Place:** Returns directly to the `#district-third-place` section on cgibsonlab.com.
2. **Also in Third Place: Red Handed:** Opens the companion murder mystery maker in the same neighborhood.
3. **Undo Button:** Reverts up to 50 recent scoring, preset, or settings actions. You can also press `Cmd + Z` or `Ctrl + Z` when not typing in a field.
4. **Rules & Values Button:** Opens the Settings modal where you can toggle incorrect response deductions, allow players at or below $0 into Final Jeopardy with a $1,000 grace ceiling, or edit the five dollar rows for Round 1 and Round 2.
5. **New / Presets Button:** Switches between Show #5825 (Jan 1, 2010), Blank Custom Episode, Sample Game Night (preloaded demo), or imports a saved `.json` backup file.
6. **Export & Email Button:** Opens the Export & Share Hub modal.

### Episode Header & Sticky 6 Player Scoreboard

1. **Episode Title, Date, and Notes:** Click directly into any field to edit the show title, game date, or living room notes. Every change saves automatically and carries into PDF, email, and spreadsheet exports.
2. **Player Name Inputs:** Click any player pod name to rename `Player 1` through `Player 6` live.
3. **Live Score, Rank, Lead Gap, and Accuracy:** Displays each player's current total, competition rank (with `T1` tie indicators), dollar distance behind the leader, and right/wrong accuracy percentage.
4. **Manual Adjustment Controls (`-200`, `Adj`, `+200`):** Apply quick corrections or enter any custom positive or negative ruling adjustment without altering clue history.

### View 1: Live Board

1. **Round Switcher:** Flip between Jeopardy Round (30 clues) and Double Jeopardy (30 clues) with live played counters.
2. **Inline Category Inputs:** Type directly into the six navy header cells to rename categories for the active round.
3. **Bulk Edit Categories Button:** Paste up to six lines per round to load a brand new episode board in one action.
4. **Clue Dollar Cells:** Click any dollar tile to open the Clue Scoring Modal.
5. **Clue Scoring Modal:**
   1. Toggle **Mark as Daily Double** to select the player, check their official maximum wager, click **True DD** to bet the full ceiling, and pick Correct or Incorrect.
   2. Toggle **Triple Stumper** when nobody buzzes in correctly so the board records the clue as played with zero score change.
   3. For standard clues, click **Correct**, **Wrong**, or **None** independently for each of the six players.
   4. Add an optional clue or answer note, then click **Save Clue Score** (or **Clear Clue** to reset it to unplayed).

### View 2: 60 Clue Tracker

1. **Filter Pills:** Filter the spreadsheet log by All 60 Clues, Round 1, Double Jeopardy, Daily Doubles, Triple Stumpers, or Unplayed.
2. **Player Impact Cells:** Click any player's cell on a standard clue to cycle instantly through None, Correct, and Incorrect.
3. **Mode Button & Clue Note Input:** Click **Score**, **Edit**, or **Daily Double** to open the full clue modal, or type directly into the right hand note column.

### View 3: Standings & Final Jeopardy

1. **KPI Summary Cards:** Track Current Leader, Board Progress, Race Status (including Runaway Game lock math and cover wager tips), and Biggest Daily Double.
2. **Final Jeopardy Wager & Reveal Table:** Enter the Final Jeopardy category and optional clue note. Toggle **Hide Wagers** to mask input fields while players lock in their bets, then click **Show Wagers (Reveal)** and score each eligible player as Correct, Wrong, or Pending.
3. **Live Score Comparison Chart:** Responsive SVG horizontal bar chart displaying positive and negative totals cleanly around a dashed zero baseline.
4. **Full Player Breakdown Table:** Displays Round 1, Round 2, Manual Adjustments, Final Delta, Total, Lead Gap, Coryat Score, and Accuracy across all six players.

### Export & Share Hub Modal

1. **Email Recap:** Optionally enter comma separated friend emails, then click **Open in Mail App** (`mailto:`), **Open in Gmail**, **Copy Formatted Table** (pastes a styled HTML table into Gmail or Apple Mail), or **Copy Plain Email**.
2. **PDF & Print:** Click **Download PDF (.pdf)** for an instant two page PDF scorecard file, or **Print Visual Scorecard** to open the formatted print and Save as PDF layout with bar charts.
3. **Spreadsheets & Data:** Download a multi tab **Excel Workbook (.xls)** with live `=SUM()` formulas, a **Spreadsheet CSV (.csv)** for Google Sheets, a **Markdown (.md)** recap, or a lossless **JSON Backup (.json)**.
4. **Group Chat & Shareable Link:** Download a **Podium Card (.png)** rendered on canvas, **Copy Group Text Recap** for iMessage or Slack, or **Copy Snapshot Link** (`#game=...`) so friends can open the finished scoreboard on their own phone.

## 5. Key Jargon Decoded

* **Third Place:** A social hangout space outside home and work where people gather casually to play, talk, and build community, a term coined by sociologist Ray Oldenburg.
* **Daily Double:** A hidden bonus clue where only the player who picked it may respond after wagering between $5 and their official maximum ceiling.
* **True Daily Double:** Betting every dollar allowed on a Daily Double (either your full current score or the round's top clue value, whichever is higher).
* **Triple Stumper:** A clue that nobody in the room answers correctly, leaving every score unchanged (apart from any wrong buzz deductions).
* **Runaway Game:** A match where the leader enters Final Jeopardy with more than double second place's score, meaning they can guarantee a win with a safe small wager.
* **Coryat Score:** A trivia metric measuring raw clue value earned across the board without Daily Double or Final Jeopardy wagering swings, making it easier to compare pure trivia performance across games.
* **Lead Gap:** The dollar distance between a player's current total and first place, showing how many clues or wagers they need to catch up.
* **Final Jeopardy:** The closing single clue round where eligible players secretly lock in wagers up to their pre final total before seeing the clue.
