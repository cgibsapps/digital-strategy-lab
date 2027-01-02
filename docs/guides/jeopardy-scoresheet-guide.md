# Jeopardy! Party Host & Live Scoresheet: Project Guide & User Manual

## 1. What the Project Is

Jeopardy! Party Host & Live Scoresheet is a complete living room trivia game and reusable scoresheet built for **The Third Place** theme room on cgibsonlab.com. It runs across three synchronized views from one URL:

1. **Host Dashboard (default):** Classic cobalt blue 6x5 board, flexible 2 to 8 player studio scoreboard, Show #5825 (January 1, 2010) loaded for TV play along, a preloaded bank of **30 trivia themes (594 hidden categories and 5,940 verified questions)**, optional Custom AI mode for niche topics, hover to peek answers, millisecond buzzer queue, Final Jeopardy studio, synthesized sound effects, and 10 export formats.
2. **Player Phone Buzzer (`?room=CODE`):** Guests scan an inline SVG QR code or open the Player Link on their phones to claim a seat, read live pushed clues, tap a giant buzzer button, send Daily Double wagers, and lock in secret Final Jeopardy wagers and written responses.
3. **TV / Projector Stage View (`?stage=CODE`):** Spoiler free big screen mode built for casting onto a living room television. Shows the electric blue board, full screen active clue text (hiding every answer until the host clicks Show Answer on TV), who buzzed in first, Daily Double splashes, Final Jeopardy countdowns, and live podium scores.

## 2. Why It Works

Most living room trivia nights stall in one of two places: hosts spend half an hour writing clues by hand, or players glance at the host screen, spot all twelve category names ahead of time, and end up seeing the same trivia questions twice in one evening.

* **Hidden random category dealing:** When setting up a game, the host sees only the **30 high level themes** and chooses a desired difficulty (`Balanced Mix`, `Easy`, `Medium`, `Hard`, or `Very Hard`) plus optional per theme overrides. Individual category titles stay hidden until the board deals at random, keeping the reveal fun for everyone including the host.
* **Session repeat protection:** Every category dealt onto a board (plus the separate Final Jeopardy category) is recorded in `sessionStorage`. Starting another game or clicking **Quick Rematch** during the same browser session automatically skips previously dealt categories so back to back matches stay fresh.
* **Optional Custom AI mode with honest guidance:** Because 30 themes and 5,940 ready questions already deal immediately with no wait, the default builder tab uses the preloaded bank. Hosts who want inside jokes, hometown trivia, or a niche fandom outside the 30 themes can switch to **Custom AI Topics**, where Cloudflare Workers AI writes 12 custom categories and 60 clues live in roughly 5 to 12 seconds.
* **Race free phone buzzers:** Each player buzz writes its own timestamped key in `JEOPARDY_KV` instead of overwriting one shared record. The server sorts simultaneous buzzes to the exact millisecond (`#1 FIRST`, `#2 +118ms`, `#3 +290ms`).

## 3. How It Works Under the Hood

The app runs on vanilla HTML, CSS, ES Modules, lazy loaded JSON shards, and two free Cloudflare Pages Functions:

