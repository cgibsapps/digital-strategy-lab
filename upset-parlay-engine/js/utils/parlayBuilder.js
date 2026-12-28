/**
 * Balanced N-Leg Upset Parlay Builder, Staggered Sweat Preset,
 * Budget Slicer & Round-Robin Portfolio Builder, and Custom Matchup Sandbox (v2.0).
 */

import {
    evaluatePick,
    evaluateParlay,
    scoreParlaysWithSweetSpot
} from './mathEngine.js';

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

    if (sortBy === 'prob') return picks.sort((a, b) => b.trueProb - a.trueProb || b.upsetScore - a.upsetScore);
    if (sortBy === 'vig') return picks.sort((a, b) => a.hold - b.hold || b.upsetScore - a.upsetScore);
    if (sortBy === 'conv') return picks.sort((a, b) => b.metricRate - a.metricRate || a.hold - b.hold);
    return picks.sort((a, b) => b.upsetScore - a.upsetScore || a.hold - b.hold);
}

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

        if (includeStabilizers && fav.ml <= -105 && fav.ml >= -265 && !(excludeEarly && fav.isEarlyLock) && fav.hold <= maxSingleHold) {
            bucket.favs.push(fav);
        }
    }

    const pool = [];
    for (const [, bucket] of bySport.entries()) {
        const topDogs = bucket.dogs.sort((a, b) => b.upsetScore - a.upsetScore).slice(0, perSportDogs);
        const topFavs = bucket.favs.sort((a, b) => a.hold - b.hold || b.trueProb - a.trueProb).slice(0, perSportFavs);
        pool.push(...topDogs, ...topFavs);
    }

    return { pool, distinctSportsCount: bySport.size };
}

function buildConstrainedCombos(pool, k, {
    maxCombos = 3400,
    maxPerSport = 1,
    maxBigDogs = 1,
    initialBigDogs = 0,
    minUnderdogs = 0,
    initialUnderdogs = 0,
    requireStaggered = false,
    initialEarly = 0,
    initialLate = 0
} = {}) {
    const out = [];
    const current = [];
    const usedGames = new Set();
    const sportCounts = new Map();

    function backtrack(startIdx, bigDogCount, dogCount, earlyCount, lateCount) {
        if (out.length >= maxCombos) return;
        if (current.length === k) {
            if (dogCount < minUnderdogs) return;
            if (requireStaggered && (earlyCount < 1 || lateCount < 1)) return;
            out.push([...current]);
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
            const isEarly = item.isEarlyLock ? 1 : 0;
            const isLate = item.isEarlyLock ? 0 : 1;

            current.push(item);
            usedGames.add(item.gameId);
            sportCounts.set(item.sport, spCount + 1);

            backtrack(i + 1, bigDogCount + isBigDog, dogCount + isDog, earlyCount + isEarly, lateCount + isLate);

            current.pop();
            usedGames.delete(item.gameId);
            sportCounts.set(item.sport, spCount);
            if (out.length >= maxCombos) return;
        }
    }

    backtrack(0, initialBigDogs, initialUnderdogs, initialEarly, initialLate);
    return out;
}

/**
 * Module 02A: Single-Size Balanced Parlay Generator (2 to 6 legs) with Staggered Sweat support.
 */
