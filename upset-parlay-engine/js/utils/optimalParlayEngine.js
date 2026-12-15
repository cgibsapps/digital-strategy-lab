/**
 * Daily Optimal Parlay Engine (2 to 25 Legs) — 3 Modes (v2.3):
 *   1. most_probable     — Highest Hit Rate (cleanest favorites evenly across sports)
 *   2. balanced_overlap  — Sweet-Spot Overlap of Most Probable & Most Lucrative (log2-adaptive F_beta Harmonic Mean)
 *   3. most_lucrative    — Highest Clean Payout (highest-value non-trap underdogs evenly across sports)
 *
 * Includes contextual per-sport explanations, factual toss-up / not-guaranteed risk breakdowns,
 * and Same-Sport / Flip-Side / Other-Sport alternate leg options with zero duplicate games.
 */

import {
    evaluatePick,
    evaluateParlay,
    formatAmerican,
    formatPct,
    americanToImplied
} from './mathEngine.js';

export const FANDUEL_MAX_PAYOUT = 1_000_000;

function computeLucrativeScore(pick) {
    const logMult = Math.log(Math.max(1.05, pick.dec));
    const vigFactor = Math.max(0.4, 1 - Math.max(0, pick.hold - 0.04) * 5.0);
    const convFactor = Math.max(0.25, pick.bonusConversion);
    const sharpBoost = pick.sharpPowerProb !== null ? Math.max(-0.08, Math.min(0.15, pick.sharpEdge)) : 0;
    const trapPenalty = pick.isTrapLongshot ? 0.15 : 1.0;
    return logMult * convFactor * vigFactor * (1 + sharpBoost) * trapPenalty;
}

function computeProbableScore(pick) {
    return pick.trueProb - pick.hold * 0.22 + (pick.sharpPowerProb !== null ? Math.max(-0.02, Math.min(0.03, pick.sharpEdge * 0.25)) : 0);
}

/**
 * Smooth log2-adaptive F_beta Harmonic Mean of Probability & Payout scores.
 * Finds the true mathematical overlap between Most Probable and Most Lucrative:
 * - At 2-4 legs (beta ~1.0-1.3): targets competitive coin-flips & live mild dogs (-115 to +165).
 * - At 5-12 legs (beta ~1.45-1.9): blends tight favorites (-175 to -115) & value dogs (+100 to +140).
 * - At 15-25 legs (beta ~2.0-2.25): leans into strong low-vig favorites (-250 to -140) so 15-25L
 *   builds stay genuinely mid-range between Most Probable and Most Lucrative without exploding to trillions.
 */
function computeOverlapScore(pick, legCount = 5) {
    const beta = 1.0 + 0.34 * Math.log2(Math.max(2, legCount) / 2.0);
    const b2 = beta * beta;

    const probNorm = Math.max(0, Math.min(1, pick.trueProb / 0.72));
    const payNorm = Math.max(0, Math.min(1, Math.log(Math.max(1.02, pick.dec)) / Math.log(4.5)));

    // F_beta weighting probability MORE as beta increases: (1 + b^2)*P*Y / (P + b^2*Y)
    const denom = probNorm + b2 * payNorm;
    const harmonic = denom > 0 ? ((1 + b2) * probNorm * payNorm) / denom : 0;

    const vigFactor = Math.max(0.45, 1 - Math.max(0, pick.hold - 0.035) * 4.5);
    const sharpBoost = pick.sharpPowerProb !== null ? Math.max(-0.06, Math.min(0.12, pick.sharpEdge * 0.8)) : 0;
    // Penalize extreme -600+ chalk (adds near-zero payout) and trap blowouts
    const chalkPenalty = pick.dec < 1.18 ? 0.45 : 1.0;
    const trapPenalty = pick.isTrapLongshot ? 0.10 : 1.0;

    return harmonic * vigFactor * (1 + sharpBoost) * chalkPenalty * trapPenalty;
}

