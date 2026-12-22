# Pro Athlete Odds & Sacrifice Simulator — Complete Guide & Step-by-Step User Manual

**Track:** Track 02 — Honest Money, Odds & Deal Calculators  
**Category Tag:** 7 Sports • Real Odds Math  
**Live Tool:** `https://cgibsonlab.com/projects/pro-athlete-simulator/`  
**Source Folder:** `/projects/pro-athlete-simulator/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/pro-athlete-simulator))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Compare the real funnel from youth travel leagues to a pro roster across seven sports, factoring in family costs, injury risk, and career length.

Explore what it actually takes to go pro across 7 sports: see how starting factors like family income, geography, support, and genetics shape the hidden playing field, then weigh 6 real-world sacrifice decisions that help or hurt your chances.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Highlighting pro stars on TV makes turning pro look like pure hustle—hiding the brutal ~0.03% high-school-to-pro funnel, $15K/year youth sports barriers in hockey or tennis, and the hidden cost of early injury and burnout.
* **Why This Approach Works:** Pick one of 7 sports, adjust 5 starting-context factors (income, geography, family support, genetics, year-round access), and toggle 6 major sacrifice decisions to track Pro Probability, Injury/Burnout Risk, Financial Strain, and Life-After-Sports Readiness.
* **The Bigger Takeaway:** Turns complex socioeconomic and NCAA-to-pro data into an empathetic, interactive systems model that shows both the grit and the structural realities behind elite athletics.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/contextControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/outcomeCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/sacrificesCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/athleteData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Basketball, Football, Baseball, Ice Hockey, Soccer). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/athleteMath.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, clamp, evaluateAthletePath, buildAthleteReport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Highlighting pro stars on TV makes turning pro look like pure hustle—hiding the brutal ~0.03% high-school-to-pro funnel, $15K/year youth sports barriers in hockey or tennis, and the hidden cost of early injury and burnout.
2. Pick one of 7 sports, adjust 5 starting-context factors (income, geography, family support, genetics, year-round access), and toggle 6 major sacrifice decisions to track Pro Probability, Injury/Burnout Risk, Financial Strain, and Life-After-Sports Readiness.
3. Turns complex socioeconomic and NCAA-to-pro data into an empathetic, interactive systems model that shows both the grit and the structural realities behind elite athletics.
4. Ask ten people how someone reaches the NBA, NFL, or NHL and most will talk only about talent and work ethic. Both matter enormously—yet the path looks dramatically different depending on whether your family can afford $12,000 a year for travel hockey ice time, whether you live near top scouts, and whether a risky sacrifice boosts your exposure or tears an ACL at 16.
5. This simulator anchors every sport in real NCAA-to-pro funnel rates while letting you test how starting circumstances and personal sacrifices push and pull against each other.
6. Compare cost barriers across sports: Start on Basketball , then click Ice Hockey , Tennis , or Golf to see how drastically annual youth costs and income sensitivity jump.
7. Shift the starting playing field: Change Family Household Income , Where You Grow Up , Family & Community Support , and Physical / Genetic Profile to watch the baseline probability and financial strain respond immediately.
8. Make 6 real sacrifice calls: Toggle decisions like Single-Sport Specialization at Age 11 (hurts durability!) or Play Through a Nagging Injury vs. D2 Full Scholarship + Playing Time to see which sacrifices genuinely help and which quietly backfire.
9. Export your journey: Click Copy Athlete Journey Report to copy the full starting profile, sacrifices made, and realistic outcome tier.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **1. Choose Sport & Starting Context (The Hidden Playing Field)**
* **3. Live Career Odds & Trade-Offs**
* **2. Six High-Stakes Sacrifice Decisions**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Basketball**, **Football**, **Baseball**, **Ice Hockey**, **Soccer**, **Tennis**, **Golf**, **Working-Class (<$55K)**, **Middle Income ($55K–$130K)**, **Upper-Middle ($130K–$250K)**, **Affluent ($250K+ / Resources)**, **Major Suburban Travel-Ball Hub**

**4. Dropdown Menus**
* **ctx_:** Choose the category or baseline that matches your situation.

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Defaults`** · **`Copy Athlete Journey Report`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?sport=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/pro-athlete-simulator/`.
