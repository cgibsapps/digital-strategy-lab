/**
 * Cloudflare Pages Edge Function — The Pairing Table 3-Layer Waterfall Engine (v1.3)
 * Route:
 *   GET  /api/pairing-board?health=1
 *   POST /api/pairing-board   { seed: {...}, lens: 'echo' | 'counterpoint' | 'lineage' }
 *
 * Fixes in v1.3:
 *   1. Enriches sparse seeds (artists, books, films, art) with Wikipedia + MusicBrainz genres BEFORE DNA scoring.
 *   2. Eliminates flat-50 DNA forever via isFlatDefaultDna() guards + 100-genre estimateWorkDna() across Layers 2 & 3.
 *   3. Upgrades Layer 2 Workers AI: Llama 3.3 70B fast first, structured JSON mode, trailing-comma repair,
 *      non-50 prompt examples, and 3 proposals per medium so verified cards fill all 4 quadrants.
 *   4. Upgrades Layer 3 Native Fallback: translates 8-axis Aesthetic DNA into real medium-specific queries
 *      (art movements for AIC/Met/Wikipedia, musical moods for Deezer/ListenBrainz, literary themes for Open Library)
 *      instead of searching art museums for a singer's name.
 *   5. Bumps KV key prefix to pt:v3: to cleanly bypass any stale v2 all-50s entries.
 */

import {
    DNA_KEYS,
    jsonResponse,
    normalizeDna,
    clampAxis,
    normalizeText,
    isFlatDefaultDna,
    estimateWorkDna,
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
    getListenBrainzSimilarMusic,
    searchArtInstitute,
    searchMetMuseum,
    searchWikipediaCatalog,
    verifyAndHydrateCandidate
} from './_pairingCatalogs.js';

const KV_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const AI_MODELS = [
    '@cf/meta/llama-3.3-70b-instruct-fp8-fast',
    '@cf/meta/llama-3.1-8b-instruct-fp8',
    '@cf/meta/llama-3.1-8b-instruct',
    '@cf/meta/llama-3.2-3b-instruct'
];

function makeCacheKey(seed, lens) {
    const cleanTitle = normalizeText(seed.title || '').replace(/\s+/g, '-').slice(0, 60);
    const cleanCreator = normalizeText(seed.creator || '').replace(/\s+/g, '-').slice(0, 40);
    const med = String(seed.medium || 'any').toLowerCase();
    const kind = String(seed.entityKind || 'work').toLowerCase();
    return `pt:v3:${lens}:${med}:${kind}:${cleanTitle}:${cleanCreator}`;
}

const AXIS_POLES = {
    luminosity: ['Nocturnal', 'Sunlit'],
    tempo: ['Meditative', 'Kinetic'],
    warmth: ['Detached', 'Tender'],
    density: ['Spare', 'Ornate'],
    reality: ['Grounded', 'Dreamlike'],
    friction: ['Restorative', 'Unsettling'],
    texture: ['Organic', 'Synthetic'],
    scale: ['Intimate', 'Sweeping']
};

function describePoleServer(k, v) {
    const [low, high] = AXIS_POLES[k] || ['Low', 'High'];
    if (v <= 36) return low;
    if (v >= 64) return high;
    return `Balanced ${k}`;
}

function buildDnaBridgesServer(seedDna, candDna, lens) {
    if (lens === 'counterpoint') {
        const flips = ['luminosity', 'warmth', 'friction'].map(k => ({
            key: k,
            label: `${describePoleServer(k, seedDna[k])} → ${describePoleServer(k, candDna[k])}`,
            score: Math.min(99, Math.round(50 + Math.abs(seedDna[k] - candDna[k]) * 0.5)),
            kind: 'flip'
        })).sort((a, b) => b.score - a.score);
        const anchor = ['scale', 'density', 'reality'].map(k => ({
            key: k,
            label: `Shared ${describePoleServer(k, candDna[k])}`,
            score: Math.max(55, Math.round(100 - Math.abs(seedDna[k] - candDna[k]))),
            kind: 'anchor'
        })).sort((a, b) => b.score - a.score)[0];
        return [flips[0], flips[1], anchor];
    }

    return DNA_KEYS.map(k => {
        const diff = Math.abs(seedDna[k] - candDna[k]);
        const avg = (seedDna[k] + candDna[k]) / 2;
        const pct = Math.max(52, Math.round(100 - diff));
        return {
            key: k,
            label: `${describePoleServer(k, avg)} · ${pct}%`,
            score: pct,
            rank: pct + (Math.abs(avg - 50) / 50) * 18,
            kind: 'shared'
        };
    }).sort((a, b) => b.rank - a.rank).slice(0, 3);
}

