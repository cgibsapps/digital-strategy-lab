/**
 * 5-Stage Upset Parlay Math Engine (v2.1)
 * - Exact 2-way & 3-way Hold Stripping
 * - Three Live Devig Models: Power Devig (FLB), Proportional Devig, and Additive Devig
 * - Sharp-Market Cross-Check + Line Movement (Morning Open vs Current) + CLV + Kelly Criterion
 * - Realistic Band-Calibrated Harmonic Mean "Sweet Spot" Parlay Scoring
 * - Correlated Game-Level Monte Carlo Simulator + Single-Night Play-Money Reality Simulator
 * - Live Cash-Out Fair Value & Single-Leg Cash Hedge Auditor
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

export function powerDevig(rawProbs) {
    const valid = rawProbs.map(p => Math.max(1e-6, Math.min(0.999999, p)));
    const total = valid.reduce((a, b) => a + b, 0);

    if (total <= 1.00001) {
        return { probs: valid.map(p => p / total), exponent: 1.0 };
    }

    let lo = 1.0;
    let hi = 6.0;
    for (let i = 0; i < 42; i++) {
        const mid = (lo + hi) * 0.5;
        let sum = 0;
        for (let j = 0; j < valid.length; j++) sum += Math.pow(valid[j], mid);
        if (sum > 1.0) lo = mid;
        else hi = mid;
    }

    const k = (lo + hi) * 0.5;
    const powered = valid.map(p => Math.pow(p, k));
    const pSum = powered.reduce((a, b) => a + b, 0);
    return { probs: powered.map(p => p / pSum), exponent: k };
}

/**
 * Additive Devig: subtracts an equal share of the overround from every outcome,
 * clamping safely above 0.001 and renormalizing. Penalizes longshots more than Proportional
 * devig, typically sitting between Proportional and Power Devig.
 */
export function additiveDevig(rawProbs) {
    const valid = rawProbs.map(p => Math.max(1e-6, Math.min(0.999999, p)));
    const total = valid.reduce((a, b) => a + b, 0);
    const over = total - 1.0;

    if (over <= 0) {
        return valid.map(p => p / total);
    }

    const share = over / valid.length;
    const adjusted = valid.map(p => Math.max(0.001, p - share));
    const sumAdj = adjusted.reduce((a, b) => a + b, 0);
    return adjusted.map(p => p / sumAdj);
}

/**
 * Fractional Kelly Criterion stake fraction for cash wagers.
 * Full Kelly: f* = (p * D - 1) / (D - 1). Returns 0 when edge <= 0.
 */
export function computeKellyFraction(trueProb, decOdds, kellyScale = 0.25) {
    const p = Number(trueProb);
    const d = Number(decOdds);
    const scale = Number.isFinite(Number(kellyScale)) ? Math.max(0, Number(kellyScale)) : 0.25;
    if (!Number.isFinite(p) || !Number.isFinite(d) || d <= 1.001) return 0;
    const fullKelly = (p * d - 1) / (d - 1);
    if (fullKelly <= 0) return 0;
    return Math.min(0.25, fullKelly * scale);
}

export function analyzeMarket(odds, isThreeWay = false) {
    const keys = isThreeWay && odds.draw !== null && odds.draw !== undefined
        ? ['away', 'home', 'draw']
        : ['away', 'home'];

    const rawList = keys.map(k => americanToImplied(odds[k]));
    const overround = rawList.reduce((a, b) => a + b, 0);
    const retention = 1 / overround;
    const hold = Math.max(0, 1 - retention);

    const propProbs = {};
    keys.forEach((k, idx) => { propProbs[k] = rawList[idx] / overround; });

    const { probs: powList, exponent } = powerDevig(rawList);
    const powerProbs = {};
    keys.forEach((k, idx) => { powerProbs[k] = powList[idx]; });

    const addList = additiveDevig(rawList);
    const additiveProbs = {};
    keys.forEach((k, idx) => { additiveProbs[k] = addList[idx]; });

    let vigGrade = 'GREAT';
    if (hold > 0.07) vigGrade = 'HIGH_VIG';
    else if (hold > 0.05) vigGrade = 'OK';

    return { keys, overround, retention, hold, vigGrade, propProbs, powerProbs, additiveProbs, powerExponent: exponent };
}