function pickBestSideForStrategy(game, strategy, evalOpts, legCount, allowTraps = false) {
    const sides = game.isThreeWay && game.odds.draw !== null && game.odds.draw !== undefined
        ? ['away', 'home', 'draw']
        : ['away', 'home'];

    const evaluated = sides.map(s => evaluatePick(game, s, evalOpts));

    if (strategy === 'most_probable') {
        evaluated.sort((a, b) => computeProbableScore(b) - computeProbableScore(a));
        return { pick: evaluated[0], allSides: evaluated };
    }

    const eligible = allowTraps ? evaluated : evaluated.filter(p => !p.isTrapLongshot);
    const pool = eligible.length ? eligible : evaluated;

    if (strategy === 'balanced_overlap') {
        pool.sort((a, b) => computeOverlapScore(b, legCount) - computeOverlapScore(a, legCount));
        return { pick: pool[0], allSides: evaluated };
    }

    // most_lucrative
    pool.sort((a, b) => computeLucrativeScore(b) - computeLucrativeScore(a));
    return { pick: pool[0], allSides: evaluated };
}

function parseRecordWinPct(recStr) {
    if (!recStr) return null;
    const parts = String(recStr).split('-').map(Number);
    if (parts.length < 2 || parts.some(Number.isNaN)) return null;
    const tot = parts.reduce((a, b) => a + b, 0);
    return tot > 0 ? parts[0] / tot : null;
}

export function buildSportContextExplanation(pick, sportStats, strategy, rankInSport, totalInSport, overlapScore100 = null) {
    const sentences = [];
    const sportName = pick.sport;

    if (strategy === 'most_probable') {
        const probDelta = (pick.trueProb - sportStats.avgProb) * 100;
        const holdDelta = (sportStats.avgHold - pick.hold) * 100;
        const probPhrase = Math.abs(probDelta) >= 0.5
            ? ` (${probDelta >= 0 ? '+' : ''}${probDelta.toFixed(1)} pts vs. ${sportName} slate avg ${formatPct(sportStats.avgProb, 1)})`
            : '';
        const holdPhrase = holdDelta >= 0.15
            ? ` and ${holdDelta.toFixed(1)} pts tighter hold than the ${sportName} average`
            : '';

        sentences.push(
            `Ranked #${rankInSport} of ${totalInSport} ${sportName} games for highest probability at ${formatPct(pick.trueProb, 1)} true win chance${probPhrase} with ${formatPct(pick.hold, 1)} FanDuel hold${holdPhrase}.`
        );
    } else if (strategy === 'balanced_overlap') {
        const scoreBit = overlapScore100 !== null ? ` (Overlap Score ${overlapScore100.toFixed(0)}/100)` : '';
        const rolePhrase = pick.ml < 0
            ? `a strong ${formatAmerican(pick.ml)} (${pick.dec.toFixed(2)}x) price that keeps probability high while still contributing meaningful payout`
            : `a competitive ${formatAmerican(pick.ml)} (${pick.dec.toFixed(2)}x) price that boosts payout without dropping into lottery-ticket odds`;
        sentences.push(
            `Ranked #${rankInSport} of ${totalInSport} ${sportName} games for Probable × Lucrative overlap${scoreBit}: ${rolePhrase} at ${formatPct(pick.trueProb, 1)} true win chance, ${formatPct(pick.hold, 1)} FanDuel hold, and ${formatPct(pick.bonusConversion, 1)} Bonus Bet conversion.`
        );
    } else {
        const payMult = pick.dec.toFixed(2);
        const vigNote = pick.hold <= 0.048
            ? `an ultra-tight ${formatPct(pick.hold, 1)} FanDuel hold`
            : `a ${formatPct(pick.hold, 1)} FanDuel hold`;
        sentences.push(
            `Ranked #${rankInSport} of ${totalInSport} ${sportName} games for clean payout value at ${formatAmerican(pick.ml)} (${payMult}x multiplier) with ${vigNote} and ${formatPct(pick.bonusConversion, 1)} Bonus Bet conversion${pick.isTrapLongshot ? ' (trap override enabled)' : ' — passing the Power-Devig trap filter'}.`
        );
    }

    const contextBits = [];
    const teamStats = pick.isHome ? pick.game.homeStats : (pick.isDraw ? null : pick.game.awayStats);
    if (teamStats?.record) {
        const venueSplit = pick.isHome
            ? (teamStats.homeRecord ? `, Home ${teamStats.homeRecord}` : '')
            : (teamStats.awayRecord ? `, Road ${teamStats.awayRecord}` : '');
        const formExtra = [
            teamStats.lastFiveForm ? `L5 ${teamStats.lastFiveForm}` : (teamStats.lastTen ? `L10 ${teamStats.lastTen}` : ''),
            teamStats.streak ? `Streak ${teamStats.streak}` : '',
            (teamStats.diff !== null && teamStats.diff !== undefined && teamStats.diff !== '')
                ? `Diff ${Number(teamStats.diff) > 0 ? `+${teamStats.diff}` : teamStats.diff}`
                : ''
        ].filter(Boolean).join(', ');
        contextBits.push(`${pick.teamName} enters ${teamStats.record}${venueSplit}${formExtra ? ` (${formExtra})` : ''}`);
    }

    if (pick.sharpPowerProb !== null && pick.sharpEdge >= 0.005) {
        contextBits.push(`FanDuel beats ${pick.sharpSource}'s fair line (${formatAmerican(pick.fairAmerican)}) by +${(pick.sharpEdge * 100).toFixed(1)}%`);
    } else if (pick.lineMovement?.moved && pick.lineMovement.direction === 'steam') {
        contextBits.push(`steamed from morning open (${pick.lineMovement.label})`);
    }

    if (contextBits.length) {
        sentences.push(`${contextBits.join('; ')}.`);
    }

    return sentences.join(' ');
}

