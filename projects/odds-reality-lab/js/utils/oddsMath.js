import { LOTTERY_BENCHMARKS } from '../data/oddsData.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

// Clamp American odds cleanly between -1000 and +1000, skipping invalid (-99..+99) zone
export function normalizeAmericanOdds(raw) {
    let n = Math.round(Number(raw));
    if (!Number.isFinite(n)) return -110;
    if (n > -100 && n < 100) {
        n = n >= 0 ? 100 : -100;
    }
    return Math.max(-1000, Math.min(1000, n));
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
    if (denom < 1000) return `1 in ${Math.round(denom).toLocaleString('en-US')}`;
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
            closestBenchmark: LOTTERY_BENCHMARKS[0]
        };
    }

    let combinedDecimal = 1;
    let trueFairProb = 1;

    legs.forEach(leg => {
        const dec = americanToDecimal(leg.odds);
        const implied = americanToImpliedProb(leg.odds);
        // Typical sportsbook builds ~4.5% overround per leg (~2.25% vig per side)
        const fairLegProb = Math.max(0.01, Math.min(0.98, implied / 1.045));
        combinedDecimal *= dec;
        trueFairProb *= fairLegProb;
    });

    const impliedProb = 1 / combinedDecimal;
    const payout = stake * combinedDecimal;
    const combinedAmerican = decimalToAmerican(combinedDecimal);
    const vigLossPct = Math.max(0, Math.min(99.9, (1 - (trueFairProb * combinedDecimal)) * 100));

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
        closestBenchmark
    };
}

export function buildRealityReport({ singleOdds, stake, legs, parlay }) {
    const singleProb = americanToImpliedProb(singleOdds);
    const singlePay = stake * americanToDecimal(singleOdds);
    return [
        'SPORTS ODDS-TO-REALITY & PARLAY LITERACY REPORT',
        '==================================================',
        `Single Line Inspected: ${formatAmerican(singleOdds)}`,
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
                'LEGS INCLUDED:',
                ...legs.map((l, i) => `  ${i + 1}. ${l.label} (${formatAmerican(l.odds)} — ${formatProbabilityPct(americanToImpliedProb(l.odds))})`)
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
