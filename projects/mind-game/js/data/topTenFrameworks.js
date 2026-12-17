export const TOP_TEN_TESTS = [
    {
        id: 'onet',
        name: 'O*NET Interest Profiler (My Next Move)',
        focus: 'Holland Code (RIASEC) vocational interests tied to real labor-market & salary data',
        mappedAxes: ['strategy', 'creation', 'stewardship', 'drive', 'architecture']
    },
    {
        id: 'bigfive',
        name: 'Big Five Personality Test (IPIP-NEO-120)',
        focus: 'Academic OCEAN domains + 30 behavioral facets (Openness, Conscientiousness, Extraversion, Agreeableness, Stability)',
        mappedAxes: ['strategy', 'stewardship', 'architecture', 'horizon']
    },
    {
        id: 'via',
        name: 'VIA Character Strengths Survey',
        focus: '24 positive-psychology virtues and signature strengths across whole-life fulfillment',
        mappedAxes: ['creation', 'stewardship', 'horizon']
    },
    {
        id: 'careerexplorer',
        name: 'CareerExplorer (formerly Sokanu)',
        focus: 'Multi-dimensional fit across interests, personality, workplace culture, and personal history',
        mappedAxes: ['horizon', 'drive', 'creation']
    },
    {
        id: 'high5',
        name: 'HIGH5 Strengths & Career Test',
        focus: 'Natural energizing talent themes (Strategist, Storyteller, Empathizer, Commander, Deliverer)',
        mappedAxes: ['strategy', 'creation', 'stewardship', 'drive']
    },
    {
        id: 'mapp',
        name: 'MAPP Career Assessment',
        focus: 'Instinct-driven core motivations and what wins when real values collide under pressure',
        mappedAxes: ['drive', 'horizon', 'strategy']
    },
    {
        id: 'truity',
        name: 'Truity Career Personality Profiler',
        focus: 'Hybrid Holland Code + Big Five work-style synthesis',
        mappedAxes: ['architecture', 'strategy', 'creation']
    },
    {
        id: 'sixteenp',
        name: '16Personalities (Jungian Preference Lens)',
        focus: 'Cognitive orientation, intuitive vs. tactile processing, and diplomatic vs. analytical framing',
        mappedAxes: ['stewardship', 'strategy', 'creation']
    },
    {
        id: 'test123',
        name: '123test Career & Cognitive Aptitude',
        focus: 'Lateral reasoning, pattern recognition, and visual/activity-based career preferences',
        mappedAxes: ['strategy', 'architecture']
    },
    {
        id: 'careerfitter',
        name: 'CareerFitter Work Personality',
        focus: 'Ideal operating environment, pace, autonomy vs. structure, and stress resilience',
        mappedAxes: ['architecture', 'horizon', 'drive']
    }
];

export const AXES = [
    {
        id: 'strategy',
        label: 'Uncharted Strategy',
        shortLabel: 'Strategy',
        color: '#67e8f9',
        glow: 'rgba(103, 232, 249, 0.45)',
        description: 'Pattern recognition, lateral rule-breaking, and seeing the hidden system behind a surface dilemma.',
        frameworks: ['123test Cognitive', 'O*NET Investigative', 'Big Five Intellect']
    },
    {
        id: 'creation',
        label: 'Alchemical Creation',
        shortLabel: 'Creation',
        color: '#f0abfc',
        glow: 'rgba(240, 171, 252, 0.45)',
        description: 'Turning raw ambiguity into narrative, original concepts, visual worlds, or new metaphors that move people.',
        frameworks: ['O*NET Artistic', 'VIA Creativity & Curiosity', 'HIGH5 Storyteller']
    },
    {
        id: 'stewardship',
        label: 'Resonant Stewardship',
        shortLabel: 'Stewardship',
        color: '#6ee7b7',
        glow: 'rgba(110, 231, 183, 0.45)',
        description: 'Reading unspoken emotional currents, bridging divided groups, and protecting human trust under tension.',
        frameworks: ['VIA Perspective & Kindness', '16Personalities Empathy', 'Big Five Agreeableness']
    },
    {
        id: 'drive',
        label: 'Sovereign Drive',
        shortLabel: 'Drive',
        color: '#fcd34d',
        glow: 'rgba(252, 211, 77, 0.45)',
        description: 'Stepping toward high-stakes ownership, making hard trade-offs, and refusing to settle for small rooms.',
        frameworks: ['MAPP Motivations', 'O*NET Enterprising', 'HIGH5 Commander']
    },
    {
        id: 'architecture',
        label: 'Systems Architecture',
        shortLabel: 'Architecture',
        color: '#93c5fd',
        glow: 'rgba(147, 197, 253, 0.45)',
        description: 'Turning fragile chaos into durable workflows, reliable mechanics, and calm operational rhythm.',
        frameworks: ['Big Five Conscientiousness', 'O*NET Conventional/Realistic', 'Truity Profiler']
    },
    {
        id: 'horizon',
        label: 'Horizon Tolerance',
        shortLabel: 'Horizon',
        color: '#fda4af',
        glow: 'rgba(253, 164, 175, 0.45)',
        description: 'Thriving in unmapped territory, staying steady when rules shift, and chasing unfamiliar edges.',
        frameworks: ['CareerExplorer Preferences', 'CareerFitter Environment', 'Big Five Stability']
    }
];
