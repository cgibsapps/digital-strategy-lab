/**
 * Aesthetic DNA Math & Cross-Media Pairing Engine
 * Shared by Layer 1 (Curated Anchor Graph), Layer 3 (Open Catalog Fallback),
 * and the interactive "Tune the Room" 8-axis equalizer.
 */

import { DNA_AXES, ANCHOR_WORKS, ANCHOR_BY_ID, MEDIUM_META } from '../data/anchor-graph.js';

export const LENS_CONFIG = {
    echo: {
        id: 'echo',
        label: 'Echo',
        subtitle: 'Same Soul',
        plainDesc: 'Finds works across all four art forms that share the exact light, pacing, emotional warmth, and sensory texture of your seed.'
    },
    counterpoint: {
        id: 'counterpoint',
        label: 'Counterpoint',
        subtitle: 'Productive Tension',
        plainDesc: 'Holds Scale, Density, and Reality steady so the pairing stays culturally literate, while flipping Luminosity, Warmth, and Friction to answer or balance the seed.'
    },
    lineage: {
        id: 'lineage',
        label: 'Lineage',
        subtitle: 'Roots & Ripples',
        plainDesc: 'Steps beyond pure mood to spotlight creative ancestry—earlier movements that shaped your seed and later works it inspired across other mediums.'
    }
};

const KEYWORD_DNA_SIGNALS = [
    // Luminosity
    { terms: ['noir', 'night', 'midnight', 'dark', 'shadow', 'gothic', 'horror', 'vampire', 'chiaroscuro', 'dystopia', 'black', 'eclipse'], delta: { luminosity: -34, friction: 16 } },
    { terms: ['sun', 'sunlit', 'summer', 'bright', 'pastel', 'garden', 'morning', 'golden', 'beach', 'california', 'solarpunk', 'joy', 'comedy'], delta: { luminosity: 32, warmth: 16, friction: -18 } },
    // Tempo
    { terms: ['ambient', 'quiet', 'slow', 'still', 'meditative', 'minimal', 'calm', 'sleep', 'silence', 'lullaby', 'pastoral', 'contemplative'], delta: { tempo: -32, friction: -14 } },
    { terms: ['action', 'chase', 'punk', 'thriller', 'kinetic', 'fast', 'rock', 'hip-hop', 'rap', 'heist', 'war', 'dance', 'house', 'drum', 'metal', 'adventure'], delta: { tempo: 32, friction: 10 } },
    // Warmth
    { terms: ['romance', 'love', 'tender', 'family', 'friendship', 'heart', 'cozy', 'soul', 'warm', 'kindness', 'folk', 'intimate', 'gentle', 'holiday'], delta: { warmth: 30, friction: -14 } },
    { terms: ['cold', 'detached', 'cynical', 'alienation', 'clinical', 'satire', 'ironic', 'bleak', 'brutal', 'crime', 'killer', 'paranoia'], delta: { warmth: -30, friction: 24 } },
    // Density
    { terms: ['minimal', 'spare', 'haiku', 'solo', 'acoustic', 'monochrome', 'simple', 'clean', 'zen', 'line'], delta: { density: -30 } },
    { terms: ['baroque', 'ornate', 'epic', 'symphony', 'opera', 'mosaic', 'fantasy', 'lush', 'maximalist', 'tapestry', 'psychedelic', 'complex', 'jazz'], delta: { density: 28 } },
    // Reality
    { terms: ['sci-fi', 'science fiction', 'fantasy', 'surreal', 'dream', 'magic', 'magical', 'myth', 'ghost', 'space', 'alien', 'spirit', 'fable', 'cyberpunk', 'anime', 'animation'], delta: { reality: 34 } },
    { terms: ['documentary', 'memoir', 'biography', 'history', 'historical', 'realism', 'journalism', 'true', 'slice-of-life', 'everyday', 'essay'], delta: { reality: -28 } },
    // Friction
    { terms: ['thriller', 'horror', 'tragedy', 'dread', 'war', 'apocalypse', 'mystery', 'murder', 'suspense', 'grief', 'rebellion', 'protest', 'crime'], delta: { friction: 32 } },
    { terms: ['healing', 'restorative', 'peace', 'comfort', 'serene', 'whimsical', 'feel-good', 'tea', 'nature', 'botanical', 'spa'], delta: { friction: -30, warmth: 14 } },
    // Texture
    { terms: ['synth', 'electronic', 'cyberpunk', 'neon', 'digital', 'pop', 'chrome', 'robot', 'disco', 'techno', 'house', 'industrial', 'futuristic'], delta: { texture: 36 } },
    { terms: ['oil', 'woodblock', 'acoustic', 'wood', 'folk', 'classical', 'piano', 'violin', 'hand', 'watercolor', 'marble', 'forest', 'ocean', 'ceramic', 'linen'], delta: { texture: -28 } },
    // Scale
    { terms: ['epic', 'empire', 'galaxy', 'cosmos', 'ocean', 'mountain', 'planet', 'saga', 'symphony', 'world', 'odyssey', 'century', 'apocalyptic'], delta: { scale: 36 } },
    { terms: ['portrait', 'diary', 'bedroom', 'chamber', 'cafe', 'diner', 'letter', 'conversation', 'apartment', 'interior', 'small'], delta: { scale: -30 } }
];

