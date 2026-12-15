/**
 * 4-Tier Experience Level Configuration (v2.4)
 * Adapts the exact same cached morning slate across 4 distinct UX views (0 extra API credits):
 *   1. novice  — "I Know Nothing"      (Interactive Training Construct + Play-Money Reality Sim)
 *   2. casual  — "I Know Some"         (Guided 4-Tab Plain-English View incl. 2-25L Best Parlay)
 *   3. avid    — "I Am an Avid Bettor" (Full v2.4 6-Module Operator Command Center)
 *   4. sharp   — "I Know Everything"   (Dense Quant Terminal + 2-25L Optimal Builder + Exposure Matrix)
 */

export const TIER_STORAGE_KEY = 'upe_experience_tier_v1';

export const TIER_ORDER = ['novice', 'casual', 'avid', 'sharp'];

export const TIER_CONFIG = {
    novice: {
        id: 'novice',
        step: 'LVL_01',
        buttonLabel: 'I Know Nothing',
        shortBadge: 'TRAINING CONSTRUCT',
        tagline: 'Interactive 5-lesson betting tutorial + play-money reality simulator built on today’s live games.',
        tabs: [],
        defaultTab: 'upsets',
        showWalkthroughDrawer: false,
        showAdvancedRefresh: false,
        showCommandDeck: false
    },
    casual: {
        id: 'casual',
        step: 'LVL_02',
        buttonLabel: 'I Know Some',
        shortBadge: 'GUIDED CASUAL',
        tagline: 'Plain-English labels, 2–25 leg Most Probable/Lucrative builder, 3 easy presets, and automatic trap guardrails.',
        tabs: ['upsets', 'optimal', 'parlays', 'sandbox', 'vault'],
        tabLabels: {
            upsets: 'TOP UPSETS',
            optimal: 'BEST PARLAY (2–25L)',
            parlays: 'BUILD A PARLAY',
            sandbox: 'TEST MY PICK',
            vault: 'AUDIT & VAULT'
        },
        defaultTab: 'upsets',
        showWalkthroughDrawer: true,
        showAdvancedRefresh: false,
        showCommandDeck: true
    },
    avid: {
        id: 'avid',
        step: 'LVL_03',
        buttonLabel: 'I Am an Avid Bettor',
        shortBadge: 'OPERATOR v2.4',
        tagline: 'Full 6-module studio: Most Probable/Lucrative 2–25L builder, Parlay Studio, Matchup Auditor, ESPN intel & KV Vault.',
        tabs: ['upsets', 'optimal', 'parlays', 'sandbox', 'math', 'vault'],
        tabLabels: {
            upsets: 'UPSETS RADAR',
            optimal: 'BEST PARLAY (2–25L)',
            parlays: 'PARLAY STUDIO',
            sandbox: 'PICK A MATCHUP',
            math: '5-STAGE MATH',
            vault: 'AUDIT & VAULT'
        },
        defaultTab: 'upsets',
        showWalkthroughDrawer: true,
        showAdvancedRefresh: true,
        showCommandDeck: true
    },
    sharp: {
        id: 'sharp',
        step: 'LVL_04',
        buttonLabel: 'I Know Everything',
        shortBadge: 'QUANT TERMINAL',
        tagline: 'Zero fluff: dense sortable scanner, 2–25L Optimal Builder, Power/Prop/Additive devig switcher, Kelly & exposure matrix.',
        tabs: ['upsets', 'optimal', 'parlays', 'sandbox', 'math', 'vault'],
        tabLabels: {
            upsets: 'QUANT SCANNER',
            optimal: 'OPTIMAL (2–25L)',
            parlays: 'PARLAY STUDIO',
            sandbox: 'MATCHUP AUDITOR',
            math: 'MATH SPEC',
            vault: 'AUDIT & VAULT'
        },
        defaultTab: 'upsets',
        showWalkthroughDrawer: false,
        showAdvancedRefresh: true,
        showCommandDeck: true
    }
};

export const CASUAL_PRESETS = [
    {
        id: 'safer',
        label: 'Safer Hits',
        beta: 1.55,
        desc: 'Higher chance to win, smaller realistic payouts.'
    },
    {
        id: 'balanced',
        label: 'Balanced Sweet Spot',
        beta: 1.00,
        desc: 'Best mix of realistic win chance and solid payout.'
    },
    {
        id: 'swing',
        label: 'Big Swing',
        beta: 0.62,
        desc: 'Longer shot with bigger payout, still blocking trap blowouts.'
    }
];

export const DEFAULT_SCORE_WEIGHTS = {
    balance: 58,
    hold: 30,
    sharp: 12
};

export function resolveInitialTier() {
    try {
        const params = new URLSearchParams(window.location.search);
        const paramTier = String(params.get('level') || params.get('tier') || '').trim().toLowerCase();
        if (TIER_CONFIG[paramTier]) return paramTier;
    } catch { /* ignore */ }

    try {
        const saved = String(localStorage.getItem(TIER_STORAGE_KEY) || '').trim().toLowerCase();
        if (TIER_CONFIG[saved]) return saved;
    } catch { /* ignore */ }

    return 'avid';
}

export function persistTier(tierId) {
    if (!TIER_CONFIG[tierId]) return;
    try {
        localStorage.setItem(TIER_STORAGE_KEY, tierId);
    } catch { /* ignore */ }
}

export function getTierMeta(tierId) {
    return TIER_CONFIG[tierId] || TIER_CONFIG.avid;
}
