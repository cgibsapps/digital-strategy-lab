# North Star Roadblock Diagnostic — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** Funnel Diagnostics • Briefs  
**Live Tool:** `https://cgibsonlab.com/projects/nsm-roadblock-diagnostic/`  
**Source Folder:** `/projects/nsm-roadblock-diagnostic/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/nsm-roadblock-diagnostic))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Pinpoint whether a stalled metric is a traffic, messaging, conversion, or handoff bottleneck and draft a one-page leadership decision brief.

Pinpoint exactly where an organic funnel broke—visibility, click-through rate, page conversion, or sales lead quality—and auto-generate a structured Associate Director (AsD) huddle brief with two options and a clear recommendation.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** When a client falls behind their main goal, teams often guess and publish more blog posts—even when the real breakdown is page design, search titles, or unqualified leads.
* **Why This Approach Works:** Toggle four simple funnel gauges (Visibility, Clicks, Page Conversion, and Lead Quality) to pinpoint the exact broken step and write a 1-page manager huddle brief with two options and a recommendation.
* **The Bigger Takeaway:** Models proactive leadership partnership—bringing managers a clear diagnosis and smart solutions instead of just raw problems.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/asdBrief.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/diagnosisCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/gaugeControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/diagnosticData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Search Visibility, Click-Through Rate, Page-to-Demo CRO, Sales Qualification, Conversion Leak (Not an SEO Problem)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/diagnosticEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `diagnoseFunnel`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildAsdHuddleBrief, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. When a client falls behind their main goal, teams often guess and publish more blog posts—even when the real breakdown is page design, search titles, or unqualified leads.
2. Toggle four simple funnel gauges (Visibility, Clicks, Page Conversion, and Lead Quality) to pinpoint the exact broken step and write a 1-page manager huddle brief with two options and a recommendation.
3. Models proactive leadership partnership—bringing managers a clear diagnosis and smart solutions instead of just raw problems.
4. When results dip, there is a big difference between messaging your manager “our client’s numbers are down, what should we do?” versus showing up with a calm diagnosis and two concrete fixes.
5. Every B2B content funnel has four simple links: Can buyers find you? Do they click? Do they book a demo? Does sales accept the lead? This diagnostic checks those four gauges so you fix the exact broken link instead of guessing.
6. Inspect a classic false alarm: The tool opens on Conversion Leak (Not an SEO Problem) —Search Visibility and Clicks are green, but Page-to-Demo Conversion is red. Notice how the diagnosis stops you from wasting hours writing new blogs and prescribes CRO fixes instead.
7. Test other real roadblocks: Click AI Overview Click Drain , Traffic Drop (Technical Crawl) , or Sales Rejecting Leads to see how the root cause and two options adapt to each breakdown.
8. Toggle gauges manually: Click Healthy , Slipping , or Broken on any of the four funnel layers to test custom combinations (including multi-layer breakdowns).
9. Export for your leadership huddle: Click Copy AsD Strategy Huddle Brief to copy a crisp Roadblock → Root Cause → 2 Options → Recommendation memo.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **3. 1-Page AsD Decision Brief**
* **2. Root-Cause Diagnosis & Strategic Options**
* **1. Isolate the Broken Funnel Layer ()**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Search Visibility**, **Click-Through Rate**, **Page-to-Demo CRO**, **Sales Qualification**, **Conversion Leak (Not an SEO Problem)**, **AI Overview Click Drain**, **Traffic Drop (Technical Crawl)**, **Sales Rejecting Leads**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy AsD Strategy Huddle Brief`** · **`Healthy`** · **`Slipping`** · **`Broken`** · **`Reset Sample`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **CTR (Click-Through Rate)** | The percentage of people who actually click your link or button out of everyone who saw it. | High impressions with a tiny CTR means your headline or preview text isn’t convincing people to click. |
| **CRO (Conversion Rate Optimization)** | Making a webpage clearer, faster, and easier to trust so a higher share of visitors complete a goal (like signing up or buying). | Doubling your conversion rate gets you twice the results without spending a single extra dollar on ads. |
| **B2B (Business-to-Business)** | Companies that sell products or services to other companies rather than to everyday individual shoppers. | B2B deals usually take longer, involve multiple decision-makers, and carry much bigger contract sizes. |
| **NSM (North Star Metric)** | The single most important goal a team rallies around—so everyone pulls in the same direction instead of chasing conflicting numbers. | When an NSM stalls, you trace the funnel step-by-step to find the exact broken gear. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?preset=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/nsm-roadblock-diagnostic/`.