export function clampAxis(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return 50;
    return Math.max(2, Math.min(98, Math.round(n)));
}

export function normalizeDna(dnaObj = {}) {
    const out = {};
    for (const ax of DNA_AXES) {
        out[ax.key] = clampAxis(dnaObj[ax.key] ?? 50);
    }
    return out;
}

/**
 * Deterministic keyword-to-8-axis DNA estimator for unknown works when running
 * offline or in Layer 3 fallback mode.
 */
export function projectTextToDna(work) {
    if (work.dna && typeof work.dna.luminosity === 'number') {
        return normalizeDna(work.dna);
    }

    // Medium baseline priors so a painting vs synth record starts with sane defaults
    const base = {
        book:  { luminosity: 50, tempo: 44, warmth: 54, density: 58, reality: 42, friction: 44, texture: 24, scale: 50 },
        film:  { luminosity: 46, tempo: 54, warmth: 50, density: 56, reality: 46, friction: 48, texture: 46, scale: 54 },
        music: { luminosity: 50, tempo: 54, warmth: 56, density: 48, reality: 46, friction: 36, texture: 46, scale: 42 },
        art:   { luminosity: 56, tempo: 32, warmth: 52, density: 54, reality: 44, friction: 34, texture: 20, scale: 52 }
    }[work.medium] || { luminosity: 50, tempo: 50, warmth: 50, density: 50, reality: 50, friction: 50, texture: 40, scale: 50 };

    const dna = { ...base };
    const blob = [
        work.title || '',
        work.creator || '',
        work.subLabel || '',
        work.movement || '',
        work.essence || '',
        ...(work.tags || [])
    ].join(' ').toLowerCase();

    for (const sig of KEYWORD_DNA_SIGNALS) {
        let hits = 0;
        for (const t of sig.terms) {
            if (blob.includes(t)) hits++;
        }
        if (hits > 0) {
            const mult = Math.min(1.5, 0.75 + hits * 0.35);
            for (const [k, d] of Object.entries(sig.delta)) {
                dna[k] = (dna[k] ?? 50) + d * mult;
            }
        }
    }

    // Slight deterministic hash jitter (+/- 6) so two generic works never produce identical flat 50s
    const seedStr = `${work.title || ''}|${work.creator || ''}|${work.year || ''}`;
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    DNA_AXES.forEach((ax, idx) => {
        const jitter = (((h >>> (idx * 3)) & 15) - 7);
        dna[ax.key] = clampAxis(dna[ax.key] + jitter);
    });

    return dna;
}

/**
 * Target DNA transformation for Counterpoint lens:
 * Locks Scale, Density, and Reality close to the seed so the pairing stays literate,
 * while deliberately inverting Luminosity, Warmth, and Friction.
 */
export function buildCounterpointTarget(seedDna) {
    const s = normalizeDna(seedDna);
    return {
        luminosity: clampAxis(100 - s.luminosity),
        tempo: clampAxis(s.tempo * 0.65 + (100 - s.tempo) * 0.35),
        warmth: clampAxis(100 - s.warmth),
        density: s.density,
        reality: s.reality,
        friction: clampAxis(100 - s.friction),
        texture: s.texture,
        scale: s.scale
    };
}

/**
 * Weighted Euclidean + Cosine blend returning 0..100 match percentage.
 */
export function computeDnaSimilarity(dnaA, dnaB, weights = null) {
    let distSq = 0;
    let maxDistSq = 0;
    let dot = 0;
    let magA = 0;
    let magB = 0;

    for (const ax of DNA_AXES) {
        const w = weights?.[ax.key] ?? 1.0;
        const a = clampAxis(dnaA[ax.key]);
        const b = clampAxis(dnaB[ax.key]);
        const diff = a - b;
        distSq += w * diff * diff;
        maxDistSq += w * 100 * 100;

        // Center around 50 for directional cosine alignment
        const ca = a - 50;
        const cb = b - 50;
        dot += w * ca * cb;
        magA += w * ca * ca;
        magB += w * cb * cb;
    }

    const euclidSim = 1 - Math.sqrt(distSq / Math.max(1, maxDistSq));
    const cosSim = (magA > 1 && magB > 1) ? ((dot / (Math.sqrt(magA) * Math.sqrt(magB))) + 1) / 2 : 0.5;
    const blended = 0.72 * euclidSim + 0.28 * cosSim;
    return Math.max(42, Math.min(99, Math.round(blended * 100)));
}

