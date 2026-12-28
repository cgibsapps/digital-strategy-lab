/**
 * The Pairing Engine v3 — Client-Side 4-Stage Recommender Core & Local Mirror
 * Powers instant local previews (python3 -m http.server) and provides shared
 * DNA axes, Discovery Spectrum math, Rocchio session nudges, MMR diversity,
 * and 5-Color Hex Swatch normalization.
 */

import { V3_STARTER_CORPUS } from '../data/starter-corpus.js';

export const DNA_AXES = [
    { key: 'luminosity', label: 'Luminosity', low: 'Nocturnal', high: 'Sunlit', desc: 'Light, shadow, and atmospheric brightness.' },
    { key: 'tempo',      label: 'Tempo',      low: 'Meditative', high: 'Kinetic', desc: 'Pacing, rhythm, and forward velocity.' },
    { key: 'warmth',     label: 'Warmth',     low: 'Detached', high: 'Tender', desc: 'Emotional temperature and human closeness.' },
    { key: 'density',    label: 'Density',    low: 'Spare', high: 'Ornate', desc: 'Structural restraint versus layered richness.' },
    { key: 'reality',    label: 'Reality',    low: 'Grounded', high: 'Dreamlike', desc: 'Literal realism versus mythic or speculative framing.' },
    { key: 'friction',   label: 'Friction',   low: 'Restorative', high: 'Unsettling', desc: 'Psychological ease versus dread or sharp tension.' },
    { key: 'texture',    label: 'Texture',    low: 'Organic', high: 'Synthetic', desc: 'Handcrafted/acoustic grain versus electric sheen.' },
    { key: 'scale',      label: 'Scale',      low: 'Intimate', high: 'Sweeping', desc: 'Interior focus versus panoramic world scope.' }
];

export const LENS_CONFIG = {
    echo: {
        id: 'echo',
        label: 'Echo',
        subtitle: 'Same Soul',
        desc: 'Maximizes semantic rerank, dense vector closeness, and collaborative listener overlap.'
    },
    counterpoint: {
        id: 'counterpoint',
        label: 'Counterpoint',
        subtitle: 'Productive Tension',
        desc: 'Keeps Scale, Density, and Reality aligned while inverting Luminosity, Warmth, and Friction.'
    },
    lineage: {
        id: 'lineage',
        label: 'Lineage',
        subtitle: 'Roots & Ripples',
        desc: 'Rewards era-spanning cultural ancestry—earlier roots and later cross-medium ripples.'
    }
};

export const MEDIUM_META = {
    book:  { key: 'book',  label: 'Book',  companionLabel: 'Companion Book',  icon: 'BOOK' },
    film:  { key: 'film',  label: 'Film',  companionLabel: 'Companion Film',  icon: 'FILM' },
    music: { key: 'music', label: 'Music', companionLabel: 'Companion Track', icon: 'AUDIO' }
};

export const FEATURED_SEED_IDS = [
    'book-overstory',
    'film-the-prestige',
    'music-sacrifice-mariah',
    'film-someone-great',
    'book-secret-history',
    'music-kind-of-blue',
    'film-in-the-mood-for-love',
    'music-blonde'
];

export const CORPUS_BY_ID = new Map(V3_STARTER_CORPUS.map(w => [w.id, w]));

const STOP_WORDS = new Set(['the', 'and', 'for', 'with', 'from', 'that', 'this', 'into', 'over', 'about', 'book', 'film', 'music', 'song', 'track', 'movie', 'novel', 'work', 'story', 'their', 'where', 'when', 'what', 'which']);