export function buildTossUpAnalysis(pick, cachedIntel = null) {
    const loseProb = Math.max(0.001, 1 - pick.trueProb);
    const outOfTenFail = (loseProb * 10).toFixed(1);
    const oneInFail = Math.max(1, Math.round(1 / loseProb));

    let badge = 'LIVE UPSET RISK';
    let tone = 'warn';
    if (pick.trueProb >= 0.42 && pick.trueProb <= 0.58) {
        badge = 'TOSS-UP (COIN FLIP)';
        tone = 'danger';
    } else if (pick.trueProb < 0.42) {
        badge = 'HIGH VARIANCE UPSET';
        tone = 'danger';
    } else if (pick.trueProb > 0.72) {
        badge = 'FAVORITE — NOT A LOCK';
        tone = 'cyan';
    }

    const risks = [];

    if (pick.trueProb >= 0.42 && pick.trueProb <= 0.58) {
        risks.push(`Near coin-flip market (${formatPct(pick.trueProb, 1)} win vs. ${formatPct(loseProb, 1)} fail) — functionally a toss-up where one late possession or bounce decides the ticket.`);
    } else if (pick.trueProb < 0.42) {
        risks.push(`Expected to lose ${formatPct(loseProb, 1)} of the time (~${outOfTenFail} out of 10 games); big payout comes directly from high miss risk.`);
    } else {
        risks.push(`Still loses ${formatPct(loseProb, 1)} of the time (~1 out of every ${oneInFail} games) — heavy favorites routinely bust multi-leg parlays.`);
    }

    if (pick.isThreeWay && !pick.isDraw && pick.game.odds?.draw !== null) {
        const drawProb = americanToImplied(pick.game.odds.draw);
        risks.push(`3-Way Soccer danger: a 90-minute draw (${formatAmerican(pick.game.odds.draw)}, ~${formatPct(drawProb, 1)} implied) ALSO grades this leg as a loss.`);
    } else if (pick.isDraw) {
        risks.push(`Any late stoppage-time goal by either club breaks the tie and kills this draw leg.`);
    }

    const teamStats = pick.isHome ? pick.game.homeStats : (pick.isDraw ? null : pick.game.awayStats);
    const oppStats = pick.isHome ? pick.game.awayStats : (pick.isDraw ? null : pick.game.homeStats);

    if (!pick.isHome && !pick.isDraw) {
        const roadBit = teamStats?.awayRecord ? ` (Road ${teamStats.awayRecord})` : '';
        const oppHomeBit = oppStats?.homeRecord ? ` vs. opponent Home ${oppStats.homeRecord}` : '';
        risks.push(`Road game vulnerability: ${pick.teamName} plays away from home${roadBit}${oppHomeBit}.`);
    }

    if (oppStats) {
        const oppFlags = [];
        if (oppStats.streak && /^W[2-9]|^W1\d/.test(oppStats.streak)) oppFlags.push(`${oppStats.streak} win streak`);
        const oppL10 = parseRecordWinPct(oppStats.lastTen);
        if (oppL10 !== null && oppL10 >= 0.6) oppFlags.push(`L10 ${oppStats.lastTen}`);
        if (oppStats.diff !== null && oppStats.diff !== undefined && Number(oppStats.diff) > 0) {
            oppFlags.push(`+${oppStats.diff} season diff`);
        }
        if (oppFlags.length) {
            risks.push(`Opponent form danger: ${pick.opponentName} brings ${oppFlags.join(', ')} into this matchup.`);
        }
    }

    if (teamStats) {
        const ownFlags = [];
        if (teamStats.streak && /^L[2-9]|^L1\d/.test(teamStats.streak)) ownFlags.push(`${teamStats.streak} losing skid`);
        if (teamStats.diff !== null && teamStats.diff !== undefined && Number(teamStats.diff) < 0) {
            ownFlags.push(`${teamStats.diff} negative season margin`);
        }
        if (ownFlags.length) {
            risks.push(`Recent team concern: ${pick.teamName} carries a ${ownFlags.join(' and ')}.`);
        }
    }

    if (pick.lineMovement?.moved && pick.lineMovement.direction === 'drift') {
        risks.push(`Market drifted against this side since morning open (${pick.lineMovement.label}).`);
    } else if (pick.sharpPowerProb !== null && pick.sharpEdge <= -0.03) {
        risks.push(`Pricing caution: sharp consensus (${pick.sharpSource}) prices this pick ${Math.abs(pick.sharpEdge * 100).toFixed(1)}% worse than break-even.`);
    }

    if (cachedIntel && !cachedIntel.error) {
        const sideObj = pick.isHome ? cachedIntel.home : (pick.isDraw ? null : cachedIntel.away);
        if (sideObj?.rest?.isBackToBack) {
            risks.push(`Schedule fatigue (ESPN): ${pick.teamName} is on a Back-to-Back (0 days rest).`);
        }
        if (Array.isArray(sideObj?.injuries) && sideObj.injuries.length > 0) {
            const topInj = sideObj.injuries.slice(0, 2).map(i => `${i.name} (${i.status})`).join(', ');
            risks.push(`Active injuries (ESPN): ${topInj}${sideObj.injuries.length > 2 ? ` +${sideObj.injuries.length - 2} more` : ''}.`);
        }
        if (cachedIntel.weather?.isChaos) {
            risks.push(`Weather variance (ESPN): ${cachedIntel.weather.summary} increases unpredictable bounces.`);
        }
    }

    return {
        badge,
        tone,
        loseProb,
        headline: risks[0] || `Fails ${formatPct(loseProb, 1)} of the time.`,
        bullets: risks.slice(0, 4)
    };
}

