# Jeopardy! Party Host & Live Scoresheet: Project Guide & User Manual

## 1. What the Project Is

Jeopardy! Party Host & Live Scoresheet is a full living room trivia game and reusable scoresheet built for **The Third Place** theme room on cgibsonlab.com. It runs cleanly in three synchronized modes from one URL:

1. **Host Dashboard (default):** Classic cobalt blue 6x5 board, flexible 2 to 8 player studio scoreboard, Show #5825 (January 1, 2010) ready out of the box, 300 curated trivia categories with Cloudflare Workers AI clue generation, hover to peek answers, millisecond buzzer queue, Final Jeopardy studio, game show sound effects, and full multi format exports.
2. **Player Phone Buzzer (`?room=CODE`):** Friends scan a QR code or open the room link on their own phone to join, claim a seat, read live pushed clues, tap a giant tactile buzzer button, submit Daily Double wagers, and lock in secret Final Jeopardy wagers and written responses.
3. **TV / Projector Stage View (`?stage=CODE`):** Spoiler free big screen mode built for casting onto a living room TV. Displays the electric blue board, full screen active clue text (never the answer until the host clicks Show Answer on TV), who buzzed in first, Daily Double splashes, Final Jeopardy countdowns, and live podium scores.

## 2. Why It Works

Most living room trivia setups fail for one of two reasons: either people spend twenty minutes fighting spreadsheet formulas while watching TV, or hosting a custom party game requires typing 60 clues by hand and shouting over each other to tell who raised a hand first.

* **Race free phone buzzers:** Instead of storing every buzz inside one shared document (where two simultaneous taps would overwrite each other), each player's buzz writes its own timestamped key in `JEOPARDY_KV`. The server lists all keys for the active clue and sorts them by exact millisecond (`+0ms`, `+118ms`, `+290ms`).
* **Host controlled buzzer lock:** By default, phone buzzers stay locked while the host reads the clue aloud so nobody buzzes before finishing sentence one. Pressing `Spacebar` or clicking **Unlock Buzzers** opens every phone at once (or flip **Instant Buzz** in Settings for immediate buzzes).
* **Hybrid Workers AI plus offline bank:** Picking 12 of 300 Easy, Medium, and Hard categories triggers two parallel Cloudflare Workers AI calls to write 60 scaled clues plus Final Jeopardy in a few seconds. If you test offline on localhost, a built in factual trivia bank automatically fills every slot so all 300 categories remain playable anywhere.

## 3. How It Works Under the Hood

The project uses vanilla HTML, CSS, ES Modules, and two free Cloudflare Pages Functions:

* `functions/api/jeopardy-room.js`: Manages live multiplayer rooms (`jeop:room:{CODE}`), independent player join claims (`jeop:join:{CODE}:{PLAYER_ID}`), millisecond buzzer keys (`jeop:buzz:{CODE}:{CLUE_ID}:{GEN}:{PLAYER_ID}`), phone Daily Double wagers (`jeop:dd:...`), and phone Final Jeopardy submissions (`jeop:fj:...`) inside `JEOPARDY_KV` (24 hour TTL, falling back to `RED_HANDED_KV` only if `JEOPARDY_KV` is not bound yet).
* `functions/api/jeopardy-generate.js`: Runs Round 1 and Round 2 generation in parallel using Cloudflare Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast` with fallback to `@cf/meta/llama-3.1-8b-instruct-fp8`).
* `projects/jeopardy-scoresheet/js/data/categories300.js`: 300 distinct curated categories (100 Easy, 100 Medium, 100 Hard across 10 topics) plus Quick Pick presets (`Balanced Mix`, `Crowd Pleaser`, `Brain Buster`, `Surprise 12`).
* `projects/jeopardy-scoresheet/js/data/fallbackClues.js`: Built in offline trivia bank plus Show #5825 Round 1 clues and answers.
* `projects/jeopardy-scoresheet/js/engine/scoringEngine.js`: Pure 2 to 8 player math for round subtotals, Daily Double ceilings, Final Jeopardy eligibility, competition ties, Coryat Score, Lead Gap, and Runaway Game locks.
* `projects/jeopardy-scoresheet/js/engine/soundEngine.js`: Pure Web Audio API synthesizer for Daily Double chimes, buzzer unlock cues, buzz pings, correct dings, wrong buzzers, Time's Up beeps, and a 30 second Final Jeopardy countdown loop.
* `projects/jeopardy-scoresheet/js/engine/exportEngine.js`: Generates binary PDF files, styled print layouts, Mail app and Gmail drafts, formatted HTML email tables, formula backed Excel `.xls` workbooks, CSVs, Markdown, JSON backups, Canvas PNG podium cards, group text recaps, and `#game=` snapshot links.
* `projects/jeopardy-scoresheet/js/utils/qrRenderer.js`: Inline standards compliant SVG QR generator with no external CDNs.

**Privacy Boundary:** Local scoresheets save strictly in your browser (`cgibsonlab_jeopardy_scoresheet_v3`). Live room keys in `JEOPARDY_KV` expire automatically after 24 hours and store no accounts, passwords, or email addresses.

## 4. Step by Step Instructions for Every Segment and Element

### Top Breadcrumb Bar & Studio Header

