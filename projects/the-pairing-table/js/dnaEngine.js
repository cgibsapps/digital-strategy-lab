/**
 * Aesthetic DNA Math & Cross-Media Pairing Engine (v1.3)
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
    // Music Genres & Styles
    { terms: ['surf', 'surf rock', 'garage rock', 'garage', 'novelty', 'rockabilly', 'rock and roll', 'classic rock', '60s', '1960s', 'frantic', 'manic', 'goofy', 'silly', 'campy', 'camp', 'party', 'beach', 'rowdy', 'upbeat', 'slapstick', 'cartoon', 'cult'],
      delta: { luminosity: 30, tempo: 38, warmth: 18, density: 4, reality: 12, friction: -4, texture: -16, scale: -8 } },
    { terms: ['country', 'americana', 'bluegrass', 'nashville', 'folk rock', 'roots', 'alt-country', 'outlaw country', 'southern rock'],
      delta: { luminosity: 22, tempo: 6, warmth: 26, density: -10, reality: -26, friction: -12, texture: -32, scale: -8 } },
    { terms: ['hip hop', 'hip-hop', 'rap', 'trap', 'boom bap', 'drill', 'grime'],
      delta: { luminosity: -10, tempo: 24, warmth: 4, density: 18, reality: -16, friction: 22, texture: 24, scale: 14 } },
    { terms: ['r&b', 'rnb', 'neo-soul', 'neo soul', 'quiet storm', 'contemporary r&b', 'smooth soul'],
      delta: { luminosity: -18, tempo: -14, warmth: 26, density: 4, reality: 4, friction: -14, texture: 10, scale: -22 } },
    { terms: ['soul', 'motown', 'gospel', 'funk', 'disco', 'boogie', 'groove'],
      delta: { luminosity: 24, tempo: 18, warmth: 32, density: 14, reality: -12, friction: -22, texture: -12, scale: 6 } },
    { terms: ['jazz', 'bebop', 'hard bop', 'modal jazz', 'cool jazz', 'bossa nova', 'swing', 'saxophone', 'trumpet'],
      delta: { luminosity: -16, tempo: -12, warmth: 14, density: 14, reality: 8, friction: -10, texture: -30, scale: -18 } },
    { terms: ['metal', 'heavy metal', 'thrash', 'death metal', 'black metal', 'doom metal', 'hardcore', 'nu metal'],
      delta: { luminosity: -36, tempo: 36, warmth: -28, density: 30, reality: 16, friction: 42, texture: 22, scale: 28 } },
    { terms: ['punk', 'post-punk', 'emo', 'grunge', 'garage rock', 'noise rock', 'ska'],
      delta: { luminosity: -14, tempo: 34, warmth: -8, density: 6, reality: -16, friction: 34, texture: 8, scale: -10 } },
    { terms: ['shoegaze', 'dream pop', 'ethereal', 'slowcore', 'ambient pop', 'chillwave', 'bedroom pop'],
      delta: { luminosity: -8, tempo: -24, warmth: 12, density: 18, reality: 34, friction: -8, texture: 26, scale: -8 } },
    { terms: ['psychedelic', 'psych rock', 'krautrock', 'space rock', 'stoner rock'],
      delta: { luminosity: 8, tempo: 6, warmth: 10, density: 26, reality: 38, friction: 6, texture: 16, scale: 26 } },
    { terms: ['indie rock', 'indie pop', 'alternative rock', 'britpop', 'indie'],
      delta: { luminosity: 10, tempo: 12, warmth: 12, density: 4, reality: 4, friction: 6, texture: -6, scale: -10 } },
    { terms: ['electronic', 'synthwave', 'synth-pop', 'synthpop', 'techno', 'house', 'edm', 'club', 'hyperpop', 'electro', 'trance', 'dubstep', 'drum and bass', 'idm'],
      delta: { luminosity: -6, tempo: 30, warmth: -8, density: 16, reality: 22, friction: 10, texture: 42, scale: 14 } },
    { terms: ['ambient', 'drone', 'new age', 'minimalism', 'soundscape', 'meditation', 'chillout', 'lo-fi', 'lofi'],
      delta: { luminosity: 6, tempo: -38, warmth: 8, density: -28, reality: 28, friction: -28, texture: 14, scale: 18 } },
    { terms: ['classical', 'orchestral', 'symphony', 'baroque', 'chamber', 'concerto', 'opera', 'sonata', 'piano'],
      delta: { luminosity: 8, tempo: -16, warmth: 12, density: 22, reality: 10, friction: -8, texture: -36, scale: 26 } },
    { terms: ['folk', 'acoustic', 'singer-songwriter', 'celtic', 'ballad', 'chamber folk'],
      delta: { luminosity: 10, tempo: -20, warmth: 24, density: -24, reality: -10, friction: -14, texture: -38, scale: -26 } },
    { terms: ['blues', 'delta blues', 'chicago blues'],
      delta: { luminosity: -18, tempo: -8, warmth: 16, density: -14, reality: -22, friction: 16, texture: -30, scale: -22 } },
    { terms: ['reggae', 'dub', 'afrobeat', 'afropop', 'highlife', 'dancehall', 'tropical'],
      delta: { luminosity: 30, tempo: 14, warmth: 28, density: 10, reality: 4, friction: -16, texture: -14, scale: 8 } },
    { terms: ['reggaeton', 'latin pop', 'salsa', 'bachata', 'cumbia', 'corrido', 'urbano', 'flamenco', 'tango', 'latin'],
      delta: { luminosity: 24, tempo: 26, warmth: 26, density: 16, reality: -8, friction: 4, texture: 12, scale: 8 } },
    { terms: ['pop', 'dance pop', 'k-pop', 'kpop', 'j-pop', 'disco pop'],
      delta: { luminosity: 28, tempo: 26, warmth: 20, density: 14, reality: 6, friction: -16, texture: 32, scale: 12 } },

    // Film, TV & Literary Genres
    { terms: ['noir', 'neo-noir', 'detective', 'hardboiled', 'crime', 'gangster', 'mafia', 'heist', 'spy'],
      delta: { luminosity: -34, tempo: 8, warmth: -22, density: 8, reality: -18, friction: 28, texture: 6, scale: -6 } },
    { terms: ['horror', 'gothic', 'slasher', 'supernatural', 'occult', 'vampire', 'zombie', 'macabre', 'haunting', 'ghost'],
      delta: { luminosity: -38, tempo: 12, warmth: -32, density: 12, reality: 26, friction: 44, texture: -4, scale: 4 } },
    { terms: ['thriller', 'suspense', 'psychological', 'conspiracy', 'mystery', 'murder', 'dystopia', 'dystopian', 'paranoid'],
      delta: { luminosity: -24, tempo: 18, warmth: -24, density: 10, reality: 4, friction: 36, texture: 14, scale: 6 } },
    { terms: ['comedy', 'rom-com', 'romantic comedy', 'sitcom', 'whimsical', 'feel-good', 'lighthearted', 'humor'],
      delta: { luminosity: 32, tempo: 20, warmth: 28, density: 4, reality: -4, friction: -28, texture: 4, scale: -16 } },
    { terms: ['satire', 'dark comedy', 'black comedy', 'absurdist', 'ironic', 'cynical'],
      delta: { luminosity: 4, tempo: 16, warmth: -22, density: 14, reality: 16, friction: 24, texture: 14, scale: 0 } },
    { terms: ['romance', 'love story', 'melodrama', 'heartbreak', 'longing', 'tender', 'intimate', 'family drama', 'coming of age'],
      delta: { luminosity: 6, tempo: -14, warmth: 32, density: -4, reality: -12, friction: -4, texture: -18, scale: -26 } },
    { terms: ['sci-fi', 'science fiction', 'cyberpunk', 'space opera', 'futuristic', 'alien', 'time travel', 'robot', 'speculative'],
      delta: { luminosity: -10, tempo: 12, warmth: -12, density: 20, reality: 38, friction: 16, texture: 38, scale: 34 } },
    { terms: ['fantasy', 'magical realism', 'fairy tale', 'fable', 'myth', 'mythology', 'anime', 'ghibli', 'animated'],
      delta: { luminosity: 14, tempo: 10, warmth: 18, density: 26, reality: 42, friction: -2, texture: -12, scale: 28 } },
    { terms: ['action', 'adventure', 'superhero', 'martial arts', 'war', 'battle', 'western', 'chase', 'survival'],
      delta: { luminosity: 8, tempo: 36, warmth: -6, density: 18, reality: 4, friction: 28, texture: 12, scale: 34 } },
    { terms: ['documentary', 'memoir', 'biography', 'history', 'historical', 'journalism', 'nonfiction', 'essay', 'realism', 'slice of life'],
      delta: { luminosity: 4, tempo: -10, warmth: 8, density: 4, reality: -34, friction: 4, texture: -20, scale: 4 } },
    { terms: ['poetry', 'poems', 'pastoral', 'nature', 'botanical', 'garden', 'solarpunk', 'cozy', 'healing', 'restorative', 'tea', 'morning'],
      delta: { luminosity: 30, tempo: -26, warmth: 30, density: -18, reality: 4, friction: -32, texture: -32, scale: -16 } },
    { terms: ['epic', 'saga', 'empire', 'ocean', 'desert', 'cosmos', 'galaxy', 'century', 'generations', 'odyssey'],
      delta: { luminosity: 4, tempo: 4, warmth: 0, density: 22, reality: 14, friction: 12, texture: -8, scale: 40 } },

    // Visual & Fine Art Movements
    { terms: ['impressionism', 'impressionist', 'post-impressionism', 'pastel', 'sunlit', 'plein air', 'landscape'],
      delta: { luminosity: 32, tempo: -18, warmth: 24, density: 12, reality: 12, friction: -28, texture: -32, scale: 14 } },
    { terms: ['surrealism', 'surrealist', 'dada', 'dreamlike', 'metaphysical', 'symbolism'],
      delta: { luminosity: -4, tempo: -12, warmth: -10, density: 16, reality: 44, friction: 16, texture: 4, scale: 12 } },
    { terms: ['pop art', 'contemporary', 'graffiti', 'street art', 'neo-expressionism', 'screenprint', 'acrylic', 'neon'],
      delta: { luminosity: 24, tempo: 26, warmth: 4, density: 14, reality: 14, friction: 16, texture: 34, scale: 6 } },
    { terms: ['minimalism', 'minimalist', 'color field', 'monochrome', 'geometric abstraction', 'zen', 'spare'],
      delta: { luminosity: 6, tempo: -34, warmth: -8, density: -38, reality: 20, friction: -14, texture: -4, scale: 16 } },
    { terms: ['baroque', 'chiaroscuro', 'tenebrism', 'renaissance', 'oil on canvas', 'fresco'],
      delta: { luminosity: -22, tempo: -6, warmth: 4, density: 26, reality: -10, friction: 16, texture: -32, scale: 16 } },
    { terms: ['ukiyo-e', 'woodblock', 'cubism', 'futurism', 'expressionism', 'abstract expressionism'],
      delta: { luminosity: 4, tempo: 24, warmth: -4, density: 24, reality: 24, friction: 22, texture: -14, scale: 20 } },
    { terms: ['portrait', 'still life', 'interior', 'bedroom', 'cafe', 'diner', 'solitude', 'quiet', 'night', 'midnight', 'rain', 'shadow'],
      delta: { luminosity: -22, tempo: -20, warmth: -4, density: -12, reality: -12, friction: 8, texture: -10, scale: -28 } }
];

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
    return Math.max(2, Math.min(98, Math.round(n)));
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
    const variance = vals.reduce((s, v) => s + (v - mean) ** 2, 0) / vals.length;
    const stdDev = Math.sqrt(variance);
    const allNear50 = vals.every(v => Math.abs(v - 50) <= 4);
    return allNear50 || stdDev < 4.5;
}

/**
 * Rich genre/mood/movement-to-8-axis DNA estimator for unknown works.
 * Guaranteed never to return flat 50s across all 8 axes.
 */
