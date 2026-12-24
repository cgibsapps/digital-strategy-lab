/**
 * Cloudflare Pages Edge Function — The Pairing Engine v3 (4-Stage Production Recommender)
 * Route:
 *   GET  /api/v3-recommend?health=1
 *   POST /api/v3-recommend  {
 *       seed, lens, discoverySpectrum (0..100),
 *       likedDocs: [...], dislikedDocs: [...], excludeTitles: [...]
 *   }
 */

import {
    jsonResponse,
    normalizeDna,
    normalizeText,
    isCleanCreatorName,
    estimateWorkDna,
    buildSignalsReadout,
    buildCounterpointTargetServer,
    computeDnaSimilarityServer,
    enrichSeedContext,
    buildDnaMediumQueries,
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
    applyRocchioUpdate,
    lexicalSimilarity,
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
const EXPLAIN_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

const withTimeout = (promise, ms) => Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error(`timeout:${ms}ms`)), ms))
]);

function makeSeedKey(seed) {
    return `${String(seed.medium || 'any').toLowerCase()}:${normalizeText(seed.title || '').replace(/\s+/g, '-').slice(0, 56)}`;
}

async function embedTexts(texts, env) {
    if (!env?.AI || !texts.length) return null;
    try {
        const res = await withTimeout(env.AI.run(EMBED_MODEL, { text: texts }), 6000);
        const vectors = res?.data;
        if (Array.isArray(vectors) && vectors.length === texts.length && Array.isArray(vectors[0])) {
            return vectors.map(l2Normalize);
        }
        return null;
    } catch {
        return null;
    }
}

