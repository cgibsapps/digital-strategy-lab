# Pairing Engine v3 — Plain-English User Manual & 4-Stage Architecture Guide

**Live Route:** `/projects/pairing-engine-v3/` (and Tab 01 inside `/curation-studio`)  
**Track:** Track 03 · Smart Matchers & Discovery

## 1. What the Project Is (Plain-English Overview)
**Pairing Engine v3** is a cross-media book, film, and music recommender built with the same **4-stage funnel** used by Meta, Spotify, and Netflix—running completely at **$0/month** on Cloudflare Pages without overwriting your v2.1 Pairing Table.

Instead of asking one language model to guess recommendations in a single shot (which skews heavily toward the most famous novels and drops off on niche artists), v3 separates **Retrieval**, **Neural Ranking**, **Diversity Re-Ranking**, and **Closed-Loop Feedback**—and opens up the black box with a live **Algorithm X-Ray** on every card plus a **5-color hex swatch palette** tailored to your lens.

**The Core “Aha” Moment:**  
Click **👍 Spot On** or **👎 Not This Vibe** on any recommendation card, or slide **Discovery Spectrum** from `Mainstream Icons` toward `Deep Cuts`. Watch the **4-Stage Pipeline Bar** light up with `Rocchio Active` and immediately re-rank the entire board around your live session taste vector.

## 2. Why It Works
Single-prompt LLM recommenders fail on consistency and non-mainstream catalog depth. Breaking the job into four specialized stages solves every weakness cleanly:
1. **Stage 1 (Multi-Source Retrieval):** Gathers 60–100 verified candidates in parallel from **Cloudflare Vectorize** (768-dim dense embeddings via `bge-base-en-v1.5`), live **Collaborative Graphs** (TMDB `/recommendations`, Deezer `/related`, ReccoBeats DSP tracks, ListenBrainz, Open Library), and a verified starter corpus—guaranteeing zero hallucinated titles.
2. **Stage 2 (Neural Cross-Encoder + Multi-Objective Ranker):** Sends the shortlist to Workers AI's **`@cf/baai/bge-reranker-base`** Cross-Encoder to score `(seed, candidate)` jointly, then blends 5 transparent signals: Neural Rerank, Semantic Vector similarity, Collaborative Graph overlap, 8-Axis DNA lens alignment, Discovery Spectrum fit, and **Bayesian-smoothed** Cloudflare D1 crowd CTR.
3. **Stage 3 (MMR Diversity + 5-Color Swatch + Post-Ranking Explanations):** Applies **Maximal Marginal Relevance (MMR)** so duplicate creators never clutter your board or Swap runner-ups, generates a 5-color hex palette for your lens, and uses Workers AI *only at the very end* to write sharp 1-sentence explanations for the 3 already-verified winners.
4. **Stage 4 (Closed-Loop Feedback):** Runs a live **Rocchio Update** in your session (`v_session = v_seed + 0.35·liked − 0.45·disliked`) and logs anonymous, zero-PII aggregate clicks and impressions to Cloudflare D1 so the engine genuinely learns over time.

## 3. How It Works Under the Hood
* **Frontend:** `projects/pairing-engine-v3/` (`index.html`, `styles.css`, `data/starter-corpus.js`, `js/v3EngineClient.js`, `js/apiClient.js`, `js/ui.js`, `js/main.js`).
* **Cloudflare Edge Functions:** `functions/api/v3-recommend.js` (4-stage funnel), `functions/api/v3-feedback.js` (anonymous D1 logger), `functions/api/_v3Engine.js` (vector math, Rocchio, multi-objective ranker, MMR, palette), and `functions/api/_v3StarterCorpus.js` (90 verified starter works).
* **Infrastructure Assets:** `docs/pairing-v3-d1-schema.sql` (D1 feedback & item-stats tables) and `scripts/seed-pairing-v3-vectorize.mjs` (batch Harvester + 768-dim BGE embedder for up to 5,000 works).
* **Privacy:** Zero accounts, zero cookies, zero IP addresses or personal identifiers logged to D1.

## 4. Step-by-Step Instructions for Every Element
1. **Top Bar & Lighting Toggle:** Check the live **4-Stage Status Pill** to see which Cloudflare primitives are online (`Vectorize 768d`, `Cross-Encoder AI`, `D1 Crowd`). Flip between **Gallery Day** and **Listening Night** anytime (defaults automatically to your local clock).
2. **Search Deck & Quick Seeds:** Filter by **All / Books / Films & TV / Music**, type any title or artist, or click a **Quick Seed** chip / **✦ Surprise Seed**.
3. **Lens Switcher (`Echo` · `Counterpoint` · `Lineage`):** Flip between affinity matching, intentional contrast, or era-spanning creative ancestry.
4. **Discovery Spectrum Slider:** Slide left (`0`) to boost underground **Deep Cuts**, keep at `50` for **Balanced**, or slide right (`100`) for **Mainstream Icons**.
5. **4-Stage Pipeline Bar:** Inspect real-time counts for Retrieval, Cross-Encoder scoring, MMR Diversity (`λ=0.74`), and Rocchio / D1 status.
6. **Algorithm X-Ray Drawer (On Every Card):** Click **Inspect ▾** to view the exact percentage contribution of all 5 ranking signals plus the retrieval sources that surfaced the work.
7. **Live 👍 / 👎 Feedback & Swapping:** Click **👍 Spot On** or **👎 Not This Vibe** to shift the session Rocchio vector and re-rank live (click **Reset Session Taste** anytime). Use **Swap ↻** to inspect MMR-diverse runner-ups, **▶ Listen · 30s Preview** on Music cards, **Make This the Seed →** to grow your Rabbit-Hole Trail, or click any **5-Color Palette** swatch to copy its `#RRGGBB` hex code.

## 5. Key Jargon Decoded
* **Two-Tower Retrieval:** Fast vector search narrowing thousands of items down to a ~60-item shortlist in milliseconds.
* **Cross-Encoder:** A neural model reading seed + candidate together to judge nuanced semantic fit.
* **MMR (Maximal Marginal Relevance):** Re-ranking formula balancing relevance against variety so results never repeat the same creator.
* **Rocchio Update:** Formula shifting your query vector toward 👍 likes and away from 👎 dislikes in real time.
* **Bayesian Smoothing:** Statistical guardrail blending real user clicks with a neutral prior so small sample sizes don't distort rankings.
