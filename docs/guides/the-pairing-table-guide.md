# The Pairing Table — Plain-English User Manual & Architecture Guide

**Live Route:** `/projects/the-pairing-table/`  
**Track:** Track 03 · Smart Matchers & Discovery  
**Visual System:** Museum Monograph & Listening Room (Time-Aware Gallery Day & Listening Night)

---

## 1. What the Project Is (Plain-English Overview)

**The Pairing Table** is a four-medium cultural sommelier. Type any **book, movie, song, or work of fine art**, and the tool sets a curated table across all four art forms—showing real covers, posters, high-resolution museum canvases, and playable 30-second audio previews—alongside a clear one-sentence explanation of **why those works belong together**.

Most recommendation engines lock you inside a single silo (movies recommend movies; songs recommend songs) and hide their reasoning behind an opaque “users also liked” black box. The Pairing Table breaks across mediums and hands the steering wheel back to you: flip between **Echo** (same soul), **Counterpoint** (balancing tension), or **Lineage** (creative ancestry), or open the **8-Axis Room Equalizer** to nudge the mood yourself.

**The Core “Aha” Moment:**  
Start with Edward Hopper’s *Nighthawks* (1942). Under **Echo**, the table pulls Raymond Chandler’s *The Big Sleep*, Sofia Coppola’s *Lost in Translation*, and Chet Baker’s *“Almost Blue.”* Flip one switch to **Counterpoint**, and the board keeps the exact same quiet, intimate scale while flipping the light, warmth, and emotional tension—answering Hopper’s midnight diner with *Paterson*, Mary Oliver’s *Devotions*, and Bill Withers’ *“Lovely Day.”*

---

## 2. Why It Works

### Solving the Cross-Media Translation Problem
Bookstores, movie databases, streaming platforms, and art museums use incompatible genre tags. “Hardboiled” exists in books, “neo-noir” exists in cinema, “trip-hop” exists in music, and none of those tags live on a museum wall plaque.

To connect all four art forms honestly, The Pairing Table translates every work onto **8 universal, non-overlapping Aesthetic DNA axes (0–100)**:
1. **Luminosity** (`Nocturnal` ↔ `Sunlit`)
2. **Tempo** (`Meditative` ↔ `Kinetic`)
3. **Warmth** (`Detached` ↔ `Tender`)
4. **Density** (`Spare` ↔ `Ornate`)
5. **Reality** (`Grounded` ↔ `Dreamlike`)
6. **Friction** (`Restorative` ↔ `Unsettling`)
7. **Texture** (`Organic` ↔ `Synthetic`)
8. **Scale** (`Intimate` ↔ `Sweeping`)

*(Notice that release year is tracked separately rather than treated as a vibe axis—allowing a 1665 Vermeer portrait to score a 95% match with a 1972 acoustic folk song that shares its exact handcrafted stillness.)*

### Powered by Real 4-Source Deep Telemetry (v1.5)
Rather than guessing an 8-axis profile from a title alone, the engine pulls free, measured signals across all four art forms and displays them in a live **Signals Read** strip under the active seed:
* **Music:** Deezer ISRC, BPM, gain, duration, and album genres fed into keyless **ReccoBeats DSP Audio Features** (`valence`, `energy`, `danceability`, `acousticness`, `instrumentalness`, `speechiness`, `liveness`, `loudness`, and Major/Minor `mode`), plus MusicBrainz subgenres and ReccoBeats target-steered recommendations.
* **Visual Art:** Art Institute of Chicago measured **HSL dominant color** (Hue → Warmth, Lightness → Luminosity), `colorfulness`, physical **canvas dimensions in cm** (Scale), materials & techniques (Texture), plus The Met's physical measurements and curated tags.
* **Books:** Open Library Work JSON descriptions, median **page counts**, `first_sentence`, `subject_places`, `subject_times`, and Google Books `maturityRating`.
* **Film & TV:** TMDB `append_to_response=keywords,credits` (**runtime**, **budget**, thematic keywords, Director, Original Music Composer) plus keyless iTunes Movie/TV runtime and content advisory ratings.

