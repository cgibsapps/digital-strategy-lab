# “Survive Launch Friday” Text Adventure — Complete Guide & Step-by-Step User Manual

**Track:** Track 05 — Running Teams, Deadlines & Big Campaigns  
**Category Tag:** 2-Min Text Adventure • Launch Humor  
**Live Tool:** `https://cgibsonlab.com/projects/survive-launch-friday/`  
**Source Folder:** `/projects/survive-launch-friday/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/survive-launch-friday))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

It’s 3:45 PM on a Friday and the CEO just emailed a “quick tweak” to the live site. Make six calm calls to get through launch day with your sanity intact.

Oregon Trail meets real-life web and marketing chaos. It is 4:15 PM on Friday before a flagship launch—make 5 quick calls while protecting Team Sanity, Site Uptime, and Stakeholder Calm.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Anyone who has shipped websites or campaigns knows that real-world judgment happens under weird Friday-afternoon pressure—yet resumes flatten all of that lived experience into dry bullet points.
* **Why This Approach Works:** Play through 5 branching launch-day curveballs (from 40MB raw VP photos to risky DNS clicks), watch three live meters respond to every choice, unlock one of 4 endings, and copy your Post-Mortem Badge.
* **The Bigger Takeaway:** Blends creative writing, playful UX state design, and hard-won digital operations instincts—showing calm crisis judgment without taking ourselves too seriously.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/logPanel.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/metersBar.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/sceneCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/storyData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: The 40-Megabyte Executive Photo, Upload the 42MB file straight to the CMS to move faster, Reply , The GoDaddy Nameserver Trap, Approve the full nameserver wipe to save 3 minutes). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, clampStat, buildPostMortemCard, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Anyone who has shipped websites or campaigns knows that real-world judgment happens under weird Friday-afternoon pressure—yet resumes flatten all of that lived experience into dry bullet points.
2. Play through 5 branching launch-day curveballs (from 40MB raw VP photos to risky DNS clicks), watch three live meters respond to every choice, unlock one of 4 endings, and copy your Post-Mortem Badge.
3. Blends creative writing, playful UX state design, and hard-won digital operations instincts—showing calm crisis judgment without taking ourselves too seriously.
4. Every strategy tool in this lab solves a serious business headache—so this one lets off a little steam. If you have ever watched a perfectly planned website launch get ambushed at 4:15 PM on a Friday by a surprise 40-megabyte photo, a nervous executive, or someone hovering over the DNS “Reset Nameservers” button, you will feel right at home.
5. Under the hood, it is a clean state-driven interactive fiction engine built with zero dependencies—and every funny trap hides a real web-ops lesson.
6. Watch your 3 survival meters: You start at 4:15 PM with Team Sanity (85) , Site Uptime (100) , and Stakeholder Calm (80) . If any meter hits zero, your Friday goes off the rails early.
7. Make 5 quick launch-day calls: Click one of the three choices on each card—like compressing the VP’s massive photo vs. uploading it raw—and read the instant aftermath log on the right.
8. Hunt for different endings: Play once with calm best practices to earn Survived With Coffee Intact or Accidental Promotion , then hit Play Again and pick chaotic choices to trigger DNS Email Apocalypse .
9. Share your score: At the end of your run, click Copy Launch Post-Mortem Card to copy your playful survival badge.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Live Incident Feed**
* **Live Launch-Day Survival Meters**
* **5:05 PM — Final Outcome**
* **Active Incident**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **The 40-Megabyte Executive Photo**, **Upload the 42MB file straight to the CMS to move faster**, **Reply **, **The GoDaddy Nameserver Trap**, **Approve the full nameserver wipe to save 3 minutes**, **Legal Discovers the Homepage Headline**, **Keep the 6-word headline punchy and move Legal\**, **Pretend you didn\**, **The Silent Contact Form**, **The Invisible Checkbox**, **DNS Email Apocalypse**, **Limped Into the Weekend**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Restart at 4:15 PM`** · **`Copy Launch Post-Mortem Card`** · **`Play Again (Try Another Ending)`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Scope Creep** | When tiny 'can we also add this real quick?' requests quietly pile up until a project blows past its budget and deadline. | Handling scope politely with clear trade-offs ('yes, if we move X to Phase 2') protects both quality and sanity. |
| **DNS (Domain Name System)** | The internet’s master phonebook—translating human website names (like cgibsonlab.com) into the computer server IP addresses that load the site and deliver email. | One sloppy DNS edit during a website launch can accidentally break company email overnight. |
| **MX Record (Mail Exchanger)** | The DNS record that tells the entire internet which email server (like Google Workspace or Microsoft 365) should receive mail for your domain. | Rule #1 of website launches: NEVER overwrite MX records when moving your web host! |
| **UX (User Experience)** | How effortless, clear, and enjoyable it feels for a real person to actually use a website or tool from start to finish. | Good UX removes friction so people focus on the answer instead of fighting the interface. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/survive-launch-friday/`.
