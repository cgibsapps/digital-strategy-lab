# Stampbook: Travel Bucket-List Atlas — Plain-English User Guide

## 1. What Stampbook Is (Plain-English Overview)
**Stampbook** is a zero-login travel bucket-list tracker and inspiration atlas built for `cgibsonlab.com` (and designed to plug directly into the **Travel Command Suite** workbench).

Instead of handing you a blank text box and expecting you to remember where you want to go, Stampbook comes pre-loaded with **15 curated global and regional bucket lists**—covering the **7 Natural Wonders**, **New 7 Wonders**, **7 Wonders of the Ancient World**, **All 7 Continents**, **Seven Summits**, **All 195 UN-Recognized Countries** (plus standalone slices for **Africa**, **South America**, **Europe**, **Asia**, **North America**, and **Oceania**), **All 50 US States (+ optional Washington, D.C.)**, **All 63 US National Parks**, and **All 8 States & Mainland Territories of Australia**—plus a **Community Hub** where travelers can publish **Public ("User-Created")** lists or save **Private** personal lists.

**The Core "Aha" Moment:** Checking off a single place ripples automatically across every list it belongs to. Click **Been There** on *Grand Canyon* once, and Stampbook simultaneously updates *7 Natural Wonders*, *63 US National Parks*, *All 50 US States (Arizona)*, *All 195 Countries (United States)*, and *All 7 Continents (North America)*—then immediately recalculates which single next trip will clear the most remaining milestones at once.

---