export function generateBalancedParlays(games, options = {}) {
    const legCount = Math.max(2, Math.min(6, Number(options.legCount) || 3));
    const batchSize = Math.max(3, Math.min(40, Number(options.batchSize) || 10));
    const balanceBeta = Number(options.balanceBeta) > 0 ? Number(options.balanceBeta) : 1.0;
    const maxSingleHold = Number.isFinite(Number(options.maxSingleHold)) ? Number(options.maxSingleHold) : 0.065;
    const excludeTraps = options.excludeTraps !== false;
    const staggeredSweat = Boolean(options.staggeredSweat);
    const excludeEarly = staggeredSweat ? false : Boolean(options.excludeEarly);
    const crossSportOnly = options.crossSportOnly !== false;
    const includeStabilizers = options.includeStabilizers !== false;
    const maxBigDogs = Number.isFinite(Number(options.maxBigDogs)) ? Number(options.maxBigDogs) : 1;
    const maxExposure = Math.max(1, Number(options.maxExposure) || Math.ceil(batchSize * 0.45));
    const allowedSports = Array.isArray(options.allowedSports) && options.allowedSports.length
        ? new Set(options.allowedSports)
        : null;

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

    const uniqueGameCount = new Set(pool.map(p => p.gameId)).size;
    if (uniqueGameCount < legCount) {
        return {
            parlays: [],
            totalEvaluated: 0,
            poolSize: pool.length,
            note: `Only ${uniqueGameCount} eligible matchups pass your current filters, try raising Max Hold, enabling more sports, or lowering leg count.`
        };
    }

    const hasEarlyInPool = pool.some(p => p.isEarlyLock);
    const hasLateInPool = pool.some(p => !p.isEarlyLock);
    const canStagger = staggeredSweat && hasEarlyInPool && hasLateInPool;

    const maxPerSport = crossSportOnly
        ? Math.max(1, Math.ceil(legCount / Math.max(1, distinctSportsCount)))
        : legCount;

    const minUnderdogs = includeStabilizers ? Math.min(legCount, legCount >= 4 ? 2 : 1) : legCount;

    let rawCombos = buildConstrainedCombos(pool, legCount, {
        maxCombos: 3400,
        maxPerSport,
        maxBigDogs,
        minUnderdogs,
        requireStaggered: canStagger
    });

    let note = '';
    if (staggeredSweat && !canStagger) {
        note = 'Staggered Sweat requires both pre-4:00 PM EST and evening games on the active slate, showing standard balanced builds instead.';
    }

    if (rawCombos.length < Math.min(batchSize, 4)) {
        rawCombos = buildConstrainedCombos(pool, legCount, {
            maxCombos: 3400,
            maxPerSport: Math.max(maxPerSport, 2),
            maxBigDogs: Math.max(maxBigDogs + 1, 2),
            minUnderdogs: 1,
            requireStaggered: false
        });
        if (rawCombos.length > 0 && !note) {
            note = `Expanded pool constraints slightly to assemble ${legCount}-leg tickets across today's available games.`;
        }
    }

    const evaluated = rawCombos.map(combo => evaluateParlay(combo, options));
    const scored = scoreParlaysWithSweetSpot(evaluated, balanceBeta, legCount);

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

    if (!note && crossSportOnly && distinctSportsCount < legCount) {
        note = `${distinctSportsCount} sports active for a ${legCount}-leg build, capped at max ${maxPerSport} picks per sport for maximum spread.`;
    }

    return {
        parlays: selected,
        totalEvaluated: evaluated.length,
        poolSize: pool.length,
        maxPerSportApplied: maxPerSport,
        staggeredActive: canStagger,
        note
    };
}

/**
 * Module 02B: Multi-Tier Budget Slicer (e.g. split $10.64 at $0.09 = 118 slots across 2L / 3L / 4L
 * with a GLOBAL per-team exposure cap across the entire portfolio!).
 */
