/**
 * The Pairing Engine v3 — 4-Stage Production Recommender Core
 *   Stage 1: Multi-Source Parallel Retrieval (Cloudflare Vectorize ANN + Collab Graphs + Starter Corpus)
 *   Stage 2: Neural Cross-Encoder (@cf/baai/bge-reranker-base) + 5-Signal Multi-Objective Ranker
 *   Stage 3: Maximal Marginal Relevance (MMR) Diversity Re-Ranking + Lens Steering + 5-Color Swatch
 *   Stage 4: Closed-Loop Feedback (Real-Time Rocchio Vector Shift + D1 Bayesian Crowd CTR)
 */

import {
    DNA_KEYS,
    clampAxis,
    normalizeDna,
    normalizeText
} from './_pairingCatalogs.js';

export function buildTasteDocument(item) {
    const parts = [];
    const med = String(item?.medium || 'work').toUpperCase();
    parts.push(`${med}: ${item?.title || 'Untitled'}${item?.creator ? ` by ${item.creator}` : ''}${item?.year ? ` (${item.year})` : ''}.`);
    if (item?.movement) parts.push(`Movement/Genre: ${item.movement}.`);
    if (item?.subLabel) parts.push(`Format: ${item.subLabel}.`);
    if (item?.telemetryLabel) parts.push(`Measured Signals: ${item.telemetryLabel}.`);
    if (Array.isArray(item?.tags) && item.tags.length) {
        parts.push(`Themes & Moods: ${item.tags.slice(0, 10).join(', ')}.`);
    }
    if (item?.essence) parts.push(`Summary: ${item.essence}`);
    return parts.join(' ').slice(0, 560);
}

/**
 * Vector math helpers for 768-dim Cloudflare Vectorize & Rocchio session updates
 */
export function l2Normalize(vec) {
    if (!Array.isArray(vec) || !vec.length) return [];
    let sumSq = 0;
    for (let i = 0; i < vec.length; i++) sumSq += vec[i] * vec[i];
    const norm = Math.sqrt(sumSq) || 1;
    return vec.map(v => v / norm);
}

export function cosineSimilarity(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || !a.length) return 0;
    let dot = 0, ma = 0, mb = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        ma += a[i] * a[i];
        mb += b[i] * b[i];
    }
    if (ma === 0 || mb === 0) return 0;
    return Math.max(-1, Math.min(1, dot / (Math.sqrt(ma) * Math.sqrt(mb))));
}

/**
 * Rocchio Algorithm for Real-Time Session Adaptation (Zero Login):
 *   v_session = normalize(v_seed + alpha * mean(v_liked) - beta * mean(v_disliked))
 */
export function applyRocchioUpdate(seedVec, likedVecs = [], dislikedVecs = [], alpha = 0.35, beta = 0.45) {
    if (!Array.isArray(seedVec) || !seedVec.length) return seedVec;
    const dim = seedVec.length;
    const out = [...seedVec];

    if (likedVecs.length > 0) {
        for (let d = 0; d < dim; d++) {
            let sum = 0;
            for (const v of likedVecs) if (v?.length === dim) sum += v[d];
            out[d] += (alpha / likedVecs.length) * sum;
        }
    }
    if (dislikedVecs.length > 0) {
        for (let d = 0; d < dim; d++) {
            let sum = 0;
            for (const v of dislikedVecs) if (v?.length === dim) sum += v[d];
            out[d] -= (beta / dislikedVecs.length) * sum;
        }
    }
    return l2Normalize(out);
}

/**
 * Lightweight lexical TF-IDF / token Jaccard fallback when dense embeddings aren't available
 */
const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'over', 'about', 'book', 'film', 'music', 'song', 'track', 'movie', 'novel', 'work', 'story', 'into', 'their', 'where', 'when', 'what', 'which']);

export function tokenizeDoc(text = '') {
    const words = normalizeText(text).split(' ').filter(w => w.length >= 3 && !STOP_WORDS.has(w));
    return new Set(words);
}

