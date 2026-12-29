# Digital Strategy Lab Homepage (Search Desk & Theme Rooms) | User & Architecture Guide

**Live Page:** `https://cgibsonlab.com/`  
**Core Files:** `/index.html`, `/styles.css`, `/hub.js`, `/assets/lab-workbench-registry.js`

---

## 1. What This Page Is

The homepage is a quiet front desk for the entire lab. Instead of displaying a wall of cards, project counters, or split "work vs. culture" gates, it puts two things front and center: a natural search bar and seven clickable themes.

When you arrive, you see only the masthead, the search desk, the seven theme tiles, and a quiet footer with a tiny liner note. Clicking any theme opens a focused room showing just the workbenches and originals inside that area, and typing into the search bar immediately surfaces the closest matches from across the entire lab.

## 2. Why It Works

* **No Catalog Fatigue:** Hiding the full archive until someone searches or picks a theme keeps the first screen calm and welcoming.
* **Natural Categories:** Seven distinct themes (*Work & Teams*, *Web, Writing & Email*, *Daily Life & Energy*, *Music, Art & Culture*, *Travel, Cities & DC*, *Money & Public Systems*, and *Sports, Odds & Games*) let visitors find what fits their mood without artificial corporate vs. fun walls.
* **Shareable Direct Links:** Every theme updates the URL to `/?theme=<slug>`, while direct role and topic packs (`/music`, `/politics`, `/nat-geo`, `/human-os`, `/common-thread`, `/rollcall`) continue working automatically.

## 3. How It Works Under the Hood

* **`assets/lab-workbench-registry.js`:** Holds `cityGuide.themes` (the 7 theme rooms mapped to all 17 workbenches and 13 standalones), starter search chips, and skills matrix entries.
* **`hub.js`:** Indexes every workbench, standalone, and module into one searchable corpus, powers instant local matching plus optional Cloudflare Workers AI reranking (`/api/lab-concierge`), controls the collapsible Theme Room, updates the dynamic tool count inside the footer liner note, and manages the *Wander*, *Meet Christian*, and *For Hiring Managers* overlays.
* **`styles.css`:** Renders the seven theme tiles in a balanced 4+3 centered desktop layout, 2 columns on tablets, and a clean single column on mobile viewports.

## 4. Step by Step Guide to Every Element

1. **Search Desk (`#conciergeForm`):** Type any problem, topic, or curiosity and press Enter (or tap one of the five starter chips underneath) to get the closest matching tool plus three related picks.
2. **Seven Theme Tiles (`#themeTilesGrid`):** Click any tile to expand its focused Theme Room directly below. Click the same tile again or hit **← All Themes** to collapse back to the quiet front page.
3. **Copy Theme Link (`#copyThemeLinkBtn`):** Inside any open Theme Room, copies a direct `https://cgibsonlab.com/?theme=<slug>` link to your clipboard.
4. **Wander (`#openWanderBtn`):** Opens a random postcard from anywhere in the lab, filterable by mood without repeating recent picks.
5. **For Hiring Managers (`#openHiringBtn`) & Meet Christian (`#openAboutBtn`):** Quiet slide over drawers for proof of work, curated role packs, Christian's bio, and the corporate buzzword toggle.
6. **Footer Liner Note (`#footerLinerCount`):** Automatically displays the live unique tool count quietly at the bottom of the page.

## 5. Key Terms Decoded

* **Progressive Disclosure:** Showing only the starting choices first and revealing deeper lists only when someone asks for them.
* **Semantic Reranking:** Scoring search results by meaning rather than exact word matches alone via `/api/lab-concierge`.
