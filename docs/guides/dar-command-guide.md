# DAR Digital Ops Command Workbench (v2) — Plain-English Guide & User Manual

## 1. What the Project Is (Plain-English Overview)
The **DAR Digital Ops Command Workbench** (`/dar-command/`) is a hidden, password-protected daily command center for running a 3-domain university advancement web ecosystem (`alum.howard.edu`, `giving.howard.edu`, `dar.howard.edu`), Mailchimp newsletters, async colleague requests, org/knowledge management, and monthly executive reporting.

* **What Changed in v2:**
  * **Every Mode Is Password-Protected:** Both **Owner Workspace** (`DAR_COMMAND_PASSCODE`) and **Interview Demo Mode** (`DAR_INTERVIEW_PASSCODE`, an easy demo password) require authentication. Signing in with the Interview passcode locks Interview Mode ON in an isolated sandbox and blocks access to your live Cloudflare D1 database.
  * **Clean Lock/Unlock Behavior:** The login screen vanishes completely on unlock and returns instantly when clicking **Lock**.
  * **Distinct Color Coding & Sub-View Focus Pills:** Every tab has its own signature color, every module inside a tab has a color-coded header band and section number, and multi-module pages include focus pills so you can view one section at a time.
  * **Self-Service `+ Add / Smart Paste` Intake:** Paste raw Outlook emails, Teams messages, or Wrike requests to auto-extract colleague, page, URL, channel, and due date — zero coding required to add or edit tasks, pages, colleagues, staff, events, or non-task notes.
  * **Per-Page Built-In Tutorials:** Every tab starts with a collapsible **? Page Guide** showing what the page is for, a color key of its sections, and a 3-step routine.

## 2. Why It Works
* **Zero Dependency on Code Edits for Daily Work:** All operational lists (pages, solo cleanup queue, colleague requests, gatekeepers, 7-team roster, meeting cadence, annual calendar anchors, Mailchimp campaigns, and non-task Knowledge Notes) live inside editable workspace state that persists to `localStorage` and optionally syncs across devices via Cloudflare D1.
* **Built-In Interview Safety:** Even if you hand an interviewer the easy Interview passcode during a live screen share, the backend token has `role: "interview"` — meaning it cannot turn off scrubbing or pull your private live D1 database.

## 3. How It Works Under the Hood
* **Client Modules (`dar-command/js/`):**
  * `data/orgData.js`, `data/ecosystemData.js`, `data/calendarMailData.js`, `data/opsTemplatesData.js`, `data/tutorialsData.js` — Seed data, color themes, per-page tutorials, and non-task Knowledge Vault defaults.
  * `engine/smartParser.js` — Client-side parser that reads pasted Outlook/Teams/Wrike text and extracts titles, dates, URLs, channels, matched colleagues, and matched pages locally.
  * `engine/modalController.js` — Drives the universal `+ Add / Smart Paste` modal plus inline editors for Pages, Key Colleagues (including custom Interview Mode aliases), Team Staff, Meetings, and Non-Task Knowledge Notes.
  * `engine/privacyEngine.js` — Live Interview Mode scrubber covering built-in rosters plus any custom colleague aliases you add later.
  * `engine/dailyAdvisor.js` — Date-aware daily page advisor, lead-time clock, and Day 0 → 2 → 4 → 8 → 12 escalation calculator.
  * `engine/stateStore.js` — Dual-role session handling (`owner` vs `interview`), `localStorage` persistence, JSON export/import, and Cloudflare D1 sync.
* **Cloudflare Pages Functions (`functions/api/`):**
  * `dar-auth.js` — Checks `DAR_COMMAND_PASSCODE` (Owner) and `DAR_INTERVIEW_PASSCODE` (Interview Demo) and returns an HMAC-signed token carrying `role`.
  * `dar-state.js` — Enforces `role === 'owner'` before reading or writing Cloudflare D1 (`DAR_COMMAND_DB`).

## 4. Step-by-Step Instructions
1. **Signing In:** Pick **Owner Workspace** (your main password) or **Interview Demo Mode** (your easy interview password) and unlock. Local preview defaults: Owner `bison-ops-2027`, Interview `demo2027`.
2. **Reading Any Page's Tutorial:** Open or collapse the **? Page Guide** bar at the top of any tab for a color key and 3-step routine (remembers your preference per tab).
3. **Adding or Smart-Pasting New Work:** Click **`+ Add / Smart Paste`** in the top bar, choose a type (or paste a Wrike/Outlook/Teams request and click **Auto-Detect Category + Fill**), verify the pre-filled fields, and save.
4. **Updating Key Colleagues, Staff & Non-Task Details:** Open **Tab 5 (Staff, Teams & Notes)** to edit/add Gatekeepers (with custom Interview Mode aliases), toggle `On Site / Missing Profile` on team rosters, edit recurring meetings, or manage non-task reference rules inside the **Knowledge Vault**.
5. **Locking Before Stepping Away or Interviewing:** Click **Lock** in the top-right bar to clear the session and bring back the login screen immediately.

## 5. Key Jargon Decoded
* **Role-Enforced HMAC Token:** A signed digital pass created on Cloudflare's server that records whether you signed in as `owner` or `interview`, preventing demo sessions from ever reading private database records.
* **Smart Paste Parser:** Lightweight browser pattern-matching code that spots names, dates, URLs, and keywords in copied emails so you don't have to retype form fields manually.
* **Knowledge Vault (Non-Task Details):** Reference storage for persistent facts (who controls tool access, routing rules, Drupal limits, contractor contacts) that don't belong on a to-do list.