export function buildBudgetPortfolio(games, options = {}) {
    const budget = Math.max(0.09, Number(options.budget) || 5.00);
    const stake = Math.max(0.01, Number(options.stake) || 0.09);
    const totalSlots = Math.max(1, Math.min(120, Math.floor(budget / stake)));
    const leftover = Math.max(0, Number((budget - totalSlots * stake).toFixed(2)));

    const pct2 = Math.max(0, Number(options.pct2 ?? 45));
    const pct3 = Math.max(0, Number(options.pct3 ?? 35));
    const pct4 = Math.max(0, Number(options.pct4 ?? 20));
    const pctSum = Math.max(1, pct2 + pct3 + pct4);

    const target2 = Math.round(totalSlots * (pct2 / pctSum));
    const target3 = Math.round(totalSlots * (pct3 / pctSum));
    const target4 = Math.max(0, totalSlots - target2 - target3);

    const tiers = [
        { legs: 2, count: target2, label: '2-Leg Core' },
        { legs: 3, count: target3, label: '3-Leg Sweet Spot' },
        { legs: 4, count: target4, label: '4-Leg Upside' }
    ].filter(t => t.count > 0);

    // Global exposure cap scaled proportionally to total slots so no team dominates
    const globalMaxExposure = Math.max(2, Number(options.globalMaxExposure) || Math.ceil(totalSlots * 0.25));
    const globalGameCounts = new Map();
    const seenParlayIds = new Set();
    const combined = [];
    const tierSummary = [];

    for (const tier of tiers) {
        const res = generateBalancedParlays(games, {
            ...options,
            legCount: tier.legs,
            batchSize: Math.min(40, Math.max(tier.count * 3, 18)),
            maxExposure: globalMaxExposure
        });

        let pickedForTier = 0;
        for (const p of res.parlays) {
            if (pickedForTier >= tier.count) break;
            if (seenParlayIds.has(p.id)) continue;
            if (p.legs.some(l => (globalGameCounts.get(l.gameId) || 0) >= globalMaxExposure)) continue;

            combined.push({ ...p, tierLabel: tier.label });
            seenParlayIds.add(p.id);
            for (const l of p.legs) {
                globalGameCounts.set(l.gameId, (globalGameCounts.get(l.gameId) || 0) + 1);
            }
            pickedForTier++;
        }

        // Backfill tier if global cap was too strict for a small slate
        if (pickedForTier < tier.count) {
            for (const p of res.parlays) {
                if (pickedForTier >= tier.count) break;
                if (seenParlayIds.has(p.id)) continue;
                combined.push({ ...p, tierLabel: tier.label });
                seenParlayIds.add(p.id);
                for (const l of p.legs) {
                    globalGameCounts.set(l.gameId, (globalGameCounts.get(l.gameId) || 0) + 1);
                }
                pickedForTier++;
            }
        }

        tierSummary.push({ legs: tier.legs, label: tier.label, requested: tier.count, built: pickedForTier });
    }

    return {
        parlays: combined,
        totalSlotsRequested: totalSlots,
        totalBuilt: combined.length,
        totalStake: Number((combined.length * stake).toFixed(2)),
        leftover: Number((budget - combined.length * stake).toFixed(2)),
        plannedLeftover: leftover,
        tierSummary,
        globalMaxExposure
    };
}

/**
 * Module 02C: Round-Robin Builder (takes top N balanced upsets across distinct games/sports
 * and builds all By 2s or By 3s combinations!).
 */
export function buildRoundRobinPortfolio(games, options = {}) {
    const seedCount = Math.max(3, Math.min(8, Number(options.rrSeedCount) || 5));
    const rrBy = Math.max(2, Math.min(3, Number(options.rrBy) || 2));
    const maxSingleHold = Number.isFinite(Number(options.maxSingleHold)) ? Number(options.maxSingleHold) : 0.065;
    const allowedSports = Array.isArray(options.allowedSports) && options.allowedSports.length
        ? new Set(options.allowedSports)
        : null;

    let ranked = extractRankedUpsets(games, { ...options, sortBy: 'balanced' }).filter(p => {
        if (allowedSports && !allowedSports.has(p.sport)) return false;
        if (p.isTrapLongshot) return false;
        if (options.excludeEarly && p.isEarlyLock) return false;
        if (p.hold > maxSingleHold) return false;
        return true;
    });

    // Deduplicate to 1 pick per game, preferring spread across sports first
    const seenGames = new Set();
    ranked = ranked.filter(p => {
        if (seenGames.has(p.gameId)) return false;
        seenGames.add(p.gameId);
        return true;
    });

    // Round-robin seed selection: take #1 from each sport first, then fill remaining slots by highest score
    const seeds = [];
    const usedIds = new Set();
    const seenSports = new Set();
    for (const p of ranked) {
        if (seeds.length >= seedCount) break;
        if (!seenSports.has(p.sport)) {
            seeds.push(p);
            usedIds.add(p.pickId);
            seenSports.add(p.sport);
        }
    }
    for (const p of ranked) {
        if (seeds.length >= seedCount) break;
        if (!usedIds.has(p.pickId)) {
            seeds.push(p);
            usedIds.add(p.pickId);
        }
    }

    if (seeds.length < rrBy) {
        return { seeds, parlays: [], note: `Need at least ${rrBy} eligible upsets to generate a By ${rrBy}s round robin.` };
    }

    const combos = buildConstrainedCombos(seeds, rrBy, {
        maxCombos: 120,
        maxPerSport: rrBy,
        maxBigDogs: rrBy,
        minUnderdogs: 0
    });

    const evaluated = combos.map(c => evaluateParlay(c, options));
    const scored = scoreParlaysWithSweetSpot(evaluated, options.balanceBeta || 1.0, rrBy);

    return {
        seeds,
        parlays: scored.map(p => ({ ...p, tierLabel: `RR By ${rrBy}s` })),
        rrBy,
        note: ''
    };
}

