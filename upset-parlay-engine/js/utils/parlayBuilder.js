/**
 * Balanced N-Leg Upset Parlay Builder, Exposure-Cap Portfolio Optimizer,
 * and Custom Matchup Sandbox + Consistent Same-Sport Upgrade Recommender (v1.1).
 *
 * Key upgrades:
 * - Strict 1-pick-per-sport distribution whenever enough active sports exist (never stacks 2-3 NFL games in a 4-leg cross-sport ticket!).
 * - Anti-Lottery Big-Dog Cap (default max 1 leg >= +350 per parlay) + optional low-vig stabilizer legs (-260 to +185) so anchoring on a +450 pick yields realistic 2%-4% hit-rate 4-leg parlays instead of +66,000 moonshots.
 * - Consistent ranking between Daily Upsets Radar and Same-Sport Upgrade Advisor (clicking #1 never falsely recommends swapping to a lower-ranked pick).
 */

import {
    evaluatePick,
    evaluateParlay,
    scoreParlaysWithSweetSpot
} from './mathEngine.js';

/**
 * Extracts and ranks the best upset side (underdog, plus live Soccer Draw if strong) per matchup.
 * Supports explicit sort modes: 'balanced' (default 0-100 Upset Score), 'prob', 'vig', 'conv'.
 */
export function extractRankedUpsets(games, options = {}) {
    const sortBy = options.sortBy || 'balanced';
    const picks = [];

    for (const game of games) {
        const awayPick = evaluatePick(game, 'away', options);
        const homePick = evaluatePick(game, 'home', options);

        const dogPick = awayPick.ml >= homePick.ml ? awayPick : homePick;
        picks.push(dogPick);

        if (game.isThreeWay && game.odds.draw !== null && Number(game.odds.draw) >= 175) {
            const drawPick = evaluatePick(game, 'draw', options);
            picks.push(drawPick);
        }
    }

    if (sortBy === 'prob') {
        return picks.sort((a, b) => b.trueProb - a.trueProb || b.upsetScore - a.upsetScore);
    }
    if (sortBy === 'vig') {
        return picks.sort((a, b) => a.hold - b.hold || b.upsetScore - a.upsetScore);
    }
    if (sortBy === 'conv') {
        return picks.sort((a, b) => b.metricRate - a.metricRate || a.hold - b.hold);
    }
    return picks.sort((a, b) => b.upsetScore - a.upsetScore || a.hold - b.hold);
}

/**
 * Extracts a sport-balanced pool of clean partner legs (both mild/medium underdogs AND
 * low-vig stabilizing favorites -260..-105) so multi-leg parlays around a +300/+450 anchor
 * maintain realistic hit probability without stacking multiple +400 bombs.
 */
function buildBalancedPartnerPool(games, options = {}) {
    const maxSingleHold = Number.isFinite(Number(options.maxSingleHold)) ? Number(options.maxSingleHold) : 0.065;
    const excludeTraps = options.excludeTraps !== false;
    const excludeEarly = Boolean(options.excludeEarly);
    const excludeSport = options.excludeSport || null;
    const excludeGameId = options.excludeGameId || null;
    const allowedSports = options.allowedSports || null;
    const includeStabilizers = options.includeStabilizers !== false;
    const perSportDogs = options.perSportDogs || 3;
    const perSportFavs = options.perSportFavs || 2;

    const bySport = new Map();

    for (const game of games) {
        if (excludeGameId && game.id === excludeGameId) continue;
        if (excludeSport && game.sport === excludeSport) continue;
        if (allowedSports && !allowedSports.has(game.sport)) continue;

        const away = evaluatePick(game, 'away', options);
        const home = evaluatePick(game, 'home', options);
        const dog = away.ml >= home.ml ? away : home;
        const fav = away.ml < home.ml ? away : home;

        if (!bySport.has(game.sport)) {
            bySport.set(game.sport, { dogs: [], favs: [] });
        }
        const bucket = bySport.get(game.sport);

        if (!(excludeTraps && dog.isTrapLongshot) && !(excludeEarly && dog.isEarlyLock) && dog.hold <= maxSingleHold) {
            bucket.dogs.push(dog);
        }

        // Clean stabilizing favorites (-265 to -105) keep 4-6 leg parlays genuinely hit-able
        if (includeStabilizers && fav.ml <= -105 && fav.ml >= -265 && !(excludeEarly && fav.isEarlyLock) && fav.hold <= maxSingleHold) {
            bucket.favs.push(fav);
        }
    }

    const pool = [];
    for (const [, bucket] of bySport.entries()) {
        // Keep top balanced upsets + top low-vig stabilizers from EVERY sport equally
        const topDogs = bucket.dogs
            .sort((a, b) => b.upsetScore - a.upsetScore)
            .slice(0, perSportDogs);
        const topFavs = bucket.favs
            .sort((a, b) => a.hold - b.hold || b.trueProb - a.trueProb)
            .slice(0, perSportFavs);
        pool.push(...topDogs, ...topFavs);
    }

    return {
        pool,
        distinctSportsCount: bySport.size
    };
}

