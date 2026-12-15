/**
 * 4-Tier Experience Level Configuration (v2.1)
 * Adapts the exact same cached morning slate across 4 distinct UX views (0 extra API credits):
 *   1. novice  — "I Know Nothing"      (Interactive Training Construct + Play-Money Reality Sim)
 *   2. casual  — "I Know Some"         (Guided 3-Tab Plain-English View + 3 Balance Presets)
 *   3. avid    — "I Am an Avid Bettor" (Full v2.0 5-Module Operator Command Center)
 *   4. sharp   — "I Know Everything"   (Dense Quant Terminal: Devig Switcher, Kelly, Custom Weights, Exposure Matrix)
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
        tabs: [], // Dedicated Training Construct view replaces standard tabs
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
        tagline: 'Plain-English labels, 3 one-click parlay presets, and automatic guardrails against trap longshots.',
        tabs: ['upsets', 'parlays', 'sandbox'],
        tabLabels: {
            upsets: 'TOP UPSETS',
            parlays: 'BUILD A PARLAY',
            sandbox: 'TEST MY PICK'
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
        shortBadge: 'OPERATOR v2.0',
        tagline: 'Full 5-module command center: 2–6 leg builder, Budget Slicer, Round Robin, ESPN intel & KV Ticket Vault.',
        tabs: ['upsets', 'parlays', 'sandbox', 'math', 'vault'],
        tabLabels: {
            upsets: 'UPSETS RADAR',
            parlays: 'PARLAY & BUDGET STUDIO',
            sandbox: 'PICK YOUR MATCHUP',
            math: '5-STAGE MATH',
            vault: 'TICKET VAULT'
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
        tagline: 'Zero fluff: dense sortable scanner, Power/Prop/Additive devig switcher, Kelly sizing, custom weights & exposure matrix.',
        tabs: ['upsets', 'parlays', 'sandbox', 'math', 'vault'],
        tabLabels: {
            upsets: 'QUANT SCANNER',
            parlays: 'PARLAY & BUDGET STUDIO',
            sandbox: 'MATCHUP AUDITOR',
            math: 'MATH SPEC',
            vault: 'TICKET VAULT'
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
    // 1. URL query param (?level=novice or ?tier=sharp) takes priority
    try {
        const params = new URLSearchParams(window.location.search);
        const paramTier = String(params.get('level') || params.get('tier') || '').trim().toLowerCase();
        if (TIER_CONFIG[paramTier]) return paramTier;
    } catch { /* ignore */ }

    // 2. Saved localStorage preference
    try {
        const saved = String(localStorage.getItem(TIER_STORAGE_KEY) || '').trim().toLowerCase();
        if (TIER_CONFIG[saved]) return saved;
    } catch { /* ignore */ }

    // 3. Default to Avid Bettor (preserves existing operator experience)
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
