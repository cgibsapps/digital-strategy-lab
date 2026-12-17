import { AXES, TOP_TEN_TESTS } from '../data/topTenFrameworks.js';

const ARCHETYPES = [
    {
        id: 'unbound-architect',
        pair: ['strategy', 'architecture'],
        title: 'The Unbound Architect',
        subtitle: 'Sees the hidden system, then builds the durable machine to match.',
        summary:
            'You operate like an executive systems thinker who refuses false binaries. You spot upstream structural flaws quickly and translate messy ambiguity into clean, repeatable operating engines.',
        superpower: 'Diagnosing why smart organizations stall—and turning tangled workflows into calm, measurable leverage.',
        shadow: 'Can occasionally underestimate how much emotional storytelling people need before they trust a cleaner system.',
        horizons: [
            'VP of Digital Transformation / Enterprise Operations',
            'Principal Strategy & Systems Advisory Consultant',
            'Head of Product Operations & AI Workflow Architecture'
        ]
    },
    {
        id: 'pattern-alchemist',
        pair: ['strategy', 'creation'],
        title: 'The Pattern Alchemist',
        subtitle: 'Turns complex intelligence into vivid prototypes, stories, and third options.',
        summary:
            'You sit at the rare intersection of analytical depth and original storytelling. Rather than picking between data and imagination, you fuse them into proof-of-concept experiences that shift how leaders think.',
        superpower: 'Walking into a complex room and showing—not just arguing—a fresh solution nobody else imagined.',
        shadow: 'Routine maintenance drains you fast; you need high-agency environments where invention is rewarded.',
        horizons: [
            'Chief Experience / Digital Innovation Officer',
            'Head of Strategic Narrative & Interactive Product R&D',
            'Executive Solution-Selling Advisor (B2B / Civic Tech)'
        ]
    },
    {
        id: 'bridge-strategist',
        pair: ['strategy', 'stewardship'],
        title: 'The Bridge-Builder in the Fog',
        subtitle: 'Reads both the chessboard and the unspoken human currents in the room.',
        summary:
            'You combine sharp diagnostic judgment with genuine empathy. People trust you with sensitive crossroads because you see the strategic truth without trampling the humans carrying the work.',
        superpower: 'Aligning divided stakeholders around a shared diagnosis when loud authority fails.',
        shadow: 'Can spend too much energy protecting everyone else’s comfort before claiming your own bold seat.',
        horizons: [
            'VP of Strategy, Brand & Stakeholder Experience',
            'Chief of Staff / Transformation Partner to a CEO',
            'Executive Organizational Change & Advisory Lead'
        ]
    },
    {
        id: 'sovereign-pathfinder',
        pair: ['drive', 'horizon'],
        title: 'The Sovereign Pathfinder',
        subtitle: 'Outgrows rigged games and claims higher rooms through sheer agency.',
        summary:
            'You are wired for bigger stakes, real autonomy, and unmapped territory. When an old container gets too small, you do not wait for permission—you redesign the wager and move.',
        superpower: 'Breaking organizational inertia, stepping into intimidating arenas, and turning bold bets into movement.',
        shadow: 'Can outrun slower institutions; pairing your velocity with crisp stakeholder buy-in multiplies your reach.',
        horizons: [
            'General Manager / VP of Growth & New Ventures',
            'Fractional Executive & Solution-Selling Principal',
            'Founder / Head of a Mission-Driven Product Line'
        ]
    },
    {
        id: 'systems-storyteller',
        pair: ['creation', 'stewardship'],
        title: 'The Resonant Alchemist',
        subtitle: 'Translates dense reality into human meaning that moves hearts and budgets.',
        summary:
            'You care deeply about craft, authenticity, and how work actually feels to the people it touches. You turn cold technical or institutional work into living experiences people remember and rally behind.',
        superpower: 'Making intimidating ideas feel warm, obvious, and unmistakably human—without dumbing them down.',
        shadow: 'Guard against underpricing your craft or letting others treat your strategic clarity as mere "polish."',
        horizons: [
            'VP of Brand, Narrative & Audience Strategy',
            'Head of Creative Product & Community Experience',
            'Executive Communications & Civic Innovation Director'
        ]
    },
    {
        id: 'calm-commander',
        pair: ['drive', 'architecture'],
        title: 'The Calm Commander',
        subtitle: 'Turns stalled ambition into disciplined, high-trust execution.',
        summary:
            'You blend executive ownership with operational backbone. You love clear stakes, concrete math, and building teams that deliver big wins without burning out.',
        superpower: 'Taking chaotic, overcommitted organizations and giving them focus, cadence, and executive confidence.',
        shadow: 'Watch for becoming so reliable at fixing today’s engine that you forget to ask if you want a bigger horizon.',
        horizons: [
            'Chief Operating Officer / VP of Operations',
            'SVP of Integrated Marketing & Content Operations',
            'Enterprise Program & Delivery Executive'
        ]
    },
    {
        id: 'frontier-strategist',
        pair: ['strategy', 'drive'],
        title: 'The Zero-G Strategist',
        subtitle: 'Spots the winning angle under pressure and commits decisively.',
        summary:
            'Like Ender realizing the enemy’s gate is down, you combine sharp diagnostic pattern-matching with the nerve to act on it. You want high-leverage problems where clear judgment moves the needle fast.',
        superpower: 'Cutting through noise to name the exact bottleneck—and leading the room straight through it.',
        shadow: 'High standards and fast synthesis can feel intense to peers; narrating your thought process builds instant allies.',
        horizons: [
            'VP of Corporate Strategy & Commercial Growth',
            'Principal Solution Architect / Executive Advisor',
            'Head of AI Transformation & Digital Strategy'
        ]
    },
    {
        id: 'human-architect',
        pair: ['stewardship', 'architecture'],
        title: 'The Humane Architect',
        subtitle: 'Designs systems that protect people while elevating quality.',
        summary:
            'You believe great operations are an act of care. You naturally build clear guardrails, fair workflows, and transparent expectations so creative and technical teams do their best work sustainably.',
        superpower: 'Turning burned-out, reactive departments into resilient teams with unmistakable standards.',
        shadow: 'Ensure you also claim strategic revenue/mission seats—not only internal support roles.',
        horizons: [
            'VP of People-First Operations & Enablement',
            'Director / VP of Content Systems & Governance',
            'Organizational Design & Transformation Lead'
        ]
    },
    {
        id: 'luminous-explorer',
        pair: ['creation', 'horizon'],
        title: 'The Luminous Explorer',
        subtitle: 'Fuses curiosity, play, and reinvention into uncharted offerings.',
        summary:
            'You are happiest at the frontier—where new tools, cultural shifts, and human questions collide. You learn fastest by building live experiments rather than reading old playbooks.',
        superpower: 'Spotting cultural and technological waves early and prototyping what comes next before competitors react.',
        shadow: 'Build lightweight finishing rhythms so your best prototypes turn into lasting career assets.',
        horizons: [
            'Head of Innovation Labs / Applied R&D',
            'Creative Technologist & Product Strategy Lead',
            'Independent Studio Founder / Advisory Builder'
        ]
    }
];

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

    // Compute realistic ceiling based on answered chambers so live sidebar scales smoothly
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
        // Blend raw ratio onto a clean 18–98 expressive scale when choices exist
        if (choices.length === 0) {
            scores[ax.id] = 0;
        } else {
            const ratio = raw[ax.id] / denom;
            scores[ax.id] = Math.round(18 + ratio * 80);
        }
    });

    const rankedAxes = [...AXES]
        .map((ax) => ({ ...ax, score: scores[ax.id], raw: raw[ax.id] }))
        .sort((a, b) => b.score - a.score);

    const archetype = resolveArchetype(rankedAxes);
    const topTenCrosswalk = buildTopTenCrosswalk(scores, rankedAxes);

    return {
        raw,
        scores,
        rankedAxes,
        archetype,
        topTenCrosswalk
    };
}