export function lexicalSimilarity(docA, docB) {
    const setA = tokenizeDoc(docA);
    const setB = tokenizeDoc(docB);
    if (!setA.size || !setB.size) return 0.15;
    let overlap = 0;
    for (const w of setA) if (setB.has(w)) overlap++;
    const denom = Math.sqrt(setA.size * setB.size) || 1;
    return Math.min(1, overlap / denom);
}

/**
 * Bayesian-Smoothed Crowd Engagement Score from D1 (prevents 1 lucky click from dominating!)
 *   priorMean = 0.52, priorWeight = 6 impressions
 */
export function computeBayesianCrowdScore(stats) {
    if (!stats) return 0.52;
    const imp = Math.max(0, Number(stats.impressions || 0));
    const pos = Math.max(0, Number(stats.positive_clicks || 0))
        + Math.max(0, Number(stats.pivots || 0)) * 0.8
        + Math.max(0, Number(stats.saves || 0)) * 1.1
        + Math.max(0, Number(stats.plays || 0)) * 0.35;
    const neg = Math.max(0, Number(stats.negative_clicks || 0)) * 1.35;
    const priorMean = 0.52;
    const priorK = 6;
    const raw = (pos + priorMean * priorK) / (imp + pos + neg + priorK);
    return Math.max(0.08, Math.min(0.98, raw));
}

/**
 * Discovery Spectrum Popularity Alignment (0 = Deep Cuts / Obscure, 50 = Balanced, 100 = Mainstream Icons)
 */
export function computePopularityFit(candidatePop = 55, discoverySpectrum = 50) {
    const pop = Math.max(5, Math.min(98, Number(candidatePop ?? 55)));
    const target = Math.max(0, Math.min(100, Number(discoverySpectrum ?? 50)));
    // Smooth bell curve: Balanced (40-65) doesn't harshly punish iconic classics (pop 80-90),
    // while Deep Cuts (0-25) genuinely favors underground/indie items and Mainstream (80-100) favors icons!
    if (target >= 40 && target <= 65) {
        const dist = Math.max(0, Math.abs(pop - 68) - 18) / 80;
        return Math.max(0.45, Math.min(1.0, 1 - dist * 0.6));
    }
    const dist = Math.abs(pop - target) / 100;
    return Math.max(0.18, Math.min(1.0, 1 - dist * 0.82));
}

/**
 * Multi-Objective Linear Ranker (Stage 2)
 * Combines 5 independent normalized [0..1] signals + returns an inspectable X-Ray breakdown!
 */

const normalizeBpm01 = (bpm) => Math.max(0, Math.min(1, (Number(bpm) - 50) / 160));

/**
 * Mender-Inspired Weighted Euclidean Audio-Feature Matcher (0..1)
 * Compares real ReccoBeats DSP features (energy, valence, tempo, acousticness, danceability)
 * between the seed track and a candidate track—inverting valence/energy for Counterpoint!
 */
export function computeAudioFeatureSimilarity(seedAf, candAf, lens = 'echo') {
    if (!seedAf || !candAf) return null;

    const target = {
        energy: Number.isFinite(seedAf.energy) ? (lens === 'counterpoint' ? 1 - seedAf.energy : seedAf.energy) : null,
        valence: Number.isFinite(seedAf.valence) ? (lens === 'counterpoint' ? 1 - seedAf.valence : seedAf.valence) : null,
        tempo: Number.isFinite(seedAf.tempo) && seedAf.tempo >= 45 ? seedAf.tempo : null,
        acousticness: Number.isFinite(seedAf.acousticness) ? seedAf.acousticness : null,
        danceability: Number.isFinite(seedAf.danceability) ? seedAf.danceability : null
    };

    const weights = {
        energy: 2.3,
        valence: 1.9,
        tempo: 1.8,
        acousticness: 1.5,
        danceability: 1.2
    };

    let sqErr = 0;
    let totalW = 0;

    for (const [k, w] of Object.entries(weights)) {
        const tRaw = target[k];
        const cRaw = candAf[k];
        if (!Number.isFinite(tRaw) || !Number.isFinite(cRaw)) continue;
        if (k === 'tempo' && cRaw < 45) continue;

        const tVal = k === 'tempo' ? normalizeBpm01(tRaw) : tRaw;
        const cVal = k === 'tempo' ? normalizeBpm01(cRaw) : cRaw;
        sqErr += w * Math.pow(cVal - tVal, 2);
        totalW += w;
    }

    if (totalW === 0) return null;
    const rmse = Math.sqrt(sqErr / totalW);
    return Math.max(0.05, Math.min(0.99, 1 - rmse * 1.15));
}