function buildServerRationale(seed, cand, seedDna, candDna, lens) {
    if (lens === 'counterpoint') {
        const flipK = Math.abs(seedDna.luminosity - candDna.luminosity) >= Math.abs(seedDna.warmth - candDna.warmth)
            ? 'luminosity' : 'warmth';
        const heldK = Math.abs(seedDna.scale - candDna.scale) <= Math.abs(seedDna.reality - candDna.reality)
            ? 'scale' : 'reality';
        return `Holds ${seed.title}’s ${describePoleServer(heldK, candDna[heldK]).toLowerCase()} sensibility while answering its ${describePoleServer(flipK, seedDna[flipK]).toLowerCase()} pull with a ${describePoleServer(flipK, candDna[flipK]).toLowerCase()} counterpoint.`;
    }
    if (lens === 'lineage') {
        const rel = seed.year && cand.year && cand.year < seed.year ? 'earlier creative cousin' : 'cross-medium descendant';
        return `Acts as a ${rel} to ${seed.title}, sharing its ${describePoleServer('texture', candDna.texture).toLowerCase()} craft and ${describePoleServer('luminosity', candDna.luminosity).toLowerCase()} mood.`;
    }
    const bridges = buildDnaBridgesServer(seedDna, candDna, 'echo');
    const t1 = describePoleServer(bridges[0].key, (seedDna[bridges[0].key] + candDna[bridges[0].key]) / 2).toLowerCase();
    const t2 = describePoleServer(bridges[1].key, (seedDna[bridges[1].key] + candDna[bridges[1].key]) / 2).toLowerCase();
    return `Echoes ${seed.title} through a shared ${t1} atmosphere and ${t2} cadence (${cand.sourceLabel || 'verified catalog'}).`;
}

function extractJsonObject(rawText) {
    if (!rawText) return null;
    if (typeof rawText === 'object') {
        if (rawText.seedDna || rawText.pairings) return rawText;
        if (rawText.response) return extractJsonObject(rawText.response);
        if (rawText.choices?.[0]?.message?.content) return extractJsonObject(rawText.choices[0].message.content);
        return null;
    }
    let str = String(rawText).trim();
    // Strip markdown code fences if present
    str = str.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const start = str.indexOf('{');
    const end = str.lastIndexOf('}');
    if (start === -1 || end <= start) return null;
    let slice = str.slice(start, end + 1);
    try {
        return JSON.parse(slice);
    } catch {
        // Common LLM JSON fix: strip trailing commas before } or ]
        try {
            const repaired = slice.replace(/,\s*([}\]])/g, '$1');
            return JSON.parse(repaired);
        } catch {
            return null;
        }
    }
}

