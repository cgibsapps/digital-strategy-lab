/**
 * Deterministic Team Tendencies, Trends & Upset Narrative Engine
 * Joins live ESPN/NHL standings + fallback scouting intel with market pricing math
 * so every pick and every parlay explains BOTH the on-field/court angle and the math edge.
 */

import { formatAmerican, formatPct } from './mathEngine.js';

function parseSplitWinPct(recordStr) {
    if (!recordStr) return null;
    const parts = String(recordStr).split('-').map(Number);
    if (parts.length < 2 || parts.some(Number.isNaN)) return null;
    const total = parts.reduce((a, b) => a + b, 0);
    if (total <= 0) return null;
    return parts[0] / total;
}

function getSportVarianceNote(sport) {
    switch (sport) {
        case 'NHL':
            return 'NHL moneylines have the highest single-game variance in North American sports—one hot goaltender or special-teams swing routinely flips +150 to +220 dogs.';
        case 'NBA':
            return 'High 3-point volume and back-to-back fatigue create regular NBA upset windows when favorites coast or shoot cold from deep.';
        case 'NCAAB':
            return 'Mid-major tempo control, home-court energy, and foul trouble create frequent 40-minute college upsets on tightly priced lines.';
        case 'Soccer':
            return 'Low-scoring 90-minute soccer matches amplify set-piece and counter-attack variance—one early goal or red card can lock in a +300+ home dog.';
        case 'NFL':
            return 'One-score NFL volatility, turnover luck, and primetime/divisional familiarity make live underdogs far more dangerous than public spreads suggest.';
        default:
            return 'Cross-sport independence isolates this outcome from the rest of your slate.';
    }
}

export function buildPickScouting(pick) {
    const game = pick.game;
    const teamStats = pick.isHome ? game.homeStats : (pick.isDraw ? null : game.awayStats);
    const oppStats = pick.isHome ? game.awayStats : (pick.isDraw ? null : game.homeStats);
    const meta = game.scouting || null;

    const tags = [];

    // 1. Structural & Pricing Tags
    if (pick.isTrapLongshot) tags.push({ label: 'TRAP_LONGSHOT', tone: 'danger' });
    else if (pick.vigGrade === 'GREAT') tags.push({ label: `TIGHT_VIG_${(pick.hold * 100).toFixed(1)}%`, tone: 'good' });
    else if (pick.vigGrade === 'OK') tags.push({ label: `OK_VIG_${(pick.hold * 100).toFixed(1)}%`, tone: 'warn' });
    else tags.push({ label: `HIGH_VIG_${(pick.hold * 100).toFixed(1)}%`, tone: 'danger' });

    if (pick.sharpPowerProb !== null && pick.sharpEdge >= 0.005) {
        tags.push({ label: `SHARP_EDGE_+${(pick.sharpEdge * 100).toFixed(1)}%`, tone: 'cyan' });
    }
    if (pick.isHome && pick.isUnderdog) {
        tags.push({ label: 'HOME_UNDERDOG', tone: 'good' });
    } else if (pick.isDraw) {
        tags.push({ label: '3WAY_DRAW_VALUE', tone: 'cyan' });
    }
    if (pick.isEarlyLock) {
        tags.push({ label: 'EARLY_LOCK_<4PM', tone: 'purple' });
    }

    // 2. Form & Split Tags from live ESPN/NHL or fallback stats
    if (teamStats?.streak && /^W[2-9]|^W1\d/.test(teamStats.streak)) {
        tags.push({ label: `HOT_${teamStats.streak}`, tone: 'good' });
    }
    if (oppStats?.streak && /^L[2-9]|^L1\d/.test(oppStats.streak)) {
        tags.push({ label: `FAV_COLD_${oppStats.streak}`, tone: 'cyan' });
    }
    if (teamStats?.lastTen) {
        const l10Pct = parseSplitWinPct(teamStats.lastTen);
        if (l10Pct !== null && l10Pct >= 0.6) {
            tags.push({ label: `L10_${teamStats.lastTen}`, tone: 'good' });
        }
    }
    if (teamStats?.diff !== null && teamStats?.diff !== undefined && Number(teamStats.diff) > 0 && pick.isUnderdog) {
        tags.push({ label: `POS_DIFF_+${teamStats.diff}`, tone: 'cyan' });
    }

    // 3. Team Tendency Line
    let teamProfile = '';
    if (pick.isDraw) {
        const hRec = game.homeStats?.record ? ` (${game.homeStats.record})` : '';
        const aRec = game.awayStats?.record ? ` (${game.awayStats.record})` : '';
        teamProfile = `${game.awayTeam}${aRec} at ${game.homeTeam}${hRec} profiles as a tight 90-minute stalemate with balanced 3-way odds.`;
    } else if (teamStats?.record) {
        const venueSplit = pick.isHome
            ? (teamStats.homeRecord ? `Home ${teamStats.homeRecord}` : 'At home')
            : (teamStats.awayRecord ? `Road ${teamStats.awayRecord}` : 'On the road');
        const formBits = [
            teamStats.lastTen ? `L10: ${teamStats.lastTen}` : '',
            teamStats.streak ? `Streak: ${teamStats.streak}` : '',
            (teamStats.diff !== null && teamStats.diff !== undefined) ? `Diff: ${Number(teamStats.diff) > 0 ? '+' : ''}${teamStats.diff}` : ''
        ].filter(Boolean).join(' · ');
        teamProfile = `${pick.teamName} (${teamStats.record}, ${venueSplit}${formBits ? ` · ${formBits}` : ''}).`;
    } else {
        teamProfile = `${pick.teamName} enters ${pick.isHome ? 'on home turf' : 'as a road challenger'} in ${pick.subLeague}.`;
    }

    // 4. Opponent Vulnerability Line
    let oppProfile = '';
    if (!pick.isDraw && oppStats?.record) {
        const oppVenue = pick.isHome
            ? (oppStats.awayRecord ? `Road ${oppStats.awayRecord}` : 'Away')
            : (oppStats.homeRecord ? `Home ${oppStats.homeRecord}` : 'Home');
        const oppForm = [
            oppStats.lastTen ? `L10: ${oppStats.lastTen}` : '',
            oppStats.streak ? `Streak: ${oppStats.streak}` : ''
        ].filter(Boolean).join(' · ');
        oppProfile = `Opponent ${pick.opponentName} sits ${oppStats.record} (${oppVenue}${oppForm ? ` · ${oppForm}` : ''}).`;
    }

    // 5. Tendency + Upset Thesis
    const customTendency = meta?.tendency || getSportVarianceNote(pick.sport);
    const customUpsetWhy = meta?.upsetAngle || '';

    let mathAngle = '';
    if (pick.isTrapLongshot) {
        mathAngle = `WARNING: Proportional devig exaggerates this massive underdog (${formatPct(pick.propProb)}), whereas Power Devig (k=${pick.powerExponent.toFixed(2)}) cuts true win probability to ${formatPct(pick.fdPowerProb)}. Skip as a trap.`;
    } else if (pick.sharpPowerProb !== null) {
        const edgePct = (pick.sharpEdge * 100).toFixed(2);
        const edgeVerdict = pick.sharpEdge >= 0
            ? `FanDuel (${formatAmerican(pick.ml)}) beats ${pick.sharpSource}'s fair price (${formatAmerican(pick.fairAmerican)}) by +${edgePct}%`
            : `FanDuel (${formatAmerican(pick.ml)}) sits close to ${pick.sharpSource}'s fair line (${formatAmerican(pick.fairAmerican)}) with a tight ${formatPct(pick.hold)} hold`;
        mathAngle = `${edgeVerdict}, yielding ${formatPct(pick.trueProb)} true win probability and ${formatPct(pick.bonusConversion)} Bonus Bet conversion.`;
    } else {
        mathAngle = `FanDuel's ${formatPct(pick.hold)} hold passes the vig audit; Power Devig prices ${pick.teamName} at ${formatPct(pick.trueProb)} true win probability (${formatPct(pick.bonusConversion)} Bonus Bet conversion).`;
    }

    const upsetThesis = [customUpsetWhy, mathAngle].filter(Boolean).join(' ');

    return {
        tags: tags.slice(0, 5),
        teamProfile,
        oppProfile,
        tendency: customTendency,
        upsetThesis
    };
}

