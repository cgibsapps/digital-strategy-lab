/**
 * 5-Stage Upset Parlay Math Engine (v1.1)
 * Stage 1: Exact 2-way & 3-way Overround / Hold calculation
 * Stage 2: Power Devigging (solves sum(p_i^k) = 1 via bisection to kill favorite-longshot bias)
 * Stage 3: Sharp-Market Cross-Check (Pinnacle / consensus true prob vs FanDuel payout)
 * Stage 4: Realistic Band-Calibrated Harmonic Mean "Sweet Spot" Parlay Scoring
 * Stage 5: Correlated Portfolio Monte Carlo Simulation (game-level simulation)
 */

export function americanToDecimal(ml) {
    const n = Number(ml);
    if (!Number.isFinite(n) || n === 0) return 2.0;
    return n < 0 ? 1 + (100 / Math.abs(n)) : 1 + (n / 100);
}

export function decimalToAmerican(dec) {
    const d = Number(dec);
    if (!Number.isFinite(d) || d <= 1.0001) return -10000;
    if (d >= 2.0) return Math.round((d - 1) * 100);
    return Math.round(-100 / (d - 1));
}

export function americanToImplied(ml) {
    const n = Number(ml);
    if (!Number.isFinite(n) || n === 0) return 0.5;
    return n < 0 ? Math.abs(n) / (Math.abs(n) + 100) : 100 / (n + 100);
}

export function formatAmerican(ml) {
    const n = Math.round(Number(ml));
    if (!Number.isFinite(n)) return 'N/A';
    return n > 0 ? `+${n.toLocaleString('en-US')}` : `${n.toLocaleString('en-US')}`;
}

export function formatMoney(val, decimals = 2) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '$0.00';
    return `$${n.toFixed(decimals)}`;
}

export function formatPct(val, decimals = 2) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '0.00%';
    return `${(n * 100).toFixed(decimals)}%`;
}

/**
 * Solves Power Devig: find k >= 1 such that sum(rawProb_i ^ k) = 1.
 * Accounts for favorite-longshot bias (longshots carry disproportionately higher vig).
 */
export function powerDevig(rawProbs) {
    const valid = rawProbs.map(p => Math.max(1e-6, Math.min(0.999999, p)));
    const total = valid.reduce((a, b) => a + b, 0);

    if (total <= 1.00001) {
        return {
            probs: valid.map(p => p / total),
            exponent: 1.0
        };
    }

    let lo = 1.0;
    let hi = 6.0;
    for (let i = 0; i < 42; i++) {
        const mid = (lo + hi) * 0.5;
        let sum = 0;
        for (let j = 0; j < valid.length; j++) {
            sum += Math.pow(valid[j], mid);
        }
        if (sum > 1.0) lo = mid;
        else hi = mid;
    }

    const k = (lo + hi) * 0.5;
    const powered = valid.map(p => Math.pow(p, k));
    const pSum = powered.reduce((a, b) => a + b, 0);
    return {
        probs: powered.map(p => p / pSum),
        exponent: k
    };
}

/**
 * Stage 1 & 2: Full 2-way or 3-way market analysis.
 */
export function analyzeMarket(odds, isThreeWay = false) {
    const keys = isThreeWay && odds.draw !== null && odds.draw !== undefined
        ? ['away', 'home', 'draw']
        : ['away', 'home'];

    const rawList = keys.map(k => americanToImplied(odds[k]));
    const overround = rawList.reduce((a, b) => a + b, 0);
    const retention = 1 / overround;
    const hold = Math.max(0, 1 - retention);

    const propProbs = {};
    keys.forEach((k, idx) => {
        propProbs[k] = rawList[idx] / overround;
    });

    const { probs: powList, exponent } = powerDevig(rawList);
    const powerProbs = {};
    keys.forEach((k, idx) => {
        powerProbs[k] = powList[idx];
    });

    let vigGrade = 'GREAT';
    if (hold > 0.07) vigGrade = 'HIGH_VIG';
    else if (hold > 0.05) vigGrade = 'OK';

    return {
        keys,
        overround,
        retention,
        hold,
        vigGrade,
        propProbs,
        powerProbs,
        powerExponent: exponent
    };
}

