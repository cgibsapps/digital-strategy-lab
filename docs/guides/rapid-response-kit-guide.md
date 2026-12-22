# Rapid-Response Launch Kit — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** 4-Channel Sync • Fact-First Tone  
**Live Tool:** `https://cgibsonlab.com/projects/rapid-response-kit/`  
**Source Folder:** `/projects/rapid-response-kit/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/rapid-response-kit))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Enter one verified research finding and primary receipt to draft a web explainer, 60-second video script, social thread, and donor email at once, with an automatic check for charged language.

Turn one dense FOIA document, ethics filing, or legal release into a coordinated, nonpartisan launch pack for your whole digital team: a plain-English web explainer, a 60-second vertical video script, a multi-platform social thread, and a rapid-response donor email.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** When a watchdog group drops breaking research or files a lawsuit, the web writer, video producer, social manager, and fundraiser often scramble in separate docs—losing hours and drifting off message.
* **Why This Approach Works:** Load a realistic watchdog scenario (or type your own finding, primary receipt, and legal status), run an automatic nonpartisan & factual tone check, and generate synchronized channel drafts for all four team roles in one click.
* **The Bigger Takeaway:** Shows how a Digital Director keeps rapid-response communications fast, accurate, and unified across creative, video, social, and fundraising without sacrificing nonpartisan credibility.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/kitViews.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/presetsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: FOIA Document Drop, Campaign Finance Complaint, Conflict-of-Interest Filing). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/kitGenerator.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, auditNonpartisanTone, generateAllChannels, buildFullPackExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Guide, Walkthrough & What Prompted This Tool)
1. When a watchdog group drops breaking research or files a lawsuit, the web writer, video producer, social manager, and fundraiser often scramble in separate docs—losing hours and drifting off message.
2. Load a realistic watchdog scenario (or type your own finding, primary receipt, and legal status), run an automatic nonpartisan & factual tone check, and generate synchronized channel drafts for all four team roles in one click.
3. Shows how a Digital Director keeps rapid-response communications fast, accurate, and unified across creative, video, social, and fundraising without sacrificing nonpartisan credibility.
4. In government oversight and public-interest communications, speed matters—but accuracy and nonpartisan discipline matter even more. One sloppy adjective or unverified claim can undermine months of careful legal and FOIA work.
5. This launch kit turns a single verified finding into ready-to-edit drafts for all four specialists on a digital team while automatically flagging partisan buzzwords or missing primary-source receipts.
6. Load a real-world watchdog preset: Click FOIA Document Drop , Campaign Finance Complaint , or Conflict-of-Interest Filing to populate the brief instantly.
7. Test the Nonpartisan Tone Guardrail: Try typing a charged word like “corrupt” or “rigged” into the Core Finding box to watch the Fact-First Tone Check flag it and suggest neutral, evidence-based phrasing.
8. Inspect all 4 synchronized channel drafts: Switch tabs across Web Explainer , 60-Sec Video Script , Social Thread , and Rapid-Response Email to see every specialist’s brief aligned to the exact same receipt.
9. Hand it to your team: Click Copy Full 4-Channel Launch Pack to paste the entire brief into Slack, Teams, or a Google Doc.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Idea Behind It**
* **Give It a Spin**
* **1. Enter One Verified Finding & Primary Receipt**
* **2. Synchronized 4-Channel Team Launch Pack**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **FOIA Document Drop**, **Campaign Finance Complaint**, **Conflict-of-Interest Filing**

**4. Text, Number, Date & Paste Inputs**
* **Plain-English Headline** (`text` input)
* **Current Legal / Research Status** (`text` input)
* **Primary Source Receipt (Exact Document, Filing, Date, or Page)** (`text` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Full 4-Channel Launch Pack`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **FOIA (Freedom of Information Act)** | The U.S. federal law giving any citizen, journalist, or watchdog the legal right to request public records from federal agencies—with a 20-business-day statutory reply clock. | Knowing the exact business-day clock (excluding federal holidays) lets requesters follow up on time instead of letting requests gather dust. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/rapid-response-kit/`.