* `projects/jeopardy-scoresheet/data/clues/manifest.json` + 30 shard files (`theme-01-*.json` through `theme-30-*.json`): Holds all 594 hidden categories and 5,940 verified questions (10 clues per category). Only the shards for your selected themes download when you deal a board, keeping initial page loads fast.
* `projects/jeopardy-scoresheet/js/data/themeBank.js`: Embeds the lightweight 30 theme manifest, caches fetched shards in memory, balances random draws across selected themes using randomized round robin, tracks played category IDs and clue keys in `sessionStorage`, and draws Final Jeopardy from a separate unseen category.
* `projects/jeopardy-scoresheet/js/components/gameBuilderModal.js`: Renders the two mode Party Game Builder (**Preloaded Trivia Bank** vs. **Custom AI Topics**) and the live Room Lobby QR modal.
* `functions/api/jeopardy-room.js`: Manages live multiplayer rooms (`jeop:room:{CODE}`), independent player seat claims (`jeop:join:{CODE}:{PLAYER_ID}`), millisecond buzzer keys (`jeop:buzz:{CODE}:{CLUE_ID}:{GEN}:{PLAYER_ID}`), Daily Double wagers (`jeop:dd:...`), and Final Jeopardy submissions (`jeop:fj:...`) in `JEOPARDY_KV` (24 hour expiration, falling back to `RED_HANDED_KV` only if `JEOPARDY_KV` is not bound yet).
* `functions/api/jeopardy-generate.js`: Optional Custom AI clue writer powered by Cloudflare Workers AI (`@cf/meta/llama-3.3-70b-instruct-fp8-fast` with fallback to `@cf/meta/llama-3.1-8b-instruct-fp8`). Accepts 1 to 12 `customTopics` plus a target difficulty and runs Round 1 and Round 2 in parallel.
* `projects/jeopardy-scoresheet/js/data/fallbackClues.js`: Holds Show #5825 Round 1 clues and local fallback clues used only if Custom AI mode is tested offline.
* `projects/jeopardy-scoresheet/js/engine/scoringEngine.js`: Pure 2 to 8 player math for round subtotals, Daily Double ceilings, Final Jeopardy eligibility, competition ties, Coryat Score, Lead Gap, and Runaway Game locks.
* `projects/jeopardy-scoresheet/js/engine/soundEngine.js`: Pure Web Audio API synthesizer for Daily Double chimes, buzzer unlock cues, buzz pings, correct dings, wrong buzzers, Time's Up beeps, and a 30 second Final Jeopardy countdown loop.
* `projects/jeopardy-scoresheet/js/engine/exportEngine.js`: Builds binary PDF files, print scorecards, Mail and Gmail drafts, rich HTML tables, formula backed Excel `.xls` workbooks, CSVs, Markdown, JSON backups, Canvas PNG podium cards, group text recaps, and `#game=` snapshot links.
* `projects/jeopardy-scoresheet/js/utils/qrRenderer.js`: Inline standards compliant SVG QR code generator with no external CDNs.

**Privacy Boundary:** Active host boards save locally in `localStorage` (`cgibsonlab_jeopardy_scoresheet_v3`) and session category history saves locally in `sessionStorage` (`cgibsonlab_jeopardy_session_used_cats_v1`). Live room keys in `JEOPARDY_KV` expire automatically after 24 hours and store no accounts, passwords, or email addresses.

## 4. Step by Step Instructions for Every Segment and Element

### Top Breadcrumb Bar & Studio Header

1. **Back to The Third Place / Red Handed:** Jump back to `/?theme=third-place` or open companion game Red Handed.
2. **How to Play:** Opens the 6 step host quick guide and keyboard shortcut reference.
3. **Sound: On / Off:** Mute or unmute all synthesized game show sound effects.
4. **Live Room / QR:** Open your active 5 letter Room Code, scan the inline QR code, copy the Player Join Link (`?room=CODE`), or launch the spoiler free TV Stage View (`?stage=CODE`).
5. **Create Party Game:** Opens the 30 theme Party Game Builder (with optional Custom AI tab).
6. **Episode Title & Notes:** Click directly into the top header to edit the game night title or living room notes inline.
7. **Undo, Settings, Export & Email, New / Reset:** Undo up to 50 moves (`Cmd/Ctrl + Z`), adjust player count (2 to 8) or buzzer rules, open all 10 export formats, launch a **Quick Rematch**, switch to Show #5825, or import a JSON backup.

### Create Party Game Wizard: Tab 1 (Preloaded Trivia Bank)

1. **Title, Players & Live Room Toggle:** Name your game night, select 2 to 8 players or teams, and leave **Create Live Phone Buzzer Room** checked to open a QR buzzer lobby automatically.
2. **Desired Difficulty:** Choose **Balanced Mix** (escalating mix across Round 1 and Round 2) or lock the board to **Easy**, **Medium**, **Hard**, or **Very Hard**.
3. **Category Style Mix:** Choose **All Styles**, **Classic Trivia**, or **Wildcard & Fun**.
4. **Selected Themes Tray & Quick Presets:** Click **All 30 Themes**, **Random 6**, **Pop & Culture**, **World & Science**, or **Brainy Mix**, or click individual theme cards below. Every selected theme chip includes an optional dropdown to override difficulty for that specific theme.
5. **Session Counter & Reset Session:** Shows how many of the 594 hidden categories have already been dealt during your current session. Click **Reset Session** if you want to allow earlier categories again.
6. **Deal Random Board & Start Game:** Lazy loads the chosen theme JSON files, deals 12 hidden categories (5 random clues each), plants 1 Round 1 Daily Double and 2 Round 2 Daily Doubles, picks a separate Final Jeopardy clue, and launches the board.