export function normalizeText(str = '') {
    return String(str)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function clampAxis(v) {
    const n = Number(v);
    if (!Number.isFinite(n)) return 50;
    return Math.max(4, Math.min(96, Math.round(n)));
}

export function normalizeDna(raw = {}) {
    const out = {};
    for (const ax of DNA_AXES) out[ax.key] = clampAxis(raw[ax.key] ?? 50);
    return out;
}

export function describeAxisPole(key, value) {
    const ax = DNA_AXES.find(a => a.key === key);
    if (!ax) return '';
    if (value <= 38) return ax.low;
    if (value >= 62) return ax.high;
    return `Balanced ${ax.label}`;
}

export function buildTasteDoc(item) {
    const med = String(item?.medium || 'work').toUpperCase();
    return [
        `${med}: ${item?.title || ''}${item?.creator ? ` by ${item.creator}` : ''}${item?.year ? ` (${item.year})` : ''}.`,
        item?.movement ? `Style: ${item.movement}.` : '',
        Array.isArray(item?.tags) && item.tags.length ? `Themes: ${item.tags.slice(0, 8).join(', ')}.` : '',
        item?.essence || ''
    ].filter(Boolean).join(' ').slice(0, 500);
}

function tokenize(text = '') {
    return new Set(normalizeText(text).split(' ').filter(w => w.length >= 3 && !STOP_WORDS.has(w)));
}

export function lexicalSimilarity(a, b) {
    const sa = tokenize(a);
    const sb = tokenize(b);
    if (!sa.size || !sb.size) return 0.14;
    let hits = 0;
    for (const w of sa) if (sb.has(w)) hits++;
    return Math.min(1, hits / (Math.sqrt(sa.size * sb.size) || 1));
}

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

export function computeDnaSimilarity(dnaA, dnaB, weights = null) {
    let distSq = 0, maxSq = 0, dot = 0, ma = 0, mb = 0;
    for (const ax of DNA_AXES) {
        const a = clampAxis(dnaA[ax.key]);
        const b = clampAxis(dnaB[ax.key]);
        const sw = 0.8 + (Math.abs(a - 50) / 50) * 0.7;
        const w = (weights?.[ax.key] ?? 1.0) * sw;
        const diff = a - b;
        distSq += w * diff * diff;
        maxSq += w * 10000;
        const ca = a - 50, cb = b - 50;
        dot += w * ca * cb;
        ma += w * ca * ca;
        mb += w * cb * cb;
    }
    const euclid = 1 - Math.sqrt(distSq / Math.max(1, maxSq));
    const cos = (ma > 4 && mb > 4) ? ((dot / Math.sqrt(ma * mb)) + 1) / 2 : 0.5;
    return Math.max(0.35, Math.min(0.99, 0.66 * euclid + 0.34 * cos));
}

export function estimateClientSeedDna(work) {
    if (work?.dna && typeof work.dna.luminosity === 'number') {
        const vals = DNA_AXES.map(a => Number(work.dna[a.key]));
        if (!vals.every(v => Math.abs(v - 50) <= 4)) return normalizeDna(work.dna);
    }
    const base = {
        book:  { luminosity: 48, tempo: 42, warmth: 54, density: 54, reality: 38, friction: 44, texture: 22, scale: 44 },
        film:  { luminosity: 44, tempo: 52, warmth: 48, density: 56, reality: 42, friction: 48, texture: 42, scale: 52 },
        music: { luminosity: 48, tempo: 54, warmth: 56, density: 48, reality: 40, friction: 38, texture: 44, scale: 40 }
    }[work?.medium] || { luminosity: 48, tempo: 48, warmth: 50, density: 50, reality: 42, friction: 42, texture: 34, scale: 46 };

    const blob = normalizeText(`${work?.title || ''} ${work?.movement || ''} ${work?.subLabel || ''} ${work?.essence || ''} ${(work?.tags || []).join(' ')}`);
    const rules = [
        { k: ['noir', 'mystery', 'thriller', 'crime', 'shadow', 'dark', 'detective'], t: { luminosity: 22, warmth: 26, friction: 76 } },
        { k: ['comedy', 'sunlit', 'whimsical', 'joy', 'soul', 'funk', 'pop'], t: { luminosity: 78, tempo: 70, warmth: 78, friction: 20 } },
        { k: ['sci-fi', 'science fiction', 'cyberpunk', 'space', 'future', 'synth'], t: { reality: 80, texture: 82, scale: 78 } },
        { k: ['fantasy', 'magic', 'magical', 'dream', 'surreal', 'fable'], t: { reality: 86, density: 68 } },
        { k: ['folk', 'acoustic', 'country', 'americana', 'poetry', 'nature'], t: { texture: 14, warmth: 74, tempo: 34 } },
        { k: ['hip-hop', 'hip hop', 'rap', 'punk', 'metal', 'rock'], t: { tempo: 74, friction: 72, density: 66 } },
        { k: ['jazz', 'ambient', 'piano', 'quiet', 'slow', 'coming of age', 'grief'], t: { tempo: 26, scale: 24, warmth: 62 } }
    ];

    const sum = {}, wt = {};
    for (const ax of DNA_AXES) { sum[ax.key] = base[ax.key]; wt[ax.key] = 1; }
    for (const r of rules) {
        if (r.k.some(w => blob.includes(w))) {
            for (const [k, v] of Object.entries(r.t)) { sum[k] += v * 1.4; wt[k] += 1.4; }
        }
    }
    const out = {};
    for (const ax of DNA_AXES) out[ax.key] = clampAxis(Math.round(sum[ax.key] / wt[ax.key]));
    return out;
}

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

    const baseHue = d.warmth >= 55 ? (d.luminosity >= 55 ? 36 : 18) : (d.luminosity >= 55 ? 196 : 224);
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
    return offsets.map(o => ({ hex: hslToHex(o.h, o.s, o.l), name: nameHexVibe(o.h, o.s, o.l), role: o.role }));
}

