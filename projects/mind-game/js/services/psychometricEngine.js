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
            note: 'Look for high-autonomy, complex paths matching your top two letters rather than settling for familiar titles.'
        },
        {
            test: TOP_TEN_TESTS[1].name,
            predictedSignal: `Openness (${Math.round((scores.strategy + scores.creation + scores.horizon) / 3)}%), Conscientiousness (${scores.architecture}%), Stability (${scores.horizon}%)`,
            note: 'Pay attention to the specific sub-traits (like Intellect, Assertiveness, and Orderliness) rather than just the five big buckets.'
        },
        {
            test: TOP_TEN_TESTS[2].name,
            predictedSignal: `${viaMap[rankedAxes[0].id]} + ${viaMap[rankedAxes[1].id]}`,
            note: 'Notice which signature strengths you naturally use off the clock that your current routine rarely asks for.'
        },
        {
            test: TOP_TEN_TESTS[3].name,
            predictedSignal: `${rankedAxes[0].shortLabel}-led hybrid paths amplified by ${rankedAxes[1].shortLabel}`,
            note: 'Check the Workplace Preferences section closely. Your Horizon and Architecture scores hint at what kind of room actually suits you.'
        },
        {
            test: TOP_TEN_TESTS[4].name,
            predictedSignal: `${high5Map[rankedAxes[0].id]} + ${high5Map[rankedAxes[1].id]}`,
            note: 'Separate the strengths that genuinely recharge you from skills you are good at that quietly drain you.'
        },
        {
            test: TOP_TEN_TESTS[5].name,
            predictedSignal:
                scores.drive >= scores.stewardship
                    ? 'Core Pull: Freedom, Ownership & Big Puzzles'
                    : 'Core Pull: Meaning, Human Connection & Craft',
            note: 'Your choices at the Lantern Market and the High Balcony show what wins when two good values collide.'
        },
        {
            test: TOP_TEN_TESTS[6].name,
            predictedSignal: `${riasec[0].code.split(' ')[1].replace(/[()]/g, '')} × ${scores.architecture >= 60 ? 'Structured' : 'Flexible'} Rhythm`,
            note: 'Compare this against how much of your week you actually enjoy spending in live group rooms versus deep solo focus.'
        },
        {
            test: TOP_TEN_TESTS[7].name,
            predictedSignal: `${scores.strategy + scores.creation > scores.architecture * 2 ? 'Intuitive (N)' : 'Grounded (S)'} • ${scores.stewardship > scores.drive ? 'People-First (F)' : 'Logic-First (T)'} leaning`,
            note: 'Hold four-letter personality labels lightly and use them mainly as clues to how you communicate.'
        },
        {
            test: TOP_TEN_TESTS[8].name,
            predictedSignal: `Lateral Reasoning (${scores.strategy}%) & Structural Logic (${scores.architecture}%)`,
            note: 'Your instinct at the Giant’s Table reflects how you handle messy, ill-defined dilemmas.'
        },
        {
            test: TOP_TEN_TESTS[9].name,
            predictedSignal:
                scores.horizon >= 65
                    ? 'Best Fit: High-Freedom Frontier or Fast-Changing Team'
                    : 'Best Fit: High-Trust, Well-Grounded Mission Team',
            note: 'Use this as an honest gut-check whenever you are sizing up a new team, project, or chapter.'
        }
    ];
}

export function buildMirrorExportText(profile, choices, mode) {
    const lines = [
        'THE MIND GAME — PERSONAL APTITUDE DOSSIER',
        `Mode Completed: ${mode === 'observer' ? 'Observer Console (Live Decoder)' : 'Pure Immersive Mode'}`,
        `Archetype (1 of ${profile.totalArchetypes} Ordered Pairings): ${profile.archetype.title} — "${profile.archetype.subtitle}"`,
        `Primary Engine: ${profile.primaryAxis.label} (${profile.primaryAxis.score}/100) -> Secondary Instrument: ${profile.secondaryAxis.label} (${profile.secondaryAxis.score}/100)`,
        `Why Order Matters: ${profile.archetype.orderNote}`,
        `Flip the Order: ${profile.inverseArchetype.title} (${profile.secondaryAxis.shortLabel} -> ${profile.primaryAxis.shortLabel})`,
        '',
        '6-AXIS APTITUDE PROFILE (0-100):',
        ...profile.rankedAxes.map((ax, i) => `${i + 1}. ${ax.label}: ${ax.score}/100`),
        '',
        `WHERE YOU SHINE: ${profile.archetype.superpower}`,
        `HONEST WATCH-OUT: ${profile.archetype.shadow}`,
        '',
        'WORLDS & PATHS WORTH EXPLORING:',
        ...profile.archetype.horizons.map((h) => `- ${h}`),
        '',
        'HOW THIS CONNECTS TO THE TOP 10 FREE APTITUDE TESTS:',
        ...profile.topTenCrosswalk.map((row) => `- ${row.test}: ${row.predictedSignal}`),
        '',
        'CHAMBER CHOICE TRAIL:',
        ...choices.map(
            (c) =>
                `Chamber ${c.chamberNumber} (${c.chamberTitle}): "${c.option.label}" -> [${c.option.observer.headline}]`
        )
    ];
    return lines.join('\n');
}
