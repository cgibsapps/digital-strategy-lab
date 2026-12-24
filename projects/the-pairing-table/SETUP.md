# The Pairing Table — Drop-In Setup & Cloudflare Pages Deployment

This drop-in overlay adds **The Pairing Table** (`/projects/the-pairing-table/`), its three Cloudflare Pages Edge Functions (`functions/api/`), and its companion plain-English manual (`docs/guides/the-pairing-table-guide.md`) without modifying any existing files in your `digital-strategy-lab` repository.

---

## 1. Uncompress Into Your Repo Root

```bash
cd ~/path/to/digital-strategy-lab
unzip -o ~/Downloads/the-pairing-table-v1-package.zip
```

This writes 13 clean files:
* `projects/the-pairing-table/` (HTML, CSS, 80-work Anchor Graph, DNA Engine, Theme Engine, Audio Player, API Client, UI, Main, SETUP.md)
* `functions/api/_pairingCatalogs.js`, `pairing-search.js`, `pairing-board.js`
* `docs/guides/the-pairing-table-guide.md`

---

## 2. Preview Locally (Zero Keys Needed)

```bash
python3 -m http.server 8000
```

Open **http://localhost:8000/projects/the-pairing-table/** in your browser:
* **Time-Aware Theme:** Automatically loads **Gallery Day** (`06:00–18:59` local) or **Listening Night** (`19:00–05:59` local), with a smart header toggle that persists until the next 6:00 AM / 7:00 PM boundary.
* **Layer 1 + Layer 3 Live Locally:** All 80 curated anchors work instantly at 0ms, and typing any outside book, film, song, or museum artwork resolves live via keyless Open Library, Art Institute of Chicago, iTunes Search (including playable 30-second audio previews), and Wikipedia REST API.

*(Optional local Cloudflare Edge test: `npx wrangler pages dev .`)*

---

## 3. Enable Full 3-Layer Cloud Mode on Cloudflare Pages ($0/month)

Push the folder to GitHub first:

```bash
git status
git add projects/the-pairing-table functions/api/_pairingCatalogs.js functions/api/pairing-search.js functions/api/pairing-board.js docs/guides/the-pairing-table-guide.md
git commit -m "Add The Pairing Table: 4-medium Aesthetic DNA discovery engine & 3-layer edge waterfall"
git push origin main
```

Then attach these free bindings in **Cloudflare Dashboard → Workers & Pages → `digital-strategy-lab` → Settings**:

### A. Workers AI Binding (Powers Layer 2 — Type Literally Anything on Earth)
* **Settings → Bindings → Add → Workers AI**
* **Variable name:** `AI`
* *(Free tier: 10,000 Neurons/day, resets 00:00 UTC.)*

### B. Workers KV Namespace (Powers Layer 1 — 30-Day Cache at 0 Neurons)
1. In the main Cloudflare left sidebar, go to **Storage & Databases → Workers KV → Create instance** and name it `pairing-table-cache`.
2. Return to **Workers & Pages → `digital-strategy-lab` → Settings → Bindings → Add → KV namespace**:
   * **Variable name:** `PAIRING_KV`
   * **KV namespace:** `pairing-table-cache`