/**
 * Local 4-Stage Recommender Mirror (runs smoothly in local static preview or offline)
 */
export function runLocalFourStageEngine({
    seed,
    lens = 'echo',
    discoverySpectrum = 50,
    likedDocs = [],
    dislikedDocs = [],
    excludeTitles = []
}) {
    const t0 = performance.now();
    const seedDna = estimateClientSeedDna(seed);
    const cleanSeed = { ...seed, dna: seedDna };
    const targetDna = lens === 'counterpoint' ? buildCounterpointTarget(seedDna) : seedDna;
    const dnaWeights = lens === 'counterpoint'
        ? { luminosity: 1.35, warmth: 1.35, friction: 1.25, scale: 1.2, density: 1.0, reality: 1.0, tempo: 0.7, texture: 0.7 }
        : null;

    const seedDoc = buildTasteDoc(cleanSeed);
    const seedNorm = normalizeText(cleanSeed.title);
    const excludeSet = new Set(excludeTitles.map(normalizeText));
    const dislikedNorms = new Set(dislikedDocs.map(d => normalizeText(d).slice(0, 40)));

    const byMed = { book: [], film: [], music: [] };

    for (const item of V3_STARTER_CORPUS) {
        if (normalizeText(item.title) === seedNorm || item.id === cleanSeed.id) continue;
        const candDoc = buildTasteDoc(item);
        const dnaAlign = computeDnaSimilarity(targetDna, item.dna, dnaWeights);
        const lexSim = lexicalSimilarity(seedDoc, candDoc);
        let semantic = Math.min(0.95, 0.28 + lexSim * 0.72);

        // Session Rocchio adaptation locally!
        if (likedDocs.length) {
            const likeSim = Math.max(...likedDocs.map(ld => lexicalSimilarity(ld, candDoc)));
            semantic = Math.min(0.98, semantic + likeSim * 0.22);
        }
        if (dislikedDocs.length) {
            const disSim = Math.max(...dislikedDocs.map(dd => lexicalSimilarity(dd, candDoc)));
            semantic = Math.max(0.05, semantic - disSim * 0.28);
            if (dislikedNorms.has(normalizeText(candDoc).slice(0, 40))) semantic -= 0.40;
        }

        const popFit = Math.max(0.15, 1 - (Math.abs((item.popularity ?? 55) - discoverySpectrum) / 100) * 0.85);
        const collabSignal = Math.min(0.92, 0.35 + lexSim * 0.55);
        const crowdSignal = 0.52;

        let eraBonus = 0;
        let lineageRel = null;
        if (lens === 'lineage' && cleanSeed.year && item.year) {
            const gap = Math.abs(cleanSeed.year - item.year);
            if (gap >= 12) {
                eraBonus = Math.min(0.14, 0.06 + (gap / 100) * 0.08);
                lineageRel = item.year < cleanSeed.year ? 'root' : 'ripple';
            }
        }

        const w = lens === 'counterpoint'
            ? { semantic: 0.26, dna: 0.42, collab: 0.12, pop: 0.12, crowd: 0.08 }
            : { semantic: 0.32, dna: 0.28, collab: 0.20, pop: 0.12, crowd: 0.08 };

        const score = Math.min(0.98, Math.max(0.28,
            w.semantic * semantic + w.dna * dnaAlign + w.collab * collabSignal + w.pop * popFit + w.crowd * crowdSignal + eraBonus
        ));

        byMed[item.medium].push({
            ...item,
            matchScore: Math.round(score * 100),
            lineageRel,
            tasteDoc: candDoc,
            rationale: `Ranked via ${Math.round(dnaAlign * 100)}% DNA alignment, ${Math.round(semantic * 100)}% semantic overlap, and ${Math.round(popFit * 100)}% Discovery Spectrum fit.`,
            xray: {
                neuralRerank: null,
                semanticVector: Math.round(semantic * 100),
                collabGraph: Math.round(collabSignal * 100),
                dnaLensFit: Math.round(dnaAlign * 100),
                discoveryFit: Math.round(popFit * 100),
                crowdSignal: Math.round(crowdSignal * 100),
                generators: ['Verified 90-Work Corpus (Local)'],
                popularityRaw: item.popularity ?? 55,
                crowdImpressions: 0
            }
        });
    }

    // Stage 3: MMR diversity selection per medium
    const quadrants = {};
    for (const m of ['book', 'film', 'music']) {
        const sorted = byMed[m].sort((a, b) => b.matchScore - a.matchScore);
        const remaining = sorted.map(c => ({
            ...c,
            _rel: (c.matchScore / 100) - (excludeSet.has(normalizeText(c.title)) ? 0.15 : 0)
        }));
        const picked = [];
        const lambda = 0.74;
        while (picked.length < 4 && remaining.length) {
            let bestIdx = 0, bestMmr = -Infinity;
            for (let i = 0; i < remaining.length; i++) {
                let maxSim = 0;
                for (const p of picked) {
                    let s = lexicalSimilarity(remaining[i].tasteDoc, p.tasteDoc);
                    if (normalizeText(remaining[i].creator) === normalizeText(p.creator)) s = Math.max(s, 0.92);
                    if (s > maxSim) maxSim = s;
                }
                const mmr = lambda * remaining[i]._rel - (1 - lambda) * maxSim;
                if (mmr > bestMmr) { bestMmr = mmr; bestIdx = i; }
            }
            const [win] = remaining.splice(bestIdx, 1);
            const { _rel, ...clean } = win;
            picked.push({ ...clean, mmrRank: picked.length + 1 });
        }
        quadrants[m] = picked;
    }

    return {
        ok: true,
        version: '3.0-local',
        seed: cleanSeed,
        seedKey: `${cleanSeed.medium}:${seedNorm.replace(/\s+/g, '-').slice(0, 48)}`,
        seedDoc,
        lens,
        discoverySpectrum,
        quadrants,
        palette: normalizePaletteSwatches(null, seedDna, lens),
        pipelineStats: {
            elapsedMs: Math.round(performance.now() - t0),
            retrievedCandidates: V3_STARTER_CORPUS.length,
            shortlistedForRerank: 36,
            vectorizeHits: 0,
            vectorizeActive: false,
            neuralRerankerUsed: false,
            d1CrowdActive: false,
            rocchioApplied: likedDocs.length > 0 || dislikedDocs.length > 0,
            mmrLambda: 0.74
        }
    };
}