/**
 * Hard Echo Pacing & Energy Guardrail:
 * Stops slow, intimate ballads (like Frank Ocean's "Self Control") from being paired
 * with high-energy upbeat singles/films/books just because they share a text genre tag!
 * Returns a penalty in [0 .. 0.42] to subtract from the final score.
 */
export function computeVibeMismatchPenalty(seed, cand, lens = 'echo') {
    if (lens !== 'echo') return 0;
    const sDna = normalizeDna(seed?.dna);
    const cDna = normalizeDna(cand?.dna);

    let penalty = 0;

    // 1. Direct DSP Energy & Valence Guardrail (strongest check for music-to-music)
    const sAf = seed?.audioFeatures;
    const cAf = cand?.audioFeatures;
    if (sAf && cAf && Number.isFinite(sAf.energy) && Number.isFinite(cAf.energy)) {
        const energyGap = Math.abs(sAf.energy - cAf.energy);
        if (energyGap > 0.28) penalty += (energyGap - 0.28) * 0.58;
        // Extra guard: slow/low-energy song should NEVER get an upbeat high-energy track
        if (sAf.energy <= 0.48 && cAf.energy >= 0.68) penalty += 0.16;
        if (Number.isFinite(sAf.valence) && Number.isFinite(cAf.valence)) {
            const valGap = Math.abs(sAf.valence - cAf.valence);
            if (valGap > 0.36) penalty += (valGap - 0.36) * 0.35;
        }
    }

    // 2. Cross-Media 8-Axis Tempo & Luminosity Guardrail (applies across Music, Film & Books!)
    const tempoGap = Math.abs(sDna.tempo - cDna.tempo);
    if (tempoGap > 28) penalty += ((tempoGap - 28) / 70) * 0.26;
    if (sDna.tempo <= 42 && cDna.tempo >= 65) penalty += 0.14;

    const lumGap = Math.abs(sDna.luminosity - cDna.luminosity);
    if (lumGap > 38) penalty += ((lumGap - 38) / 70) * 0.14;

    return Math.min(0.42, penalty);
}

/**
 * Multi-Objective Linear Ranker (Stage 2 — v3.1 Mender DSP + Vibe Guardrail Edition)
 */
