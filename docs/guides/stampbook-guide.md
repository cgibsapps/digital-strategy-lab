# Stampbook: 50-List Travel Bucket-List Atlas — Plain-English User Guide

## 1. What Stampbook Is (Plain-English Overview)
**Stampbook** is a zero-login travel bucket-list atlas and milestone tracker built for `cgibsonlab.com` and embedded inside the **Rollcall & Smart Travel Command Suite** workbench.

Instead of handing you an empty box, Stampbook ships pre-loaded with **50 curated bucket lists across 6 filterable themes** backed by an **855-place connected Place Graph**:
* **Geography (15 Lists):** All 7 Continents, All 195 Countries, 6 Continental Slices (South America, Africa, Europe, Asia, North America & Caribbean, Oceania), All 50 US States (+DC), All 50 US State Capitals, All 13 Canadian Provinces & Territories, All 8 Australian States & Mainland Territories, All 5 US Territories, 6 European Microstates, and Top 20 Iconic World Cities.
* **Attractions & Landmarks (9 Lists):** 7 Natural Wonders, New 7 Wonders, 7 Ancient Wonders, 12 Iconic UNESCO Heritage Sites, World's 15 Most Visited Museums, 12 Top Theme Parks & Resort Worlds, 12 Iconic Skyscrapers & Bridges, 12 Greatest Castles & Palaces, and 10 Greatest Zoos, Aquariums & Botanical Gardens.
* **Nature & Adventure (12 Lists):** All 63 US National Parks, Seven Summits, 50 US State Highpoints, Top 15 World Ski Resorts, Africa's 8 Flagship Safari Parks, 8 Once-in-a-Lifetime Natural Phenomena, 8 Iconic Volcanoes/Glaciers/Reefs, 10 Dream Islands, 12 World's Greatest Hiking Trails, 10 Best Snorkeling & Scuba Sites, 10 Dark-Sky Sanctuaries, and 12 Iconic Beaches & Coastlines.
* **Sports & Stadiums (7 Lists):** All 30 MLB Ballparks, All 30 NFL Stadiums (covering all 32 teams), All 30 NBA Arenas, All 32 NHL Arenas (shared venues auto-sync with NBA!), 20 Major World Soccer Stadiums, 15 Iconic College Football Cathedrals, and 12 Golf, Tennis & Motorsport Classics.
* **Culture, Food & Music (4 Lists):** 12 World Street-Food & Coffee Capitals, 12 Legendary Wine, Whisky & Culinary Trails, 10 Iconic Live Music & Cultural Pilgrimages, and 10 World's Great Libraries & Bookshops.
* **Journeys & Quick Wins (3 Lists):** 10 World's Greatest Scenic Drives, 8 Legendary Scenic Train Rides, and 12 Long-Weekend "Quick-Win" Escapes.

**The Core "Aha" Moment:** Stamp **Fenway Park**, **The Louvre**, **Niseko United**, or **Zion National Park** once, and Stampbook ripples that single checkmark upward across its parent state/province, country, continent, and any shared multi-league arena or wonder list automatically.

---

