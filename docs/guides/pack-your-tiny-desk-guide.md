# Pack Your Tiny Desk: User Guide

**Play Live:** `https://cgibsonlab.com/projects/pack-your-tiny-desk/` *(or `/tiny-desk`)*  
**Part of:** NPR Showcase (`https://cgibsonlab.com/npr/`), Just for Fun

---

## 1. What This Project Is
**Pack Your Tiny Desk** is an interactive bookshelf curator and dream 3-song acoustic setlist maker inspired by NPR Music's open-office Tiny Desk concerts. Visitors decorate the background shelves with 5 objects, pick an office crowd vibe, build a 3-song setlist with real 30-second song previews, and export a poster PNG.

## 2. Why It Works
* **Mixes real Tiny Desk shelf staples with personal picks:** Includes real shelf lore (Emmy hat rack, office sleigh bells, fan diorama, yellow toy duck, rainforest smoke-alarm box) alongside personal picks like a 6LACK *Since I Have a Lover* vinyl, glowing chicken tender lamp, and Houston Texans horseshoe.
* **Real music previews with no login:** Uses keyless iTunes Search JSONP so anyone can search real songs and hit **Play 30s** right in the browser, with manual song entry if a network blocks Apple previews.

## 3. How It Works Under the Hood
* `projects/pack-your-tiny-desk/index.html`: Illustrated SVG Tiny Desk and bookcase stage, 16-item shelf picker, 3-song setlist builder, and export buttons.
* `projects/pack-your-tiny-desk/data/desk-data.js`: All 16 illustrated shelf objects and notes, 3 office crowd vibes, and 4 starter music presets (with bonus swap-in picks).
* `projects/pack-your-tiny-desk/js/app.js`: Updates the desk and crowd silhouettes live, runs keyless iTunes 30-second audio previews, saves your desk in `localStorage`, and draws a downloadable 1200x760 PNG poster via HTML5 Canvas.

## 4. Step-by-Step Instructions
1. Pick a starter vibe at the top (*Big Vocals & Late-Night Drama*, *Smooth R&B & Slow Grooves*, *Sharp Lyricists & Alt-Rap*, or *Texas Roads & Acoustic Confessions*), or jump right into editing.
2. Tap up to **5 shelf objects** to place them onto the illustrated bookcase. Click any placed item on the shelf to read its note, or hit **Shuffle 5 Shelf Items**.
3. Choose an **Office Crowd Vibe** to change the hallway audience beside the desk.
4. Enter your dream artist name and desk note, click **Play 30s** on any song in your setlist, swap in bonus picks for that vibe, or search any real artist/song and assign it to `#1`, `#2`, or `#3`.
5. Click **Download Poster PNG** or **Copy Text Card** to share your dream Tiny Desk.

## 5. Key Terms
* **Tiny Desk:** NPR Music's live acoustic concert series filmed behind an office desk in Washington, DC.
* **JSONP Preview Search:** A lightweight, password-free browser lookup that fetches 30-second public song samples from Apple's catalog.
