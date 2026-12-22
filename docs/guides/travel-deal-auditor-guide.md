# “Is That Travel Deal Actually a Deal?” — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** Points CPP • Hidden Fees  
**Live Tool:** `https://cgibsonlab.com/projects/travel-deal-auditor/`  
**Source Folder:** `/projects/travel-deal-auditor/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/travel-deal-auditor))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Grade airline and hotel points redemptions in cents per point, or strip resort fees, parking, and carry-on charges off two listings to see which one is truly cheaper.

Two fast reality checks in one workspace: grade whether burning airline/hotel points is a steal or a bad trade (Cents Per Point), and strip mandatory resort fees, parking, carry-ons, and seat charges off side-by-side “budget” listings.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Loyalty programs make 85,000 points sound like a bargain when it is barely 0.7¢ per point, while “cheap” $129 hotels and $89 flights quietly double once resort fees, parking, and carry-on bags hit checkout.
* **Why This Approach Works:** Switch between Mode 1 (Points vs. Cash Cents-Per-Point Grader with program benchmarks) and Mode 2 (Side-by-Side Hidden-Fee Stripper for hotels or flights) to uncover the real all-in winner in 15 seconds.
* **The Bigger Takeaway:** Demonstrates consumer-first pricing transparency and crisp dual-mode UX that turns messy checkout math into an instant go/no-go decision.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/auditorView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/dealMath.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, evaluatePointsDeal, calculateHiddenFees, buildDealAuditExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. Loyalty programs make 85,000 points sound like a bargain when it is barely 0.7¢ per point, while “cheap” $129 hotels and $89 flights quietly double once resort fees, parking, and carry-on bags hit checkout.
2. Switch between Mode 1 (Points vs. Cash Cents-Per-Point Grader with program benchmarks) and Mode 2 (Side-by-Side Hidden-Fee Stripper for hotels or flights) to uncover the real all-in winner in 15 seconds.
3. Demonstrates consumer-first pricing transparency and crisp dual-mode UX that turns messy checkout math into an instant go/no-go decision.
4. Travel booking sites thrive on drip pricing—showing an eye-catching headline rate up front, then layering on $45/night “destination fees,” $55 overnight parking, or $70 carry-on fees on step four of checkout.
5. Similarly, burning credit card points without checking Cents Per Point (CPP) can quietly throw away hundreds of dollars in value. This auditor cuts through both traps in two clicks.
6. Grade a Points Redemption: In Mode 1: Points vs. Cash Check , test a preset (like Hyatt Sweet Spot vs. Poor Portal Trade ) or type your own cash price, points required, and taxes to see your exact Cents Per Point (CPP) grade.
7. Strip hidden checkout fees: Click Mode 2: Hidden-Fee Stripper to compare a “cheaper” headline listing (Option A) against a transparent all-in listing (Option B) across nights, resort fees, parking, bags, and transfers.
8. Spot the real winner: Watch the green True All-In Winner badge flip live when hidden fees push the “budget” listing past the honest option.
9. Save your math: Click Copy Deal Audit Summary to share the true numbers with your travel partner.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **Choose Your Deal Audit**
* **Points vs. Cash — Cents-Per-Point (CPP) Grader**
* **Hidden-Fee Stripper — Side-by-Side True Price**

**3. Mode, Tab & Preset Switchers**
Click any of these view/preset buttons to instantly switch modes or load realistic sample scenarios without refreshing the page:
* `Mode 1: Points vs. Cash Check` · `Mode 2: Hidden-Fee Stripper`

**4. Dropdown Menus**
* **Program Baseline (&cent;/pt):** Choose the category or baseline that matches your situation *(options include: 1.0&cent; (Cash-Back Floor), 1.3&cent; (Avg Airline Miles), 1.5&cent; (Flexible Credit Points), 1.7&cent; (Hyatt / Transfer Sweet Spot))*.

**5. Text, Number, Date & Paste Inputs**
* **Cash Price ($)** (`number` input)
* **Points Required** (`number` input)
* **Award Taxes & Fees ($)** (`number` input)
* **Headline Rate / Night ($)** (`number` input)
* **Resort / Dest. Fee / Night ($)** (`number` input)
* **Overnight Parking / Night ($)** (`number` input)
* **Carry-On / Seat Fees ($)** (`number` input)
* **Extra Airport Transfer / Rideshare ($)** (`number` input)

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Deal Audit Summary`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **UX (User Experience)** | How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish. | Good UX removes friction so people focus on the answer instead of fighting the interface. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mode=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/travel-deal-auditor/`.