const SYNTH_ART_MAT_RE = /\b(acrylic|neon|screenprint|serigraph|digital|video|steel|aluminum|plastic|vinyl|chromogenic|c-print|fluorescent|fiberglass|synthetic|industrial|laser|led)\b/i;
const ORGANIC_ART_MAT_RE = /\b(oil|canvas|woodblock|wood|marble|watercolor|gouache|charcoal|pastel|ink|paper|linen|tempera|fresco|bronze|clay|terracotta|chalk|graphite|etching|engraving|vellum)\b/i;
const VAST_PLACES_RE = /\b(world|earth|ocean|sea|atlantic|pacific|desert|galaxy|planet|space|cosmos|empire|europe|asia|africa|america|continent|arctic|antarctica|mountain|wilderness)\b/i;
const INTIMATE_PLACES_RE = /\b(room|bedroom|house|apartment|hotel|diner|cafe|kitchen|village|town|school|campus|boarding school|estate|island|cottage|family)\b/i;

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

    const base = {
        book:  { luminosity: 48, tempo: 42, warmth: 54, density: 56, reality: 42, friction: 44, texture: 24, scale: 48 },
        film:  { luminosity: 44, tempo: 52, warmth: 48, density: 54, reality: 44, friction: 48, texture: 46, scale: 54 },
        music: { luminosity: 48, tempo: 54, warmth: 56, density: 48, reality: 42, friction: 38, texture: 46, scale: 42 },
        art:   { luminosity: 54, tempo: 30, warmth: 50, density: 52, reality: 44, friction: 36, texture: 20, scale: 52 }
    }[work?.medium] || { luminosity: 48, tempo: 48, warmth: 50, density: 50, reality: 44, friction: 42, texture: 36, scale: 48 };

    const dna = { ...base };
    const blob = normalizeText([
        work?.title || '',
        work?.creator || '',
        work?.subLabel || '',
        work?.movement || '',
        work?.essence || '',
        work?.tagline || '',
        work?.firstSentence || '',
        work?.director || '',
        work?.composer || '',
        ...(work?.tags || []),
        ...(work?.materials || []),
        ...(work?.subjectPlaces || []),
        ...(work?.subjectTimes || []),
        ...(work?.subjectPeople || [])
    ].join(' '));

    let matchedRules = 0;
    for (const sig of KEYWORD_DNA_SIGNALS) {
        let hits = 0;
        for (const t of sig.terms) {
            const normT = normalizeText(t);
            if (!normT) continue;
            if (normT.length <= 4) {
                const re = new RegExp(`(?:^| )${normT}(?: |$)`);
                if (re.test(blob)) hits++;
            } else if (blob.includes(normT)) {
                hits++;
            }
        }
        if (hits > 0) {
            matchedRules++;
            const mult = Math.min(1.45, 0.78 + hits * 0.32);
            for (const [k, d] of Object.entries(sig.delta)) {
                dna[k] = (dna[k] ?? 50) + d * mult;
            }
        }
    }

    let measuredCount = 0;
    const af = work?.audioFeatures;
    if (af && typeof af === 'object') {
        if (Number.isFinite(af.valence)) {
            measuredCount++;
            const modeAdj = af.mode === 1 ? 8 : (af.mode === 0 ? -9 : 0);
            dna.luminosity = Math.round(dna.luminosity * 0.25 + clampAxis(af.valence * 88 + 6 + modeAdj) * 0.75);
            const ac = Number.isFinite(af.acousticness) ? af.acousticness : 0.45;
            const inst = Number.isFinite(af.instrumentalness) ? af.instrumentalness : 0.1;
            dna.warmth = Math.round(dna.warmth * 0.30 + clampAxis((af.valence * 0.55 + ac * 0.30 + (1 - inst) * 0.15) * 92 + 4 + modeAdj * 0.5) * 0.70);
        }
        if (Number.isFinite(af.energy) || Number.isFinite(af.danceability) || Number.isFinite(af.tempo)) {
            measuredCount++;
            const bpmVal = Number.isFinite(af.tempo) && af.tempo > 40 ? af.tempo : Number(work?.bpm || 0);
            const bpmNorm = bpmVal >= 45 ? Math.max(0, Math.min(1, (bpmVal - 55) / 120)) : 0.5;
            const en = Number.isFinite(af.energy) ? af.energy : bpmNorm;
            const da = Number.isFinite(af.danceability) ? af.danceability : en;
            dna.tempo = Math.round(dna.tempo * 0.22 + clampAxis((en * 0.42 + bpmNorm * 0.36 + da * 0.22) * 92 + 4) * 0.78);
        }
        if (Number.isFinite(af.acousticness)) {
            measuredCount++;
            dna.texture = Math.round(dna.texture * 0.20 + clampAxis((1 - af.acousticness) * 92 + 4) * 0.80);
        }
        if (Number.isFinite(af.energy) && Number.isFinite(af.valence)) {
            measuredCount++;
            const modeDark = af.mode === 0 ? 10 : -6;
            const expAdj = work?.explicitLyrics ? 10 : 0;
            dna.friction = Math.round(dna.friction * 0.28 + clampAxis((af.energy * (1 - af.valence * 0.85)) * 88 + 10 + modeDark + expAdj) * 0.72);
        }
        if (Number.isFinite(af.loudness) || Number.isFinite(af.speechiness)) {
            measuredCount++;
            const loudNorm = Number.isFinite(af.loudness) ? Math.max(0, Math.min(1, (af.loudness + 24) / 20)) : 0.55;
            const sp = Number.isFinite(af.speechiness) ? Math.min(1, af.speechiness * 1.4) : 0.1;
            const en = Number.isFinite(af.energy) ? af.energy : loudNorm;
            dna.density = Math.round(dna.density * 0.35 + clampAxis((loudNorm * 0.50 + en * 0.32 + sp * 0.18) * 90 + 5) * 0.65);
        }
        if (Number.isFinite(af.instrumentalness) || Number.isFinite(af.liveness)) {
            const inst = Number.isFinite(af.instrumentalness) ? af.instrumentalness : 0;
            const live = Number.isFinite(af.liveness) ? af.liveness : 0.15;
            dna.reality = clampAxis(dna.reality + Math.round(inst * 18 - (live > 0.5 ? 14 : 0)));
        }
    } else {
        const bpm = Number(work?.bpm || 0);
        if (bpm >= 45 && bpm <= 220) {
            measuredCount++;
            dna.tempo = Math.round(dna.tempo * 0.25 + clampAxis(Math.round(((bpm - 56) / 120) * 86 + 10)) * 0.75);
        }
        const gain = Number(work?.gain);
        if (Number.isFinite(gain) && gain < 0 && gain > -30) {
            measuredCount++;
            const intensity = clampAxis(Math.round(((gain + 16) / 12) * 80 + 12));
            dna.density = Math.round(dna.density * 0.68 + intensity * 0.32);
            dna.friction = Math.round(dna.friction * 0.75 + intensity * 0.25);
        }
        if (work?.explicitLyrics === true) dna.friction = clampAxis(dna.friction + 12);
    }

    const durSec = Number(work?.durationSec || 0);
    if (durSec >= 60) {
        measuredCount++;
        dna.scale = Math.round(dna.scale * 0.55 + clampAxis(Math.round(((durSec - 130) / 260) * 65 + 22)) * 0.45);
    }

    if (work?.artColorHsl && Number.isFinite(work.artColorHsl.l)) {
        measuredCount += 2;
        const { h, l, s } = work.artColorHsl;
        dna.luminosity = Math.round(dna.luminosity * 0.28 + clampAxis(Math.round(l * 0.96 + 2)) * 0.72);
        let hueWarmth = 50;
        if (h <= 68 || h >= 315) hueWarmth = 78 + Math.min(14, s * 0.16);
        else if (h >= 165 && h <= 265) hueWarmth = 24 - Math.min(12, s * 0.14);
        else if (h > 68 && h < 165) hueWarmth = 56;
        else hueWarmth = 42;
        dna.warmth = Math.round(dna.warmth * 0.38 + clampAxis(hueWarmth) * 0.62);
    }
    if (Number.isFinite(work?.colorfulness)) {
        measuredCount++;
        dna.density = Math.round(dna.density * 0.55 + clampAxis(Math.round(Math.min(100, work.colorfulness * 1.45))) * 0.45);
    }
    if (work?.dimensionsCm && work.dimensionsCm.maxCm > 0) {
        measuredCount++;
        const physScale = clampAxis(Math.round((Math.log10(Math.max(12, work.dimensionsCm.maxCm)) - 1.15) * 62 + 16));
        dna.scale = Math.round(dna.scale * 0.32 + physScale * 0.68);
    }
    if (Array.isArray(work?.materials) && work.materials.length) {
        const matBlob = work.materials.join(' ');
        if (SYNTH_ART_MAT_RE.test(matBlob)) dna.texture = clampAxis(Math.max(dna.texture, 68) + 8);
        else if (ORGANIC_ART_MAT_RE.test(matBlob)) dna.texture = clampAxis(Math.min(dna.texture, 30) - 6);
    }

    const pages = Number(work?.pageCount || 0);
    if (pages >= 40) {
        measuredCount++;
        const pageScore = clampAxis(Math.round(((pages - 110) / 520) * 76 + 14));
        dna.density = Math.round(dna.density * 0.52 + pageScore * 0.48);
        dna.scale = Math.round(dna.scale * 0.58 + pageScore * 0.42);
    }
    if (work?.maturityRating === 'MATURE') dna.friction = clampAxis(dna.friction + 14);
    if (Array.isArray(work?.subjectPlaces) && work.subjectPlaces.length) {
        const placeBlob = work.subjectPlaces.join(' ');
        if (VAST_PLACES_RE.test(placeBlob)) dna.scale = clampAxis(dna.scale + 16);
        else if (INTIMATE_PLACES_RE.test(placeBlob)) dna.scale = clampAxis(dna.scale - 14);
    }

    const runtime = Number(work?.runtimeMin || 0);
    if (runtime >= 25) {
        measuredCount++;
        if (runtime >= 145) { dna.scale = clampAxis(dna.scale + 14); dna.density = clampAxis(dna.density + 10); dna.tempo = clampAxis(dna.tempo - 8); }
        else if (runtime <= 96) { dna.density = clampAxis(dna.density - 8); dna.tempo = clampAxis(dna.tempo + 8); }
    }
    const budget = Number(work?.budgetUsd || 0);
    if (budget > 0) {
        measuredCount++;
        if (budget >= 90000000) { dna.scale = clampAxis(dna.scale + 18); dna.texture = clampAxis(dna.texture + 14); }
        else if (budget <= 8000000) { dna.scale = clampAxis(dna.scale - 14); dna.texture = clampAxis(dna.texture - 12); }
    }
    if (work?.contentRating) {
        const cr = String(work.contentRating).toUpperCase();
        if (cr === 'R' || cr === 'NC-17' || cr === 'TV-MA') dna.friction = clampAxis(dna.friction + 14);
        else if (cr === 'G' || cr === 'TV-Y' || cr === 'TV-G') { dna.friction = clampAxis(dna.friction - 18); dna.luminosity = clampAxis(dna.luminosity + 12); dna.warmth = clampAxis(dna.warmth + 12); }
    }

    const seedStr = `${work?.medium || ''}|${normalizeText(work?.title || '')}|${normalizeText(work?.creator || '')}`;
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
    }
    const amp = measuredCount >= 3 ? 4 : (matchedRules === 0 ? 18 : 8);
    DNA_AXES.forEach((ax, idx) => {
        const nibble = ((h >>> ((idx * 4) % 28)) & 15) / 15;
        const offset = Math.round((nibble * 2 - 1) * amp);
        dna[ax.key] = clampAxis(dna[ax.key] + offset);
    });

    return normalizeDna(dna);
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
 * Weighted Euclidean + Cosine blend returning 42..99 match percentage.
 * Emphasizes the seed's distinctive non-50 axes so neutral middle-of-the-road anchors
 * don't unfairly dominate every unrelated query.
 */
