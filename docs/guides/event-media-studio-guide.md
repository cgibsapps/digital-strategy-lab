# Event Photo Prep & Contrast Studio — Complete Guide & Step-by-Step User Manual

**Track:** Track 04 — Personal Planners & Everyday Utilities  
**Category Tag:** HTML5 Canvas • Under-200KB Prep  
**Live Tool:** `https://cgibsonlab.com/projects/event-media-studio/`  
**Source Folder:** `/projects/event-media-studio/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/event-media-studio))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Crop and compress real photos under 200KB right in your browser, test WCAG overlay text contrast, and write clean alt text without opening Photoshop.

Working browser utility for post-event photography: drop in any campus or gala photo (or test built-in samples) to generate 4 web-ready crops with real <200KB compression, WCAG text-overlay contrast checks, instant JPG downloads, and a structured Drupal Media Upload Block.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Uploading giant 8MB camera photos right after an alumni reception slows down mobile pages, hides white headline text, and leaves out required accessibility descriptions.
* **Why This Approach Works:** Upload any real photo from your device (or test three built-in scenes) to crop four web sizes, compress under 200KB, check text contrast, download ready-to-upload JPGs, and copy Drupal alt-text notes.
* **The Bigger Takeaway:** Unites event photography, hands-on browser coding, web speed, and accessibility in a real tool anyone on staff can use.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/cropsPreview.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/drupalMetadata.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit. |
| `js/components/mediaControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/mediaPresets.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Drupal Hero Banner (16:9), Story Card (4:3), Email Header (600px), Social Square (1:1), Founders Gala Stage). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/utils/canvasProcessor.js` | Calculation, formatting, scoring, or export engine — key functions: `createSyntheticSceneCanvas, relativeLuminance, renderCroppedOutput`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, slugifyFilename, buildDrupalMediaBlock, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Quick Guide, 30-Second Test Drive & Why I Built This)
1. Uploading giant 8MB camera photos right after an alumni reception slows down mobile pages, hides white headline text, and leaves out required accessibility descriptions.
2. Upload any real photo from your device (or test three built-in scenes) to crop four web sizes, compress under 200KB, check text contrast, download ready-to-upload JPGs, and copy Drupal alt-text notes.
3. Unites event photography, hands-on browser coding, web speed, and accessibility in a real tool anyone on staff can use.
4. Photographing campus events is only half the job—getting those photos onto the website, into Mailchimp emails, and onto LinkedIn quickly without slowing down the site or breaking accessibility is where bottlenecks happen.
5. Instead of opening heavy desktop software just to crop four standard sizes, this pure browser tool crops and compresses any photo into all four institutional slots at once, checks whether white hero text passes WCAG AA contrast, and builds the exact alt text and credit block Drupal needs.
6. Load a sample or upload your own photo: The studio opens on a synthetic Founders Gala Stage scene. Switch to Alumni Courtyard Reception or Student Scholars Panel —or click Upload Your Own Photo to process a real image privately in your browser.
7. Dial in web file weight (<200KB): Drag the JPEG Compression Quality slider and watch the exact kilobyte (KB) file size update live on all 4 crops ( Drupal Hero 16:9 , Story Card 4:3 , Email Header 600px , and Social Square 1:1 ).
8. Check hero text legibility: Adjust the Hero Scrim Darkness slider to ensure white text over the photo passes WCAG AA (≥ 4.5:1) , then click Download JPG on any crop to save a real web-optimized file.
9. Export Drupal media metadata: Complete the SEO filename, WCAG alt text, credit, and media-release checkbox at the bottom, then hit Copy Drupal Media Block .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **Why I Built This**
* **Quick 30-Second Test Drive**
* **2. Four Web-Ready Crops (Live Canvas Output)**
* **3. Drupal Media Library Metadata & Release Gate**
* **1. Choose Event Photo & Optimization Settings**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Drupal Hero Banner (16:9)**, **Story Card (4:3)**, **Email Header (600px)**, **Social Square (1:1)**, **Founders Gala Stage**, **founders-gala-2026-keynote**, **Alumni Courtyard Reception**, **homecoming-courtyard-reception-2026**, **Student Scholars Panel**, **first-gen-scholars-panel-2026**

**4. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **JPEG Compression Quality** *(range: 40 to 92)*
* **Hero Scrim Darkness (WCAG)** *(range: 0 to 80)*

**5. Text, Number, Date & Paste Inputs**
* **SEO-Safe Base Filename** (`text` input)
* **Photo Credit / Source** (`text` input)
* **photoUploadInput** (`file` input)
* **Hero Preview Headline** (`text` input)

**6. Toggle Switches & Checkboxes**
Flip these guardrails, filters, or scenario modifiers on/off to see how your results change:
* **Consent Check**

**7. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Drupal Media Block`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **SEO (Search Engine Optimization)** | Making your website easy for Google and other search engines to understand, trust, and show near the top when people search for answers. | Good SEO brings steady, free visitors who are actively looking for what you offer. |
| **WCAG (Web Content Accessibility Guidelines)** | The international rulebook for making websites usable by everyone—including people using screen readers, keyboards, or needing strong color contrast. | Accessible pages aren’t just the right thing to build; they are cleaner, faster, and easier for everyone to read. |
| **Alt Text (Alternative Text)** | A short plain-English description attached to an image so screen readers can describe it aloud to blind or low-vision visitors. | Required for accessible websites and also helps images appear when a slow connection fails to load them. |
| **QA (Quality Assurance)** | Systematically testing a website, email, or app before launch—checking links, mobile screens, dark mode, and forms—so real users don’t hit bugs. | Five minutes of disciplined QA saves hours of frantic post-launch apologies. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?scene=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/event-media-studio/`.
