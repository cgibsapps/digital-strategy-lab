# Indie Signal & Scout — Complete Guide & Step-by-Step User Manual

**Track:** Track 03 — Smart Matchers & Discovery Guides  
**Category Tag:** Live Edge APIs • 135+ Labels  
**Live Tool:** `https://cgibsonlab.com/projects/indie-signal/`  
**Source Folder:** `/projects/indie-signal/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/indie-signal))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Drop in your favorite artists to discover underground bands via ListenBrainz and MusicBrainz, complete with transparent major-label backing detection and 30-second previews.

A dual-lens music discovery and market-intelligence prototype pairing multi-seed recommendations with 4-tier major-label backing detection, logarithmic nicheness scoring, and top-track previews.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Streaming algorithms obscure corporate label backing behind opaque playlists—making it hard for listeners to support independent artists and for A&R scouts to spot under-marketed organic momentum.
* **Why This Approach Works:** Input up to 10 seed artists or verified songs, run overlap-weighted discovery via ListenBrainz and MusicBrainz, audit recent releases across 135+ major imprints and distributors, and switch between Listener and A&R Scout lenses.
* **The Bigger Takeaway:** Demonstrates multi-persona product architecture, transparent scoring methodologies, and rate-limited serverless orchestration built entirely on $0 open-data APIs.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* Live open-data / API requests: /api/music, https://bandcamp.com, https://itunes.apple.com, https://music.apple.com
* Custom SVG / Canvas live visual rendering
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/components/artistCards.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/resultsToolbar.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/components/seedControls.js` | Dedicated UI rendering module for an interactive section, panel, or visual display. |
| `js/data/majorLabels.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: The Orchard, AWAL, RED Distribution, Sony RED, Sony Music Distribution). |
| `js/data/sampleProfiles.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: Indie Folk & Roots, Big Thief, Fleet Foxes, Waxahatchee, Phoebe Bridgers). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `js/services/musicApi.js` | Calculation, formatting, scoring, or export engine — key functions: `sleep, normalizeArtistKey, matchesArtistName, fetchJsonCached, fetchMusicBrainzPaced, fetchItunesJsonp`. |
| `js/utils/helpers.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeHtml, normalizeTitle, buildTrackLinks, getFallbackAvatarSvg, buildListenerExportText, buildScoutBriefText`. |
| `js/utils/scoring.js` | Calculation, formatting, scoring, or export engine — key functions: `escapeRegex, matchesTerm, classifyArtistBacking, calculateNichenessScore, evaluateScoutSignal`. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (Backstory, 30-Second Tour & Context)
1. Streaming algorithms obscure corporate label backing behind opaque playlists—making it hard for listeners to support independent artists and for A&R scouts to spot under-marketed organic momentum.
2. Input up to 10 seed artists or verified songs, run overlap-weighted discovery via ListenBrainz and MusicBrainz, audit recent releases across 135+ major imprints and distributors, and switch between Listener and A&R Scout lenses.
3. Demonstrates multi-persona product architecture, transparent scoring methodologies, and rate-limited serverless orchestration built entirely on $0 open-data APIs.
4. Music recommendation feeds rarely tell you whether an emerging artist is truly independent or backed by one of the Big Three label groups (Universal, Sony, or Warner). Listeners wanting to support independent musicians and A&R teams scouting organic traction both need clear, verifiable market signals.
5. This tool stitches together live open data from MusicBrainz, ListenBrainz, and iTunes through a Cloudflare Pages edge proxy—delivering overlap-weighted discovery, auditable label receipts, and a calibrated 0–100 Nicheness Score with zero paid API keys.
6. Load a taste profile or add seeds: Click one of the 3 sample profiles ( Indie Folk & Roots , Left-Field Electronic , or Alt-R&B & Neo-Soul ), or toggle Artist | Song to search and verify up to 10 seeds.
7. Dial in your Nicheness floor: Leave the Minimum Nicheness Score at 0+ for a full mix, or jump to 25+ (Skip Mainstream) or 50+ (Cult & Rising) before clicking Discover Artists to pull deeper matches with 30-second previews and Spotify/YouTube links.
8. Verify backing receipts & filter: Expand Inspect Label Receipt on any card to inspect the 3–5 most recent official releases audited, or click Indie & Unsigned Only above the results.
9. Flip the strategic lens & export: Switch between Indie Listener Lens and A&R / Growth Scout Lens , then click Copy Discovery List (includes Bandcamp links) or Copy Scouting Brief .

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **The Orchard**, **AWAL**, **RED Distribution**, **Sony RED**, **Sony Music Distribution**, **Alternative Distribution Alliance**, **ADA**, **WEA**, **Warner-Elektra-Atlantic**, **Virgin Music Group**, **Virgin Music**, **Ingrooves**

**3. Interactive Sliders (Real-Time Sensitivity Controls)**
Drag any slider left or right to watch every metric, verdict, and visual update live:
* **Minimum Nicheness Score** *(range: 0 to 90)*

**4. Text, Number, Date & Paste Inputs**
* **Add Seed Artists or Songs (/10)** (`text` input)

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Indie Listener Lens`** · **`A&R / Growth Scout Lens`** · **`All Backing Tiers (Natural Mix)`** · **`Indie & Unsigned Only`** · **`Artist`** · **`Song (Verify Artist)`** · **`Clear All`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **API (Application Programming Interface)** | A structured digital waiter that lets one app safely request live data (like weather, sports scores, or stock quotes) from another server. | Lets lightweight static web tools pull live real-world data without maintaining giant databases. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...`, `?lens=...`, `?minNiche=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/indie-signal/`.
