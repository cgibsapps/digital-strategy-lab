# AEO/GEO & Plain-Language Grader — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** AI Search • Readability • WCAG  
**Live Tool:** `https://cgibsonlab.com/projects/aeo-grader/`  
**Source Folder:** `/projects/aeo-grader/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/aeo-grader))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Paste any draft to check reading grade, structure, AI answer readiness, and accessibility basics in seconds. Built to make pre-publish editorial QA fast and painless.

Instant editorial pre-flight check grading drafts for AI Answer Engine readiness, plain-language clarity, and WCAG copy hygiene.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Organic discovery is shifting toward AI-generated answers, yet mission-driven teams still publish dense, jargon-heavy copy that fails both human readers and search crawlers.
* **Why This Approach Works:** Paste any draft (plain text or Markdown) or load one of the three realistic samples below to run instant heuristic checks across structure, readability, and accessibility.
* **The Bigger Takeaway:** This mirrors the pre-publication QA rubric I integrate into CMS workflows and editorial style guides so cross-functional teams ship accessible, discoverable copy consistently.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `app.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Organic discovery is shifting toward AI-generated answers, yet mission-driven teams still publish dense, jargon-heavy copy that fails both human readers and search crawlers.
2. Paste any draft (plain text or Markdown) or load one of the three realistic samples below to run instant heuristic checks across structure, readability, and accessibility.
3. This mirrors the pre-publication QA rubric I integrate into CMS workflows and editorial style guides so cross-functional teams ship accessible, discoverable copy consistently.
4. Great research and policy work often gets buried because it is written like an academic paper instead of how real people actually search and read. When a page hides its main point under walls of jargon, passive verbs, or vague “click here” links, both human readers and AI answer engines skip right past it.
5. This grader gives writers and editors an instant, objective check before hitting publish—catching readability friction, missing structure, and accessibility issues while a draft is still easy to fix.
6. Inspect the default Policy Brief: The editor opens on a dense, jargon-heavy draft scoring 21 / 100 . Check the right-hand scorecard to see what drags it down: a Grade 17+ reading level, passive phrasing, unexplained acronyms, and vague links.
7. Compare a clean rewrite: Click Public Guide (Strong) above the text box. Notice how breaking the copy into question-based headings, bulleted steps, and plain language jumps the score to 98 / 100 .
8. Test your own copy: Paste any paragraph from a real newsletter, landing page, or press release into the editor and hit Run Editorial Audit to see which fixes move the needle fastest.
9. Grab the checklist: Click Copy QA Summary to copy an itemized fix list you can drop straight into a Google Doc or project ticket for a writer.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **1. Draft Input**
* **2. Readiness Scorecard**
* **Actionable Editorial Checklist**

**3. Text, Number, Date & Paste Inputs**
* Input field: *"Paste a web page draft, blog intro, policy summary, or fundraising email here..."*

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Clear`** · **`Policy Brief (Dense)`** · **`Fundraising Appeal`** · **`Public Guide (Strong)`** · **`Run Editorial Audit`** · **`Copy QA Summary`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **AEO (Answer Engine Optimization)** | Writing web pages with clear, direct answers up front so AI tools (like ChatGPT, Perplexity, and Google AI Overviews) can quote you accurately. | People increasingly read the AI summary instead of clicking 10 blue links—clear structure gets your work cited. |
| **GEO (Generative Engine Optimization)** | Structuring facts, tables, and credible sources on a page so generative AI search engines trust and include your content in synthesized answers. | Pairs plain-English writing with concrete specifics so AI models choose your page over generic fluff. |
| **WCAG (Web Content Accessibility Guidelines)** | The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast. | Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read. |
| **CMS (Content Management System)** | The dashboard software (like WordPress, Webflow, or Drupal) that lets non-coders edit text, upload photos, and publish pages on a website. | Picking the right CMS prevents editors from needing a developer just to fix a typo. |
| **QA (Quality Assurance)** | Systematically testing a website, email, or app before launch—checking links, mobile screens, dark mode, and forms—so real users don’t hit bugs. | Five minutes of disciplined QA saves hours of frantic post-launch apologies. |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/aeo-grader/`.
