# Red-Handed, Guide & User Manual

**Live Path:** `/projects/red-handed/` (Vanity route: `/red-handed`)
**Players:** 4 to 20 &middot; **Themes:** 20 Settings &middot; **Cost:** $0/month (Offline-Ready + Free Cloudflare KV & Workers AI)

---

## 1. What Red-Handed Is (Overview)

**Red-Handed** is a pass-and-play murder mystery game generator for living rooms, road trips, and parties. Instead of printing paper packets or forcing someone to memorize a pre-written script, you pick your group size (4–20 people), choose one of 20 themes, optionally add real names, places, or inside jokes, and pass one phone around the room.

**The Core "Aha" Moment:** Nobody starts the game as the murderer. Everyone begins by making ordinary A/B/C/D choices, slipping into a quiet room, pocketing a stray key, dodging an awkward toast. Midway through the timer, the game picks the **Emergent Killer** based on whose path organically collided with the victim. Suddenly, that player's screen turns dark crimson, and their choices shift into wiping prints, planting evidence on another guest, and building an alibi, while other players start witnessing real room overlaps. When the timer ends, every player scans a QR code to receive their own private, murder-free evening summary, and the room debates who did it before unsealing the truth.

---

## 2. Why It Works

Traditional party murder mysteries break down in three predictable ways, and Red-Handed solves each one structurally:

* **Zero Pre-Game Prep:** No envelopes, no character sheets, and no printing. You can go from landing on the page to Turn 1 in under 30 seconds.
* **Mathematically Airtight Continuity:** Rather than letting an AI invent a plot from scratch (which frequently puts one player in two rooms at once), a deterministic **Story-Graph Engine** tracks every room hop, prop, and timestamp. Optional **Cloudflare Workers AI** acts strictly as a prose stylist at the end, locked to the verified facts.
* **Guaranteed Solvable Clues + Balanced Red Herrings:** Once the Emergent Killer triggers, the engine enforces a **Clue Trail Floor**: ensuring at least 2 to 5 innocent players witness physical overlaps with the killer, balanced against innocent guests doing mildly shady things so the group actually has to compare timelines.
* **Dim-Room Safe Crimson Mode:** In a dark living room, a bright red screen reflecting off someone's face gives them away instantly. **Stealth Red Mode** keeps the background dark obsidian and signals killer turns using subtle burgundy hairlines, badges, and button tints.
* **Single-Device Playing Host Protection:** If the person running the game is also playing, Red-Handed asks before opening the Investigation Board whether to keep the Board on that device (with a thumb-activated **Hold-to-Peek** private dossier that blurs the instant you lift your finger) or cast the public Board to a TV/laptop via QR code so your phone stays strictly private.

---

## 3. How It Works Under the Hood

| File | Clear Job |
| :--- | :--- |
| `projects/red-handed/data/themes.js` | Houses all 20 themes (8 rooms, 8 props, 6 victims with both Noir & Chaotic causes, 5 motives, 4 chaotic triggers, and 6 ambient beats per theme). |
| `projects/red-handed/data/scenarioTemplates.js` | Combinatorial Act I, Act II/III Innocent, Fatal Catalyst, and Killer Red-Turn A/B/C/D templates with dynamic room/prop/player slots. |
| `projects/red-handed/js/storyEngine.js` | Seeded PRNG (`mulberry32`), dynamic Turn Pace Target calculator, shared chronological room/event ledger, Emergent Killer trigger, Witness Injector, and safe early-end Discovery synthesis. |
| `projects/red-handed/js/dossierBuilder.js` | Compiles murder-free narrative paragraphs, calls optional `/api/red-handed-prose`, stores isolated 24h short links via `/api/red-handed-dossier`, and falls back automatically to compressed self-contained URL hashes (`#d=` / `#b=`) when offline. |
| `projects/red-handed/js/qrRenderer.js` | Zero-dependency, standards-compliant SVG QR Code generator (Byte mode, Reed-Solomon ECC) that runs 100% inside the browser. |
| `projects/red-handed/js/ui.js` & `js/main.js` | Renders Setup, Game Master confirmation modal, Privacy Handoff Shield, Turn Stage, Dossier Dispatch, Investigation Board, Truth Replay, and Standalone Mobile Dossier (`?d=`). |
| `functions/api/red-handed-dossier.js` | Cloudflare Pages Function storing isolated 24-hour player dossiers (`rh:d:<code>`) and public boards (`rh:b:<code>`) in `RED_HANDED_KV`. No player link exposes any `isKiller` flag. |
| `functions/api/red-handed-prose.js` | Optional Cloudflare Workers AI stylist (`env.AI`) with a server-side spoiler filter blocking any murder/killer/weapon words from leaking into dossiers. |

---

## 4. Step-by-Step Instructions for Every Segment

### Segment A: Setup Studio
1. **Number of Players (4–20):** Drag the slider or tap `−` / `+` to match your room size.
2. **Host Mode:**
   * Choose **Playing Host (Zero Spoilers)** if the phone owner is playing too. You can also mark which roster slot belongs to the device owner.
   * Choose **Non-Playing Host / Game Master** if you want to narrate from the sidelines. Clicking launch opens a mandatory **Host Confirmation** modal so nobody enters Game Master mode by mistake.
