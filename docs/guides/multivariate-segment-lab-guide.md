# Multivariate & Segment Metrics Lab — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** BYO A/B Calc • 95% Confidence • MPP  
**Live Tool:** `https://cgibsonlab.com/projects/multivariate-segment-lab/`  
**Source Folder:** `/projects/multivariate-segment-lab/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/multivariate-segment-lab))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Drop in your own A/B test sends, clicks, and conversions for instant 95% z-test confidence and sample-size guidance, or test how Apple Mail Privacy Protection skews open rates.

Enter or paste your own real A/B or Multivariate test numbers (Sends, Clicks, Conversions from Braze, Mailchimp, or Excel) for instant 95% statistical significance and sample-size guidance—or explore our 500,000-subscriber Apple MPP media benchmark lab.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Teams routinely declare fake A/B winners on tiny sample sizes (or Apple MPP-inflated open rates), rolling out losing copy to hundreds of thousands of subscribers.
* **Why This Approach Works:** Switch between Test Your Own Campaign (type or paste real Sends, Clicks, and Conversions across Control + Variants B/C/D for exact z-scores and needed sample size) and the 500k Media Segment Lab with Apple MPP filtering.
* **The Bigger Takeaway:** Combines real-world statistical significance testing (two-proportion z-test + power-based sample-size estimator) with clear executive rollout memos.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/segmentViews.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/segmentsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: All 500k Subscribers, Cell A (Control): Generic Subject + Standard CTA, Cell B: Curiosity Subject + Standard CTA, Cell C: Generic Subject + Field-Photo Hero & Benefit CTA, Active Print+Digital (160k)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/statsMath.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, computeSignificance, evaluateCustomVariants, parseByoPaste, buildStrategyMemo, buildCustomCampaignMemo`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. Teams routinely declare fake A/B winners on tiny sample sizes (or Apple MPP-inflated open rates), rolling out losing copy to hundreds of thousands of subscribers.
2. Switch between Test Your Own Campaign (type or paste real Sends, Clicks, and Conversions across Control + Variants B/C/D for exact z-scores and needed sample size) and the 500k Media Segment Lab with Apple MPP filtering.
3. Combines real-world statistical significance testing (two-proportion z-test + power-based sample-size estimator) with clear executive rollout memos.
4. Seeing Variant B hit 3.4% CTR vs. Control’s 2.9% feels exciting—but if you only sent 1,200 test emails per cell, that gap is easily random noise. Worse, Apple Mail Privacy Protection inflates raw opens by ~20 points, hiding real click behavior.
5. Now upgraded with a Test Your Own Campaign workspace so marketers can drop in their actual ESP results, verify 95% statistical confidence, see exactly how many more sends are needed if a test is inconclusive, and copy a clean rollout memo.
6. Run your own real A/B or Multivariate test: Click Test Your Own Campaign in Section 1, edit the Control & Variant B/C/D rows (or paste CSV/tab data straight from Excel/Braze), and choose whether to test Click Rate (CTR) or Conversion Rate .
7. Check significance & needed sample size: Read the instant 95% Statistical Confidence verdict—if a lift isn’t significant yet, the calculator tells you the exact Additional Sends Needed Per Cell .
8. Or explore the 500k Media Segments & Apple MPP: Switch to 500k Media Segment Lab and toggle Filter Apple MPP Bot Opens to see raw vs. human opens across 5 segments.
9. Export your rollout memo: Click Copy Strategy Memo to paste a clear, statistically grounded recommendation for leadership.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **1. Choose Workspace Mode**
* **2. Your Campaign Statistical Verdict ()**
* **2. — Multivariate Results & Significance**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **All 500k Subscribers**, **Cell A (Control): Generic Subject + Standard CTA**, **Cell B: Curiosity Subject + Standard CTA**, **Cell C: Generic Subject + Field-Photo Hero & Benefit CTA**, **Active Print+Digital (160k)**, **Cell A (Control): Standard Digest Layout**, **Cell B: Behind-the-Lens Subject Line**, **Cell C: Archive Bonus Module + Gift CTA**, **Cell D (Combo): Behind-the-Lens + Archive Bonus + Gift CTA**, **Free Newsletter Only (190k)**, **Cell A (Control): Hard Paywall Offer**, **Cell B: Story Teaser + Soft Trial Link**

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Multivariate Test Sample Size** *(range: 2 to 25)*

**5. Text, Number, Date & Paste Inputs**
* Input field: *"Control, 12000, 310, 48Variant B (Question Subject), 12000, 385, 64"*

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Test Your Own Campaign (BYO Data)`** · **`500k Media Segment Lab (Apple MPP)`** · **`Click Rate (CTR)`** · **`Conversion Rate`** · **`= 6 ? 'disabled' : ''}>+ Add Variant`** · **`Reset Sample Test`** · **`Remove`** · **`Import Pasted Test Rows`** · **`Copy Strategy Memo`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **CTR (Click-Through Rate)** | The percentage of people who actually click your link or button out of everyone who saw it. | High impressions with a tiny CTR means your headline or preview text isn’t convincing people to click. |
| **ESP (Email Service Provider)** | The specialized platform (like Mailchimp, Klaviyo, or Braze) organizations use to send newsletters, donor appeals, and automated lifecycle emails. | Handles list hygiene, unsubscribes, and inbox authentication far better than sending blasts from regular Gmail. |
| **MPP (Apple Mail Privacy Protection)** | An Apple privacy feature that pre-loads email tracking pixels automatically—making emails look 'opened' even if the person never actually read them. | Because of MPP, raw email Open Rates are inflated; smart marketers measure real clicks and conversions instead. |
| **Z-Test (Statistical Significance Check)** | A math check that tells you whether Version B truly beat Version A in an A/B test—or if the difference was just lucky coin-flip noise. | Prevents teams from declaring a fake winner after only 50 clicks. |
| **Multivariate Test** | Testing multiple page or email ingredients at the same time (like 2 headlines × 2 buttons) to see which combination works best together. | Powerful when you have huge traffic, but requires far more visitors than a simple A/B test. |
| **CSV (Comma-Separated Values)** | A universal plain-text spreadsheet format that opens cleanly in Excel, Google Sheets, and web tools everywhere. | Makes moving data into and out of lab tools effortless with zero vendor lock-in. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mode=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/multivariate-segment-lab/`.