export function buildDailyOptimalParlay(games, options = {}) {
    const validStrategies = new Set(['most_probable', 'balanced_overlap', 'most_lucrative']);
    const strategy = validStrategies.has(options.strategy) ? options.strategy : 'balanced_overlap';
    const requestedLegs = Math.max(2, Math.min(25, Math.round(Number(options.legCount) || 5)));
    const stake = Number(options.stake) > 0 ? Number(options.stake) : 0.09;
    const mode = options.mode === 'cash' ? 'cash' : 'bonus';
    const excludeEarly = Boolean(options.excludeEarly);
    const allowTraps = Boolean(options.allowTraps);
    const maxSingleHold = Number.isFinite(Number(options.maxSingleHold)) ? Number(options.maxSingleHold) : 0.085;
    const allowedSports = Array.isArray(options.allowedSports) && options.allowedSports.length
        ? new Set(options.allowedSports)
        : null;
    const excludedGameIds = new Set(Array.isArray(options.excludedGameIds) ? options.excludedGameIds : []);
    const slotOverrides = options.slotOverrides && typeof options.slotOverrides === 'object'
        ? options.slotOverrides
        : {};
    const intelLookup = typeof options.getCachedIntel === 'function' ? options.getCachedIntel : () => null;

    const evalOpts = {
        stake,
        mode,
        devigMethod: options.devigMethod || 'power',
        kellyScale: options.kellyScale ?? 0.25,
        scoreWeights: options.scoreWeights
    };

    const allGameRecords = [];
    const bySport = new Map();

    for (const game of games) {
        if (allowedSports && !allowedSports.has(game.sport)) continue;
        if (excludedGameIds.has(game.id)) continue;

        const { pick, allSides } = pickBestSideForStrategy(game, strategy, evalOpts, requestedLegs, allowTraps);
        if (!pick) continue;
        if (excludeEarly && pick.isEarlyLock) continue;
        if (pick.hold > maxSingleHold) continue;
        if (strategy !== 'most_probable' && !allowTraps && pick.isTrapLongshot) continue;

        const overlapRaw = computeOverlapScore(pick, requestedLegs);
        const rankScore = strategy === 'most_probable'
            ? computeProbableScore(pick)
            : (strategy === 'balanced_overlap' ? overlapRaw : computeLucrativeScore(pick));

        const rec = {
            game,
            pick,
            allSides,
            rankScore,
            overlapScore100: Math.min(99, Math.max(1, overlapRaw * 125))
        };
        allGameRecords.push(rec);

        if (!bySport.has(game.sport)) bySport.set(game.sport, []);
        bySport.get(game.sport).push(rec);
    }

    const sportStatsMap = new Map();
    for (const [sport, list] of bySport.entries()) {
        list.sort((a, b) => b.rankScore - a.rankScore);
        const avgProb = list.reduce((s, r) => s + r.pick.trueProb, 0) / list.length;
        const avgHold = list.reduce((s, r) => s + r.pick.hold, 0) / list.length;
        const avgDec = list.reduce((s, r) => s + r.pick.dec, 0) / list.length;
        sportStatsMap.set(sport, { count: list.length, avgProb, avgHold, avgDec });
        list.forEach((r, idx) => {
            r.rankInSport = idx + 1;
            r.totalInSport = list.length;
            r.sportStats = sportStatsMap.get(sport);
        });
    }

    const orderedSports = Array.from(bySport.keys()).sort((a, b) => {
        const topA = bySport.get(a)[0]?.rankScore ?? -1;
        const topB = bySport.get(b)[0]?.rankScore ?? -1;
        return topB - topA;
    });

    const autoSelected = [];
    const cursors = new Map(orderedSports.map(sp => [sp, 0]));
    const maxPossible = allGameRecords.length;
    const effectiveTarget = Math.min(requestedLegs, maxPossible);

    let safety = 0;
    while (autoSelected.length < effectiveTarget && safety < 500) {
        safety++;
        let addedThisPass = false;
        for (const sp of orderedSports) {
            if (autoSelected.length >= effectiveTarget) break;
            const bucket = bySport.get(sp);
            const c = cursors.get(sp);
            if (c < bucket.length) {
                autoSelected.push(bucket[c]);
                cursors.set(sp, c + 1);
                addedThisPass = true;
            }
        }
        if (!addedThisPass) break;
    }

    const gameRecordById = new Map(allGameRecords.map(r => [r.game.id, r]));
    const finalSlots = new Array(autoSelected.length).fill(null);
    const usedGameIds = new Set();

    for (let i = 0; i < autoSelected.length; i++) {
        const ov = slotOverrides[i];
        if (!ov || !ov.gameId || usedGameIds.has(ov.gameId)) continue;
        const baseRec = gameRecordById.get(ov.gameId);
        if (!baseRec) continue;

        const chosenSide = (ov.sideKey === 'draw' && !baseRec.game.isThreeWay) ? baseRec.pick.sideKey : (ov.sideKey || baseRec.pick.sideKey);
        const ovPick = baseRec.allSides.find(s => s.sideKey === chosenSide) || evaluatePick(baseRec.game, chosenSide, evalOpts);
        finalSlots[i] = {
            ...baseRec,
            pick: ovPick,
            overlapScore100: Math.min(99, Math.max(1, computeOverlapScore(ovPick, requestedLegs) * 125)),
            isManualSwap: true
        };
        usedGameIds.add(ov.gameId);
    }

    const fallbackQueue = [...autoSelected, ...allGameRecords];
    for (let i = 0; i < autoSelected.length; i++) {
        if (finalSlots[i]) continue;
        const candidate = autoSelected[i];
        if (!usedGameIds.has(candidate.game.id)) {
            finalSlots[i] = { ...candidate, isManualSwap: false };
            usedGameIds.add(candidate.game.id);
        } else {
            const sameSportNext = (bySport.get(candidate.game.sport) || []).find(r => !usedGameIds.has(r.game.id));
            const anyNext = sameSportNext || fallbackQueue.find(r => !usedGameIds.has(r.game.id));
            if (anyNext) {
                finalSlots[i] = { ...anyNext, isManualSwap: false };
                usedGameIds.add(anyNext.game.id);
            }
        }
    }

    const activeRecords = finalSlots.filter(Boolean);
    const picks = activeRecords.map(r => r.pick);
    const parlay = picks.length >= 2 ? evaluateParlay(picks, evalOpts) : null;

    const sportBreakdown = {};
    for (const p of picks) {
        sportBreakdown[p.sport] = (sportBreakdown[p.sport] || 0) + 1;
    }

    const enrichedLegs = activeRecords.map((rec, slotIdx) => {
        const p = rec.pick;
        const intel = intelLookup(p.gameId);
        const whyBest = buildSportContextExplanation(
            p,
            rec.sportStats || { avgProb: p.trueProb, avgHold: p.hold, count: 1 },
            strategy,
            rec.rankInSport || 1,
            rec.totalInSport || 1,
            strategy === 'balanced_overlap' ? rec.overlapScore100 : null
        );
        const tossUp = buildTossUpAnalysis(p, intel);

        const flipSides = rec.allSides
            .filter(s => s.sideKey !== p.sideKey && (allowTraps || !s.isTrapLongshot))
            .map(s => ({
                pick: s,
                type: 'flip',
                tossUp: buildTossUpAnalysis(s, intel)
            }));

        const sameSportAlts = (bySport.get(p.sport) || [])
            .filter(r => !usedGameIds.has(r.game.id))
            .slice(0, 6)
            .map(r => ({
                pick: r.pick,
                rankInSport: r.rankInSport,
                totalInSport: r.totalInSport,
                overlapScore100: r.overlapScore100,
                type: 'same_sport',
                whyBest: buildSportContextExplanation(r.pick, r.sportStats, strategy, r.rankInSport, r.totalInSport, strategy === 'balanced_overlap' ? r.overlapScore100 : null),
                tossUp: buildTossUpAnalysis(r.pick, intelLookup(r.game.id))
            }));

        const otherSportAlts = allGameRecords
            .filter(r => r.game.sport !== p.sport && !usedGameIds.has(r.game.id))
            .sort((a, b) => b.rankScore - a.rankScore)
            .slice(0, 6)
            .map(r => ({
                pick: r.pick,
                rankInSport: r.rankInSport,
                totalInSport: r.totalInSport,
                overlapScore100: r.overlapScore100,
                type: 'other_sport',
                whyBest: buildSportContextExplanation(r.pick, r.sportStats, strategy, r.rankInSport, r.totalInSport, strategy === 'balanced_overlap' ? r.overlapScore100 : null),
                tossUp: buildTossUpAnalysis(r.pick, intelLookup(r.game.id))
            }));

        return {
            slotIdx,
            pick: p,
            rankInSport: rec.rankInSport,
            totalInSport: rec.totalInSport,
            overlapScore100: rec.overlapScore100,
            isManualSwap: rec.isManualSwap,
            whyBest,
            tossUp,
            flipSides,
            sameSportAlts,
            otherSportAlts,
            totalAltCount: sameSportAlts.length + otherSportAlts.length + flipSides.length
        };
    });

    const hitsFanDuelCap = Boolean(parlay && parlay.payout > FANDUEL_MAX_PAYOUT);
    const cappedPayout = parlay ? Math.min(FANDUEL_MAX_PAYOUT, parlay.payout) : 0;

    let slateLimitNote = '';
    if (effectiveTarget < requestedLegs) {
        slateLimitNote = `Requested ${requestedLegs} legs, but today's filtered slate has ${effectiveTarget} unique eligible games — showing the maximum ${effectiveTarget}-leg balanced parlay. (Tip: check "Include Serie A & La Liga" or clear removed games to add more legs.)`;
    }

    return {
        strategy,
        requestedLegs,
        actualLegs: picks.length,
        maxAvailableGames: maxPossible,
        parlay,
        hitsFanDuelCap,
        cappedPayout,
        legs: enrichedLegs,
        sportBreakdown,
        orderedSports,
        slateLimitNote
    };
}