export function describeAxisPole(axisKey, value) {
    const ax = DNA_AXES.find(a => a.key === axisKey);
    if (!ax) return '';
    if (value <= 34) return ax.low;
    if (value >= 66) return ax.high;
    return `Balanced ${ax.label}`;
}

/**
 * Finds the 3 strongest DNA bridges (or intentional inversions for Counterpoint)
 * between a seed and a paired candidate.
 */
export function extractDnaBridges(seedDna, candDna, lens = 'echo') {
    const s = normalizeDna(seedDna);
    const c = normalizeDna(candDna);

    if (lens === 'counterpoint') {
        const flips = ['luminosity', 'warmth', 'friction'].map(key => {
            const ax = DNA_AXES.find(a => a.key === key);
            const contrast = Math.abs(s[key] - c[key]);
            return {
                key,
                label: `${describeAxisPole(key, s[key])} → ${describeAxisPole(key, c[key])}`,
                score: Math.min(99, Math.round(50 + contrast * 0.5)),
                kind: 'flip',
                axisLabel: ax.label
            };
        }).sort((a, b) => b.score - a.score);

        const anchors = ['scale', 'density', 'reality'].map(key => {
            const diff = Math.abs(s[key] - c[key]);
            return {
                key,
                label: `Shared ${describeAxisPole(key, c[key])}`,
                score: Math.max(55, Math.round(100 - diff)),
                kind: 'anchor'
            };
        }).sort((a, b) => b.score - a.score);

        return [flips[0], flips[1], anchors[0]];
    }

    return DNA_AXES.map(ax => {
        const diff = Math.abs(s[ax.key] - c[ax.key]);
        const avg = (s[ax.key] + c[ax.key]) / 2;
        const extremity = Math.abs(avg - 50) / 50; // Prefer distinctive shared traits over bland 50/50s
        const matchPct = Math.max(50, Math.round(100 - diff));
        const rank = matchPct + extremity * 18;
        return {
            key: ax.key,
            label: `${describeAxisPole(ax.key, avg)} · ${matchPct}%`,
            score: matchPct,
            rank,
            kind: 'shared'
        };
    })
    .sort((a, b) => b.rank - a.rank)
    .slice(0, 3);
}

/**
 * Generates an editorial, plain-English 1-sentence "Why They Belong Together"
 * pairing note when no pre-authored AI rationale is attached.
 */
export function buildEditorialRationale(seed, cand, lens, lineageRel = null) {
    if (cand.rationale) return cand.rationale;

    const sDna = normalizeDna(seed.dna);
    const cDna = normalizeDna(cand.dna);

    if (lens === 'lineage') {
        if (lineageRel === 'root') {
            return `Creative root (${cand.year || 'earlier era'}): ${cand.creator} helped lay the atmospheric and formal vocabulary that later echoed inside ${seed.title}.`;
        }
        if (lineageRel === 'ripple') {
            return `Cross-medium ripple (${cand.year || 'later era'}): carries forward the unmistakable mood and visual grammar pioneered by ${seed.title}.`;
        }
        if (seed.year && cand.year && cand.year < seed.year) {
            return `Earlier creative cousin (${cand.year}): anticipates the ${describeAxisPole('luminosity', cDna.luminosity).toLowerCase()}, ${describeAxisPole('scale', cDna.scale).toLowerCase()} sensibility of ${seed.title}.`;
        }
        return `Later creative descendant (${cand.year || 'modern'}): translates the core ${describeAxisPole('reality', cDna.reality).toLowerCase()} energy of ${seed.title} into a fresh medium.`;
    }

    if (lens === 'counterpoint') {
        const flipAxis = Math.abs(sDna.luminosity - cDna.luminosity) >= Math.abs(sDna.warmth - cDna.warmth)
            ? { seedPole: describeAxisPole('luminosity', sDna.luminosity).toLowerCase(), candPole: describeAxisPole('luminosity', cDna.luminosity).toLowerCase() }
            : { seedPole: describeAxisPole('warmth', sDna.warmth).toLowerCase(), candPole: describeAxisPole('warmth', cDna.warmth).toLowerCase() };
        const heldAxis = describeAxisPole('scale', cDna.scale).toLowerCase();
        return `Keeps the same ${heldAxis} sense of proportion as ${seed.title}, while answering its ${flipAxis.seedPole} pull with a deliberately ${flipAxis.candPole} counterpoint.`;
    }

    const bridges = extractDnaBridges(sDna, cDna, 'echo');
    const traitA = describeAxisPole(bridges[0].key, (sDna[bridges[0].key] + cDna[bridges[0].key]) / 2).toLowerCase();
    const traitB = describeAxisPole(bridges[1].key, (sDna[bridges[1].key] + cDna[bridges[1].key]) / 2).toLowerCase();
    const medWord = (MEDIUM_META[cand.medium]?.label || cand.medium).toLowerCase();
    return `Shares ${seed.title}’s ${traitA} atmosphere and ${traitB} pulse—translating the same emotional wavelength into ${medWord}.`;
}

