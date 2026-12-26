# The Analog Button — Plain-English User & Architecture Manual

## 1. What The Analog Button Is (Plain-English Overview)
**The Analog Button** (`/projects/analog-button/`, vanity URL `/analog`) is a one-tap offline activity generator designed to break the phone-scrolling loop in under 10 seconds. Tap one unmistakable button and it deals out a concrete, phone-free mission from a pre-loaded deck of **1,292 curated ideas** (plus community-submitted ideas)—never repeating an activity you have already seen.

You can leave all filters off for pure surprise, or dial in up to **21 "This vs. That" qualifiers** (starting with the Core 5: *Inside vs. Outside*, *Free vs. Cheap vs. Pricey*, *Right Here vs. Nearby vs. Far Away*, *Typical vs. Out There*, and *Lowkey vs. Highkey*). Once you like an idea, one click stamps an event onto your calendar **right at that exact minute** for the length of the activity so scrolling back through your calendar months later shows real life instead of blank afternoons.

---

## 2. Why It Works
- **Kills Decision Fatigue With Progressive Disclosure:** Most filter tools dump 21 checkboxes onto your screen at once and cause paralysis. The Analog Button puts the big tactile button and Core 5 pills above the fold, keeping the other 16 qualifiers tucked inside a collapsible 3-group drawer.
- **Zero Dead Ends (Graceful Relaxation):** If you turn on 12 strict filters at once and zero exact matches exist, the engine never throws an annoying *"No Results Found"* error. Instead, it scores every unseen card using **Weighted Hamming Distance** (prioritizing hard logistical limits like Inside/Outside, Free, and Distance) and shows the closest match with a clear badge naming which 1–2 markers flexed.
- **Bridges Screen to Real Life:** Generating an idea on a screen isn't enough—you need a commitment hook. Stamping the activity onto your calendar *starting this exact minute* (via a 1-click `.ics` download or Google Calendar deep-link) plus saving a receipt to your local Offline Memory Shelf turns a whim into a remembered afternoon.
- **Honest Guardrails:** Zero logins, zero tracking, zero ads, and zero phone-based activities. Community ideas must pass an automatic non-vulgar, zero-PII, screen-free, and duplicate check—and must tag all 21 qualifiers so every user-created card fits seamlessly into the filter engine.

---

## 3. How It Works Under the Hood
| File | Everyday Role | What It Does |
| --- | --- | --- |
| `projects/analog-button/index.html` | The Skeleton | Page layout, tactile Big Button, Core 5 bar, 16-more drawer, Calendar panel, Memory Shelf, 3-step Submission Studio, and `? Tour` modal. |
| `projects/analog-button/styles.css` | Paint & Layout | Warm editorial styling matching `/editorial-theme.css`, mobile-first cards, and `?embed=true` / `?app=true` compact views. |
| `data/qualifiers.js` | The 21 Rules | Canonical definitions, choice labels, group buckets, and mismatch weights for all 21 "This vs. That" qualifiers. |
| `data/activities-catalog.js` | Fact Sheet (1,292 Missions) | Compact array of tuples `[id, title, prompt, durationMins, markers21, category]` keeping 1,290+ missions fast and tiny. Wildcard `*` means an activity works on either side of a qualifier. |
| `data/blocklist.js` | Cleanliness List | Normalized profanity, vulgarity, slur, harmful-act, screen-activity, URL, email, and phone patterns. |
| `js/matchEngine.js` | Calculator Brain | Unpacks tuples, tracks `seenIds` in `localStorage` (`cgibsonlab_analog_seen_v1`), shuffles via Fisher-Yates, and runs Weighted Hamming Distance fallback. |
| `js/calendarExport.js` | Calendar Stamper | Captures exact local current minute, builds RFC 5545 `.ics` files in memory (`Blob`), builds Google Calendar deep-links, and persists the Offline Memory Shelf (`cgibsonlab_analog_log_v1`). |
| `js/moderation.js` | Cleanliness Gate | Strips accents/zero-width characters, decodes leetspeak (`3→e`, `$→s`, `@→a`), rejects vulgar/PII/URL/screen content, and checks title similarity (Jaccard > 0.72) to block duplicates. |
| `js/poolAdapter.js` | Storage Seam | Stage 1 uses `localStorage` + URL-hash shareable cards (`#card=...`); Stage 2 auto-detects `/api/analog-pool` (Cloudflare Pages Function + D1) for a live global community pool at `$0/mo`. |
| `js/ui.js` & `js/main.js` | Painters & Traffic Cop | Renders every view and connects clicks, modals, toasts, and keyboard escapes cleanly. |