export function computeDnaSimilarity(dnaA, dnaB, weights = null) {
    let distSq = 0;
    let maxDistSq = 0;
    let dot = 0;
    let magA = 0;
    let magB = 0;

    for (const ax of DNA_AXES) {
        const a = clampAxis(dnaA[ax.key]);
        const b = clampAxis(dnaB[ax.key]);
        // Give extra weight to the axes where the seed has a strong signature (far from 50)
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
    const blended = 0.66 * euclidSim + 0.34 * cosSim;
    return Math.max(42, Math.min(99, Math.round(blended * 100)));
}

export function describeAxisPole(axisKey, value) {
    const ax = DNA_AXES.find(a => a.key === axisKey);
    if (!ax) return '';
    if (value <= 36) return ax.low;
    if (value >= 64) return ax.high;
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
        // Don't recommend the exact same musical artist back to themselves
        if (raw.medium === 'music' && seedClean.medium === 'music' && seedCreatorNorm && normalizeText(raw.creator || '').includes(seedCreatorNorm)) {
            continue;
        }
        seenKeys.add(key);
        pool.push({ ...raw, dna: projectTextToDna(raw) });
    }

    const seedTags = new Set((seedClean.tags || []).map(t => normalizeText(t)));
    const recentExcludeSet = new Set((excludeTitles || []).map(t => normalizeText(t)));
    const quadrants = { book: [], film: [], music: [], art: [] };

    for (const cand of pool) {
        if (!quadrants[cand.medium]) continue;

        let matchScore = computeDnaSimilarity(targetDna, cand.dna, weights);
        let lineageRel = null;

        if (lens === 'echo' && seedTags.size > 0 && cand.tags?.length) {
            let sharedTags = 0;
            for (const t of cand.tags) {
                if (seedTags.has(normalizeText(t))) sharedTags++;
            }
            matchScore = Math.min(99, matchScore + Math.min(7, sharedTags * 2));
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
