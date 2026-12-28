/**
 * Aesthetic DNA Math & Cross-Media Pairing Engine (v2.0, Bounded Weighted Average)
 * Shared by Layer 1 (120-Work Curated Anchor Graph), Layer 3 (Clean Native Fallback),
 * and the interactive "Tune the Room" 8-axis equalizer.
 *
 * Key v2.0 Fixes:
 *   - Bounded weighted-average scoring replaces additive delta stacking (zero 98/2 saturation).
 *   - Medium-scoped rules + excluding casual firstSentence text prevents grief novels from
 *     accidentally triggering surf-rock or party rules.
 *   - Clean natural-English editorial rationales (zero awkward "balanced luminosity pulse" phrasing).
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
        plainDesc: 'Steps beyond pure mood to spotlight creative ancestry, earlier movements that shaped your seed and later works it inspired across other mediums.'
    }
};

const TARGET_DNA_RULES = [
    // Music-Scoped Genres (ONLY run on music!)
    { mediums: ['music'], terms: ['surf', 'surf rock', 'garage rock', 'novelty', 'rockabilly', 'rock and roll'],
      targets: { luminosity: 82, tempo: 92, warmth: 70, density: 52, reality: 46, friction: 36, texture: 28, scale: 36 } },
    { mediums: ['music'], terms: ['country', 'americana', 'bluegrass', 'nashville', 'alt-country', 'outlaw country'],
      targets: { luminosity: 70, tempo: 54, warmth: 76, density: 42, reality: 18, friction: 30, texture: 18, scale: 42 } },
    { mediums: ['music'], terms: ['hip hop', 'hip-hop', 'rap', 'trap', 'boom bap', 'drill', 'grime'],
      targets: { luminosity: 32, tempo: 68, warmth: 48, density: 68, reality: 22, friction: 68, texture: 64, scale: 52 } },
    { mediums: ['music'], terms: ['r&b', 'rnb', 'neo-soul', 'neo soul', 'quiet storm'],
      targets: { luminosity: 34, tempo: 36, warmth: 76, density: 50, reality: 44, friction: 28, texture: 52, scale: 28 } },
    { mediums: ['music'], terms: ['soul', 'motown', 'gospel', 'funk', 'disco', 'boogie'],
      targets: { luminosity: 76, tempo: 68, warmth: 84, density: 60, reality: 24, friction: 18, texture: 30, scale: 48 } },
    { mediums: ['music'], terms: ['jazz', 'bebop', 'hard bop', 'modal jazz', 'cool jazz', 'bossa nova', 'swing'],
      targets: { luminosity: 34, tempo: 38, warmth: 62, density: 58, reality: 40, friction: 28, texture: 18, scale: 30 } },
    { mediums: ['music'], terms: ['metal', 'heavy metal', 'thrash', 'death metal', 'black metal', 'doom metal', 'hardcore'],
      targets: { luminosity: 14, tempo: 88, warmth: 18, density: 82, reality: 56, friction: 90, texture: 66, scale: 76 } },
    { mediums: ['music'], terms: ['punk', 'post-punk', 'emo', 'grunge', 'noise rock', 'ska'],
      targets: { luminosity: 34, tempo: 84, warmth: 38, density: 56, reality: 24, friction: 76, texture: 46, scale: 36 } },
    { mediums: ['music'], terms: ['shoegaze', 'dream pop', 'ethereal', 'slowcore', 'chillwave', 'bedroom pop'],
      targets: { luminosity: 38, tempo: 28, warmth: 58, density: 66, reality: 78, friction: 34, texture: 66, scale: 40 } },
    { mediums: ['music'], terms: ['electronic', 'synthwave', 'synth-pop', 'techno', 'house', 'edm', 'hyperpop', 'dubstep', 'idm'],
      targets: { luminosity: 42, tempo: 78, warmth: 36, density: 66, reality: 62, friction: 48, texture: 88, scale: 56 } },
    { mediums: ['music'], terms: ['ambient', 'drone', 'new age', 'soundscape', 'lo-fi', 'lofi'],
      targets: { luminosity: 52, tempo: 14, warmth: 56, density: 22, reality: 72, friction: 14, texture: 58, scale: 66 } },
    { mediums: ['music'], terms: ['classical', 'orchestral', 'symphony', 'chamber', 'opera', 'sonata'],
      targets: { luminosity: 52, tempo: 34, warmth: 58, density: 70, reality: 48, friction: 32, texture: 12, scale: 74 } },
    { mediums: ['music'], terms: ['folk', 'acoustic', 'singer-songwriter', 'celtic', 'chamber folk', 'indie folk'],
      targets: { luminosity: 52, tempo: 32, warmth: 74, density: 28, reality: 28, friction: 28, texture: 12, scale: 24 } },
    { mediums: ['music'], terms: ['reggae', 'dub', 'afrobeat', 'afropop', 'dancehall', 'reggaeton', 'salsa', 'latin pop'],
      targets: { luminosity: 78, tempo: 68, warmth: 80, density: 58, reality: 28, friction: 24, texture: 38, scale: 48 } },
    { mediums: ['music'], terms: ['pop', 'dance pop', 'k-pop', 'indie pop', 'indie rock', 'alternative rock'],
      targets: { luminosity: 68, tempo: 70, warmth: 66, density: 58, reality: 42, friction: 30, texture: 64, scale: 46 } },

    // Cross-Medium Literary, Cinematic & Thematic Rules
    { mediums: ['book', 'film', 'art'], terms: ['victorian', '19th century', '1890s', 'edwardian', 'period drama', 'historical fiction', 'costume drama', 'london'],
      targets: { luminosity: 32, tempo: 44, warmth: 44, density: 72, reality: 30, friction: 54, texture: 18, scale: 50 } },
    { mediums: ['book', 'film', 'art'], terms: ['noir', 'neo-noir', 'detective', 'hardboiled', 'crime', 'gangster', 'heist', 'espionage'],
      targets: { luminosity: 20, tempo: 52, warmth: 24, density: 58, reality: 24, friction: 74, texture: 34, scale: 38 } },
    { mediums: ['book', 'film', 'art'], terms: ['mystery', 'thriller', 'suspense', 'psychological', 'obsession', 'rivalry', 'deceit', 'secret', 'secrets', 'conspiracy', 'twist'],
      targets: { luminosity: 26, tempo: 54, warmth: 28, density: 68, reality: 44, friction: 76, texture: 34, scale: 46 } },
    { mediums: ['book', 'film', 'art'], terms: ['horror', 'gothic', 'supernatural', 'vampire', 'macabre', 'haunting', 'ghost'],
      targets: { luminosity: 16, tempo: 48, warmth: 22, density: 68, reality: 72, friction: 88, texture: 24, scale: 48 } },
    { mediums: ['book', 'film', 'art'], terms: ['coming of age', 'coming-of-age', 'boarding school', 'high school', 'young adult', 'adolescence', 'teenager', 'youth'],
      targets: { luminosity: 48, tempo: 44, warmth: 74, density: 38, reality: 22, friction: 46, texture: 20, scale: 22 } },
    { mediums: ['book', 'film', 'art'], terms: ['grief', 'loss', 'tragedy', 'melancholy', 'heartbreak', 'regret', 'solitude', 'loneliness', 'elegiac'],
      targets: { luminosity: 28, tempo: 26, warmth: 58, density: 44, reality: 30, friction: 58, texture: 20, scale: 28 } },
    { mediums: ['book', 'film', 'art'], terms: ['glamour', 'hollywood', 'fame', 'actress', 'celebrity', 'broadway', 'high society', 'jazz age', 'scandal', 'showbiz'],
      targets: { luminosity: 54, tempo: 52, warmth: 54, density: 68, reality: 26, friction: 56, texture: 28, scale: 48 } },
    { mediums: ['book', 'film', 'art'], terms: ['romance', 'love story', 'longing', 'tender', 'family drama', 'friendship', 'affection'],
      targets: { luminosity: 58, tempo: 38, warmth: 80, density: 48, reality: 26, friction: 34, texture: 22, scale: 28 } },
    { mediums: ['book', 'film', 'art'], terms: ['comedy', 'rom-com', 'sitcom', 'whimsical', 'feel-good', 'lighthearted', 'farce'],
      targets: { luminosity: 78, tempo: 68, warmth: 78, density: 52, reality: 38, friction: 18, texture: 34, scale: 34 } },
    { mediums: ['book', 'film', 'art'], terms: ['satire', 'dark comedy', 'absurdist', 'ironic', 'gonzo'],
      targets: { luminosity: 56, tempo: 68, warmth: 34, density: 64, reality: 62, friction: 64, texture: 42, scale: 52 } },
    { mediums: ['book', 'film', 'art'], terms: ['science fiction', 'sci-fi', 'cyberpunk', 'space opera', 'dystopia', 'futuristic', 'alien', 'time travel'],
      targets: { luminosity: 32, tempo: 58, warmth: 32, density: 72, reality: 82, friction: 64, texture: 78, scale: 82 } },
    { mediums: ['book', 'film', 'art'], terms: ['fantasy', 'magical realism', 'fairy tale', 'fable', 'mythology', 'magic', 'illusion', 'magicians', 'anime', 'animated'],
      targets: { luminosity: 54, tempo: 52, warmth: 62, density: 74, reality: 84, friction: 42, texture: 24, scale: 68 } },
    { mediums: ['book', 'film', 'art'], terms: ['action', 'adventure', 'war', 'western', 'chase', 'survival', 'epic'],
      targets: { luminosity: 52, tempo: 78, warmth: 38, density: 68, reality: 38, friction: 72, texture: 44, scale: 82 } },
    { mediums: ['book', 'film', 'art'], terms: ['documentary', 'memoir', 'biography', 'journalism', 'nonfiction', 'essay', 'realism'],
      targets: { luminosity: 50, tempo: 40, warmth: 58, density: 48, reality: 14, friction: 44, texture: 20, scale: 42 } },
    { mediums: ['book', 'film', 'art'], terms: ['poetry', 'pastoral', 'nature', 'botanical', 'garden', 'solarpunk', 'cozy', 'restorative'],
      targets: { luminosity: 80, tempo: 24, warmth: 84, density: 32, reality: 42, friction: 12, texture: 14, scale: 34 } },

    // Visual Art Movement Rules
    { mediums: ['art'], terms: ['impressionism', 'impressionist', 'post-impressionism', 'plein air', 'pastel'],
      targets: { luminosity: 80, tempo: 26, warmth: 74, density: 60, reality: 48, friction: 14, texture: 14, scale: 58 } },
    { mediums: ['art'], terms: ['surrealism', 'surrealist', 'dada', 'symbolism', 'metaphysical'],
      targets: { luminosity: 48, tempo: 24, warmth: 34, density: 56, reality: 90, friction: 56, texture: 28, scale: 56 } },
    { mediums: ['art'], terms: ['pop art', 'street art', 'graffiti', 'neo-expressionism', 'screenprint'],
      targets: { luminosity: 78, tempo: 78, warmth: 56, density: 64, reality: 54, friction: 48, texture: 68, scale: 60 } },
    { mediums: ['art'], terms: ['minimalism', 'color field', 'monochrome', 'geometric abstraction'],
      targets: { luminosity: 54, tempo: 14, warmth: 42, density: 18, reality: 62, friction: 24, texture: 24, scale: 64 } },
    { mediums: ['art'], terms: ['baroque', 'chiaroscuro', 'tenebrism', 'renaissance', 'fresco'],
      targets: { luminosity: 22, tempo: 42, warmth: 44, density: 76, reality: 24, friction: 62, texture: 16, scale: 68 } },
    { mediums: ['art'], terms: ['romanticism', 'sublime', 'ukiyo-e', 'woodblock', 'seascape', 'landscape'],
      targets: { luminosity: 58, tempo: 46, warmth: 46, density: 60, reality: 44, friction: 46, texture: 16, scale: 84 } }
];

const SYNTH_ART_MAT_RE = /\b(acrylic|neon|screenprint|serigraph|digital|video|steel|aluminum|plastic|vinyl|chromogenic|c-print|fluorescent|fiberglass|synthetic|industrial|laser|led)\b/i;
const ORGANIC_ART_MAT_RE = /\b(oil|canvas|woodblock|wood|marble|watercolor|gouache|charcoal|pastel|ink|paper|linen|tempera|fresco|bronze|clay|terracotta|chalk|graphite|etching|engraving|vellum)\b/i;
const VAST_PLACES_RE = /\b(world|earth|ocean|sea|atlantic|pacific|desert|galaxy|planet|space|cosmos|empire|europe|asia|africa|america|continent|arctic|antarctica|mountain|wilderness)\b/i;
const INTIMATE_PLACES_RE = /\b(room|bedroom|house|apartment|hotel|diner|cafe|kitchen|village|town|school|campus|boarding school|estate|island|cottage|family)\b/i;

function normalizeText(str = '') {
    return String(str)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function clampAxis(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return 50;
    return Math.max(4, Math.min(96, Math.round(n)));
}

export function normalizeDna(dnaObj = {}) {
    const out = {};
    for (const ax of DNA_AXES) {
        out[ax.key] = clampAxis(dnaObj[ax.key] ?? 50);
    }
    return out;
}

export function isFlatDefaultDna(dna) {
    if (!dna || typeof dna !== 'object') return true;
    const vals = DNA_AXES.map(ax => Number(dna[ax.key]));
    if (vals.some(v => !Number.isFinite(v))) return true;
    const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
    const stdDev = Math.sqrt(vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length);
    return vals.every(v => Math.abs(v - 50) <= 4) || stdDev < 4.5;
}

export function buildSignalsReadout(seed) {
    if (!seed) return '';
    if (seed.telemetryLabel) return seed.telemetryLabel;
    const bits = [];
    if (seed.medium === 'music') {
        const af = seed.audioFeatures;
        const bpm = Number(af?.tempo || seed.bpm || 0);
        if (bpm >= 45) bits.push(`${Math.round(bpm)} BPM`);
        if (Number.isFinite(af?.valence)) bits.push(`Valence ${af.valence.toFixed(2)}`);
        if (Number.isFinite(af?.energy)) bits.push(`Energy ${Math.round(af.energy * 100)}%`);
        if (Number.isFinite(af?.acousticness)) bits.push(`Acoustic ${Math.round(af.acousticness * 100)}%`);
        if (af?.mode === 1) bits.push('Major');
        else if (af?.mode === 0) bits.push('Minor');
        if (seed.tags?.length) {
            const g = seed.tags.find(t => t.length >= 3 && !['artist', 'song', 'album'].includes(t) && !normalizeText(seed.title || '').includes(normalizeText(t)));
            if (g) bits.push(g.replace(/\b\w/g, c => c.toUpperCase()));
        }
    } else if (seed.medium === 'art') {
        if (seed.artColorHsl) bits.push(`HSL ${Math.round(seed.artColorHsl.h)}° · L ${Math.round(seed.artColorHsl.l)}%`);
        if (Number.isFinite(seed.colorfulness)) bits.push(`Colorfulness ${Math.round(seed.colorfulness)}`);
        if (seed.dimensionsCm?.heightCm && seed.dimensionsCm?.widthCm) bits.push(`${seed.dimensionsCm.heightCm}×${seed.dimensionsCm.widthCm} cm`);
        if (seed.materials?.[0]) bits.push(seed.materials[0].slice(0, 28));
        if (seed.movement) bits.push(seed.movement);
    } else if (seed.medium === 'book') {
        if (seed.pageCount) bits.push(`${seed.pageCount} pp.`);
        if (seed.year) bits.push(`First Pub. ${seed.year}`);
        if (seed.subjectPlaces?.[0]) bits.push(seed.subjectPlaces[0]);
        if (seed.subjectTimes?.[0]) bits.push(seed.subjectTimes[0]);
        if (seed.maturityRating === 'MATURE') bits.push('Mature');
    } else if (seed.medium === 'film') {
        if (seed.runtimeMin) bits.push(`${seed.runtimeMin} min`);
        if (seed.contentRating) bits.push(seed.contentRating);
        if (seed.director) bits.push(`Dir. ${seed.director}`);
        if (seed.composer) bits.push(`Score: ${seed.composer}`);
        if (seed.budgetUsd >= 1000000) bits.push(`$${Math.round(seed.budgetUsd / 1000000)}M budget`);
    }
    return bits.slice(0, 5).join(' · ');
}

export function projectTextToDna(work, { forceRecompute = false } = {}) {
    if (!forceRecompute && work?.dna && !isFlatDefaultDna(work.dna)) {
        return normalizeDna(work.dna);
    }

    const medium = work?.medium || 'book';
    const prior = {
        book:  { luminosity: 48, tempo: 42, warmth: 54, density: 54, reality: 38, friction: 44, texture: 22, scale: 44 },
        film:  { luminosity: 44, tempo: 52, warmth: 48, density: 56, reality: 42, friction: 48, texture: 42, scale: 52 },
        music: { luminosity: 48, tempo: 54, warmth: 56, density: 48, reality: 40, friction: 38, texture: 44, scale: 40 },
        art:   { luminosity: 54, tempo: 30, warmth: 50, density: 52, reality: 42, friction: 36, texture: 18, scale: 50 }
    }[medium] || { luminosity: 48, tempo: 48, warmth: 50, density: 50, reality: 42, friction: 42, texture: 34, scale: 46 };

    const sum = {};
    const wt = {};
    for (const ax of DNA_AXES) {
        sum[ax.key] = prior[ax.key];
        wt[ax.key] = 1.0;
    }

    const pushAxis = (k, targetVal, weight) => {
        if (!Number.isFinite(targetVal) || weight <= 0) return;
        sum[k] += clampAxis(targetVal) * weight;
        wt[k] += weight;
    };

    const canonicalBlob = normalizeText([
        work?.movement || '',
        work?.subLabel || '',
        work?.tagline || '',
        work?.essence || '',
        ...(work?.tags || []),
        ...(work?.materials || [])
    ].join(' '));

    let matchedRules = 0;
    for (const rule of TARGET_DNA_RULES) {
        if (!rule.mediums.includes(medium)) continue;
        let hits = 0;
        for (const term of rule.terms) {
            const nt = normalizeText(term);
            if (!nt) continue;
            if (nt.length <= 4) {
                if (new RegExp(`(?:^| )${nt}(?: |$)`).test(canonicalBlob)) hits++;
            } else if (canonicalBlob.includes(nt)) {
                hits++;
            }
        }
        if (hits > 0) {
            matchedRules++;
            const rw = Math.min(2.2, 1.05 + (hits - 1) * 0.45);
            for (const [k, tv] of Object.entries(rule.targets)) pushAxis(k, tv, rw);
        }
    }

    let measuredCount = 0;
    const af = work?.audioFeatures;
    if (af && typeof af === 'object') {
        if (Number.isFinite(af.valence)) {
            measuredCount++;
            const modeAdj = af.mode === 1 ? 7 : (af.mode === 0 ? -8 : 0);
            pushAxis('luminosity', af.valence * 86 + 7 + modeAdj, 3.2);
            const ac = Number.isFinite(af.acousticness) ? af.acousticness : 0.45;
            const inst = Number.isFinite(af.instrumentalness) ? af.instrumentalness : 0.1;
            pushAxis('warmth', (af.valence * 0.55 + ac * 0.30 + (1 - inst) * 0.15) * 90 + 5 + modeAdj * 0.4, 2.8);
        }
        if (Number.isFinite(af.energy) || Number.isFinite(af.tempo)) {
            measuredCount++;
            const bpmVal = Number.isFinite(af.tempo) && af.tempo > 40 ? af.tempo : Number(work?.bpm || 0);
            const bpmNorm = bpmVal >= 45 ? Math.max(0, Math.min(1, (bpmVal - 55) / 120)) : 0.5;
            const en = Number.isFinite(af.energy) ? af.energy : bpmNorm;
            const da = Number.isFinite(af.danceability) ? af.danceability : en;
            pushAxis('tempo', (en * 0.42 + bpmNorm * 0.36 + da * 0.22) * 90 + 5, 3.2);
        }
        if (Number.isFinite(af.acousticness)) {
            measuredCount++;
            pushAxis('texture', (1 - af.acousticness) * 90 + 5, 3.5);
        }
        if (Number.isFinite(af.energy) && Number.isFinite(af.valence)) {
            measuredCount++;
            const modeDark = af.mode === 0 ? 10 : -5;
            const expAdj = work?.explicitLyrics ? 10 : 0;
            pushAxis('friction', (af.energy * (1 - af.valence * 0.85)) * 84 + 10 + modeDark + expAdj, 2.8);
        }
        if (Number.isFinite(af.loudness) || Number.isFinite(af.speechiness)) {
            measuredCount++;
            const loudNorm = Number.isFinite(af.loudness) ? Math.max(0, Math.min(1, (af.loudness + 24) / 20)) : 0.55;
            const sp = Number.isFinite(af.speechiness) ? Math.min(1, af.speechiness * 1.4) : 0.1;
            const en = Number.isFinite(af.energy) ? af.energy : loudNorm;
            pushAxis('density', (loudNorm * 0.50 + en * 0.32 + sp * 0.18) * 86 + 7, 2.5);
        }
    } else if (medium === 'music') {
        const bpm = Number(work?.bpm || 0);
        if (bpm >= 45 && bpm <= 220) { measuredCount++; pushAxis('tempo', ((bpm - 56) / 120) * 84 + 10, 2.6); }
        const gain = Number(work?.gain);
        if (Number.isFinite(gain) && gain < 0 && gain > -30) {
            measuredCount++;
            const intensity = ((gain + 16) / 12) * 76 + 14;
            pushAxis('density', intensity, 1.4);
            pushAxis('friction', intensity, 1.1);
        }
        if (work?.explicitLyrics) pushAxis('friction', 74, 1.2);
    }

    const durSec = Number(work?.durationSec || 0);
    if (medium === 'music' && durSec >= 60) { measuredCount++; pushAxis('scale', ((durSec - 130) / 260) * 64 + 22, 1.5); }

    if (work?.artColorHsl && Number.isFinite(work.artColorHsl.l)) {
        measuredCount += 2;
        const { h, l, s } = work.artColorHsl;
        pushAxis('luminosity', l * 0.94 + 3, 3.0);
        let hueWarmth = 50;
        if (h <= 68 || h >= 315) hueWarmth = 76 + Math.min(12, s * 0.14);
        else if (h >= 165 && h <= 265) hueWarmth = 24 - Math.min(10, s * 0.12);
        else if (h > 68 && h < 165) hueWarmth = 56;
        else hueWarmth = 42;
        pushAxis('warmth', hueWarmth, 2.4);
    }
    if (Number.isFinite(work?.colorfulness)) { measuredCount++; pushAxis('density', Math.min(92, work.colorfulness * 1.35 + 10), 1.8); }
    if (work?.dimensionsCm?.maxCm > 0) { measuredCount++; pushAxis('scale', (Math.log10(Math.max(12, work.dimensionsCm.maxCm)) - 1.15) * 60 + 18, 2.4); }
    if (Array.isArray(work?.materials) && work.materials.length) {
        const matBlob = work.materials.join(' ');
        if (SYNTH_ART_MAT_RE.test(matBlob)) pushAxis('texture', 76, 2.2);
        else if (ORGANIC_ART_MAT_RE.test(matBlob)) pushAxis('texture', 16, 2.2);
    }

    const pages = Number(work?.pageCount || 0);
    if (medium === 'book' && pages >= 40) {
        measuredCount++;
        const pageScore = ((pages - 110) / 520) * 72 + 16;
        pushAxis('density', pageScore, 1.5);
        pushAxis('scale', pageScore, 1.3);
    }
    if (work?.maturityRating === 'MATURE') pushAxis('friction', 72, 1.2);
    if (Array.isArray(work?.subjectPlaces) && work.subjectPlaces.length) {
        const placeBlob = work.subjectPlaces.join(' ');
        if (VAST_PLACES_RE.test(placeBlob)) pushAxis('scale', 78, 1.3);
        else if (INTIMATE_PLACES_RE.test(placeBlob)) pushAxis('scale', 24, 1.3);
    }

    const runtime = Number(work?.runtimeMin || 0);
    if (medium === 'film' && runtime >= 25) {
        measuredCount++;
        if (runtime >= 140) { pushAxis('scale', 76, 1.2); pushAxis('density', 72, 1.1); pushAxis('tempo', 36, 0.9); }
        else if (runtime <= 96) { pushAxis('density', 36, 1.0); pushAxis('tempo', 62, 0.9); }
    }
    const budget = Number(work?.budgetUsd || 0);
    if (medium === 'film' && budget > 0) {
        measuredCount++;
        if (budget >= 95000000) { pushAxis('scale', 82, 1.4); pushAxis('texture', 66, 0.9); }
        else if (budget <= 10000000) { pushAxis('scale', 28, 1.3); pushAxis('texture', 24, 1.0); }
    }
    if (work?.contentRating) {
        const cr = String(work.contentRating).toUpperCase();
        if (cr === 'R' || cr === 'NC-17' || cr === 'TV-MA') pushAxis('friction', 76, 1.2);
        else if (cr === 'G' || cr === 'TV-Y' || cr === 'TV-G') { pushAxis('friction', 14, 1.5); pushAxis('luminosity', 78, 1.2); pushAxis('warmth', 80, 1.2); }
    }

    const seedStr = `${medium}|${normalizeText(work?.title || '')}|${normalizeText(work?.creator || '')}`;
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    const amp = (measuredCount >= 2 || matchedRules >= 2) ? 4 : 12;

    const dna = {};
    DNA_AXES.forEach((ax, idx) => {
        const avg = sum[ax.key] / wt[ax.key];
        const nibble = ((h >>> ((idx * 4) % 28)) & 15) / 15;
        dna[ax.key] = clampAxis(Math.round(avg + (nibble * 2 - 1) * amp));
    });
    return dna;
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
    let distSq = 0;
    let maxDistSq = 0;
    let dot = 0;
    let magA = 0;
    let magB = 0;

    for (const ax of DNA_AXES) {
        const a = clampAxis(dnaA[ax.key]);
        const b = clampAxis(dnaB[ax.key]);
        const signatureWeight = 0.8 + (Math.abs(a - 50) / 50) * 0.7;
        const w = (weights?.[ax.key] ?? 1.0) * signatureWeight;

        const diff = a - b;
        distSq += w * diff * diff;
        maxDistSq += w * 100 * 100;

        const ca = a - 50;
        const cb = b - 50;
        dot += w * ca * cb;
        magA += w * ca * ca;
        magB += w * cb * cb;
    }

    const euclidSim = 1 - Math.sqrt(distSq / Math.max(1, maxDistSq));
    const cosSim = (magA > 4 && magB > 4) ? ((dot / (Math.sqrt(magA) * Math.sqrt(magB))) + 1) / 2 : 0.5;
    return Math.max(42, Math.min(99, Math.round((0.66 * euclidSim + 0.34 * cosSim) * 100)));
}

export function describeAxisPole(axisKey, value) {
    const ax = DNA_AXES.find(a => a.key === axisKey);
    if (!ax) return '';
    if (value <= 38) return ax.low;
    if (value >= 62) return ax.high;
    return `Balanced ${ax.label}`;
}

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
        const extremity = Math.abs(avg - 50) / 50;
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

export function buildEditorialRationale(seed, cand, lens, lineageRel = null) {
    if (cand.rationale) return cand.rationale;
    const sDna = normalizeDna(seed.dna);
    const cDna = normalizeDna(cand.dna);

    if (lens === 'lineage') {
        if (lineageRel === 'root') return `Creative root (${cand.year || 'earlier era'}): ${cand.creator} helped lay the atmospheric and formal vocabulary echoed inside ${seed.title}.`;
        if (lineageRel === 'ripple') return `Cross-medium ripple (${cand.year || 'later era'}): carries forward the unmistakable mood and visual grammar pioneered by ${seed.title}.`;
        if (seed.year && cand.year && cand.year < seed.year) return `Earlier creative cousin (${cand.year}): anticipates the ${describeAxisPole('luminosity', cDna.luminosity).toLowerCase()} sensibility of ${seed.title}.`;
        return `Later creative descendant (${cand.year || 'modern'}): translates the ${describeAxisPole('reality', cDna.reality).toLowerCase()} energy of ${seed.title} into a fresh medium.`;
    }

    if (lens === 'counterpoint') {
        const flipAxis = Math.abs(sDna.luminosity - cDna.luminosity) >= Math.abs(sDna.warmth - cDna.warmth)
            ? { seedPole: describeAxisPole('luminosity', sDna.luminosity).toLowerCase(), candPole: describeAxisPole('luminosity', cDna.luminosity).toLowerCase() }
            : { seedPole: describeAxisPole('warmth', sDna.warmth).toLowerCase(), candPole: describeAxisPole('warmth', cDna.warmth).toLowerCase() };
        const heldAxis = describeAxisPole('scale', cDna.scale).toLowerCase();
        return `Holds ${seed.title}’s ${heldAxis} proportion while answering its ${flipAxis.seedPole} pull with a deliberately ${flipAxis.candPole} counterpoint.`;
    }

    // Pick distinctive non-"Balanced" traits for clean natural phrasing
    const bridges = extractDnaBridges(sDna, cDna, 'echo');
    const cleanTrait = (k) => {
        const avg = (sDna[k] + cDna[k]) / 2;
        const ax = DNA_AXES.find(a => a.key === k);
        return avg <= 50 ? ax.low.toLowerCase() : ax.high.toLowerCase();
    };
    const medWord = (MEDIUM_META[cand.medium]?.label || cand.medium).toLowerCase();
    return `Shares ${seed.title}’s ${cleanTrait(bridges[0].key)}, ${cleanTrait(bridges[1].key)} sensibility, translating the same emotional wavelength into ${medWord}.`;
}

export function buildBoardFromPool(seedWork, lens = 'echo', extraCandidates = [], customDnaOverride = null, excludeTitles = []) {
    const seedDna = customDnaOverride
        ? normalizeDna(customDnaOverride)
        : projectTextToDna(seedWork);
    const seedClean = { ...seedWork, dna: seedDna };

    const targetDna = lens === 'counterpoint' ? buildCounterpointTarget(seedDna) : seedDna;
    const weights = lens === 'counterpoint'
        ? { luminosity: 1.35, warmth: 1.35, friction: 1.25, scale: 1.2, density: 1.0, reality: 1.0, tempo: 0.7, texture: 0.7 }
        : null;

    const graphNode = ANCHOR_BY_ID.get(seedClean.id) ||
        ANCHOR_WORKS.find(w => normalizeText(w.title) === normalizeText(seedClean.title || ''));

    const rootSet = new Set(graphNode?.lineage?.roots || []);
    const rippleSet = new Set(graphNode?.lineage?.ripples || []);

    if (graphNode) {
        for (const w of ANCHOR_WORKS) {
            if (w.lineage?.roots?.includes(graphNode.id)) rippleSet.add(w.id);
            if (w.lineage?.ripples?.includes(graphNode.id)) rootSet.add(w.id);
        }
    }

    const seenKeys = new Set();
    const pool = [];
    const seedTitleNorm = normalizeText(seedClean.title || '');
    const seedCreatorNorm = normalizeText(seedClean.entityKind === 'artist' ? seedClean.title : (seedClean.creator || ''));

    for (const raw of [...extraCandidates, ...ANCHOR_WORKS]) {
        const normT = normalizeText(raw.title || '');
        const key = `${raw.medium}::${normT}`;
        if (!raw.title || normT === seedTitleNorm || raw.id === seedClean.id || seenKeys.has(key)) continue;
        if (raw.medium === 'music' && seedClean.medium === 'music' && seedCreatorNorm && normalizeText(raw.creator || '').includes(seedCreatorNorm)) {
            continue;
        }
        seenKeys.add(key);
        pool.push({ ...raw, dna: projectTextToDna(raw) });
    }

    const seedTags = new Set((seedClean.tags || []).map(t => normalizeText(t)));
    const recentExcludeSet = new Set((excludeTitles || []).map(t => normalizeText(t)));
    const quadrants = { book: [], film: [], music: [] };

    for (const cand of pool) {
        if (!quadrants[cand.medium]) continue;

        let matchScore = computeDnaSimilarity(targetDna, cand.dna, weights);
        let lineageRel = null;

        if (lens === 'echo' && seedTags.size > 0 && cand.tags?.length) {
            let sharedTags = 0;
            for (const t of cand.tags) {
                const nt = normalizeText(t);
                if (nt.length >= 4 && seedTags.has(nt)) sharedTags++;
            }
            matchScore = Math.min(99, matchScore + Math.min(9, sharedTags * 3));
        }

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

        const repeatPenalty = recentExcludeSet.has(normalizeText(cand.title || '')) ? 14 : 0;
        quadrants[cand.medium].push({
            ...cand,
            matchScore,
            _rankScore: matchScore - repeatPenalty,
            lineageRel,
            bridges: extractDnaBridges(seedDna, cand.dna, lens),
            rationale: buildEditorialRationale(seedClean, cand, lens, lineageRel)
        });
    }

    for (const m of Object.keys(quadrants)) {
        quadrants[m].sort((a, b) => (b._rankScore ?? b.matchScore) - (a._rankScore ?? a.matchScore));
        quadrants[m] = quadrants[m].slice(0, 4).map(({ _rankScore, ...rest }) => rest);
    }

    return {
        seed: seedClean,
        lens,
        quadrants
    };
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