/**
 * Module 03: Custom Matchup Sandbox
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
    const staggeredSweat = Boolean(options.staggeredSweat);
    const maxBigDogs = Number.isFinite(Number(options.maxBigDogs)) ? Number(options.maxBigDogs) : 1;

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

    const initialEarly = anchorPick.isEarlyLock ? 1 : 0;
    const initialLate = anchorPick.isEarlyLock ? 0 : 1;
    const canStagger = staggeredSweat && (
        (initialEarly >= 1 && otherSportPool.some(p => !p.isEarlyLock)) ||
        (initialLate >= 1 && otherSportPool.some(p => p.isEarlyLock))
    );

    let crossSportParlays = [];
    let sandboxNote = '';

    if (new Set(otherSportPool.map(p => p.gameId)).size >= neededPartners) {
        let partnerCombos = buildConstrainedCombos(otherSportPool, neededPartners, {
            maxCombos: 2600,
            maxPerSport: maxPerOtherSport,
            maxBigDogs: effectiveMaxBigDogs,
            initialBigDogs: anchorIsBigDog,
            minUnderdogs: 0,
            requireStaggered: canStagger,
            initialEarly,
            initialLate
        });

        if (partnerCombos.length === 0) {
            partnerCombos = buildConstrainedCombos(otherSportPool, neededPartners, {
                maxCombos: 2600,
                maxPerSport: Math.max(maxPerOtherSport, 2),
                maxBigDogs: effectiveMaxBigDogs + 1,
                initialBigDogs: anchorIsBigDog,
                minUnderdogs: 0,
                requireStaggered: false
            });
            sandboxNote = 'Relaxed partner constraints slightly based on active cross-sport games.';
        }

        const evaluated = partnerCombos.map(partners => evaluateParlay([anchorPick, ...partners], options));
        const scored = scoreParlaysWithSweetSpot(evaluated, balanceBeta, legCount);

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

    if (staggeredSweat && !canStagger && !sandboxNote) {
        sandboxNote = 'No opposite-window (pre-4PM vs evening) partner games available for Staggered Sweat right now.';
    } else if (enforceDistinctSports && otherSportsCount < neededPartners && !sandboxNote) {
        sandboxNote = `Only ${otherSportsCount} other sport${otherSportsCount === 1 ? '' : 's'} active today for ${neededPartners} partner slots, capped at max ${maxPerOtherSport} picks per sport.`;
    }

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

        let swappedTopParlay = null;
        if (crossSportParlays.length > 0) {
            const partnerLegs = crossSportParlays[0].legs.slice(1);
            swappedTopParlay = evaluateParlay([bestSameSport, ...partnerLegs], options);
        }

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
                ? `${bestSameSport.teamName} scores ${bestSameSport.upsetScore.toFixed(1)}/100 vs. ${anchorPick.upsetScore.toFixed(1)}/100 (+${scoreDelta.toFixed(1)} pts), moving hold from ${(anchorPick.hold * 100).toFixed(2)}% to ${(bestSameSport.hold * 100).toFixed(2)}% and true win prob from ${(anchorPick.trueProb * 100).toFixed(1)}% to ${(bestSameSport.trueProb * 100).toFixed(1)}%.`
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
