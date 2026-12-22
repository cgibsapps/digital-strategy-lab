# Agency SOP & Offboarding Builder — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Documentation • Offboarding  
**Live Tool:** `https://cgibsonlab.com/projects/agency-sop-builder/`  
**Source Folder:** `/projects/agency-sop-builder/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/agency-sop-builder))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Generate clean client handover guides, Git notes, and repeatable team SOPs so nothing lives only inside one person’s head.

Eliminate tribal knowledge and repetitive post-launch emails: customize four agency-grade WordPress playbooks (Git Child Themes, Security Hardening, Client Divi Editing, and Safe Monthly Updates) and export clean Notion/Markdown SOPs in one click.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** When workflows only live in one developer's head, new hires struggle to ramp up and clients keep emailing support for basic photo or text edits after launch.
* **Why This Approach Works:** Choose from four essential WordPress playbooks (Git setup, launch security, client editing guide, and monthly updates), plug in agency and client names, and copy clean Markdown docs.
* **The Bigger Takeaway:** Turns individual good habits into repeatable team playbooks and friendly client guides that reduce support volume.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/sopConfig.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/sopOutput.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/sopPlaybooks.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Local-to-Flywheel Git & Child Theme SOP, 1. Local Environment & Repo Setup, 2. Branching & Clean Coding Standards, 3. Staging Deploy & Creative QA, 4. Production Release Hygiene). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, slugify, buildMarkdownSop, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. When workflows only live in one developer's head, new hires struggle to ramp up and clients keep emailing support for basic photo or text edits after launch.
2. Choose from four essential WordPress playbooks (Git setup, launch security, client editing guide, and monthly updates), plug in agency and client names, and copy clean Markdown docs.
3. Turns individual good habits into repeatable team playbooks and friendly client guides that reduce support volume.
4. In fast-moving creative agencies, documentation is usually the first thing skipped—until a developer goes on vacation or a new hire inherits 15 client WordPress sites with no written workflow. Meanwhile, clients feel way more confident after launch when you hand them a clear, jargon-free 1-page editing guide instead of just an admin login.
5. This builder generates both internal engineering SOPs and friendly client offboarding guides customized to your exact hosting stack in seconds.
6. Switch between 4 essential playbooks: Start on Local-to-Flywheel Git & Child Theme SOP , then click WordPress Launch Security Hardening SOP , Post-Launch Client Divi Editing Guide , and Safe Monthly Plugin Update SOP .
7. Customize for any real client: Type a different Agency Name , Client Name , Domain , or Hosting Provider and watch every command, step, and contact note update live.
8. Flip to Notion/Markdown output: Click Raw Markdown (Notion / GitHub) to inspect the clean formatted document ready to paste into an internal wiki or README.
9. Export in one click: Hit Copy Markdown Playbook to save the complete SOP or client guide straight to your clipboard.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **1. Choose Playbook & Customize Agency / Client Stack**
* **2. Generated Playbook Document**

**3. Mode, Tab & Preset Switchers**
Click any of these view/preset buttons to instantly switch modes or load realistic sample scenarios without refreshing the page:
* `Visual Playbook` · `Raw Markdown (Notion / GitHub)`

**4. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Local-to-Flywheel Git & Child Theme SOP**, **1. Local Environment & Repo Setup**, **2. Branching & Clean Coding Standards**, **3. Staging Deploy & Creative QA**, **4. Production Release Hygiene**, **WordPress Launch Security Hardening SOP**, **1. Access & Authentication Lockdowns**, **2. WordPress Core & File Hardening**, **3. Server, SSL & Backup Safeguards**, **4. Post-Launch Monitoring Enrollment**, **Post-Launch Client Divi Editing Guide**, **1. Logging In & Editing Text Safely**

**5. Text, Number, Date & Paste Inputs**
* **Agency Name** (`text` input)
* **Client Name** (`text` input)
* **Client Domain** (`text` input)
* **Hosting Provider** (`text` input)

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Defaults`** · **`Copy Markdown Playbook`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SOP (Standard Operating Procedure)** | A simple, step-by-step written checklist showing how a team repeats a task cleanly every time—even if someone is out sick. | Turns messy tribal knowledge into a repeatable, stress-free workflow. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?playbook=...`, `?view=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/agency-sop-builder/`.
