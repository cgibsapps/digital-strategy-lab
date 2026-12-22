# Sample DNA & Missing Mixtapes — Complete Guide & Step-by-Step User Manual

**Track:** Track 01 — Clear Stories & Everyday Explainers  
**Category Tag:** Music History • Copyright Math  
**Live Tool:** `https://cgibsonlab.com/projects/sample-dna-explainer/`  
**Source Folder:** `/projects/sample-dna-explainer/` ([GitHub](https://github.com/cgibsapps/digital-strategy-lab/tree/main/projects/sample-dna-explainer))  
**Plain-English Tooltips:** Enabled automatically across every static and dynamic screen via `/assets/lab-jargon-tooltips.js`.

---

## 1. What This Project Is (In Plain English)

Trace famous breakbeats from 1969 soul B-sides to modern records, then compare Master Samples vs. Interpolations to see why clearing one loop keeps classic mixtapes off streaming.

Trace famous musical lineage chains from 1960s/70s soul and funk breakbeats into hip-hop, R&B, and electronic classics—then test how Master Sample vs. Interpolation clearances split royalties and keep beloved mixtapes off streaming platforms.

## 2. Why It Works (The Problem, Logic & Takeaway)

* **The Real-World Problem It Solves:** Music fans constantly wonder why iconic mixtapes or classic 1990s tracks are missing from Spotify or sound slightly re-recorded—because music copyright splits every song into two separate legal rights that rarely get explained in plain English.
* **Why This Approach Works:** Explore 5 legendary musical DNA chains, compare Master Sample vs. Interpolation vs. Original Composition side-by-side, and use the interactive Royalty Split Simulator to see how clearing 1–3 samples affects an artist’s actual take-home percentage.
* **The Bigger Takeaway:** Turns notoriously dense intellectual-property and publishing law into an engaging, plain-English cultural explainer anyone can understand in 30 seconds.

## 3. How It Works Under the Hood (Architecture & Capabilities)

**Core Built-In Capabilities:**
* One-click Copy to Clipboard for Slack/email/docs
* Clean `?embed=true` iframe embed mode

**File & Module Structure:**

| File | Role in the Project |
| :--- | :--- |
| `index.html` | Semantic page structure, onboarding framing, walkthrough drawer, and live workspace containers (+ automatic Lab Jargon Tooltips). |
| `js/data/sampleChainsData.js` | Static data & scenario definitions separated cleanly from logic so copy/rules are easy to edit (Presets/data include: The , James Brown , Labi Siffre , The Honey Drippers , Why Classic 2000s Mixtapes Disappear). |
| `js/main.js` | Core state controller—connects user inputs, runs calculations/logic, and re-renders views smoothly. |
| `styles.css` | Scoped visual styling, responsive mobile-first layout, and interactive state styling. |

## 4. Step-by-Step Instructions: How to Use Every Segment & Element

### Quick-Start Walkthrough (How to Give It a Spin & Strategy Context)
1. Music fans constantly wonder why iconic mixtapes or classic 1990s tracks are missing from Spotify or sound slightly re-recorded—because music copyright splits every song into two separate legal rights that rarely get explained in plain English.
2. Explore 5 legendary musical DNA chains, compare Master Sample vs. Interpolation vs. Original Composition side-by-side, and use the interactive Royalty Split Simulator to see how clearing 1–3 samples affects an artist’s actual take-home percentage.
3. Turns notoriously dense intellectual-property and publishing law into an engaging, plain-English cultural explainer anyone can understand in 30 seconds.
4. Every recorded song actually has two separate copyrights : the Master Recording (the actual audio file, usually owned by a label) and the Publishing / Composition (the melody and lyrics, owned by songwriters).
5. Using a 4-second audio clip requires permission and fees from both owners—which is why an artist who re-plays the melody with studio musicians (an Interpolation ) skips the Master fee, and why sample-heavy mixtapes can take a decade to clear for streaming.
6. Trace a famous Sample DNA chain: Click any lineage pill—like The “Amen Break” (1969) , James Brown “Funky Drummer” (1970) , or Labi Siffre “I Got The...” (1975) —to follow how one 6-second groove shaped decades of genres.
7. Compare Master Sample vs. Interpolation: Read the plain-English legal decoder showing which copyright owners have to say “yes” for each approach.
8. Test the Clearance Royalty Simulator: Toggle Direct Audio Sample vs. Re-Played Interpolation and slide Number of Samples in Track (1 to 3) to see how fast the new artist’s royalty share shrinks (and why mixtapes get blocked).
9. Share the explainer: Click Copy Sample DNA Summary to share the lineage and clearance math.

### Segment-by-Segment & Element Guide

**1. Top Navigation Bar & Onboarding Framing**
* Use **← Back to Digital Strategy Lab** in the top-left corner to return to the main `cgibsonlab.com` hub anytime.
* Scan the three-card framing strip (**The Problem / How It Works / Leadership Takeaway**) and open the collapsible **Walkthrough** `<details>` drawer if you want a 30-second orientation before diving in.

**2. Main Workspace Segments on Screen**
As you move top-to-bottom (or across panels), the interactive workspace is organized into these live segments:
* **How This Started**
* **Quick Way to Test It**
* **1. Trace Famous Sample DNA Across Decades**
* **2. Sample Clearance & Royalty Split Simulator**

**3. Built-In Scenarios, Presets & Reference Datasets**
Start fast by selecting from the pre-loaded options baked into this tool (then customize with your own numbers or text):
* **The **, **James Brown **, **Labi Siffre **, **The Honey Drippers **, **Why Classic 2000s Mixtapes Disappear**

**4. Dropdown Menus**
* **How the Audio Is Used:** Choose the category or baseline that matches your situation *(options include: Direct Audio Sample (Needs Master + Publishing), Interpolation / Studio Replay (Publishing Only), 100% Original Composition (No Samples))*.
* **Number of Samples in Track:** Choose the category or baseline that matches your situation *(options include: 1 Sample / Loop, 2 Layered Samples, 3+ Dense Mixtape Samples)*.
* **How Recognizable Is It?:** Choose the category or baseline that matches your situation *(options include: Subtle Drum Chop / Background Texture, Main Vocal Hook / Recognizable Melody)*.

**5. Action, Calculation & Export Buttons**
Use these controls to run checks, add/remove custom rows, reset defaults, copy formatted summaries, or download files:
* **`Copy Sample DNA Summary`**

## 5. Key Jargon Decoded (Live Hover/Tap Tooltips Inside This Tool)

Every specialized term below is automatically underlined with a dotted accent inside the live tool—hover (desktop) or tap (mobile) any of them for a quick plain-English explanation:

| Term | Plain-English Meaning | Why It Matters |
| :--- | :--- | :--- |
| **Master Rights (Sound Recording)** | Ownership of the actual recorded audio track you hear (usually owned by a record label or an independent artist)—separate from the underlying written lyrics and melody ('publishing'). | This is why Taylor Swift re-recorded her albums: owning the publishing let her record brand-new masters. |
| **Interpolation vs. Sample** | A 'sample' lifts a piece of the original audio recording (requiring two licenses: master + publishing). An 'interpolation' re-records or re-sings the melody from scratch (requiring only publishing clearance). | Often much cheaper to clear legally than sampling the original track. |

## 6. Tips, URL Parameters & Local Preview

* **Supported URL Parameters:** `?embed=...` *(for example, append `?embed=true` for a clean chromeless iframe view)*.
* **Local Preview:** From your `digital-strategy-lab/` folder run `python3 -m http.server 8000` and open `http://localhost:8000/projects/sample-dna-explainer/`.
