# Digital Strategy Lab Homepage — "City Guide & Two Doors" UX Guide

## 1. What This Redesign Is (Plain-English Overview)
As **cgibsonlab.com** grew to **88 interactive tools** across **14 multi-module workbenches** and **5 standalone originals**, a single flat list of cards became overwhelming—and mixed executive workplace systems right alongside weekend music, travel, and sports tools.

The **City Guide & Two Doors** redesign transforms the homepage into a walkable Washington, DC-inspired neighborhood guide built for two distinct visitors at once:
- **Hiring Managers & Digital Leaders:** Click **Door 01 · Downtown (For Workplaces & Teams)** or open the quiet **`For Hiring Managers`** Skills Matrix drawer in the top bar to see 6 core competencies mapped directly to live workbenches and curated Job Packs.
- **Hobbyists, Travelers & Curious Wanderers:** Click **Door 02 · The Cultural Quarter (For Life, Vibes & Curiosity)**, type any plain-English sentence into the **Concierge Search Bar**, or tap **`Wander 🎲`** anywhere to pull a random "Postcard from the Lab."

---

## 2. Why It Works
- **Perfect 50/50 Architectural Clarity:** Splits the lab cleanly into **44 Workplace tools** (3 Downtown districts) and **44 Life & Culture tools** (3 Cultural Quarter districts) with zero overlap, so neither audience feels lost in the other's hallway.
- **Wandering Without Clutter:** Replacing 19 undifferentiated cards and 90 KB of hardcoded archive HTML with 6 calm editorial districts cuts `index.html` by ~85% while keeping every single one of the 88 tools one click away.
- **Ask Any Sentence, Not Just Exact Keywords:** A 2-layer Concierge Search pairs instant offline synonym/intent matching with Cloudflare Workers AI (`@cf/baai/bge-reranker-base`) at `/api/lab-concierge` so natural phrases like *"tell a client no on scope creep"* or *"pair a moody novel with an album and a film"* land straight on the right module.
- **Humanity Without Above-the-Fold Bloat:** Your portrait, bio, live Spotify status, and "Translate to Corporate Buzzwords" easter egg stay immediately accessible via the compact masthead and **`Meet Christian`** drawer instead of pushing the projects below the fold.

---

## 3. How It Works Under the Hood
- **`assets/lab-workbench-registry.js`:** Single source of truth for all 14 workbenches, 5 standalones, and 88 unique tools—now enriched with `audience` (`work` | `life`), `district`, `cardHook`, `highlights`, `problems`, `vibes`, `skills`, `wanderNote`, and the `cityGuide` config (`districts`, `skillsMatrix`, `conciergePrompts`, `quickChips`). Remains 100% backwards-compatible with `assets/lab-workbench.js` v2.0.
- **`index.html` & `styles.css`:** Lightweight editorial shell featuring the sticky masthead, Front Porch Concierge + Two Doors, 6-District canvas, registry-driven Full 88-Tool Street Index, and 3 accessible overlays (`#hiringDrawerBackdrop`, `#aboutDrawerBackdrop`, `#wanderModalBackdrop`).
- **`hub.js`:**
  - Renders the 6 Districts and switches smoothly between `Both Halves`, `Workplaces Only` (`?side=work`), and `Life & Culture Only` (`?side=life`).
  - Runs **Layer 1** instant intent/synonym matching on every keystroke and **Layer 2** non-blocking neural reranking (`POST /api/lab-concierge`) on submit or 3+ word sentences, automatically falling back to Layer 1 on local static dev servers.
  - Preserves all existing Curated Job Pack links (`/nat-geo`, `/politics`, `/crew`, `/music`, `/human-os`, `/common-thread`, `/rollcall`) and `/?focus=...` URLs dynamically straight from `LAB_JOB_PACKS` and `LAB_WORKBENCH_REGISTRY`.
- **`functions/api/lab-concierge.js`:** Zero-cost Cloudflare Pages Function reusing your existing `env.AI` binding (`@cf/baai/bge-reranker-base`) with a 3.8-second safety timeout.

---

## 4. Step-by-Step Instructions for Every Element
1. **Top Masthead:**
   - **Spinning Pill:** Displays live Spotify playback from `/api/now-playing` (or your fallback station).
   - **`Wander 🎲`:** Opens a tactile "Postcard from the Lab" modal. Filter by `Anywhere`, `Workplace`, `Vibe & Culture`, or `Imagination & Play`, tap **`Turn Another Corner 🎲`** for a non-repeating shuffle, or **`Step Inside →`** to launch.
   - **`For Hiring Managers`:** Opens the slide-over Skills Matrix mapping 6 executive competencies to live proof workbenches, plus 1-click launchers for all 7 Job Packs and LinkedIn/GitHub/Email.
   - **`Meet Christian`:** Opens your photo, plain-English bio, **"Translate to Corporate Buzzwords"** toggle, "How I build these" note, and Off the Clock interests.
   - **`All 88`:** Jumps directly to and expands the complete 88-tool Street Index.
2. **Concierge Search Bar:**
   - Type any sentence describing a workplace bottleneck, a job skill, a weekend plan, or a mood—or click one of the 5 starter chips underneath.
   - Review the **Closest Match** card (badged `For Workplaces` or `For Life & Culture`, linking straight into the exact workbench `?module=<slug>`) and **3 Nearby Stops** in the same neighborhood.
3. **The Two Doors & 6 Districts:**
   - Click **Door 01 (For Workplaces & Teams)** or **Door 02 (For Life, Vibes & Curiosity)** to focus strictly on that half of the city, or toggle **`Both Halves (6 Districts)`** to stroll across all 6 neighborhoods.
4. **Full 88-Tool Street Index:**
   - Click **`Open All 88 Tools`** to browse every individual module directly, filter by `Workplaces (44)`, `Life & Culture (44)`, or any of the 7 classic Tracks, and narrow further with the inline text filter.

---

## 5. Key Jargon Decoded
- **Neural Cross-Encoder (`@cf/baai/bge-reranker-base`):** An AI ranking model running on Cloudflare's edge that reads your full sentence alongside candidate project descriptions to score true semantic relevance—even when your wording shares zero exact keywords with a tool's title.
- **Two-Door Information Architecture:** Separating distinct user intents (e.g., hiring managers evaluating workplace craft vs. individuals exploring culture and hobbies) at the front entrance so neither audience experiences cognitive clutter.
- **Registry-Driven Rendering:** Generating homepage districts, job packs, and the 88-tool index directly from one JavaScript data file (`assets/lab-workbench-registry.js`) so counts and links never drift out of sync.
