# DAR Digital Ops Command Workbench (v3) — Plain-English Guide & User Manual

## 1. What the Project Is (Plain-English Overview)
The **DAR Digital Ops Command Workbench** (`/dar-command/`) is a hidden, password-protected daily command center for running a 3-domain university advancement web ecosystem (`alum.howard.edu`, `giving.howard.edu`, `dar.howard.edu`), Mailchimp newsletters, async colleague requests, org/knowledge management, and executive proof reporting.

* **What's New in v3:**
  * **Automatic Completed Work Ledger:** Checking off a Solo Cleanup fix, marking a Web Page updated, marking a Colleague Request received, flipping a Team-Contact Embed live, marking a Mailchimp issue sent, adding a staff profile to `Meet the Team`, or shifting a team meeting to Async automatically logs a timestamped entry—complete with category, domain, estimated time saved, and **Before → After** proof.
  * **Dashboard ROI & Autonomy Telemetry:** Tracks your **Proactive Ownership Rate (%)**, **Meeting & Chasing Hours Reclaimed**, **Zero-Waiting Solo Wins**, and **Before → After Receipts** across any selected date range.
  * **Date-Range Multi-Format Export Studio:** Pick any Start/End date + audience context (*Manager 1:1*, *Raise / Remote-Work Case*, *Division Recap*, or *Interview Portfolio Walkthrough*) and export everything completed in that window as a **Summary Email**, **Styled PDF**, **Excel/Google Sheets `.csv`**, **Plain-Text / Markdown Document (`.txt` / `.md`)**, or **Standalone `.html` Report**—all automatically respecting **Interview Mode** scrubbing.

## 2. Why It Works
* **Kills Institutional Amnesia:** Six months after you fix a broken event page, clean up 16 dummy URLs, or modernize a Mailchimp workflow, organizations tend to assume *"it was always like that."* Logging permanent **Before → After** receipts and exporting clean date-range reports makes your impact impossible to overlook during performance reviews, raise conversations, or remote-work requests.
* **Proves Autonomous, Remote-Ready Execution:** Highlighting your **Proactive %** and **Meeting Hours Reclaimed** demonstrates that your system runs cleanly without hand-holding or in-person hallway chasing.
* **Every Mode Protected:** Both **Owner Workspace** (`DAR_COMMAND_PASSCODE`) and **Interview Demo Mode** (`DAR_INTERVIEW_PASSCODE`) require a password, and Interview sessions stay hard-locked in anonymized sandbox mode away from your live Cloudflare D1 database.

## 3. How It Works Under the Hood
* **Client Modules (`dar-command/js/`):**
  * `data/orgData.js`, `data/ecosystemData.js`, `data/calendarMailData.js`, `data/opsTemplatesData.js`, `data/tutorialsData.js` — Seed data, color themes, per-page tutorials, and non-task Knowledge Vault entries.
  * `engine/exportEngine.js` — Date-range ledger filtering, ROI math (`Proactive %`, `Hours Reclaimed`, category distribution), and 5 export generators (`buildSummaryEmail`, `buildStyledReportHtml`, `buildCsvExport`, `buildTextOrMarkdownDoc`).
  * `engine/stateStore.js` — v3 workspace persistence with `completedLog`, `recordCompletion()`, `removeCompletionByRef()`, seamless v2→v3 localStorage upgrade, dual-role auth, and Cloudflare D1 sync.
  * `engine/smartParser.js` & `engine/modalController.js` — Universal **`+ Add / Smart Paste`** modal (now including `7. Completed Win`) and inline editors for pages, colleagues, staff, meetings, non-task notes, and Before→After receipts.
  * `engine/privacyEngine.js` & `engine/dailyAdvisor.js` — Live Interview Mode anonymizer (applied to every screen AND every exported document) + seasonal daily advisor and 5-stage escalation clock.
* **Cloudflare Pages Functions (`functions/api/`):**
  * `dar-auth.js` & `dar-state.js` — Role-enforced dual-passcode authentication (`owner` vs `interview`) and Cloudflare D1 state syncing.

## 4. Step-by-Step Instructions for the Completed Ledger & Export Studio
1. **Work Normally Across Tabs 1–5:** Every time you check off a Solo Cleanup item, click **Mark Updated** on a page, click **Mark Received** on a colleague request, flip **Team block live**, click **Mark Sent & Trigger Web Sync** on Mailchimp, toggle a staff profile **On Site**, or check **Running Async** on a meeting, it automatically writes a timestamped entry to **Tab 7 (Completed, Export & Impact)**.
2. **Enrich Major Wins with Before → After Proof:** Open **Tab 7 → Section 1 (Completed Work Ledger)** and click **Edit** on any win (or click **`+ Log Completed Win`** for ad-hoc work) to record what was broken *Before* and what is live *After*.
3. **Export Everything Handled Between Two Dates:** In **Tab 7 → Section 2 (Date-Range Export Studio)**:
   * Pick **Start Date** and **End Date** (or click a 1-click preset like *Last 7 Days*, *Active Month*, *Q1 2027*, or *All Time*).
   * Choose your **Audience / Context Tone** (*Manager 1:1*, *Raise / Remote-Work Case*, *Division Recap*, or *Interview Walkthrough*).
   * Toggle **Before → After Proof**, **GA4 & Mailchimp KPIs**, and **Friction / OUC Dependencies** on or off.
   * Preview live as Email, Styled Report, or Plain Text, then click **Print / Save Styled PDF**, **Copy Summary Email**, **Open Email in Outlook**, **Download Spreadsheet (.csv)**, **Download Text / Markdown (.txt / .md)**, or **Download Standalone HTML Report**.
4. **Sync to Your Monthly 1-Page Brief:** Click **Sync Totals to Monthly Brief** to auto-populate Section 3's counters directly from your chosen date window.

## 5. Key Jargon Decoded
* **Before → After Receipt:** A 2-line record capturing what a page or process looked like *before* your fix versus *after*, preventing leadership from forgetting the mess you solved.
* **Proactive Ownership Rate (%):** The share of your completed work that you identified and shipped on your own versus waiting on someone else to submit a ticket.
* **UTF-8 BOM CSV:** A spreadsheet format with an invisible encoding marker at the start so Microsoft Excel and Google Sheets display dashes, arrows, and accents cleanly without garbled characters.
* **Role-Enforced HMAC Token:** A signed Cloudflare session pass that ensures Interview Mode passcodes can never unlock private live data or disable name scrubbing.
