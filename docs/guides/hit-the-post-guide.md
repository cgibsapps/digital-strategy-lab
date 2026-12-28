# Hit the Post — Plain-English User Guide

**Play Live:** `https://cgibsonlab.com/projects/hit-the-post/` *(or `/hit-the-post`)*  
**Part of:** NPR Showcase (`https://cgibsonlab.com/npr/`) — Just for Fun

---

## 1. What This Project Is
**Hit the Post** is a lighthearted 60-second public radio timing game. Behind the glass at NPR and local member stations, giant red studio clocks count toward exact "posts" (like `01:00.0`) where hundreds of local stations automatically cut in and out. If a guest finishes 19 seconds early, the producer has to fill the gap cleanly without awkward Dead Air or getting cut off mid-sentence.

## 2. Why It Works
* **Real public-radio rhythm, zero stress:** Lets anyone feel the playful clock puzzle broadcast teams juggle every day—with both a **Practice (No Rush)** mode and a **Live Ticking Clock** mode.
* **Built-in sound is muted by default:** You can safely play at work without surprising your coworkers, or turn on gentle Web Audio studio chimes whenever you want.

## 3. How It Works Under the Hood
* `projects/hit-the-post/index.html` — NPR red/black/blue shell, LED studio clock face, visual 60-second timeline bar, and 3-round badge card.
* `projects/hit-the-post/data/scenarios.js` — All 3 rounds, 9 producer cards (`+1s` to `+12s` plus a `-3s` wrap-faster trim), and 4 end-of-shift producer badges.
* `projects/hit-the-post/js/app.js` — Calculates planned out-time, draws the timeline bar, runs the optional live clock and Web Audio chimes, and builds a copyable Slack score card.
* **Privacy:** 100% client-side, zero logins, zero tracking.

## 4. Step-by-Step Instructions
1. Choose **Practice (No Rush)** to build at your own pace, or **Live Ticking Clock** for real-time studio energy.
2. Read the round setup and any **Producer Note** (for example, Round 2 asks for at least one **Local Station ID Cue (+5s)**).
3. Tap producer cards on the left (`Sponsor Read +12s`, `Button Music Bed +8s`, `Quick Host Follow-Up +7s`, `Signal Host: Wrap Faster -3s`, etc.) until the red LED clock turns green between **00:59.0** and **01:00.0**.
4. Click **Remove** on any queued card if you want to swap it out, then click **Lock & Air Feed** (or let the live clock finish).
5. Complete all 3 rounds to earn your producer badge and click **Copy Score Card for Slack** to share it with a coworker.

## 5. Key Terms Decoded
* **Hit the Post:** In music radio, 'hitting the post' means stopping right before a song's vocals begin; on NPR's news broadcast clock, 'posts' are also the exact second local stations cut away.
* **Dead Air:** Unplanned silence on live radio—even 3 seconds feels like an eternity in the studio.
* **Button Music:** Short, warm instrumental music (often guitar or piano) played between public-radio stories.
* **Underwriting:** Brief, calm sponsor thank-you announcements read on public radio instead of loud commercials.
