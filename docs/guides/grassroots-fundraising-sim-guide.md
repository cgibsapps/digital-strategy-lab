# Grassroots Fundraising vs. Donor Fatigue — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** 90-Day Donor Math • Agency Guardrails  
**Live Tool:** `https://cgibsonlab.com/projects/grassroots-fundraising-sim/`  
**Source Folder:** `/projects/grassroots-fundraising-sim/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/grassroots-fundraising-sim))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Test how weekly email volume and tone (fact-first vs. urgent clickbait) affect 90-day small-dollar revenue, unsubscribes, and supporter trust when managing a fundraising firm.

Model the real 90-day trade-off when managing an outside digital fundraising firm: adjust weekly email volume, message tone (Fact-First Accountability vs. Urgent Countdown vs. Alarmist Hype), and list segmentation to see how revenue, donor retention, and brand trust move together.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Outside fundraising agencies often chase short-term clicks with alarmist subject lines and 10+ emails a week—spiking Month 1 donations while quietly burning out loyal supporters and eroding nonpartisan trust.
* **Why This Approach Works:** Set your active list size, weekly send cadence, framing style, and non-donor suppression toggle to project 90-day Small-Dollar Revenue, Retained Active List, and Brand Trust on a Chart.js curve, then export a Fundraising Firm Guardrails Memo.
* **The Bigger Takeaway:** Demonstrates smart executive oversight of external fundraising vendors—protecting long-term grassroots revenue and organizational credibility instead of letting short-term hype hollow out the list.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Outside fundraising agencies often chase short-term clicks with alarmist subject lines and 10+ emails a week—spiking Month 1 donations while quietly burning out loyal supporters and eroding nonpartisan trust.
2. Set your active list size, weekly send cadence, framing style, and non-donor suppression toggle to project 90-day Small-Dollar Revenue, Retained Active List, and Brand Trust on a Chart.js curve, then export a Fundraising Firm Guardrails Memo.
3. Demonstrates smart executive oversight of external fundraising vendors—protecting long-term grassroots revenue and organizational credibility instead of letting short-term hype hollow out the list.
4. Anyone who has ever donated $10 to a political or civic cause knows how fast an inbox can flood with all-caps “400% MATCH EXPIRES IN 10 MINUTES!” blasts. Those tactics juice Week 1 numbers—and then trigger mass unsubscribes and Gmail spam penalties by Month 3.
5. This simulator gives a Digital Director concrete 90-day cohort math to set calm, revenue-positive guardrails with an outside digital fundraising agency.
6. Test the “Alarmist Hype” trap: Switch Message Framing to Alarmist Clickbait Hype and drag Emails Per Week up to 9 or 10 —watch Month 1 spike while Months 2–3 crash and Brand Trust sinks.
7. Switch to Fact-First Accountability: Set Message Framing to Fact-First Accountability at 3–4 emails/week with Smart Segmentation ON to see higher sustainable 90-day revenue AND a healthier list.
8. Simulate a Breaking News Moment: Toggle Breaking Ethics News Surge ON to see how a disciplined list captures a huge ethical revenue lift without burning trust.
9. Hand guardrails to your agency: Click Copy Fundraising Firm Guardrails Memo to export your exact cadence, tone, and suppression standards.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **1. Set Fundraising Agency Cadence & Messaging Guardrails**
* **2. 90-Day Revenue vs. Donor Retention Forecast**

**3. Dropdown Menus**
* **Active Email List:** Choose the category or baseline that matches your situation *(options include: 100,000 Supporters, 250,000 Supporters, 500,000 Supporters)*.
* **Message Framing Style:** Choose the category or baseline that matches your situation.

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Emails / Week: /wk** *(range: 1 to 12)*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Smart Segmentation`** · **`Breaking News Surge`** · **`Copy Fundraising Firm Guardrails Memo`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Churn (Customer Churn Rate)** | The percentage of customers or subscribers who cancel or stop renewing over a month or year. | High churn is like trying to fill a leaky bucket—fixing retention multiplies every growth effort. |
| **Grassroots Fundraising** | Raising money from lots of everyday small-dollar supporters ($15–$50 each) rather than relying on a handful of wealthy mega-donors. | Small-dollar recurring donors create resilient, people-powered campaigns—as long as spammy guilt-trip tactics don’t burn them out. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/grassroots-fundraising-sim/`.
