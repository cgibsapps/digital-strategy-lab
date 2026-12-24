/**
 * Cloudflare Pages Edge Function — The Pairing Table 3-Layer Waterfall Engine (v1.5)
 * Route:
 *   GET  /api/pairing-board?health=1
 *   POST /api/pairing-board   { seed: {...}, lens: 'echo'|'counterpoint'|'lineage', excludeTitles: [...] }
 *
 * Upgrades in v1.5 (Full 4-Source Deep Telemetry Into the Locked 8 Axes):
 *   1. Music: Deezer Track (ISRC, BPM, Gain, Duration, Year, Genres) -> ReccoBeats DSP Audio Features
 *      (Valence, Energy, Danceability, Acousticness, Instrumentalness, Speechiness, Liveness, Loudness, Mode)
 *      + ReccoBeats Audio-Feature-Steered Recommendations for Echo & Counterpoint!
 *   2. Visual Art: Art Institute of Chicago HSL Color, Colorfulness, Physical Dimensions (cm), Materials &
 *      Techniques + The Met Measurements & Tags.
 *   3. Books: Open Library Work JSON (Description, Pages, Places, Times, People, First Sentence) + Google Books Maturity & Pages.
 *   4. Film & TV: TMDB append_to_response=keywords,credits (Runtime, Budget, Keywords, Tagline, Director, Composer)
 *      + Keyless iTunes Movie/TV Runtime & Content Advisory Rating.
 *   5. KV cache key prefix bumped to pt:v5: so every board recomputes with full deep telemetry.
 */

import {
    DNA_KEYS,
    jsonResponse,
    normalizeDna,
    clampAxis,
    normalizeText,
    isFlatDefaultDna,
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
    searchArtInstitute,
    searchMetMuseum,
    searchWikipediaCatalog,
    verifyAndHydrateCandidate
} from './_pairingCatalogs.js';

const KV_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days
const AI_MODELS = [
    { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', timeoutMs: 9500 },
    { id: '@cf/meta/llama-3.1-8b-instruct-fp8', timeoutMs: 6000 }
];

const OVERUSED_CLICHES = [
    'The Great Wave off Kanagawa',
    'The Starry Night',
    'Nighthawks',
    'Nights by Frank Ocean',
    'Blade Runner',
    'Lost in Translation',
    'The Great Gatsby',
    '1984',
    'Kind of Blue'
];

function makeCacheKey(seed, lens) {
    const cleanTitle = normalizeText(seed.title || '').replace(/\s+/g, '-').slice(0, 60);
    const cleanCreator = normalizeText(seed.creator || '').replace(/\s+/g, '-').slice(0, 40);
    const med = String(seed.medium || 'any').toLowerCase();
    const kind = String(seed.entityKind || 'work').toLowerCase();
    return `pt:v6:${lens}:${med}:${kind}:${cleanTitle}:${cleanCreator}`;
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
    str = str.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
    const start = str.indexOf('{');
    const end = str.lastIndexOf('}');
    if (start === -1 || end <= start) return null;
    const slice = str.slice(start, end + 1);
    try {
        return JSON.parse(slice);
    } catch {
        try {
            return JSON.parse(slice.replace(/,\s*([}\]])/g, '$1'));
        } catch {
            return null;
        }
    }
}

