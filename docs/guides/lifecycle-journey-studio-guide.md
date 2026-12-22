# Triggered Journey & Click Studio — Complete Guide & Step-by-Step User Manual

**Track:** Track 06 — Building & Checking Better Websites and Emails  
**Category Tag:** Braze / SFMC Logic • Liquid  
**Live Tool:** `https://cgibsonlab.com/projects/lifecycle-journey-studio/`  
**Source Folder:** `/projects/lifecycle-journey-studio/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/lifecycle-journey-studio))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Toggle website click events and weekly email caps to see automated lifecycle branches fire, Liquid dynamic blocks swap content, and fatigue guardrails kick in.

Simulate how website click behavior drives automated subscription emails: toggle real-time web events and subscriber states to watch triggered Canvas branches fire, Liquid dynamic blocks swap hero content, and frequency caps suppress fatigue.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Sending identical batch newsletters to every subscriber wastes valuable website click signals and leads to over-emailing—causing paid members to unsubscribe right before renewal.
* **Why This Approach Works:** Choose a subscriber tier, toggle simulated website click events (Wildlife Feature, Expeditions Pricing, Abandoned Checkout, 45-Day Dormancy), and inspect the triggered journey branch, live Liquid code preview, and frequency-cap suppression rules.
* **The Bigger Takeaway:** Demonstrates hands-on ESP fluency (Braze Canvas / Salesforce Journey Builder), Liquid templating logic, and click-attributed customer targeting for high-volume media subscriptions.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/journeyViews.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/journeyEngine.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, evaluateJourney, buildJourneySpecExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. Sending identical batch newsletters to every subscriber wastes valuable website click signals and leads to over-emailing—causing paid members to unsubscribe right before renewal.
2. Choose a subscriber tier, toggle simulated website click events (Wildlife Feature, Expeditions Pricing, Abandoned Checkout, 45-Day Dormancy), and inspect the triggered journey branch, live Liquid code preview, and frequency-cap suppression rules.
3. Demonstrates hands-on ESP fluency (Braze Canvas / Salesforce Journey Builder), Liquid templating logic, and click-attributed customer targeting for high-volume media subscriptions.
4. Modern email marketing lives in the handoff between website click attribution and automated triggered sequences . When a free newsletter reader clicks two wildlife photography stories and pauses on the subscription paywall, your ESP should automatically deliver a relevant wildlife-themed offer—unless they already hit their weekly email cap.
5. This interactive studio makes Braze/Salesforce Canvas logic visual so stakeholders and hiring managers can test every branch, Liquid conditional block, and suppression guardrail in real time.
6. Set a subscriber profile: Choose Free Newsletter Reader , Paid Digital+Print Member , or At-Risk Renewal (14 Days) and adjust Emails Sent Last 7 Days .
7. Fire live website click signals: Toggle events like Clicked Wildlife Feature , Viewed Expeditions Pricing , Abandoned Checkout , or 45 Days No Clicks to watch the active journey branch switch immediately.
8. Test frequency-cap protection: Raise Emails Sent Last 7 Days to 4+ to see the automated Suppressed (Frequency Cap) guardrail stop fatigue while still allowing high-priority transactional/checkout triggers.
9. Export the ESP spec: Click Copy Journey & Liquid Spec to copy the exact trigger rules, suppression logic, and Liquid snippet.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **1. Simulate Subscriber State & Website Click Events**
* **2. Active Canvas Branch, Guardrails & Live Liquid Output**
* **Website Click Signal**
* **Frequency Cap Check**
* **UTM & Targeting Loop**

**3. Dropdown Menus**
* **Subscriber Lifecycle Stage:** Choose the category or baseline that matches your situation *(options include: Free Newsletter Reader, Paid Digital + Print Member, At-Risk Renewal (14 Days Left))*.

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Emails Sent Last 7 Days: (Cap = 4)** *(range: 0 to 6)*

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Reset Defaults`** · **`Copy Journey & Liquid Spec`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **ESP (Email Service Provider)** | The specialized platform (like Mailchimp, Klaviyo, or Braze) organizations use to send newsletters, donor appeals, and automated lifecycle emails. | Handles list hygiene, unsubscribes, and inbox authentication far better than sending blasts from regular Gmail. |
| **UTM Parameters** | Short tracking tags tacked onto the end of a link (like ?utm_source=newsletter) that tell analytics exactly which email, post, or ad sent each visitor. | Without clean UTMs, all your hard campaign work gets lumped into mystery 'Direct' traffic. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/lifecycle-journey-studio/`.