## 2. Why It Works (Behavioral Design & Honest Guardrails)
* **Fixes "Blank-Page & 0/195 Paralysis":** Staring at 195 countries makes most people close the tab. Mixing achievable regional lists (South America's 12 countries, Australia's 8 states/territories, 6-stop road-trip lists) with lifelong wonders gives you momentum right away.
* **Eliminates Double-Entry Friction:** On standard checklist apps, visiting Machu Picchu forces you to update four separate trackers manually. One connected Place Graph keeps all curated and custom lists 100% synced.
* **Turns Tracking Into Action ("Where Next?"):** Instead of only looking backward at where you have been, the **Where Next?** engine surfaces high-leverage trips (like *Utah's Mighty 5* clearing 5 National Parks + Utah in one week, or *Egypt* clearing Africa + Egypt + the lone surviving Ancient Wonder) and includes a **Quick-Win / Weekend Momentum** filter for realistic 3-to-5-day trips.
* **Honest Editorial Guardrails:** Stampbook candidly flags real-world nuances—such as the fact that 6 of the *7 Ancient Wonders* no longer stand (so checking them tracks visiting their historic ruins/sites), and that Oceania's *Seven Summit* has two accepted definitions (Mt. Kosciuszko day-hike vs. Puncak Jaya expedition).
* **Privacy First:** Zero user accounts, zero passwords, and zero personal data sent to a server. Personal stamps, trip notes, and Private lists never leave your browser.

---

## 3. How It Works Under the Hood
* **File Architecture (`/projects/stampbook/`):**
  * `index.html` — Warm paper-and-ink editorial layout (`data-track="planners-utilities"`), collapsible plain-English walkthrough drawer, `?embed=true` workbench mode, and linked `/assets/lab-jargon-tooltips.js`.
  * `styles.css` — Responsive mobile-first layout, tactile cartographic styling, and clean `@media print` rules for saving your Passport Snapshot as a PDF.
  * `js/data/placesData.js` — Canonical Place Graph of **380 verified destinations** with upward `parents` links and a breadth-first ancestor resolver (`getAncestorIds`).
  * `js/data/curatedLists.js` — All 15 official starter lists referencing canonical IDs so progress never drifts out of sync.
  * `js/data/communityLists.js` — 6 pre-seeded "User-Created" community decks and 12 curated high-leverage multi-stop trip combos.
  * `js/engine/atlasEngine.js` — Pure logic for Cross-List Ripple stamping (adding ripples upward; unchecking removes only the clicked item so you never erase other trips), "Where Next?" scoring, continent stats, and Traveler Archetype badges.
  * `js/components/worldAtlasSvg.js` — Dependency-free inline SVG continent map that updates live as you stamp destinations and acts as a clickable region filter.
  * `js/services/storageAdapter.js` — **Stage 1 → Stage 2 Storage Seam**:
    * **Stage 1 (Active in v1):** `LocalStorageAdapter` persists personal stamps (`stampbook_personal_v1`) and local user-published lists (`stampbook_public_lists_v1`), plus encodes any custom list into a compact `#list=...` URL hash for zero-backend sharing.
    * **Stage 2 (D1-Ready):** `StampbookStorageService.checkHealth()` quietly probes `/api/stampbook-lists?health=1` on load. Whenever you deploy `docs/stage2-d1/stampbook-lists.js` to `functions/api/stampbook-lists.js` and bind a Cloudflare D1 database (`STAMPBOOK_DB`) with `docs/stampbook-d1-schema.sql`, Public "User-Created" lists automatically switch to live global cloud sync while personal stamps and Private lists stay local.

---

## 4. Step-by-Step Instructions for Every Segment & Element

### Top Header & Quick-Stats Ribbon
1. **Storage Status Pill (`Local Mode (D1-Ready)` / `Live Cloud Sync`):** Click to inspect your active storage adapter, privacy boundary, and Stage 2 Cloudflare D1 upgrade status (includes a **Re-Check D1 Endpoint** button).
2. **Summary Stat Tiles:** Displays live totals for *Countries (/195)*, *Continents (/7)*, *US States (/50)*, *US Parks (/63)*, and *Wonders (/21)*.
3. **Auto-Ripple Toggle:** Keep checked to let child destinations automatically stamp their parent state, country, and continent. Uncheck if you prefer strict item-by-item manual control.
4. **Load Sample Explorer:** Populates a realistic 32-stop sample passport in one click so you can explore the map, recommendations, and Passport Snapshot right away.

### Tab 01 — My Lists & Atlas
1. **Interactive World Atlas Map:** Click any continent silhouette to filter the active list to places in that region. Click the same continent again—or hit **Reset Region**—to return to All Regions.
2. **+ Starter Lists Button:** Opens the 15-list catalog drawer so you can turn curated lists (like *Seven Summits*, *Australia States*, or *Countries in Europe*) on or off in your sidebar. Hiding a list never deletes your stamps.
3. **Your Bucket Lists Sidebar:** Click any curated, Private, or adopted User-Created list to inspect its stops and progress bar.
4. **Search & Status Filter Pills (`All`, `Remaining`, `Been There`, `Wishlist`):** Narrow long lists (like 195 countries or 63 National Parks) instantaneously.
5. **Place Cards:**
   * Click **+ Been There** to stamp a stop (triggers the Cross-List Ripple toast). Click **✓ Been There** again to remove just that stop.
   * Click **☆ / ★** on unvisited stops to tag them for your **Wishlist / Next Up** radar.
   * Click **✎** on stamped stops to save a **Year Visited** and short **Favorite Memory / Tip**.
6. **Optional Bonus Bar:** On *All 50 US States*, toggle **Include Washington, D.C.** on or off.

### Tab 02 — Where Next?
1. **Quick-Win / Weekend Momentum Toggle:** Filters suggestions down to realistic 3-to-5-day trips (e.g., Appalachian Park Loop, Yucatan Long Weekend, Southwest Red Rocks).
2. **Continent Dropdown:** Focus trip ideas on a single part of the world.
3. **Recommendation Cards:** Each card shows how many tracked milestones and active lists one trip will clear, plus matches against your Wishlist. Click **★ Wishlist Trip** to star all unvisited stops from that itinerary, or **✓ Already Did This** to stamp the entire cluster at once.

### Tab 03 — Community & Custom Lists
1. **Create a Custom Bucket List (Left Panel):**
   * Choose **Private List** (stays strictly in your browser) or **Public ("User-Created")** (added to the Community Hub with your creator handle).
   * Enter a **List Title**, **Theme**, **Stamp Emblem**, optional **Creator Handle**, and **Short Pitch**.
   * **Add Stops:** Search the 380-place **Canonical Place Graph** (so your custom list connects into Cross-List Ripple!) **OR** type any free-text custom experience (e.g., *"See the Northern Lights in Tromso"*) and click **Add Stop**.
   * Click **Save Private Bucket List** or **Publish Public ("User-Created") List**.
2. **Community Hub & Your Private Lists (Right Panel):**
   * Filter Community lists by theme, click **+ Adopt List** to track a community deck alongside your curated lists, **Inspect** to jump straight into it, or **Share Link** to copy a compact `#list=...` URL that lets any friend preview and import your list with zero login.
   * When someone opens a `#list=...` URL, a blue **Shared Bucket List Link** banner appears at the top offering one-click import to either Private Lists or the Community Hub.

### Tab 04 — Passport Snapshot
1. **Traveler Ledger Card:** Shows your earned **Traveler Archetype** (*Weekend Momentum Explorer* up to *World-Class Cartographer*), total stamp seal, 8-metric grid, earned badges, and 100%-completed lists.
2. **Share & Backup Controls:**
   * **Copy Passport Summary Text:** Copies a crisp shareable summary to your clipboard.
   * **Print / Save Passport PDF:** Opens a clean print layout hiding navigation clutter.
   * **Download / Import JSON Backup:** Export or restore all stamps, trip memories, wishlist items, and custom lists across devices.
   * **Clear All Stamps & Reset:** Wipes local browser storage after a confirmation prompt.

---

## 5. Key Jargon Decoded
* **Place Graph:** A connected directory of places where specific stops link upward to their parent state, country, and continent so one checkmark updates every related checklist.
* **Cross-List Ripple:** Stampbook's automatic sync engine that credits parent destinations across all tracked lists when you stamp a child stop.
* **195 UN-Recognized Countries:** The 193 United Nations Member States plus the 2 permanent non-member observer states (Vatican City and Palestine).
* **Seven Summits:** The tallest mountain on each of the seven continents (noting both Mt. Kosciuszko and Puncak Jaya for Oceania).
* **Storage Adapter:** A clean code interface that lets the app run 100% locally in `localStorage` today and swap smoothly to a Cloudflare D1 cloud database later without rewriting the UI.
* **URL Hash State (`#list=...`):** Encoding a custom bucket list into the part of the web link after `#` so you can share lists directly with friends without needing a server or user accounts.
