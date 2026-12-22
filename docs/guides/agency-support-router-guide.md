# Support Ticket Translator & Router — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Support Triage • Dev Alignment  
**Live Tool:** `https://cgibsonlab.com/projects/agency-support-router/`  
**Source Folder:** `/projects/agency-support-router/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/agency-support-router))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Turn vague “the site looks weird” client emails into reproducible, developer-ready tickets routed to the right person.

Turn vague client emails (“our site looks weird on my phone!”) into instant technical triage: identify the true WordPress/hosting/DNS layer, generate a structured Monday.com Dev Ticket, and write a friendly 3-Question AE Reply in 10 seconds.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Forwarding vague client emails like “our site looks weird on my phone” creates long Slack back-and-forth and blurs routine bug fixes with billable feature requests.
* **Why This Approach Works:** Pick from five realistic vague client emails to identify the real technical issue, generate a clear developer ticket for Monday.com, and copy a friendly 3-question reply for the account lead.
* **The Bigger Takeaway:** Saves account managers hours of weekly back-and-forth while giving developers the exact details needed to fix issues fast.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/outputCards.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/ticketPicker.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/supportCases.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit. |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildMondayTicket, buildAeReply, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Forwarding vague client emails like “our site looks weird on my phone” creates long Slack back-and-forth and blurs routine bug fixes with billable feature requests.
2. Pick from five realistic vague client emails to identify the real technical issue, generate a clear developer ticket for Monday.com, and copy a friendly 3-question reply for the account lead.
3. Saves account managers hours of weekly back-and-forth while giving developers the exact details needed to fix issues fast.
4. Clients almost never write bug reports like engineers. They write: “Someone said our contact form isn’t working” or “Our homepage looks broken on my phone.” When an Account Executive forwards that one sentence straight to a developer, everyone loses 45 minutes playing 20 questions.
5. This translator acts as an instant bridge between AEs and developers. It tells the AE whether the request falls under a Care Plan bug fix or a billable scope add-on, preps a clean Monday.com ticket with effort range, and writes the exact 3 friendly questions to get missing details from the client on the first reply.
6. Inspect a classic vague email: The tool opens on “Contact Form Stopped Sending Leads!” . Notice how it immediately isolates SMTP / DNS Email Routing , marks it P1 Urgent (Covered in Care Plan) , and estimates 30–60 mins .
7. Test scope-creep detection: Click “Swap Header & Add Donation Popup Today?” to see how the router flags an Out-of-Scope Feature Request and shifts the AE reply to protect billable retainer hours politely.
8. Explore all 5 real agency tickets: Click through “Homepage Looks Weird on My Phone!” , “White Screen After Plugin Click” , and “Browser Says Not Secure!” .
9. Copy both synchronized messages: Hit Copy Monday.com Dev Ticket for your project board and Copy 3-Question AE Reply to respond to the client immediately.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **2A. Structured Monday.com Dev Ticket**
* **2B. 3-Question Plain-English AE Reply**
* **1. Incoming Client Support Email**

**3. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Monday.com Dev Ticket`** · **`Copy 3-Question AE Reply`** · **`Reset Message`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **DNS (Domain Name System)** | The internet’s master phonebook—translating human website names (like cgibsonlab.com) into the computer server IP addresses that load the site and deliver email. | One sloppy DNS edit during a website launch can accidentally break company email overnight. |
| **SMTP (Simple Mail Transfer Protocol)** | The behind-the-scenes postal delivery engine that hands outgoing emails from one mail server to another across the internet. | Misconfigured SMTP settings are a top reason website contact forms silently stop sending notifications. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?case=...`, `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/agency-support-router/`.