1. **Back to The Third Place / Red Handed:** Jump back to `/?theme=third-place` or open companion game Red Handed.
2. **Sound: On / Off:** Mute or unmute all synthesized game show sound effects.
3. **Live Room / QR:** Open your active 5 letter Room Code, scan the inline QR code, copy the Player Join Link (`?room=CODE`), or launch the spoiler free TV Stage View (`?stage=CODE`).
4. **Create Party Game:** Opens the 300 category game builder wizard.
5. **Episode Title & Notes:** Click directly into the top header to edit the show title or living room notes inline.
6. **Undo, Settings, Export & Email, New / Reset:** Undo up to 50 steps (`Cmd/Ctrl + Z`), change player count (2 to 8) or buzzer rules, open all 10 export formats, or switch between Show #5825, Blank Custom, Sample Game Night, and JSON import.

### Create Party Game Wizard (300 Categories)

1. **Title, Players & Live Room Toggle:** Name your game night, pick 2 to 8 players or teams, and leave **Create Live Phone Buzzer Room** checked to generate a join link automatically.
2. **Quick Pick Presets:** Click **Balanced Mix (4/4/4)**, **Crowd Pleaser**, **Brain Buster**, or **Surprise 12** to fill all 12 slots instantly, or search and filter by **Easy (100)**, **Medium (100)**, **Hard (100)**, and 10 topic clusters.
3. **Selected Board Tray:** Slots `R1.1` through `R1.6` fill Round 1 and `R2.1` through `R2.6` fill Double Jeopardy. Click any filled slot to remove it.
4. **Generate Board & Create Game:** Calls Workers AI (with automatic offline fallback), plants 1 Round 1 Daily Double and 2 Round 2 Daily Doubles, generates Final Jeopardy, and opens the QR Lobby modal.

### Live Board & Active Clue Host Stage

1. **Show Clues (Hover Answer) Toggle:** Switch between classic gold dollar tiles and full clue text tiles where hovering over any cell reveals the answer overlay.
2. **Click Any Tile:** Pushes that clue live to every connected phone and the TV Stage View, and opens the Host Clue Stage modal.
3. **Hover to Peek Answer:** Hover or tap the golden answer bar inside the host modal to verify the correct response privately.
4. **Unlock Buzzers (`Spacebar`):** Opens every player's phone buzzer simultaneously. The millisecond queue displays `#1 FIRST`, `#2 +142ms`, and so on with direct **Correct** and **Wrong** buttons beside each player.
5. **Daily Double Panel:** Shows any phone submitted wager from the Daily Double player alongside the official maximum ceiling and **True DD** button.

### Standings & Final Jeopardy! Studio

1. **Live Final Jeopardy Controls:** Step through **1. Open Phone Wagers**, **2. Reveal Clue & 30s Timer** (starts the 30 second music countdown and unlocks written answers on phones), **3. Reveal Responses**, and **Show Final Answer on TV**.
2. **Hide Wagers & Reveal TV Buttons:** Keep wagers masked while everyone enters bets, then flip **Reveal TV** player by player for dramatic big screen scoring.
3. **Export & Share Hub:** Send recaps via Mail App, Gmail, Formatted HTML Table, Plain Email, Instant PDF, Print Visual Scorecard, Excel Workbook, CSV, Markdown, JSON, Podium Card PNG, Group Text, or Snapshot Link.

## 5. Cloudflare JEOPARDY_KV Setup Instructions

To activate live phone buzzers and TV Stage sync on `cgibsonlab.com`:

1. Log in to the **Cloudflare Dashboard** and open **Storage & Databases -> KV**.
2. Click **Create a namespace**, enter `JEOPARDY_KV`, and click **Add**.
3. Open **Workers & Pages** -> `digital-strategy-lab` -> **Settings** -> **Bindings**.
4. Click **Add -> KV namespace**, set **Variable name** to `JEOPARDY_KV`, select the `JEOPARDY_KV` namespace you created, and save (add it to both Production and Preview if prompted).
5. Trigger a fresh deploy (pushing your git commit does this automatically).
6. Verify everything is live by opening `https://cgibsonlab.com/api/jeopardy-room?health=1` in your browser and confirming `"jeopardyKvBound": true` and `"aiBound": true`.

## 6. Key Jargon Decoded

* **Stage View:** A spoiler free full screen board URL (`?stage=CODE`) built for casting onto a living room TV while the host manages answers on a separate laptop or tablet.
* **Buzzer Lock:** Keeping player phone buzzers disabled until the host finishes reading a clue and presses Spacebar, preventing accidental early taps.
* **Workers AI:** Cloudflare's serverless AI inference binding (`env.AI`) used to write fresh 60 clue boards on demand at no monthly subscription cost.
* **KV Namespace:** Cloudflare's fast global key value store (`JEOPARDY_KV`) holding active room states and timestamped phone buzzes with automatic 24 hour expiration.
* **Daily Double:** A hidden bonus clue where only the player who selected it answers after wagering up to their current score or the round's highest dollar value.
* **Coryat Score:** Raw clue dollars earned across standard board play without Daily Double or Final Jeopardy wagering swings.
* **Runaway Game:** Entering Final Jeopardy with more than double second place's score, letting the leader guarantee victory with a safe small wager.
