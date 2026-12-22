# 15-Minute SME Interview & Nudge Kit — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** 15-Min Interviews • Follow-Ups  
**Live Tool:** `https://cgibsonlab.com/projects/sme-interview-kit/`  
**Source Folder:** `/projects/sme-interview-kit/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/sme-interview-kit))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Get busy engineers, lawyers, or researchers to share great quotes in 15 minutes flat, plus polite review nudges that actually get replies.

Unstick B2B technical content faster: generate 5 sharp, voice-memo-ready interview questions tailored to any internal expert, plus polite follow-up scripts when drafts sit untouched in review.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Expert articles stall for weeks when busy engineers, product managers, or sales leaders ignore long Google Docs asking for open-ended feedback.
* **Why This Approach Works:** Pick the expert's role and article topic to generate five sharp questions built for a 15-minute call or voice memo, plus polite Day 3, Day 7, and Day 10+ follow-up scripts.
* **The Bigger Takeaway:** Keeps publishing calendars moving on time while capturing genuine expert insights writers cannot fake.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/interviewGuide.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/nudgeScripts.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/smeControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/smeTemplates.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Security / Solutions Architect, Product Manager, VP of Sales / Account Exec, Founder / C-Suite Leader, BOFU Comparison / Solution). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildInviteMessage, buildFullInterviewKit, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. Expert articles stall for weeks when busy engineers, product managers, or sales leaders ignore long Google Docs asking for open-ended feedback.
2. Pick the expert's role and article topic to generate five sharp questions built for a 15-minute call or voice memo, plus polite Day 3, Day 7, and Day 10+ follow-up scripts.
3. Keeps publishing calendars moving on time while capturing genuine expert insights writers cannot fake.
4. In B2B tech, writers cannot fake deep product expertise—buyers spot generic AI fluff in three seconds. But engineers and sales VPs rarely have an hour to edit a Google Doc. That mismatch is the #1 reason content calendars fall behind.
5. Instead of asking an expert to “review this draft when you have time,” this kit gives you 5 specific questions they can answer in a quick 15-minute call or Slack voice memo—and friendly, zero-awkwardness follow-up scripts if a review stalls.
6. Pick an expert persona: The tool opens on Security / Solutions Architect writing a BOFU Comparison piece. Click Product Manager or VP of Sales / AE to see the questions shift from architecture trade-offs to buyer objections.
7. Customize the topic: Type any B2B subject into the Article / Page Topic box (like SOC 2 Automation ) and watch every question and Slack invite update live.
8. Grab the right review nudge: On the right side under Stalled Draft Nudge Scripts , click Day 3 (Gentle) , Day 7 (Frictionless) , or Day 10+ (Auto-Publish Option) to see how to unblock a silent reviewer without sounding pushy.
9. Copy & send: Click Copy 15-Min Interview Kit or Copy Nudge Script to paste straight into Slack or a calendar invite.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **2. 15-Minute Interview Questions**
* **3. Stalled Draft Nudge Scripts**
* **1. Configure Topic & Expert**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Security / Solutions Architect**, **Product Manager**, **VP of Sales / Account Exec**, **Founder / C-Suite Leader**, **BOFU Comparison / Solution**, **MOFU Technical Playbook**, **TOFU Executive POV**, **Day 3 (Gentle)**, **Day 7 (Frictionless)**, **Day 10+ (Auto-Publish Option)**

**4. Text, Number, Date & Paste Inputs**
* **Article / Page Topic** (`text` input) — e.g. *"e.g., Agentless Cloud Security vs. Legacy Agents"*
* **Expert First Name** (`text` input) — e.g. *"e.g., Jordan"*
* **Target Review Deadline** (`text` input) — e.g. *"e.g., Thursday"*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy 15-Min Interview Kit`** · **`Copy Nudge Script`** · **`Reset Defaults`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **BOFU (Bottom of the Funnel)** | Content written for someone who is almost ready to buy—like pricing comparisons, vs.-pages, or real ROI calculators. | BOFU pages get fewer total clicks than broad blog posts, but convert into real customers at much higher rates. |
| **B2B (Business-to-Business)** | Companies that sell products or services to other companies rather than to everyday individual shoppers. | B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes. |
| **SME (Subject Matter Expert)** | The real-world specialist inside an organization (like a scientist, engineer, doctor, or founder) who knows the topic deeply—even if they hate writing. | A sharp 15-minute SME interview beats hours of generic internet research. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?nudge=...`, `?role=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/sme-interview-kit/`.
