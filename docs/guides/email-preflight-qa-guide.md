# Email Pre-Flight QA & Live HTML Sandbox — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Upload .HTML • 1-Click UTM Tagger  
**Live Tool:** `https://cgibsonlab.com/projects/email-preflight-qa/`  
**Source Folder:** `/projects/email-preflight-qa/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/email-preflight-qa))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Upload your own .html email file, test Desktop, Mobile, and Dark Mode, auto-tag every link with clean UTMs in one click, pass eight QA gates, and download the cleaned file.

Upload your own real .html email file (or inspect 3 realistic media templates): test Desktop, Mobile, and Dark Mode rendering, inject clean UTM tracking parameters onto every untagged link in 1 click, verify alt text & merge-tag safety, and download your production-ready .html .

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Once an email deploys to 500,000+ subscribers, you cannot recall a broken CTA link, missing UTM tracking tag, clipped Gmail layout, or unreadable dark-mode button.
* **Why This Approach Works:** Drop a real .html email file (or choose a buggy preset), preview Desktop, Mobile, and Dark Mode, run the 1-Click UTM Auto-Tagger across every link, clear all 8 QA gates, and download the cleaned .html file.
* **The Bigger Takeaway:** Turns an email QA sandbox into an everyday production utility—eliminating manual UTM tagging errors and catching rendering issues before deployment.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/qaViews.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/emailTemplates.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Weekly Science Dispatch, Expeditions Flash Offer, Subscriber Renewal Trigger). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/qaAuditor.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, runEmailQaAudit, buildQaSignoffReport, copyToClipboard, autoTagEmailLinks, triggerHtmlDownload`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. Once an email deploys to 500,000+ subscribers, you cannot recall a broken CTA link, missing UTM tracking tag, clipped Gmail layout, or unreadable dark-mode button.
2. Drop a real .html email file (or choose a buggy preset), preview Desktop, Mobile, and Dark Mode, run the 1-Click UTM Auto-Tagger across every link, clear all 8 QA gates, and download the cleaned .html file.
3. Turns an email QA sandbox into an everyday production utility—eliminating manual UTM tagging errors and catching rendering issues before deployment.
4. Great email specialists don’t need to hand-code 900-line tables from scratch every day—they need hawk-eyed QA instincts to catch missing utm_campaign tags, missing alt text, raw merge tokens, or Dark Mode contrast failures before hitting send.
5. Now upgraded with Real .html File Upload , a 1-Click UTM Auto-Tagger that appends consistent attribution tags to every untagged link automatically, and a Download Clean .html button ready for Braze, Salesforce, or Mailchimp.
6. Upload your own .html or pick a template: Click Upload .HTML File to QA a real campaign export, or start on Weekly Science Dispatch to see the automated QA checklist flag live bugs.
7. Run the 1-Click UTM Auto-Tagger: Enter your utm_source , utm_medium , and utm_campaign in the blue Auto-Tagger bar and click Auto-Tag All Links to inject clean UTMs + unique utm_content onto every link at once.
8. Verify Desktop, Mobile & Dark Mode: Toggle Desktop (600px) , Mobile (375px) , and Dark Mode above the live preview frame as you edit the HTML directly.
9. Download or sign off: Click Download Clean .HTML to export your patched email file, or click Copy Peer QA Sign-Off for Jira/Teams.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **1. Upload Your Own .HTML Email or Pick a Template**
* **2. Live Metadata & Minor HTML Editor**
* **3. Live Device & Dark-Mode Preview**
* **4. Automated Pre-Flight QA Checklist & UTM Attribution**
* **Hi {{first_name}},**
* **Hi {{first_name | default: 'Explorer'}},**
* **Travel With Field Photographers & Naturalists**
* **Keep Unlimited Archive Access, {{first_name}}**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Weekly Science Dispatch**, **Expeditions Flash Offer**, **Subscriber Renewal Trigger**

**4. Text, Number, Date & Paste Inputs**
* **Upload .HTML File** (`file` input)
* **utm_source** (`text` input) — e.g. *"braze"*
* **utm_medium** (`text` input) — e.g. *"email"*
* **utm_campaign** (`text` input) — e.g. *"spring_newsletter_2026"*
* **Subject Line** (`text` input)
* **Preheader Text (Inbox Preview Snippet)** (`text` input) — e.g. *"Add 35–90 chars of engaging inbox preview text..."*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Download Clean .HTML`** · **`Apply Clean Fix (100% QA)`** · **`Reset Buggy Draft`** · **`Auto-Tag All Links`** · **`Desktop (600px)`** · **`Mobile (375px)`** · **`Dark Mode`** · **`Copy Peer QA Sign-Off`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **CTA (Call to Action)** | The clear next step you invite a reader to take—like a button that says 'Try the Calculator' or 'Sign Up Free.' | Without one obvious CTA, interested readers finish the page and leave without doing anything. |
| **Alt Text (Alternative Text)** | A short plain-English description attached to an image so screen readers can describe it aloud to blind or low-vision visitors. | Required for accessible websites and also helps images appear when a slow connection fails to load them. |
| **UTM Parameters** | Short tracking tags tacked onto the end of a link (like ?utm_source=newsletter) that tell analytics exactly which email, post, or ad sent each visitor. | Without clean UTMs, all your hard campaign work gets lumped into mystery 'Direct' traffic. |
| **QA (Quality Assurance)** | Systematically testing a website, email, or app before launch—checking links, mobile screens, dark mode, and forms—so real users don’t hit bugs. | Five minutes of disciplined QA saves hours of frantic post-launch apologies. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/email-preflight-qa/`.
