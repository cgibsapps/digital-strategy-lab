# Cross-Channel Campaign Multiplier — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** Multi-Channel Repurposing  
**Live Tool:** `https://cgibsonlab.com/projects/cross-channel-multiplier/`  
**Source Folder:** `/projects/cross-channel-multiplier/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/cross-channel-multiplier))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Take one strong piece of original research or storytelling and map how it cleanly adapts across web, newsletter, LinkedIn, video, and partner channels.

Turn one flagship Content & SEO asset into a wired multi-division growth engine—mapping exact outputs across Paid Search, Paid Social, PR & Communications, Lifecycle Email, and Sales Enablement with a synchronized Asana production sequence.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** SEO and content teams often work in a bubble—publishing an article on their own while paid ads, social media, PR, and email teams start from scratch separately.
* **Why This Approach Works:** Pick one flagship content piece and toggle which other marketing teams are involved to map tailored spin-off assets, spot cross-sell opportunities, and lay out a 4-week production plan.
* **The Bigger Takeaway:** Multiplies the return on every research project by wiring content directly into paid search, social, PR, email, and sales.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/channelMap.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/multConfig.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/productionSeq.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/multiplierData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Paid Search, Paid Social, PR & Communications, Lifecycle Email, Sales Enablement). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildHolisticBriefText, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. SEO and content teams often work in a bubble—publishing an article on their own while paid ads, social media, PR, and email teams start from scratch separately.
2. Pick one flagship content piece and toggle which other marketing teams are involved to map tailored spin-off assets, spot cross-sell opportunities, and lay out a 4-week production plan.
3. Multiplies the return on every research project by wiring content directly into paid search, social, PR, email, and sales.
4. Great Enterprise strategists don’t think of a blog post or comparison page as the finish line—they treat it as the raw fuel for every other marketing channel. When one deep piece of buyer research feeds Paid Search landing pages, LinkedIn proof clips, journalist PR pitches, and sales follow-up emails at the same time, the client’s entire funnel speeds up.
5. This mapper turns that holistic mindset into an instant blueprint. Pick one anchor asset, toggle the teams involved, and watch your single content production sprint multiply across the whole buyer journey.
6. Pick an anchor SEO asset: The tool opens on Original Industry Benchmark Study . Click Head-to-Head Competitor Hub or Interactive ROI / Switching Kit to see every downstream channel asset adapt automatically.
7. Toggle active agency divisions: Uncheck or re-check Paid Search , Paid Social , PR & Communications , Lifecycle Email , or Sales Enablement to match an actual client’s retainer mix (and notice how unchecked channels become cross-sell prompts).
8. Review the 4-week Asana production sequence: Scroll to the bottom timeline to see how Strategists, Writers, Designers, and sister pods collaborate without bottlenecks.
9. Share with your multi-division pod: Click Copy Holistic Campaign Brief to drop a unified kickoff brief into Slack or Asana.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **2. Hub-and-Spoke Discoverability Map (1 Hub → Active Spokes)**
* **1. Choose Anchor Content Hub & Active Divisions**
* **3. 4-Week Synchronized Asana Production Sequence**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Paid Search**, **Paid Social**, **PR & Communications**, **Lifecycle Email**, **Sales Enablement**, **Original Industry Benchmark Study**, **Unified Brief & Survey Synthesis**, **Anchor Hub Copy & Visuals**, **QA & Sister-Channel Adaptation**, **Synchronized Multi-Channel Drop**, **Head-to-Head Competitor Hub**, **Sales Calls & SERP Teardown**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Holistic Campaign Brief`** · **`Enable All Channels`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **CRO (Conversion Rate Optimization)** | Making a webpage clearer, faster, and easier to trust so a higher share of visitors complete a goal (like signing up or buying). | Doubling your conversion rate gets you twice the results without spending a single extra dollar on ads. |
| **ROI (Return on Investment)** | How much money or value you got back compared to what you spent—(Gain minus Cost) divided by Cost. | The universal plain-English test executives use to decide whether to keep funding a project. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?anchor=...`, `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/cross-channel-multiplier/`.
