# The Indie Liner-Notes Listening Room — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** Record Shop Energy • Live Previews  
**Live Tool:** `https://cgibsonlab.com/projects/indie-listening-room/`  
**Source Folder:** `/projects/indie-listening-room/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/indie-listening-room))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Browse hand-picked indie records with staff-pick liner notes, genre moods, and instant 30-second audio previews built to feel like flipping bins at a local record store.

Cozy record-shop staff picks powered by the lab’s open music API: pick what you are doing right now and your energy level to pull an independent album pick with human liner notes, playable 30-second previews, and direct Bandcamp links.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Algorithmic mood playlists flatten great independent records into anonymous background wallpaper—stripping away the stories, scenes, and human curation that make music stick.
* **Why This Approach Works:** Choose your current moment and energy level (or hit Give Me Something Weird), read 3 sentences of honest liner notes, sample a live 30-second audio preview via our Cloudflare music proxy, and copy a music-rec text.
* **The Bigger Takeaway:** Reuses existing serverless infrastructure (/api/music) for a second playful product while demonstrating editorial taste, cultural curiosity, and graceful API fallbacks.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Live open-data / API requests: /api/music, https://bandcamp.com, https://itunes.apple.com, https://music.apple.com
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/roomControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/turntableCard.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/cratePicks.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Deep-Focus Coding, Sunday Morning Coffee, Cooking Dinner, Long Metro Ride, Any Energy). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/previewService.js` | Calculation, formatting, scoring, or export engine — key functions: `fetchItunesJsonp, cleanup, lookupLivePreview`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, buildPlatformLinks, buildStaffPickExport, copyToClipboard`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How It Works, Fast Walkthrough & Strategy Notes)
1. Algorithmic mood playlists flatten great independent records into anonymous background wallpaper—stripping away the stories, scenes, and human curation that make music stick.
2. Choose your current moment and energy level (or hit Give Me Something Weird), read 3 sentences of honest liner notes, sample a live 30-second audio preview via our Cloudflare music proxy, and copy a music-rec text.
3. Reuses existing serverless infrastructure (/api/music) for a second playful product while demonstrating editorial taste, cultural curiosity, and graceful API fallbacks.
4. One of the best parts of walking into a good independent record shop is reading the tiny handwritten staff-pick index card taped under an album you would never have discovered on Spotify’s autoplay.
5. This listening room recreates that feeling online—pairing human-written liner notes with live 30-second audio previews pulled through the same free /api/music edge function built for Indie Signal & Scout .
6. Match your current moment: Start on Deep-Focus Coding , or click Sunday Morning Coffee , Cooking Dinner , or Long Metro Ride .
7. Dial the energy level: Switch between Low & Warm , Mid-Tempo Groove , and High Energy —or click Give Me Something Weird to jump straight to left-field gems.
8. Sample a 30-second preview: Click Play 30s Preview on the live track card to hear the pick right inside your browser (with direct Bandcamp, Spotify, YouTube, and Apple Music links right underneath).
9. Pass the record along: Hit Copy Staff-Pick Card to share the album and liner notes with a friend.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **The Backstory**
* **How to Try It Out (30 Seconds)**
* **1. Set the Room Vibe**
* **2. Now Spinning — Staff Pick Card**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **Deep-Focus Coding**, **Sunday Morning Coffee**, **Cooking Dinner**, **Long Metro Ride**, **Any Energy**, **Low & Warm**, **Mid-Tempo Groove**, **High Energy**, **Night Time Stories / Dead Oceans (Indie)**, **Ninja Tune (Independent)**, **Warp Records (Independent)**, **4AD (Beggars Group / Independent)**

**4. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Give Me Something Weird`** · **`Loading 30s Preview...`** · **`Copy Staff-Pick Card`** · **`Pull Another Record`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?activity=...`, `?embed=...`, `?energy=...`, `?weird=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/indie-listening-room/`.