### C. Optional Free API Secret (Powers Native Film Posters & TMDB Recommendations)
* **Settings → Variables and Secrets → Add (Secret):**
  * `TMDB_API_KEY` — free non-commercial v3 key from [themoviedb.org/settings/api](https://www.themoviedb.org/settings/api)
* **Zero Paid Music Keys Needed:** Last.fm put API keys behind a paid Pro subscription in December 2026, so The Pairing Table uses the 100% free, keyless **ListenBrainz Labs + MusicBrainz** artist-similarity graph paired with keyless **iTunes Search** (30-second audio previews).

### D. Activate Bindings
Open the **Deployments** tab, click `•••` on the latest deploy, and select **Retry deployment** (~20 seconds). Refresh `https://cgibsonlab.com/projects/the-pairing-table/` and confirm the header pill reads **`3-Layer Cloud Engine Online (KV · Workers AI · TMDB · ListenBrainz · Open Library · AIC · Met · iTunes)`**.

---

## 4. Optional Lab Hub & Tooltip Glossary Snippets

### Track 03 Card (`index.html`)
```html
<article class="project-card" data-project-slug="the-pairing-table" data-track="discovery-matchers">
    <div>
        <span class="card-tag">4-Medium Cultural Sommelier &bull; 8-Axis Aesthetic DNA</span>
        <h3>The Pairing Table</h3>
        <p>Type any book, film, song, or work of fine art to decode its 8-axis Aesthetic DNA and curate a four-medium pairing board across Echo, Counterpoint, and Lineage lenses—with 30-second audio previews and museum CC0 art.</p>
    </div>
    <div class="card-actions">
        <a href="/projects/the-pairing-table/" class="btn primary">Launch Tool &#8599;</a>
    </div>
</article>
```

### Shared Lab Tooltip Glossary Additions (`assets/lab-jargon-tooltips.js`)
```json
{
  "Aesthetic DNA": {
    "title": "Aesthetic DNA (8 Universal Axes)",
    "plain": "A shared 0-to-100 scoring system measuring Luminosity, Tempo, Warmth, Density, Reality, Friction, Texture, and Scale across books, films, music, and visual art.",
    "why": "Because book, movie, music, and museum catalogs do not share genre tags, a common numeric vocabulary lets all four art forms talk to each other transparently."
  },
  "CC0": {
    "title": "CC0 (Public Domain Dedication)",
    "plain": "Artwork and museum imagery released freely into the public domain with no copyright restrictions.",
    "why": "Allows real high-resolution museum paintings from the Art Institute of Chicago and The Met to display directly inside the app while protected post-1930 works render cleanly as archival plaques."
  },
  "IIIF": {
    "title": "IIIF (International Image Interoperability Framework)",
    "plain": "An open museum image standard that delivers crisp, reliably sized high-resolution artwork straight from museum servers.",
    "why": "Keeps fine art sharp and fast-loading without hosting heavy image files yourself."
  },
  "Workers AI": {
    "title": "Cloudflare Workers AI",
    "plain": "Lightweight AI models running directly on Cloudflare’s edge network with a generous free daily allowance.",
    "why": "Handles obscure or brand-new titles that aren’t in the curated anchor graph, while live catalogs verify every recommendation so nothing is hallucinated."
  }
}
```


---

## 5. What’s New in v1.2 (Universal Cross-Medium Search Upgrade)
* **Music Artists, Songs & Albums:** Uses keyless **Deezer Public API** (never blocked on Cloudflare shared IPs) + **MusicBrainz Artists** + browser **iTunes JSONP** so typing any band or artist surfaces them immediately with portraits and 30-second audio previews.
* **Books & Authors:** Ranks **Open Library** by `edition_count`, filters out CliffsNotes/SparkNotes/study-guide noise, and pairs with keyless **Google Books**.
* **Movies, TV Shows & Directors:** Upgrades TMDB to `/search/multi` (covering films, TV series, and directors’ `known_for` works) and adds keyless **iTunes Movie/TV Search** + validated Wikipedia Cinema.
* **Global Fine Art & Modern Artists:** Boosts iconic paintings/prints/sculptures in **Art Institute of Chicago** & **The Met** (`isHighlight=true` first), and always includes **Global Wikipedia Fine Art** so non-AIC/non-Met masterpieces (*Mona Lisa*, *Guernica*, *The Scream*, *Frida Kahlo*, *Basquiat*, *Yayoi Kusama*) always surface.
* **Balanced Multi-Medium Slots & 4-Medium Escape Hatch:** Guarantees reserved slots per medium in `All Mediums` mode plus a persistent bottom bar to send *any* typed title or artist straight to the 3-Layer Engine.


---

## 6. What’s New in v1.3 (Aesthetic DNA & Anti-Repetition Curation Fix)
* **Zero Flat-50 Aesthetic DNA:** Eliminates the bug where unknown/typed titles defaulted to `50` across all 8 axes. Both the server and client now enrich sparse seeds via **Wikipedia + MusicBrainz genre tags** and score them through a **100+ genre/movement Aesthetic DNA estimator**, with an automatic `isFlatDefaultDna()` guard that rejects flat 50s from any cache or fallback.
* **No More Stuck Frank Ocean / Great Wave Pairings:** Layer 3 now translates each seed's 8-axis DNA into real medium-specific catalog queries (art movements for AIC/The Met/Wikipedia, musical moods for Deezer/ListenBrainz, literary themes for Open Library/Google Books, cinema moods for TMDB/Apple Film) instead of searching art museums for a musician's name and backfilling with the same center-50 anchors.
* **Upgraded Layer 2 Cloudflare Workers AI:** Promotes `@cf/meta/llama-3.3-70b-instruct-fp8-fast` to first priority, enables structured JSON mode + trailing-comma JSON repair, removes placeholder `50`s from the prompt, proposes 3 verified works per medium, and bumps KV cache keys to `pt:v3:` so any stale all-50s cached boards refresh immediately.


---

## 7. What’s New in v1.4 (Real Song Telemetry, Anti-Repetition & Unmistakable Loading UX)
* **Real Deezer Acoustic & Genre Telemetry:** Every music seed now pulls real **BPM**, **loudness gain**, **release year**, **official album genres**, and **16 Deezer related artists** automatically—anchoring Tempo, Friction, Density, and Genre DNA before pairing begins and displaying a crisp telemetry pill (`124 BPM · Electronic · 2016`).
* **Anti-Cliché & Session Anti-Repeat Diversity:** Adds an explicit anti-cliché guardrail in Layer 2 Workers AI, expands Layer 3 into 24+ fine-grained cultural query pools per medium (fetching 8–12 candidates per medium), passes `excludeTitles` across consecutive searches so recommendations stay genuinely unique from song to song, and bumps KV cache keys to `pt:v4:`.
* **High-Visibility Loading Screen & Completion Feedback:** Adds a fixed top sweep progress bar, a live 3-step **Active Loading Stage** showing the exact work being curated, a `Curating…` busy button state, staggered card reveal animations, and a timed green completion banner (`✓ Table ready for “…” in 1.4s`).


---

## 8. What’s New in v1.5 (Full 4-Source Deep Telemetry Into All 8 Locked Axes)
* **Music (Deezer + ReccoBeats DSP + MusicBrainz):** Extracts track `isrc`, `bpm`, `gain`, `duration`, `explicit`, and album genres from Deezer, passes the ISRC(s) straight to keyless **ReccoBeats** for real `valence`, `energy`, `danceability`, `acousticness`, `instrumentalness`, `speechiness`, `liveness`, `loudness`, `tempo`, and `mode` (Major/Minor), and uses ReccoBeats target-steered `/v1/track/recommendation` for both Echo & Counterpoint music pairings.
* **Visual Art (Art Institute of Chicago + The Met):** Pulls measured `color` (HSL Hue/Lightness/Saturation), `colorfulness`, physical `dimensions_detail` (`height_cm × width_cm`), `material_titles`, `technique_titles`, `subject_titles`, and Met physical `measurements`.
* **Books (Open Library Works + Google Books):** Pulls `number_of_pages_median`, `first_sentence`, `subject_places`, `subject_times`, `subject_people`, `/works/{key}.json` full descriptions, and Google Books `pageCount` + `maturityRating`.
* **Film & TV (TMDB `append_to_response=keywords,credits` + iTunes Movie/TV):** Pulls `runtime`, `budget`, `keywords`, `tagline`, Director, Original Music Composer, `production_countries`, and keyless iTunes `trackTimeMillis` runtime + `contentAdvisoryRating`.
* **Transparent "Signals Read" UI Strip:** Displays the exact real measured signals pulled for the active seed right above its description, and feeds the complete verified telemetry packet into Layer 2 Workers AI (`pt:v5:` KV cache).


---

## 9. What’s New in v1.6 (Rabbit-Hole Pivot DNA Contamination & Speed Fix)
* **Zero DNA Carryover on Pivots:** Clicking **“Make This the Seed →”** strips inherited `dna`, `rationale`, `bridges`, and `matchScore` from the previous board before running fresh 4-source telemetry enrichment and `{ forceRecompute: true }` DNA scoring—stopping dark seeds earlier in a trail from contaminating bright, high-tempo pivots like *Surfin’ Bird*.
* **3x Faster Edge Response (Zero 16s Silent Timeouts):** Caps Workers AI to 2 fast timeout-guarded models (`9.5s` / `6s`), trims sequential enrichment timeouts, raises the client Edge timeout from `16s` → `26s`, and bumps KV cache keys to `pt:v6:`.
* **Surf/Garage/Pop-Art/Cult Comedy Coverage (+12 Anchors → 92 Total):** Adds upbeat, frantic, surf-rock, garage, novelty, pop-art, and cult-comedy DNA rules and 12 curated anchors (*Whaam!*, *Campbell’s Soup Cans*, *Keith Haring*, *Pulp Fiction*, *Shaun of the Dead*, *Ferris Bueller*, *The Hitchhiker’s Guide*, *Fear and Loathing*, *Slaughterhouse-Five*, *Rock Lobster*, *Misirlou*, *Blitzkrieg Bop*).


---

## 10. What’s New in v2.0 (Complete Architecture Rework)
* **Fast, Bulletproof Layer 2 (Workers AI Primary Brain):** Cuts AI output tokens in half (compact 2-per-medium JSON -> 2–4 seconds), uses a verified 3-model Cloudflare ladder (`llama-3.3-70b-instruct-fp8-fast` with JSON Mode → `mistral-small-3.1-24b-instruct` → `llama-3.1-8b-instruct` without unsupported `response_format` flags), adds a live diagnostic endpoint **`GET /api/pairing-board?health=1&testAi=1`**, and bumps KV cache keys to **`pt:v7:`**.
* **Bounded Weighted-Average DNA (Zero 98/2 Saturation):** Replaces additive keyword stacking with bounded weighted target averaging + medium-scoped rules, and stops scanning casual book opening lines (`firstSentence`) so grief novels like *Looking for Alaska* never trigger surf-party rules and Victorian mysteries like *The Prestige* never saturate at 98.
* **Strict Real-Work Quality Filters (Zero Garbage Cards):**
  * **Visual Art:** Completely removes Wikipedia genre/movement articles (*"Western painting"*, *"American Impressionism"*, *"Style of painting"*) from recommendations; Layer 3 only queries real attributed CC0 artworks from the Art Institute of Chicago and The Met.
  * **Books:** Strictly blocks *"Unknown Author"*, film-studies theses (*"The development of the tech-noir film"*), and academic literary criticism (*"Rediscovering magical realism..."*).
  * **Music & Film:** Blocks SEO-spam compilation tracks (*"(UK Garage & Electronic Music)"*) and removes fake `"Feature Film (2015)"` creator placeholders.
* **Balanced 120-Work Curated Library (30 per Medium):** Adds 28 missing cultural pillars spanning Victorian mystery/gothic, Old Hollywood glamour, coming-of-age grief, and modern hip-hop/literary realism so even offline fallback matches every mood accurately.
