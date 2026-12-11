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

export function probToFairAmerican(prob) {
    const p = Math.max(0.01, Math.min(0.99, prob));
    if (p >= 0.5) {
        return Math.round(-(p / (1 - p)) * 100);
    }
    return Math.round(((1 - p) / p) * 100);
}

// Exact Two-Way No-Vig Fair Line calculation for any real matchup
export function calculateTwoWayNoVig(awayOdds, homeOdds) {
    const awayImp = americanToImpliedProb(awayOdds);
    const homeImp = americanToImpliedProb(homeOdds);
    const totalImp = awayImp + homeImp;
    const holdPct = Math.max(0, (totalImp - 1) * 100);
    const awayFairProb = awayImp / totalImp;
    const homeFairProb = homeImp / totalImp;

    return {
        awayImp,
        homeImp,
        totalImpPct: totalImp * 100,
        holdPct,
        awayFairProb,
        homeFairProb,
        awayFairOdds: probToFairAmerican(awayFairProb),
        homeFairOdds: probToFairAmerican(homeFairProb)
    };
}

// Realistic per-leg sportsbook overround / vig model reflecting favorite-longshot bias:
// - Near-even lines (-130 to +130): ~4.5% baseline vig
// - Heavy favorites (-135 to -2000): scales smoothly up to ~9.5% vig
// - Longshot underdogs (+135 to +2000): scales smoothly up to ~14.5% vig
export function getLegVigRate(odds) {
    const absOdds = Math.abs(odds);
    if (absOdds <= 130) return 0.045;

    if (odds < 0) {
        const t = Math.min(1, (absOdds - 130) / (2000 - 130));
        return Number((0.045 + 0.050 * Math.pow(t, 0.72)).toFixed(4));
    }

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
    const norm = Math.max(0, Math.min(1, (standaloneEdgePct - 4.3) / (12.7 - 4.3)));

    if (norm < 0.18) {
        return { tier: 'Low Edge', border: '#16a34a', bg: '#f0fdf4', pillBg: '#dcfce7', pillText: '#166534', standaloneEdgePct };
    }
    if (norm < 0.40) {
        return { tier: 'Moderate Edge', border: '#0ea5e9', bg: '#f0f9ff', pillBg: '#e0f2fe', pillText: '#075985', standaloneEdgePct };
    }
    if (norm < 0.64) {
        return { tier: 'Elevated Edge', border: '#d97706', bg: '#fffbeb', pillBg: '#fef3c7', pillText: '#92400e', standaloneEdgePct };
    }
    if (norm < 0.84) {
        return { tier: 'High Edge', border: '#ea580c', bg: '#fff7ed', pillBg: '#ffedd5', pillText: '#9a3412', standaloneEdgePct };
    }
    return { tier: 'Extreme Edge Trap', border: '#dc2626', bg: '#fef2f2', pillBg: '#fee2e2', pillText: '#991b1b', standaloneEdgePct };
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

export function formatMoney(amount) {
    const abs = Math.abs(amount);
    const sign = amount < 0 ? '-' : '';
    if (abs >= 1e6) return `${sign}$${(abs / 1e6).toFixed(2)}M`;
    return `${sign}$${abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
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

// Compare 1 Parlay ticket vs. splitting the exact same stake into N equal straight bets
export function compareParlayVsStraight(legs, stake = 20) {
    if (!legs.length) return null;
    const n = legs.length;
    const perBet = stake / n;
    const parlay = calculateParlay(legs, stake);

    const decimals = legs.map(l => americanToDecimal(l.odds));
    const allStraightReturn = decimals.reduce((sum, d) => sum + perBet * d, 0);

    // Miss 1 leg: average return across all N possible ways to miss exactly 1 leg
    const missOneStraightReturn = n > 1
        ? decimals.reduce((acc, _, skipIdx) => {
            const ret = decimals.reduce((s, d, i) => (i === skipIdx ? s : s + perBet * d), 0);
            return acc + ret;
        }, 0) / n
        : 0;

    // Hit half of legs (rounded up) using average leg multiplier
    const halfHits = Math.max(1, Math.floor(n / 2));
    const avgDec = decimals.reduce((s, d) => s + d, 0) / n;
    const halfStraightReturn = halfHits * perBet * avgDec;

    return {
        n,
        stake,
        perBet,
        rows: [
            {
                scenario: `All ${n} of ${n} Picks Hit`,
                parlayReturn: parlay.payout,
                parlayNet: parlay.payout - stake,
                straightReturn: allStraightReturn,
                straightNet: allStraightReturn - stake,
                highlight: false
            },
            {
                scenario: `Miss Just 1 Leg (${n - 1} of ${n} Hit)`,
                parlayReturn: 0,
                parlayNet: -stake,
                straightReturn: missOneStraightReturn,
                straightNet: missOneStraightReturn - stake,
                highlight: true
            },
            ...(n >= 3 ? [{
                scenario: `Hit Half Your Picks (${halfHits} of ${n} Hit)`,
                parlayReturn: 0,
                parlayNet: -stake,
                straightReturn: halfStraightReturn,
                straightNet: halfStraightReturn - stake,
                highlight: false
            }] : []),
            {
                scenario: `0 of ${n} Picks Hit`,
                parlayReturn: 0,
                parlayNet: -stake,
                straightReturn: 0,
                straightNet: -stake,
                highlight: false
            }
        ]
    };
}

// 100-Ticket Monte Carlo Simulator using the parlay's true post-vig win probability
export function runMonteCarlo100(parlay, stake = 20, runs = 100) {
    const tickets = [];
    let wins = 0;
    let curStreak = 0;
    let longestLossStreak = 0;

    for (let i = 0; i < runs; i++) {
        const hit = Math.random() < parlay.trueFairProb;
        tickets.push(hit);
        if (hit) {
            wins += 1;
            curStreak = 0;
        } else {
            curStreak += 1;
            if (curStreak > longestLossStreak) longestLossStreak = curStreak;
        }
    }

    const totalSpent = runs * stake;
    const totalReturned = wins * parlay.payout;
    const netProfit = totalReturned - totalSpent;

    return {
        runs,
        stake,
        wins,
        totalSpent,
        totalReturned,
        netProfit,
        longestLossStreak,
        tickets
    };
}

// Leg-by-leg cumulative decay series for Chart.js & WCAG table
export function buildLegDecaySeries(legs) {
    const rows = [];
    let cumProb = 1;
    let cumDec = 1;
    let cumRet = 1;

    legs.forEach((leg, idx) => {
        const dec = americanToDecimal(leg.odds);
        const vig = getLegVigRate(leg.odds);
        const fairP = getLegTrueProb(leg.odds);
        cumProb *= fairP;
        cumDec *= dec;
        cumRet /= (1 + vig);

        rows.push({
            step: idx + 1,
            label: `Leg ${idx + 1}`,
            pickName: leg.label,
            odds: leg.odds,
            winProbPct: Number((cumProb * 100).toFixed(4)),
            payoutMult: Number(cumDec.toFixed(2)),
            houseEdgePct: Number(((1 - cumRet) * 100).toFixed(1))
        });
    });

    return rows;
}

// Plain-English, respectful "When to Stop Adding Picks" advisor based on true odds & compounded vig
export function evaluateParlayStoppingPoint(parlay) {
    if (!parlay || parlay.count < 2) {
        return null;
    }

    const p = parlay.trueFairProb;
    const edge = parlay.vigLossPct;
    const count = parlay.count;

    // Preview impact of adding one more standard -110 leg
    const nextLegProb = getLegTrueProb(-110);
    const nextProb = p * nextLegProb;
    const nextRetention = (1 - edge / 100) / (1 + getLegVigRate(-110));
    const nextEdge = Math.min(99.9, (1 - nextRetention) * 100);
    const nextLegNote = count >= 25
        ? 'You are at the 25-leg maximum — every extra leg beyond a few picks compounds the house edge dramatically.'
        : `Adding just one more standard -110 leg would lower your true win chance to ~${formatProbabilityPct(nextProb)} (${formatOneIn(nextProb)}) and lift the house edge to ~${nextEdge.toFixed(1)}%.`;

    if (p >= 0.25 && edge < 15 && count <= 3) {
        return {
            zoneClass: 'zone-good',
            badgeClass: 'badge-green',
            badgeLabel: 'Reasonable Zone',
            title: 'Still Within Reach — Keeping It Short Helps',
            message: `At ${formatProbabilityPct(p)} (${formatOneIn(p)}) true win probability, this ${count}-leg ticket still behaves like a realistic sports wager rather than a longshot. Stopping at 2–3 legs is usually the sweet spot before the house edge starts snowballing.`,
            nextLegNote
        };
    }

    if (p >= 0.10 && edge < 25) {
        return {
            zoneClass: 'zone-pause',
            badgeClass: 'badge-blue',
            badgeLabel: 'Good Place to Stop',
            title: 'Diminishing Returns — Worth Stopping Here',
            message: `Your true win chance is now ${formatProbabilityPct(p)} (${formatOneIn(p)}) with a ${edge.toFixed(1)}% compounded house edge. Adding more legs from here makes the payout look flashier, but each extra pick quietly works against your odds of actually cashing.`,
            nextLegNote
        };
    }

    if (p >= 0.02) {
        return {
            zoneClass: 'zone-tough',
            badgeClass: 'badge-amber',
            badgeLabel: 'Tough Math',
            title: 'Steep Odds — Consider Trimming a Leg Instead of Adding',
            message: `At ${formatProbabilityPct(p)} (${formatOneIn(p)}), this ${count}-leg parlay will miss more than 9 out of 10 times even with strong picks, while the sportsbook's compounded cut sits at ${edge.toFixed(1)}%. Pausing here or splitting into straight bets is usually much friendlier to your bankroll.`,
            nextLegNote
        };
    }

    return {
        zoneClass: 'zone-stop',
        badgeClass: 'badge-red',
        badgeLabel: 'Lottery Territory',
        title: 'Better to Stop Adding Picks Here',
        message: `At ${formatProbabilityPct(p)} (${formatOneIn(p)}) with a ${edge.toFixed(1)}% compounded house edge, this ${count}-leg slip now behaves like a lottery ticket. Even great sports insight rarely overcomes odds this steep—if you want a realistic shot at winning, trimming back to 2–3 favorites makes a huge difference.`,
        nextLegNote
    };
}

