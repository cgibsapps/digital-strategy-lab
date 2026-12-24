# Mender DSP Mixer — Plain-English User Manual & Architecture Guide

**Live Route:** `/projects/mender-studio/` (Vanity URL: `/mender`)  
**Workbench:** Module 06 of **Audio & Culture Curation Studio** (`/curation-studio`) · Track 03

## 1. What the Project Is (Plain-English Overview)
**Mender DSP Mixer** is a precision 10-song playlist synthesizer. Instead of relying on an opaque streaming algorithm to guess what you want, you blend up to **five seeds** (any mix of artists, reference songs, and free-form genre tags), lock the exact sonic traits you care about (Energy, Danceability, Valence, Acousticness, Instrumentalness, Speechiness, Liveness, and Tempo BPM), set a **Popularity Spectrum** from Deep Cuts to Mainstream, and generate a ranked 10-track playlist with instant 30-second audio previews.

## 2. Why It Works
* **Solves Black-Box Playlist Drift:** Standard streaming "radio" stations optimize for broad engagement and quickly drift into the same top-40 hits. Mender scores every candidate track transparently using **Euclidean Distance** across only the sliders you choose to lock.
* **Keyless & Sustainable ($0/mo):** Rather than depending on Spotify's deprecated `/audio-features` and `/recommendations` endpoints, Mender resolves live catalogs through Deezer, bridges each track's **ISRC** into ReccoBeats' free audio-feature index, and plays 30-second previews with zero logins or API paywalls.
* **Honest Guardrails:** Each mix caps any single artist at **2 tracks** so one catalog cannot dominate your 10 slots, and tracks missing measured telemetry are labeled `Est.` instead of pretending to have exact numbers.

## 3. How It Works Under the Hood
* **Frontend (`projects/mender-studio/`):** Vanilla HTML, CSS, and ES Modules (`index.html`, `styles.css`, `js/main.js`) with Day/Night theme sync, `?embed=true` workbench compatibility, and a client-side iTunes fallback for offline/local static previewing.
* **Edge Function (`functions/api/mender-synth.js`):** Cloudflare Pages Function reusing `_pairingCatalogs.js` to run live type-ahead seed searches (`GET`) and multi-seed candidate pooling, ISRC-batched ReccoBeats DSP hydration, and Euclidean RMSE + Popularity Percentile ranking (`POST`).
* **Privacy Boundary:** Zero user accounts, zero tracking cookies, and zero server-side PII; only your Day/Night theme preference is stored in browser `localStorage`.

## 4. Step-by-Step Instructions for Every Segment & Element
1. **Quick Presets (Top Strip):** Click any preset chip (*Modern Country Drive*, *Late-Night Focus*, *Underground Crate Dig*, *Sunday Acoustic*, or *High-BPM Run*) to load a ready-made seed, slider, and popularity profile and immediately synthesize a mix.
2. **Seeds & Discovery Depth (Column 1):**
   * Type at least 2 characters into **Seed Artist**, **Reference Song**, or **Genre or Vibe Tag** and pick from the live dropdown (or click **Add** for any custom genre tag). Combine up to **5 seeds** total.
   * Click `×` on any active chip to remove a seed.
   * Drag the **Popularity Spectrum** slider left for obscure **Deep Cuts (0%)**, center for **Balanced (50%)**, or right for **Mainstream (100%)**.
3. **Audio Feature Targets (Column 2):**
   * Check the box next to any of the 8 traits to lock it into scoring; uncheck traits you want left flexible.
   * Drag each locked slider to your exact target (0–100% or 60–200 BPM). Click **Reset Defaults** anytime to restore the baseline studio curve.
4. **Synthesized 10-Track Mix (Column 3):**
   * Click **Generate 10-Song Mix** in the header to build your ranked list and see how many candidates were scored.
   * Click a track's album art to play or pause its 30-second preview; click the song title to expand its measured Energy, Danceability, Valence, and Tempo readout.
   * Click **☆ / ★** to pin tracks you want to keep, **↻** to swap a single slot from the scored reserve pool, or **↗** to open that track in Spotify search.
   * Use **Copy Tracklist**, **Export CSV**, or **Resynthesize Unlocked** (replaces only unpinned slots) at the bottom of the mix card.

## 5. Key Jargon Decoded
* **Valence:** Emotional brightness of a track (0% dark/melancholic to 100% cheerful/euphoric).
* **Acousticness:** Likelihood that a song relies on organic instruments rather than electronic production.
* **ISRC:** Unique global recording identifier used to match Deezer tracks to ReccoBeats DSP features.
* **Euclidean Distance:** Multi-dimensional straight-line distance measuring how closely a track fits all locked sliders simultaneously.
* **Popularity Spectrum:** Relative rank weighting that steers your mix between underground cuts and mainstream hits.