export function getLegVigGrade(legCount, combinedHold) {
    const thresholds = {
        1: [0.05, 0.07],
        2: [0.095, 0.13],
        3: [0.13, 0.17],
        4: [0.165, 0.20],
        5: [0.20, 0.24],
        6: [0.235, 0.28]
    };
    const [greatMax, okMax] = thresholds[legCount] || [legCount * 0.042, legCount * 0.055];
    if (combinedHold <= greatMax) {
        return { code: 'GREAT', label: `GREAT (<=${(greatMax * 100).toFixed(1)}%)` };
    }
    if (combinedHold <= okMax) {
        return { code: 'OK', label: `OK (<=${(okMax * 100).toFixed(1)}%)` };
    }
    return { code: 'HIGH_VIG', label: `HIGH VIG (>${(okMax * 100).toFixed(1)}%)` };
}

export function isBeforeFourPmEastern(isoString) {
    if (!isoString) return false;
    try {
        const dt = new Date(isoString);
        if (Number.isNaN(dt.getTime())) return false;
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/New_York',
            hour: 'numeric',
            minute: 'numeric',
            hour12: false
        }).formatToParts(dt);
        const h = Number(parts.find(p => p.type === 'hour')?.value ?? 19);
        return h >= 9 && h < 16;
    } catch {
        return false;
    }
}

export function formatEasternTime(isoString) {
    if (!isoString) return 'TBD';
    try {
        const dt = new Date(isoString);
        if (Number.isNaN(dt.getTime())) return 'TBD';
        return new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/New_York',
            weekday: 'short',
            hour: 'numeric',
            minute: '2-digit',
            timeZoneName: 'short'
        }).format(dt);
    } catch {
        return 'TBD';
    }
}

/**
 * Computes a transparent 0-100 Balanced Upset Score.
 * Balances realistic hit probability (live upset zone ~20%-42%), Bonus Bet / Cash EV efficiency,
 * tight sportsbook hold, and sharp-market edge—so high-vig longshots do not automatically beat
 * cleaner, more realistic upsets.
 */
function computeBalancedUpsetScore({ trueProb, metricRate, hold, sharpEdge, sharpAvailable, mode, isTrapLongshot }) {
    // 1. Realistic Hit Probability component (0..1): saturates around 36%+ win rate
    const probNorm = Math.max(0, Math.min(1, trueProb / 0.36));

    // 2. Return Rate component (0..1): Bonus Bet conversion (45%..85%) or Cash EV (85%..105%)
    const rateNorm = mode === 'bonus'
        ? Math.max(0, Math.min(1, (metricRate - 0.45) / 0.40))
        : Math.max(0, Math.min(1, (metricRate - 0.85) / 0.18));

    // Harmonic mean of Hit Probability & Return Rate -> peaks where BOTH are strong
    const balanceHarmonic = (probNorm + rateNorm) > 0
        ? (2 * probNorm * rateNorm) / (probNorm + rateNorm)
        : 0;

    // 3. Vig / Hold efficiency (0..1): <=3.5% hold = 1.0, 5.0% = 0.70, 6.5% = 0.40, >=8.5% = 0
    const holdNorm = Math.max(0, Math.min(1, 1 - (hold - 0.035) / 0.05));

    // 4. Sharp edge bonus/malus (0..1 centered at 0.5)
    const sharpNorm = sharpAvailable
        ? Math.max(0, Math.min(1, 0.5 + sharpEdge * 6.5))
        : 0.5;

    let score = 100 * (0.58 * balanceHarmonic + 0.30 * holdNorm + 0.12 * sharpNorm);

    if (isTrapLongshot) {
        score = Math.max(1, score - 60);
    }

    return Number(Math.max(1, Math.min(99.9, score)).toFixed(1));
}

/**
 * Evaluates a single pick (sideKey = 'away' | 'home' | 'draw') on a matchup.
 */