function resolveArchetype(rankedAxes) {
    const topTwo = [rankedAxes[0]?.id, rankedAxes[1]?.id];
    const exact = ARCHETYPES.find(
        (a) => a.pair.includes(topTwo[0]) && a.pair.includes(topTwo[1])
    );
    if (exact) return exact;

    // Fallback: best match containing #1 axis
    const primaryMatch = ARCHETYPES.find((a) => a.pair.includes(topTwo[0]));
    return primaryMatch || ARCHETYPES[0];
}

function buildTopTenCrosswalk(scores, rankedAxes) {
    // Predict likely signals across all 10 top free aptitude tests for Day 1-4 comparison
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
            note: 'Watch for Job Zone 4 & 5 leadership roles matching your top two letters tomorrow morning.'
        },
        {
            test: TOP_TEN_TESTS[1].name,
            predictedSignal: `High Openness (${Math.round((scores.strategy + scores.creation + scores.horizon) / 3)}%), Conscientiousness (${scores.architecture}%), Stability (${scores.horizon}%)`,
            note: 'Notice your sub-facets (Intellect, Assertiveness, Orderliness) rather than just broad domain scores.'
        },
        {
            test: TOP_TEN_TESTS[2].name,
            predictedSignal: `${viaMap[rankedAxes[0].id]} + ${viaMap[rankedAxes[1].id]}`,
            note: 'Look for signature virtues you use off the clock that your current job title underuses.'
        },
        {
            test: TOP_TEN_TESTS[3].name,
            predictedSignal: `${rankedAxes[0].shortLabel}-led hybrid roles with high creative/strategic agency`,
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
        `Archetype: ${profile.archetype.title} — "${profile.archetype.subtitle}"`,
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