### Honest Guardrails Built Into the Design
* **Zero Hallucinated Cards:** Whenever Cloudflare Workers AI suggests pairings for an unfamiliar title, every candidate is cross-checked against live public catalogs (Open Library, TMDB, iTunes, Art Institute of Chicago, The Met, Wikipedia) before it can render. Unverified inventions are silently dropped.
* **Respectful Fine Art Framing:** Public-domain (CC0) museum canvases render inside uniform archival museum mat frames so portrait book covers, square vinyl sleeves, and landscape paintings sit calmly side by side. Post-1930 copyrighted artworks (such as Basquiat, O’Keeffe, Alma Thomas, or Dalí) display as debossed **Archival Gallery Plaques** with direct links to the holding museum’s official catalog.
* **Zero-Flash Time-Aware Lighting:** An inline script checks your browser’s local clock before the first pixel paints—opening in **Gallery Day** (`06:00–18:59`) or **Listening Night** (`19:00–05:59`), while manual flips stick until the next 6:00 AM / 7:00 PM transition.

### Strategic Takeaway
The Pairing Table demonstrates **explainable recommendation UX, cross-domain taxonomy engineering, and resilient $0/month edge architecture**—proving how to pair lightweight AI reasoning with deterministic math and verified public data without fragile third-party lock-in.

---

## 3. How It Works Under the Hood

### File Architecture
```text
projects/the-pairing-table/
├── index.html             # Semantic layout, pre-paint Day/Night clock script, walkthrough drawer
├── styles.css             # Museum Monograph & Listening Room design tokens + ?embed=true support
├── SETUP.md               # Cloudflare Pages bindings & lab hub wiring guide
├── data/
│   └── anchor-graph.js    # Layer 1: 120 curated cross-media anchors (20 per medium) + lineage edges
└── js/
    ├── main.js            # App state, URL-shareable snapshots, localStorage saved menus
    ├── dnaEngine.js       # 8-axis Echo/Counterpoint/Lineage math & keyword DNA projection
    ├── apiClient.js       # Talks to Cloudflare Functions; auto-falls back to keyless client APIs
    ├── themeEngine.js     # Time-aware Day/Night resolver + smart per-window manual override
    ├── audioPlayer.js     # Single-track 30-second HTML5 audio preview player
    └── ui.js              # Mat frames, archival plaques, DNA bars, accessible table & Markdown export

functions/api/
├── _pairingCatalogs.js    # Shared Open Library, TMDB, iTunes, ListenBrainz/MusicBrainz, AIC, Met & Wikipedia helpers
├── pairing-search.js      # GET /api/pairing-search — unified live type-ahead
└── pairing-board.js       # POST /api/pairing-board — 3-Layer Waterfall + KV cache + live verification
```

### The Self-Healing 3-Layer Waterfall
1. **Layer 1 — Curated Anchor Graph & Cloudflare KV Cache (Instant · 0 Neurons):** Hits for our 120 curated works or any title previously searched within the past 30 days return immediately without spending AI quota.
2. **Layer 2 — Cloudflare Workers AI Semantic Bridge + Live Verification:** For any unfamiliar book, film, song, or artwork, Cloudflare Workers AI scores its 8 DNA axes and proposes cross-medium pairings and rationales for the active lens; Step 3 verifies and hydrates real covers, posters, CC0 museum art, and 30-second previews before caching in `PAIRING_KV`.
3. **Layer 3 — Durable Native Catalog Fallback (Never-Fail Safety Net):** If Workers AI is unbound, offline, or hits its daily 10,000-Neuron free ceiling, the engine seamlessly uses native catalog endpoints (TMDB `/recommendations`, keyless ListenBrainz + MusicBrainz similar-artists graph, Open Library subjects, Art Institute & Met collections) plus deterministic keyword-to-DNA projection.

### Privacy Boundaries
* **Zero Accounts & Zero PII:** No logins, no tracking cookies, and no personal data sent to any server.
* **Local-Only Persistence:** Your theme override and Saved Weekend Culture Menus live exclusively in your browser’s `localStorage`.

---

## 4. Step-by-Step Instructions for Every Segment & Element

1. **Top Gallery Bar & Day/Night Toggle:**
   * Check the **Engine Status Pill** to see whether you are running in Local Keyless Mode or full 3-Layer Cloud Mode.
   * Click the **Gallery Day / Listening Night** button anytime to flip lighting manually. An **Auto** button appears beside it whenever a manual override is active so you can hand control back to your local clock immediately.