function formatTelemetryForAi(seed, measuredDna) {
    const bits = [];
    if (seed.telemetryLabel) bits.push(`Measured Signals: ${seed.telemetryLabel}`);
    if (seed.audioFeatures) {
        const af = seed.audioFeatures;
        const afParts = [];
        if (Number.isFinite(af.valence)) afParts.push(`valence=${af.valence.toFixed(2)}`);
        if (Number.isFinite(af.energy)) afParts.push(`energy=${af.energy.toFixed(2)}`);
        if (Number.isFinite(af.danceability)) afParts.push(`danceability=${af.danceability.toFixed(2)}`);
        if (Number.isFinite(af.acousticness)) afParts.push(`acousticness=${af.acousticness.toFixed(2)}`);
        if (Number.isFinite(af.instrumentalness)) afParts.push(`instrumentalness=${af.instrumentalness.toFixed(2)}`);
        if (Number.isFinite(af.tempo)) afParts.push(`tempo=${Math.round(af.tempo)}bpm`);
        if (af.mode === 0 || af.mode === 1) afParts.push(`mode=${af.mode === 1 ? 'Major' : 'Minor'}`);
        if (afParts.length) bits.push(`DSP Audio (${afParts.join(', ')})`);
    }
    if (seed.artColorHsl) bits.push(`Measured Dominant Color: HSL(${Math.round(seed.artColorHsl.h)}deg, S=${Math.round(seed.artColorHsl.s)}%, L=${Math.round(seed.artColorHsl.l)}%)`);
    if (seed.dimensionsCm?.maxCm) bits.push(`Physical Dimensions: ${seed.dimensionsCm.heightCm}x${seed.dimensionsCm.widthCm} cm`);
    if (seed.materials?.length) bits.push(`Materials/Techniques: ${seed.materials.slice(0, 4).join(', ')}`);
    if (seed.pageCount) bits.push(`Length: ${seed.pageCount} pages`);
    if (seed.subjectPlaces?.length) bits.push(`Settings: ${seed.subjectPlaces.slice(0, 4).join(', ')}`);
    if (seed.subjectTimes?.length) bits.push(`Era/Period: ${seed.subjectTimes.slice(0, 3).join(', ')}`);
    if (seed.runtimeMin) bits.push(`Runtime: ${seed.runtimeMin} min`);
    if (seed.director) bits.push(`Director: ${seed.director}`);
    if (seed.composer) bits.push(`Composer: ${seed.composer}`);
    if (seed.contentRating) bits.push(`Rating: ${seed.contentRating}`);
    if (seed.region) bits.push(`Origin: ${seed.region}`);
    if (seed.tags?.length) bits.push(`Verified Tags/Keywords: ${seed.tags.slice(0, 10).join(', ')}`);
    bits.push(`Measured Baseline 8-Axis DNA: ${JSON.stringify(measuredDna)}`);
    return bits.join(' | ');
}