export function buildParlayScoutingBrief(parlay) {
    const legTimes = parlay.legs
        .map(l => ({ team: l.teamName, sport: l.sport, ms: Date.parse(l.commenceTime || 0), early: l.isEarlyLock, label: l.kickoffLabel }))
        .sort((a, b) => a.ms - b.ms);

    const earlyLegs = legTimes.filter(t => t.early);
    const lateLegs = legTimes.filter(t => !t.early);

    let pacingNote = '';
    if (earlyLegs.length > 0 && lateLegs.length > 0) {
        pacingNote = `Staggered Sweat / Cashout Window: ${earlyLegs.map(e => e.team).join(', ')} starts before 4:00 PM EST—if the early leg cashes, you unlock live cashout leverage before evening legs (${lateLegs.map(l => l.team).join(', ')}) begin.`;
    } else if (earlyLegs.length > 0) {
        pacingNote = `Early Afternoon Slate: All legs lock before 4:00 PM EST—place early before kickoff.`;
    } else {
        pacingNote = `Prime-Time Slate: Zero pre-4:00 PM rush; all ${parlay.legCount} legs settle across upcoming evening/weekend windows.`;
    }

    const independenceNote = parlay.sportDiversity === parlay.legCount
        ? `Maximum Independence: ${parlay.sportDiversity} distinct sports (${parlay.sports.join(' + ')}) with zero shared-game correlation.`
        : `Cross-Matchup Mix: Spans ${parlay.sportDiversity} sport${parlay.sportDiversity > 1 ? 's' : ''} (${parlay.sports.join(' + ')}) across ${parlay.legCount} independent games.`;

    const mathSummary = `Compounded hold is ${formatPct(parlay.combinedHold)} (${parlay.vigBadge.label}) with ${formatPct(parlay.trueProb)} Power-Devig hit rate and ${formatPct(parlay.conversionRate)} expected return rate.`;

    return {
        independenceNote,
        pacingNote,
        mathSummary
    };
}
