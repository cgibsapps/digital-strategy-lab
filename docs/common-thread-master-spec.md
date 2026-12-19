# Common Thread : 4-Project Master Spec

- **Project Name:** Common Thread *(Working Title)*
- **Owner:** Christian Gibson (`cgibsonlab.com` / `digital-strategy-lab`)
- **Launch Market:** Washington, DC
- **Date Updated:** December 19, 2026
- **Architecture Pattern:** 4-Project Lab Series (*Strategy Blueprint → Interactive Simulator → Live DC Pilot Companion → Real-Feel Interactive Web App*)
- **Homepage Track:** **Track 07 : Social Connection & Human-Centered Experiments** (`data-track-key="social-connection"`, `data-focus="social"`, accent `#263b5e`) + Curated Pack `/common-thread` (`/?pack=common-thread`)
- **Unified Visual System (Synced Across All 4 Parts via `localStorage` + `?theme=`):**
  - **The Loom & Stitch (`?theme=loom`, default):** Tactile textile craft : Unbleached Cotton (`#FAF8F4`) woven canvas, Indigo Denim (`#263B5E`), Ochre Stitch (`#D99A2E`), Loom Teal (`#2A6B62`), Berry Thread (`#A64253`), *Newsreader + DM Sans + IBM Plex Mono*.
  - **Golden Hour Patio (`?theme=golden`):** Daylight-to-twilight DC patio warmth : Apricot Mist (`#FFF5EB`), Plum Dusk (`#4A2E4B`), Sunset Rose (`#D64F6C`), Honey Glow (`#E8A333`), *Outfit + Plus Jakarta Sans + IBM Plex Mono*.

---

## 1. Product Vision & Locked Mechanics

**Common Thread** is a photo-blind, soft-75% compatibility-clustered IRL speed-dating pool with a built-in low-pressure neighborhood activity afterward:starting as a curated, ticketed Thursday-night series in Washington, DC.

- **Room Size & Clustering:** 16 seats standard (8 rounds × 6 min) or 24 seats DC max (12 rounds × 5 min), clustered with a soft 75% compatibility target using balanced, anti-steering everyday trade-off questions.
- **Peer-Blind, Platform-Verified Trust Ladder:** SMS + 21+ gate, vault-only solo face photo + 3-second active liveness check (auto EXIF/GPS strip & frame purge, hidden from peers until walk-in), host door check-in, and vetted public DC venues with discreet in-app host support.
- **Three-Stage Event Arc:**
  1. **Wed 6 PM Day-Before Tease:** Real DC venue + 3 lighthearted anonymized pool facts (zero memorization homework, zero mystery-alley stress).
  2. **Thu 7 PM Live 1-on-1 Rounds:** Match scores stay hidden; phone cards show **3 app-curated bonding points** tailored to each pair's shared answers + optional private 1-line memory note.
  3. **Thu 8:15 PM Group Activity & Mystery Clue Deck:** Pre-arranged neighborhood activity (trivia, board games, wine & vinyl) with unlocked match/mismatch mystery clue cards as an effortless social icebreaker.
- **Fri 9 AM Follow-Through:** Private double-opt-in **Spark / Friend / Pass** votes; mutual Sparks unlock a **72-hour expiring chat** pre-loaded with a tailored DC date spot, and mutual Friends can opt into a Saturday coffee walk pod.

---

## 2. The 4-Project Lab Series (`cgibsonlab.com` : 74 Tools Across 7 Tracks)

| # | Project | Slug | Role & Privacy Boundary |
| :--- | :--- | :--- | :--- |
| **1** | **Product & Economics Blueprint** | `/projects/common-thread-blueprint/` | Category teardown, 5-stage wireframe, 4-layer trust ladder, live DC pilot unit-economics calculator : fully styled in Loom & Stitch + Golden Hour Patio (zero PII). |
| **2** | **Compatibility Pool Simulator** | `/projects/common-thread-simulator/` | 10-question forced-choice quiz, vault preview, theme-aware Random vs. Soft-75% DC clustering histogram, live 3-point card & reveal simulator (zero PII). |
| **3** | **Live DC Pilot Companion MVP** | `/projects/common-thread-pilot/` | Operational host & attendee test-night companion (`localStorage` sandbox + `docs/pilot-d1-schema.sql`) styled natively in both themes. |
| **4** | **Interactive Web App Prototype** | `/projects/common-thread-app/` (Pure App: `?app=true&theme=loom\|golden`) | Send-to-a-friend real-feel consumer web app with synced 2-Theme Studio & side-by-side comparison, theme-native Thursday planner, 14-question anti-steering match quiz (lifestyle, kids, partner personality, past dating lessons, why you're single, work life, politics, outdoors/nature, sports, music, and a 4-painting visual art pick), live camera/photo verification vault, boarding pass + QR door check-in, evening round cards + timer + memory notes, discreet host safety sheet, mystery clue game, and Friday 9 AM reveal + working 72h DC date chat. |