export function evaluatePick(game, sideKey, options = {}) {
    const stake = Number(options.stake) > 0 ? Number(options.stake) : 0.09;
    const mode = options.mode === 'cash' ? 'cash' : 'bonus';

    const fdMarket = analyzeMarket(game.odds, game.isThreeWay);
    const sharpMarket = game.sharpOdds ? analyzeMarket(game.sharpOdds, game.isThreeWay) : null;

    const ml = Number(game.odds[sideKey]);
    const dec = americanToDecimal(ml);

    let oppMl = null;
    if (game.isThreeWay) {
        const otherKeys = fdMarket.keys.filter(k => k !== sideKey);
        const oppImplied = otherKeys.reduce((s, k) => s + americanToImplied(game.odds[k]), 0);
        oppMl = oppImplied >= 0.5
            ? Math.round(-100 * oppImplied / Math.max(0.005, 1 - oppImplied))
            : Math.round(100 * (1 - oppImplied) / Math.max(0.005, oppImplied));
    } else {
        oppMl = Number(game.odds[sideKey === 'home' ? 'away' : 'home']);
    }

    const propProb = fdMarket.propProbs[sideKey];
    const fdPowerProb = fdMarket.powerProbs[sideKey];
    const sharpPowerProb = sharpMarket ? sharpMarket.powerProbs[sideKey] : null;
    const trueProb = sharpPowerProb ?? fdPowerProb;

    const fairDecimal = 1 / Math.max(0.001, trueProb);
    const fairAmerican = decimalToAmerican(fairDecimal);

    const cashEvRatio = trueProb * dec;
    const sharpEdge = sharpPowerProb !== null ? (sharpPowerProb * dec - 1) : (fdPowerProb * dec - 1);

    const netProfitMultiplier = dec - 1;
    const payout = mode === 'bonus' ? stake * netProfitMultiplier : stake * dec;
    const bonusConversion = trueProb * netProfitMultiplier;
    const metricRate = mode === 'bonus' ? bonusConversion : cashEvRatio;
    const expectedReturn = mode === 'bonus' ? trueProb * (stake * netProfitMultiplier) : trueProb * (stake * dec);

    const propVsPowerRatio = propProb / Math.max(0.0005, fdPowerProb);
    const isTrapLongshot = (ml >= 900 && propVsPowerRatio >= 1.35) || (fdMarket.powerExponent >= 1.25 && ml >= 750);

    const teamName = sideKey === 'draw'
        ? `${game.awayTeam} / ${game.homeTeam} Draw`
        : (sideKey === 'home' ? game.homeTeam : game.awayTeam);
    const opponentName = sideKey === 'draw'
        ? 'Either Team Wins'
        : (sideKey === 'home' ? game.awayTeam : game.homeTeam);

    const isUnderdog = sideKey === 'draw'
        ? ml >= 150
        : ml > Number(game.odds[sideKey === 'home' ? 'away' : 'home']);

    const isEarlyLock = isBeforeFourPmEastern(game.commenceTime);

    const upsetScore = computeBalancedUpsetScore({
        trueProb,
        metricRate,
        hold: fdMarket.hold,
        sharpEdge,
        sharpAvailable: sharpPowerProb !== null,
        mode,
        isTrapLongshot
    });

    return {
        pickId: `${game.id}::${sideKey}`,
        gameId: game.id,
        game,
        sport: game.sport,
        subLeague: game.subLeague || game.sport,
        isThreeWay: Boolean(game.isThreeWay),
        sideKey,
        teamName,
        opponentName,
        matchup: `${game.awayTeam} @ ${game.homeTeam}`,
        commenceTime: game.commenceTime,
        kickoffLabel: formatEasternTime(game.commenceTime),
        isEarlyLock,
        isHome: sideKey === 'home',
        isDraw: sideKey === 'draw',
        isUnderdog,
        ml,
        oppMl,
        dec,
        sharpSource: game.sharpOdds?.source || null,
        sharpMl: game.sharpOdds ? Number(game.sharpOdds[sideKey]) : null,
        hold: fdMarket.hold,
        retention: fdMarket.retention,
        vigGrade: fdMarket.vigGrade,
        propProb,
        fdPowerProb,
        sharpPowerProb,
        trueProb,
        powerExponent: fdMarket.powerExponent,
        fairAmerican,
        sharpEdge,
        payout,
        bonusConversion,
        cashEvRatio,
        metricRate,
        expectedReturn,
        isTrapLongshot,
        upsetScore
    };
}

/**
 * Evaluates an N-leg parlay (2 to 6 legs).
 */