2. **How to Use This in 30 Seconds Drawer:**
   * Expand this top collapsible panel for a quick plain-English refresher on the problem, architecture, and three-step workflow.
3. **Unified Search Deck & Medium Filters:**
   * Use the **All Mediums / Books / Films / Music / Visual Art** pills to narrow live search results—or leave it on **All Mediums** to search everywhere at once.
   * Type at least 2 characters (book title, author, film, TV show, director, musical artist, song, album, painting, or visual artist) to see thumbnail-equipped live results balanced across all four mediums (`Curated Anchor`, `Deezer Artist`, `MusicBrainz`, `Open Library`, `Google Books`, `TMDB`, `Apple Film`, `Art Institute`, `The Met`, `Global Art Archive`). If an obscure title isn’t listed, use the **“Not listed? Pair directly as…”** bar at the bottom of the dropdown to pick its exact medium and send it straight to the 3-Layer Engine.
   * Tap any **Opening Salon** chip for an instant showcase, or click **✦ Surprise Me** to draw a random anchor work.
4. **Pairing Lens Switcher (`Echo` · `Counterpoint` · `Lineage`):**
   * Click **Echo** to find kindred works that match all 8 DNA axes closely.
   * Click **Counterpoint** to lock Scale, Density, and Reality while flipping Luminosity, Warmth, and Friction for productive contrast.
   * Click **Lineage** to explore earlier creative influences (`← Creative Root`) and later cross-medium descendants (`Creative Ripple →`).
5. **Active Seed Spotlight & Room Equalizer:**
   * Inspect the active seed’s framed artwork, curatorial summary, and **8-Axis Aesthetic DNA** meters (expand **Accessible DNA Data Table** for screen-reader and numeric table parity).
   * Click **Tune the Room (8 DNA Sliders) ▾** to open the interactive equalizer. Dragging any slider recalculates all four quadrants live; click **Reset to Original Seed** anytime to restore the work’s baseline DNA.
6. **The Four-Medium Salon Cards:**
   * Every board always displays four quadrants: **Book**, **Film**, **Music**, and **Visual Art** (the seed’s own medium displays a labeled **Companion** pairing).
   * On Music cards, click **▶ Listen · 30s Preview** to audition the track right inside the page.
   * Read the **Why They Belong Together** note and the 3 shared (or flipped) DNA bridge pills.
   * Click **Swap ↻** to cycle through ranked runner-up pairings for that medium without leaving the board.
   * Click **Make This the Seed →** on any card to pivot the entire table around that work and grow your Rabbit-Hole Trail.
7. **Share, Save & Rabbit-Hole Trail:**
   * Click any earlier stop in the **Rabbit-Hole Trail** bar to jump cleanly back to that point in your chain, or click **Trim Trail** to start fresh from your current seed.
   * Click **Save Menu** to bookmark the current four-medium lineup privately in your browser’s **Saved Weekend Culture Menus** drawer.
   * Click **Copy Weekend Menu** to copy a clean Markdown reading/watching/listening/viewing list to your clipboard.
   * Click **Share Link** to copy a direct URL encoding your exact seed and active lens.

---

## 5. Key Jargon Decoded

* **Aesthetic DNA (8 Universal Axes):** A shared 0-to-100 mood and craft ruler (Luminosity, Tempo, Warmth, Density, Reality, Friction, Texture, Scale) that lets books, films, songs, and paintings be compared directly.
* **Echo Lens:** Standard affinity matching—minimizes distance across all 8 DNA axes to find works with the same emotional soul.
* **Counterpoint Lens:** Intentional contrast—keeps scale and structural realism aligned while inverting light, warmth, and tension so the pairing balances the seed.
* **Lineage Lens:** Historical kinship—highlights earlier influences and later works inspired by the seed across different art forms.
* **CC0 (Public Domain):** Museum artwork images released free of copyright restrictions so they can be displayed directly in high resolution.
* **Archival Gallery Plaque:** A clean museum wall-label card used when a modern artwork (typically post-1930) is still under copyright, preserving full metadata and linking straight to the museum’s official page.
* **3-Layer Waterfall:** A resilient backend sequence that checks instant cache first (Layer 1), uses edge AI plus live catalog verification second (Layer 2), and automatically falls back to native open catalogs third (Layer 3) so the tool never breaks.