// Build a higher-probability same-size parlay from the currently loaded matchup slate
export function buildSaferSlateParlay(slateGames = [], targetCount = 3, stake = 20, currentParlay = null) {
    if (!Array.isArray(slateGames) || slateGames.length < 2 || targetCount < 2) {
        return null;
    }

    // For each distinct matchup on the current slate, take the higher-probability side (favorite)
    const safestPerGame = slateGames.map(g => {
        const homeProb = getLegTrueProb(g.homeOdds);
        const awayProb = getLegTrueProb(g.awayOdds);
        if (homeProb >= awayProb) {
            return { label: `${g.homeTeam} ML`, odds: g.homeOdds, trueProb: homeProb };
        }
        return { label: `${g.awayTeam} ML`, odds: g.awayOdds, trueProb: awayProb };
    }).sort((a, b) => b.trueProb - a.trueProb);

    const usableCount = Math.min(targetCount, safestPerGame.length);
    const recommendedLegs = safestPerGame.slice(0, usableCount).map(x => ({ label: x.label, odds: x.odds }));
    const altParlay = calculateParlay(recommendedLegs, stake);

    const curProb = currentParlay?.trueFairProb || 0;
    const isShortenedBySlate = targetCount > safestPerGame.length;
    const isSignificantlySafer = curProb > 0 ? (altParlay.trueFairProb > curProb * 1.15) : true;
    const multiplierBetter = curProb > 0 ? (altParlay.trueFairProb / curProb) : 1;

    return {
        targetCount,
        usableCount,
        isShortenedBySlate,
        isSignificantlySafer,
        multiplierBetter,
        legs: recommendedLegs,
        parlay: altParlay
    };
}