## 2. Why It Works
* **Theme Filters Prevent List Fatigue:** Having 50 rich checklists is fun only if you can slice them cleanly. Eleven balanced defaults load on Day 1, while one click on **Sports**, **Attractions**, **Nature**, **Culture**, **Journeys**, or **Geography** surfaces the exact quests you care about.
* **Eliminates Double-Entry Across Leagues & Geography:** Shared NBA/NHL buildings (MSG, TD Garden, United Center, Scotiabank Arena, Capital One Arena, etc.) share one canonical ID, and every venue links upward to its US state, Canadian province, Australian state, country, and continent.
* **Turns Tracking Into Real Trips:** The **Where Next?** engine evaluates every list you track and recommends single multi-milestone trips (like *London & Paris Eurostar*, *NYC & Boston Historic Venues Run*, or *Utah's Mighty 5*) with a **Quick-Win / Weekend Momentum** filter.

---

## 3. How It Works Under the Hood
* `projects/stampbook/js/data/placesData.js` — 855 verified canonical places with upward `parents` links and breadth-first ancestor resolution.
* `projects/stampbook/js/data/curatedLists.js` — `LIST_THEMES` (6 themes) + all 50 curated bucket lists referencing canonical place IDs.
* `projects/stampbook/js/data/communityLists.js` — 6 pre-seeded "User-Created" community decks + 14 high-leverage multi-stop trip combos.
* `projects/stampbook/js/services/storageAdapter.js` — Stage 1 `LocalStorageAdapter` (`stampbook_personal_v1`, zero PII, `#list=...` URL-hash sharing) pre-wired to upgrade seamlessly to Stage 2 `D1ApiAdapter` (`/api/stampbook-lists`) when Cloudflare D1 is bound.

---

## 4. Step-by-Step Instructions for Every Element
1. **Filter by Theme (Tab 01):** Use the **My Tracked Lists / Browse All 50 Pre-Loaded Lists** toggle and click any Theme pill (`Geography`, `Attractions`, `Nature`, `Sports`, `Culture`, `Journeys`, `My Custom`). Use the search box to jump straight to any list (e.g., type `NFL`, `Ski`, `Museums`, or `Capitals`). When browsing a theme in `All 50` mode, tap **+ Track All in Theme** or tap `+` on any individual list to pin it to your active deck.
2. **Interactive World Atlas SVG:** Click any continent silhouette to filter the active list's stops to that region; click **Reset Region** to view all stops again.
3. **Stamp, Wishlist & Memories:** Click **+ Been There** to trigger Cross-List Ripple; click **☆** to wishlist; click **✎** on stamped places to log the trip year and a favorite memory.
4. **Where Next? (Tab 02):** Filter by **Quick-Win / Weekend Momentum** or continent, then click **★ Wishlist Trip** or **✓ Already Did This** to act on a high-leverage itinerary.
5. **Community & Custom Lists (Tab 03):** Choose **Private** (local-only) or **Public ("User-Created")**, pick a Theme, add canonical stops from the 855-place search or type free-text custom stops, and copy a `#list=...` share link.
6. **Passport Snapshot (Tab 04):** View your Traveler Archetype, 8-metric ledger (including Sports Venues, Top Museums, and Ski Resorts), earned badges, clipboard summary, printable PDF view, and JSON backup/restore.

---

## 5. Key Jargon Decoded
* **Place Graph:** The 855-place network linking venues, landmarks, parks, and capitals upward to states, provinces, countries, and continents.
* **Cross-List Ripple:** Automatic upward syncing so checking one specific destination updates every connected bucket list at once.
* **StorageAdapter:** Clean local-first persistence layer ready to flip Public "User-Created" lists to live Cloudflare D1 global sync without changing frontend UI code.

---

## 6. Stage 2 Free Cloudflare D1 Community Features
When `STAMPBOOK_DB` is bound in Cloudflare Pages (`docs/stampbook-stage2-setup.md`), Stampbook automatically unlocks global Stage 2 features at **$0/month** while keeping personal stamps and Private lists strictly local:
* **Global "User-Created" Directory:** Public lists published by any traveler appear worldwide in Tab 03 with **Trending**, **Most Adopted**, **Most Upvoted**, and **Newest** sorting plus theme & keyword filters.
* **4-Digit Author Edit PIN (Zero Accounts):** Setting an optional 4-digit PIN when publishing lets you edit or delete your list later from any device (salted SHA-256 hashed on Cloudflare Edge; never stored in plaintext).
* **Live Community Upvotes & Adoptions:** Clicking **▲** or **+ Adopt** updates real global counters in D1.
* **Short Shareable Deep-Links (`?list=sb_...`):** D1-published public lists share via compact URLs instead of long base64 hashes (Private lists continue using zero-server `#list=...` hash links).
* **Zero-PII Spam & Safety Guardrails:** Blocks spam URLs and abusive language server-side, caps hourly publishes per daily-salted IP hash, and includes a **⚑ Report** button that automatically hides lists flagged by 3+ unique travelers.
