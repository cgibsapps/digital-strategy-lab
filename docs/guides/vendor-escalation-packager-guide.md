# Web Vendor Escalation Packager — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Web Vendors • Clean Escalations  
**Live Tool:** `https://cgibsonlab.com/projects/vendor-escalation-packager/`  
**Source Folder:** `/projects/vendor-escalation-packager/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/vendor-escalation-packager))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Bundle URLs, reproduction steps, screenshots, and business impact into one crisp escalation note that gets outside dev vendors moving fast.

Eliminate two-week vendor email chains: diagnose whether a web issue belongs in DAR’s Drupal CMS, Central Comms (OUC), or the external web vendor, then generate a Vendor Technical Ticket and a calm Leadership Update in one click.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Vague bug reports turn quick fixes into two-week email chains between Advancement, central communications, and outside web vendors while leaders worry if donors can still give.
* **Why This Approach Works:** Pick from five common website issues to confirm who owns the fix, then generate a detailed technical ticket for engineers alongside a calm, plain-English update for non-technical executives.
* **The Bigger Takeaway:** Bridges technical vendors and fundraising leaders—cutting fix time while keeping donations protected with fast workarounds.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/escalationConfig.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/outputPanels.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/incidents.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Broken Giving-Form Embed, Drupal Template / Mobile Bug, Editor Role Permissions Lockout, Stale Cache After Urgent Edit, Simple Copy / Image Fix). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildVendorTicketText, buildLeadershipUpdateText, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. Vague bug reports turn quick fixes into two-week email chains between Advancement, central communications, and outside web vendors while leaders worry if donors can still give.
2. Pick from five common website issues to confirm who owns the fix, then generate a detailed technical ticket for engineers alongside a calm, plain-English update for non-technical executives.
3. Bridges technical vendors and fundraising leaders—cutting fix time while keeping donations protected with fast workarounds.
4. In higher education, web ownership is shared across layers: Advancement owns campaign pages inside Drupal, Central Communications (OUC) owns institutional brand templates, and an external vendor manages hosting, core modules, and caching.
5. When something breaks during Giving Day or a gala launch, engineers need exact URLs and reproduction steps—while your Vice President just wants to know if donors can still give and when it will be fixed. This packager writes both messages cleanly from one quick intake.
6. Inspect a high-stakes incident: The tool opens on Broken Giving-Form Embed (Severity: P1 Critical • Revenue Impact ), automatically routing to External Web Vendor + OUC with an immediate direct-link workaround.
7. Compare ownership lanes: Click Drupal Template / Mobile Bug , Editor Role Permissions Lockout , Stale Cache After Urgent Edit , or Simple Copy / Image Fix to see which issues DAR solves in-house versus which require vendor escalation.
8. Tailor live incident details: Update the Affected URL , Device / Browser , or Temporary Donor Workaround fields to watch both outputs refresh instantly.
9. Copy both synchronized messages: Click Copy Vendor Technical Ticket for your engineering/OUC portal and Copy Leadership Status Update for Advancement leadership.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **1. Diagnose Ownership & Capture Incident Details**
* **2A. Vendor / OUC Technical Ticket**
* **2B. Plain-English Leadership Update**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Broken Giving-Form Embed**, **Drupal Template / Mobile Bug**, **Editor Role Permissions Lockout**, **Stale Cache After Urgent Edit**, **Simple Copy / Image Fix**

**4. Text, Number, Date & Paste Inputs**
* **Affected URL** (`text` input)
* **Device / Browser Context** (`text` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Sample`** · **`Copy Vendor Technical Ticket`** · **`Copy Leadership Status Update`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **CMS (Content Management System)** | The dashboard software (like WordPress, Webflow, or Drupal) that lets non-coders edit text, upload photos, and publish pages on a website. | Picking the right CMS prevents editors from needing a developer just to fix a typo. |
| **OUC (Office of University Communications)** | A university’s central communications, brand, and web strategy team—coordinating messaging across schools, newsrooms, and fundraising. | Balancing urgent stakeholder requests with clear intake triage keeps university web teams focused on high-impact work. |
| **DAR (Development & Alumni Relations)** | The university division responsible for alumni engagement, annual giving days, and major philanthropic fundraising campaigns. | Clear giving pages and fast donor journeys directly raise more scholarships and research support. |
| **Higher-Ed Advancement** | The combined umbrella of university fundraising, alumni relations, and donor communications that builds long-term financial support for a school. | Every click of friction on an advancement page costs real scholarship and research dollars. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?incident=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/vendor-escalation-packager/`.
