/**
 * Cloudflare Pages Edge Function — The Pairing Table 3-Layer Waterfall Engine (v1.2)
 * Route:
 *   GET  /api/pairing-board?health=1
 *   POST /api/pairing-board   { seed: {...}, lens: 'echo' | 'counterpoint' | 'lineage' }
 *
 * Bindings (all $0/month; zero paid music keys required):
 *   env.PAIRING_KV      (Cloudflare KV Namespace — 30-day board cache)
 *   env.AI              (Cloudflare Workers AI binding — 10,000 free Neurons/day)
 *   env.TMDB_API_KEY    (Optional free TMDB v3 secret for film/TV posters & /recommendations)
 * Keyless native providers always active:
 *   Deezer · ListenBrainz · MusicBrainz · Open Library · Google Books · Art Institute · The Met · iTunes · Wikipedia
 */

import {
    DNA_KEYS,
    jsonResponse,
    normalizeDna,
    clampAxis,
    searchOpenLibrary,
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
    '@cf/meta/llama-3.1-8b-instruct-fp8',
    '@cf/meta/llama-3.2-3b-instruct'
];

function makeCacheKey(seed, lens) {
    const cleanTitle = String(seed.title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60);
    const cleanCreator = String(seed.creator || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
    const med = String(seed.medium || 'any').toLowerCase();
    const kind = String(seed.entityKind || 'work').toLowerCase();
    return `pt:v2:${lens}:${med}:${kind}:${cleanTitle}:${cleanCreator}`;
}

function buildDnaBridgesServer(seedDna, candDna, lens) {
    const poles = {
        luminosity: ['Nocturnal', 'Sunlit'],
        tempo: ['Meditative', 'Kinetic'],
        warmth: ['Detached', 'Tender'],
        density: ['Spare', 'Ornate'],
        reality: ['Grounded', 'Dreamlike'],
        friction: ['Restorative', 'Unsettling'],
        texture: ['Organic', 'Synthetic'],
        scale: ['Intimate', 'Sweeping']
    };
    const labelFor = (k, v) => v <= 34 ? poles[k][0] : (v >= 66 ? poles[k][1] : `Balanced ${k}`);

    if (lens === 'counterpoint') {
        const flips = ['luminosity', 'warmth', 'friction'].map(k => ({
            key: k,
            label: `${labelFor(k, seedDna[k])} → ${labelFor(k, candDna[k])}`,
            score: Math.min(99, Math.round(50 + Math.abs(seedDna[k] - candDna[k]) * 0.5)),
            kind: 'flip'
        })).sort((a, b) => b.score - a.score);
        const anchor = ['scale', 'density', 'reality'].map(k => ({
            key: k,
            label: `Shared ${labelFor(k, candDna[k])}`,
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
            label: `${labelFor(k, avg)} · ${pct}%`,
            score: pct,
            rank: pct + (Math.abs(avg - 50) / 50) * 18,
            kind: 'shared'
        };
    }).sort((a, b) => b.rank - a.rank).slice(0, 3);
}

function extractJsonObject(rawText) {
    if (!rawText) return null;
    if (typeof rawText === 'object') return rawText;
    const str = String(rawText);
    const start = str.indexOf('{');
    const end = str.lastIndexOf('}');
    if (start === -1 || end <= start) return null;
    try {
        return JSON.parse(str.slice(start, end + 1));
    } catch {
        return null;
    }
}

async function runWorkersAiBridge(seed, lens, env) {
    if (!env?.AI) return null;

    const isArtistSeed = seed.entityKind === 'artist';
    const seedDescriptor = isArtistSeed
        ? `Artist/Creator Seed: "${seed.title}" (${seed.medium === 'music' ? 'musical artist/band' : 'visual artist'}, context: ${seed.subLabel || seed.essence || 'signature body of work'})`
        : `Work Seed: "${seed.title}" by ${seed.creator || 'Unknown'} (${seed.year || 'unknown year'}, medium: ${seed.medium}, type: ${seed.entityKind || 'work'}). Context: ${seed.essence || seed.subLabel || 'None'}.`;

    const lensInstruction = lens === 'counterpoint'
        ? 'COUNTERPOINT LENS (Productive Tension): Keep Scale, Density, and Reality close to the seed, while deliberately INVERTING Luminosity, Warmth, and Friction to balance or answer the seed.'
        : (lens === 'lineage'
            ? 'LINEAGE LENS (Roots & Ripples): Pick real historical influences that shaped the seed ("root") and real later works it inspired across mediums ("ripple").'
            : 'ECHO LENS (Same Soul): Pick real works across all four mediums that share the seed’s exact emotional atmosphere, pacing, color/sonic texture, and aesthetic DNA.');

    const prompt = `You are a museum curator and cultural sommelier for "The Pairing Table".
Analyze the seed below and recommend REAL, verifiable, well-known works across all 4 mediums (book, film, music, art) that pair with it.
${seedDescriptor}

${lensInstruction}

Score the seed AND every pairing on these exact 8 Aesthetic DNA axes (integers 0 to 100):
- luminosity (0 Nocturnal .. 100 Sunlit)
- tempo (0 Meditative .. 100 Kinetic)
- warmth (0 Detached .. 100 Tender)
- density (0 Spare .. 100 Ornate)
- reality (0 Grounded .. 100 Dreamlike)
- friction (0 Restorative .. 100 Unsettling)
- texture (0 Organic .. 100 Synthetic)
- scale (0 Intimate .. 100 Sweeping)

Return STRICT JSON ONLY (no markdown fences, no commentary) matching this exact schema:
{
  "seedDna": { "luminosity": 50, "tempo": 50, "warmth": 50, "density": 50, "reality": 50, "friction": 50, "texture": 50, "scale": 50 },
  "seedEssence": "One vivid, concrete 1-sentence curatorial summary of the seed.",
  "pairings": {
    "book": [ { "title": "Real Book Title", "creator": "Author Name", "year": 1990, "matchScore": 92, "lineageRel": "root", "rationale": "One sharp sentence explaining why they belong together.", "dna": { "luminosity": 50, "tempo": 50, "warmth": 50, "density": 50, "reality": 50, "friction": 50, "texture": 50, "scale": 50 } } ],
    "film": [ ... 2 real films or prestige TV series ... ],
    "music": [ ... 2 real songs with exact song title & artist (never repeat the seed artist if seed is a music artist) ... ],
    "art": [ ... 2 real paintings/artworks in major museum collections ... ]
  }
}
Provide exactly 2 verified candidates per medium (book, film, music, art). Never repeat the seed title itself.`;

    for (const model of AI_MODELS) {
        try {
            const response = await env.AI.run(model, {
                messages: [
                    { role: 'system', content: 'Return strictly valid JSON only. Never invent fake titles or fake artists.' },
                    { role: 'user', content: prompt }
                ],
                max_tokens: 1500,
                temperature: 0.45
            });
            const parsed = extractJsonObject(response?.response || response);
            if (parsed && parsed.seedDna && parsed.pairings) {
                return parsed;
            }
        } catch {
            // Try next free model fallback
        }
    }
    return null;
}

async function runNativeCatalogFallback(seed, lens, env) {
    const queryStem = (seed.tags && seed.tags.length)
        ? seed.tags.slice(0, 2).join(' ')
        : String(seed.movement || seed.title || '').split(/\s+/).slice(0, 2).join(' ');

    const artistQuery = seed.entityKind === 'artist' ? seed.title : seed.creator;

    const [books, films, music, artAic, artMet, artWiki] = await Promise.all([
        searchOpenLibrary(queryStem || seed.title, 3),
        seed.tmdbId
            ? getTmdbRecommendations(seed.tmdbId, env, 2)
            : (env?.TMDB_API_KEY
                ? searchTmdbFilms(queryStem || seed.title, env, 3)
                : searchItunesMoviesAndTv(queryStem || seed.title, 3)),
        seed.medium === 'music' && artistQuery
            ? getListenBrainzSimilarMusic(artistQuery, 3)
            : searchDeezerMusic(queryStem || seed.title, 3, false).then(list => list.filter(x => x.entityKind === 'song')),
        searchArtInstitute(queryStem || seed.title, 2),
        searchMetMuseum(queryStem || seed.title, 1),
        searchWikipediaCatalog(queryStem || seed.title, 'art', 2)
    ]);

    const seedDna = normalizeDna(seed.dna);
    const decorate = list => list
        .filter(x => x && x.title.toLowerCase() !== String(seed.title || '').toLowerCase())
        .slice(0, 2)
        .map(x => {
            const candDna = normalizeDna(x.dna || seedDna);
            return {
                ...x,
                dna: candDna,
                matchScore: 84,
                bridges: buildDnaBridgesServer(seedDna, candDna, lens),
                rationale: x.essence || `Surfaced via live native catalog signals (${x.sourceLabel}) matching ${seed.title}.`
            };
        });

    return {
        seed: { ...seed, dna: seedDna },
        quadrants: {
            book: decorate(books),
            film: decorate(films),
            music: decorate(music),
            art: decorate([...artAic, ...artMet, ...artWiki])
        }
    };
}

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    if (url.searchParams.get('health') === '1') {
        return jsonResponse({
            ok: true,
            service: 'the-pairing-table',
            version: '1.2',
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

    // If a Music Artist seed lacks a preview/portrait, opportunistically hydrate from Deezer
    let hydratedSeed = { ...seed };
    if (seed.medium === 'music' && seed.entityKind === 'artist' && (!seed.imageUrl || !seed.previewUrl)) {
        const topTrack = await getDeezerArtistTopTrack(seed.deezerArtistId || seed.title);
        if (topTrack) {
            if (!hydratedSeed.imageUrl && topTrack.imageUrl) hydratedSeed.imageUrl = topTrack.imageUrl;
            if (!hydratedSeed.previewUrl && topTrack.previewUrl) hydratedSeed.previewUrl = topTrack.previewUrl;
        }
    }

    const kv = context.env?.PAIRING_KV;
    const cacheKey = makeCacheKey(hydratedSeed, lens);

    // LAYER 1: Cloudflare KV 30-Day Cache (0 Neurons · Instant)
    if (kv) {
        try {
            const cachedRaw = await kv.get(cacheKey);
            if (cachedRaw) {
                const cached = JSON.parse(cachedRaw);
                return jsonResponse({
                    ...cached,
                    ok: true,
                    cached: true,
                    engineLayer: 'Layer 1 · Cloudflare KV Cache (0 Neurons)',
                    engineLayerCode: 'layer1-kv'
                });
            }
        } catch { /* fall through cleanly */ }
    }

    // LAYER 2: Cloudflare Workers AI Semantic Bridge + Step 3 Live Multi-Provider Hydration
    const aiResult = await runWorkersAiBridge(hydratedSeed, lens, context.env);
    if (aiResult) {
        const seedDna = normalizeDna(aiResult.seedDna);
        const enrichedSeed = {
            ...hydratedSeed,
            dna: seedDna,
            essence: hydratedSeed.essence || aiResult.seedEssence || ''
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
                    matchScore: clampAxis(item.matchScore ?? 90),
                    bridges: buildDnaBridgesServer(seedDna, item.dna, lens)
                }));
        }));

        const payload = {
            ok: true,
            seed: enrichedSeed,
            lens,
            quadrants: hydratedQuadrants,
            cached: false,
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

    // LAYER 3: Durable Native Catalog Fallback (Deezer + ListenBrainz + Open Catalogs)
    const fallback = await runNativeCatalogFallback(hydratedSeed, lens, context.env);
    return jsonResponse({
        ok: true,
        seed: fallback.seed,
        lens,
        quadrants: fallback.quadrants,
        cached: false,
        engineLayer: 'Layer 3 · Native Open-Catalog Graph Fallback',
        engineLayerCode: 'layer3-native'
    });
}