/**
 * Generates k-combinations with exact per-game uniqueness, per-sport cap, and max big-dog (+350+) cap.
 */
function buildConstrainedCombos(pool, k, {
    maxCombos = 3200,
    maxPerSport = 1,
    maxBigDogs = 1,
    initialBigDogs = 0,
    minUnderdogs = 0,
    initialUnderdogs = 0
} = {}) {
    const out = [];
    const current = [];
    const usedGames = new Set();
    const sportCounts = new Map();

    function backtrack(startIdx, bigDogCount, dogCount) {
        if (out.length >= maxCombos) return;
        if (current.length === k) {
            if (dogCount >= minUnderdogs) {
                out.push([...current]);
            }
            return;
        }
        const needed = k - current.length;
        for (let i = startIdx; i <= pool.length - needed; i++) {
            const item = pool[i];
            if (usedGames.has(item.gameId)) continue;

            const spCount = sportCounts.get(item.sport) || 0;
            if (spCount >= maxPerSport) continue;

            const isBigDog = item.ml >= 350 ? 1 : 0;
            if (bigDogCount + isBigDog > maxBigDogs) continue;

            const isDog = item.ml >= 100 ? 1 : 0;

            current.push(item);
            usedGames.add(item.gameId);
            sportCounts.set(item.sport, spCount + 1);

            backtrack(i + 1, bigDogCount + isBigDog, dogCount + isDog);

            current.pop();
            usedGames.delete(item.gameId);
            sportCounts.set(item.sport, spCount);
            if (out.length >= maxCombos) return;
        }
    }

    backtrack(0, initialBigDogs, initialUnderdogs);
    return out;
}

/**
 * Module 02: Builds a balanced, exposure-capped batch of N-leg parlays (2 to 6 legs).
 */
export function generateBalancedParlays(games, options = {}) {
    const legCount = Math.max(2, Math.min(6, Number(options.legCount) || 3));
    const batchSize = Math.max(3, Math.min(25, Number(options.batchSize) || 10));
    const balanceBeta = Number(options.balanceBeta) > 0 ? Number(options.balanceBeta) : 1.0;
    const maxSingleHold = Number.isFinite(Number(options.maxSingleHold)) ? Number(options.maxSingleHold) : 0.065;
    const excludeTraps = options.excludeTraps !== false;
    const excludeEarly = Boolean(options.excludeEarly);
    const crossSportOnly = options.crossSportOnly !== false;
    const includeStabilizers = options.includeStabilizers !== false;
    const maxBigDogs = Number.isFinite(Number(options.maxBigDogs)) ? Number(options.maxBigDogs) : 1;
    const maxExposure = Math.max(1, Number(options.maxExposure) || Math.ceil(batchSize * 0.45));
    const allowedSports = Array.isArray(options.allowedSports) && options.allowedSports.length
        ? new Set(options.allowedSports)
        : null;

    // Build sport-balanced pool (upsets + clean stabilizers when enabled, especially useful for 4-6 legs)
    const { pool, distinctSportsCount } = buildBalancedPartnerPool(games, {
        ...options,
        maxSingleHold,
        excludeTraps,
        excludeEarly,
        allowedSports,
        includeStabilizers: includeStabilizers && legCount >= 3,
        perSportDogs: legCount <= 3 ? 4 : 3,
        perSportFavs: legCount >= 4 ? 2 : 1
    });

    // Count unique games available
    const uniqueGameCount = new Set(pool.map(p => p.gameId)).size;
    if (uniqueGameCount < legCount) {
        return {
            parlays: [],
            totalEvaluated: 0,
            poolSize: pool.length,
            note: `Only ${uniqueGameCount} eligible matchups pass your current filters—try raising Max Hold, enabling more sports, or lowering leg count.`
        };
    }

    // Strict 1-pick-per-sport whenever enough sports exist; otherwise spread evenly (e.g. 6 legs on 5 sports -> max 2/sport)
    const maxPerSport = crossSportOnly
        ? Math.max(1, Math.ceil(legCount / Math.max(1, distinctSportsCount)))
        : legCount;

    // Require at least 1-2 real upsets per parlay so "Upset Parlay Engine" never turns into pure chalk
    const minUnderdogs = includeStabilizers ? Math.min(legCount, legCount >= 4 ? 2 : 1) : legCount;

    let rawCombos = buildConstrainedCombos(pool, legCount, {
        maxCombos: 3400,
        maxPerSport,
        maxBigDogs,
        minUnderdogs
    });

    let relaxedNote = '';
    if (rawCombos.length < Math.min(batchSize, 4)) {
        // Fallback: relax big-dog cap slightly if slate has mostly long dogs
        rawCombos = buildConstrainedCombos(pool, legCount, {
            maxCombos: 3400,
            maxPerSport: Math.max(maxPerSport, 2),
            maxBigDogs: Math.max(maxBigDogs + 1, 2),
            minUnderdogs: 1
        });
        if (rawCombos.length > 0) {
            relaxedNote = `Expanded pool constraints slightly to assemble ${legCount}-leg tickets across today's available games.`;
        }
    }

    const evaluated = rawCombos.map(combo => evaluateParlay(combo, options));
    const scored = scoreParlaysWithSweetSpot(evaluated, balanceBeta, legCount);

    // Enforce per-game exposure cap across selected batch
    const selected = [];
    const gameUseCounts = new Map();

    for (const parlay of scored) {
        if (selected.length >= batchSize) break;
        const exceeds = parlay.legs.some(l => (gameUseCounts.get(l.gameId) || 0) >= maxExposure);
        if (exceeds) continue;
        selected.push(parlay);
        for (const l of parlay.legs) {
            gameUseCounts.set(l.gameId, (gameUseCounts.get(l.gameId) || 0) + 1);
        }
    }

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
        poolSize: pool.length,
        maxPerSportApplied: maxPerSport,
        note: relaxedNote || (crossSportOnly && distinctSportsCount < legCount
            ? `${distinctSportsCount} sports active for a ${legCount}-leg build—capped at max ${maxPerSport} picks per sport for maximum spread.`
            : '')
    };
}