export function buildRealityReport({ singleOdds, stake, legs, parlay }) {
    const singleProb = americanToImpliedProb(singleOdds);
    const singlePay = stake * americanToDecimal(singleOdds);
    const singleEdge = getLegSpectrumMeta(singleOdds);
    const comp = compareParlayVsStraight(legs, stake);
    const missOne = comp?.rows?.[1];

    return [
        'SPORTS ODDS-TO-REALITY & PARLAY LITERACY REPORT',
        '==================================================',
        `Single Line Inspected: ${formatAmerican(singleOdds)} (${singleEdge.tier} • ~${singleEdge.standaloneEdgePct.toFixed(1)}% edge)`,
        `  - Break-Even Win Rate Required: ${formatProbabilityPct(singleProb)} (${formatOneIn(singleProb)})`,
        `  - Payout on $${stake} Stake: $${singlePay.toFixed(2)}`,
        '',
        `PARLAY LAB (${parlay.count} / 25 LEGS):`,
        ...(legs.length
            ? [
                `  - Combined Odds: ${formatAmerican(parlay.combinedAmerican)} (${parlay.combinedDecimal.toFixed(2)}x)`,
                `  - Sportsbook Implied Chance: ${formatProbabilityPct(parlay.impliedProb)} (${formatOneIn(parlay.impliedProb)})`,
                `  - Estimated True Win Chance (After Vig): ${formatProbabilityPct(parlay.trueFairProb)} (${formatOneIn(parlay.trueFairProb)})`,
                `  - Compounded House Edge (Vig Erosion): ${parlay.vigLossPct.toFixed(1)}%`,
                ...(missOne ? [`  - Miss-Just-1-Leg Reality: Parlay pays $0.00 | Splitting $${stake} across ${legs.length} straight bets averages ${formatMoney(missOne.straightReturn)} (${missOne.straightNet >= 0 ? '+' : ''}${formatMoney(missOne.straightNet)} net)`] : []),
                `  - Reality Check Guidance: ${evaluateParlayStoppingPoint(parlay)?.title || 'Single pick'}`,
                `  - Closest Everyday / Lottery Equivalent: ${parlay.closestBenchmark.name}`,
                '',
                'LEGS INCLUDED (WITH HOUSE-EDGE CONTRIBUTION):',
                ...parlay.legBreakdowns.map((b, i) => `  ${i + 1}. ${b.label} (${formatAmerican(b.odds)}) — ${b.spectrum.tier} | Leg Edge ~${b.spectrum.standaloneEdgePct.toFixed(1)}% (+${b.marginalEdgeAddedPct.toFixed(1)}% compounded)`)
            ]
            : ['  - No parlay legs added yet.']),
        '',
        'DISCLAIMER: Hypothetical educational probability tool only — NOT betting, financial, or gambling advice.',
        'Sportsbook payouts are structured with a house edge and wins are less likely than they appear.',
        'Gambling problem? Free, confidential 24/7 help: Call/text 1-800-GAMBLER (1-800-426-2537) or chat at 1800gamblerchat.org.',
        '(cgibsonlab.com/projects/odds-reality-lab/)'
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