export function formatCompactAmerican(dec) {
    const d = Number(dec);
    if (!Number.isFinite(d) || d <= 1.0001) return '-10,000';
    if (d < 2.0) return formatAmerican(decimalToAmerican(d));
    const am = (d - 1) * 100;
    if (am >= 1e9) return `+${(am / 1e9).toFixed(2)}B`;
    if (am >= 1e6) return `+${(am / 1e6).toFixed(2)}M`;
    return `+${Math.round(am).toLocaleString('en-US')}`;
}

export function formatCompactMoney(val, decimals = 2) {
    const n = Number(val);
    if (!Number.isFinite(n)) return '$0.00';
    if (n >= 1e9) return `$${(n / 1e9).toFixed(2)}B`;
    if (n >= 1e6) return `$${(n / 1e6).toFixed(2)}M`;
    if (n >= 1e4) return `$${Math.round(n).toLocaleString('en-US')}`;
    return `$${n.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

export function formatOneInOdds(prob) {
    const p = Number(prob);
    if (!Number.isFinite(p) || p <= 0) return '∞';
    const inv = 1 / p;
    if (inv >= 1e9) return `${(inv / 1e9).toFixed(2)}B`;
    if (inv >= 1e6) return `${(inv / 1e6).toFixed(2)}M`;
    if (inv >= 1e4) return `${(inv / 1e3).toFixed(1)}K`;
    return Math.max(1, Math.round(inv)).toLocaleString('en-US');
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
    // Exact compounded hold thresholds for 7..25 legs (based on 4.3% great / 5.7% OK per leg)
    const [greatMax, okMax] = thresholds[legCount] || [
        1 - Math.pow(1 - 0.043, legCount),
        1 - Math.pow(1 - 0.057, legCount)
    ];
    if (combinedHold <= greatMax) return { code: 'GREAT', label: `GREAT (<=${(greatMax * 100).toFixed(1)}%)` };
    if (combinedHold <= okMax) return { code: 'OK', label: `OK (<=${(okMax * 100).toFixed(1)}%)` };
    return { code: 'HIGH_VIG', label: `HIGH VIG (>${(okMax * 100).toFixed(1)}%)` };
}

export function getEasternDateKey(input = new Date()) {
    try {
        const dt = input instanceof Date ? input : new Date(input);
        if (Number.isNaN(dt.getTime())) return '';
        const parts = new Intl.DateTimeFormat('en-CA', {
            timeZone: 'America/New_York',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        }).formatToParts(dt);
        const m = Object.fromEntries(parts.map(p => [p.type, p.value]));
        return `${m.year}-${m.month}-${m.day}`;
    } catch {
        return '';
    }
}

export function getEasternHour(input = new Date()) {
    try {
        const dt = input instanceof Date ? input : new Date(input);
        if (Number.isNaN(dt.getTime())) return 12;
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: 'America/New_York',
            hour: 'numeric',
            hourCycle: 'h23'
        }).formatToParts(dt);
        const raw = Number(parts.find(p => p.type === 'hour')?.value ?? 12);
        return Number.isFinite(raw) ? (raw % 24) : 12;
    } catch {
        return 12;
    }
}

export function classifyGameDate(isoString, now = new Date()) {
    const todayKey = getEasternDateKey(now);
    const tomorrowKey = getEasternDateKey(new Date(now.getTime() + 86400_000));
    const ms = Date.parse(isoString || '');
    const isStarted = Number.isFinite(ms) && ms <= now.getTime() - 60_000;
    const dateKey = Number.isFinite(ms) ? getEasternDateKey(new Date(ms)) : '';

    const isToday = Boolean(dateKey && todayKey && dateKey === todayKey);
    const isTomorrow = Boolean(dateKey && tomorrowKey && dateKey === tomorrowKey);
    const isFutureDay = Boolean(dateKey && todayKey && dateKey > todayKey);

    let dayTag = '';
    if (isToday) dayTag = 'TODAY';
    else if (isTomorrow) dayTag = 'TOMORROW';
    else if (Number.isFinite(ms)) {
        try {
            dayTag = new Intl.DateTimeFormat('en-US', {
                timeZone: 'America/New_York',
                weekday: 'short',
                month: 'numeric',
                day: 'numeric'
            }).format(new Date(ms)).toUpperCase();
        } catch {
            dayTag = dateKey;
        }
    }

    return { dateKey, todayKey, tomorrowKey, isStarted, isToday, isTomorrow, isFutureDay, dayTag };
}

/**
 * Filters a list of slate games by Eastern calendar date window ('all' | 'today' | 'future'),
 * always stripping games that have already tipped off so late-night browsing stays fresh.
 */
export function filterGamesByDateWindow(games, dateWindow = 'all', now = new Date()) {
    const list = Array.isArray(games) ? games : [];
    const todayKey = getEasternDateKey(now);
    const tomorrowKey = getEasternDateKey(new Date(now.getTime() + 86400_000));
    const currentEtHour = getEasternHour(now);

    const upcoming = [];
    let todayCount = 0;
    let futureCount = 0;

    for (const g of list) {
        const info = classifyGameDate(g.commenceTime, now);
        if (info.isStarted) continue;
        upcoming.push({ game: g, info });
        if (info.isToday) todayCount++;
        else if (info.isFutureDay) futureCount++;
    }

    let filtered;
    if (dateWindow === 'today') {
        filtered = upcoming.filter(x => x.info.isToday).map(x => x.game);
    } else if (dateWindow === 'future') {
        filtered = upcoming.filter(x => x.info.isFutureDay).map(x => x.game);
    } else {
        filtered = upcoming.map(x => x.game);
    }

    return {
        games: filtered,
        allCount: upcoming.length,
        todayCount,
        futureCount,
        todayKey,
        tomorrowKey,
        currentEtHour,
        isLateEvening: currentEtHour >= 19 // 7:00 PM EST or later
    };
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
            hourCycle: 'h23'
        }).formatToParts(dt);
        const raw = Number(parts.find(p => p.type === 'hour')?.value ?? 19);
        const h = Number.isFinite(raw) ? (raw % 24) : 19;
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

export function computeLineMovement(currentMl, morningMl) {
    if (morningMl === null || morningMl === undefined || !Number.isFinite(Number(morningMl))) {
        return { moved: false, direction: 'flat', deltaProb: 0, label: '' };
    }
    const cur = Math.round(Number(currentMl));
    const open = Math.round(Number(morningMl));
    if (cur === open) return { moved: false, direction: 'flat', deltaProb: 0, label: '' };

    const pCur = americanToImplied(cur);
    const pOpen = americanToImplied(open);
    const deltaProb = pCur - pOpen;

    if (Math.abs(deltaProb) < 0.008) {
        return { moved: false, direction: 'flat', deltaProb, label: '' };
    }

    const direction = deltaProb > 0 ? 'steam' : 'drift';
    const tagPrefix = direction === 'steam' ? 'STEAM' : 'DRIFT';
    return {
        moved: true,
        direction,
        morningMl: open,
        currentMl: cur,
        deltaProb,
        label: `${tagPrefix} ${formatAmerican(open)}→${formatAmerican(cur)}`
    };
}

export function computeClv(lockedMl, currentTrueProb, currentMl) {
    if (!Number.isFinite(lockedMl) || !Number.isFinite(currentTrueProb) || currentTrueProb <= 0) {
        return null;
    }
    const lockedDec = americanToDecimal(lockedMl);
    const evEdge = currentTrueProb * lockedDec - 1;
    const lockedImplied = americanToImplied(lockedMl);
    const probDelta = currentTrueProb - lockedImplied;
    return {
        evEdge,
        probDelta,
        lockedMl,
        currentMl: Number.isFinite(currentMl) ? currentMl : null,
        beatMarket: evEdge > 0.005
    };
}

function computeBalancedUpsetScore({ trueProb, metricRate, hold, sharpEdge, sharpAvailable, mode, isTrapLongshot, scoreWeights }) {
    const probNorm = Math.max(0, Math.min(1, trueProb / 0.36));
    const rateNorm = mode === 'bonus'
        ? Math.max(0, Math.min(1, (metricRate - 0.45) / 0.40))
        : Math.max(0, Math.min(1, (metricRate - 0.85) / 0.18));

    const balanceHarmonic = (probNorm + rateNorm) > 0
        ? (2 * probNorm * rateNorm) / (probNorm + rateNorm)
        : 0;

    const holdNorm = Math.max(0, Math.min(1, 1 - (hold - 0.035) / 0.05));
    const sharpNorm = sharpAvailable ? Math.max(0, Math.min(1, 0.5 + sharpEdge * 6.5)) : 0.5;

    const wBalRaw = Number(scoreWeights?.balance ?? 58);
    const wHoldRaw = Number(scoreWeights?.hold ?? 30);
    const wSharpRaw = Number(scoreWeights?.sharp ?? 12);
    const wSum = Math.max(1, wBalRaw + wHoldRaw + wSharpRaw);

    const wBal = wBalRaw / wSum;
    const wHold = wHoldRaw / wSum;
    const wSharp = wSharpRaw / wSum;

    let score = 100 * (wBal * balanceHarmonic + wHold * holdNorm + wSharp * sharpNorm);
    if (isTrapLongshot) score = Math.max(1, score - 60);
    return Number(Math.max(1, Math.min(99.9, score)).toFixed(1));
}

function pickMethodProb(market, method, sideKey) {
    if (!market) return null;
    if (method === 'proportional') return market.propProbs[sideKey];
    if (method === 'additive') return market.additiveProbs[sideKey];
    return market.powerProbs[sideKey];
}

export function evaluatePick(game, sideKey, options = {}) {
    const stake = Number(options.stake) > 0 ? Number(options.stake) : 0.09;
    const mode = options.mode === 'cash' ? 'cash' : 'bonus';
    const devigMethod = ['power', 'proportional', 'additive'].includes(options.devigMethod)
        ? options.devigMethod
        : 'power';
    const kellyScale = Number.isFinite(Number(options.kellyScale)) ? Number(options.kellyScale) : 0.25;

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
    const fdAdditiveProb = fdMarket.additiveProbs[sideKey];

    const sharpPowerProb = sharpMarket ? sharpMarket.powerProbs[sideKey] : null;
    const sharpMethodProb = sharpMarket ? pickMethodProb(sharpMarket, devigMethod, sideKey) : null;
    const fdMethodProb = pickMethodProb(fdMarket, devigMethod, sideKey);

    const trueProb = sharpMethodProb ?? fdMethodProb;
    const fairDecimal = 1 / Math.max(0.001, trueProb);
    const fairAmerican = decimalToAmerican(fairDecimal);

    const cashEvRatio = trueProb * dec;
    const sharpEdge = trueProb * dec - 1;
    const kellyFraction = computeKellyFraction(trueProb, dec, kellyScale);

    const netProfitMultiplier = dec - 1;
    const payout = mode === 'bonus' ? stake * netProfitMultiplier : stake * dec;
    const bonusConversion = trueProb * netProfitMultiplier;
    const metricRate = mode === 'bonus' ? bonusConversion : cashEvRatio;
    const expectedReturn = mode === 'bonus' ? trueProb * (stake * netProfitMultiplier) : trueProb * (stake * dec);

    // Trap detection always anchored to Power Devig so extreme blowouts stay safely flagged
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
    const dayInfo = classifyGameDate(game.commenceTime);
    const morningMl = game.morningOdds ? game.morningOdds[sideKey] : null;
    const lineMovement = computeLineMovement(ml, morningMl);
    const fdLink = game.links?.[sideKey] || game.links?.event || null;

    const upsetScore = computeBalancedUpsetScore({
        trueProb,
        metricRate,
        hold: fdMarket.hold,
        sharpEdge,
        sharpAvailable: sharpMethodProb !== null,
        mode,
        isTrapLongshot,
        scoreWeights: options.scoreWeights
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
        dayTag: dayInfo.dayTag,
        isTodayGame: dayInfo.isToday,
        isTomorrowGame: dayInfo.isTomorrow,
        isFutureDay: dayInfo.isFutureDay,
        isEarlyLock,
        isHome: sideKey === 'home',
        isDraw: sideKey === 'draw',
        isUnderdog,
        ml,
        oppMl,
        morningMl,
        lineMovement,
        fdLink,
        dec,
        devigMethod,
        sharpSource: game.sharpOdds?.source || null,
        sharpMl: game.sharpOdds ? Number(game.sharpOdds[sideKey]) : null,
        hold: fdMarket.hold,
        retention: fdMarket.retention,
        vigGrade: fdMarket.vigGrade,
        propProb,
        fdPowerProb,
        fdAdditiveProb,
        sharpPowerProb,
        trueProb,
        powerExponent: fdMarket.powerExponent,
        fairAmerican,
        sharpEdge,
        kellyFraction,
        payout,
        bonusConversion,
        cashEvRatio,
        metricRate,
        expectedReturn,
        isTrapLongshot,
        upsetScore
    };
}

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
    let hasLateLeg = false;
    let hasTrapLeg = false;

    for (const p of picks) {
        dec *= p.dec;
        trueProb *= p.trueProb;
        propProb *= p.propProb;
        retention *= p.retention;
        sportsSet.add(p.sport);
        if (p.isEarlyLock) hasEarlyLock = true;
        else hasLateLeg = true;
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
        isStaggeredSweat: hasEarlyLock && hasLateLeg,
        hasTrapLeg,
        sharpEdgeLegs,
        sweetSpotScore: 0
    };
}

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

    const baseTargetDec = { 2: 11, 3: 22, 4: 33, 5: 46, 6: 61 }[legCount] || 30;
    const targetDec = Math.max(4.5, baseTargetDec * Math.pow(1 / beta, 1.85));
    const logTarget = Math.log(targetDec);
    const b2 = beta * beta;

    return parlays.map(p => {
        const rp = pctRank(sortedProbs, p.trueProb);
        const ry = pctRank(sortedPays, p.payout);
        const denom = b2 * rp + ry;
        const harmonic = denom > 0 ? ((1 + b2) * rp * ry) / denom : 0;

        const logDist = Math.abs(Math.log(Math.max(1.5, p.dec)) - logTarget);
        const bandFit = Math.exp(-0.5 * Math.pow(logDist / 0.85, 2));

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

    const totalStake = parlays.reduce((s, p) => s + (Number(p.stake) || stake), 0);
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
    return {
        ticketCount: parlays.length,
        totalStake,
        expectedCash: exactEv,
        avgConversion: totalStake > 0 ? exactEv / totalStake : 0,
        hitAnyProb: hits / trials,
        beatStakeProb: beatStake / trials,
        avgWinWhenHit: hits > 0 ? simSum / hits : 0,
        maxPayout: maxTheoretical,
        p50: results[Math.floor(trials * 0.5)],
        p90: results[Math.floor(trials * 0.9)]
    };
}

/**
 * Single-Night Correlated Play-Money Reality Trial (for Tier 1 Novice Tutorial).
 * Resolves each unique underlying game once using its Power-Devig true probability,
 * then grades every ticket in the batch so beginners watch real variance unfold.
 */
export function runSingleNightTrial(parlays, stakePerTicket = 10) {
    const gameOutcomes = new Map();

    // Resolve each unique game once
    for (const p of parlays) {
        for (const leg of p.legs) {
            if (!gameOutcomes.has(leg.gameId)) {
                gameOutcomes.set(leg.gameId, {
                    sides: new Map(),
                    winner: null
                });
            }
            gameOutcomes.get(leg.gameId).sides.set(leg.sideKey, leg.trueProb);
        }
    }

    for (const [, g] of gameOutcomes.entries()) {
        const r = Math.random();
        let cursor = 0;
        let wonSide = null;
        for (const [sideKey, prob] of g.sides.entries()) {
            if (r >= cursor && r < cursor + prob) {
                wonSide = sideKey;
                break;
            }
            cursor += prob;
        }
        g.winner = wonSide;
    }

    let totalStaked = 0;
    let totalReturned = 0;
    let wins = 0;

    const ticketResults = parlays.map((p, idx) => {
        totalStaked += stakePerTicket;
        const legOutcomes = p.legs.map(l => {
            const won = gameOutcomes.get(l.gameId)?.winner === l.sideKey;
            return { teamName: l.teamName, ml: l.ml, sport: l.subLeague || l.sport, won };
        });
        const ticketWon = legOutcomes.every(lo => lo.won);
        const cashOut = ticketWon ? stakePerTicket * p.dec : 0;
        if (ticketWon) {
            wins++;
            totalReturned += cashOut;
        }
        return {
            index: idx + 1,
            americanOdds: p.americanOdds,
            trueProb: p.trueProb,
            potentialReturn: stakePerTicket * p.dec,
            won: ticketWon,
            returned: cashOut,
            legOutcomes
        };
    });

    return {
        totalStaked,
        totalReturned,
        netProfit: totalReturned - totalStaked,
        wins,
        losses: parlays.length - wins,
        ticketResults
    };
}

export function auditCashout(ticket, offerAmount, liveGamesById = new Map(), hedgeOppMlOverride = null) {
    const legs = ticket.legs || [];
    const lostLegs = legs.filter(l => l.status === 'loss');
    const wonLegs = legs.filter(l => l.status === 'win');
    const openLegs = legs.filter(l => l.status !== 'win' && l.status !== 'loss' && l.status !== 'push');

    const payout = Number(ticket.payout) || 0;
    const offer = Number(offerAmount);

    if (lostLegs.length > 0) {
        return {
            valid: false,
            verdict: 'DEAD',
            reason: 'At least one leg has already settled as a LOSS — ticket value is $0.00.',
            fairValue: 0,
            remainingProb: 0,
            haircut: 1,
            wonCount: wonLegs.length,
            openCount: openLegs.length
        };
    }

    if (openLegs.length === 0) {
        return {
            valid: true,
            verdict: 'WON',
            reason: 'All legs have settled WIN — full payout already locked!',
            fairValue: payout,
            remainingProb: 1,
            haircut: offer > 0 ? Math.max(0, 1 - offer / payout) : 0,
            wonCount: wonLegs.length,
            openCount: 0
        };
    }

    let remainingProb = 1;
    const openDetails = openLegs.map(leg => {
        const liveGame = liveGamesById.get(leg.gameId);
        let usedProb = Number(leg.lockedTrueProb) || americanToImplied(leg.lockedMl);
        let oppMl = Number(leg.lockedOppMl);
        let source = 'locked';

        if (liveGame && liveGame.odds && liveGame.odds[leg.sideKey] !== undefined) {
            const evalNow = evaluatePick(liveGame, leg.sideKey, { stake: ticket.stake, mode: ticket.mode });
            usedProb = evalNow.trueProb;
            oppMl = evalNow.oppMl;
            source = 'live';
        }
        remainingProb *= usedProb;
        return { leg, usedProb, oppMl, source };
    });

    const fairValue = payout * remainingProb;
    const hasOffer = Number.isFinite(offer) && offer > 0;
    const haircut = hasOffer && fairValue > 0 ? (1 - offer / fairValue) : null;

    let verdict = 'ENTER_OFFER';
    let tone = 'cyan';
    let advice = `True Remaining Fair Value across ${openLegs.length} open leg${openLegs.length > 1 ? 's' : ''} is ${formatMoney(fairValue)} (${formatPct(remainingProb)} remaining hit rate). Type FanDuel's cashout offer to measure their exact haircut.`;

    if (hasOffer) {
        if (haircut <= 0.08) {
            verdict = 'TAKE';
            tone = 'good';
            advice = `Fair cashout (only ${(Math.max(0, haircut) * 100).toFixed(1)}% below true value ${formatMoney(fairValue)}). Taking ${formatMoney(offer)} locks in clean cash with minimal tax.`;
        } else if (haircut <= 0.18) {
            verdict = 'SELECTIVE / PARTIAL';
            tone = 'warn';
            advice = `Moderate ${(haircut * 100).toFixed(1)}% FanDuel haircut vs. ${formatMoney(fairValue)} fair value. Reasonable to cash out a slice of similar tickets to lock risk-free profit while letting the rest ride.`;
        } else {
            verdict = 'RIDE IT OUT';
            tone = 'danger';
            advice = `Heavy ${(haircut * 100).toFixed(1)}% haircut! FanDuel is offering ${formatMoney(offer)} for a ticket truly worth ${formatMoney(fairValue)}. Mathematically, declining and riding beats selling this cheap.`;
        }
    }

    let hedge = null;
    if (openDetails.length === 1) {
        const finalLeg = openDetails[0];
        const oppMl = (hedgeOppMlOverride !== null && Number.isFinite(Number(hedgeOppMlOverride)) && Number(hedgeOppMlOverride) !== 0)
            ? Number(hedgeOppMlOverride)
            : finalLeg.oppMl;

        if (Number.isFinite(oppMl) && oppMl !== 0) {
            const oppDec = americanToDecimal(oppMl);
            const hedgeStake = payout / oppDec;
            const guaranteedNet = ticket.mode === 'bonus'
                ? (payout - hedgeStake)
                : (payout - hedgeStake - (Number(ticket.stake) || 0));
            const beatsCashoutBy = hasOffer ? (guaranteedNet - offer) : null;

            hedge = {
                oppTeam: finalLeg.leg.opponentName || 'Opposite Side',
                oppMl,
                hedgeStake,
                guaranteedNet,
                beatsCashoutBy
            };
        }
    }

    return {
        valid: true,
        verdict,
        tone,
        advice,
        payout,
        offer: hasOffer ? offer : null,
        fairValue,
        remainingProb,
        haircut,
        wonCount: wonLegs.length,
        openCount: openLegs.length,
        openDetails,
        hedge
    };
}
