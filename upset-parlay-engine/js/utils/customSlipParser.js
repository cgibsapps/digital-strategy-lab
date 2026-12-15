/**
 * Custom Parlay Auditor, Quick-Paste Text Parser & Bulk CSV Importer (v2.4)
 * - Evaluates mixed slips combining Slate-Picked legs (live FanDuel/ESPN/Sharp metadata)
 *   AND Typed Manual legs (spreads, totals, player props, futures, other sports).
 * - Supports 1-leg straight bets AND 2-to-25 leg parlays with optional Profit Boost / SGP
 *   net odds override so Vault payouts and Cash-Out Fair Value match FanDuel exactly.
 * - Parses free-form pasted leg lists AND Multi-Sport 118 / App Export CSVs for 1-click Vault import.
 */

import {
    americanToDecimal,
    americanToImplied,
    analyzeMarket,
    decimalToAmerican,
    evaluatePick,
    formatAmerican,
    formatPct,
    getLegVigGrade
} from './mathEngine.js';
import { buildTossUpAnalysis, FANDUEL_MAX_PAYOUT } from './optimalParlayEngine.js';

export const DEFAULT_ESTIMATED_HOLD = 0.045; // 4.5% standard single-leg hold estimate when Opp ML is omitted

export function parseAmericanOddsInput(raw) {
    if (raw === null || raw === undefined) return null;
    const cleaned = String(raw).trim().replace(/,/g, '').replace(/\s+/g, '');
    if (!cleaned) return null;
    if (/^even$/i.test(cleaned) || /^ev$/i.test(cleaned)) return 100;
    if (!/^[+-]?\d+$/.test(cleaned)) return null;
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num === 0) return null;
    if (num > -100 && num < 100) return null;
    if (num < -50000 || num > 1000000) return null;
    return Math.round(num);
}