/**
 * Scores and selects ranked candidate pairings across all 4 mediums from a pool
 * (Layer 1 Anchor Graph + any Layer 3 dynamically fetched catalog works).
 */
export function buildBoardFromPool(seedWork, lens = 'echo', extraCandidates = [], customDnaOverride = null) {
    const seedDna = normalizeDna(customDnaOverride || projectTextToDna(seedWork));
    const seedClean = { ...seedWork, dna: seedDna };

    const targetDna = lens === 'counterpoint' ? buildCounterpointTarget(seedDna) : seedDna;
    const weights = lens === 'counterpoint'
        ? { luminosity: 1.35, warmth: 1.35, friction: 1.25, scale: 1.2, density: 1.0, reality: 1.0, tempo: 0.7, texture: 0.7 }
        : null;

    // Gather lineage sets if seed is in the curated graph (or matches by title)
    const graphNode = ANCHOR_BY_ID.get(seedClean.id) ||
        ANCHOR_WORKS.find(w => w.title.toLowerCase() === (seedClean.title || '').toLowerCase());

    const rootSet = new Set(graphNode?.lineage?.roots || []);
    const rippleSet = new Set(graphNode?.lineage?.ripples || []);

    // Also inspect reverse edges across the curated graph so lineage is always bidirectional
    if (graphNode) {
        for (const w of ANCHOR_WORKS) {
            if (w.lineage?.roots?.includes(graphNode.id)) rippleSet.add(w.id);
            if (w.lineage?.ripples?.includes(graphNode.id)) rootSet.add(w.id);
        }
    }

    // Deduplicate combined pool (extraCandidates take precedence for freshness, anchored by curated works)
    const seenKeys = new Set();
    const pool = [];
    const seedTitleKey = `${seedClean.medium}::${(seedClean.title || '').toLowerCase().trim()}`;

    for (const raw of [...extraCandidates, ...ANCHOR_WORKS]) {
        const key = `${raw.medium}::${(raw.title || '').toLowerCase().trim()}`;
        if (!raw.title || key === seedTitleKey || raw.id === seedClean.id || seenKeys.has(key)) continue;
        seenKeys.add(key);
        pool.push({ ...raw, dna: normalizeDna(projectTextToDna(raw)) });
    }

    const seedTags = new Set((seedClean.tags || []).map(t => t.toLowerCase()));
    const quadrants = { book: [], film: [], music: [], art: [] };

    for (const cand of pool) {
        if (!quadrants[cand.medium]) continue;

        let matchScore = computeDnaSimilarity(targetDna, cand.dna, weights);
        let lineageRel = null;

        // Subtle thematic tag overlap bonus for Echo
        if (lens === 'echo' && seedTags.size > 0 && cand.tags?.length) {
            let sharedTags = 0;
            for (const t of cand.tags) {
                if (seedTags.has(t.toLowerCase())) sharedTags++;
            }
            matchScore = Math.min(99, matchScore + Math.min(6, sharedTags * 2));
        }

        // Lineage boosts verified roots/ripples and era spread
        if (lens === 'lineage') {
            if (rootSet.has(cand.id)) {
                matchScore = Math.min(99, Math.max(matchScore, 91) + 5);
                lineageRel = 'root';
            } else if (rippleSet.has(cand.id)) {
                matchScore = Math.min(99, Math.max(matchScore, 90) + 5);
                lineageRel = 'ripple';
            } else if (cand.lineageRel) {
                matchScore = Math.min(99, Math.max(matchScore, 88) + 4);
                lineageRel = cand.lineageRel;
            } else if (seedClean.year && cand.year) {
                const yearGap = Math.abs(seedClean.year - cand.year);
                if (yearGap >= 15) {
                    matchScore = Math.min(96, matchScore + 4);
                    lineageRel = cand.year < seedClean.year ? 'ancestor' : 'descendant';
                }
            }
        }

        quadrants[cand.medium].push({
            ...cand,
            matchScore,
            lineageRel,
            bridges: extractDnaBridges(seedDna, cand.dna, lens),
            rationale: buildEditorialRationale(seedClean, cand, lens, lineageRel)
        });
    }

    for (const m of Object.keys(quadrants)) {
        quadrants[m].sort((a, b) => b.matchScore - a.matchScore);
        quadrants[m] = quadrants[m].slice(0, 4); // Primary + 3 instant swap alternatives
    }

    return {
        seed: seedClean,
        lens,
        quadrants
    };
}