export function evaluateParlay(picks, options = {}) {
    const stake = Number(options.stake) > 0 ? Number(options.stake) : 0.09;
    const mode = options.mode === 'cash' ? 'cash' : 'bonus';

    let dec = 1;
    let trueProb = 1;
    let propProb = 1;
    let retention = 1;
    let sharpEdgeLegs = 0;
    let bigDogCount = 0;

    const sportsSet = new Set();
    let hasEarlyLock = false;
    let hasTrapLeg = false;

    for (const p of picks) {
        dec *= p.dec;
        trueProb *= p.trueProb;
        propProb *= p.propProb;
        retention *= p.retention;
        sportsSet.add(p.sport);
        if (p.isEarlyLock) hasEarlyLock = true;
        if (p.isTrapLongshot) hasTrapLeg = true;
        if (p.sharpEdge > 0) sharpEdgeLegs++;
        if (p.ml >= 350) bigDogCount++;
    }

    const combinedHold = Math.max(0, 1 - retention);
    const vigBadge = getLegVigGrade(picks.length, combinedHold);
    const americanOdds = decimalToAmerican(dec);
    const payout = mode === 'bonus' ? stake * (dec - 1) : stake * dec;
    const bonusConversion = trueProb * (dec - 1);
    const cashEvRatio = trueProb * dec;
    const conversionRate = mode === 'bonus' ? bonusConversion : cashEvRatio;
    const expectedCash = trueProb * payout;

    return {
        id: picks.map(p => p.pickId).sort().join('|'),
        legs: picks,
        legCount: picks.length,
        sports: Array.from(sportsSet),
        sportDiversity: sportsSet.size,
        bigDogCount,
        dec,
        americanOdds,
        combinedHold,
        vigBadge,
        trueProb,
        propProb,
        payout,
        bonusConversion,
        cashEvRatio,
        conversionRate,
        expectedCash,
        hasEarlyLock,
        hasTrapLeg,
        sharpEdgeLegs,
        sweetSpotScore: 0
    };
}

/**
 * Stage 4: Realistic Band-Calibrated Harmonic Mean "Sweet Spot" Scorer.
 * Combines:
 *  - Generalized F-beta Harmonic Mean of Probability & Payout percentile ranks
 *  - Absolute Realistic Odds Target Window calibrated by leg count & beta
 *    (so an all-longshot pool never gets an inflated Sweet Spot score on +50,000 tickets!)
 *  - EV Conversion & Low-Hold reward
 */
export function scoreParlaysWithSweetSpot(parlays, beta = 1.0, legCount = 3) {
    if (!parlays.length) return [];
    const n = parlays.length;

    const sortedProbs = parlays.map(p => p.trueProb).sort((a, b) => a - b);
    const sortedPays = parlays.map(p => p.payout).sort((a, b) => a - b);

    function pctRank(sortedArr, val) {
        if (n <= 1) return 1.0;
        let lo = 0;
        let hi = n - 1;
        while (lo < hi) {
            const mid = (lo + hi) >> 1;
            if (sortedArr[mid] < val) lo = mid + 1;
            else hi = mid;
        }
        return (lo + 0.5) / n;
    }

    // Target realistic parlay decimal odds at balanced center (beta = 1.0)
    // 2L ~ +1,000 (dec 11), 3L ~ +2,100 (dec 22), 4L ~ +3,200 (dec 33), 5L ~ +4,500 (dec 46), 6L ~ +6,000 (dec 61)
    const baseTargetDec = { 2: 11, 3: 22, 4: 33, 5: 46, 6: 61 }[legCount] || 30;
    // Higher beta (safer hit prob) lowers target odds; lower beta (bigger payout) raises target odds
    const targetDec = Math.max(4.5, baseTargetDec * Math.pow(1 / beta, 1.85));
    const logTarget = Math.log(targetDec);
    const b2 = beta * beta;

    return parlays.map(p => {
        const rp = pctRank(sortedProbs, p.trueProb);
        const ry = pctRank(sortedPays, p.payout);
        const denom = b2 * rp + ry;
        const harmonic = denom > 0 ? ((1 + b2) * rp * ry) / denom : 0;

        // Smooth Gaussian fit around the realistic target decimal odds window
        const logDist = Math.abs(Math.log(Math.max(1.5, p.dec)) - logTarget);
        const bandFit = Math.exp(-0.5 * Math.pow(logDist / 0.85, 2));

        // Final Sweet Spot Score (0..1) blends realistic odds band fit + relative harmonic balance
        const calibratedSweetSpot = 0.55 * bandFit + 0.45 * harmonic;
        const qualityBoost = p.conversionRate * 0.14 - p.combinedHold * 0.08 + (p.sportDiversity / p.legCount) * 0.04;

        return {
            ...p,
            probPctRank: rp,
            payoutPctRank: ry,
            bandFit,
            sweetSpotScore: calibratedSweetSpot,
            compositeRankScore: calibratedSweetSpot + qualityBoost
        };
    }).sort((a, b) => b.compositeRankScore - a.compositeRankScore);
}

