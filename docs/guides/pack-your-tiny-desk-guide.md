# Pack Your Tiny Desk — Plain-English User Guide

**Play Live:** `https://cgibsonlab.com/projects/pack-your-tiny-desk/` *(or `/tiny-desk`)*  
**Part of:** NPR Showcase (`https://cgibsonlab.com/npr/`) — Just for Fun

---

## 1. What This Project Is
**Pack Your Tiny Desk** is an interactive bookshelf curator and dream 3-song acoustic setlist maker inspired by NPR Music's open-office Tiny Desk concerts. Visitors decorate the famous background shelves with 5 quirky objects, pick an office crowd vibe, build a 3-song setlist with real 30-second song previews, and export a poster PNG.

## 2. Why It Works
* **Celebrates the real charm of Tiny Desk:** Mixes actual Tiny Desk shelf lore (like the Emmy hat rack, office sleigh bells, fan diorama, yellow toy duck, and gag rainforest smoke-alarm box) with classic public-radio and workday items.
* **Real music previews with zero login:** Uses keyless iTunes Search JSONP so anyone can search real songs and hit **Play 30s** right in the browser, with a clean manual fallback if a work firewall blocks Apple previews.

## 3. How It Works Under the Hood
* `projects/pack-your-tiny-desk/index.html` — Illustrated SVG Tiny Desk & bookcase stage, 16-item shelf picker, 3-song setlist builder, and export buttons.
* `projects/pack-your-tiny-desk/data/desk-data.js` — All 16 custom SVG shelf objects and stories, 3 office crowd vibes, and 4 starter music presets.
* `projects/pack-your-tiny-desk/js/app.js` — Updates the illustrated desk and crowd silhouettes live, runs keyless iTunes 30-second audio previews, saves your desk in `localStorage`, and draws a downloadable 1200x760 PNG poster via HTML5 Canvas.

## 4. Step-by-Step Instructions
1. Pick a starter vibe at the top (*Warm Indie & Folk*, *Neo-Soul & Groove*, *Late-Afternoon Jazz*, or *Roots & Strings*), or start editing right away.
2. Tap up to **5 shelf objects** to place them onto the illustrated bookcase—click any placed item on the shelf to read its story, or hit **Shuffle 5 Shelf Items**.
3. Choose an **Office Crowd Vibe** to watch the hallway audience grow or thin out beside the desk.
4. Enter your dream artist name and desk note, click **Play 30s** on any song in your setlist, or search any real artist/song and assign it to `#1`, `#2`, or `#3`.
5. Click **Download Poster PNG** or **Copy Text Card** to share your dream Tiny Desk with coworkers.

## 5. Key Terms Decoded
* **Tiny Desk:** NPR Music's iconic live acoustic concert series filmed right behind a real office desk in Washington, DC.
* **JSONP Preview Search:** A lightweight, password-free browser lookup that fetches 30-second public song samples directly from Apple's catalog.