async function runWorkersAiBridge(seed, measuredDna, lens, env, excludeTitles = []) {
    if (!env?.AI) return { result: null, status: 'not-bound' };

    const isArtistSeed = seed.entityKind === 'artist';
    const telemetryBlock = formatTelemetryForAi(seed, measuredDna);

    const seedDescriptor = isArtistSeed
        ? `Artist/Creator Seed: "${seed.title}" (${seed.medium === 'music' ? 'musical artist/band' : 'visual artist'}). ${telemetryBlock}. Context: ${seed.essence || seed.subLabel || 'signature body of work'}.`
        : `Work Seed: "${seed.title}" by ${seed.creator || 'Unknown'} (medium: ${seed.medium}, type: ${seed.entityKind || 'work'}). ${telemetryBlock}. Context: ${seed.essence || seed.subLabel || 'None'}.`;

    const lensInstruction = lens === 'counterpoint'
        ? 'COUNTERPOINT LENS (Productive Tension): Keep Scale, Density, and Reality close to the seed, while deliberately INVERTING Luminosity, Warmth, and Friction to balance or answer the seed.'
        : (lens === 'lineage'
            ? 'LINEAGE LENS (Roots & Ripples): Pick real historical influences that shaped the seed ("root") and real later works it inspired across mediums ("ripple").'
            : 'ECHO LENS (Same Soul): Pick culturally specific works across all four mediums that share the seed’s exact acoustic/optical/structural DNA, subgenre texture, emotional world, and era/geographic spirit.');

    const avoidList = [...OVERUSED_CLICHES, ...(excludeTitles || []).slice(0, 14)].join('; ');

    const prompt = `You are a sharp, well-traveled museum curator and cultural sommelier for "The Pairing Table".
Analyze the seed and its VERIFIED TELEMETRY below, then recommend REAL, verifiable, culturally SPECIFIC works across all 4 mediums (book, film, music, art) that uniquely fit THIS exact work.
${seedDescriptor}

${lensInstruction}

ANTI-CLICHÉ & PRECISION MANDATE:
- Respect the Measured Baseline 8-Axis DNA above (you may refine it subtly based on cultural nuance, never flatten it to 50s).
- Do NOT default to overused clichés (${avoidList}) unless there is a direct, undeniable historical citation.
- Tailor every pick to this seed's measured tempo/energy/valence, optical lightness/palette, page/runtime scope, subgenre, era, and regional texture.

Score the seed AND every pairing on these 8 Aesthetic DNA axes (integers 5 to 95):
- luminosity (0 Nocturnal .. 100 Sunlit)
- tempo (0 Meditative .. 100 Kinetic)
- warmth (0 Detached .. 100 Tender)
- density (0 Spare .. 100 Ornate)
- reality (0 Grounded .. 100 Dreamlike)
- friction (0 Restorative .. 100 Unsettling)
- texture (0 Organic .. 100 Synthetic)
- scale (0 Intimate .. 100 Sweeping)

Return STRICT VALID JSON ONLY:
{
  "seedDna": { "luminosity": 72, "tempo": 64, "warmth": 81, "density": 43, "reality": 26, "friction": 29, "texture": 22, "scale": 38 },
  "seedEssence": "One vivid, concrete 1-sentence curatorial summary of this seed.",
  "pairings": {
    "book": [
      { "title": "Real Book Title", "creator": "Author Name", "year": 1998, "matchScore": 91, "lineageRel": "root", "rationale": "One sharp sentence referencing the specific sonic, optical, or thematic bridge.", "dna": { "luminosity": 68, "tempo": 58, "warmth": 79, "density": 46, "reality": 28, "friction": 31, "texture": 20, "scale": 40 } }
    ],
    "film": [ ],
    "music": [ ],
    "art": [ ]
  }
}
Provide 3 real, culturally distinct candidates in EACH array ("book", "film", "music", "art"). For "music", give exact real song titles + artists (and never repeat the seed artist). For "art", pick real paintings, photographs, prints, or sculptures from diverse movements and museums worldwide.`;

    let lastError = 'no-model-response';

    const withTimeout = (promise, ms) => Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error(`timeout:${ms}ms`)), ms))
    ]);

    for (const modelSpec of AI_MODELS) {
        const model = modelSpec.id;
        try {
            const opts = {
                messages: [
                    { role: 'system', content: 'Output strictly valid JSON only with zero markdown fences, zero placeholder 50s, and deeply specific non-cliché cultural pairings grounded in the supplied telemetry.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 1650,
                temperature: 0.60,
                response_format: { type: 'json_object' }
            };
            const response = await withTimeout(env.AI.run(model, opts), modelSpec.timeoutMs);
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
        } catch (err) {
            lastError = `${model}:${String(err?.message || err).slice(0, 60)}`;
        }
    }

    return { result: null, status: `fallback:${lastError}` };
}

async function runNativeCatalogFallback(seed, measuredDna, lens, env, aiStatus = 'not-bound', excludeTitles = []) {
    const seedDna = normalizeDna(measuredDna || estimateWorkDna(seed));
    const targetDna = lens === 'counterpoint' ? buildCounterpointTargetServer(seedDna) : seedDna;
    const weights = lens === 'counterpoint'
        ? { luminosity: 1.35, warmth: 1.35, friction: 1.25, scale: 1.2, density: 1.0, reality: 1.0, tempo: 0.7, texture: 0.7 }
        : null;

    const queries = buildDnaMediumQueries(targetDna, seed, lens);
    const artistKey = seed.deezerArtistId || (seed.entityKind === 'artist' ? seed.title : seed.creator);
    const excludeSet = new Set((excludeTitles || []).map(t => normalizeText(t)));

    // Music Layer 3: ReccoBeats Audio-Feature-Steered Recommendations (for BOTH Echo & Counterpoint!)
    // blended with Deezer Related Artist Graph + ListenBrainz backup
    const musicTask = (async () => {
        const pool = [];
        if (seed.audioFeatures?.reccoId) {
            const rb = await getReccoBeatsSteeredMusic(seed.audioFeatures.reccoId, targetDna, 5, excludeTitles);
            pool.push(...rb);
        }
        if (pool.length < 4 && seed.medium === 'music' && lens !== 'counterpoint' && artistKey && artistKey !== 'User-Entered Title') {
            const dzRel = await getDeezerRelatedMusic(artistKey, 6, excludeTitles);
            pool.push(...dzRel);
            if (pool.length < 3) {
                const lb = await getListenBrainzSimilarMusic(seed.entityKind === 'artist' ? seed.title : seed.creator, 4);
                pool.push(...lb);
            }
        }
        if (pool.length < 4) {
            const dzQ = await searchDeezerMusic(queries.musicQuery, 8, false);
            pool.push(...dzQ.filter(x => x.entityKind === 'song'));
        }
        return pool;
    })();

    const [booksOl, booksGb, filmsPrimary, musicPrimary, artAic, artMet, artWiki] = await Promise.all([
        searchOpenLibrary(queries.bookQuery, 7),
        searchGoogleBooks(queries.bookQuery, 5),
        seed.tmdbId && lens === 'echo'
            ? getTmdbRecommendations(seed.tmdbId, env, 6)
            : (env?.TMDB_API_KEY
                ? searchTmdbFilms(queries.filmQuery, env, 7)
                : searchItunesMoviesAndTv(queries.filmQuery, 7)),
        musicTask,
        searchArtInstitute(queries.artQuery, 6),
        searchMetMuseum(queries.artQuery, 3),
        searchWikipediaCatalog(queries.artQuery, 'art', 4)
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

            // Candidate gets scored using its OWN real measured fields (AIC HSL/dims, OL pages, iTunes runtime, etc.)!
            const ownDna = estimateWorkDna({ ...item, medium: mediumKey });
            const candDna = {};
            for (const k of DNA_KEYS) {
                candDna[k] = clampAxis(Math.round(ownDna[k] * 0.80 + targetDna[k] * 0.20));
            }

            const matchScore = computeDnaSimilarityServer(targetDna, candDna, weights);
            const repeatPenalty = excludeSet.has(normT) ? 18 : 0;
            const rankScore = matchScore - repeatPenalty + (item.imageUrl ? 3 : 0);

            const lineageRel = lens === 'lineage'
                ? (seed.year && item.year && item.year < seed.year ? 'ancestor' : 'descendant')
                : null;

            scored.push({
                ...item,
                medium: mediumKey,
                dna: candDna,
                matchScore,
                _rankScore: rankScore,
                lineageRel,
                bridges: buildDnaBridgesServer(seedDna, candDna, lens),
                rationale: buildServerRationale(seed, item, seedDna, candDna, lens)
            });
        }

        return scored
            .sort((a, b) => b._rankScore - a._rankScore)
            .slice(0, 4)
            .map(({ _rankScore, ...rest }) => rest);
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
            version: '1.6',
            kvBound: Boolean(context.env?.PAIRING_KV),
            aiBound: Boolean(context.env?.AI),
            tmdbConfigured: Boolean(context.env?.TMDB_API_KEY),
            deezerEnabled: true,
            reccoBeatsEnabled: true,
            listenBrainzEnabled: true,
            deepTelemetry: [
                'ReccoBeats DSP Audio Features',
                'Deezer ISRC & Related Graph',
                'AIC HSL Color & Dimensions',
                'The Met Measurements',
                'Open Library Works & Pages',
                'TMDB Keywords & Credits',
                'iTunes Runtime & Ratings'
            ]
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
    const excludeTitles = Array.isArray(body?.excludeTitles) ? body.excludeTitles.slice(0, 20) : [];

    if (!seed || !seed.title) {
        return jsonResponse({ ok: false, error: 'Missing seed.title.' }, 400);
    }

    // Step 0: Strip any stale inherited DNA/rationale carried over from a previous Rabbit-Hole pivot
    const cleanIncomingSeed = { ...seed };
    delete cleanIncomingSeed.dna;
    delete cleanIncomingSeed.rationale;
    delete cleanIncomingSeed.bridges;
    delete cleanIncomingSeed.matchScore;
    delete cleanIncomingSeed.lineageRel;
    if (cleanIncomingSeed.essence && /Related sonic neighbor|Echoes .* through a shared|Holds .* sensibility|Acts as a /i.test(cleanIncomingSeed.essence)) {
        cleanIncomingSeed.essence = '';
    }

    // Pull FULL 4-Source Deep Telemetry for this seed BEFORE scoring or calling AI
    let hydratedSeed = await enrichSeedContext(cleanIncomingSeed, context.env);
    if (hydratedSeed.medium === 'music' && hydratedSeed.entityKind === 'artist' && (!hydratedSeed.imageUrl || !hydratedSeed.previewUrl)) {
        const topTrack = await getDeezerArtistTopTrack(hydratedSeed.deezerArtistId || hydratedSeed.title);
        if (topTrack) {
            if (!hydratedSeed.imageUrl && topTrack.imageUrl) hydratedSeed.imageUrl = topTrack.imageUrl;
            if (!hydratedSeed.previewUrl && topTrack.previewUrl) hydratedSeed.previewUrl = topTrack.previewUrl;
        }
    }

    // Compute Measured-Telemetry-First 8-Axis DNA baseline
    const measuredSeedDna = estimateWorkDna(hydratedSeed, { forceRecompute: true });
    if (!hydratedSeed.telemetryLabel) {
        const readout = buildSignalsReadout(hydratedSeed);
        if (readout) hydratedSeed.telemetryLabel = readout;
    }

    const kv = context.env?.PAIRING_KV;
    const cacheKey = makeCacheKey(hydratedSeed, lens);

    // LAYER 1: Cloudflare KV 30-Day Cache (0 Neurons · Instant; ignores flat-50 entries)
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

    // LAYER 2: Cloudflare Workers AI (grounded in verified telemetry) + Live Verification
    const aiAttempt = await runWorkersAiBridge(hydratedSeed, measuredSeedDna, lens, context.env, excludeTitles);
    if (aiAttempt.result) {
        const aiResult = aiAttempt.result;
        // Blend AI nuance with measured telemetry so real DSP/HSL/page/runtime numbers always anchor the 8 bars!
        let finalSeedDna = measuredSeedDna;
        if (!isFlatDefaultDna(aiResult.seedDna)) {
            const aiDna = normalizeDna(aiResult.seedDna);
            const hasStrongTelemetry = Boolean(hydratedSeed.audioFeatures || hydratedSeed.artColorHsl || hydratedSeed.dimensionsCm || hydratedSeed.pageCount || hydratedSeed.runtimeMin);
            const aiWeight = hasStrongTelemetry ? 0.45 : 0.72;
            finalSeedDna = {};
            for (const k of DNA_KEYS) {
                finalSeedDna[k] = clampAxis(Math.round(measuredSeedDna[k] * (1 - aiWeight) + aiDna[k] * aiWeight));
            }
        }

        const enrichedSeed = {
            ...hydratedSeed,
            dna: finalSeedDna,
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
                    matchScore: clampAxis(item.matchScore ?? computeDnaSimilarityServer(finalSeedDna, item.dna)),
                    bridges: buildDnaBridgesServer(finalSeedDna, item.dna, lens)
                }));
        }));

        const emptyMediums = ['book', 'film', 'music', 'art'].filter(m => hydratedQuadrants[m].length === 0);
        if (emptyMediums.length > 0) {
            const patchFallback = await runNativeCatalogFallback(enrichedSeed, finalSeedDna, lens, context.env, aiAttempt.status, excludeTitles);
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
            engineLayer: 'Layer 2 · Deep Telemetry + Workers AI + Verified Catalogs',
            engineLayerCode: 'layer2-ai'
        };

        if (kv) {
            try {
                await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: KV_TTL_SECONDS });
            } catch { /* ignore KV quota write failures */ }
        }

        return jsonResponse(payload);
    }

    // LAYER 3: Deep-Telemetry Native Engine (ReccoBeats DSP + Deezer Related + AIC HSL + OL + TMDB)
    const fallback = await runNativeCatalogFallback(hydratedSeed, measuredSeedDna, lens, context.env, aiAttempt.status, excludeTitles);
    const layerLabel = aiAttempt.status === 'not-bound'
        ? 'Layer 3 · Deep Telemetry Open-Catalog Engine (Bind Workers AI for Layer 2)'
        : 'Layer 3 · Deep Telemetry Open-Catalog Engine (Live Fallback)';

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
