# Flagship Giving Campaign Blueprint — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** Nonprofit Fundraising • Donor UX  
**Live Tool:** `https://cgibsonlab.com/projects/giving-campaign-blueprint/`  
**Source Folder:** `/projects/giving-campaign-blueprint/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/giving-campaign-blueprint))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Map out a full fundraising campaign across email, landing pages, social, and donor follow-ups so development and comms teams launch on the same page.

Turn routine institutional event announcements into donor-converting storytelling hubs—comparing standard flyer pages against modular campaign hubs with plain-English creative rationales and cross-campus asset checklists.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Many university fundraising pages look like flat event flyers—listing dates and ticket prices without student stories, mobile giving buttons, or emotional connection.
* **Why This Approach Works:** Compare a basic event notice against an upgraded storytelling hub across four signature campaigns, click any section to read why it helps convert donors, and copy a campus asset checklist.
* **The Bigger Takeaway:** Turns one-off event pages into repeatable donor storytelling hubs backed by clear UX reasoning.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/assetChecklist.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/campaignControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/rationaleCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/wireframeView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/campaigns.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Annual Founders Gala, 2026 Annual Founders Day Gala — Tickets Now Available, Impact-First Hero & Dual Action Bar, 60-Second Previous-Year Recap Video (Captioned), Interactive Historical Photo Timeline). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildBlueprintExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Many university fundraising pages look like flat event flyers—listing dates and ticket prices without student stories, mobile giving buttons, or emotional connection.
2. Compare a basic event notice against an upgraded storytelling hub across four signature campaigns, click any section to read why it helps convert donors, and copy a campus asset checklist.
3. Turns one-off event pages into repeatable donor storytelling hubs backed by clear UX reasoning.
4. When a Development or Alumni Relations team launches a flagship gala or scholarship drive, it is easy to paste a flyer into the CMS and call it done. But alumni and major donors rarely give because of a date and a ballroom address—they give when they see student impact, institutional heritage, and a frictionless button to participate.
5. This blueprint turns that storytelling mindset into a reusable system. It lets stakeholders compare the “Before” flyer against an upgraded Donor Storytelling Hub, explains the user-behavior logic behind every block, and lists the exact photos, videos, and quotes to source from partner departments early.
6. Compare the Before & After: The page opens on Annual Founders Gala in Donor Storytelling Hub mode. Click Standard Event Page (Before) at the top to see the typical flat flyer layout most advancement teams default to, then switch back.
7. Inspect the UX reasoning: Click any highlighted section inside the wireframe—like Student Impact Spotlight , Historical Photo Timeline , or Sticky Mobile Gift CTA —to read the Why This Creative Choice Works card on the right.
8. Switch campaign types: Click 24-Hour Giving Day , Scholarship Endowment Drive , or Alumni Homecoming Weekend to see how modules and metrics adapt to each donor audience.
9. Source campus assets early: Check off items in the Cross-Department Asset Checklist below and click Copy Campaign Blueprint & Asset Request to share with campus partners.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **3. Cross-Department Asset Sourcing Checklist (/ Gathered)**
* **Choose campaign and layout mode**
* **2. Why We Redesign Beyond the Flyer**
* **From Logistics Notice to Repeatable Donor Journey**
* **2. Why This Creative Choice Works**
* **1. Interactive Page Wireframe**

**3. Mode, Tab & Preset Switchers**
Click any of these view/preset buttons to instantly switch modes or load realistic sample scenarios without refreshing the page:
* `Standard Event Page (Before)` · `Donor Storytelling Hub (Upgraded)`

**4. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Annual Founders Gala**, **2026 Annual Founders Day Gala — Tickets Now Available**, **Impact-First Hero & Dual Action Bar**, **60-Second Previous-Year Recap Video (Captioned)**, **Interactive Historical Photo Timeline**, **Student Impact Spotlight & Scholarship Math**, **Sticky Mobile Gift CTA & Sponsor Inquiry Strip**, **24-Hour Giving Day**, **Support Our Annual Day of Giving — Donate Today**, **Match-Challenge Progress Strip & 3-Click Quick Give**, **Curated 6-Card Priority Fund Picker**, **One-Click Alumni Ambassador Social Kit**

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Campaign Blueprint & Asset Request`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **CTA (Call to Action)** | The clear next step you invite a reader to take—like a button that says 'Try the Calculator' or 'Sign Up Free.' | Without one obvious CTA, interested readers finish the page and leave without doing anything. |
| **CMS (Content Management System)** | The dashboard software (like WordPress, Webflow, or Drupal) that lets non-coders edit text, upload photos, and publish pages on a website. | Picking the right CMS prevents editors from needing a developer just to fix a typo. |
| **UX (User Experience)** | How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish. | Good UX removes friction so people focus on the answer instead of fighting the interface. |
| **DAR (Development & Alumni Relations)** | The university division responsible for alumni engagement, annual giving days, and major philanthropic fundraising campaigns. | Clear giving pages and fast donor journeys directly raise more scholarships and research support. |
| **Higher-Ed Advancement** | The combined umbrella of university fundraising, alumni relations, and donor communications that builds long-term financial support for a school. | Every click of friction on an advancement page costs real scholarship and research dollars. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?campaign=...`, `?embed=...`, `?view=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/giving-campaign-blueprint/`.
