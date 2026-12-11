import { LOTTERY_BENCHMARKS } from '../data/oddsData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Clamp American odds cleanly between -2000 and +2000, skipping invalid (-99..+99) zone
export function normalizeAmericanOdds(raw) {
    let n = Math.round(Number(raw));
    if (!Number.isFinite(n)) return -110;
    if (n > -100 && n < 100) {
        n = n >= 0 ? 100 : -100;
    }
    return Math.max(-2000, Math.min(2000, n));
}

export function formatAmerican(odds) {
    return odds > 0 ? `+${odds}` : `${odds}`;
}

export function americanToImpliedProb(odds) {
    if (odds < 0) {
        return (-odds) / (-odds + 100);
    }
    return 100 / (odds + 100);
}

export function americanToDecimal(odds) {
    if (odds < 0) {
        return 1 + (100 / (-odds));
    }
    return 1 + (odds / 100);
}

export function decimalToAmerican(dec) {
    if (dec <= 1.01) return -10000;
    if (dec >= 2) {
        return Math.round((dec - 1) * 100);
    }
    return Math.round(-100 / (dec - 1));
}

// Realistic per-leg sportsbook overround / vig model reflecting favorite-longshot bias:
// - Near-even lines (-130 to +130): ~4.5% baseline vig
// - Heavy favorites (-135 to -2000): scales smoothly up to ~9.5% vig
// - Longshot underdogs (+135 to +2000): scales smoothly up to ~14.5% vig
export function getLegVigRate(odds) {
    const absOdds = Math.abs(odds);
    if (absOdds <= 130) return 0.045;

    if (odds < 0) {
        // Favorite: -130 -> 4.5%, -500 -> 6.5%, -2000 -> 9.5%
        const t = Math.min(1, (absOdds - 130) / (2000 - 130));
        return Number((0.045 + 0.050 * Math.pow(t, 0.72)).toFixed(4));
    }

    // Underdog / Longshot: +130 -> 4.5%, +500 -> 8.2%, +2000 -> 14.5%
    const t = Math.min(1, (absOdds - 130) / (2000 - 130));
    return Number((0.045 + 0.100 * Math.pow(t, 0.68)).toFixed(4));
}

export function getLegTrueProb(odds) {
    const implied = americanToImpliedProb(odds);
    const vig = getLegVigRate(odds);
    return Math.max(0.005, Math.min(0.985, implied / (1 + vig)));
}

// Smooth 5-zone color spectrum mapped from standalone leg house edge (~4.3% to ~12.7%+)
export function getLegSpectrumMeta(odds) {
    const vigRate = getLegVigRate(odds);
    const standaloneEdgePct = (1 - (1 / (1 + vigRate))) * 100;

    // Normalize 4.3% (lowest) -> 0.0 ... 12.7% (highest) -> 1.0
    const norm = Math.max(0, Math.min(1, (standaloneEdgePct - 4.3) / (12.7 - 4.3)));

    if (norm < 0.18) {
        return {
            tier: 'Low Edge',
            border: '#16a34a',
            bg: '#f0fdf4',
            pillBg: '#dcfce7',
            pillText: '#166534',
            standaloneEdgePct
        };
    }
    if (norm < 0.40) {
        return {
            tier: 'Moderate Edge',
            border: '#0ea5e9',
            bg: '#f0f9ff',
            pillBg: '#e0f2fe',
            pillText: '#075985',
            standaloneEdgePct
        };
    }
    if (norm < 0.64) {
        return {
            tier: 'Elevated Edge',
            border: '#d97706',
            bg: '#fffbeb',
            pillBg: '#fef3c7',
            pillText: '#92400e',
            standaloneEdgePct
        };
    }
    if (norm < 0.84) {
        return {
            tier: 'High Edge',
            border: '#ea580c',
            bg: '#fff7ed',
            pillBg: '#ffedd5',
            pillText: '#9a3412',
            standaloneEdgePct
        };
    }
    return {
        tier: 'Extreme Edge Trap',
        border: '#dc2626',
        bg: '#fef2f2',
        pillBg: '#fee2e2',
        pillText: '#991b1b',
        standaloneEdgePct
    };
}

export function formatProbabilityPct(prob) {
    const pct = prob * 100;
    if (pct >= 1) return `${pct.toFixed(1)}%`;
    if (pct >= 0.01) return `${pct.toFixed(3)}%`;
    if (pct >= 0.0001) return `${pct.toFixed(5)}%`;
    return `${pct.toExponential(2)}%`;
}

