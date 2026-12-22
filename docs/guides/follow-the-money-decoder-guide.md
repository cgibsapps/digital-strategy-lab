# “Follow the Money” Filing Decoder — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** Campaign Finance • Visual Explainer  
**Live Tool:** `https://cgibsonlab.com/projects/follow-the-money-decoder/`  
**Source Folder:** `/projects/follow-the-money-decoder/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/follow-the-money-decoder))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Plain-English breakdown of Corporate PACs, Super PACs, Dark Money 501(c)(4)s, and foreign lobbying (FARA). Shows what voters can see, what stays hidden, and the red flags investigators watch.

Demystify how political money actually moves: pick any real-world channel—Corporate PAC, Super PAC, Dark Money 501(c)(4), or Foreign Lobbying (FARA)—to see what is legally disclosed versus hidden, what red flags investigators look for, and how to explain it in 30 seconds.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Everyday voters tune out when handed raw FEC spreadsheets or tax-code jargon like “501(c)(4)” and “independent expenditure,” making it easy for major money-in-politics loopholes to stay invisible.
* **Why This Approach Works:** Select one of 4 political money pathways to inspect its plain-English flow, view a Chart.js transparency breakdown (Publicly Disclosed vs. Delayed vs. Hidden), compare legal limits side-by-side, and copy a shareable citizen explainer.
* **The Bigger Takeaway:** Turns dense campaign-finance and lobbying law into clear, visual public education that reporters, donors, and everyday citizens can grasp in under a minute.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/data/moneyChannelsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Dark Money 501(c)(4), Super PAC, Corporate PAC, Foreign Lobbying (FARA)). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. Everyday voters tune out when handed raw FEC spreadsheets or tax-code jargon like “501(c)(4)” and “independent expenditure,” making it easy for major money-in-politics loopholes to stay invisible.
2. Select one of 4 political money pathways to inspect its plain-English flow, view a Chart.js transparency breakdown (Publicly Disclosed vs. Delayed vs. Hidden), compare legal limits side-by-side, and copy a shareable citizen explainer.
3. Turns dense campaign-finance and lobbying law into clear, visual public education that reporters, donors, and everyday citizens can grasp in under a minute.
4. Fighting the influence of money in politics only works if regular people understand where the loopholes actually sit. Most people assume all political spending is public record—until they learn how shell LLCs and 501(c)(4) nonprofits shield original donors from view.
5. This interactive decoder maps four real U.S. political money pathways side by side so anyone can see how each works, which filing form tracks it, and what investigators check first.
6. Pick a political money channel: Click Corporate PAC , Super PAC , Dark Money 501(c)(4) , or Foreign Lobbying (FARA) to switch scenarios.
7. Inspect the Transparency Chart: Compare how much of each channel’s funding is Publicly Disclosed Quickly , Delayed / Partial , or Hidden From Voters on the Chart.js bar chart.
8. Scan “What’s Legal vs. What’s Hidden”: Read the plain-English investigator red flags and compare all four channels in the accessible comparison table below.
9. Share the 30-second explainer: Click Copy Plain-English Explainer to paste a clean summary for social media or a newsletter.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **1. Choose a Political Money Pathway to Decode**
* **2. How Actually Works**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Dark Money 501(c)(4)**, **Super PAC**, **Corporate PAC**, **Foreign Lobbying (FARA)**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Plain-English Explainer`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **WCAG (Web Content Accessibility Guidelines)** | The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast. | Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read. |
| **FARA (Foreign Agents Registration Act)** | A U.S. transparency law requiring lobbyists and consultants working for foreign governments or political entities to publicly disclose their funding and activities. | Public FARA filings let citizens trace foreign influence in Washington. |
| **FEC (Federal Election Commission)** | The independent U.S. agency that enforces campaign-finance rules and publishes public disclosures of political donations and spending. | Understanding FEC categories separates verified public records from rumor. |
| **PAC / Super PAC (Political Action Committee)** | An organization that pools donations to support or oppose political candidates. Traditional PACs have strict donation caps; Super PACs can raise unlimited money as long as they don’t coordinate directly with candidates. | Knowing the difference helps you read 'follow the money' campaign headlines accurately. |
| **Dark Money** | Political spending routed through certain tax-exempt nonprofits (like 501(c)(4) groups) that are not legally required to publicly reveal the names of their donors. | Explains why big ad campaigns often appear under vague patriotic names with no obvious funder. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/follow-the-money-decoder/`.