async function runWorkersAiBridge(seed, lens, env) {
    if (!env?.AI) return { result: null, status: 'not-bound' };

    const isArtistSeed = seed.entityKind === 'artist';
    const seedDescriptor = isArtistSeed
        ? `Artist/Creator Seed: "${seed.title}" (${seed.medium === 'music' ? 'musical artist/band' : 'visual artist'}). Tags: ${(seed.tags || []).slice(0, 6).join(', ') || 'none'}. Summary: ${seed.essence || seed.subLabel || 'signature body of work'}.`
        : `Work Seed: "${seed.title}" by ${seed.creator || 'Unknown'} (${seed.year || 'unknown year'}, medium: ${seed.medium}, type: ${seed.entityKind || 'work'}). Tags: ${(seed.tags || []).slice(0, 6).join(', ') || 'none'}. Summary: ${seed.essence || seed.subLabel || 'None'}.`;

    const lensInstruction = lens === 'counterpoint'
        ? 'COUNTERPOINT LENS (Productive Tension): Keep Scale, Density, and Reality close to the seed, while deliberately INVERTING Luminosity, Warmth, and Friction to balance or answer the seed.'
        : (lens === 'lineage'
            ? 'LINEAGE LENS (Roots & Ripples): Pick real historical influences that shaped the seed ("root") and real later works it inspired across mediums ("ripple").'
            : 'ECHO LENS (Same Soul): Pick real works across all four mediums that share the seed’s exact emotional atmosphere, pacing, genre spirit, and aesthetic DNA.');

    const prompt = `You are a museum curator and cultural sommelier for "The Pairing Table".
Analyze the seed below and recommend REAL, famous, verifiable works across all 4 mediums (book, film, music, art) that authentically pair with it.
${seedDescriptor}

${lensInstruction}

Score the seed AND every pairing accurately on these 8 Aesthetic DNA axes (integers 5 to 95 — NEVER return flat 50s; make every score reflect the real work's distinct light, pace, warmth, density, realism, tension, texture, and scale):
- luminosity (0 Nocturnal .. 100 Sunlit)
- tempo (0 Meditative .. 100 Kinetic)
- warmth (0 Detached .. 100 Tender)
- density (0 Spare .. 100 Ornate)
- reality (0 Grounded .. 100 Dreamlike)
- friction (0 Restorative .. 100 Unsettling)
- texture (0 Organic .. 100 Synthetic)
- scale (0 Intimate .. 100 Sweeping)

Return STRICT VALID JSON ONLY matching this exact structure (replace every example value with real choices for THIS seed):
{
  "seedDna": { "luminosity": 72, "tempo": 64, "warmth": 81, "density": 43, "reality": 26, "friction": 29, "texture": 22, "scale": 38 },
  "seedEssence": "One vivid, concrete 1-sentence curatorial summary of this seed.",
  "pairings": {
    "book": [
      { "title": "Real Book Title", "creator": "Author Name", "year": 1998, "matchScore": 91, "lineageRel": "root", "rationale": "One sharp sentence explaining why they belong together.", "dna": { "luminosity": 68, "tempo": 58, "warmth": 79, "density": 46, "reality": 28, "friction": 31, "texture": 20, "scale": 40 } }
    ],
    "film": [ ],
    "music": [ ],
    "art": [ ]
  }
}
Provide 3 real, well-known candidates in EACH array ("book", "film", "music", "art"). For "music", give exact real song titles + artists (and never repeat the seed artist if the seed is a musical artist). For "art", give real paintings, photographs, or sculptures by real artists.`;

    let lastError = 'no-model-response';

    for (const model of AI_MODELS) {
        // Attempt 1: with response_format json_object; Attempt 2: plain prompt if model rejects response_format
        for (const useJsonFormat of [true, false]) {
            try {
                const opts = {
                    messages: [
                        { role: 'system', content: 'You output strictly valid JSON only with no markdown fences and no placeholder 50s.' },
                        { role: 'user', content: prompt }
                    ],
                    max_tokens: 1800,
                    temperature: 0.45
                };
                if (useJsonFormat) {
                    opts.response_format = { type: 'json_object' };
                }

                const response = await env.AI.run(model, opts);
                const parsed = extractJsonObject(response);
                if (parsed && parsed.pairings && typeof parsed.pairings === 'object') {
                    const hasAnyPairing = ['book', 'film', 'music', 'art'].some(
                        m => Array.isArray(parsed.pairings[m]) && parsed.pairings[m].length > 0
                    );
                    if (hasAnyPairing) {
                        return { result: parsed, status: `ok:${model}` };
                    }
                }
                lastError = `parse-empty:${model}`;
                break; // Model responded but didn't return usable JSON; move to next model
            } catch (err) {
                lastError = `${model}:${String(err?.message || err).slice(0, 60)}`;
                if (!useJsonFormat) break;
            }
        }
    }

    return { result: null, status: `fallback:${lastError}` };
}

