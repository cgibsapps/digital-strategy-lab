# NPR Station Fundraising Portal — Plain-English User Guide

**NPR Overview Page:** `https://cgibsonlab.com/npr/`  
**6-Tool Interactive Portal:** `https://cgibsonlab.com/projects/npr-network-portal/`  
**Plain-English Word Tooltips:** Included automatically through `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is

The **NPR Station Fundraising Portal** is a set of 6 simple tools built to help support **Collaboration, Music, and Membership tier public radio stations**.

* **Who built it:** Christian Gibson (currently working in development and advancement, and previously worked with 30+ nonprofit clients). I built this after researching NPR’s member tiers and fundraising goals, while staying honest that I still have a lot to learn about how NPR and local stations work together every day.
* **Why it is written so simply:** Station managers and fundraising leads are busy, wear many hats, and may speak English as a second or third language. Every title, button, and instruction is written in plain, everyday English so anyone can understand what each tool does right away.
* **Core idea:** Technology should do more than help people see and use a process more easily. Its main job is to give people back the time and space for real human relationships to flourish.

---

## 2. Why It Works (Everyday Realities + Honest Limits)

Each of the 6 tools covers both the goals listed for the Senior Manager role and the everyday problems smaller stations quietly deal with:
1. **Busy 2-person teams:** Small stations rarely skip NPR+ or Streamline on purpose; they just need a 1-page setup sheet they can hand to finance or IT.
2. **Old PDFs sitting on desktops:** Clear "Checked for FY27" stamps stop staff from using outdated rules.
3. **Brand-new fundraising leads:** A friendly "New Lead Catch-Up" track helps new staff recover half-finished accounts without feeling embarrassed in a big webinar.
4. **Limited NPR HQ tour slots:** A clear 100-point guide makes tour choices fair and offers kind alternatives when studio calendars are full.
5. **Protecting local donor trust:** A red/green permission lock keeps outreach stopped until a local station says "yes" in writing, and a 1-page summary lets the Director make the final call when teams disagree.
6. **Hearing quieter small stations:** Comparing Advisory Council notes against inbox emails makes sure smaller Music and Membership stations are on the meeting agenda too.

**Honest note on demo data:** All 8 stations (`WBLU-FM`, `KSND-FM`, `WGRD-FM`, `KPLN-FM`, `WBAY-FM`, `KCAS-FM`, `WPTC-FM`, `KRIO-FM`) are pretend example stations built purely to show how the tools work.

---

## 3. How It Works Under the Hood

* **`npr/index.html`** — The dedicated NPR overview page (`/npr/`) styled in NPR’s red (`#D62021`), black (`#111111`), blue (`#237BBD`), and white palette. Shows Christian’s personal note, all 6 clearly named tools, the interactive "When to Email vs. Call" guide, and direct links to live related tools on `cgibsonlab.com`.
* **`projects/npr-network-portal/`**
  * `index.html` — The 6-tab portal shell with direct tool links (`?module=...`) and a skippable 3-step intro (`?tour=1`).
  * `styles.css` — Crisp NPR red/black/blue/white styling with clean sans-serif typography and print formatting for the 1-page Director summary.
  * `data/portal-data.js` — All example stations, guides, email replies, checklists, tour examples, donor cases, and plain-English definitions.
  * `js/engine.js` — Simple JavaScript functions for calculating station readiness, scoring HQ tours, checking the 4-box permission lock, and building email/agenda text.
  * `js/app.js` — Connects buttons, filters, checkboxes, copy buttons, and browser storage (`localStorage`) so edits stay saved on your device with zero server or login.

---

## 4. Step-by-Step Instructions for All 6 Tools

### Tool 01 · Station Deadline Tracker (`?module=readiness`)
1. Filter the station list by tier (*Collaboration, Music, Membership*), by urgency (*Call Today, Email Reminder, All Set*), or by typing a name.
2. Click any station row on the left to inspect its details on the right.
3. Check or uncheck the 4 setup boxes (`NPR+`, `Streamline`, `Tier Benefits`, `Basic Donor Data Matching`) to watch the score, funding at risk, and "Call Today" badge update immediately.
4. Click **Copy Email** for a ready-to-send note, or slide the **Basic Donor Data Matching Estimator** sliders below the table to show rough shared-donor numbers.

### Tool 02 · Guides & Email Replies (`?module=resources`)
1. Click the topic buttons (*Check Your Benefits, NPR+ & Streamline, Shared Donor Rules, Fix a Problem*) to see verified FY27 guides and how many stations opened each one.
2. On the right, choose a common station email question, type the station name and person’s first name, and click **Copy Reply**.
3. Click **+ Count Another Email** to log repeat questions; once a topic reaches 15+ emails, the page flags it for next month’s newsletter and Office Hours.

### Tool 03 · New Staff Training & Schedule (`?module=onboarding`)
1. Pick a station track (*Collaboration Tier, Music Tier, Membership Tier, or New Lead Catch-Up*) and check off 90-day steps to watch the progress bar fill.
2. On the right, view the monthly newsletter/webinar schedule or click **+ Add Top Email Topic** to put a frequent inbox question onto Office Hours.
3. Click any NPR team status button (*On Time → Check In → Running Late*) and click **Copy Reminder** to send a friendly check-in when promo files are falling behind.

### Tool 04 · NPR HQ Tour Requests (`?module=tours`)
1. Type or change the station name, tier, visitor name, potential joint gift ($), fundraising stage, and host schedule on the left.
2. Watch the **Fair Priority Score** (out of 100) and the **Kind, Clear Reply** update on the right.
3. Click **Copy Station Reply** to copy the email, or click **+ Save to Tour List** to log the visit and track results 30 and 90 days later.

### Tool 05 · Donor Permission & Review (`?module=consent`)
1. Pick one of the 3 donor examples across the top.
2. Check or uncheck the 4 permission boxes on the left to test the top lock bar turning red (**OUTREACH LOCKED**) or green (**PERMISSION CONFIRMED**).
3. Edit the giving facts, the station’s side of the story, or donor notes—the **1-Page Disagreement Summary** on the right updates live. Click **Copy 1-Page Summary** or **Print**.

### Tool 06 · Council Meetings & Station Notes (`?module=council`)
1. Compare Advisory Council mentions against small-station inbox emails on the left and check the topics you want to discuss.
2. Edit the Volunteer Co-Chair names or meeting date on the right, then click **Copy Agenda**.
3. Use the simple form at the bottom to add a quick Salesforce-style call note for other NPR teams.

---

## 5. Key Terms in Plain English

* **Basic Donor Data Matching:** Comparing a station’s donor list with NPR’s list to spot shared supporters. Optional for funding, and NPR never contacts a matched major donor without station permission.
* **NPR+:** A sponsor-free podcast thank-you perk bundle that stations offer recurring donors. Required (with Streamline) for Collaboration and Music stations receiving FY27 Q3 NPR Network funding.
* **Streamline:** Shared online donation tool for public radio stations. Required (with NPR+) for eligible stations receiving FY27 Q3 funding.
* **Clear Station Permission (Affirmative Consent):** Getting an explicit written "yes" from a local station before NPR contacts a shared major donor. No reply never counts as yes.
* **Disagreement Case (Contested Case):** When a station and NPR disagree on outreach timing or lead role. The Senior Manager gathers facts and options into a fair 1-page summary for the Director.
* **Delivery Promise (SLA):** Clear internal promise on when NPR teams deliver promo files or announcements so small station teams have time to use them.
