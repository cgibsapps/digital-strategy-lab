/**
 * Cloudflare Pages Edge Function — The Pairing Engine v3.2 (4-Stage Production Recommender)
 * Route:
 *   GET  /api/v3-recommend?health=1
 *   POST /api/v3-recommend  {
 *       seed, lens, discoverySpectrum (0..100),
 *       likedDocs: [...], dislikedDocs: [...], excludeTitles: [...]
 *   }
 *
 * 4-Stage Pipeline ($0/month Cloudflare Stack):
 *   Stage 1 (Multi-Source Retrieval — 4 Parallel Generators):
 *     - Gen A: Cloudflare Vectorize 768d ANN (bge-base-en-v1.5 + live Rocchio shift) with spam/placeholder filters
 *     - Gen B: Live Collaborative Graphs (TMDB /recommendations, ReccoBeats DSP, Deezer Related, ListenBrainz, OL/GB)
 *     - Gen C: Catalog-Verified Cultural Candidate Generator (Workers AI nominates lens-specific real works -> verified live)
 *     - Gen D: Verified 90-Work Starter Corpus
 *   Stage 2 (Neural Cross-Encoder + Mender DSP + Multi-Objective Ranker):
 *     - Runs @cf/baai/bge-reranker-base with per-medium rank-calibrated scoring (fixes cross-media score compression)
 *     - Hydrates shortlisted music with batched ReccoBeats DSP + Mender Weighted Euclidean + Echo Pacing Guardrail
 *     - Reads D1 Bayesian-smoothed crowd engagement + relevance-gated Discovery Spectrum
 *   Stage 3 (MMR Diversity + Real Director Hydration + Rich Explanations & 5-Color Swatch):
 *     - MMR (lambda=0.74) ensures creator & stylistic variety across primary + Swap cards
 *     - Hydrates real TMDB directors on winning film cards & cleans synopses
 *     - Writes sharp 1-sentence "Why It Was Chosen" notes for top 2 picks per medium (with smart thematic fallback)
 *   Stage 4 (Closed-Loop Async D1 Impression Logging & KV Hot Cache)
 */

import {
    jsonResponse,
    normalizeDna,
    normalizeText,
    isCleanCreatorName,
    isMusicSpam,
    fetchTmdbDirector,
    estimateWorkDna,
    buildSignalsReadout,
    buildCounterpointTargetServer,
    computeDnaSimilarityServer,
    enrichSeedContext,
    buildDnaMediumQueries,
    verifyAndHydrateCandidate,
    searchOpenLibrary,
    searchGoogleBooks,
    searchTmdbFilms,
    getTmdbRecommendations,
    searchItunesMoviesAndTv,
    searchDeezerMusic,
    getDeezerArtistTopTrack,
    getDeezerRelatedMusic,
    getReccoBeatsSteeredMusic,
    getListenBrainzSimilarMusic,
    hydrateCandidateMusicTelemetry
} from './_pairingCatalogs.js';

import {
    buildTasteDocument,
    l2Normalize,
    cosineSimilarity,
    applyRocchioUpdate,
    lexicalSimilarity,
    calibrateBgeCosine,
    cleanSynopsisText,
    buildSmartFallbackRationale,
    computeBayesianCrowdScore,
    computePopularityFit,
    computeAudioFeatureSimilarity,
    computeVibeMismatchPenalty,
    scoreMultiObjective,
    selectDiverseTopK,
    buildLensPalette
} from './_v3Engine.js';

import { V3_STARTER_CORPUS } from './_v3StarterCorpus.js';

const EMBED_MODEL = '@cf/baai/bge-base-en-v1.5';
const RERANK_MODEL = '@cf/baai/bge-reranker-base';
const LLM_PRIMARY = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const LLM_FALLBACK = '@cf/mistralai/mistral-small-3.1-24b-instruct';

const CORPUS_BY_ID = new Map(V3_STARTER_CORPUS.map(w => [w.id, w]));
const CORPUS_BY_KEY = new Map(V3_STARTER_CORPUS.map(w => [`${w.medium}::${normalizeText(w.title)}`, w]));

const withTimeout = (promise, ms) => Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`timeout:${ms}ms`)), ms))
]);

function makeSeedKey(seed) {
    return `${String(seed.medium || 'any').toLowerCase()}:${normalizeText(seed.title || '').replace(/\s+/g, '-').slice(0, 56)}`;
}

function makeKvKey(seedKey, lens, discoverySpectrum) {
    const bucket = discoverySpectrum <= 30 ? 'deep' : (discoverySpectrum >= 75 ? 'main' : 'bal');
    return `pt:v3.2:${lens}:${bucket}:${seedKey}`;
}

function parseJsonLoose(raw) {
    if (!raw) return null;
    if (typeof raw === 'object' && !Array.isArray(raw)) {
        if (raw.response && typeof raw.response === 'object') return raw.response;
        if (typeof raw.response === 'string') raw = raw.response;
        else return raw;
    }
    const str = String(raw).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const s = str.indexOf('{');
    const e = str.lastIndexOf('}');
    if (s === -1 || e <= s) return null;
    try {
        return JSON.parse(str.slice(s, e + 1));
    } catch {
        return null;
    }
}