### Create Party Game Wizard: Tab 2 (Custom AI Topics, Optional)

1. **When to Use It:** The top note explains that 30 themes and 5,940 prewritten questions already deal immediately, so you only need Custom AI mode for niche topics or inside jokes not covered in the bank.
2. **Desired Difficulty & Example Starters:** Pick a target difficulty (`Balanced Mix`, `Easy`, `Medium`, `Hard`, or `Very Hard`) and optionally click **Hometown & Travel** or **Niche Pop Culture** to preview example formatting.
3. **Custom Topics Box:** Enter 1 to 12 topics (one per line or comma separated). If you enter fewer than 12, Workers AI invents distinct sub angles to fill all 12 columns.
4. **Generate Custom AI Board:** Calls `/api/jeopardy-generate` in two parallel rounds, fills any unreachable slots offline from the local fallback bank, plants 3 Daily Doubles, and launches the game.

### Live Board, Clue Tracker & Final Jeopardy! Studio

1. **Show Clues (Hover Answer) Toggle:** Switch between classic gold dollar tiles and full clue text tiles where hovering reveals the answer overlay.
2. **Click Any Tile:** Pushes that clue live to every connected phone and the TV Stage View, and opens the Host Clue Stage modal. Hover any category header to see its full category description and parent theme.
3. **Unlock Buzzers (`Spacebar`):** Opens every player phone buzzer simultaneously. The millisecond queue displays `#1 FIRST`, `#2 +142ms`, and direct **Correct** and **Wrong** buttons beside each player.
4. **Quick Rematch (Inside New / Reset):** Deals 12 fresh random categories using your current themes and difficulty settings, skips all categories already played this session, keeps your player names intact, and syncs directly to any open Live Room.
5. **Final Jeopardy! Studio & Exports:** Collect secret phone wagers, launch the 30 second music timer, toggle **Reveal TV** player by player, and export via PDF, Print, Mail, Gmail, Excel, CSV, Markdown, JSON, Podium PNG, or Snapshot Link.

## 5. Cloudflare JEOPARDY_KV Setup Instructions

To activate live phone buzzers and TV Stage sync on `cgibsonlab.com`:

1. Log in to the **Cloudflare Dashboard** and open **Storage & Databases** then **KV**.
2. Click **Create a namespace**, enter `JEOPARDY_KV`, and click **Add**.
3. Open **Workers & Pages**, select `digital-strategy-lab`, then open **Settings** and **Bindings**.
4. Click **Add** and pick **KV namespace**, set **Variable name** to `JEOPARDY_KV`, select the `JEOPARDY_KV` namespace, and save for both Production and Preview.
5. Push your git commit to trigger a fresh Cloudflare Pages deploy.
6. Confirm live health at `https://cgibsonlab.com/api/jeopardy-room?health=1` (`"jeopardyKvBound": true` and `"aiBound": true`).

## 6. Key Jargon Decoded

* **Lazy Loading:** Fetching only the small theme JSON files you picked when starting a game instead of downloading all 5,940 questions on initial page load.
* **Session Storage:** Temporary browser memory (`sessionStorage`) that remembers which categories have already been dealt during your current tab session so rematches never repeat them.
* **Stage View:** A spoiler free full screen board URL (`?stage=CODE`) built for casting onto a living room TV while the host manages answers on a separate laptop or tablet.
* **Buzzer Lock:** Keeping player phone buzzers closed until the host finishes reading a clue and presses Spacebar, stopping accidental early taps.
* **Workers AI:** Cloudflare's serverless AI inference binding (`env.AI`) used by the optional Custom AI tab to write niche trivia boards on demand.
* **KV Namespace:** Cloudflare's fast global key value store (`JEOPARDY_KV`) holding active room states and timestamped phone buzzes with automatic 24 hour expiration.
* **Daily Double:** A hidden bonus clue where only the player who selected it answers after wagering up to their current score or the round's highest dollar value.
* **Coryat Score:** Raw clue dollars earned across standard board play without Daily Double or Final Jeopardy wagering swings.
* **Runaway Game:** Entering Final Jeopardy with more than double second place's score, letting the leader guarantee victory with a safe small wager.