export function formatOneIn(prob) {
    if (prob <= 0) return '1 in ∞';
    const denom = 1 / prob;
    if (denom < 10) return `1 in ${denom.toFixed(1)}`;
    if (denom < 1e6) return `1 in ${Math.round(denom).toLocaleString('en-US')}`;
    if (denom < 1e9) return `1 in ${(denom / 1e6).toFixed(1)}M`;
    return `1 in ${(denom / 1e9).toFixed(1)}B`;
}

export function calculateParlay(legs, stake = 20) {
    if (!legs.length) {
        return {
            count: 0,
            combinedDecimal: 1,
            combinedAmerican: 0,
            impliedProb: 0,
            trueFairProb: 0,
            payout: 0,
            vigLossPct: 0,
            legBreakdowns: [],
            closestBenchmark: LOTTERY_BENCHMARKS[0]
        };
    }

    let combinedDecimal = 1;
    let trueFairProb = 1;
    let cumulativeRetention = 1;
    const legBreakdowns = [];

    legs.forEach(leg => {
        const dec = americanToDecimal(leg.odds);
        const vigRate = getLegVigRate(leg.odds);
        const fairLegProb = getLegTrueProb(leg.odds);
        const nextRetention = cumulativeRetention / (1 + vigRate);
        const marginalEdgeAddedPct = (cumulativeRetention - nextRetention) * 100;

        combinedDecimal *= dec;
        trueFairProb *= fairLegProb;
        cumulativeRetention = nextRetention;

        legBreakdowns.push({
            ...leg,
            vigRate,
            fairLegProb,
            marginalEdgeAddedPct,
            spectrum: getLegSpectrumMeta(leg.odds)
        });
    });

    const impliedProb = 1 / combinedDecimal;
    const payout = stake * combinedDecimal;
    const combinedAmerican = decimalToAmerican(combinedDecimal);
    const vigLossPct = Math.max(0, Math.min(99.9, (1 - cumulativeRetention) * 100));

    // Find closest lottery benchmark on log scale
    const logTarget = Math.log10(Math.max(1e-12, trueFairProb));
    let closestBenchmark = LOTTERY_BENCHMARKS[0];
    let bestDist = Infinity;
    LOTTERY_BENCHMARKS.forEach(b => {
        const dist = Math.abs(Math.log10(b.prob) - logTarget);
        if (dist < bestDist) {
            bestDist = dist;
            closestBenchmark = b;
        }
    });

    return {
        count: legs.length,
        combinedDecimal,
        combinedAmerican,
        impliedProb,
        trueFairProb,
        payout,
        vigLossPct,
        legBreakdowns,
        closestBenchmark
    };
}

export function buildRealityReport({ singleOdds, stake, legs, parlay }) {
    const singleProb = americanToImpliedProb(singleOdds);
    const singlePay = stake * americanToDecimal(singleOdds);
    const singleEdge = getLegSpectrumMeta(singleOdds);
    return [
        'SPORTS ODDS-TO-REALITY & PARLAY LITERACY REPORT',
        '==================================================',
        `Single Line Inspected: ${formatAmerican(singleOdds)} (${singleEdge.tier} • ~${singleEdge.standaloneEdgePct.toFixed(1)}% edge)`,
        `  - Implied Win Chance: ${formatProbabilityPct(singleProb)} (${formatOneIn(singleProb)})`,
        `  - Payout on $${stake} Stake: $${singlePay.toFixed(2)}`,
        '',
        `PARLAY LAB (${parlay.count} / 25 LEGS):`,
        ...(legs.length
            ? [
                `  - Combined Odds: ${formatAmerican(parlay.combinedAmerican)} (${parlay.combinedDecimal.toFixed(2)}x)`,
                `  - Sportsbook Implied Chance: ${formatProbabilityPct(parlay.impliedProb)} (${formatOneIn(parlay.impliedProb)})`,
                `  - Estimated True Win Chance (After Vig): ${formatProbabilityPct(parlay.trueFairProb)} (${formatOneIn(parlay.trueFairProb)})`,
                `  - Compounded House Edge (Vig Erosion): ${parlay.vigLossPct.toFixed(1)}%`,
                `  - Closest Everyday / Lottery Equivalent: ${parlay.closestBenchmark.name}`,
                '',
                'LEGS INCLUDED (WITH HOUSE-EDGE CONTRIBUTION):',
                ...parlay.legBreakdowns.map((b, i) => `  ${i + 1}. ${b.label} (${formatAmerican(b.odds)}) — ${b.spectrum.tier} | Leg Edge ~${b.spectrum.standaloneEdgePct.toFixed(1)}% (+${b.marginalEdgeAddedPct.toFixed(1)}% compounded)`)
            ]
            : ['  - No parlay legs added yet.']),
        '',
        '(Educational probability tool — cgibsonlab.com/projects/odds-reality-lab/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Reality Report ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