export function scoreMultiObjective({
    rerankProb,      // 0..1 from @cf/baai/bge-reranker-base (or null if skipped)
    vectorSim,       // 0..1 normalized cosine similarity
    collabSignal,    // 0..1 from TMDB / Deezer Related / ListenBrainz / ReccoBeats / OL overlap
    popularityFit,   // 0..1 alignment with user's Discovery Spectrum slider
    crowdScore,      // 0..1 Bayesian-smoothed D1 engagement rate
    dnaAlign,        // 0..1 8-axis Aesthetic DNA lens alignment
    audioDspSim = null, // 0..1 Mender Weighted Euclidean DSP match (when both are music with ReccoBeats)
    vibePenalty = 0, // 0..0.42 Echo tempo/energy mismatch penalty
    lens = 'echo',
    eraBonus = 0     // 0..0.15 Lineage era-spread boost
}) {
    const hasRerank = Number.isFinite(rerankProb);
    const hasAudioDsp = Number.isFinite(audioDspSim);

    let w;
    if (hasAudioDsp) {
        // Music-to-Music with real DSP telemetry: Mender audio-feature alignment leads!
        w = hasRerank
            ? { rerank: 0.20, vector: 0.14, collab: 0.14, audioDsp: 0.28, dna: 0.12, pop: 0.07, crowd: 0.05 }
            : { rerank: 0.00, vector: 0.18, collab: 0.18, audioDsp: 0.36, dna: 0.14, pop: 0.08, crowd: 0.06 };
    } else {
        // Cross-media (Book / Film / non-DSP): Strong balanced DNA mood + Cross-Encoder + Vector
        w = hasRerank
            ? { rerank: 0.28, vector: 0.20, collab: 0.12, audioDsp: 0.00, dna: 0.26, pop: 0.08, crowd: 0.06 }
            : { rerank: 0.00, vector: 0.28, collab: 0.16, audioDsp: 0.00, dna: 0.38, pop: 0.10, crowd: 0.08 };
    }

    if (lens === 'counterpoint') {
        w.dna += 0.12;
        w.collab = Math.max(0.05, w.collab - 0.07);
        w.vector = Math.max(0.10, w.vector - 0.05);
    }

    const rVal = hasRerank ? Math.max(0, Math.min(1, rerankProb)) : 0;
    const vVal = Math.max(0, Math.min(1, vectorSim ?? 0.5));
    const cVal = Math.max(0, Math.min(1, collabSignal ?? 0.25));
    const dVal = Math.max(0, Math.min(1, dnaAlign ?? 0.6));
    const aVal = hasAudioDsp ? Math.max(0, Math.min(1, audioDspSim)) : 0;
    const pVal = Math.max(0, Math.min(1, popularityFit ?? 0.7));
    const kVal = Math.max(0, Math.min(1, crowdScore ?? 0.52));

    // Relevance gate: Discovery Spectrum & Crowd can refine good matches, NEVER rescue irrelevant ones!
    const coreRel = hasAudioDsp
        ? (0.40 * aVal + 0.25 * (hasRerank ? rVal : vVal) + 0.20 * dVal + 0.15 * cVal)
        : (0.40 * (hasRerank ? rVal : vVal) + 0.30 * dVal + 0.30 * Math.max(vVal, cVal));
    const relevanceGate = Math.max(0.25, Math.min(1.0, (coreRel - 0.18) / 0.52));

    const rawTotal =
        w.rerank * rVal +
        w.vector * vVal +
        w.collab * cVal +
        w.audioDsp * aVal +
        w.dna * dVal +
        (w.pop * pVal * relevanceGate) +
        (w.crowd * kVal * relevanceGate) +
        eraBonus -
        Math.max(0, Number(vibePenalty || 0));

    // Calibrate into clear editorial rank confidence (great multi-signal winners land 82-96%, weak <62%)
    const calibrated = Math.min(0.97, Math.max(0.24, rawTotal * 1.08 + 0.04));

    return {
        finalScore: Math.round(calibrated * 100),
        xray: {
            audioDsp: hasAudioDsp ? Math.round(aVal * 100) : null,
            neuralRerank: hasRerank ? Math.round(rVal * 100) : null,
            semanticVector: Math.round(vVal * 100),
            collabGraph: Math.round(cVal * 100),
            dnaLensFit: Math.round(dVal * 100),
            discoveryFit: Math.round(pVal * 100),
            crowdSignal: Math.round(kVal * 100),
            vibePenaltyPts: Math.round(Math.max(0, Number(vibePenalty || 0)) * 100),
            weights: w
        }
    };
}

/**
 * Stage 3: Maximal Marginal Relevance (MMR) Diversity Re-Ranker
 * Prevents duplicate creators, overlapping styles, or repetitive runner-up Swap cards!
 *   MMR(c) = lambda * Rel(c) - (1 - lambda) * max_{s in Selected} Sim(c, s)
 */