/**
 * Stage 5: Correlated Portfolio Monte Carlo Simulation.
 */
export function simulatePortfolio(parlays, stake = 0.09, trials = 4000) {
    if (!parlays.length) {
        return {
            ticketCount: 0,
            totalStake: 0,
            expectedCash: 0,
            avgConversion: 0,
            hitAnyProb: 0,
            beatStakeProb: 0,
            avgWinWhenHit: 0,
            maxPayout: 0,
            p50: 0,
            p90: 0
        };
    }

    const gameMap = new Map();
    for (const parlay of parlays) {
        for (const leg of parlay.legs) {
            if (!gameMap.has(leg.gameId)) {
                gameMap.set(leg.gameId, { gameId: leg.gameId, sides: new Map() });
            }
            gameMap.get(leg.gameId).sides.set(leg.sideKey, leg.trueProb);
        }
    }

    const gameList = Array.from(gameMap.values()).map(g => {
        const intervals = [];
        let cursor = 0;
        for (const [sideKey, prob] of g.sides.entries()) {
            intervals.push({ sideKey, lo: cursor, hi: cursor + prob });
            cursor += prob;
        }
        return { gameId: g.gameId, intervals };
    });

    const gameIdxById = new Map(gameList.map((g, idx) => [g.gameId, idx]));
    const encoded = parlays.map(p => ({
        payout: p.payout,
        reqs: p.legs.map(l => ({ gIdx: gameIdxById.get(l.gameId), sideKey: l.sideKey }))
    }));

    const totalStake = parlays.length * stake;
    const exactEv = parlays.reduce((s, p) => s + p.expectedCash, 0);
    const maxTheoretical = parlays.reduce((s, p) => s + p.payout, 0);

    const results = new Float64Array(trials);
    let hits = 0;
    let beatStake = 0;
    let simSum = 0;
    const winners = new Array(gameList.length);

    for (let t = 0; t < trials; t++) {
        for (let g = 0; g < gameList.length; g++) {
            const r = Math.random();
            let wonSide = null;
            const ivs = gameList[g].intervals;
            for (let k = 0; k < ivs.length; k++) {
                if (r >= ivs[k].lo && r < ivs[k].hi) {
                    wonSide = ivs[k].sideKey;
                    break;
                }
            }
            winners[g] = wonSide;
        }

        let trialCash = 0;
        for (let p = 0; p < encoded.length; p++) {
            const reqs = encoded[p].reqs;
            let allHit = true;
            for (let q = 0; q < reqs.length; q++) {
                if (winners[reqs[q].gIdx] !== reqs[q].sideKey) {
                    allHit = false;
                    break;
                }
            }
            if (allHit) trialCash += encoded[p].payout;
        }

        results[t] = trialCash;
        simSum += trialCash;
        if (trialCash > 0) hits++;
        if (trialCash >= totalStake) beatStake++;
    }

    results.sort();
    const hitAnyProb = hits / trials;
    const beatStakeProb = beatStake / trials;
    const avgWinWhenHit = hits > 0 ? simSum / hits : 0;

    return {
        ticketCount: parlays.length,
        totalStake,
        expectedCash: exactEv,
        avgConversion: totalStake > 0 ? exactEv / totalStake : 0,
        hitAnyProb,
        beatStakeProb,
        avgWinWhenHit,
        maxPayout: maxTheoretical,
        p50: results[Math.floor(trials * 0.5)],
        p90: results[Math.floor(trials * 0.9)]
    };
}
