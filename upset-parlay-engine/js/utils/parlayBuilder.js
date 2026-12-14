/**
 * Balanced N-Leg Upset Parlay Builder, Exposure-Cap Portfolio Optimizer,
 * and Custom Matchup Sandbox + Same-Sport Upgrade Recommender.
 */

import {
    evaluatePick,
    evaluateParlay,
    scoreParlaysWithSweetSpot
} from './mathEngine.js';

/**
 * Extracts and ranks the best upset side (underdog, plus live Soccer Draw if strong) per matchup.
 */
export function extractRankedUpsets(games, options = {}) {
    const picks = [];

    for (const game of games) {
        const awayPick = evaluatePick(game, 'away', options);
        const homePick = evaluatePick(game, 'home', options);

        // Identify the primary underdog (higher American ML)
        const dogPick = awayPick.ml >= homePick.ml ? awayPick : homePick;
        picks.push(dogPick);

        // For 3-way soccer, also include the Draw as a distinct tactical upset candidate if +175 or longer
        if (game.isThreeWay && game.odds.draw !== null && Number(game.odds.draw) >= 175) {
            const drawPick = evaluatePick(game, 'draw', options);
            picks.push(drawPick);
        }
    }

    return picks.sort((a, b) => b.upsetScore - a.upsetScore);
}

/**
 * Generates k-combinations from candidate array up to a safe cap so 2..6 leg builds run in <30ms.
 */
function buildCombinations(pool, k, maxCombos, requireDistinctGames, requireCrossSport) {
    const out = [];
    const current = [];
    const usedGames = new Set();
    const usedSports = new Set();

    function backtrack(startIdx) {
        if (out.length >= maxCombos) return;
        if (current.length === k) {
            out.push([...current]);
            return;
        }
        const needed = k - current.length;
        for (let i = startIdx; i <= pool.length - needed; i++) {
            const item = pool[i];
            if (requireDistinctGames && usedGames.has(item.gameId)) continue;
            if (requireCrossSport && usedSports.has(item.sport)) continue;

            current.push(item);
            usedGames.add(item.gameId);
            if (requireCrossSport) usedSports.add(item.sport);

            backtrack(i + 1);

            current.pop();
            usedGames.delete(item.gameId);
            if (requireCrossSport) usedSports.delete(item.sport);
            if (out.length >= maxCombos) return;
        }
    }

    backtrack(0);
    return out;
}

/**
 * Builds a balanced, exposure-capped batch of N-leg parlays (2 to 6 legs).
 */
