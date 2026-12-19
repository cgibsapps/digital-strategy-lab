# Common Thread — 4-Project Master Spec

- **Project Name:** Common Thread *(Working Title)*
- **Owner:** Christian Gibson (`cgibsonlab.com` / `digital-strategy-lab`)
- **Launch Market:** Washington, DC
- **Date Locked:** December 19, 2026
- **Architecture Pattern:** 4-Project Lab Series (*Strategy Blueprint → Interactive Simulator → Live DC Pilot Companion → Interactive Consumer Web App*)

---

## 1. Product Vision & Core Thesis

**Common Thread** is a photo-blind, compatibility-clustered IRL speed-dating pool with a built-in, low-pressure group activity afterward—starting as a curated, ticketed Thursday-night event series in Washington, DC.

### What Makes It Different
- **No Swipe Fatigue, No Texting Limbo:** Skips profile-scrolling and pen-pal messaging completely. Attendees answer honest, balanced questions ahead of time and meet compatible people face-to-face.
- **Photo-Blind to Peers, Verified by Platform:** Attendees never see photos or compatibility scores beforehand—eliminating snap appearance bias while protecting safety behind the scenes.
- **Warm, Down-to-Earth Tone (Anti-222 Mystery):** Unlike secretive social clubs that rely on dark aesthetics and cryptic exclusivity, Common Thread is sunlit, transparent, and neighborly—like a great night hosted by a thoughtful friend in Adams Morgan or Dupont Circle.
- **Romance-Forward, Never Boxed In:** Primarily built for romantic connection, while welcoming people who are curious, testing the waters, or open to new friendships—handled honestly through next-morning **Spark / Friend / Pass** private selections.

---

## 2. Locked Product Mechanics

### A. Pool Size & Soft Compatibility Clustering
- **Standard Room:** 16 attendees (8 one-on-one rounds, 6 minutes each).
- **Large City Ceiling (DC):** 24 attendees (12 rounds max, 5 minutes each) to avoid dating choice overload and the "rejection mind-set" drop-off documented past ~12 options.
- **Soft 75% Compatibility Target:** Optimizes for the **highest-compatibility cluster available** from the waitlist (targeting >=75% room average across weighted lifestyle, conversation, social battery, planning, and curiosity dimensions) without stranding signups when strict floors aren't mathematically feasible.
- **Anti-Steering Question Design:** Uses balanced, forced-choice everyday trade-off prompts (no Likert "Strongly Agree" scales, no obvious "hero" or "lazy" answers, Fisher-Yates shuffled options).

### B. Three-Stage Event Arc (Zero Mechanic Collision)
1. **Pre-Event Tease (Day Before):** Send 2–3 lighthearted, anonymized pool-wide highlights (*"Tonight's room includes two marathoners, three people who hate cilantro, and someone who once lived on a boat"*) to build excitement without memorization homework.
2. **Live 1-on-1 Rounds (Hero Mechanic — 3 Curated Bonding Points):** Compatibility scores stay hidden. When two people sit across from each other, their phone cards display **3 app-curated bonding points** drawn from their shared answers so conversation skips straight past "So, what do you do?"
3. **Post-Date Group Activity (Mystery Clue Payoff):** After the rounds wrap, everyone flows into a pre-arranged, low-pressure group activity (neighborhood trivia, board-game lounge, casual wine-bar mingle). Here, the app unlocks **anonymous match/mismatch clue cards** as an optional social game—giving introverts an effortless excuse to re-approach someone they clicked with.

### C. Research-Backed Post-Event Follow-Through
- **Private Mutual Double-Opt-In:** Removes live rejection anxiety and preserves selective mutual interest.
- **Next-Morning 12–24 Hour Voting Window:** Attendees choose **Spark**, **Friend**, or **Pass** the next morning, letting both the 1-on-1 rounds and the relaxed group hang sink in.
- **Anti-Drop-Off Bridge:** Mutual **Spark** matches unlock a **72-hour expiring chat** pre-loaded with one concrete local DC spot tailored to their shared preferences (plus optional photo unlock as a memory aid). Mutual **Friend** overlaps can opt into a follow-up small-group DC outing.