**Privacy Boundary:** In Stage 1 (local/static), your seen deck, offline memory notes, and personal submissions stay 100% inside your own browser's `localStorage`. In Stage 2 (Cloudflare D1), only the approved activity text, 21 markers, and optional nickname are stored in D1; IP addresses are one-way hashed strictly for a 5-per-hour rate limit and never displayed.

---

## 4. Step-by-Step Instructions for Every Segment & Element
1. **Tap "Give Me Something Offline" (Big Button):** Deals one unseen screen-free activity immediately, marks its ID as seen in your browser notebook so it won't repeat, and updates the remaining count below the button.
2. **Read the Active Mission Card:** Check the Category badge, whether it's from the **Curated Catalog** or **User-Created**, the concrete action prompt, and its Core 5 qualifier tags. Click **Inspect all 21 "This vs. That" markers** to expand the remaining 16 tags.
3. **Adjust Length & Block Your Calendar Right Now:**
   - Tap any quick duration pill (`15m`, `25m`, `30m`, `45m`, `60m`, `90m`, `2h`) to adjust the event length. Watch the live time preview update (`Now → Now + Duration`).
   - Tap **Block Calendar Now (.ics)** to download an instant `.ics` file (on iPhone/Mac/Outlook, tapping it opens the native "Add Event" sheet in one tap), **or** tap **Add to Google Calendar Now** to open a pre-filled Google Calendar event stamped to this exact minute.
4. **Log What Happened (Memory Log):** Click **Memory Log** in the top bar anytime to see every activity you stamped, type a 1-sentence *"What actually happened?"* reflection, or click **Export Journal (.md)** to download your offline diary.
5. **Tune the Core 5 & 16 Extra Qualifiers:**
   - Click any pill in the **Core 5** panel (Setting, Budget, Distance, Conventionality, Vibe) to filter the deck. Clicking an active pill again returns it to **Any**.
   - Click **Tune 16 More Qualifiers** to open the 3 extra packs (*Logistics & Time*, *Body & Mind*, *Social & Texture*). The live counter updates with every tap.
   - Use **Clear Filters** to reset all 21 dials to Any, or **Reset Seen Deck** if you want to recycle previously dealt cards.
6. **Add Your Own Non-Vulgar Activity (+ Add to the Pool):**
   - Click **+ Add to the Pool** in the header.
   - **Step 1:** Enter a concrete title (5–70 chars), a 1-sentence phone-free prompt (15–200 chars), slide the duration (10–240 min), choose a category, and add an optional nickname.
   - **Step 2 (3 quick screens of 7 pills):** Tag **all 21 "This vs. That" markers**. Watch the progress bar climb to `21 / 21 markers tagged`—the **Add to the Pool** button unlocks automatically once all 21 are selected.
   - **Step 3:** Tap **Add to the Pool**. The cleanliness, screen-free, zero-PII, and duplicate gate runs automatically. Approved ideas join the live pool immediately with a **`User-Created`** badge, and you can tap **Copy Shareable Card Link** to text the card to a friend.

---

## 5. Key Jargon Decoded
- **`.ics` (iCalendar file):** A tiny universal calendar slip that Apple Calendar, Outlook, and Google Calendar all understand—think of it like a printed appointment card your calendar app can read in one tap.
- **UTC Timestamp:** Universal time used inside calendar files (`20261225T235000Z`) so your calendar converts it cleanly into your exact local time zone without daylight-saving bugs.
- **Fisher-Yates Shuffle:** The gold-standard way for a computer to shuffle a deck of cards so every unseen activity has a truly equal chance of appearing next.
- **Wildcard (`*`):** A flexible placeholder inside an activity's 21-character code meaning *"this activity works great on either side of this qualifier"* (like sketching indoors during Daylight or After Dark).
- **Weighted Hamming Distance:** A simple mismatch score counting how many of your selected filters an activity misses, giving extra priority to hard constraints like Inside/Outside, Free, and Distance so strict searches still surface the closest match.
- **Leetspeak Normalization:** Translating disguised letters like `3→e`, `$→s`, or `@→a` before running a profanity check so cheap spelling tricks can't sneak vulgarity into the community pool.
- **Jaccard Similarity:** A quick word-overlap ratio (`shared words ÷ total unique words`) used to spot near-duplicate titles before someone submits an activity that's already in the deck.
- **Storage Adapter:** A plug-in seam that lets the exact same app save to your browser (`localStorage`) during local development and switch automatically to a global database (`Cloudflare D1`) in production.
- **URL Hash (`#card=...`):** Extra data tucked after a `#` at the end of a web link so you can share a custom card directly with a friend with zero server required.
- **Cloudflare D1:** A lightweight serverless SQLite database running on Cloudflare's edge network with a generous free tier—ideal for storing approved community ideas at `$0/mo`.
