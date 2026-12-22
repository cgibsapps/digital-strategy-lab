# “Low-Volume Gold” Keyword Justifier — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** SEO Strategy • Revenue Math  
**Live Tool:** `https://cgibsonlab.com/projects/low-volume-keyword-justifier/`  
**Source Folder:** `/projects/low-volume-keyword-justifier/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/low-volume-keyword-justifier))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Show why a niche B2B search term with 40 monthly searches and high buying intent can beat a 10,000-search vanity keyword on actual pipeline.

Settle the classic B2B SEO debate live on client calls: prove mathematically why a 50-search/month buyer keyword closes far more annual revenue than a 5,000-search/month glossary blog post.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Clients often turn down the highest-converting search terms because SEO tools only show 30 to 60 searches a month, pushing teams toward broad topics that rarely close sales.
* **Why This Approach Works:** Compare a small buyer-ready keyword against a 5,000-search educational topic using live deal-size sliders, then copy a clear 3-sentence explanation for your next client call or Slack message.
* **The Bigger Takeaway:** Settles the traffic-versus-revenue keyword debate in 15 seconds using simple, transparent math.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/kwComparison.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/kwControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/presets.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Mid-Market SaaS ($35k ACV), Enterprise Cloud ($75k ACV), SMB SaaS ($6k ACV)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, formatCurrency, calculateKeywordMatchup, buildClientPitch, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. Clients often turn down the highest-converting search terms because SEO tools only show 30 to 60 searches a month, pushing teams toward broad topics that rarely close sales.
2. Compare a small buyer-ready keyword against a 5,000-search educational topic using live deal-size sliders, then copy a clear 3-sentence explanation for your next client call or Slack message.
3. Settles the traffic-versus-revenue keyword debate in 15 seconds using simple, transparent math.
4. In B2B software, your client does not need 50,000 college students reading a dictionary post—they need 20 VPs of Engineering actively comparing vendors this month. Because SEO tools only estimate raw search volume, the very best commercial keywords often look tiny on a spreadsheet.
5. Pull this up live during a keyword review call to show the simple math: one closed $35,000 contract from a tiny buyer keyword easily beats 5,000 casual clicks that bounce in 20 seconds.
6. Inspect the default Mid-Market matchup: Compare “SOC 2 compliance automation pricing” (only 50 searches/mo ) against “what is SOC 2 compliance” ( 5,000 searches/mo ). Even with 100× less volume, the buyer keyword projects $84,084/yr vs. $11,340/yr — 7.4× more revenue .
7. Test other SaaS tiers: Click Enterprise Cloud ($75k ACV) or SMB SaaS ($6k ACV) to see how higher contract values amplify low-volume buyer intent.
8. Stress-test with live sliders: Drag the Average Deal Size (ACV) or Monthly Search Volume sliders to match a real client’s numbers live on a call.
9. Copy the client-ready pitch: Hit Copy 3-Sentence Client Pitch at the bottom to drop the exact math straight into Slack or a strategy deck.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **2. Annual Revenue Comparison**
* **Low-Volume Buyer Intent Out-Earns Vanity Traffic**
* **1. Enter Keywords & Deal Value**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Mid-Market SaaS ($35k ACV)**, **Enterprise Cloud ($75k ACV)**, **SMB SaaS ($6k ACV)**

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Average Deal Size (ACV)** *(range: 3000 to 120000)*
* **Buyer Keyword Monthly Volume** *(range: 10 to 300)*
* **Buyer Page Visit-to-Demo Rate** *(range: 1.5 to 12)*
* **Glossary Keyword Monthly Volume** *(range: 1000 to 15000)*

**5. Text, Number, Date & Paste Inputs**
* **Low-Volume Buyer Keyword (BOFU)** (`text` input)
* **High-Volume Glossary Keyword (TOFU)** (`text` input)

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy 3-Sentence Client Pitch`** · **`Reset Preset`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **CTR (Click-Through Rate)** | The percentage of people who actually click your link or button out of everyone who saw it. | High impressions with a tiny CTR means your headline or preview text isn’t convincing people to click. |
| **BOFU (Bottom of the Funnel)** | Content written for someone who is almost ready to buy—like pricing comparisons, vs.-pages, or real ROI calculators. | BOFU pages get fewer total clicks than broad blog posts, but convert into real customers at much higher rates. |
| **TOFU (Top of the Funnel)** | Broad, beginner-friendly articles aimed at people just starting to learn about a topic—long before they are ready to buy. | Great for building awareness, but easy to over-invest in if you ignore ready-to-buy pages. |
| **B2B (Business-to-Business)** | Companies that sell products or services to other companies rather than to everyday individual shoppers. | B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes. |
| **SaaS (Software as a Service)** | Software you rent through a monthly or yearly subscription in your web browser (like Slack, Figma, or Notion) instead of buying a disc once. | Because customers pay every month, keeping existing subscribers happy (low churn) is just as important as winning new ones. |
| **ACV (Annual Contract Value)** | The average yearly dollar value of a single customer contract—ignoring one-time setup fees. | A $50,000 ACV product only needs a few closed deals per year from an article to pay for an entire content program. |
| **Sales Pipeline** | The total dollar value of active, real deals currently moving toward a signed contract. | Connecting content and marketing to pipeline proves real revenue impact to executives. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?preset=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/low-volume-keyword-justifier/`.