async function runJsonLlm(prompt, env, maxTokens = 680, timeoutMs = 8000) {
    if (!env?.AI) return null;
    const models = [
        { id: LLM_PRIMARY, jsonMode: true, ms: timeoutMs },
        { id: LLM_FALLBACK, jsonMode: false, ms: Math.min(6500, timeoutMs) }
    ];
    for (const spec of models) {
        try {
            const payload = {
                messages: [
                    { role: 'system', content: 'You are a sharp cultural curator and recommendation engineer. Return STRICT valid JSON only, no markdown fences.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: maxTokens,
                temperature: 0.42
            };
            if (spec.jsonMode) payload.response_format = { type: 'json_object' };
            const res = await withTimeout(env.AI.run(spec.id, payload), spec.ms);
            const parsed = parseJsonLoose(res);
            if (parsed) return parsed;
        } catch { /* try fallback model */ }
    }
    return null;
}

async function embedTexts(texts, env) {
    if (!env?.AI || !texts.length) return null;
    try {
        const res = await withTimeout(env.AI.run(EMBED_MODEL, { text: texts }), 6000);
        const vectors = res?.data || res?.result?.data;
        if (Array.isArray(vectors) && vectors.length === texts.length && Array.isArray(vectors[0])) {
            return vectors.map(l2Normalize);
        }
        return null;
    } catch {
        return null;
    }
}

function isLowQualityVectorizeCandidate(item) {
    if (!item?.title) return true;
    if (item.medium === 'music' && isMusicSpam(item)) return true;
    // Drop obscure micro-indie/unreleased 2026+ placeholder TMDB entries with no director
    if (item.medium === 'film') {
        const yr = Number(item.year || 0);
        const pop = Number(item.popularity || 50);
        const genericCreator = !item.creator || /^Feature Film/i.test(item.creator);
        if (yr >= 2026 && genericCreator && pop < 76) return true;
    }
    return false;
}

async function queryVectorizeByMedium(queryVector, env, topKPerMedium = 16) {
    if (!env?.PAIRING_V3_INDEX || !Array.isArray(queryVector) || !queryVector.length) {
        return { items: [], hitCount: 0 };
    }
    try {
        const perMed = await Promise.all(['book', 'film', 'music'].map(async med => {
            try {
                const res = await withTimeout(
                    env.PAIRING_V3_INDEX.query(queryVector, {
                        topK: topKPerMedium,
                        filter: { medium: med },
                        returnMetadata: 'all'
                    }),
                    3500
                );
                return (res?.matches || []).map(m => {
                    const rawEnergy = Number(m.metadata?.energy);
                    const hasDsp = Number.isFinite(rawEnergy) && rawEnergy >= 0;
                    return {
                        id: m.id,
                        medium: med,
                        title: m.metadata?.title || '',
                        creator: m.metadata?.creator || '',
                        year: Number(m.metadata?.year || 0) || null,
                        movement: m.metadata?.movement || '',
                        tags: String(m.metadata?.tags || '').split(',').map(s => s.trim()).filter(Boolean),
                        essence: m.metadata?.essence || '',
                        imageUrl: m.metadata?.imageUrl || '',
                        previewUrl: m.metadata?.previewUrl || '',
                        externalUrl: m.metadata?.externalUrl || '',
                        popularity: Number(m.metadata?.popularity || 55),
                        tmdbId: Number(m.metadata?.tmdbId || 0) || null,
                        deezerArtistId: Number(m.metadata?.deezerArtistId || 0) || null,
                        bpm: Number(m.metadata?.bpm || 0) || null,
                        audioFeatures: hasDsp ? {
                            energy: rawEnergy,
                            valence: Number(m.metadata?.valence) >= 0 ? Number(m.metadata.valence) : null,
                            acousticness: Number(m.metadata?.acousticness) >= 0 ? Number(m.metadata.acousticness) : null,
                            tempo: Number(m.metadata?.bpm || 0) || null
                        } : null,
                        _vectorSim: calibrateBgeCosine(m.score),
                        _generator: 'Vectorize ANN',
                        sourceLabel: 'Vectorize 768d'
                    };
                }).filter(x => !isLowQualityVectorizeCandidate(x));
            } catch {
                return [];
            }
        }));
        const flat = perMed.flat();
        return { items: flat, hitCount: flat.length };
    } catch {
        return { items: [], hitCount: 0 };
    }
}

/**
 * Stage 1 Generator C: Catalog-Verified Cultural Candidate Generator
 * Nominates 3 culturally exact, lens-tuned, real works per medium (Book, Film, Music)
 * and verifies EVERY single one against live public catalogs (Open Library/GB, TMDB, Deezer)
 * so zero hallucinations can ever enter Stage 2!
 */
async function generateVerifiedCulturalCandidates(seed, lens, discoverySpectrum, excludeTitles, env) {
    if (!env?.AI) return [];

    const spectrumGuide = discoverySpectrum <= 30
        ? 'Favor acclaimed cult classics, indie gems, and deeper album cuts over overplayed blockbuster hits.'
        : (discoverySpectrum >= 75
            ? 'Favor iconic, widely beloved landmark works that immediately click.'
            : 'Balance critically acclaimed modern classics with sharp, non-cliché discoveries.');

    const lensGuide = lens === 'counterpoint'
        ? 'COUNTERPOINT LENS: Pick works that keep similar ambition/scale while deliberately INVERTING the seed’s brightness, warmth, and tension.'
        : (lens === 'lineage'
            ? 'LINEAGE LENS: Pick real earlier influences (roots) and later works clearly shaped by the same lineage (ripples).'
            : 'ECHO LENS: Pick works that genuinely share this exact work’s core themes, emotional temperature, pacing/energy, and world-building.');

    const pacingGuard = seed.medium === 'music' && seed.audioFeatures?.energy <= 0.48
        ? 'CRITICAL SONIC GUARD: This seed is a slow, hushed, low-energy track—for Echo music picks, choose ONLY slow, intimate, emotionally aligned tracks (NEVER upbeat dance/pop hits).'
        : (seed.dna?.tempo <= 40 && lens === 'echo'
            ? 'CRITICAL PACING GUARD: This seed is slow and contemplative—match its unhurried, reflective pacing.'
            : '');

    const avoid = (excludeTitles || []).slice(0, 10).join('; ');

    const prompt = `Nominate 3 real, verifiable cross-media candidates per medium (book, film, music) for our 4-Stage Recommender.
Seed: "${seed.title}"${isCleanCreatorName(seed.creator) ? ` by ${seed.creator}` : ''} (${seed.medium}${seed.year ? `, ${seed.year}` : ''}).
Synopsis/Context: ${seed.essence || seed.movement || 'none'}.
${seed.telemetryLabel ? `Measured Signals: ${seed.telemetryLabel}.` : ''}
${lensGuide}
${spectrumGuide}
${pacingGuard}
${avoid ? `Avoid repeating: ${avoid}.` : ''}
Rules:
- Books: real novels/memoirs/poetry by real authors (no textbooks).
- Films: real released feature films or prestige TV series with real director/creator (never repeat the seed).
- Music: real song titles by real artists (never repeat the seed artist; no stock synthwave/lofi playlists).
- For every candidate, write a crisp 1-sentence "rationale" explaining the specific thematic, emotional, or sonic bridge to "${seed.title}".

Return STRICT JSON ONLY:
{
  "book": [ { "title": "Title", "creator": "Author", "year": 2000, "rationale": "Specific 1-sentence bridge." } ],
  "film": [ { "title": "Title", "creator": "Director", "year": 2006, "rationale": "Specific 1-sentence bridge." } ],
  "music": [ { "title": "Song Title", "creator": "Artist", "year": 2016, "rationale": "Specific 1-sentence bridge." } ]
}`;

    const proposed = await runJsonLlm(prompt, env, 920, 7500);
    if (!proposed) return [];

    const jobs = [];
    for (const med of ['book', 'film', 'music']) {
        const arr = Array.isArray(proposed[med]) ? proposed[med].slice(0, 3) : [];
        for (const item of arr) {
            if (!item?.title) continue;
            jobs.push({
                medium: med,
                title: String(item.title).trim(),
                creator: String(item.creator || '').trim(),
                year: Number(item.year) || null,
                aiRationale: String(item.rationale || '').trim()
            });
        }
    }

    const verified = await Promise.all(jobs.map(async j => {
        try {
            const hit = await withTimeout(verifyAndHydrateCandidate(j, env), 4200);
            if (!hit || !hit.title) return null;
            if (j.medium === 'music' && isMusicSpam(hit)) return null;
            return {
                ...hit,
                medium: j.medium,
                creator: isCleanCreatorName(hit.creator) ? hit.creator : (j.creator || hit.creator || ''),
                year: hit.year || j.year || null,
                _aiRationale: j.aiRationale,
                _aiNominated: true,
                popularity: Number(hit.popularity ?? (discoverySpectrum <= 30 ? 42 : 72)),
                sourceLabel: 'AI Cultural + Verified Catalog'
            };
        } catch {
            return null;
        }
    }));

    return verified.filter(Boolean);
}

/**
 * Stage 2: Neural Cross-Encoder (@cf/baai/bge-reranker-base)
 * Applies per-medium hybrid calibration (raw confidence + within-medium rank stretch)
 * so cross-media pairs aren't artificially crushed to 0.08–0.22!
 */
async function runCrossEncoderRerank(seedDoc, candidates, env) {
    if (!env?.AI || !candidates.length) return { scores: null, used: false };
    try {
        const contexts = candidates.map(c => ({ text: buildTasteDocument(c) }));
        const res = await withTimeout(
            env.AI.run(RERANK_MODEL, {
                query: seedDoc,
                contexts,
                top_k: candidates.length
            }),
            7000
        );
        const list = Array.isArray(res?.response)
            ? res.response
            : (Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []));
        if (!list.length) return { scores: null, used: false };

        const rawMap = new Map();
        for (const row of list) {
            const idx = Number(row.id ?? row.index);
            const raw = Number(row.score);
            if (Number.isFinite(idx) && Number.isFinite(raw)) {
                const baseProb = (raw >= 0 && raw <= 1) ? raw : (1 / (1 + Math.exp(-raw)));
                rawMap.set(idx, baseProb);
            }
        }
        if (!rawMap.size) return { scores: null, used: false };

        // Per-medium min-max + rank calibration preserves relative ordering AND realistic confidence!
        const calibratedMap = new Map();
        for (const med of ['book', 'film', 'music']) {
            const medIndices = [];
            candidates.forEach((c, idx) => {
                if (c.medium === med && rawMap.has(idx)) medIndices.push(idx);
            });
            if (!medIndices.length) continue;

            const vals = medIndices.map(i => rawMap.get(i));
            const minV = Math.min(...vals);
            const maxV = Math.max(...vals);
            const span = Math.max(0.0001, maxV - minV);

            const sorted = [...medIndices].sort((a, b) => rawMap.get(a) - rawMap.get(b));
            sorted.forEach((idx, rankPos) => {
                const rawP = rawMap.get(idx);
                const minMax = (rawP - minV) / span;
                const pctRank = sorted.length > 1 ? rankPos / (sorted.length - 1) : 0.75;
                // Blend absolute model confidence with within-medium relative strength
                const cal = Math.max(0.18, Math.min(0.97, 0.25 * rawP + 0.45 * minMax + 0.30 * pctRank));
                calibratedMap.set(idx, cal);
            });
        }

        return { scores: calibratedMap, used: calibratedMap.size > 0 };
    } catch {
        return { scores: null, used: false };
    }
}

async function fetchCrowdFeedbackMap(seedKey, lens, env) {
    const db = env?.PAIRING_V3_DB;
    const out = new Map();
    if (!db) return { map: out, active: false };
    try {
        const rows = await db.prepare(`
            SELECT candidate_id, impressions, positive_clicks, negative_clicks, pivots, saves, plays
            FROM pairing_v3_feedback
            WHERE seed_key = ?1 AND lens = ?2
        `).bind(seedKey, lens).all();

        for (const r of (rows?.results || [])) out.set(r.candidate_id, r);

        const globalRows = await db.prepare(`
            SELECT candidate_id, total_impressions AS impressions, total_positive AS positive_clicks, total_negative AS negative_clicks
            FROM pairing_v3_item_stats
            ORDER BY total_impressions DESC
            LIMIT 250
        `).all();
        for (const g of (globalRows?.results || [])) {
            if (!out.has(g.candidate_id)) out.set(g.candidate_id, g);
        }
        return { map: out, active: true };
    } catch {
        return { map: out, active: false };
    }
}

/**
 * Stage 3 Polish: Generates crisp 1-sentence "Why It Was Chosen" explanations for
 * TOP 2 winners per medium (for any winners that don't already have an AI bridge) + 5-color lens palette!
 */
async function generateWinnerExplanations(seed, quadrants, lens, env) {
    if (!env?.AI) return null;

    const lines = [];
    for (const m of ['book', 'film', 'music']) {
        const top2 = (quadrants[m] || []).slice(0, 2);
        top2.forEach((item, idx) => {
            const blurb = cleanSynopsisText(item.essence, item) || item.movement || '';
            lines.push(`${m}_${idx}: "${item.title}"${isCleanCreatorName(item.creator) ? ` by ${item.creator}` : ''}${item.year ? ` (${item.year})` : ''}${blurb ? ` — ${blurb.slice(0, 120)}` : ''}`);
        });
    }
    if (!lines.length) return null;

    const prompt = `Explain why each verified recommendation pairs with the seed under the ${lens.toUpperCase()} lens.
Seed: "${seed.title}"${isCleanCreatorName(seed.creator) ? ` by ${seed.creator}` : ''} (${seed.medium}${seed.year ? `, ${seed.year}` : ''}). ${seed.essence || ''}
Lens: ${lens === 'counterpoint' ? 'COUNTERPOINT (productive contrast in light, warmth, or tension)' : (lens === 'lineage' ? 'LINEAGE (creative roots & later ripples)' : 'ECHO (shared emotional soul, themes, and pacing)')}.

Winners to explain:
${lines.join('\n')}

Write ONE vivid, concrete sentence per key explaining the real thematic, stylistic, or sonic connection to "${seed.title}" (never mention scores or algorithms), PLUS 5 hex colors calibrated to "${seed.title}" under the ${lens} lens.
Return STRICT JSON ONLY:
{
  "explanations": {
    "book_0": "One specific sentence.",
    "book_1": "One specific sentence.",
    "film_0": "One specific sentence.",
    "film_1": "One specific sentence.",
    "music_0": "One specific sentence.",
    "music_1": "One specific sentence."
  },
  "palette": [
    { "hex": "#1E293B", "name": "Midnight Slate", "role": "Shadow anchor" },
    { "hex": "#B45309", "name": "Gaslight Amber", "role": "Core warmth" },
    { "hex": "#D97706", "name": "Stage Ochre", "role": "Focal glow" },
    { "hex": "#475569", "name": "London Fog", "role": "Atmospheric bridge" },
    { "hex": "#E7E5E4", "name": "Parchment Mist", "role": "Highlight lift" }
  ]
}`;

    return await runJsonLlm(prompt, env, 760, 8200);
}

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    if (url.searchParams.get('health') === '1') {
        return jsonResponse({
            ok: true,
            service: 'pairing-engine-v3',
            version: '3.2',
            aiBound: Boolean(context.env?.AI),
            vectorizeBound: Boolean(context.env?.PAIRING_V3_INDEX),
            d1Bound: Boolean(context.env?.PAIRING_V3_DB),
            kvBound: Boolean(context.env?.PAIRING_KV),
            tmdbConfigured: Boolean(context.env?.TMDB_API_KEY),
            embedModel: EMBED_MODEL,
            rerankModel: RERANK_MODEL,
            starterCorpusSize: V3_STARTER_CORPUS.length
        });
    }
    return jsonResponse({ ok: false, error: 'Use POST /api/v3-recommend or GET ?health=1' }, 400);
}