async function queryVectorizeByMedium(queryVector, env, topKPerMedium = 14) {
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
                return (res?.matches || []).map(m => ({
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
                    audioFeatures: (Number.isFinite(Number(m.metadata?.energy)) && m.metadata?.energy !== undefined)
                        ? {
                            energy: Number(m.metadata.energy),
                            valence: Number.isFinite(Number(m.metadata.valence)) ? Number(m.metadata.valence) : null,
                            acousticness: Number.isFinite(Number(m.metadata.acousticness)) ? Number(m.metadata.acousticness) : null,
                            danceability: Number.isFinite(Number(m.metadata.danceability)) ? Number(m.metadata.danceability) : null,
                            tempo: Number(m.metadata.bpm || 0) || null,
                            mode: (m.metadata.mode === 0 || m.metadata.mode === 1) ? Number(m.metadata.mode) : null
                        }
                        : null,
                    _vectorSim: Math.max(0, Math.min(1, Number(m.score || 0.5))),
                    _generator: 'Vectorize ANN',
                    sourceLabel: 'Vectorize 768d'
                })).filter(x => x.title);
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
        const list = Array.isArray(res?.response) ? res.response : (Array.isArray(res) ? res : []);
        if (!list.length) return { scores: null, used: false };

        const scoreMap = new Map();
        for (const row of list) {
            const idx = Number(row.id ?? row.index);
            const raw = Number(row.score);
            if (Number.isFinite(idx) && Number.isFinite(raw)) {
                const prob = (raw >= 0 && raw <= 1) ? raw : (1 / (1 + Math.exp(-raw)));
                scoreMap.set(idx, prob);
            }
        }
        return { scores: scoreMap, used: scoreMap.size > 0 };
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

async function generateWinnerExplanations(seed, winners, lens, env) {
    if (!env?.AI) return null;
    const summaryLines = ['book', 'film', 'music']
        .map(m => winners[m]?.[0] ? `${m.toUpperCase()}: "${winners[m][0].title}" by ${winners[m][0].creator || 'Unknown'} (${winners[m][0].year || ''})` : null)
        .filter(Boolean)
        .join('\n');
    if (!summaryLines) return null;

    const prompt = `You are explaining verified cross-media recommendations for "The Pairing Engine v3".
Seed: "${seed.title}"${isCleanCreatorName(seed.creator) ? ` by ${seed.creator}` : ''} (${seed.medium}). ${seed.essence || ''}
Active Lens: ${lens.toUpperCase()} (${lens === 'counterpoint' ? 'Productive Contrast' : (lens === 'lineage' ? 'Creative Roots & Ripples' : 'Shared Emotional Soul')}).

Verified Winners Selected by our 4-Stage Ranker:
${summaryLines}

Write ONE sharp, concrete, human sentence explaining WHY each winner pairs with "${seed.title}" under the ${lens} lens, plus 5 hex colors matching this lens vibe.
Return STRICT JSON ONLY:
{
  "explanations": {
    "book": "One sharp sentence.",
    "film": "One sharp sentence.",
    "music": "One sharp sentence."
  },
  "palette": [
    { "hex": "#1E293B", "name": "Color Name", "role": "3-word role" }
  ]
}`;

    try {
        const res = await withTimeout(
            env.AI.run(EXPLAIN_MODEL, {
                messages: [
                    { role: 'system', content: 'Return strictly valid JSON only. No markdown fences.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 460,
                temperature: 0.45,
                response_format: { type: 'json_object' }
            }),
            5500
        );
        let str = typeof res === 'object' ? (res.response || JSON.stringify(res)) : String(res);
        if (typeof str === 'object') return str;
        str = String(str).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
        const s = str.indexOf('{');
        const e = str.lastIndexOf('}');
        if (s !== -1 && e > s) return JSON.parse(str.slice(s, e + 1));
    } catch { /* fallback to deterministic rationale */ }
    return null;
}

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    if (url.searchParams.get('health') === '1') {
        return jsonResponse({
            ok: true,
            service: 'pairing-engine-v3',
            version: '3.1',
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

    if (!rawSeed || !rawSeed.title) {
        return jsonResponse({ ok: false, error: 'Missing seed.title.' }, 400);
    }

    const cleanIncoming = { ...rawSeed };
    delete cleanIncoming.dna;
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

    const seedDna = estimateWorkDna(seed, { forceRecompute: true });
    seed = { ...seed, dna: seedDna, telemetryLabel: seed.telemetryLabel || buildSignalsReadout(seed) };
    const targetDna = lens === 'counterpoint' ? buildCounterpointTargetServer(seedDna) : seedDna;
    const pacingToneWords = [
        seedDna.tempo <= 38 ? 'slow, meditative, unhurried pacing' : (seedDna.tempo >= 66 ? 'fast, kinetic, upbeat energy' : 'mid-tempo pacing'),
        seedDna.luminosity <= 38 ? 'nocturnal, moody, intimate shadows' : (seedDna.luminosity >= 66 ? 'sunlit, bright, radiant atmosphere' : 'twilight atmosphere'),
        seedDna.warmth >= 62 ? 'tender, emotional, heartfelt' : (seedDna.warmth <= 38 ? 'cool, detached, atmospheric' : 'balanced warmth'),
        seedDna.texture <= 36 ? 'organic, acoustic, handcrafted' : (seedDna.texture >= 64 ? 'electronic, synthetic, shimmering' : 'hybrid texture')
    ].join('; ');
    const seedDoc = `${buildTasteDocument(seed)} Sonic & Mood Profile: ${pacingToneWords}.`.slice(0, 620);
    const seedKey = makeSeedKey(seed);

    // STAGE 1: MULTI-SOURCE PARALLEL RETRIEVAL
    const embedInputs = [seedDoc, ...likedDocs, ...dislikedDocs];
    const queries = buildDnaMediumQueries(targetDna, seed, lens);
    const artistKey = seed.deezerArtistId || (seed.entityKind === 'artist' ? seed.title : seed.creator);

    const [
        embeddedBatch,
        collabBooksOl,
        collabBooksGb,
        collabFilms,
        collabMusic
    ] = await Promise.all([
        embedTexts(embedInputs, context.env),
        searchOpenLibrary(queries.bookQuery, 6, true),
        searchGoogleBooks(queries.bookQuery, 4, true),
        seed.tmdbId && lens === 'echo'
            ? getTmdbRecommendations(seed.tmdbId, context.env, 6, seed.tmdbMediaType || (seed.entityKind === 'tv' ? 'tv' : 'movie'))
            : (context.env?.TMDB_API_KEY
                ? searchTmdbFilms(queries.filmQuery, context.env, 6)
                : searchItunesMoviesAndTv(queries.filmQuery, 6)),
        (async () => {
            const mPool = [];
            if (seed.audioFeatures?.reccoId) {
                const rb = await getReccoBeatsSteeredMusic(seed.audioFeatures.reccoId, targetDna, 5, excludeTitles);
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
                mPool.push(...dzQ.filter(x => x.entityKind === 'song'));
            }
            return mPool;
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

    const vectorizeRes = await queryVectorizeByMedium(sessionVector, context.env, 14);

    const seedNormTitle = normalizeText(seed.title);
    const seedNormCreator = normalizeText(seed.entityKind === 'artist' ? seed.title : (seed.creator || ''));
    const byKey = new Map();

    const addToPool = (item, sourceTag, collabWeight, vecSimOverride = null) => {
        if (!item?.title || !['book', 'film', 'music'].includes(item.medium)) return;
        const nt = normalizeText(item.title);
        if (nt === seedNormTitle) return;
        if (item.medium === 'music' && seed.medium === 'music' && seedNormCreator && normalizeText(item.creator || '') === seedNormCreator) return;

        const key = `${item.medium}::${nt}`;
        if (byKey.has(key)) {
            const existing = byKey.get(key);
            existing._collabSignal = Math.min(1, Math.max(existing._collabSignal, collabWeight) + 0.14);
            if (vecSimOverride !== null) existing._vectorSim = Math.max(existing._vectorSim ?? 0, vecSimOverride);
            if (!existing.imageUrl && item.imageUrl) existing.imageUrl = item.imageUrl;
            if (!existing.previewUrl && item.previewUrl) existing.previewUrl = item.previewUrl;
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

    for (const vItem of vectorizeRes.items) addToPool(vItem, 'Vectorize ANN', 0.35, vItem._vectorSim);
    for (const b of [...collabBooksOl, ...collabBooksGb]) addToPool(b, 'Open Library / Books Graph', 0.72);
    for (const f of collabFilms) addToPool(f, f.sourceLabel === 'TMDB Graph' ? 'TMDB Collab Graph' : 'Cinema Graph', f.sourceLabel === 'TMDB Graph' ? 0.90 : 0.65);
    for (const m of collabMusic) addToPool(m, m.sourceLabel || 'Audio Graph', /ReccoBeats|Related|ListenBrainz/.test(m.sourceLabel || '') ? 0.88 : 0.62);
    for (const st of V3_STARTER_CORPUS) addToPool(st, 'Verified Corpus', 0.32);

    const allCandidates = Array.from(byKey.values());
    const retrievedCount = allCandidates.length;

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
                const vecSim = c._vectorSim !== null ? c._vectorSim : Math.min(0.92, 0.25 + lexSim * 0.75);
                const preScore = 0.45 * vecSim + 0.35 * dnaAlign + 0.20 * c._collabSignal;
                return { ...c, _dnaAlign: dnaAlign, _vectorSim: vecSim, _preScore: preScore };
            })
            .sort((a, b) => b._preScore - a._preScore)
            .slice(0, 12);
        preShortlist.push(...medItems);
    }

    // STAGE 2: MENDER-STYLE CANDIDATE DSP HYDRATION + NEURAL CROSS-ENCODER + D1 CROWD
    const musicShortlist = preShortlist.filter(c => c.medium === 'music');
    const [rerankRes, crowdRes] = await Promise.all([
        runCrossEncoderRerank(seedDoc, preShortlist, context.env),
        fetchCrowdFeedbackMap(seedKey, lens, context.env),
        hydrateCandidateMusicTelemetry(musicShortlist)
    ]);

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
            if (gap >= 12) {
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
            vectorSim: Math.max(0.05, Math.min(0.99, cand._vectorSim + sessionNudge)),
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
            creator: cand.creator,
            year: cand.year,
            subLabel: cand.subLabel || (cand.movement ? `${cand.medium.toUpperCase()} · ${cand.movement}` : ''),
            movement: cand.movement || '',
            tags: cand.tags || [],
            essence: cand.essence || '',
            dna: cand.dna,
            imageUrl: cand.imageUrl || '',
            previewUrl: cand.previewUrl || '',
            externalUrl: cand.externalUrl || '',
            openLibraryIsbn: cand.openLibraryIsbn || null,
            wikiTitle: cand.wikiTitle || null,
            itunesQuery: cand.itunesQuery || null,
            tmdbQuery: cand.tmdbQuery || null,
            popularity: cand.popularity,
            sourceLabel: cand._generators.join(' + '),
            matchScore: mo.finalScore,
            lineageRel,
            xray: {
                ...mo.xray,
                generators: cand._generators,
                popularityRaw: cand.popularity,
                crowdImpressions: crowdRow?.impressions || 0
            },
            tasteDoc: buildTasteDocument(cand)
        });
    });

    // STAGE 3: MMR DIVERSITY RE-RANKING + POST-RANKING EXPLANATIONS + 5-COLOR SWATCH
    const quadrants = {};
    for (const m of ['book', 'film', 'music']) {
        rankedByMedium[m].sort((a, b) => b.matchScore - a.matchScore);
        quadrants[m] = selectDiverseTopK(rankedByMedium[m], 4, 0.74, excludeTitles);
    }

    const aiPolish = await generateWinnerExplanations(seed, quadrants, lens, context.env);
    for (const m of ['book', 'film', 'music']) {
        const list = quadrants[m];
        list.forEach((item, rankIdx) => {
            if (rankIdx === 0 && aiPolish?.explanations?.[m]) {
                item.rationale = aiPolish.explanations[m];
            } else {
                const topDriver = item.xray.neuralRerank !== null && item.xray.neuralRerank >= item.xray.collabGraph
                    ? `neural semantic match (${item.xray.neuralRerank}%)`
                    : (item.xray.collabGraph >= 70 ? `live collaborative graph (${item.xray.collabGraph}%)` : `8-axis DNA alignment (${item.xray.dnaLensFit}%)`);
                item.rationale = `Ranked #${rankIdx + 1} via ${topDriver} and ${item.xray.discoveryFit}% Discovery Spectrum fit for ${seed.title}.`;
            }
        });
    }

    const palette = buildLensPalette(aiPolish?.palette, seedDna, lens);

    // STAGE 4: CLOSED-LOOP ASYNC IMPRESSION LOGGING TO CLOUDFLARE D1
    if (context.env?.PAIRING_V3_DB && typeof context.waitUntil === 'function') {
        const top3 = ['book', 'film', 'music'].map(m => quadrants[m]?.[0]).filter(Boolean);
        context.waitUntil((async () => {
            try {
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
        })());
    }

    return jsonResponse({
        ok: true,
        version: '3.1',
        seed,
        seedKey,
        seedDoc,
        lens,
        discoverySpectrum,
        quadrants,
        palette,
        pipelineStats: {
            elapsedMs: Date.now() - t0,
            retrievedCandidates: retrievedCount,
            shortlistedForRerank: preShortlist.length,
            vectorizeHits: vectorizeRes.hitCount,
            vectorizeActive: Boolean(context.env?.PAIRING_V3_INDEX),
            neuralRerankerUsed: rerankRes.used,
            d1CrowdActive: crowdRes.active,
            rocchioApplied,
            mmrLambda: 0.74
        }
    });
}
