# Red-Handed — Drop-In Install & 3-Minute Free Cloudflare Setup

## 1. Extract Into Your `digital-strategy-lab` Repo

```bash
cd /Users/christian_gibs/Documents/Projects/digital-strategy-lab
unzip -o ~/Downloads/red-handed-v1.0-package.zip
```

## 2. Test Locally Right Away (Zero Setup Required)

```bash
python3 -m http.server 8000
# Open http://localhost:8000/projects/red-handed/
```

When running locally without Cloudflare Pages, Red-Handed automatically uses its **Deterministic Engine** + **Offline Self-Contained Compressed URL-Hash Links (`#d=` / `#b=`)** and generates scannable SVG QR codes immediately.

---

## 3. Enable Path B on Cloudflare Pages ($0/Month · 3 Minutes)

Your `digital-strategy-lab` Cloudflare Pages project already has the **`AI` (Workers AI)** binding attached. You only need to add **one free KV namespace**:

1. Open **Cloudflare Dashboard → Storage & Databases → KV → Create a namespace**.
2. Name it: `RED_HANDED_KV`
3. Go to **Workers & Pages → `digital-strategy-lab` → Settings → Bindings → Add → KV namespace**:
   * **Variable name:** `RED_HANDED_KV`
   * **KV namespace:** `RED_HANDED_KV`
4. Confirm **`AI`** (Workers AI) is present in that same Bindings list (no API keys, no credit card needed).
5. Push to GitHub:

```bash
git add projects/red-handed functions/api/red-handed-dossier.js functions/api/red-handed-prose.js docs/guides/red-handed-guide.md docs/blueprints/red-handed.json
git commit -m "Add Red-Handed: 4-20 player emergent murder mystery maker with 20 themes, KV 24h links, and Workers AI prose polish"
git push origin main
```

6. **Verify live bindings (~30 seconds after deploy):**
   Visit `https://cgibsonlab.com/api/red-handed-dossier?health=1` — you should see:
   `{"ok":true,"kvBound":true,"aiBound":true,"ttlSeconds":86400}`

---

## 4. Optional Lab Homepage & Redirect Wiring Snippets

### A. Add Vanity Route to `_redirects`
```text
# Red-Handed — Emergent Murder Mystery Maker
/red-handed /projects/red-handed/ 302
/red-handed/ /projects/red-handed/ 302
```

### B. Add Standalone Entry to `assets/lab-workbench-registry.js` (inside `standalones: [...]`)
```js
{
  slug: "red-handed",
  track: "discovery-matchers",
  badge: "Standalone Party Game • 4–20 Players",
  title: "Red-Handed: Emergent Murder Mystery Maker",
  desc: "Pass one device across 20 themes where nobody starts as the killer—until one player's harmless choices turn crimson and everyone gets private QR dossiers to solve the night.",
  cta: "Play Red-Handed",
  url: "/projects/red-handed/",
  audience: "life",
  district: "human-play",
  kindLabel: "Emergent Party Mystery",
  cardHook: "Pass one phone across 4–20 players and 20 themes. Nobody starts as the killer—until someone's screen turns crimson.",
  highlights: [
    "20 Themes & 4–20 Players",
    "Emergent Red-Turn Twist",
    "Instant Private QR Dossiers"
  ],
  problems: [
    "Play a zero-prep murder mystery party game with 4 to 20 friends",
    "Generate a unique choose-your-own-adventure whodunit for game night"
  ],
  vibes: [
    "party", "game", "mystery", "murder", "friends", "group", "story", "play", "social"
  ],
  skills: [
    "Procedural Narrative Systems",
    "Social Game UX"
  ],
  wanderNote: "Game-night twist: pass one phone around 4–20 friends—nobody starts as the killer until one person's screen quietly turns crimson."
}
```

### C. Add New Terms to `assets/lab-jargon-tooltips.js`
```js
"Emergent Killer": {
  title: "Emergent Killer",
  plain: "A mystery where nobody is assigned the villain at the start—the game promotes whoever's real choices collide with the victim midway through.",
  whyCares: "Means every game feels unpredictable and nobody spends an hour reading a static script."
},
"Clue Trail Floor": {
  title: "Clue Trail Floor",
  plain: "A built-in fairness rule guaranteeing at least 2–5 innocent players witness real physical overlaps with the killer.",
  whyCares: "Prevents frustrating pure-guess endings while still leaving room for red herrings and bluffing."
},
"Stealth Red Mode": {
  title: "Stealth Red Mode",
  plain: "A dim-room visual setting that signals killer turns with subtle dark burgundy borders instead of a bright glowing red screen.",
  whyCares: "Stops a glowing phone screen from reflecting red light onto the killer's face in a dark living room."
}
```