3. **Customize Names & Personal Details (Optional):** Expand the drawer to type or quick-paste comma-separated names (e.g., `Maya, Devon, Sam, Priya`) plus short quirks (`always loses keys`).
4. **Choose Your Setting (20 Themes):** Filter by category (*Classic & Period*, *Modern & Social*, *Atmospheric & Weird*, *Genre & Sci-Fi*) or tap **Surprise Me**.
5. **Story Timer & Murder Style:**
   * Pick 10–60 minutes. Watch the live **Auto-Pacing Target** underneath update automatically based on player count.
   * Choose **Theme-Dependent** (10 dark themes = cold-blooded noir; 10 comedic/social themes = chaotic accidents) or **Always Opportunistic Noir** (deliberate motive-driven kills on every theme).
6. **Optional Custom Places, Inside Jokes & Toggles:** Add custom rooms (spliced straight into the live game map), group context, toggle **Stealth Red Mode** for dark rooms, and toggle **Free Workers AI Prose Polish**.
7. Tap **Generate Mystery & Start Turn 1 →**.

### Segment B: Pass-and-Play Turns
1. **Privacy Shield Screen:** Shows `"Player X is up"`. Pass the device safely; tap **I am [Name], Reveal My Turn** only once nobody is looking. *(Non-Playing Game Masters can press and hold **Hold to Peek: Game Master Strip** here to inspect pacing without spoiling players.)*
2. **Your Turn Card:** Read your timestamp, current room, any **What You Just Witnessed** box (real actions taken by other players earlier!), and choose **A, B, C, or D**.
3. **Crimson / Red Turns:** Once one player triggers the murder, their screen shifts to crimson/burgundy with a private banner (`YOUR HANDS ARE RED`). They pick between **Wiping Tracks**, **Framing Another Player**, **Building a Public Alibi**, or **Misdirection**.
4. **Hide & Pass:** After reading your outcome beat, tap **Hide Screen & Pass to Next Player** so the screen clears back to neutral dark obsidian before handing the phone over.

### Segment C: Dossier Dispatch & Host Device Choice
1. When the timer hits `00:00` (or you tap **End & Dispatch Links** early), Red-Handed builds every player's private link.
2. Tap each player's name on the left to show their personal **QR Code**, **Copy Link**, or **Share (AirDrop/Text)** button, then tap **Mark Collected & Next →**.
3. **Playing Host Device Gate:** Before launching the Board, pick:
   * **Option 1 (1 Device):** Opens the public Investigation Board with a bottom **Hold to Peek** button for your own private dossier.
   * **Option 2 (2 Devices):** Displays a public Board QR code for a TV/laptop/tablet, then switches your phone straight into your private dossier.

### Segment D: Live Room Debate & Unsealing the Truth
1. **On Each Player's Phone (`?d=` / `#d=`):** Read your murder-free evening paragraph, review your timestamped rooms/sightings, use the discreet **Hold to View Private Notes** button (identical for innocents and the killer!), and tap guest names in your **Personal Suspect Scratchpad** to mark them *Cleared* or *Suspect*.
2. **On the Public Investigation Board (`?b=` or Host Device):** Review the **Official Case File** (Victim, Crime Scene, Estimated Time, Key Item), start the 5/10/15-minute **Debate Countdown**, tap the group's accused suspect, and click **Unseal the Truth** to watch the chronological Truth Replay and see who held the decisive clues.

---

## 5. Key Jargon Decoded

* **Emergent Killer:** A mystery structure where nobody is assigned the killer role at the start, instead, the game promotes whoever's organic choices cross paths with the victim at the midpoint.
* **Clue Trail Floor:** A fairness rule built into the engine guaranteeing at least 2–5 innocent players witness real physical overlaps with the killer so the mystery is always solvable by logic, never pure guesswork.
* **Red Herring:** A real but innocent suspicious moment (like someone hiding a note or stepping out of a side room) designed to keep the debate lively without breaking timeline truth.
* **Cloudflare KV (Key-Value Storage):** Fast, zero-cost edge storage that turns long dossier payloads into tiny 7-character share links that automatically self-delete after 24 hours.
* **URL-Hash Compression:** An offline backup method that compresses a player's entire dossier directly into the `#d=...` portion of a link so QR codes work even with zero server or internet connection.


---

## 6. Four Ways to Play (v2.0 Upgrade)

* **One Phone (Pass & Play):** Pass one device around 4 to 20 friends, then distribute 24-hour private QR dossier links when the body is discovered.
* **Offline Mode (No Internet After Start):** Runs 100% locally with zero network requests, auto-saves every turn to `localStorage` so locking or reloading the phone never loses progress, and uses a privacy-locked **On-Device Dossier Vault** instead of online links.
* **Everyone on Their Own Device (Live Synced Room):** Creates a 5-letter room code and scannable Join QR powered by `/api/red-handed-room` (`RED_HANDED_KV`). Each player sees only their own turns, secret Crimson Red Turns, personal Memory Notebook, and private dossier, then votes live from their own phone before the host unseals the truth across every screen simultaneously.
* **Solo Player Detective:** Auto-simulates 4 computer suspects through a full emergent mystery, then gives you the Case File, verified room logs and witness cross-checks, and 4 sworn statements so you can mark who is telling the truth, who is lying, and who committed the murder.
