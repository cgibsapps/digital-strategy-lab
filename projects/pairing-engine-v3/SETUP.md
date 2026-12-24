# Pairing Engine v3 & Audio & Culture Curation Studio — Setup & Cloudflare Guide

## 1. Zero-Overwrite Drop-In Install
Unzip directly into your `digital-strategy-lab/` repo root:
```bash
cd /Users/christian_gibs/Documents/Projects/digital-strategy-lab
unzip -o ~/Downloads/audio-culture-studio-and-pairing-v3.zip
```
* `/projects/the-pairing-table/` (v2.1) and `/projects/music-culture-lab/` are **not modified or overwritten**.
* `/projects/audio-culture-studio/` opens the new 5-module workbench (`/curation-studio`).
* `/projects/pairing-engine-v3/` opens the new 4-stage recommender directly (`/pairing-v3`).

## 2. Preview Locally Right Away (Zero Keys Needed)
```bash
python3 -m http.server 8000
```
* Open `http://localhost:8000/projects/audio-culture-studio/` to test the 5-module workbench, 3-slide skippable tour, and both Pairing Table v2.1 and Pairing Engine v3 side by side.
* Open `http://localhost:8000/projects/pairing-engine-v3/` to test the Discovery Spectrum slider, Algorithm X-Ray drawers, 5-color hex swatch board, and live 👍/👎 Rocchio session adaptation.

## 3. Push to Cloudflare Pages
```bash
node --check functions/api/_v3Engine.js functions/api/v3-recommend.js functions/api/v3-feedback.js hub.js job-packs.js
git add projects/audio-culture-studio projects/pairing-engine-v3 \
        functions/api/_v3Engine.js functions/api/_v3StarterCorpus.js \
        functions/api/v3-recommend.js functions/api/v3-feedback.js \
        docs/pairing-v3-d1-schema.sql docs/guides/audio-culture-studio-guide.md \
        docs/guides/pairing-engine-v3-guide.md docs/guides/INDEX.md \
        scripts/seed-pairing-v3-vectorize.mjs \
        index.html hub.js _redirects job-packs.js README.md \
        assets/lab-workbench-registry.js assets/lab-jargon-tooltips.js
git commit -m "Add Audio & Culture Curation Studio workbench and Pairing Engine v3 (4-stage neural ranker)"
git push origin main
```

## 4. Turn On Full Production Vectorize (5,000 Works) & D1 Crowd Learning ($0/month)
Your existing `AI`, `PAIRING_KV`, and `TMDB_API_KEY` bindings already power **Stage 2 Cross-Encoder (`bge-reranker-base`)** and live collaborative graphs on Day 1! To unlock **Stage 1 Vectorize ANN (up to 6,500 works free)** and **Stage 4 Global D1 Crowd Learning**:

### A. Create & Bind Cloudflare D1 (`PAIRING_V3_DB`)
```bash
npx wrangler d1 create pairing-v3-db
npx wrangler d1 execute pairing-v3-db --remote --file=docs/pairing-v3-d1-schema.sql
```
Then in **Cloudflare Dashboard → Workers & Pages → `digital-strategy-lab` → Settings → Bindings → Add → D1 database**:
* Variable name: `PAIRING_V3_DB` → Database: `pairing-v3-db`

### B. Create, Seed & Bind Cloudflare Vectorize (`PAIRING_V3_INDEX`)
```bash
npx wrangler vectorize create pairing-v3-index --dimensions=768 --metric=cosine
npx wrangler vectorize create-metadata-index pairing-v3-index --property-name=medium --type=string

export CF_ACCOUNT_ID="your_cloudflare_account_id"
export CF_API_TOKEN="your_cloudflare_api_token_with_workers_ai"
export TMDB_API_KEY="your_free_tmdb_v3_key"

node scripts/seed-pairing-v3-vectorize.mjs --target=1500
npx wrangler vectorize upsert pairing-v3-index --file=scripts/pairing-v3-vectors.ndjson
```
*(You can pass `--target=4500` anytime to scale up to 4,500 verified works—still well inside Cloudflare Vectorize's 5M-dimension free tier.)*

Then in **Cloudflare Dashboard → Workers & Pages → `digital-strategy-lab` → Settings → Bindings → Add → Vectorize index**:
* Variable name: `PAIRING_V3_INDEX` → Index: `pairing-v3-index`
* Click **Deployments → `•••` → Retry deployment** (~20s) and verify `https://cgibsonlab.com/api/v3-recommend?health=1` returns `vectorizeBound: true`, `aiBound: true`, and `d1Bound: true`.