export function generateBalancedParlays(games, options = {}) {
    const legCount = Math.max(2, Math.min(6, Number(options.legCount) || 3));
    const batchSize = Math.max(3, Math.min(25, Number(options.batchSize) || 10));
    const balanceBeta = Number(options.balanceBeta) > 0 ? Number(options.balanceBeta) : 1.0;
    const minConversion = Number.isFinite(Number(options.minConversion)) ? Number(options.minConversion) : 0.75;
    const maxSingleHold = Number.isFinite(Number(options.maxSingleHold)) ? Number(options.maxSingleHold) : 0.065;
    const excludeTraps = options.excludeTraps !== false;
    const excludeEarly = Boolean(options.excludeEarly);
    const crossSportOnly = Boolean(options.crossSportOnly);
    const maxExposure = Math.max(1, Number(options.maxExposure) || Math.ceil(batchSize * 0.45));
    const allowedSports = Array.isArray(options.allowedSports) && options.allowedSports.length
        ? new Set(options.allowedSports)
        : null;

    // 1. Filter candidate pool
    let candidates = extractRankedUpsets(games, options).filter(p => {
        if (allowedSports && !allowedSports.has(p.sport)) return false;
        if (excludeTraps && p.isTrapLongshot) return false;
        if (excludeEarly && p.isEarlyLock) return false;
        if (p.hold > maxSingleHold) return false;
        return true;
    });

    // Keep one best side per game for parlay generation so same-game outcomes never clash
    const seenGames = new Set();
    candidates = candidates.filter(p => {
        if (seenGames.has(p.gameId)) return false;
        seenGames.add(p.gameId);
        return true;
    });

    // Cap candidate pool size gracefully by leg count to keep UI instant
    const poolLimitByLegs = { 2: 26, 3: 20, 4: 15, 5: 13, 6: 12 };
    const cappedPool = candidates.slice(0, poolLimitByLegs[legCount] || 14);

    if (cappedPool.length < legCount) {
        return {
            parlays: [],
            totalEvaluated: 0,
            poolSize: cappedPool.length,
            note: `Only ${cappedPool.length} eligible matchups pass your current filters—try raising Max Hold, enabling more sports, or lowering leg count.`
        };
    }

    // Only enforce strict distinct-sport-per-leg if enough distinct sports exist in pool
    const distinctSportsInPool = new Set(cappedPool.map(p => p.sport)).size;
    const strictCrossSport = crossSportOnly && distinctSportsInPool >= legCount;

    const rawCombos = buildCombinations(cappedPool, legCount, 2800, true, strictCrossSport);
    let evaluated = rawCombos.map(combo => evaluateParlay(combo, options));

    // Apply conversion floor (relaxing automatically if user picked an unreachable floor for 5-6 legs)
    let floorApplied = minConversion;
    let filtered = evaluated.filter(p => p.conversionRate >= floorApplied);
    let relaxedFloor = false;

    if (filtered.length < Math.min(batchSize, 4) && evaluated.length > 0) {
        relaxedFloor = true;
        filtered = evaluated.sort((a, b) => b.conversionRate - a.conversionRate).slice(0, Math.max(40, batchSize * 4));
    }

    const scored = scoreParlaysWithSweetSpot(filtered, balanceBeta);

    // Enforce exposure cap across selected batch so one late meltdown can't wipe out every ticket
    const selected = [];
    const teamUseCounts = new Map();

    for (const parlay of scored) {
        if (selected.length >= batchSize) break;
        const exceeds = parlay.legs.some(l => (teamUseCounts.get(l.gameId) || 0) >= maxExposure);
        if (exceeds) continue;
        selected.push(parlay);
        for (const l of parlay.legs) {
            teamUseCounts.set(l.gameId, (teamUseCounts.get(l.gameId) || 0) + 1);
        }
    }

    // If exposure cap was tight and we still have room, backfill remaining slots without duplicates
    if (selected.length < batchSize) {
        const pickedIds = new Set(selected.map(p => p.id));
        for (const parlay of scored) {
            if (selected.length >= batchSize) break;
            if (pickedIds.has(parlay.id)) continue;
            selected.push(parlay);
            pickedIds.add(parlay.id);
        }
    }

    return {
        parlays: selected,
        totalEvaluated: evaluated.length,
        poolSize: cappedPool.length,
        relaxedFloor,
        strictCrossSport,
        note: relaxedFloor
            ? `Relaxed EV floor automatically to surface the best available ${legCount}-leg builds from today's slate.`
            : ''
    };
}

/**
 * Custom Matchup Sandbox:
 * 1. Audits the user's chosen matchup + side.
 * 2. Builds top balanced cross-sport parlays of chosen size k using OTHER sports.
 * 3. Scans the SAME sport for a statistically stronger alternative pick and compares parlay EV side-by-side!
 */