async function runNativeCatalogFallback(seed, lens, env, aiStatus = 'not-bound') {
    const seedDna = estimateWorkDna(seed);
    const targetDna = lens === 'counterpoint' ? buildCounterpointTargetServer(seedDna) : seedDna;
    const weights = lens === 'counterpoint'
        ? { luminosity: 1.35, warmth: 1.35, friction: 1.25, scale: 1.2, density: 1.0, reality: 1.0, tempo: 0.7, texture: 0.7 }
        : null;

    const queries = buildDnaMediumQueries(targetDna, seed, lens);
    const artistQuery = seed.entityKind === 'artist' ? seed.title : seed.creator;

    const [booksOl, booksGb, filmsPrimary, musicPrimary, artAic, artMet, artWiki] = await Promise.all([
        searchOpenLibrary(queries.bookQuery, 4),
        searchGoogleBooks(queries.bookQuery, 3),
        seed.tmdbId && lens === 'echo'
            ? getTmdbRecommendations(seed.tmdbId, env, 3)
            : (env?.TMDB_API_KEY
                ? searchTmdbFilms(queries.filmQuery, env, 4)
                : searchItunesMoviesAndTv(queries.filmQuery, 4)),
        seed.medium === 'music' && lens !== 'counterpoint' && artistQuery && artistQuery !== 'User-Entered Title'
            ? getListenBrainzSimilarMusic(artistQuery, 4)
            : searchDeezerMusic(queries.musicQuery, 5, false).then(list => list.filter(x => x.entityKind === 'song')),
        searchArtInstitute(queries.artQuery, 4),
        searchMetMuseum(queries.artQuery, 2),
        searchWikipediaCatalog(queries.artQuery, 'art', 3)
    ]);

    const seedNormTitle = normalizeText(seed.title || '');
    const seedNormCreator = normalizeText(seed.entityKind === 'artist' ? seed.title : (seed.creator || ''));

    const scoreAndDecorate = (rawList, mediumKey) => {
        const seen = new Set();
        const scored = [];
        for (const item of rawList) {
            if (!item?.title) continue;
            const normT = normalizeText(item.title);
            const normC = normalizeText(item.creator || '');
            if (normT === seedNormTitle) continue;
            if (mediumKey === 'music' && seed.medium === 'music' && seedNormCreator && normC === seedNormCreator) continue;
            if (seen.has(normT)) continue;
            seen.add(normT);

            // Estimate candidate's OWN DNA from its real metadata (blended gently with target query context)
            const ownDna = estimateWorkDna({ ...item, medium: mediumKey });
            const candDna = {};
            for (const k of DNA_KEYS) {
                candDna[k] = clampAxis(Math.round(ownDna[k] * 0.72 + targetDna[k] * 0.28));
            }

            const matchScore = computeDnaSimilarityServer(targetDna, candDna, weights);
            const lineageRel = lens === 'lineage'
                ? (seed.year && item.year && item.year < seed.year ? 'ancestor' : 'descendant')
                : null;

            scored.push({
                ...item,
                medium: mediumKey,
                dna: candDna,
                matchScore,
                lineageRel,
                bridges: buildDnaBridgesServer(seedDna, candDna, lens),
                rationale: buildServerRationale(seed, item, seedDna, candDna, lens)
            });
        }

        return scored
            .sort((a, b) => (b.matchScore + (b.imageUrl ? 3 : 0)) - (a.matchScore + (a.imageUrl ? 3 : 0)))
            .slice(0, 3);
    };

    return {
        seed: { ...seed, dna: seedDna },
        aiStatus,
        queries,
        quadrants: {
            book: scoreAndDecorate([...booksOl, ...booksGb], 'book'),
            film: scoreAndDecorate(filmsPrimary, 'film'),
            music: scoreAndDecorate(musicPrimary, 'music'),
            art: scoreAndDecorate([...artAic, ...artMet, ...artWiki], 'art')
        }
    };
}

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    if (url.searchParams.get('health') === '1') {
        return jsonResponse({
            ok: true,
            service: 'the-pairing-table',
            version: '1.3',
            kvBound: Boolean(context.env?.PAIRING_KV),
            aiBound: Boolean(context.env?.AI),
            tmdbConfigured: Boolean(context.env?.TMDB_API_KEY),
            deezerEnabled: true,
            listenBrainzEnabled: true,
            openCatalogs: ['Deezer', 'ListenBrainz', 'MusicBrainz', 'Open Library', 'Google Books', 'Art Institute of Chicago', 'The Met', 'iTunes', 'Wikipedia']
        });
    }
    return jsonResponse({ ok: false, error: 'Use POST /api/pairing-board with { seed, lens } or GET ?health=1' }, 400);
}