export async function onRequestPost(context) {
    const t0 = Date.now();
    let body = null;
    try {
        body = await context.request.json();
    } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400);
    }

    const rawSeed = body?.seed;
    const lens = ['echo', 'counterpoint', 'lineage'].includes(body?.lens) ? body.lens : 'echo';
    const discoverySpectrum = Math.max(0, Math.min(100, Number(body?.discoverySpectrum ?? 50)));
    const likedDocs = Array.isArray(body?.likedDocs) ? body.likedDocs.slice(0, 6).map(String) : [];
    const dislikedDocs = Array.isArray(body?.dislikedDocs) ? body.dislikedDocs.slice(0, 6).map(String) : [];
    const excludeTitles = Array.isArray(body?.excludeTitles) ? body.excludeTitles.slice(0, 20) : [];
    const hasSessionFeedback = likedDocs.length > 0 || dislikedDocs.length > 0;

    if (!rawSeed || !rawSeed.title) {
        return jsonResponse({ ok: false, error: 'Missing seed.title.' }, 400);
    }

    // -------------------------------------------------------------------------
    // STEP 0: Check KV Cache (only for clean non-Rocchio queries) & Enrich Seed
    // -------------------------------------------------------------------------
    const curatedAnchor = CORPUS_BY_ID.get(rawSeed.id)
        || CORPUS_BY_KEY.get(`${String(rawSeed.medium || '').toLowerCase()}::${normalizeText(rawSeed.title)}`);

    const preliminarySeedKey = makeSeedKey(curatedAnchor || rawSeed);
    const kv = context.env?.PAIRING_KV;
    const kvKey = makeKvKey(preliminarySeedKey, lens, discoverySpectrum);

    if (kv && !hasSessionFeedback && !body?.bypassCache) {
        try {
            const cachedRaw = await kv.get(kvKey, 'json');
            if (cachedRaw && cachedRaw.ok && cachedRaw.quadrants) {
                return jsonResponse({
                    ...cachedRaw,
                    cached: true,
                    pipelineStats: {
                        ...(cachedRaw.pipelineStats || {}),
                        elapsedMs: Date.now() - t0,
                        fromKvCache: true
                    }
                });
            }
        } catch { /* proceed live */ }
    }

    const cleanIncoming = curatedAnchor
        ? { ...curatedAnchor, ...rawSeed, dna: curatedAnchor.dna, essence: curatedAnchor.essence || rawSeed.essence, tags: curatedAnchor.tags?.length ? curatedAnchor.tags : rawSeed.tags }
        : { ...rawSeed };
    if (!curatedAnchor) delete cleanIncoming.dna;
    delete cleanIncoming.rationale;
    delete cleanIncoming.xray;
    delete cleanIncoming.matchScore;

    let seed = await enrichSeedContext(cleanIncoming, context.env);
    if (seed.medium === 'music' && seed.entityKind === 'artist' && (!seed.imageUrl || !seed.previewUrl)) {
        const topTrack = await getDeezerArtistTopTrack(seed.deezerArtistId || seed.title);
        if (topTrack) {
            if (!seed.imageUrl && topTrack.imageUrl) seed.imageUrl = topTrack.imageUrl;
            if (!seed.previewUrl && topTrack.previewUrl) seed.previewUrl = topTrack.previewUrl;
        }
    }

    // Preserve hand-crafted DNA for known curated anchors; compute fresh telemetry DNA for everything else!
    const seedDna = curatedAnchor?.dna
        ? normalizeDna(curatedAnchor.dna)
        : estimateWorkDna(seed, { forceRecompute: true });

    seed = {
        ...seed,
        dna: seedDna,
        essence: cleanSynopsisText(seed.essence, seed) || seed.essence || '',
        telemetryLabel: seed.telemetryLabel || buildSignalsReadout(seed)
    };
    const targetDna = lens === 'counterpoint' ? buildCounterpointTargetServer(seedDna) : seedDna;
    const pacingToneWords = [
        seedDna.tempo <= 38 ? 'slow, meditative, unhurried pacing' : (seedDna.tempo >= 66 ? 'fast, kinetic, upbeat energy' : 'mid-tempo pacing'),
        seedDna.luminosity <= 38 ? 'nocturnal, moody, intimate shadows' : (seedDna.luminosity >= 66 ? 'sunlit, bright, radiant atmosphere' : 'twilight atmosphere'),
        seedDna.warmth >= 62 ? 'tender, emotional, heartfelt' : (seedDna.warmth <= 38 ? 'cool, detached, atmospheric' : 'balanced warmth'),
        seedDna.density >= 64 ? 'ornate, intricately layered craft' : (seedDna.density <= 36 ? 'spare, minimalist restraint' : 'balanced texture')
    ].join('; ');
    const seedDoc = `${buildTasteDocument(seed)} Sonic & Mood Profile: ${pacingToneWords}.`.slice(0, 620);
    const seedKey = makeSeedKey(seed);

    // -------------------------------------------------------------------------
    // STAGE 1: 4-GENERATOR PARALLEL RETRIEVAL
    //   Gen A: Cloudflare Vectorize 768d ANN
    //   Gen B: Live Collaborative Graphs (TMDB /recommendations, ReccoBeats, Deezer, LB, OL/GB)
    //   Gen C: Catalog-Verified Cultural Candidate Generator (Workers AI -> Verified Live)
    //   Gen D: Verified 90-Work Starter Corpus
    // -------------------------------------------------------------------------
    const embedInputs = [seedDoc, ...likedDocs, ...dislikedDocs];
    const queries = buildDnaMediumQueries(targetDna, seed, lens);
    const artistKey = seed.deezerArtistId || (seed.entityKind === 'artist' ? seed.title : seed.creator);

    const [
        embeddedBatch,
        aiVerifiedCandidates,
        collabBooksOl,
        collabBooksGb,
        collabFilms,
        collabMusic
    ] = await Promise.all([
        embedTexts(embedInputs, context.env),
        generateVerifiedCulturalCandidates(seed, lens, discoverySpectrum, excludeTitles, context.env),
        searchOpenLibrary(queries.bookQuery, 6, true),
        searchGoogleBooks(queries.bookQuery, 4, true),
        seed.tmdbId && lens !== 'counterpoint'
            ? getTmdbRecommendations(seed.tmdbId, context.env, 8, seed.tmdbMediaType || (seed.entityKind === 'tv' ? 'tv' : 'movie'))
            : (context.env?.TMDB_API_KEY
                ? searchTmdbFilms(queries.filmQuery, context.env, 6)
                : searchItunesMoviesAndTv(queries.filmQuery, 6)),
        (async () => {
            const mPool = [];
            if (seed.audioFeatures?.reccoId) {
                const rb = await getReccoBeatsSteeredMusic(seed.audioFeatures.reccoId, targetDna, 6, excludeTitles);
                mPool.push(...rb);
            }
            if (mPool.length < 4 && seed.medium === 'music' && lens !== 'counterpoint' && isCleanCreatorName(artistKey)) {
                const dzRel = await getDeezerRelatedMusic(artistKey, 6, excludeTitles);
                mPool.push(...dzRel);
                if (mPool.length < 3) {
                    const lb = await getListenBrainzSimilarMusic(seed.entityKind === 'artist' ? seed.title : seed.creator, 4);
                    mPool.push(...lb);
                }
            }
            if (mPool.length < 4) {
                const dzQ = await searchDeezerMusic(queries.musicQuery, 6, false, true);
                mPool.push(...dzQ.filter(x => x.entityKind === 'song' && !isMusicSpam(x)));
            }
            return mPool.filter(x => !isMusicSpam(x));
        })()
    ]);

    let sessionVector = null;
    let rocchioApplied = false;
    if (embeddedBatch && embeddedBatch[0]) {
        const seedVec = embeddedBatch[0];
        const likedVecs = embeddedBatch.slice(1, 1 + likedDocs.length);
        const dislikedVecs = embeddedBatch.slice(1 + likedDocs.length);
        if (likedVecs.length || dislikedVecs.length) {
            sessionVector = applyRocchioUpdate(seedVec, likedVecs, dislikedVecs);
            rocchioApplied = true;
        } else {
            sessionVector = seedVec;
        }
    }

    const vectorizeRes = await queryVectorizeByMedium(sessionVector, context.env, 16);

    const seedNormTitle = normalizeText(seed.title);
    const seedNormCreator = normalizeText(seed.entityKind === 'artist' ? seed.title : (seed.creator || ''));
    const byKey = new Map();

    const addToPool = (item, sourceTag, collabWeight, vecSimOverride = null) => {
        if (!item?.title || !['book', 'film', 'music'].includes(item.medium)) return;
        if (item.medium === 'music' && isMusicSpam(item)) return;
        const nt = normalizeText(item.title);
        if (nt === seedNormTitle) return;
        if (item.medium === 'music' && seed.medium === 'music' && seedNormCreator && normalizeText(item.creator || '') === seedNormCreator) return;

        const key = `${item.medium}::${nt}`;
        if (byKey.has(key)) {
            const existing = byKey.get(key);
            // Multi-generator confirmation boost!
            existing._collabSignal = Math.min(1, Math.max(existing._collabSignal, collabWeight) + 0.14);
            if (vecSimOverride !== null) existing._vectorSim = Math.max(existing._vectorSim ?? 0, vecSimOverride);
            if (item._aiRationale && !existing._aiRationale) existing._aiRationale = item._aiRationale;
            if (item._aiNominated) existing._aiNominated = true;
            if (!isCleanCreatorName(existing.creator) && isCleanCreatorName(item.creator)) existing.creator = item.creator;
            if (!existing.imageUrl && item.imageUrl) existing.imageUrl = item.imageUrl;
            if (!existing.previewUrl && item.previewUrl) existing.previewUrl = item.previewUrl;
            if (!existing.tmdbId && item.tmdbId) existing.tmdbId = item.tmdbId;
            if ((!existing.essence || existing.essence.length < 40) && item.essence) existing.essence = item.essence;
            if (!existing._generators.includes(sourceTag)) existing._generators.push(sourceTag);
            return;
        }

        const estDna = item.dna ? normalizeDna(item.dna) : estimateWorkDna(item, { forceRecompute: true });
        byKey.set(key, {
            ...item,
            dna: estDna,
            popularity: Number(item.popularity ?? (item.imageUrl ? 64 : 44)),
            _vectorSim: vecSimOverride,
            _collabSignal: collabWeight,
            _generators: [sourceTag]
        });
    };

    // Merge all 4 Retrieval Generators
    for (const aiItem of aiVerifiedCandidates) addToPool(aiItem, 'AI Cultural (Verified)', 0.92);
    for (const f of collabFilms) addToPool(f, f.sourceLabel === 'TMDB Graph' ? 'TMDB Collab Graph' : 'Cinema Graph', f.sourceLabel === 'TMDB Graph' ? 0.90 : 0.65);
    for (const m of collabMusic) addToPool(m, m.sourceLabel || 'Audio Graph', /ReccoBeats|Related|ListenBrainz/.test(m.sourceLabel || '') ? 0.88 : 0.62);
    for (const b of [...collabBooksOl, ...collabBooksGb]) addToPool(b, 'Open Library / Books Graph', 0.72);
    for (const vItem of vectorizeRes.items) addToPool(vItem, 'Vectorize ANN', 0.38, vItem._vectorSim);
    for (const st of V3_STARTER_CORPUS) addToPool(st, 'Verified Corpus', 0.44);

    const allCandidates = Array.from(byKey.values());
    const retrievedCount = allCandidates.length;

    // Fair Stage-1 pre-shortlisting: give AI-verified & Collab hits fair vector priors instead of 0.25 penalty!
    const dnaWeights = lens === 'counterpoint'
        ? { luminosity: 1.35, warmth: 1.35, friction: 1.25, scale: 1.2, density: 1.0, reality: 1.0, tempo: 0.7, texture: 0.7 }
        : null;

    const preShortlist = [];
    for (const med of ['book', 'film', 'music']) {
        const medItems = allCandidates
            .filter(c => c.medium === med)
            .map(c => {
                const dnaAlign = computeDnaSimilarityServer(targetDna, c.dna, dnaWeights) / 100;
                const lexSim = lexicalSimilarity(seedDoc, buildTasteDocument(c));
                const vecSim = c._vectorSim !== null
                    ? c._vectorSim
                    : Math.min(0.88, (c._aiNominated ? 0.68 : 0.42) + lexSim * 0.45);
                const aiBoost = c._aiNominated ? 0.14 : 0;
                const preScore = 0.34 * vecSim + 0.34 * dnaAlign + 0.32 * c._collabSignal + aiBoost;
                return { ...c, _dnaAlign: dnaAlign, _vectorSim: vecSim, _preScore: preScore };
            })
            .sort((a, b) => b._preScore - a._preScore)
            .slice(0, 12);
        preShortlist.push(...medItems);
    }

    // -------------------------------------------------------------------------
    // STAGE 2: BATCHED TRUE BGE EMBEDDING (FOR NON-VECTORIZE CANDIDATES) +
    //          MENDER DSP HYDRATION + NEURAL CROSS-ENCODER + D1 CROWD
    // -------------------------------------------------------------------------
    const musicShortlist = preShortlist.filter(c => c.medium === 'music');
    const needEmbed = sessionVector ? preShortlist.filter(c => c._generators[0] !== 'Vectorize ANN' || c._aiNominated) : [];

    const [rerankRes, crowdRes, candVecs] = await Promise.all([
        runCrossEncoderRerank(seedDoc, preShortlist, context.env),
        fetchCrowdFeedbackMap(seedKey, lens, context.env),
        needEmbed.length ? embedTexts(needEmbed.map(c => buildTasteDocument(c)), context.env) : Promise.resolve(null),
        hydrateCandidateMusicTelemetry(musicShortlist)
    ]);

    // Apply true calibrated BGE cosine similarity to embedded non-Vectorize candidates!
    if (sessionVector && Array.isArray(candVecs) && candVecs.length === needEmbed.length) {
        needEmbed.forEach((cand, i) => {
            if (Array.isArray(candVecs[i])) {
                const trueCos = cosineSimilarity(sessionVector, candVecs[i]);
                cand._vectorSim = Math.max(cand._vectorSim || 0, calibrateBgeCosine(trueCos));
            }
        });
    }

    const rankedByMedium = { book: [], film: [], music: [] };
    const dislikedSet = new Set(dislikedDocs.map(d => normalizeText(d).slice(0, 40)));

    preShortlist.forEach((cand, idx) => {
        const rerankProb = rerankRes.used && rerankRes.scores.has(idx) ? rerankRes.scores.get(idx) : null;
        const popFit = computePopularityFit(cand.popularity, discoverySpectrum);
        const crowdRow = crowdRes.map.get(cand.id);
        const crowdScore = computeBayesianCrowdScore(crowdRow);

        let sessionNudge = 0;
        if (likedDocs.length) {
            const bestLikeSim = Math.max(...likedDocs.map(ld => lexicalSimilarity(ld, buildTasteDocument(cand))));
            sessionNudge += bestLikeSim * 0.14;
        }
        if (dislikedDocs.length) {
            const bestDislikeSim = Math.max(...dislikedDocs.map(dd => lexicalSimilarity(dd, buildTasteDocument(cand))));
            sessionNudge -= bestDislikeSim * 0.22;
            if (dislikedSet.has(normalizeText(buildTasteDocument(cand)).slice(0, 40))) sessionNudge -= 0.35;
        }

        let eraBonus = 0;
        let lineageRel = null;
        if (lens === 'lineage' && seed.year && cand.year) {
            const gap = Math.abs(seed.year - cand.year);
            if (gap >= 10) {
                eraBonus = Math.min(0.14, 0.06 + (gap / 100) * 0.08);
                lineageRel = cand.year < seed.year ? 'root' : 'ripple';
            }
        }

        const freshDnaAlign = computeDnaSimilarityServer(targetDna, cand.dna, dnaWeights) / 100;
        const audioDspSim = (seed.medium === 'music' && cand.medium === 'music')
            ? computeAudioFeatureSimilarity(seed.audioFeatures, cand.audioFeatures, lens)
            : null;
        const vibePenalty = computeVibeMismatchPenalty(seed, cand, lens);

        const mo = scoreMultiObjective({
            rerankProb,
            vectorSim: Math.max(0.08, Math.min(0.98, cand._vectorSim + sessionNudge)),
            collabSignal: cand._collabSignal,
            popularityFit: popFit,
            crowdScore,
            dnaAlign: freshDnaAlign,
            audioDspSim,
            vibePenalty,
            lens,
            eraBonus
        });

        rankedByMedium[cand.medium].push({
            id: cand.id,
            medium: cand.medium,
            title: cand.title,
            creator: cand.creator || '',
            year: cand.year || null,
            subLabel: cand.subLabel || (cand.movement ? `${cand.medium.toUpperCase()} · ${cand.movement}` : ''),
            movement: cand.movement || '',
            tags: cand.tags || [],
            essence: cleanSynopsisText(cand.essence, cand),
            dna: cand.dna,
            bpm: cand.bpm || null,
            audioFeatures: cand.audioFeatures || null,
            imageUrl: cand.imageUrl || '',
            previewUrl: cand.previewUrl || '',
            externalUrl: cand.externalUrl || '',
            tmdbId: cand.tmdbId || null,
            tmdbMediaType: cand.tmdbMediaType || null,
            openLibraryIsbn: cand.openLibraryIsbn || null,
            wikiTitle: cand.wikiTitle || null,
            itunesQuery: cand.itunesQuery || null,
            tmdbQuery: cand.tmdbQuery || null,
            popularity: cand.popularity,
            sourceLabel: cand._generators.join(' + '),
            matchScore: mo.finalScore,
            lineageRel,
            _aiRationale: cand._aiRationale || '',
            xray: {
                ...mo.xray,
                generators: cand._generators,
                popularityRaw: cand.popularity,
                crowdImpressions: crowdRow?.impressions || 0
            },
            tasteDoc: buildTasteDocument(cand)
        });
    });

    // -------------------------------------------------------------------------
    // STAGE 3: MMR DIVERSITY + REAL FILM DIRECTOR HYDRATION +
    //          POST-RANKING EXPLANATIONS & 5-COLOR LENS PALETTE
    // -------------------------------------------------------------------------
    const quadrants = {};
    for (const m of ['book', 'film', 'music']) {
        rankedByMedium[m].sort((a, b) => b.matchScore - a.matchScore);
        quadrants[m] = selectDiverseTopK(rankedByMedium[m], 4, 0.74, excludeTitles);
    }

    // Hydrate missing TMDB directors on top 2 winning films IN PARALLEL with explanations!
    const filmsNeedingDirector = (quadrants.film || []).slice(0, 2)
        .filter(f => f.tmdbId && (!isCleanCreatorName(f.creator) || /^Feature Film/i.test(f.creator)));

    const [aiPolish] = await Promise.all([
        generateWinnerExplanations(seed, quadrants, lens, context.env),
        ...filmsNeedingDirector.map(async f => {
            const dir = await fetchTmdbDirector(f.tmdbId, f.tmdbMediaType, context.env);
            if (dir) f.creator = dir;
        })
    ]);

    for (const m of ['book', 'film', 'music']) {
        const list = quadrants[m];
        list.forEach((item, rankIdx) => {
            const polished = aiPolish?.explanations?.[`${m}_${rankIdx}`];
            item.rationale = (polished && polished.length >= 24)
                ? polished
                : (item._aiRationale && item._aiRationale.length >= 24
                    ? item._aiRationale
                    : buildSmartFallbackRationale(seed, item, lens));
            delete item._aiRationale;
        });
    }

    const palette = buildLensPalette(aiPolish?.palette, seedDna, lens);

    const responsePayload = {
        ok: true,
        version: '3.2',
        seed,
        seedKey,
        seedDoc,
        lens,
        discoverySpectrum,
        quadrants,
        palette,
        cached: false,
        pipelineStats: {
            elapsedMs: Date.now() - t0,
            retrievedCandidates: retrievedCount,
            shortlistedForRerank: preShortlist.length,
            vectorizeHits: vectorizeRes.hitCount,
            aiVerifiedHits: aiVerifiedCandidates.length,
            vectorizeActive: Boolean(context.env?.PAIRING_V3_INDEX),
            neuralRerankerUsed: rerankRes.used,
            d1CrowdActive: crowdRes.active,
            rocchioApplied,
            mmrLambda: 0.74
        }
    };

    // -------------------------------------------------------------------------
    // STAGE 4: ASYNC D1 IMPRESSION LOGGING + 7-DAY KV CACHE WRITE
    // -------------------------------------------------------------------------
    if (typeof context.waitUntil === 'function') {
        context.waitUntil((async () => {
            if (kv && !hasSessionFeedback && quadrants.book?.length && quadrants.film?.length && quadrants.music?.length) {
                try {
                    await kv.put(kvKey, JSON.stringify(responsePayload), { expirationTtl: 60 * 60 * 24 * 7 });
                } catch { /* non-fatal */ }
            }
            if (context.env?.PAIRING_V3_DB) {
                try {
                    const top3 = ['book', 'film', 'music'].map(m => quadrants[m]?.[0]).filter(Boolean);
                    const stmts = top3.map(item =>
                        context.env.PAIRING_V3_DB.prepare(`
                            INSERT INTO pairing_v3_feedback
                                (seed_key, candidate_id, candidate_title, candidate_med, lens, impressions, updated_at)
                            VALUES (?1, ?2, ?3, ?4, ?5, 1, datetime('now'))
                            ON CONFLICT(seed_key, candidate_id, lens) DO UPDATE SET
                                impressions = impressions + 1,
                                updated_at  = datetime('now')
                        `).bind(seedKey, item.id, item.title, item.medium, lens)
                    );
                    if (stmts.length) await context.env.PAIRING_V3_DB.batch(stmts);
                } catch { /* non-fatal */ }
            }
        })());
    }

    return jsonResponse(responsePayload);
}
