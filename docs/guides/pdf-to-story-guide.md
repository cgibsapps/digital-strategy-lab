# “PDF-to-Story” Briefing Converter — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** Local .PDF Reader • HTML/MD Export  
**Live Tool:** `https://cgibsonlab.com/projects/pdf-to-story/`  
**Source Folder:** `/projects/pdf-to-story/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/pdf-to-story))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Drop any real PDF right in your browser to see its actual pages next to a clean web briefing. Automatically skips broken fonts and Form 10-K boilerplate, pulls key stats into charts, and exports HTML or Markdown.

Drop any real .pdf or .txt report (processed 100% locally in your browser with zero uploads) or explore the Washington, DC urban tree canopy demo—comparing the actual static PDF pages side-by-side against an audience-first interactive web briefing.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Think tanks, conservation nonprofits, and organizations invest months into vital research—only to trap it inside dense static PDFs that fail mobile readers, screen readers, and search engines.
* **Why This Approach Works:** Upload any real PDF or paste report text (powered by client-side pdf.js ) to view the actual PDF pages on the left while automatically filtering garbled fonts and regulatory boilerplate to build interactive chapter cards, Chart.js visuals, and downloadable HTML/Markdown on the right.
* **The Bigger Takeaway:** Shows stakeholders side-by-side how editorial strategy and front-end engineering transform static white papers into accessible, scannable web briefings—with zero server uploads or privacy risk.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Interactive Chart.js live visualization
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/chartPanel.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/pdfView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/storyView.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/canopyData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Tree Canopy (%), Summer Heat (+°F), Paved Surface (%), The 40% Canopy Goal, Where the Shade Gap Hits Hardest). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/customReportParser.js` | Calculation, formatting, scoring, or export engine — key functions: `isGarbledText, stripControlChars, isRegulatoryBoilerplate, isRunningHeaderOrFooter, reconstructPageLines, isTitleCaseHeading`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildBriefingSummary, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Test Drive & Behind-the-Scenes Notes)
1. Think tanks, conservation nonprofits, and organizations invest months into vital research—only to trap it inside dense static PDFs that fail mobile readers, screen readers, and search engines.
2. Upload any real PDF or paste report text (powered by client-side pdf.js ) to view the actual PDF pages on the left while automatically filtering garbled fonts and regulatory boilerplate to build interactive chapter cards, Chart.js visuals, and downloadable HTML/Markdown on the right.
3. Shows stakeholders side-by-side how editorial strategy and front-end engineering transform static white papers into accessible, scannable web briefings—with zero server uploads or privacy risk.
4. Most people will never pinch-and-zoom through a 20-page (or 130-page) research PDF on their phone—and even fewer will dig past legal filings or appendices to find the headline numbers that affect their community.
5. This unified workspace puts either the Washington, DC canopy demo or your own uploaded PDF side-by-side in one view: flip through the real PDF pages on the left while exploring distilled interactive chapter cards, extracted charts, and WCAG data tables on the right.
6. Explore the built-in DC demo or drop your own PDF: Start in Side-by-Side Compare mode on the DC Canopy demo, or click Upload Your Own .PDF / Paste Report to drop any real .pdf / .txt file locally in your browser.
7. Flip real PDF pages on the left: Use the Prev / Next and page-jump controls inside the left-hand PDF viewer to inspect the original static layout (and see how many garbled or Form 10-K boilerplate pages were auto-filtered).
8. Click interactive chapter cards & charts on the right: Step through the distilled Story Chapters , inspect auto-extracted Chart.js visuals, and click Show Accessible Data Table (WCAG) to verify screen-reader data parity.
9. Switch views & export: Toggle Traditional PDF , Side-by-Side Compare , or Audience-First Briefing , then hit Download Briefing HTML , Download Markdown (.md) , or Copy Briefing Summary .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Document Source: DC Canopy Demo or Your Own Real .PDF / Report**
* **Traditional 20-Page Research PDF**
* **Audience-First Interactive Briefing**
* **Closing DC’s 30-Point Neighborhood Shade Divide**
* **1. Interactive Story Chapters (Click to Sync Chart)**
* **2. Plain-Language Takeaways**
* **3. Turn Research Into Action**
* **1. Interactive Story Chapters (Click Any Chapter)**
* **3. Publish & Share Your Web Briefing**

**3. Mode, Tab & Preset Switchers**
Click any of these view/preset buttons to instantly switch modes or load realistic sample scenarios without refreshing the page:
* `Traditional 20-Page PDF` · `Side-by-Side Compare` · `Audience-First Briefing`

**4. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Tree Canopy (%)**, **Summer Heat (+°F)**, **Paved Surface (%)**, **The 40% Canopy Goal**, **Where the Shade Gap Hits Hardest**, **The Summer Heat Penalty**, **Pavement & Stormwater Runoff**, **4.3 Cross-Ward Imperviousness and Surface Temperature Covariance**, **DC Resident**, **Local Policymaker**, **Community Partner**

**5. Text, Number, Date & Paste Inputs**
* **pdfFileInput** (`file` input)
* **Report Title** (`text` input) — e.g. *"e.g. 2026 Annual Impact Report"*
* **Jump to page number** (`number` input)

**6. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`DC Canopy Demo`** · **`Upload Your Own .PDF / Paste Report`** · **`Change File / Edit Text`** · **`Convert to Side-by-Side Briefing`** · **`Try Sample Policy Text`** · **`Copy Briefing Summary`** · **`p.`** · **`← Prev`** · **`= totalPages ? 'disabled' : ''}>Next →`** · **`All 8 Wards`** · **`Priority Heat Wards`** · **`High-Canopy Wards`** · **`Download Briefing HTML`** · **`Download Markdown (.md)`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **WCAG (Web Content Accessibility Guidelines)** | The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast. | Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/pdf-to-story/`.