export async function onRequestPost(context) {
    let body = null;
    try {
        body = await context.request.json();
    } catch {
        return jsonResponse({ ok: false, error: 'Invalid JSON body.' }, 400);
    }

    const seed = body?.seed;
    const lens = ['echo', 'counterpoint', 'lineage'].includes(body?.lens) ? body.lens : 'echo';

    if (!seed || !seed.title) {
        return jsonResponse({ ok: false, error: 'Missing seed.title.' }, 400);
    }

    // Step 0: Enrich sparse seeds (real genre tags, bio/movement, portrait/preview)
    let hydratedSeed = await enrichSeedContext(seed);
    if (hydratedSeed.medium === 'music' && hydratedSeed.entityKind === 'artist' && (!hydratedSeed.imageUrl || !hydratedSeed.previewUrl)) {
        const topTrack = await getDeezerArtistTopTrack(hydratedSeed.deezerArtistId || hydratedSeed.title);
        if (topTrack) {
            if (!hydratedSeed.imageUrl && topTrack.imageUrl) hydratedSeed.imageUrl = topTrack.imageUrl;
            if (!hydratedSeed.previewUrl && topTrack.previewUrl) hydratedSeed.previewUrl = topTrack.previewUrl;
        }
    }

    const kv = context.env?.PAIRING_KV;
    const cacheKey = makeCacheKey(hydratedSeed, lens);

    // LAYER 1: Cloudflare KV 30-Day Cache (0 Neurons · Instant; ignores any flat-50 cached entries)
    if (kv) {
        try {
            const cachedRaw = await kv.get(cacheKey);
            if (cachedRaw) {
                const cached = JSON.parse(cachedRaw);
                if (cached?.seed && !isFlatDefaultDna(cached.seed.dna)) {
                    return jsonResponse({
                        ...cached,
                        ok: true,
                        cached: true,
                        engineLayer: 'Layer 1 · Cloudflare KV Cache (0 Neurons)',
                        engineLayerCode: 'layer1-kv'
                    });
                }
            }
        } catch { /* fall through cleanly */ }
    }

    // LAYER 2: Cloudflare Workers AI Semantic Bridge + Step 3 Live Multi-Provider Verification
    const aiAttempt = await runWorkersAiBridge(hydratedSeed, lens, context.env);
    if (aiAttempt.result) {
        const aiResult = aiAttempt.result;
        const seedDna = isFlatDefaultDna(aiResult.seedDna)
            ? estimateWorkDna(hydratedSeed)
            : normalizeDna(aiResult.seedDna);

        const enrichedSeed = {
            ...hydratedSeed,
            dna: seedDna,
            essence: aiResult.seedEssence || hydratedSeed.essence || ''
        };

        const hydratedQuadrants = { book: [], film: [], music: [], art: [] };

        await Promise.all(['book', 'film', 'music', 'art'].map(async med => {
            const proposals = Array.isArray(aiResult.pairings?.[med]) ? aiResult.pairings[med] : [];
            const verified = await Promise.all(
                proposals.slice(0, 3).map(p => verifyAndHydrateCandidate({ ...p, medium: med }, context.env))
            );
            hydratedQuadrants[med] = verified
                .filter(Boolean)
                .map(item => ({
                    ...item,
                    matchScore: clampAxis(item.matchScore ?? computeDnaSimilarityServer(seedDna, item.dna)),
                    bridges: buildDnaBridgesServer(seedDna, item.dna, lens)
                }));
        }));

        // If any single quadrant still came back empty after verification, fill ONLY that quadrant from DNA-driven Layer 3
        const emptyMediums = ['book', 'film', 'music', 'art'].filter(m => hydratedQuadrants[m].length === 0);
        if (emptyMediums.length > 0) {
            const patchFallback = await runNativeCatalogFallback(enrichedSeed, lens, context.env, aiAttempt.status);
            for (const m of emptyMediums) {
                hydratedQuadrants[m] = patchFallback.quadrants[m] || [];
            }
        }

        const payload = {
            ok: true,
            seed: enrichedSeed,
            lens,
            quadrants: hydratedQuadrants,
            cached: false,
            aiStatus: aiAttempt.status,
            engineLayer: 'Layer 2 · Workers AI + Live Verified Catalogs',
            engineLayerCode: 'layer2-ai'
        };

        if (kv) {
            try {
                await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: KV_TTL_SECONDS });
            } catch { /* ignore KV quota write failures */ }
        }

        return jsonResponse(payload);
    }

    // LAYER 3: DNA-Driven Native Open-Catalog Fallback (Zero flat 50s, zero Frank Ocean/Hokusai lock-in)
    const fallback = await runNativeCatalogFallback(hydratedSeed, lens, context.env, aiAttempt.status);
    const layerLabel = aiAttempt.status === 'not-bound'
        ? 'Layer 3 · DNA Open-Catalog Engine (Bind Workers AI for Layer 2)'
        : 'Layer 3 · DNA Open-Catalog Engine (Live Fallback)';

    return jsonResponse({
        ok: true,
        seed: fallback.seed,
        lens,
        quadrants: fallback.quadrants,
        cached: false,
        aiStatus: aiAttempt.status,
        engineLayer: layerLabel,
        engineLayerCode: 'layer3-native'
    });
}