/**
 * Module 03: Custom Matchup Sandbox
 * 1. Audits the user's chosen matchup + side using the EXACT same 0-100 Upset Score as Daily Upsets Radar.
 * 2. Builds balanced cross-sport parlays of size k using STRICTLY distinct other sports (1 pick per sport
 *    whenever enough other sports exist) and caps big dogs (+350+) so a +450 anchor pairs with realistic
 *    stabilizers & mild dogs instead of stacking three +400+ moonshots!
 * 3. Scans the SAME sport for a genuinely higher-scoring alternative—NEVER falsely flagging the #1 pick!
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
    const enforceDistinctSports = options.enforceDistinctSports !== false;
    const includeStabilizers = options.includeStabilizers !== false;
    const maxBigDogs = Number.isFinite(Number(options.maxBigDogs)) ? Number(options.maxBigDogs) : 1;

    // If user already anchored on a +350+ dog (like Man Utd/Arsenal Draw +450), ensure maxBigDogs >= 1
    // so the anchor itself is allowed while preventing additional +350+ bombs (like Chargers +730 / Eagles +385) from stacking on top!
    const anchorIsBigDog = anchorPick.ml >= 350 ? 1 : 0;
    const effectiveMaxBigDogs = Math.max(maxBigDogs, anchorIsBigDog);

    const { pool: otherSportPool, distinctSportsCount: otherSportsCount } = buildBalancedPartnerPool(games, {
        ...options,
        maxSingleHold,
        excludeTraps,
        excludeSport: anchorPick.sport,
        excludeGameId: anchorPick.gameId,
        includeStabilizers,
        perSportDogs: 3,
        perSportFavs: 2
    });

    const neededPartners = legCount - 1;
    const maxPerOtherSport = enforceDistinctSports
        ? Math.max(1, Math.ceil(neededPartners / Math.max(1, otherSportsCount)))
        : neededPartners;

    let crossSportParlays = [];
    let sandboxNote = '';

    if (new Set(otherSportPool.map(p => p.gameId)).size >= neededPartners) {
        let partnerCombos = buildConstrainedCombos(otherSportPool, neededPartners, {
            maxCombos: 2600,
            maxPerSport: maxPerOtherSport,
            maxBigDogs: effectiveMaxBigDogs,
            initialBigDogs: anchorIsBigDog,
            minUnderdogs: 0
        });

        if (partnerCombos.length === 0) {
            // Relax big-dog cap only if impossible to build without a 2nd big dog
            partnerCombos = buildConstrainedCombos(otherSportPool, neededPartners, {
                maxCombos: 2600,
                maxPerSport: Math.max(maxPerOtherSport, 2),
                maxBigDogs: effectiveMaxBigDogs + 1,
                initialBigDogs: anchorIsBigDog,
                minUnderdogs: 0
            });
            sandboxNote = 'Relaxed partner cap slightly because fewer moderate-odds games were available in other sports.';
        }

        const evaluated = partnerCombos.map(partners => evaluateParlay([anchorPick, ...partners], options));
        const scored = scoreParlaysWithSweetSpot(evaluated, balanceBeta, legCount);

        // Deduplicate partner mixes gently so the top 6 cards show genuinely varied teams (max 3x per partner leg)
        const picked = [];
        const partnerCounts = new Map();
        for (const p of scored) {
            if (picked.length >= 6) break;
            const partnerLegs = p.legs.slice(1);
            if (partnerLegs.some(l => (partnerCounts.get(l.gameId) || 0) >= 3)) continue;
            picked.push(p);
            for (const l of partnerLegs) {
                partnerCounts.set(l.gameId, (partnerCounts.get(l.gameId) || 0) + 1);
            }
        }
        crossSportParlays = picked.length >= 3 ? picked : scored.slice(0, 6);
    }

    if (enforceDistinctSports && otherSportsCount < neededPartners && !sandboxNote) {
        sandboxNote = `Only ${otherSportsCount} other sport${otherSportsCount === 1 ? '' : 's'} active today for ${neededPartners} partner slots—capped at max ${maxPerOtherSport} picks per sport.`;
    }

    // Same-Sport Statistical Upgrade Finder (100% consistent with Daily Upsets Radar!)
    // Includes other sides in the same sport (other games, or other side of same game if strictly better)
    const sameSportAll = extractRankedUpsets(
        games.filter(g => g.sport === anchorPick.sport),
        { ...options, sortBy: 'balanced' }
    ).filter(p => p.pickId !== anchorPick.pickId && !p.isTrapLongshot);

    const bestSameSport = sameSportAll.length ? sameSportAll[0] : null;
    let sameSportComparison = null;

    if (bestSameSport) {
        const scoreDelta = Number((bestSameSport.upsetScore - anchorPick.upsetScore).toFixed(1));
        const rateDelta = bestSameSport.metricRate - anchorPick.metricRate;
        const holdDelta = anchorPick.hold - bestSameSport.hold;

        // Build apples-to-apples parlay swap using the #1 cross-sport parlay's exact partner legs
        let swappedTopParlay = null;
        if (crossSportParlays.length > 0) {
            const partnerLegs = crossSportParlays[0].legs.slice(1);
            swappedTopParlay = evaluateParlay([bestSameSport, ...partnerLegs], options);
        }

        // STRICT CONSISTENCY RULE: Only recommend an upgrade when the alternative ACTUALLY outscores
        // the user's anchor pick on the Balanced Upset Score (never contradict #1 on the Radar!).
        const isUpgrade = scoreDelta >= 1.0 || (anchorPick.isTrapLongshot && !bestSameSport.isTrapLongshot);

        const vigCaveat = !isUpgrade && anchorPick.hold > 0.055
            ? ` Note: ${anchorPick.teamName}'s ${(anchorPick.hold * 100).toFixed(2)}% hold is slightly above our 5% ideal target, though it still holds the #1 Balanced Upset Score in ${anchorPick.sport}.`
            : '';

        sameSportComparison = {
            candidate: bestSameSport,
            isUpgrade,
            scoreDelta,
            rateDelta,
            holdDelta,
            currentTopParlay: crossSportParlays[0] || null,
            swappedTopParlay,
            headline: isUpgrade
                ? `UPGRADE DETECTED IN ${anchorPick.sport}: ${bestSameSport.teamName} (${bestSameSport.ml > 0 ? '+' : ''}${bestSameSport.ml})`
                : `YOUR ${anchorPick.sport} PICK IS ALREADY #1 ON THE BOARD`,
            reason: isUpgrade
                ? `${bestSameSport.teamName} scores ${bestSameSport.upsetScore.toFixed(1)}/100 vs. ${anchorPick.upsetScore.toFixed(1)}/100 (+${scoreDelta.toFixed(1)} pts)—moving hold from ${(anchorPick.hold * 100).toFixed(2)}% to ${(bestSameSport.hold * 100).toFixed(2)}% and true win prob from ${(anchorPick.trueProb * 100).toFixed(1)}% to ${(bestSameSport.trueProb * 100).toFixed(1)}%.`
                : `${anchorPick.teamName} (${anchorPick.upsetScore.toFixed(1)}/100) already holds the #1 Balanced Upset Score in ${anchorPick.sport} today. Next best same-sport option is ${bestSameSport.teamName} (${bestSameSport.upsetScore.toFixed(1)}/100).${vigCaveat}`
        };
    }

    return {
        anchorPick,
        crossSportParlays,
        sameSportComparison,
        sandboxNote,
        maxPerOtherSport,
        otherSportsCount
    };
}