export function selectDiverseTopK(candidates, k = 4, lambda = 0.74, excludeTitles = []) {
    const excludeSet = new Set((excludeTitles || []).map(t => normalizeText(t)));
    const remaining = candidates.map(c => ({
        ...c,
        _adjRel: (c.matchScore / 100) - (excludeSet.has(normalizeText(c.title || '')) ? 0.16 : 0)
    }));

    const selected = [];
    while (selected.length < k && remaining.length > 0) {
        let bestIdx = 0;
        let bestMmr = -Infinity;

        for (let i = 0; i < remaining.length; i++) {
            const cand = remaining[i];
            let maxSim = 0;
            for (const picked of selected) {
                let sim = 0;
                // Same creator penalty (strong diversity guard)
                if (cand.creator && picked.creator && normalizeText(cand.creator) === normalizeText(picked.creator)) {
                    sim = Math.max(sim, 0.92);
                }
                // Same decade + movement penalty
                if (cand.movement && picked.movement && normalizeText(cand.movement) === normalizeText(picked.movement)) {
                    sim = Math.max(sim, 0.58);
                }
                // Lexical/tag overlap
                const lex = lexicalSimilarity(
                    `${cand.title} ${cand.movement || ''} ${(cand.tags || []).join(' ')}`,
                    `${picked.title} ${picked.movement || ''} ${(picked.tags || []).join(' ')}`
                );
                sim = Math.max(sim, lex * 0.75);
                if (sim > maxSim) maxSim = sim;
            }

            const mmrScore = lambda * cand._adjRel - (1 - lambda) * maxSim;
            if (mmrScore > bestMmr) {
                bestMmr = mmrScore;
                bestIdx = i;
            }
        }

        const [winner] = remaining.splice(bestIdx, 1);
        const { _adjRel, ...clean } = winner;
        selected.push({ ...clean, mmrRank: selected.length + 1 });
    }

    return selected;
}

/**
 * Deterministic 5-Color Hex Swatch Generator (Echo / Counterpoint / Lineage)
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

export function buildLensPalette(rawSwatches, seedDna = {}, lens = 'echo') {
    const d = normalizeDna(seedDna);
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


/**
 * Calibrates raw BGE-base cosine similarities (which naturally cluster in [0.46 .. 0.80])
 * into an expressive [0.08 .. 0.98] semantic similarity score.
 */
export function calibrateBgeCosine(rawCos) {
    if (!Number.isFinite(Number(rawCos))) return 0.45;
    const c = Number(rawCos);
    return Math.max(0.08, Math.min(0.98, (c - 0.44) / 0.36));
}

/**
 * Cleans catalog synopses (strips Open Library Library-of-Congress tag dumps and
 * generic SEO boilerplate so every card's "About" line reads like an editorial note).
 */
export function cleanSynopsisText(rawText = '', item = {}) {
    let txt = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!txt) return '';
    // Strip ugly Open Library boilerplate: "Book by X exploring fiction, modern & contemporary fiction (post c 1945)..."
    if (/^Book by .+ exploring /i.test(txt)) {
        const after = txt.replace(/^Book by .+ exploring /i, '').replace(/\.$/, '');
        const cleanTags = after
            .split(',')
            .map(s => s.replace(/\([^)]*\)/g, '').trim())
            .filter(s => s.length >= 3 && !/^(fiction|novels|general|literature|books|english|american|british|modern & contemporary fiction|stories)$/i.test(s))
            .slice(0, 4);
        if (cleanTags.length) {
            return `${item.movement ? `${item.movement.replace(/\b\w/g, m => m.toUpperCase())} exploring ` : 'Explores '}${cleanTags.join(', ')}.`;
        }
        return '';
    }
    if (/^(Related sonic neighbor via|Verified in |Paired directly from|Resolved live)/i.test(txt)) {
        return '';
    }
    if (/track by .+ from /i.test(txt) && txt.length < 110) {
        return txt.charAt(0).toUpperCase() + txt.slice(1);
    }
    return txt.length > 210 ? `${txt.slice(0, 207).replace(/\s+\S*$/, '')}…` : txt;
}

const AXIS_ADJECTIVES = {
    luminosity: { low: 'nocturnal, shadowed', high: 'sunlit, radiant' },
    tempo:      { low: 'unhurried, meditative', high: 'kinetic, driving' },
    warmth:     { low: 'cool, razor-edged', high: 'tender, intimate' },
    density:    { low: 'spare, minimalist', high: 'ornate, intricately layered' },
    reality:    { low: 'grounded, realistic', high: 'dreamlike, speculative' },
    friction:   { low: 'restorative, calm', high: 'tense, unsettling' },
    texture:    { low: 'organic, handcrafted', high: 'electric, synthetic' },
    scale:      { low: 'interior, close-up', high: 'sweeping, panoramic' }
};

