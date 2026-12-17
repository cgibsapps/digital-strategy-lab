import { AXES, TOP_TEN_TESTS } from '../data/topTenFrameworks.js';
import { ARCHETYPES } from '../data/archetypes.js';

export function shuffleOptions(options) {
    const arr = [...options];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

export function computeProfile(choices, chambers) {
    const raw = {
        strategy: 0,
        creation: 0,
        stewardship: 0,
        drive: 0,
        architecture: 0,
        horizon: 0
    };

    const maxPossible = {
        strategy: 0,
        creation: 0,
        stewardship: 0,
        drive: 0,
        architecture: 0,
        horizon: 0
    };

    const answeredIds = new Set(choices.map((c) => c.chamberId));
    chambers.forEach((ch) => {
        if (!answeredIds.has(ch.id)) return;
        AXES.forEach((ax) => {
            const bestInChamber = Math.max(0, ...ch.options.map((o) => o.weights[ax.id] || 0));
            maxPossible[ax.id] += bestInChamber;
        });
    });

    choices.forEach((c) => {
        Object.entries(c.option.weights || {}).forEach(([axisId, pts]) => {
            if (raw[axisId] !== undefined) raw[axisId] += pts;
        });
    });

    const scores = {};
    AXES.forEach((ax) => {
        const denom = maxPossible[ax.id] || 1;
        if (choices.length === 0) {
            scores[ax.id] = 0;
        } else {
            const ratio = raw[ax.id] / denom;
            scores[ax.id] = Math.round(18 + ratio * 80);
        }
    });

    const rankedAxes = [...AXES]
        .map((ax) => ({ ...ax, score: scores[ax.id], raw: raw[ax.id] }))
        .sort((a, b) => b.score - a.score || b.raw - a.raw);

    const primaryAxis = rankedAxes[0];
    const secondaryAxis = rankedAxes[1];
    const archetype = resolveOrderedArchetype(primaryAxis.id, secondaryAxis.id);
    const inverseArchetype = resolveOrderedArchetype(secondaryAxis.id, primaryAxis.id);
    const topTenCrosswalk = buildTopTenCrosswalk(scores, rankedAxes);

    return {
        raw,
        scores,
        rankedAxes,
        primaryAxis,
        secondaryAxis,
        archetype,
        inverseArchetype,
        totalArchetypes: ARCHETYPES.length,
        topTenCrosswalk
    };
}

export function resolveOrderedArchetype(primaryId, secondaryId) {
    return (
        ARCHETYPES.find((a) => a.primary === primaryId && a.secondary === secondaryId) ||
        ARCHETYPES[0]
    );
}

function buildTopTenCrosswalk(scores, rankedAxes) {
    const riasec = [
        { code: 'I (Investigative)', val: scores.strategy },
        { code: 'A (Artistic)', val: scores.creation },
        { code: 'S (Social)', val: scores.stewardship },
        { code: 'E (Enterprising)', val: scores.drive },
        { code: 'C (Conventional)', val: scores.architecture },
        { code: 'R (Realistic/Maker)', val: Math.round((scores.architecture + scores.horizon) / 2) }
    ].sort((a, b) => b.val - a.val);

    const hollandCode = riasec
        .slice(0, 3)
        .map((r) => r.code[0])
        .join('');

    const high5Map = {
        strategy: 'Strategist / Thinker',
        creation: 'Storyteller / Chameleon',
        stewardship: 'Empathizer / Coach',
        drive: 'Commander / Catalyst',
        architecture: 'Deliverer / Problem Solver',
        horizon: 'Self-Believer / Pioneer'
    };

    const viaMap = {
        strategy: 'Perspective & Judgment',
        creation: 'Creativity & Curiosity',
        stewardship: 'Social Intelligence & Fairness',
        drive: 'Bravery & Leadership',
        architecture: 'Perseverance & Prudence',
        horizon: 'Zest & Love of Learning'
    };

    return [
        {
            test: TOP_TEN_TESTS[0].name,
            predictedSignal: `Holland Code ${hollandCode} (${riasec[0].code} + ${riasec[1].code})`,
            note: 'Watch for Job Zone 4 & 5 leadership roles matching your top two letters.'
        },
        {
            test: TOP_TEN_TESTS[1].name,
            predictedSignal: `Openness (${Math.round((scores.strategy + scores.creation + scores.horizon) / 3)}%), Conscientiousness (${scores.architecture}%), Stability (${scores.horizon}%)`,
            note: 'Notice your sub-facets (Intellect, Assertiveness, Orderliness) rather than just broad domain scores.'
        },
        {
            test: TOP_TEN_TESTS[2].name,
            predictedSignal: `${viaMap[rankedAxes[0].id]} + ${viaMap[rankedAxes[1].id]}`,
            note: 'Look for signature virtues you use off the clock that your current job title underuses.'
        },
        {
            test: TOP_TEN_TESTS[3].name,
            predictedSignal: `${rankedAxes[0].shortLabel}-led hybrid roles amplified by ${rankedAxes[1].shortLabel}`,
            note: 'Pay attention to the Workplace Preferences section—your Horizon & Architecture scores signal your true culture fit.'
        },
        {
            test: TOP_TEN_TESTS[4].name,
            predictedSignal: `${high5Map[rankedAxes[0].id]} + ${high5Map[rankedAxes[1].id]}`,
            note: 'Compare which strengths genuinely recharge you vs. learned skills that quietly drain you.'
        },
        {
            test: TOP_TEN_TESTS[5].name,
            predictedSignal:
                scores.drive >= scores.stewardship
                    ? 'Primary Driver: Agency, Ownership & High-Stakes Solving'
                    : 'Primary Driver: Meaning, Human Alignment & Craft',
            note: 'Your Lantern Market and Price of the Crown answers reveal what wins in a tie.'
        },
        {
            test: TOP_TEN_TESTS[6].name,
            predictedSignal: `${riasec[0].code.split(' ')[1].replace(/[()]/g, '')} × ${scores.architecture >= 60 ? 'Structured' : 'Adaptive'} Work Style`,
            note: 'Cross-check Truity’s hybrid lens against your real day-to-day tolerance for meetings vs. deep build blocks.'
        },
        {
            test: TOP_TEN_TESTS[7].name,
            predictedSignal: `${scores.strategy + scores.creation > scores.architecture * 2 ? 'Intuitive (N)' : 'Grounded (S)'} • ${scores.stewardship > scores.drive ? 'Diplomatic (F)' : 'Analytical (T)'} leaning`,
            note: 'Treat Jungian labels lightly—use them only as communication style clues.'
        },
        {
            test: TOP_TEN_TESTS[8].name,
            predictedSignal: `Lateral Reasoning (${scores.strategy}%) & Structural Logic (${scores.architecture}%)`,
            note: 'Your Giant’s Drink reflex highlights how you solve ill-defined executive problems.'
        },
        {
            test: TOP_TEN_TESTS[9].name,
            predictedSignal:
                scores.horizon >= 65
                    ? 'Best Environment: High-Autonomy Frontier / Turnaround Team'
                    : 'Best Environment: High-Trust, Well-Scaffolded Mission Organization',
            note: 'Use this as a non-negotiable filter when researching target organizations in Phase 3.'
        }
    ];
}

export function buildMirrorExportText(profile, choices, mode) {
    const lines = [
        'THE MIND GAME — STARTER WHOLE-LIFE APTITUDE DOSSIER',
        `Mode Completed: ${mode === 'observer' ? 'Observer Console (Live Decoder)' : 'Immersive Mind Game'}`,
        `Archetype (1 of ${profile.totalArchetypes} Ordered Pairings): ${profile.archetype.title} — "${profile.archetype.subtitle}"`,
        `Primary Engine: ${profile.primaryAxis.label} (${profile.primaryAxis.score}/100) -> Secondary Instrument: ${profile.secondaryAxis.label} (${profile.secondaryAxis.score}/100)`,
        `Order Nuance: ${profile.archetype.orderNote}`,
        `Inverse Sibling Pairing: ${profile.inverseArchetype.title} (${profile.secondaryAxis.shortLabel} -> ${profile.primaryAxis.shortLabel})`,
        '',
        '6-AXIS APTITUDE PROFILE (0-100):',
        ...profile.rankedAxes.map((ax, i) => `${i + 1}. ${ax.label}: ${ax.score}/100`),
        '',
        `CORE SUPERPOWER: ${profile.archetype.superpower}`,
        `HONEST SHADOW TRADE-OFF: ${profile.archetype.shadow}`,
        '',
        'UNCAPPED HORIZON ARENAS TO EXPLORE:',
        ...profile.archetype.horizons.map((h) => `- ${h}`),
        '',
        'PREDICTED CROSSWALK ACROSS THE TOP 10 FREE APTITUDE TESTS:',
        ...profile.topTenCrosswalk.map((row) => `- ${row.test}: ${row.predictedSignal}`),
        '',
        'CHAMBER CHOICE TRAIL:',
        ...choices.map(
            (c, idx) =>
                `${idx + 1}. ${c.chamberTitle}: "${c.option.label}" -> [${c.option.observer.headline}]`
        )
    ];
    return lines.join('\n');
}
