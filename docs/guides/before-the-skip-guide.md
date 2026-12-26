# Before the Skip — The 30-Second Cliff Guide

## 1. What the Project Is (Plain-English Overview)
A scroll-driven music and attention visual essay with **synced playback of Mike Posner & Matthew Schuler's "Perfect"**—showing how streaming's 0:30 payout cliff shrank average hit song intros from 21 seconds down to 4 seconds, and why patient songs still hit harder.

## 2. Why It Works
Instead of only describing musical patience, pressing play once locks the animated waveform playhead to the real song's elapsed time so you literally hear and watch *"Perfect"* take its time crossing the crimson `0:30 PAYOUT CLIFF`.

## 3. How It Works Under the Hood
- `js/main.js`: Integrates the official **YouTube IFrame Player API** (`QtcrAzpNvNw`) inside a sleek compact dock in the sticky studio deck, polling `player.getCurrentTime()` inside `requestAnimationFrame` to drive the Retina HTML5 Canvas waveform—plus a zero-asset Web Audio synth contrast tool on the final screen.

## 4. Step-by-Step Instructions
1. Click **Play "Perfect" & Start Scrolling** in the hero (or inside the sticky studio deck) to unlock browser audio and sync the green live playhead.
2. Scroll through Beats 01–05 as the waveform contrasts the 1975–2008 Album Era, the 2016–2026 Algorithm Era, and Mike Posner's *"Perfect"*.
3. Use `0:00` anytime to restart the opening, or scroll to the final screen to test **Patient Album Intro** vs. **2026 Algorithm Edit** on the 30-second synth contrast.

## 5. Key Jargon Decoded
- **30-Second Payout Threshold:** Streaming's royalty rule where plays under 30 seconds earn $0.00.
- **Dynamic Range:** The contrast between quiet space and loud peaks that makes a chorus feel earned.
- **YouTube IFrame API:** YouTube's official browser API for syncing playback time (`getCurrentTime()`) with custom visualizations.
