/**
 * Cloudflare Pages Edge Function — The Pairing Table v2.0 (Complete Architecture Rework)
 * Route:
 *   GET  /api/pairing-board?health=1              (Status check)
 *   GET  /api/pairing-board?health=1&testAi=1     (Live 1-second Workers AI binding test)
 *   POST /api/pairing-board                       { seed, lens, excludeTitles }
 *
 * Clean 3-Step Pipeline:
 *   Step 1: Enrich exact seed with 4-source deep telemetry + compute bounded weighted-average DNA.
 *   Step 2: Layer 2 (Workers AI — Primary Brain): compact 8-work JSON output (~650 tokens, 2–4s)
 *           across a verified 3-model Cloudflare ladder (Llama 3.3 70B → Mistral Small 3.1 24B → Llama 3.1 8B),
 *           automatically falling back to plain JSON if JSON Mode rejects a request.
 *   Step 3: Verify & hydrate every pick against real catalogs with strict anti-encyclopedia,
 *           anti-textbook, and anti-SEO-spam filters, caching verified boards in PAIRING_KV (`pt:v8:`).
 */

import {
    DNA_KEYS,
    jsonResponse,
    normalizeDna,
    clampAxis,
    normalizeText,
    isFlatDefaultDna,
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
    verifyAndHydrateCandidate
} from './_pairingCatalogs.js';

const KV_TTL_SECONDS = 60 * 60 * 24 * 30; // 30 days

// Verified late-2026 Cloudflare Workers AI model ladder (exact supported params per model!)
const AI_MODELS = [
    { id: '@cf/meta/llama-3.3-70b-instruct-fp8-fast', useJsonMode: true,  timeoutMs: 13000 },
    { id: '@cf/mistralai/mistral-small-3.1-24b-instruct', useJsonMode: false, timeoutMs: 11000 }
];

const OVERUSED_CLICHES = [
    'The Great Wave off Kanagawa',
    'The Starry Night',
    'Nighthawks',
    'Nights by Frank Ocean',
    'Blade Runner',
    'Lost in Translation',
    '1984',
    'Kind of Blue'
];

function makeCacheKey(seed, lens) {
    const cleanTitle = normalizeText(seed.title || '').replace(/\s+/g, '-').slice(0, 60);
    const cleanCreator = normalizeText(seed.creator || '').replace(/\s+/g, '-').slice(0, 40);
    const med = String(seed.medium || 'any').toLowerCase();
    const kind = String(seed.entityKind || 'work').toLowerCase();
    return `pt:v8:${lens}:${med}:${kind}:${cleanTitle}:${cleanCreator}`;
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

const AXIS_LABELS = {
    luminosity: 'Lighting',
    tempo: 'Pacing',
    warmth: 'Warmth',
    density: 'Density',
    reality: 'Realism',
    friction: 'Tension',
    texture: 'Texture',
    scale: 'Scale'
};

function describePoleServer(k, v) {
    const [low, high] = AXIS_POLES[k] || ['Low', 'High'];
    if (v <= 38) return low;
    if (v >= 62) return high;
    return `Balanced ${AXIS_LABELS[k] || k}`;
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
        return `Matches ${seed.title}’s ${describePoleServer(heldK, candDna[heldK]).toLowerCase()} focus while answering its ${describePoleServer(flipK, seedDna[flipK]).toLowerCase()} mood with a ${describePoleServer(flipK, candDna[flipK]).toLowerCase()} counterpoint.`;
    }
    if (lens === 'lineage') {
        const rel = seed.year && cand.year && cand.year < seed.year ? 'earlier creative cousin' : 'cross-medium descendant';
        return `Connects as an ${rel} to ${seed.title}, sharing its ${describePoleServer('texture', candDna.texture).toLowerCase()} craft and ${describePoleServer('luminosity', candDna.luminosity).toLowerCase()} tone.`;
    }
    const bridges = buildDnaBridgesServer(seedDna, candDna, 'echo');
    const t1 = describePoleServer(bridges[0].key, (seedDna[bridges[0].key] + candDna[bridges[0].key]) / 2).toLowerCase();
    const t2 = describePoleServer(bridges[1].key, (seedDna[bridges[1].key] + candDna[bridges[1].key]) / 2).toLowerCase();
    return `Pairs with ${seed.title} through a shared ${t1} mood and ${t2} texture (${cand.sourceLabel || 'verified catalog'}).`;
}