### D. Peer-Blind, Platform-Verified Trust Ladder
1. **Phone & Age Gate:** SMS verification + real day-to-day name + age verification (21+ for bar venues) enforcing one-person-one-account.
2. **Vault-Only Solo Photo + Active Liveness Check:** One clear, unfiltered solo face photo matched against a brief live video-selfie prompt (head turn / gesture) to block bots, catfishing, and deepfakes—stored strictly in a private verification vault invisible to peers.
3. **Host Door Check-In & Optional ID Layer:** Host matches the attendee's private vault photo at the door so no stand-ins enter; commercial scale adds third-party government ID + face match (zero raw IDs stored on app servers).
4. **Privacy & Data Hygiene:** Automatic EXIF/GPS stripping on upload, strict auto-purge windows for liveness frames, and honest safety framing (verification confirms identity and accountability—paired with vetted public DC venues, paid tickets to cut flaking, and confidential human-enforced reporting).

### E. Go-To-Market Logistics (Washington, DC Pilot)
- **Model:** Curated, per-event ticketed service ($35–$45/ticket) in one city (DC) before ever considering a self-serve host kit.
- **Venues:** Off-peak Tuesday–Thursday nights in private/semi-private corners of neighborhood DC bars, wine bars, or book-cafes.

---

## 3. Visual System ("Neighborhood Warmth")

Layered cleanly on top of root `/styles.css`:
- **Warm Linen Canvas:** `#FAF7F2`
- **Paper Card Surface:** `#FFFFFF` with Sand Border `#E7DDD0`
- **Primary Terracotta Coral:** `#D95D39` (hover `#BF4A28`, tint `#FDF1EC`)
- **Grounded Sage Green:** `#2E6F5E` (tint `#EBF5F1` — verification, compatibility, Friend tier)
- **Honey Marigold:** `#E8A838` (tint `#FEF7E6` — Spark tier, mystery clues, playful callouts)
- **Warm Espresso Ink:** `#241E1B` (muted `#645852`)
- **Typography:** System humanist sans + editorial serif display accents (`Georgia, "Iowan Old Style", serif`) — zero external CDN dependency, WCAG 2.1 AA contrast.

---

## 4. The 4-Project Lab Series (`cgibsonlab.com`)

| # | Project | Slug | Privacy Boundary | Core Audience |
| :--- | :--- | :--- | :--- | :--- |
| **1** | Common Thread — Product & Economics Blueprint | `/projects/common-thread-blueprint/` | 100% static client-side, zero PII | Product & strategy leaders, founders, curious visitors |
| **2** | Common Thread — Compatibility Pool Simulator | `/projects/common-thread-simulator/` | 100% static client-side, zero PII | Interactive UX & matching-math explorers |
| **3** | Common Thread — Live DC Pilot Companion MVP | `/projects/common-thread-pilot/` | Local browser sandbox (`localStorage`) + production D1 schema | Live DC test-night hosts & beta attendees |
| **4** | Common Thread — Interactive Web App Prototype | `/projects/common-thread-app/` (`?app=true` pure mode) | 100% client-side (`localStorage` + local camera/photo only, zero upload) | Friends, beta testers & partners testing the real consumer feel |

Every project includes:
- Modular ES architecture (`index.html`, `styles.css`, `js/main.js`, `js/data/`, `js/services/`, `js/components/`, `js/utils/helpers.js`)
- Cloudflare-safe root-relative paths (`/styles.css`, `/projects/<slug>/...`, `/`)
- Framing Triad (`section.framing-grid`: The Problem / How It Works / The Leadership Takeaway)
- Plain-English Onboarding (`section.panel.guide-panel` with `.guide-grid`: *Why This Exists* + *Try This 30-Second Walkthrough*)
- Series Trilogy Pill Bar linking all 3 projects
- Clean `?embed=true` iframe mode & URL deep-linking
- One-click actionable exports (Copy Brief / Copy Summary / Download JSON)

---

## 5. Site-Wide Integration & Track 07 Architecture (`cgibsonlab.com`)

- **Locked Category Decision — Track 07: Social Connection & Human-Centered Experiments** (`data-focus="social"`):
  - Houses all three **Common Thread** projects together as one cohesive trilogy (*Strategy Blueprint → Interactive Simulator → Live DC Pilot Companion*).
  - Creates the ready-made homepage track for **Life Compass Lab** when it launches in January 2027.
- **Root Site Updates (Handled Safely by `site-updates/patch-site.py`):**
  - `index.html`: Updates prototype totals (`70 → 74`) and track counts (`6 tracks → 7 tracks`), adds the **Social & Human Experiments** pill (`data-focus="social"`) to the filter bar, and inserts the **Track 07** section (`data-track="social"`) with all 4 cards after Track 06.
  - `hub.js`: Registers the `social` focus view, updates total counts (`70 → 74`, `6 → 7 tracks`), and adds the `?pack=common-thread` curated trilogy showcase link.
  - `README.md`: Adds the Track 07 documentation block and links to the master spec and all 4 tools.