export function analyzeCustomMatchup(games, gameId, sideKey, options = {}) {
    const targetGame = games.find(g => g.id === gameId) || games[0];
    if (!targetGame) return null;

    const validSide = (sideKey === 'draw' && !targetGame.isThreeWay) ? 'away' : sideKey;
    const anchorPick = evaluatePick(targetGame, validSide, options);

    const legCount = Math.max(2, Math.min(6, Number(options.legCount) || 3));
    const balanceBeta = Number(options.balanceBeta) > 0 ? Number(options.balanceBeta) : 1.0;
    const excludeTraps = options.excludeTraps !== false;
    const maxSingleHold = Number.isFinite(Number(options.maxSingleHold)) ? Number(options.maxSingleHold) : 0.068;

    // Cross-sport partner pool (strictly OTHER sports from the user's pick!)
    let otherSportPool = extractRankedUpsets(games, options).filter(p => {
        if (p.gameId === anchorPick.gameId) return false;
        if (p.sport === anchorPick.sport) return false;
        if (excludeTraps && p.isTrapLongshot) return false;
        if (p.hold > maxSingleHold) return false;
        return true;
    });

    // Deduplicate to 1 best side per game
    const seenOther = new Set();
    otherSportPool = otherSportPool.filter(p => {
        if (seenOther.has(p.gameId)) return false;
        seenOther.add(p.gameId);
        return true;
    }).slice(0, legCount <= 3 ? 18 : 13);

    const neededPartners = legCount - 1;
    let crossSportParlays = [];

    if (otherSportPool.length >= neededPartners) {
        const partnerCombos = buildCombinations(otherSportPool, neededPartners, 1800, true, false);
        const evaluated = partnerCombos.map(partners => evaluateParlay([anchorPick, ...partners], options));
        crossSportParlays = scoreParlaysWithSweetSpot(evaluated, balanceBeta).slice(0, 6);
    }

    // Same-Sport Statistical Upgrade Finder
    const sameSportCandidates = extractRankedUpsets(
        games.filter(g => g.sport === anchorPick.sport && g.id !== anchorPick.gameId),
        options
    ).filter(p => !p.isTrapLongshot && p.hold <= 0.075);

    const bestSameSport = sameSportCandidates.length ? sameSportCandidates[0] : null;
    let sameSportComparison = null;

    if (bestSameSport) {
        const anchorRate = anchorPick.metricRate;
        const altRate = bestSameSport.metricRate;
        const rateDelta = altRate - anchorRate;
        const holdDelta = anchorPick.hold - bestSameSport.hold; // positive = upgrade has lower vig

        // Build exact apples-to-apples parlay swap using the #1 cross-sport parlay's other legs!
        let swappedTopParlay = null;
        if (crossSportParlays.length > 0) {
            const partnerLegs = crossSportParlays[0].legs.slice(1);
            swappedTopParlay = evaluateParlay([bestSameSport, ...partnerLegs], options);
        }

        const isUpgrade = (bestSameSport.upsetScore > anchorPick.upsetScore + 0.008) || anchorPick.isTrapLongshot || anchorPick.hold > 0.06;

        sameSportComparison = {
            candidate: bestSameSport,
            isUpgrade,
            rateDelta,
            holdDelta,
            currentTopParlay: crossSportParlays[0] || null,
            swappedTopParlay,
            headline: isUpgrade
                ? `UPGRADE DETECTED IN ${anchorPick.sport}: ${bestSameSport.teamName} (${bestSameSport.ml > 0 ? '+' : ''}${bestSameSport.ml})`
                : `YOUR ${anchorPick.sport} PICK IS ALREADY #1 ON THE BOARD`,
            reason: isUpgrade
                ? `Swapping ${anchorPick.teamName} for ${bestSameSport.teamName} shifts single-leg hold from ${(anchorPick.hold * 100).toFixed(2)}% to ${(bestSameSport.hold * 100).toFixed(2)}% and moves Power-Devig return rate by ${rateDelta >= 0 ? '+' : ''}${(rateDelta * 100).toFixed(2)} percentage points.`
                : `${anchorPick.teamName} already posts the strongest vig-adjusted math profile in ${anchorPick.sport} today. Next best same-sport alternative is ${bestSameSport.teamName} (${(bestSameSport.metricRate * 100).toFixed(2)}% rate, ${(bestSameSport.hold * 100).toFixed(2)}% hold).`
        };
    }

    return {
        anchorPick,
        crossSportParlays,
        sameSportComparison
    };
}
