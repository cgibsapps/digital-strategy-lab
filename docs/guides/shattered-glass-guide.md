# Shattered Glass Will Glitter — Visual Essay Guide

## 1. What the Project Is (Plain-English Overview)
A scroll-driven visual essay dissecting Jenny's goodbye letter scene in *Someone Great*—showing how quiet voiceover bargaining ("one more kiss... one more breakfast"), a sudden loud diegetic flashback ambush, and a shift in light across fractured glass turn heartbreak into lasting gratitude.

## 2. Why It Works
The scene's emotional gut-punch isn't accidental. It works through **contrast**: calm handwritten voiceover gets crashed by loud, laughing, imperfect live memory sound, then snaps straight into twilight silence ("But that's not real, is it?"). Finally, instead of erasing the cracks, golden-hour light catches the exact same shards so they glitter.

## 3. How It Works Under the Hood
- `index.html`: Full-bleed sticky stage combining a live handwritten letter sheet, a Beat 03 diegetic flashback burst overlay, an animated SVG fractured-glass pane with golden-hour sunbeams and sparkles, and a cinema Craft HUD.
- `js/data.js`: All 6 editorial beats, progressive letter lines, diegetic flashback snippets, and final-screen Edit & Light Bay presets separated cleanly from animation logic.
- `js/main.js`: Connects `ScrollCore` to progressive line reveals, `stroke-dashoffset` glass fracture spread, rotating sunbeam light, sound-mix HUD bars, and the interactive **Edit & Light Bay**.

## 4. Step-by-Step Instructions
1. Scroll slowly through Beats 01–02 and watch the handwritten lines illuminate under the warm desk lamp while pacing slows to `HOLD: 8.4s`.
2. Scroll into Beat 03 to feel the loud diegetic flashback burst interrupt the quiet letter as the bottom Sound Mix spikes to 16 bars.
3. Cross into Beat 04 ("But that's not real, is it?") and watch the sound mix drop to 1 bar while the first glass cracks appear.
4. Scroll through Beats 05–06 as the fracture web spreads across the viewport—and then catches golden-hour sunlight and Nate's echoing `"Forever!"`.
5. On the final screen (**The Edit & Light Bay**), toggle **Diegetic Flashback Ambush** vs. **Voiceover Only**, and flip **Before Light** vs. **Let the Light In**, then click **Copy Craft Note**.

## 5. Key Jargon Decoded
- **Diegetic Sound:** Audio that exists inside the characters' physical world (laughing, shouting, wind, street noise) rather than calm narration laid over the top.
- **Voiceover:** Spoken narration heard over visuals from outside the immediate physical moment—like reading a written letter aloud.
- **Volta (Emotional Turn):** The deliberate pivot point in a speech, poem, or film scene where the tone shifts from illusion or bargaining into clear-eyed truth.
