# “Send or Suppress?” Deliverability Game — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** 2M-List Game • Deliverability  
**Live Tool:** `https://cgibsonlab.com/projects/send-or-suppress/`  
**Source Folder:** `/projects/send-or-suppress/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/send-or-suppress))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Six fast stakeholder scenarios protecting a 2-million-subscriber list from spam-folder traps, balancing inbox reputation, revenue, and unsubscribe risk.

Protect a 2-million-subscriber media email program during peak holiday subscription season: weigh 6 urgent stakeholder requests and balance Inbox Placement / Sender Reputation, Subscription Revenue, and Unsubscribe / Spam Risk.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** During big revenue pushes, stakeholders regularly ask email teams to resend to non-openers, blast dormant 3-year-old lists, or ship heavy image-only layouts—risking Gmail/Yahoo spam-folder penalties that hurt every future send.
* **Why This Approach Works:** Play through 6 fast, realistic enterprise email scenarios, choose whether to Send As Requested, Push Back With a Smart Compromise, or Suppress, watch 3 live program health meters react, and earn your Deliverability Scorecard.
* **The Bigger Takeaway:** Shows enterprise ESP judgment: protecting domain reputation and 2024+ Gmail/Yahoo bulk-sender rules while calmly giving stakeholders smarter, revenue-positive alternatives.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/data/scenariosData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Resend Today\, Send as requested — blast all 1.4M non-openers at 2 PM., Hard No — never follow up on any promo campaign., Blast 300,000 Dormant Addresses From 2023?, Approve and include all 300k in Friday\). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. During big revenue pushes, stakeholders regularly ask email teams to resend to non-openers, blast dormant 3-year-old lists, or ship heavy image-only layouts—risking Gmail/Yahoo spam-folder penalties that hurt every future send.
2. Play through 6 fast, realistic enterprise email scenarios, choose whether to Send As Requested, Push Back With a Smart Compromise, or Suppress, watch 3 live program health meters react, and earn your Deliverability Scorecard.
3. Shows enterprise ESP judgment: protecting domain reputation and 2024+ Gmail/Yahoo bulk-sender rules while calmly giving stakeholders smarter, revenue-positive alternatives.
4. When you send millions of emails a month, one reckless blast to 300,000 unengaged addresses can spike your spam complaint rate past Gmail’s 0.30% ceiling —landing even your flagship editorial newsletter in the spam folder for weeks.
5. This 2-minute scenario game tests real-world email specialist judgment: knowing when to say yes, when to suppress, and how to offer a constructive data-backed compromise.
6. Track your 3 live health meters: Watch Inbox Placement / Reputation , Subscription Revenue , and Spam & Unsubscribe Risk across all 6 rounds.
7. Make 6 real stakeholder calls: Read each urgent Teams/Jira request (like Resend to Non-Openers 4 Hours Later or Blast 300k Cold Contacts From 2023 ) and pick one of three responses.
8. Read the instant ESP debrief: After every call, see the exact deliverability mechanic behind why your choice helped or hurt.
9. Finish & share your scorecard: Complete all 6 rounds to unlock your final Deliverability Grade and click Copy Deliverability Scorecard .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **Live Program Health (2M-Subscriber Media List)**
* **Final Deliverability Scorecard**
* **Program Health Score: / 100**
* **ESP Debrief — Scenario**
* **Incoming Request #**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Resend Today\**, **Send as requested — blast all 1.4M non-openers at 2 PM.**, **Hard No — never follow up on any promo campaign.**, **Blast 300,000 Dormant Addresses From 2023?**, **Approve and include all 300k in Friday\**, **Permanently suppress all 300k unengaged contacts.**, **Ship a Single 2.4MB Animated GIF as the Entire Email?**, **Ship the 2.4MB image-only email as designed.**, **Strip all images completely and send plain text.**, **Two Major Campaigns Booked for the Same Morning**, **Send both at 8 AM — let subscribers pick which one they want.**, **Cancel the Expeditions email completely.**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Play Again`** · **`Copy Deliverability Scorecard`** · **`Option :`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **DNS (Domain Name System)** | The internet’s master phonebook—translating human website names (like cgibsonlab.com) into the computer server IP addresses that load the site and deliver email. | One sloppy DNS edit during a website launch can accidentally break company email overnight. |
| **SPF (Sender Policy Framework)** | A public DNS guest-list declaring exactly which mail servers are officially allowed to send emails using your domain name. | Stops spammers from impersonating your domain and keeps your real newsletters out of the spam folder. |
| **DKIM (DomainKeys Identified Mail)** | An invisible cryptographic wax seal attached to every email you send proving it really came from you and wasn’t tampered with in transit. | Required by Gmail and Yahoo for bulk email senders to land reliably in the inbox. |
| **DMARC** | The enforcement rulebook telling Gmail and Outlook what to do (monitor, quarantine to spam, or block) if an email fails your SPF and DKIM checks. | Protects your organization’s reputation from phishing attacks. |
| **ESP (Email Service Provider)** | The specialized platform (like Mailchimp, Klaviyo, or Braze) organizations use to send newsletters, donor appeals, and automated lifecycle emails. | Handles list hygiene, unsubscribes, and inbox authentication far better than sending blasts from regular Gmail. |
| **Email Deliverability** | How reliably your emails actually land in the real inbox instead of getting buried in the Spam folder or bounced completely. | Even the best-written email raises $0 if Gmail routes it straight to Junk. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/send-or-suppress/`.