function normSearch(s) {
    return String(s || '')
        .toLowerCase()
        .replace(/&/g, 'and')
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\b(ml|moneyline|fc|afc|cf|sc|ac|the)\b/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

/**
 * Attempts to match a pasted/imported moneyline pick string against today's cached FanDuel slate.
 * Skips spreads/totals/props (e.g., "+6.5", "Over 224.5", "25+ Pts") so they stay manual legs!
 */
export function tryMatchSlateLeg(pickText, games) {
    if (!pickText || !Array.isArray(games) || !games.length) return null;

    // Do not auto-match spreads, totals, or player props to moneyline games
    if (/[+-]\d+\.5\b|\b(over|under|pts|points|rebs|rebounds|asts|assists|yds|yards|td|touchdown|hr|strikeouts|goals|shots|sog|passes|3pt|threes|spread|alt)\b/i.test(pickText)) {
        return null;
    }

    const headPart = String(pickText).split('(')[0].trim();
    const isDrawText = /\bdraw\b/i.test(headPart);
    const normHead = normSearch(headPart);
    const normFull = normSearch(pickText);
    if (!normHead || normHead.length < 3) return null;

    for (const g of games) {
        const hNorm = normSearch(g.homeTeam);
        const aNorm = normSearch(g.awayTeam);
        const hLast = hNorm.split(' ').pop();
        const aLast = aNorm.split(' ').pop();

        if (isDrawText && g.isThreeWay) {
            const matchesHome = (hLast && hLast.length >= 4 && normFull.includes(hLast)) || normFull.includes(hNorm);
            const matchesAway = (aLast && aLast.length >= 4 && normFull.includes(aLast)) || normFull.includes(aNorm);
            if (matchesHome || matchesAway) {
                return { game: g, sideKey: 'draw' };
            }
            continue;
        }

        const headTokens = normHead.split(' ').filter(t => t.length >= 4);
        const hitHome = (hNorm && (normHead === hNorm || hNorm.includes(normHead) || normHead.includes(hNorm))) ||
            (hLast && hLast.length >= 4 && headTokens.includes(hLast));
        const hitAway = (aNorm && (normHead === aNorm || aNorm.includes(normHead) || normHead.includes(aNorm))) ||
            (aLast && aLast.length >= 4 && headTokens.includes(aLast));

        if (hitHome && !hitAway) return { game: g, sideKey: 'home' };
        if (hitAway && !hitHome) return { game: g, sideKey: 'away' };

        // Disambiguate if both names appeared in text using the matchup prefix
        if (hitHome && hitAway) {
            if (normHead.startsWith(aLast) || normHead.startsWith(aNorm.split(' ')[0])) return { game: g, sideKey: 'away' };
            if (normHead.startsWith(hLast) || normHead.startsWith(hNorm.split(' ')[0])) return { game: g, sideKey: 'home' };
        }
    }

    return null;
}

/**
 * Evaluates a single manual leg (spread, total, prop, or off-board game).
 */
export function evaluateManualLeg(spec, options = {}) {
    const stake = Number(options.stake) > 0 ? Number(options.stake) : 0.09;
    const mode = options.mode === 'cash' ? 'cash' : 'bonus';
    const devigMethod = ['power', 'proportional', 'additive'].includes(options.devigMethod)
        ? options.devigMethod
        : 'power';
    const estHoldDefault = Number.isFinite(Number(options.defaultHold))
        ? Math.max(0, Math.min(0.15, Number(options.defaultHold)))
        : DEFAULT_ESTIMATED_HOLD;

    const ml = parseAmericanOddsInput(spec.ml) ?? -110;
    const oppMlParsed = parseAmericanOddsInput(spec.oppMl);
    const dec = americanToDecimal(ml);

    let trueProb;
    let propProb;
    let fdPowerProb;
    let hold;
    let retention;
    let powerExponent = 1.0;
    let oppMl;
    let holdEstimated = false;

    if (oppMlParsed !== null) {
        const mkt = analyzeMarket({ away: ml, home: oppMlParsed }, false);
        hold = mkt.hold;
        retention = mkt.retention;
        propProb = mkt.propProbs.away;
        fdPowerProb = mkt.powerProbs.away;
        powerExponent = mkt.powerExponent;
        trueProb = devigMethod === 'proportional'
            ? mkt.propProbs.away
            : (devigMethod === 'additive' ? mkt.additiveProbs.away : mkt.powerProbs.away);
        oppMl = oppMlParsed;
    } else {
        holdEstimated = true;
        hold = estHoldDefault;
        retention = 1 - hold;
        const rawP = americanToImplied(ml);
        propProb = rawP * retention;
        // Apply slight FLB adjustment for estimated extreme longshots
        const flbPower = ml >= 600 ? 1.12 : (ml >= 300 ? 1.04 : 1.0);
        fdPowerProb = Math.max(0.002, Math.min(0.98, Math.pow(rawP, flbPower) * retention));
        trueProb = devigMethod === 'proportional' ? propProb : fdPowerProb;
        powerExponent = flbPower;

        // Compute implied opposite ML at standard hold so 1-leg hedge calculator can still pre-fill
        const oppP = Math.max(0.02, Math.min(0.98, (1 / retention) - rawP));
        oppMl = oppP >= 0.5
            ? Math.round(-100 * oppP / Math.max(0.005, 1 - oppP))
            : Math.round(100 * (1 - oppP) / Math.max(0.005, oppP));
    }

    let vigGrade = 'GREAT';
    if (hold > 0.07) vigGrade = 'HIGH_VIG';
    else if (hold > 0.05) vigGrade = 'OK';

    const fairDecimal = 1 / Math.max(0.001, trueProb);
    const fairAmerican = decimalToAmerican(fairDecimal);
    const bonusConversion = trueProb * (dec - 1);
    const cashEvRatio = trueProb * dec;
    const metricRate = mode === 'bonus' ? bonusConversion : cashEvRatio;
    const payout = mode === 'bonus' ? stake * (dec - 1) : stake * dec;
    const expectedReturn = trueProb * payout;
    const propVsPowerRatio = propProb / Math.max(0.0005, fdPowerProb);
    const isTrapLongshot = (ml >= 900 && propVsPowerRatio >= 1.35) || (powerExponent >= 1.25 && ml >= 750);

    const teamName = String(spec.teamName || spec.label || 'Custom Pick').trim();
    const sport = String(spec.sport || 'Custom').trim() || 'Custom';
    const matchup = String(spec.matchup || '').trim() || `${teamName} (${sport})`;

    // Build factual Toss-Up risk profile for manual leg
    const loseProb = Math.max(0.001, 1 - trueProb);
    let riskBadge = 'LIVE UPSET RISK';
    let riskTone = 'warn';
    if (trueProb >= 0.42 && trueProb <= 0.58) {
        riskBadge = 'TOSS-UP (COIN FLIP)';
        riskTone = 'danger';
    } else if (trueProb < 0.42) {
        riskBadge = 'HIGH VARIANCE PICK';
        riskTone = 'danger';
    } else if (trueProb > 0.72) {
        riskBadge = 'FAVORITE — NOT A LOCK';
        riskTone = 'cyan';
    }

    const riskBullets = [
        `Expected to miss ${formatPct(loseProb, 1)} of the time (~1 in ${Math.max(1, Math.round(1 / loseProb))} fails for favorites, or ${(loseProb * 10).toFixed(1)} of 10 games).`
    ];
    if (holdEstimated) {
        riskBullets.push(`Opposite odds were omitted — true probability assumes a ${(hold * 100).toFixed(1)}% hold. Enter the opposite line for exact 2-way Power Devig.`);
    } else if (hold > 0.06) {
        riskBullets.push(`Elevated ${formatPct(hold, 1)} 2-way hold taxes your parlay payout — FanDuel is taking extra margin on this market.`);
    }
    if (isTrapLongshot) {
        riskBullets.push(`Trap Longshot Warning: extreme +${ml} lines carry steep favorite-longshot bias.`);
    }
    riskBullets.push(`Manual/custom leg: grades manually in the Vault (click PENDING → WIN/LOSS).`);

    return {
        uid: spec.uid || `man-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        isManual: true,
        holdEstimated,
        pickId: `manual::${spec.uid || teamName}::${ml}`,
        gameId: `manual-${spec.uid || Math.random().toString(36).slice(2, 8)}`,
        game: null,
        sport,
        subLeague: spec.subLeague || sport,
        isThreeWay: false,
        sideKey: 'custom',
        teamName,
        opponentName: spec.opponentName || 'Opposite Side',
        matchup,
        commenceTime: spec.commenceTime || '',
        kickoffLabel: spec.kickoffLabel || 'Manual Entry',
        isEarlyLock: false,
        isHome: false,
        isDraw: false,
        isUnderdog: ml >= 100,
        ml,
        oppMl,
        dec,
        devigMethod,
        sharpSource: null,
        sharpMl: null,
        hold,
        retention,
        vigGrade,
        propProb,
        fdPowerProb,
        sharpPowerProb: null,
        trueProb,
        powerExponent,
        fairAmerican,
        sharpEdge: trueProb * dec - 1,
        payout,
        bonusConversion,
        cashEvRatio,
        metricRate,
        expectedReturn,
        isTrapLongshot,
        fdLink: null,
        tossUp: {
            badge: riskBadge,
            tone: riskTone,
            loseProb,
            headline: riskBullets[0],
            bullets: riskBullets
        }
    };
}

/**
 * Evaluates a full Custom Slip (1 to 25 legs, mixing slate legs and manual legs),
 * supporting optional manual Parlay Odds / Profit Boost override.
 */
export function evaluateCustomSlip(draftLegs, games, options = {}) {
    const stake = Number(options.stake) > 0 ? Number(options.stake) : 0.09;
    const mode = options.mode === 'cash' ? 'cash' : 'bonus';
    const overrideAm = parseAmericanOddsInput(options.overrideOdds);
    const defaultHold = Number.isFinite(Number(options.defaultHold)) ? Number(options.defaultHold) : DEFAULT_ESTIMATED_HOLD;
    const gamesById = new Map((games || []).map(g => [g.id, g]));
    const intelLookup = typeof options.getCachedIntel === 'function' ? options.getCachedIntel : () => null;

    const evalOpts = {
        stake,
        mode,
        devigMethod: options.devigMethod || 'power',
        kellyScale: options.kellyScale ?? 0.25,
        scoreWeights: options.scoreWeights,
        defaultHold
    };

    const evaluatedLegs = [];

    for (const draft of (draftLegs || []).slice(0, 25)) {
        if (draft.type === 'slate' && draft.gameId && gamesById.has(draft.gameId)) {
            const game = gamesById.get(draft.gameId);
            const validSide = (draft.sideKey === 'draw' && !game.isThreeWay) ? 'away' : (draft.sideKey || 'away');
            const pick = evaluatePick(game, validSide, evalOpts);
            const customMl = parseAmericanOddsInput(draft.mlOverride);

            // If user locked slightly different odds on FanDuel than current live odds, respect their locked ML!
            let finalPick = pick;
            if (customMl !== null && customMl !== pick.ml) {
                const lockedDec = americanToDecimal(customMl);
                finalPick = {
                    ...pick,
                    ml: customMl,
                    dec: lockedDec,
                    bonusConversion: pick.trueProb * (lockedDec - 1),
                    cashEvRatio: pick.trueProb * lockedDec,
                    metricRate: mode === 'bonus' ? pick.trueProb * (lockedDec - 1) : pick.trueProb * lockedDec,
                    payout: mode === 'bonus' ? stake * (lockedDec - 1) : stake * lockedDec,
                    mlOverridden: true
                };
            }

            evaluatedLegs.push({
                ...finalPick,
                uid: draft.uid,
                isManual: false,
                holdEstimated: false,
                tossUp: buildTossUpAnalysis(finalPick, intelLookup(game.id))
            });
        } else {
            evaluatedLegs.push(evaluateManualLeg(draft, evalOpts));
        }
    }

    if (!evaluatedLegs.length) {
        return { empty: true, legs: [], legCount: 0 };
    }

    let rawDec = 1;
    let trueProb = 1;
    let retention = 1;
    let trapCount = 0;
    let manualCount = 0;
    let estimatedHoldCount = 0;
    const sportsSet = new Set();
    let hasEarlyLock = false;

    for (const l of evaluatedLegs) {
        rawDec *= l.dec;
        trueProb *= l.trueProb;
        retention *= l.retention;
        sportsSet.add(l.sport);
        if (l.isTrapLongshot) trapCount++;
        if (l.isManual) manualCount++;
        if (l.holdEstimated) estimatedHoldCount++;
        if (l.isEarlyLock) hasEarlyLock = true;
    }

    const isBoostedOrOverridden = overrideAm !== null;
    const effectiveDec = isBoostedOrOverridden ? americanToDecimal(overrideAm) : rawDec;
    const americanOdds = isBoostedOrOverridden ? overrideAm : decimalToAmerican(rawDec);
    const combinedHold = Math.max(0, 1 - retention);
    const vigBadge = getLegVigGrade(evaluatedLegs.length, combinedHold);

    const rawPayout = mode === 'bonus' ? stake * (effectiveDec - 1) : stake * effectiveDec;
    const hitsFanDuelCap = rawPayout > FANDUEL_MAX_PAYOUT;
    const payout = Math.min(FANDUEL_MAX_PAYOUT, rawPayout);

    const bonusConversion = trueProb * (effectiveDec - 1);
    const cashEvRatio = trueProb * effectiveDec;
    const conversionRate = mode === 'bonus' ? bonusConversion : cashEvRatio;
    const expectedCash = trueProb * payout;

    // Plain-English Audit Verdict
    let verdict = { code: 'SOLID', tone: 'good', headline: 'CLEAN MATH PROFILE', detail: '' };
    if (trapCount > 0) {
        verdict = {
            code: 'TRAP',
            tone: 'danger',
            headline: `TRAP LONGSHOT DETECTED (${trapCount} LEG${trapCount > 1 ? 'S' : ''})`,
            detail: 'At least one extreme longshot fails Power Devig due to heavy favorite-longshot bias — real expected return is far lower than the payout looks.'
        };
    } else if (vigBadge.code === 'HIGH_VIG') {
        verdict = {
            code: 'HIGH_VIG',
            tone: 'danger',
            headline: `HIGH COMPOUNDED HOUSE CUT (${formatPct(combinedHold)})`,
            detail: `Compounded hold exceeds the ${evaluatedLegs.length}-leg target threshold. Consider trimming legs or swapping bloated markets before placing.`
        };
    } else if (mode === 'bonus' && bonusConversion < 0.65) {
        verdict = {
            code: 'LOW_CONV',
            tone: 'warn',
            headline: `LOW BONUS BET CONVERSION (${formatPct(bonusConversion)})`,
            detail: 'Because FanDuel Bonus Bets do not return your stake on a win, short-odds tickets forfeit a large chunk of your bonus value. Aim for longer odds (+300 to +1,500) to push conversion above 75%.'
        };
    } else if (mode === 'cash' && cashEvRatio >= 1.0) {
        verdict = {
            code: 'PLUS_EV',
            tone: 'good',
            headline: `+EV CASH EDGE (${((cashEvRatio - 1) * 100).toFixed(2)}%)`,
            detail: 'Your ticket payout beats the devigged true probability (often via sharp-line value or a profit boost).'
        };
    } else if (mode === 'bonus' && bonusConversion >= 0.78 && vigBadge.code === 'GREAT') {
        verdict = {
            code: 'OPTIMAL',
            tone: 'good',
            headline: `STRONG BONUS CONVERSION (${formatPct(bonusConversion)})`,
            detail: `Tight compounded hold (${formatPct(combinedHold)}) with high expected cash efficiency per dollar of Bonus Bet.`
        };
    } else {
        verdict = {
            code: 'PLAYABLE',
            tone: 'cyan',
            headline: `PLAYABLE ${evaluatedLegs.length}-LEG SLIP (${formatPct(conversionRate)} ${mode === 'bonus' ? 'CONV' : 'EV'})`,
            detail: `Compounded hold is ${formatPct(combinedHold)} (${vigBadge.label}) with a ${formatPct(trueProb, trueProb < 0.001 ? 4 : 2)} true chance to cash.`
        };
    }

    const fingerprint = `custom|${evaluatedLegs.map(l => `${l.gameId}:${l.sideKey}:${l.ml}`).sort().join('|')}|${americanOdds}`;

    return {
        empty: false,
        id: fingerprint,
        legs: evaluatedLegs,
        legCount: evaluatedLegs.length,
        sports: Array.from(sportsSet),
        sportDiversity: sportsSet.size,
        stake,
        mode,
        rawDec,
        dec: effectiveDec,
        americanOdds,
        isBoostedOrOverridden,
        combinedHold,
        vigBadge,
        trueProb,
        payout,
        rawPayout,
        hitsFanDuelCap,
        bonusConversion,
        cashEvRatio,
        conversionRate,
        expectedCash,
        trapCount,
        manualCount,
        estimatedHoldCount,
        hasEarlyLock,
        verdict
    };
}

/**
 * Serializes an evaluated Custom Slip into the exact Vault ticket schema stored in PARLAY_KV.
 */
export function serializeCustomSlipForVault(slip, extraMeta = {}) {
    const uid = `tix-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    return {
        id: uid,
        fingerprint: slip.id,
        loggedAt: extraMeta.loggedAt || new Date().toISOString(),
        stake: Number(Number(slip.stake).toFixed(2)),
        mode: slip.mode === 'cash' ? 'cash' : 'bonus',
        isCustomEntry: true,
        isBoosted: Boolean(slip.isBoostedOrOverridden),
        sourceLabel: extraMeta.sourceLabel || 'Custom Auditor',
        legCount: slip.legCount,
        sports: slip.sports || [],
        americanOdds: slip.americanOdds,
        dec: Number(slip.dec.toFixed(4)),
        payout: Number(slip.payout.toFixed(2)),
        expectedCash: Number(slip.expectedCash.toFixed(4)),
        conversionRate: Number(slip.conversionRate.toFixed(4)),
        combinedHold: Number(slip.combinedHold.toFixed(4)),
        trueProb: Number(slip.trueProb.toFixed(6)),
        status: extraMeta.status || 'open',
        cashedOutAmount: extraMeta.cashedOutAmount ?? null,
        legs: slip.legs.map(l => ({
            gameId: l.gameId,
            isManual: Boolean(l.isManual),
            sport: l.sport,
            subLeague: l.subLeague || l.sport,
            homeTeam: l.game?.homeTeam || '',
            awayTeam: l.game?.awayTeam || '',
            teamName: l.teamName,
            opponentName: l.opponentName || 'Opposite Side',
            matchup: l.matchup,
            sideKey: l.isManual ? 'custom' : l.sideKey,
            commenceTime: l.commenceTime || '',
            kickoffLabel: l.kickoffLabel || (l.isManual ? 'Manual Entry' : ''),
            isEarlyLock: Boolean(l.isEarlyLock),
            lockedMl: l.ml,
            lockedOppMl: l.oppMl,
            lockedTrueProb: Number(l.trueProb.toFixed(6)),
            fdLink: l.fdLink || null,
            espnEventId: l.game?.espn?.eventId || null,
            espnSport: l.game?.espn?.sport || null,
            espnLeague: l.game?.espn?.league || null,
            status: extraMeta.legStatus || 'pending',
            liveScoreLine: ''
        }))
    };
}

/**
 * Parses quick-pasted leg lines into draft legs, auto-linking to today's cached slate when matched.
 * Examples supported:
 *   "Wizards ML (+360 / -461)"
 *   "Steelers +6.5 (-110)"
 *   "Jalen Brunson 25+ Pts +135"
 *   "1. [NBA] Brooklyn Nets (+245) — Brooklyn Nets @ Detroit Pistons"
 */
export function parseQuickPasteLegs(rawText, games) {
    const lines = String(rawText || '')
        .split(/\r?\n/)
        .map(l => l.trim())
        .filter(Boolean);

    const drafts = [];
    let matchedSlateCount = 0;

    for (const rawLine of lines) {
        // Skip header/summary lines copied from engine text exports
        if (/^(\[UPSET PARLAY ENGINE\]|===|True Hit Prob|Parlay Odds|Stake:)/i.test(rawLine)) continue;

        let line = rawLine.replace(/^\d+[\).\s-]+/, '').trim();
        let sport = 'Custom';
        const bracketSport = line.match(/^\[([A-Za-z0-9\s/-]{2,14})\]\s*/);
        if (bracketSport) {
            sport = bracketSport[1].trim();
            line = line.slice(bracketSport[0].length).trim();
        }

        // Look for pair of odds like (+360 / -461) or (-110/-110) first
        let ml = null;
        let oppMl = null;
        let label = line;

        const pairMatch = line.match(/\(\s*([+-]\d{3,5})\s*\/\s*([+-]\d{3,5})\s*\)/) ||
                          line.match(/\b([+-]\d{3,5})\s*\/\s*([+-]\d{3,5})\b/);
        if (pairMatch) {
            ml = parseAmericanOddsInput(pairMatch[1]);
            oppMl = parseAmericanOddsInput(pairMatch[2]);
            label = line.replace(pairMatch[0], ' ').replace(/\s+/g, ' ').trim();
        } else {
            // Single American odds (e.g. (+140), -110, +360 at end or in parens)
            const singleParen = line.match(/\(\s*([+-]\d{3,5}|even)\s*\)/i);
            const singleTail = line.match(/(?:[,@|]|\s)\s*([+-]\d{3,5}|even)\s*$/i);
            const hit = singleParen || singleTail;
            if (hit) {
                ml = parseAmericanOddsInput(hit[1]);
                label = line.replace(hit[0], ' ').replace(/[,|@]+$/, '').replace(/\s+/g, ' ').trim();
            }
        }

        // Extract optional matchup after "—" or " - "
        let matchup = '';
        const dashSplit = label.split(/\s+[—–]\s+/);
        if (dashSplit.length >= 2) {
            label = dashSplit[0].trim();
            matchup = dashSplit.slice(1).join(' — ').trim();
        }

        if (!label || ml === null) continue;

        const slateMatch = tryMatchSlateLeg(label, games);
        const uid = `pst-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}-${drafts.length}`;

        if (slateMatch) {
            matchedSlateCount++;
            drafts.push({
                uid,
                type: 'slate',
                gameId: slateMatch.game.id,
                sideKey: slateMatch.sideKey,
                mlOverride: ml
            });
        } else {
            drafts.push({
                uid,
                type: 'manual',
                sport: sport !== 'Custom' ? sport : inferSportFromText(label, matchup),
                teamName: label,
                matchup: matchup || label,
                ml,
                oppMl
            });
        }
    }

    return { drafts: drafts.slice(0, 25), matchedSlateCount };
}

function inferSportFromText(label, matchup) {
    const t = `${label} ${matchup}`.toLowerCase();
    if (/\b(nfl|mnf|tnf|snf|qb|passing yds|rushing yds|touchdown|td)\b/.test(t)) return 'NFL';
    if (/\b(nba|pts|rebs|asts|threes|3pt|points|rebounds|assists)\b/.test(t)) return 'NBA';
    if (/\b(nhl|sog|shots on goal|puck|goals)\b/.test(t)) return 'NHL';
    if (/\b(epl|serie a|la liga|draw|3-way|soccer|fc)\b/.test(t)) return 'Soccer';
    if (/\b(ncaab|college)\b/.test(t)) return 'NCAAB';
    return 'Custom';
}

/**
 * RFC-4180 CSV parser supporting quoted fields with embedded commas/newlines.
 */
export function parseCsvMatrix(csvText) {
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;
    const text = String(csvText || '').replace(/^\uFEFF/, '');

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (inQuotes) {
            if (ch === '"') {
                if (text[i + 1] === '"') {
                    cell += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                cell += ch;
            }
        } else {
            if (ch === '"') {
                inQuotes = true;
            } else if (ch === ',') {
                row.push(cell.trim());
                cell = '';
            } else if (ch === '\r') {
                // Skip CR
            } else if (ch === '\n') {
                row.push(cell.trim());
                if (row.some(c => c !== '')) rows.push(row);
                row = [];
                cell = '';
            } else {
                cell += ch;
            }
        }
    }
    row.push(cell.trim());
    if (row.some(c => c !== '')) rows.push(row);
    return rows;
}

/**
 * Parses Multi-Sport 118 Google Sheet CSVs, Engine Export CSVs, or simple Leg List CSVs
 * into Vault-ready tickets for 1-click batch import.
 */
export function parseBulkCsvForVault(csvText, games, options = {}) {
    const matrix = parseCsvMatrix(csvText);
    if (matrix.length < 2) {
        return { ok: false, error: 'CSV needs a header row plus at least 1 data row.', tickets: [] };
    }

    const defaultStake = Number(options.stake) > 0 ? Number(options.stake) : 0.09;
    const defaultMode = options.mode === 'cash' ? 'cash' : 'bonus';
    const onlyPlaced = Boolean(options.onlyPlaced);
    const skipSettled = Boolean(options.skipSettled);

    // Find header row (Multi-Sport 118 CSVs sometimes have dashboard rows before headers)
    let hdrIdx = matrix.findIndex(r => r.some(c => /^leg\s*1\s*pick/i.test(c)) || (r.some(c => /^pick$/i.test(c)) && r.some(c => /odds/i.test(c))));
    if (hdrIdx === -1) hdrIdx = 0;

    const headers = matrix[hdrIdx].map(h => h.toLowerCase());
    const findCol = (regex) => headers.findIndex(h => regex.test(h));

    // Detect Multi-Leg Sheet CSV format (Leg 1 Pick .. Leg 5 Pick)
    const legCols = [];
    for (let k = 1; k <= 10; k++) {
        const pickIdx = findCol(new RegExp(`^leg\\s*${k}\\s*pick`, 'i'));
        const mlIdx = findCol(new RegExp(`^leg\\s*${k}\\s*odds`, 'i'));
        const oppIdx = findCol(new RegExp(`^leg\\s*${k}\\s*opp`, 'i'));
        if (pickIdx !== -1 && mlIdx !== -1) {
            legCols.push({ pickIdx, mlIdx, oppIdx });
        }
    }

    const dateIdx = findCol(/^date$/i);
    const sportIdx = findCol(/^sport$/i);
    const stakeIdx = findCol(/^stake/i);
    const placedIdx = findCol(/^placed/i);
    const resultIdx = findCol(/^result$/i);

    const builtTickets = [];
    let skippedRows = 0;
    let matchedSlateLegs = 0;

    if (legCols.length > 0) {
        for (let rIdx = hdrIdx + 1; rIdx < matrix.length; rIdx++) {
            const row = matrix[rIdx];
            const firstPick = String(row[legCols[0].pickIdx] || '').trim();
            if (!firstPick) continue;

            if (onlyPlaced && placedIdx !== -1) {
                const pv = String(row[placedIdx] || '').trim().toUpperCase();
                if (pv !== 'TRUE' && pv !== 'YES' && pv !== '1') {
                    skippedRows++;
                    continue;
                }
            }

            const rawRes = resultIdx !== -1 ? String(row[resultIdx] || '').trim().toLowerCase() : 'pending';
            let status = 'open';
            let legStatus = 'pending';
            if (rawRes === 'win' || rawRes === 'won') { status = 'won'; legStatus = 'win'; }
            else if (rawRes === 'loss' || rawRes === 'lost') { status = 'lost'; legStatus = 'loss'; }
            else if (rawRes.includes('cash')) { status = 'cashed_out'; legStatus = 'pending'; }

            if (skipSettled && status !== 'open') {
                skippedRows++;
                continue;
            }

            const rowSport = sportIdx !== -1 ? (String(row[sportIdx] || '').trim() || 'Multi-Sport') : 'Multi-Sport';
            const rowStakeRaw = stakeIdx !== -1 ? Number(String(row[stakeIdx] || '').replace(/[$,]/g, '')) : NaN;
            const rowStake = Number.isFinite(rowStakeRaw) && rowStakeRaw > 0 ? rowStakeRaw : defaultStake;
            const rowDate = dateIdx !== -1 && row[dateIdx] ? `${row[dateIdx]}T12:00:00Z` : new Date().toISOString();

            const draftLegs = [];
            for (const lc of legCols) {
                const pText = String(row[lc.pickIdx] || '').trim();
                const ml = parseAmericanOddsInput(row[lc.mlIdx]);
                if (!pText || ml === null) continue;
                const oppMl = lc.oppIdx !== -1 ? parseAmericanOddsInput(row[lc.oppIdx]) : null;

                const slateMatch = tryMatchSlateLeg(pText, games);
                const uid = `csv-${rIdx}-${draftLegs.length}`;
                if (slateMatch) {
                    matchedSlateLegs++;
                    draftLegs.push({ uid, type: 'slate', gameId: slateMatch.game.id, sideKey: slateMatch.sideKey, mlOverride: ml });
                } else {
                    const cleanTeam = pText.split('(')[0].replace(/\s+ML$/i, '').trim() || pText;
                    const parenMatch = pText.match(/\(([^)]+)\)/);
                    draftLegs.push({
                        uid,
                        type: 'manual',
                        sport: rowSport === 'Multi-Sport' ? inferSportFromText(pText, '') : rowSport,
                        teamName: cleanTeam,
                        matchup: parenMatch ? parenMatch[1].trim() : pText,
                        ml,
                        oppMl
                    });
                }
            }

            if (!draftLegs.length) continue;

            const evalSlip = evaluateCustomSlip(draftLegs, games, {
                stake: rowStake,
                mode: defaultMode,
                devigMethod: options.devigMethod || 'power'
            });
            if (!evalSlip.empty) {
                builtTickets.push(serializeCustomSlipForVault(evalSlip, {
                    loggedAt: rowDate,
                    status,
                    legStatus,
                    sourceLabel: 'CSV Import'
                }));
            }
        }

        return {
            ok: true,
            format: 'multi-sport-sheet',
            tickets: builtTickets,
            skippedRows,
            matchedSlateLegs
        };
    }

    // Fallback Format: Simple Leg List CSV (Pick, Odds, [OppOdds], [Sport]) -> 1 Parlay
    const pickCol = findCol(/pick|team|leg|selection/i);
    const mlCol = findCol(/odds|ml|price/i);
    const oppCol = findCol(/opp/i);
    if (pickCol === -1 || mlCol === -1) {
        return {
            ok: false,
            error: 'Unrecognized CSV headers. Use Multi-Sport 118 CSV headers (Leg 1 Pick, Leg 1 Odds (ML)...) or simple columns (Pick, Odds, OppOdds).',
            tickets: []
        };
    }

    const simpleDrafts = [];
    for (let rIdx = hdrIdx + 1; rIdx < matrix.length; rIdx++) {
        const row = matrix[rIdx];
        const pText = String(row[pickCol] || '').trim();
        const ml = parseAmericanOddsInput(row[mlCol]);
        if (!pText || ml === null) continue;
        const oppMl = oppCol !== -1 ? parseAmericanOddsInput(row[oppCol]) : null;
        const sp = sportIdx !== -1 ? String(row[sportIdx] || '').trim() : '';

        const slateMatch = tryMatchSlateLeg(pText, games);
        const uid = `csvs-${rIdx}`;
        if (slateMatch) {
            matchedSlateLegs++;
            simpleDrafts.push({ uid, type: 'slate', gameId: slateMatch.game.id, sideKey: slateMatch.sideKey, mlOverride: ml });
        } else {
            simpleDrafts.push({
                uid,
                type: 'manual',
                sport: sp || inferSportFromText(pText, ''),
                teamName: pText,
                matchup: pText,
                ml,
                oppMl
            });
        }
    }

    if (!simpleDrafts.length) {
        return { ok: false, error: 'No valid legs with American odds found in CSV.', tickets: [] };
    }

    const evalSlip = evaluateCustomSlip(simpleDrafts, games, { stake: defaultStake, mode: defaultMode });
    if (!evalSlip.empty) {
        builtTickets.push(serializeCustomSlipForVault(evalSlip, { sourceLabel: 'CSV Leg List' }));
    }

    return {
        ok: true,
        format: 'simple-leg-list',
        tickets: builtTickets,
        skippedRows: 0,
        matchedSlateLegs
    };
}
