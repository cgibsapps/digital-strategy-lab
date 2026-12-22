# Global Sports History & Non-Fan Matcher — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** 20 Global Sports • Quick Quiz  
**Live Tool:** `https://cgibsonlab.com/projects/global-sports-matcher/`  
**Source Folder:** `/projects/global-sports-matcher/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/global-sports-matcher))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Not sure which sport fits your attention span or sense of drama? Answer four quick questions to match with a global sport and learn its backstory in 60 seconds.

Explore the 20 most-watched sports on Earth—why each was invented, what it genuinely gives society, and where it falls short—or tell us what non-sports things you love to find the 3 sports actually wired for your brain.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** People who didn’t grow up watching sports often feel locked out by insider jargon and endless TV commercials—while diehard fans rarely step back to examine why sports were invented or what they do and don’t solve for society.
* **Why This Approach Works:** Switch between the Non-Sports Matcher (pick everyday interests like prestige TV drama, chess strategy, choreography, or zero commercials) and the Top 20 Global History Explorer covering origins, civic benefits, and honest critiques.
* **The Bigger Takeaway:** Demonstrates audience empathy and accessible onboarding—translating unfamiliar cultural domains for complete beginners through plain-English framing and balanced storytelling.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/modeBar.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/sportsMain.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/top20Sports.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Prestige TV Drama & Rivalries, Chess-Like Strategy & Tactics, Choreography, Grace & Art, Engineering, Speed & Machines, Ambient Background Chill). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/matcherEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, matchSportsForTraits, buildMatchExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. People who didn’t grow up watching sports often feel locked out by insider jargon and endless TV commercials—while diehard fans rarely step back to examine why sports were invented or what they do and don’t solve for society.
2. Switch between the Non-Sports Matcher (pick everyday interests like prestige TV drama, chess strategy, choreography, or zero commercials) and the Top 20 Global History Explorer covering origins, civic benefits, and honest critiques.
3. Demonstrates audience empathy and accessible onboarding—translating unfamiliar cultural domains for complete beginners through plain-English framing and balanced storytelling.
4. Sports are one of humanity’s oldest cultural inventions—born from everything from military conditioning and pub wagers to a gym teacher nailing peach baskets to a balcony in winter. They create rare civic belonging across strangers, while also carrying real downsides like billionaire stadium subsidies and athlete injuries.
5. Even if you “hate sports,” chances are you simply haven’t met the one that matches what you already enjoy—whether that’s Formula 1 engineering, Tour de France scenery, or the tense chess match of tennis.
6. Start with things you already enjoy: In Mode 1: Non-Sports Matcher , click 2 to 4 non-sports traits—like Prestige TV Drama & Rivalries , No Constant Commercials , or Engineering, Speed & Machines —and watch your Top 3 global sport matches rank live.
7. Read the beginner viewing pitch: Each matched card includes a plain-English How to Watch Your First Match Without Feeling Lost tip.
8. Explore all Top 20 global sports: Click Mode 2: Top 20 History & Society Explorer to inspect any of the 20 most-watched sports on Earth across Why It Was Created , What It Does for Society , and What It Doesn’t Do (Honest Critique) .
9. Share your matches: Click Copy My Sports Match Guide to share your picks with friends.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **Choose Your View**
* **Pick Non-Sports Things You Already Enjoy**
* **Top 20 Most-Watched Global Sports — History & Honest Critique**

**3. Mode, Tab & Preset Switchers**
Click any of these view/preset buttons to instantly switch modes or load realistic sample scenarios without refreshing the page:
* `Mode 1: Non-Sports Matcher` · `Mode 2: Top 20 History & Society Explorer`

**4. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Prestige TV Drama & Rivalries**, **Chess-Like Strategy & Tactics**, **Choreography, Grace & Art**, **Engineering, Speed & Machines**, **Ambient Background Chill**, **Short ~2-Hour Commitment**, **No Constant Commercials**, **Solo Mental Grit & Underdogs**, **Global Travel & Outdoor Scenery**, **Soccer (Association Football)**, **Cricket**, **Field Hockey**

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy My Sports Match Guide`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

This tool is written in everyday conversational English from top to bottom. Whenever any broader web, marketing, or technical term appears in your inputs or outputs, the shared Lab Jargon Tooltip system automatically explains it on hover or tap.

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?mode=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/global-sports-matcher/`.
