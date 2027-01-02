/**
 * Pure Scoring & Analytics Engine for 2 to 8 Player Jeopardy
 * Computes per clue deltas, round subtotals, Coryat scores,
 * Daily Double limits, Final Jeopardy eligibility, ties, Lead Gap,
 * and Runaway Game detection.
 */

export function formatCurrency(amount, { showPlus = false } = {}) {
    const n = Number(amount) || 0;
    const abs = Math.abs(Math.round(n)).toLocaleString('en-US');
    if (n < 0) return `-$${abs}`;
    if (n > 0 && showPlus) return `+$${abs}`;
    return `$${abs}`;
}

export function formatAccountingCurrency(amount) {
    const n = Number(amount) || 0;
    const abs = Math.abs(Math.round(n)).toLocaleString('en-US');
    if (n < 0) return `($${abs})`;
    return `$${abs}`;
}

export function formatOrdinal(rank) {
    const r = Number(rank) || 1;
    if (r === 1) return '1st';
    if (r === 2) return '2nd';
    if (r === 3) return '3rd';
    return `${r}th`;
}

export function getClueImpacts(clue, rules, playerCount = 6) {
    const count = Math.max(2, Math.min(8, Number(playerCount) || clue?.responses?.length || 6));
    const impacts = Array.from({ length: count }, () => 0);
    if (!clue || !clue.played) return impacts;

    const val = Number(clue.value) || 0;
    if (clue.isDailyDouble) {
        const pIdx = clue.ddPlayerIndex;
        if (pIdx !== null && pIdx >= 0 && pIdx < count) {
            const wager = Math.max(0, Number(clue.ddWager) || 0);
            if (clue.ddCorrect === true) {
                impacts[pIdx] = wager;
            } else if (clue.ddCorrect === false) {
                impacts[pIdx] = rules.deductIncorrect ? -wager : 0;
            }
        }
        return impacts;
    }

    for (let i = 0; i < count; i++) {
        const r = (clue.responses && clue.responses[i]) || 0;
        if (r === 1) {
            impacts[i] = val;
        } else if (r === -1) {
            impacts[i] = rules.deductIncorrect ? -val : 0;
        }
    }
    return impacts;
}

export function getDailyDoubleMaxWager(currentScore, round, rules) {
    const vals = round === 1 ? rules.r1Values : rules.r2Values;
    const roundTop = Math.max(...vals.map(v => Number(v) || 0), round === 1 ? 1000 : 2000);
    return Math.max(Number(currentScore) || 0, roundTop);
}

/**
 * Compute full live analytics across all active players (2 to 8).
 */