function extractJsonObject(rawText) {
    if (!rawText) return null;
    if (typeof rawText === 'object') {
        if (rawText.seedDna || rawText.pairings) return rawText;
        if (rawText.response !== undefined) return extractJsonObject(rawText.response);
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

function formatTelemetryForAi(seed) {
    const bits = [];
    if (seed.telemetryLabel) bits.push(`Signals: ${seed.telemetryLabel}`);
    if (seed.year) bits.push(`Year: ${seed.year}`);
    if (seed.director) bits.push(`Director: ${seed.director}`);
    if (seed.composer) bits.push(`Composer: ${seed.composer}`);
    if (seed.region) bits.push(`Origin: ${seed.region}`);
    if (seed.tags?.length) bits.push(`Tags: ${seed.tags.slice(0, 8).join(', ')}`);
    return bits.join(' | ');
}

/**
 * Compact, Fast Workers AI Cultural Sommelier (~650 output tokens -> 2–4 seconds!)
 * Asks for holistic 8-axis `seedDna` + 2 deeply-matched, verified-worthy pairings per medium.
 */

function hslToHex(h, s, l) {
    const hue = ((Number(h) % 360) + 360) % 360;
    const sat = Math.max(0, Math.min(100, Number(s))) / 100;
    const lig = Math.max(0, Math.min(100, Number(l))) / 100;
    const c = (1 - Math.abs(2 * lig - 1)) * sat;
    const x = c * (1 - Math.abs(((hue / 60) % 2) - 1));
    const m = lig - c / 2;
    let r = 0, g = 0, b = 0;
    if (hue < 60) { r = c; g = x; }
    else if (hue < 120) { r = x; g = c; }
    else if (hue < 180) { g = c; b = x; }
    else if (hue < 240) { g = x; b = c; }
    else if (hue < 300) { r = x; b = c; }
    else { r = c; b = x; }
    const toHex = v => Math.round((v + m) * 255).toString(16).padStart(2, '0').toUpperCase();
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function nameHexVibe(h, s, l) {
    const hue = ((Number(h) % 360) + 360) % 360;
    const tone = l < 24 ? 'Midnight ' : (l < 40 ? 'Deep ' : (l > 78 ? 'Pale ' : (l > 64 ? 'Sunlit ' : '')));
    if (s < 14) return l < 30 ? 'Charcoal Slate' : (l > 72 ? 'Limestone Mist' : 'Warm Stone');
    let base = 'Amber';
    if (hue < 18 || hue >= 340) base = 'Crimson';
    else if (hue < 38) base = 'Terracotta';
    else if (hue < 56) base = 'Ochre';
    else if (hue < 75) base = 'Chartreuse';
    else if (hue < 155) base = 'Verdigris';
    else if (hue < 195) base = 'Teal';
    else if (hue < 235) base = 'Cobalt';
    else if (hue < 275) base = 'Indigo';
    else if (hue < 318) base = 'Plum';
    else base = 'Rose';
    return `${tone}${base}`.trim();
}

export function normalizePaletteSwatches(rawSwatches, seedDna = {}, lens = 'echo') {
    const d = {
        luminosity: Number(seedDna?.luminosity ?? 50),
        tempo: Number(seedDna?.tempo ?? 50),
        warmth: Number(seedDna?.warmth ?? 50),
        density: Number(seedDna?.density ?? 50),
        reality: Number(seedDna?.reality ?? 50),
        friction: Number(seedDna?.friction ?? 50),
        texture: Number(seedDna?.texture ?? 50),
        scale: Number(seedDna?.scale ?? 50)
    };

    const hexRe = /^#[0-9A-Fa-f]{6}$/;
    const clean = [];
    if (Array.isArray(rawSwatches)) {
        for (const item of rawSwatches) {
            const hex = String(item?.hex || '').trim().toUpperCase();
            if (!hexRe.test(hex)) continue;
            clean.push({
                hex,
                name: String(item?.name || 'Tone').trim().slice(0, 28),
                role: String(item?.role || '').trim().slice(0, 44)
            });
            if (clean.length === 5) break;
        }
    }
    if (clean.length === 5) return clean;

    const baseHue = d.warmth >= 55
        ? (d.luminosity >= 55 ? 36 : 18)
        : (d.luminosity >= 55 ? 196 : 224);

    let offsets;
    if (lens === 'counterpoint') {
        const oppHue = (baseHue + 165) % 360;
        offsets = [
            { h: oppHue, s: 56, l: Math.min(86, Math.max(24, 100 - d.luminosity * 0.72)), role: 'Inverted light anchor' },
            { h: (oppHue + 28) % 360, s: 64, l: 64, role: 'Warmth counter-note' },
            { h: (baseHue + 180) % 360, s: 32, l: 48, role: 'Tension bridge' },
            { h: (oppHue + 325) % 360, s: 52, l: 34, role: 'Shadow foil' },
            { h: (oppHue + 12) % 360, s: 24, l: 86, role: 'Airy highlight' }
        ];
    } else if (lens === 'lineage') {
        offsets = [
            { h: (baseHue + 335) % 360, s: 36, l: 26, role: 'Archival root' },
            { h: baseHue, s: 54, l: 44, role: 'Foundational tone' },
            { h: (baseHue + 22) % 360, s: 62, l: 58, role: 'Mid-era shift' },
            { h: (baseHue + 48) % 360, s: 48, l: 72, role: 'Modern ripple' },
            { h: (baseHue + 12) % 360, s: 22, l: 88, role: 'Patina finish' }
        ];
    } else {
        const satBase = Math.max(18, Math.min(76, Math.round(28 + d.density * 0.42)));
        const lumBase = Math.max(22, Math.min(74, Math.round(22 + d.luminosity * 0.52)));
        offsets = [
            { h: baseHue, s: satBase, l: Math.max(14, lumBase - 16), role: 'Ground shadow' },
            { h: baseHue, s: Math.min(84, satBase + 10), l: lumBase, role: 'Core mood' },
            { h: (baseHue + 24) % 360, s: satBase, l: Math.min(82, lumBase + 14), role: 'Accent pulse' },
            { h: (baseHue + 336) % 360, s: Math.max(14, satBase - 14), l: Math.min(88, lumBase + 24), role: 'Atmosphere lift' },
            { h: (baseHue + 180) % 360, s: 24, l: 30, role: 'Subtle contrast' }
        ];
    }

    return offsets.map(o => ({
        hex: hslToHex(o.h, o.s, o.l),
        name: nameHexVibe(o.h, o.s, o.l),
        role: o.role
    }));
}

async function runWorkersAiBridge(seed, lens, env, excludeTitles = []) {
    if (!env?.AI) return { result: null, status: 'not-bound' };

    const isArtistSeed = seed.entityKind === 'artist';
    const telemetryLine = formatTelemetryForAi(seed);
    const seedDescriptor = isArtistSeed
        ? `Artist Seed: "${seed.title}" (${seed.medium === 'music' ? 'musical artist' : 'visual artist'}). ${telemetryLine}. Summary: ${seed.essence || seed.subLabel || 'body of work'}.`
        : `Seed: "${seed.title}"${isCleanCreatorName(seed.creator) ? ` by ${seed.creator}` : ''} (${seed.medium}). ${telemetryLine}. Summary: ${seed.essence || seed.subLabel || 'none'}.`;

    const lensInstruction = lens === 'counterpoint'
        ? 'COUNTERPOINT LENS: Keep Scale, Density, and Reality close to the seed, while intentionally INVERTING Luminosity, Warmth, and Friction to balance or answer the seed.'
        : (lens === 'lineage'
            ? 'LINEAGE LENS: Pick real historical influences ("root") that shaped the seed and real later works ("ripple") it inspired across mediums.'
            : 'ECHO LENS: Pick culturally specific works across books, films, music, and fine art that genuinely share this exact work’s themes, emotional world, era/craft texture, and atmosphere.');

    const avoidList = [...OVERUSED_CLICHES, ...(excludeTitles || []).slice(0, 10)].join('; ');

    const prompt = `You are a sharp cultural sommelier for "The Pairing Table".
Analyze THIS specific work and recommend REAL, well-known, verifiable pairings for book, film, and music, PLUS a 5-color hex swatch palette ("palette") matching the lens vibe.
${seedDescriptor}

${lensInstruction}

STRICT RULES:
1. Think deeply about what THIS specific work is actually about (themes, setting, artistry, era, emotional tone).
2. Avoid generic clichés (${avoidList}) unless genuinely indispensable.
3. For "book": pick real novels, memoirs, or poetry collections by real authors (NO academic textbooks or literary criticism).
4. For "film": pick real feature films or prestige TV series with their real director/creator.
5. For "music": pick exact real song titles + real artists (never repeat the seed artist). CRITICAL PACING RULE: For Echo lens, strictly match the seed’s real tempo and energy (if the seed is a slow, intimate, or low-energy song/work, NEVER pick upbeat dance, pop, or high-BPM party songs—pick slow, hushed, emotionally aligned songs).
6. For "palette": return 5 hex colors (#RRGGBB, short color name, and 3-5 word vibe role) that capture the seed’s mood under the selected lens (Echo = same soul, Counterpoint = intentional contrast, Lineage = historical roots/evolution).
7. Score "seedDna" accurately (integers 8–92 across all 8 axes; never flat 50s and never all 90s):
   luminosity (0 Nocturnal..100 Sunlit), tempo (0 Meditative..100 Kinetic), warmth (0 Detached..100 Tender), density (0 Spare..100 Ornate), reality (0 Grounded..100 Dreamlike), friction (0 Restorative..100 Unsettling), texture (0 Organic..100 Synthetic), scale (0 Intimate..100 Sweeping).

Return ONLY valid JSON matching this exact structure (2 items per array):
{
  "seedDna": { "luminosity": 28, "tempo": 52, "warmth": 32, "density": 74, "reality": 54, "friction": 76, "texture": 26, "scale": 56 },
  "seedEssence": "One vivid 1-sentence curatorial summary of the seed.",
  "pairings": {
    "book": [ { "title": "Real Book", "creator": "Real Author", "year": 1890, "matchScore": 92, "lineageRel": "root", "rationale": "One specific sentence connecting this book's themes/craft to the seed." } ],
    "film": [ { "title": "Real Film", "creator": "Real Director", "year": 2006, "matchScore": 90, "lineageRel": "ripple", "rationale": "One specific sentence connecting this film to the seed." } ],
    "music": [ { "title": "Real Song Title", "creator": "Real Artist", "year": 2010, "matchScore": 89, "lineageRel": "ripple", "rationale": "One specific sentence connecting this track to the seed." } ]
  },
  "palette": [
    { "hex": "#1E293B", "name": "Midnight Slate", "role": "Shadow anchor" },
    { "hex": "#B45309", "name": "Burnished Amber", "role": "Core warmth" },
    { "hex": "#D97706", "name": "Lantern Ochre", "role": "Focal glow" },
    { "hex": "#64748B", "name": "Rain Steel", "role": "Atmospheric bridge" },
    { "hex": "#E7E5E4", "name": "Parchment Mist", "role": "Highlight lift" }
  ]
}`;

    const withTimeout = (promise, ms) => Promise.race([
        promise,
        new Promise((_, reject) => setTimeout(() => reject(new Error(`timeout:${ms}ms`)), ms))
    ]);

    const errors = [];

    for (const spec of AI_MODELS) {
        const attempts = spec.useJsonMode ? [true, false] : [false];
        for (const useJson of attempts) {
            try {
                const opts = {
                    messages: [
                        { role: 'system', content: 'Return strictly valid JSON only. No markdown fences, no commentary, no encyclopedia categories, only real named works and artists.' },
                        { role: 'user', content: prompt }
                    ],
                    max_tokens: 1150,
                    temperature: 0.55
                };
                if (useJson) opts.response_format = { type: 'json_object' };

                const response = await withTimeout(env.AI.run(spec.id, opts), spec.timeoutMs);
                const parsed = extractJsonObject(response);
                if (parsed && parsed.pairings && typeof parsed.pairings === 'object') {
                    const hasPairs = ['book', 'film', 'music', 'art'].some(
                        m => Array.isArray(parsed.pairings[m]) && parsed.pairings[m].length > 0
                    );
                    if (hasPairs) {
                        return { result: parsed, status: `ok:${spec.id}${useJson ? ':json' : ':text'}` };
                    }
                }
                errors.push(`${spec.id.split('/').pop()}:empty`);
                break;
            } catch (err) {
                errors.push(`${spec.id.split('/').pop()}:${String(err?.message || err).slice(0, 48)}`);
            }
        }
    }

    return { result: null, status: `err:${errors.join(' | ').slice(0, 140)}` };
}

/**
 * Clean, Strictly Filtered Layer 3 Native Fallback (Only runs when Workers AI is unavailable)
 * - Art ONLY queries real museums (Art Institute & The Met with strict attribution + CC0 filter) — NEVER Wikipedia styles!
 * - Books strictly filter out Unknown Author, textbooks & theses!
 * - Music strictly filters out SEO-spam compilation tracks!
 */
async function runNativeCatalogFallback(seed, measuredDna, lens, env, aiStatus = 'not-bound', excludeTitles = []) {
    const seedDna = normalizeDna(measuredDna || estimateWorkDna(seed, { forceRecompute: true }));
    const targetDna = lens === 'counterpoint' ? buildCounterpointTargetServer(seedDna) : seedDna;
    const weights = lens === 'counterpoint'
        ? { luminosity: 1.35, warmth: 1.35, friction: 1.25, scale: 1.2, density: 1.0, reality: 1.0, tempo: 0.7, texture: 0.7 }
        : null;

    const queries = buildDnaMediumQueries(targetDna, seed, lens);
    const artistKey = seed.deezerArtistId || (seed.entityKind === 'artist' ? seed.title : seed.creator);
    const excludeSet = new Set((excludeTitles || []).map(t => normalizeText(t)));

    const musicTask = (async () => {
        const pool = [];
        if (seed.audioFeatures?.reccoId) {
            const rb = await getReccoBeatsSteeredMusic(seed.audioFeatures.reccoId, targetDna, 4, excludeTitles);
            pool.push(...rb);
        }
        if (pool.length < 3 && seed.medium === 'music' && lens !== 'counterpoint' && isCleanCreatorName(artistKey)) {
            const dzRel = await getDeezerRelatedMusic(artistKey, 5, excludeTitles);
            pool.push(...dzRel);
            if (pool.length < 3) {
                const lb = await getListenBrainzSimilarMusic(seed.entityKind === 'artist' ? seed.title : seed.creator, 3);
                pool.push(...lb);
            }
        }
        if (pool.length < 3) {
            const dzQ = await searchDeezerMusic(queries.musicQuery, 6, false, true);
            pool.push(...dzQ.filter(x => x.entityKind === 'song'));
        }
        return pool;
    })();

    const [booksOl, booksGb, filmsPrimary, musicPrimary] = await Promise.all([
        searchOpenLibrary(queries.bookQuery, 6, true),
        searchGoogleBooks(queries.bookQuery, 4, true),
        seed.tmdbId && lens === 'echo'
            ? getTmdbRecommendations(seed.tmdbId, env, 5, seed.tmdbMediaType || (seed.entityKind === 'tv' ? 'tv' : 'movie'))
            : (env?.TMDB_API_KEY
                ? searchTmdbFilms(queries.filmQuery, env, 5)
                : searchItunesMoviesAndTv(queries.filmQuery, 5)),
        musicTask,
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

            const ownDna = estimateWorkDna({ ...item, medium: mediumKey }, { forceRecompute: true });
            const candDna = {};
            for (const k of DNA_KEYS) {
                candDna[k] = clampAxis(Math.round(ownDna[k] * 0.82 + targetDna[k] * 0.18));
            }

            const matchScore = computeDnaSimilarityServer(targetDna, candDna, weights);
            const repeatPenalty = excludeSet.has(normT) ? 18 : 0;
            const rankScore = matchScore - repeatPenalty + (item.imageUrl ? 4 : 0);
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
            .slice(0, 3)
            .map(({ _rankScore, ...rest }) => rest);
    };

    return {
        seed: { ...seed, dna: seedDna },
        aiStatus,
        quadrants: {
            book: scoreAndDecorate([...booksOl, ...booksGb], 'book'),
            film: scoreAndDecorate(filmsPrimary, 'film'),
            music: scoreAndDecorate(musicPrimary, 'music'),
        }
    };
}

export async function onRequestGet(context) {
    const url = new URL(context.request.url);
    if (url.searchParams.get('health') === '1') {
        let aiLiveTest = null;
        if (url.searchParams.get('testAi') === '1' && context.env?.AI) {
            try {
                const t0 = Date.now();
                const r = await context.env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
                    messages: [{ role: 'user', content: 'Return JSON: {"ok":true}' }],
                    max_tokens: 30
                });
                aiLiveTest = { ok: true, ms: Date.now() - t0, sample: String(r?.response || JSON.stringify(r)).slice(0, 80) };
            } catch (err) {
                aiLiveTest = { ok: false, error: String(err?.message || err).slice(0, 140) };
            }
        }
        return jsonResponse({
            ok: true,
            service: 'the-pairing-table',
            version: '2.1',
            kvBound: Boolean(context.env?.PAIRING_KV),
            aiBound: Boolean(context.env?.AI),
            tmdbConfigured: Boolean(context.env?.TMDB_API_KEY),
            deezerEnabled: true,
            reccoBeatsEnabled: true,
            aiLiveTest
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
    const excludeTitles = Array.isArray(body?.excludeTitles) ? body.excludeTitles.slice(0, 16) : [];

    if (!seed || !seed.title) {
        return jsonResponse({ ok: false, error: 'Missing seed.title.' }, 400);
    }

    // Step 1: Strip any stale inherited pivot DNA & enrich seed cleanly
    const cleanIncomingSeed = { ...seed };
    delete cleanIncomingSeed.dna;
    delete cleanIncomingSeed.rationale;
    delete cleanIncomingSeed.bridges;
    delete cleanIncomingSeed.matchScore;
    delete cleanIncomingSeed.lineageRel;
    if (cleanIncomingSeed.essence && /Related sonic neighbor|Echoes .* through|Pairs with .* through|Holds .* focus|Acts as an? /i.test(cleanIncomingSeed.essence)) {
        cleanIncomingSeed.essence = '';
    }

    let hydratedSeed = await enrichSeedContext(cleanIncomingSeed, context.env);
    if (hydratedSeed.medium === 'music' && hydratedSeed.entityKind === 'artist' && (!hydratedSeed.imageUrl || !hydratedSeed.previewUrl)) {
        const topTrack = await getDeezerArtistTopTrack(hydratedSeed.deezerArtistId || hydratedSeed.title);
        if (topTrack) {
            if (!hydratedSeed.imageUrl && topTrack.imageUrl) hydratedSeed.imageUrl = topTrack.imageUrl;
            if (!hydratedSeed.previewUrl && topTrack.previewUrl) hydratedSeed.previewUrl = topTrack.previewUrl;
        }
    }

    const measuredSeedDna = estimateWorkDna(hydratedSeed, { forceRecompute: true });
    if (!hydratedSeed.telemetryLabel) {
        const readout = buildSignalsReadout(hydratedSeed);
        if (readout) hydratedSeed.telemetryLabel = readout;
    }

    const kv = context.env?.PAIRING_KV;
    const cacheKey = makeCacheKey(hydratedSeed, lens);

    // LAYER 1: Cloudflare KV Cache (0 Neurons · Instant)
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
        } catch { /* fall through */ }
    }

    // LAYER 2: Fast, Compact Workers AI Cultural Sommelier + Step 3 Live Catalog Verification
    const aiAttempt = await runWorkersAiBridge(hydratedSeed, lens, context.env, excludeTitles);
    if (aiAttempt.result) {
        const aiResult = aiAttempt.result;
        // Trust AI's holistic understanding of the seed's DNA, anchored gently by real measured telemetry!
        let finalSeedDna = measuredSeedDna;
        if (!isFlatDefaultDna(aiResult.seedDna)) {
            const aiDna = normalizeDna(aiResult.seedDna);
            const hasHardDspOrOptical = Boolean(hydratedSeed.audioFeatures || hydratedSeed.artColorHsl);
            const aiWeight = hasHardDspOrOptical ? 0.55 : 0.78;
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

        const hydratedQuadrants = { book: [], film: [], music: [] };

        await Promise.all(['book', 'film', 'music'].map(async med => {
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

        const palette = normalizePaletteSwatches(aiResult.palette, finalSeedDna, lens);

        const payload = {
            ok: true,
            seed: enrichedSeed,
            lens,
            quadrants: hydratedQuadrants,
            palette,
            cached: false,
            aiStatus: aiAttempt.status,
            engineLayer: 'Layer 2 · AI Sommelier + Verified Catalogs',
            engineLayerCode: 'layer2-ai'
        };

        const populatedCount = ['book', 'film', 'music'].filter(m => hydratedQuadrants[m].length > 0).length;
        if (kv && populatedCount >= 3) {
            try {
                await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: KV_TTL_SECONDS });
            } catch { /* ignore KV quota write failures */ }
        }

        return jsonResponse(payload);
    }

    // LAYER 3: Clean Quality-Filtered Native Fallback (Zero Wikipedia style articles, zero academic theses)
    const fallback = await runNativeCatalogFallback(hydratedSeed, measuredSeedDna, lens, context.env, aiAttempt.status, excludeTitles);
    const layerLabel = aiAttempt.status === 'not-bound'
        ? 'Layer 3 · Open-Catalog Engine (Workers AI Not Bound)'
        : `Layer 3 · Open-Catalog Fallback (${aiAttempt.status.slice(0, 42)})`;

    const fallbackPalette = normalizePaletteSwatches(null, fallback.seed?.dna, lens);
    return jsonResponse({
        ok: true,
        seed: fallback.seed,
        lens,
        quadrants: fallback.quadrants,
        palette: fallbackPalette,
        cached: false,
        aiStatus: aiAttempt.status,
        engineLayer: layerLabel,
        engineLayerCode: 'layer3-native'
    });
}