/**
 * Generates a concrete, human-readable 1-sentence thematic/sonic explanation
 * whenever the LLM polish isn't available (or for Swap #3-#4 cards) — NEVER prints raw math strings!
 */
export function buildSmartFallbackRationale(seed, cand, lens = 'echo') {
    const sDna = normalizeDna(seed?.dna);
    const cDna = normalizeDna(cand?.dna);
    const sTitle = seed?.title || 'your seed';

    // Find top 2 aligned (or inverted for Counterpoint) non-neutral axes
    const axisPhrases = [];
    const rankedAxes = Object.keys(AXIS_ADJECTIVES).map(k => {
        const sVal = sDna[k];
        const cVal = cDna[k];
        const target = (lens === 'counterpoint' && (k === 'luminosity' || k === 'warmth' || k === 'friction'))
            ? (100 - sVal)
            : sVal;
        const closeness = 100 - Math.abs(target - cVal);
        const expressiveness = Math.abs(cVal - 50);
        return { k, cVal, score: closeness + expressiveness * 0.65 };
    }).sort((a, b) => b.score - a.score);

    for (const ax of rankedAxes.slice(0, 2)) {
        const pole = ax.cVal >= 50 ? AXIS_ADJECTIVES[ax.k].high : AXIS_ADJECTIVES[ax.k].low;
        axisPhrases.push(pole);
    }

    const moodPhrase = axisPhrases.length >= 2
        ? `${axisPhrases[0]} atmosphere with a ${axisPhrases[1]} pulse`
        : (axisPhrases[0] || 'shared aesthetic tension');

    // Music-to-music DSP detail if available
    if (seed?.medium === 'music' && cand?.medium === 'music' && cand?.bpm) {
        const paceNote = cand.audioFeatures?.energy <= 0.45
            ? `low-energy, hushed dynamics around ${Math.round(cand.bpm)} BPM`
            : `matching sonic pacing around ${Math.round(cand.bpm)} BPM`;
        if (lens === 'counterpoint') {
            return `Answers ${sTitle} from the opposite emotional pole, shifting into a ${moodPhrase} while keeping compatible musical weight (${Math.round(cand.bpm)} BPM).`;
        }
        return `Mirrors ${sTitle}'s emotional gravity with ${paceNote} and a ${moodPhrase}.`;
    }

    // Clean overlapping tags
    const sTags = new Set((seed?.tags || []).map(t => normalizeText(t)).filter(t => t.length >= 4));
    const sharedTags = (cand?.tags || [])
        .map(t => String(t).replace(/\([^)]*\)/g, '').trim())
        .filter(t => t.length >= 4 && sTags.has(normalizeText(t)) && !/^(fiction|cinema|film|music|book|novel|drama)$/i.test(t))
        .slice(0, 2);

    if (lens === 'counterpoint') {
        return `Acts as a deliberate foil to ${sTitle}—inverting its light and tension into a ${moodPhrase} while preserving comparable narrative scale.`;
    }
    if (lens === 'lineage' && seed?.year && cand?.year && Math.abs(seed.year - cand.year) >= 8) {
        const rel = cand.year < seed.year
            ? `An earlier (${cand.year}) creative precursor`
            : `A later (${cand.year}) artistic ripple`;
        return `${rel} sharing ${sTitle}'s ${moodPhrase}${sharedTags.length ? ` and fascination with ${sharedTags.join(' and ')}` : ''}.`;
    }
    if (sharedTags.length) {
        return `Echoes ${sTitle}'s preoccupation with ${sharedTags.join(' and ')}, channeling a ${moodPhrase}.`;
    }
    if (cand?.movement && !/^(feature film|cinema|music)$/i.test(cand.movement)) {
        return `Pairs with ${sTitle} through its ${cand.movement.toLowerCase()} craft and ${moodPhrase}.`;
    }
    return `Resonates with ${sTitle} through a closely matched ${moodPhrase}.`;
}