export function computeGameAnalytics(state) {
    const rules = state.rules;
    const count = state.players.length;

    const players = state.players.map((p, idx) => ({
        index: idx,
        id: p.id || `p${idx + 1}`,
        name: p.name || `Player ${idx + 1}`,
        joined: Boolean(p.joined),
        avatarColor: p.avatarColor || '#f5c842',
        round1: 0,
        round2: 0,
        manual: Number(p.manualAdjustment) || 0,
        preFinalScore: 0,
        finalEligible: false,
        finalMaxWager: 0,
        finalWager: 0,
        finalResult: 'pending',
        finalAnswer: '',
        finalDelta: 0,
        totalScore: 0,
        coryatScore: 0,
        correctCount: 0,
        incorrectCount: 0,
        ddCount: 0,
        ddCorrect: 0,
        ddNet: 0,
        rank: 1,
        tied: false,
        leadGap: 0
    }));

    let cluesPlayed = 0;
    let r1Played = 0;
    let r2Played = 0;
    let r1DdCount = 0;
    let r2DdCount = 0;
    let dailyDoublesUsed = 0;
    let tripleStumpers = 0;
    const dailyDoubleLog = [];

    for (const clue of state.clues) {
        if (!clue.played) continue;
        cluesPlayed++;
        if (clue.round === 1) r1Played++;
        else r2Played++;

        if (clue.tripleStumper) tripleStumpers++;

        const impacts = getClueImpacts(clue, rules, count);
        const faceValue = Number(clue.value) || 0;

        if (clue.isDailyDouble) {
            dailyDoublesUsed++;
            if (clue.round === 1) r1DdCount++;
            else r2DdCount++;

            const pIdx = clue.ddPlayerIndex;
            if (pIdx !== null && pIdx >= 0 && pIdx < count) {
                const p = players[pIdx];
                const delta = impacts[pIdx];
                if (clue.round === 1) p.round1 += delta;
                else p.round2 += delta;
                p.ddCount++;
                p.ddNet += delta;
                if (clue.ddCorrect === true) {
                    p.correctCount++;
                    p.ddCorrect++;
                    p.coryatScore += faceValue;
                } else if (clue.ddCorrect === false) {
                    p.incorrectCount++;
                }

                const catName = (state.categories[clue.round] && state.categories[clue.round][clue.catIndex]) || `Category ${clue.catIndex + 1}`;
                dailyDoubleLog.push({
                    clueNum: clue.num,
                    round: clue.round,
                    category: catName,
                    faceValue,
                    playerName: p.name,
                    playerIndex: pIdx,
                    wager: Number(clue.ddWager) || 0,
                    correct: clue.ddCorrect,
                    delta,
                    note: clue.note || ''
                });
            }
        } else {
            for (let i = 0; i < count; i++) {
                const r = (clue.responses && clue.responses[i]) || 0;
                const delta = impacts[i];
                if (clue.round === 1) players[i].round1 += delta;
                else players[i].round2 += delta;

                if (r === 1) {
                    players[i].correctCount++;
                    players[i].coryatScore += faceValue;
                } else if (r === -1) {
                    players[i].incorrectCount++;
                    if (rules.deductIncorrect) {
                        players[i].coryatScore -= faceValue;
                    }
                }
            }
        }
    }

    for (let i = 0; i < count; i++) {
        const p = players[i];
        p.preFinalScore = p.round1 + p.round2 + p.manual;
        p.finalEligible = rules.allowNegativeInFinal ? true : p.preFinalScore > 0;
        p.finalMaxWager = p.preFinalScore > 0 ? p.preFinalScore : (rules.allowNegativeInFinal ? 1000 : 0);

        const fj = (state.finalJeopardy.entries && state.finalJeopardy.entries[i]) || { wager: 0, result: 'pending', answer: '' };
        const rawWager = Math.max(0, Number(fj.wager) || 0);
        p.finalWager = p.finalEligible ? rawWager : 0;
        p.finalResult = p.finalEligible ? (fj.result || 'pending') : 'ineligible';
        p.finalAnswer = fj.answer || '';

        if (!p.finalEligible || p.finalResult === 'pending') {
            p.finalDelta = 0;
        } else if (p.finalResult === 'correct') {
            p.finalDelta = p.finalWager;
        } else if (p.finalResult === 'incorrect') {
            p.finalDelta = -p.finalWager;
        }

        p.totalScore = p.preFinalScore + p.finalDelta;
    }

    const sortedByTotal = [...players].sort((a, b) => b.totalScore - a.totalScore || b.correctCount - a.correctCount);
    const topScore = sortedByTotal.length ? sortedByTotal[0].totalScore : 0;

    sortedByTotal.forEach((p, idx) => {
        if (idx > 0 && p.totalScore === sortedByTotal[idx - 1].totalScore) {
            p.rank = sortedByTotal[idx - 1].rank;
        } else {
            p.rank = idx + 1;
        }
        p.leadGap = p.totalScore - topScore;
    });

    const rankCounts = new Map();
    players.forEach(p => rankCounts.set(p.rank, (rankCounts.get(p.rank) || 0) + 1));
    players.forEach(p => {
        p.tied = (rankCounts.get(p.rank) || 0) > 1;
    });

    const leaders = players.filter(p => p.rank === 1);

    const sortedPreFinal = [...players].sort((a, b) => b.preFinalScore - a.preFinalScore);
    const firstPre = sortedPreFinal[0];
    const secondPre = sortedPreFinal[1];
    let runawayStatus = 'Open Race';
    let runawayDetail = 'More than one player is still within striking distance before Final Jeopardy.';
    let isRunaway = false;

    if (cluesPlayed === 0) {
        runawayStatus = 'Not Started';
        runawayDetail = 'Score clues on the board to watch lead gaps and lock status update live.';
    } else if (firstPre && secondPre && firstPre.preFinalScore > 0 && firstPre.preFinalScore > Math.max(0, secondPre.preFinalScore) * 2) {
        isRunaway = true;
        const safeMaxWager = Math.max(0, firstPre.preFinalScore - Math.max(0, secondPre.preFinalScore) * 2 - 1);
        runawayStatus = 'Runaway Game';
        runawayDetail = `${firstPre.name} leads by more than double ${secondPre.name}. Safe lock wager ceiling is ${formatCurrency(safeMaxWager)}.`;
    } else if (firstPre && secondPre && firstPre.preFinalScore === secondPre.preFinalScore && firstPre.preFinalScore > 0) {
        runawayStatus = 'Tied at the Top';
        runawayDetail = `${firstPre.name} and ${secondPre.name} are knotted at ${formatCurrency(firstPre.preFinalScore)} heading into Final Jeopardy.`;
    } else if (firstPre && secondPre && firstPre.preFinalScore > 0 && secondPre.preFinalScore > 0) {
        const coverWager = Math.max(0, secondPre.preFinalScore * 2 - firstPre.preFinalScore + 1);
        runawayStatus = 'Live Final Race';
        runawayDetail = `To cover ${secondPre.name} doubling up, ${firstPre.name} needs a Final wager of at least ${formatCurrency(coverWager)}.`;
    }

    let biggestDD = null;
    for (const dd of dailyDoubleLog) {
        if (!biggestDD || Math.abs(dd.delta) > Math.abs(biggestDD.delta)) {
            biggestDD = dd;
        }
    }

    const finalScoredCount = players.filter(p => p.finalResult === 'correct' || p.finalResult === 'incorrect').length;

    return {
        players,
        standings: sortedByTotal,
        leaders,
        topScore,
        cluesPlayed,
        cluesRemaining: 60 - cluesPlayed,
        r1Played,
        r2Played,
        r1DdCount,
        r2DdCount,
        dailyDoublesUsed,
        tripleStumpers,
        dailyDoubleLog,
        biggestDD,
        isRunaway,
        runawayStatus,
        runawayDetail,
        finalScoredCount
    };
}

export function computePlayerScoreExcludingClue(state, playerIndex, excludeClueId) {
    let score = Number(state.players[playerIndex]?.manualAdjustment) || 0;
    const count = state.players.length;
    for (const clue of state.clues) {
        if (!clue.played || clue.id === excludeClueId) continue;
        const impacts = getClueImpacts(clue, state.rules, count);
        score += impacts[playerIndex] || 0;
    }
    return score;
}
