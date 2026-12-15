export function escapeHtml(str) {
    return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch { ok = false; }
        document.body.removeChild(ta);
        return ok;
    }
}

export function formatParlayTicketText(parlay, stake, mode) {
    const modeLabel = mode === 'bonus' ? 'Bonus Bet (Stake Not Returned)' : 'Cash Wager';
    const header = `[UPSET PARLAY ENGINE] ${parlay.legCount}-Leg Parlay | Odds: ${parlay.americanOdds > 0 ? '+' : ''}${parlay.americanOdds.toLocaleString('en-US')} | Stake: $${stake.toFixed(2)} (${modeLabel}) | Payout: $${parlay.payout.toFixed(2)}`;
    const stats = `True Hit Prob (${parlay.legs?.[0]?.devigMethod || 'power'} devig): ${(parlay.trueProb * 100).toFixed(2)}% | Hold: ${(parlay.combinedHold * 100).toFixed(2)}% | Conv: ${(parlay.conversionRate * 100).toFixed(2)}% | Sweet Spot: ${(parlay.sweetSpotScore || 0).toFixed(3)}`;
    const legs = parlay.legs.map((l, i) => `  ${i + 1}. [${l.subLeague || l.sport}] ${l.teamName} (${(l.ml ?? l.lockedMl) > 0 ? '+' : ''}${l.ml ?? l.lockedMl}) — ${l.matchup} (${l.kickoffLabel || ''})`).join('\n');
    return `${header}\n${stats}\n${legs}`;
}

function csvCell(val) {
    const s = String(val ?? '');
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
}

export function buildMultiSportSheetCsv(parlays, defaultStake = 0.09) {
    const headers = [
        'Date', 'Sport',
        'Leg 1 Pick', 'Leg 1 Odds (ML)', 'Leg 1 Opp. Odds (ML)',
        'Leg 2 Pick (Optional)', 'Leg 2 Odds (ML)', 'Leg 2 Opp. Odds (ML)',
        'Leg 3 Pick (Optional)', 'Leg 3 Odds (ML)', 'Leg 3 Opp. Odds (ML)',
        'Leg 4 Pick (Optional)', 'Leg 4 Odds (ML)', 'Leg 4 Opp. Odds (ML)',
        'Leg 5 Pick (Optional)', 'Leg 5 Odds (ML)', 'Leg 5 Opp. Odds (ML)',
        'Stake ($)', 'Parlay Odds', 'True Hit Prob', 'Cash Payout', 'Conversion Rate', 'Result'
    ];

    const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York' }).format(new Date());
    const lines = [headers.map(csvCell).join(',')];

    for (const p of parlays) {
        const legs = p.legs || [];
        const sports = Array.from(new Set(legs.map(l => l.sport)));
        const sportCol = sports.length === 1 ? sports[0] : 'Multi-Sport';
        const row = [p.loggedAt ? String(p.loggedAt).slice(0, 10) : today, sportCol];

        for (let i = 0; i < 5; i++) {
            const leg = legs[i];
            if (leg) {
                const ml = leg.ml ?? leg.lockedMl ?? '';
                const opp = leg.oppMl ?? leg.lockedOppMl ?? '';
                const pickLabel = `${leg.teamName} ML (${leg.matchup}${leg.kickoffLabel ? `, ${leg.kickoffLabel}` : ''})`;
                row.push(pickLabel, ml, opp);
            } else {
                row.push('', '', '');
            }
        }

        const st = Number(p.stake) || defaultStake;
        const statusMap = { won: 'Win', lost: 'Loss', cashed_out: 'Cashed Out', open: 'Pending' };
        row.push(
            st.toFixed(2),
            p.americanOdds > 0 ? `+${p.americanOdds}` : `${p.americanOdds}`,
            `${((p.trueProb || 0) * 100).toFixed(2)}%`,
            Number(p.payout || 0).toFixed(2),
            `${((p.conversionRate || 0) * 100).toFixed(2)}%`,
            statusMap[p.status] || 'Pending'
        );
        lines.push(row.map(csvCell).join(','));
    }

    return lines.join('\n');
}

export function buildQuantSlateCsv(picks, bankroll = 1000) {
    const headers = [
        'League', 'Matchup', 'Kickoff', 'Pick', 'Side', 'FD_ML', 'Opp_ML',
        'Sharp_Source', 'Sharp_ML', 'Hold_Pct', 'Devig_Method',
        'Active_True_Prob_Pct', 'Power_Prob_Pct', 'Prop_Prob_Pct', 'Additive_Prob_Pct',
        'Power_Exponent_k', 'Fair_ML', 'Cash_Edge_Pct', 'Bonus_Conv_Pct',
        'Kelly_Pct', 'Kelly_Stake_USD', 'Line_Move', 'Score_100', 'Trap_Flag'
    ];
    const lines = [headers.map(csvCell).join(',')];
    for (const p of picks) {
        lines.push([
            p.subLeague, p.matchup, p.kickoffLabel, p.teamName, p.sideKey,
            p.ml, p.oppMl, p.sharpSource || '', p.sharpMl ?? '',
            (p.hold * 100).toFixed(2), p.devigMethod,
            (p.trueProb * 100).toFixed(3), (p.fdPowerProb * 100).toFixed(3),
            (p.propProb * 100).toFixed(3), (p.fdAdditiveProb * 100).toFixed(3),
            p.powerExponent.toFixed(4), p.fairAmerican,
            (p.sharpEdge * 100).toFixed(3), (p.bonusConversion * 100).toFixed(2),
            (p.kellyFraction * 100).toFixed(3), (p.kellyFraction * bankroll).toFixed(2),
            p.lineMovement?.label || '', p.upsetScore.toFixed(1), p.isTrapLongshot ? 'TRAP' : ''
        ].map(csvCell).join(','));
    }
    return lines.join('\n');
}

export function buildQuantSlateJson(picks, bankroll = 1000) {
    return JSON.stringify({
        exportedAt: new Date().toISOString(),
        bankrollUsd: bankroll,
        count: picks.length,
        picks: picks.map(p => ({
            league: p.subLeague,
            matchup: p.matchup,
            commenceTime: p.commenceTime,
            pick: p.teamName,
            side: p.sideKey,
            fanduelMl: p.ml,
            oppMl: p.oppMl,
            sharpSource: p.sharpSource,
            sharpMl: p.sharpMl,
            hold: Number(p.hold.toFixed(5)),
            devigMethod: p.devigMethod,
            trueProb: Number(p.trueProb.toFixed(6)),
            devigCompare: {
                power: Number(p.fdPowerProb.toFixed(6)),
                proportional: Number(p.propProb.toFixed(6)),
                additive: Number(p.fdAdditiveProb.toFixed(6)),
                powerExponent: Number(p.powerExponent.toFixed(4))
            },
            fairAmerican: p.fairAmerican,
            cashEdge: Number(p.sharpEdge.toFixed(5)),
            bonusConversion: Number(p.bonusConversion.toFixed(5)),
            kellyFraction: Number(p.kellyFraction.toFixed(5)),
            kellyStakeUsd: Number((p.kellyFraction * bankroll).toFixed(2)),
            lineMovement: p.lineMovement?.label || null,
            upsetScore: p.upsetScore,
            isTrapLongshot: p.isTrapLongshot
        }))
    }, null, 2);
}

export function triggerFileDownload(filename, content, mime = 'text/csv;charset=utf-8;') {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function triggerCsvDownload(filename, csvString) {
    triggerFileDownload(filename, csvString, 'text/csv;charset=utf-8;');
}

export function serializeParlayForVault(parlay, stake, mode) {
    const uid = `tix-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
    return {
        id: uid,
        fingerprint: parlay.id,
        loggedAt: new Date().toISOString(),
        stake: Number(Number(stake).toFixed(2)),
        mode: mode === 'cash' ? 'cash' : 'bonus',
        legCount: parlay.legCount,
        sports: parlay.sports || [],
        americanOdds: parlay.americanOdds,
        dec: Number(parlay.dec.toFixed(4)),
        payout: Number(parlay.payout.toFixed(2)),
        expectedCash: Number(parlay.expectedCash.toFixed(4)),
        conversionRate: Number(parlay.conversionRate.toFixed(4)),
        combinedHold: Number(parlay.combinedHold.toFixed(4)),
        trueProb: Number(parlay.trueProb.toFixed(6)),
        status: 'open',
        cashedOutAmount: null,
        legs: parlay.legs.map(l => ({
            gameId: l.gameId,
            sport: l.sport,
            subLeague: l.subLeague || l.sport,
            homeTeam: l.game?.homeTeam || '',
            awayTeam: l.game?.awayTeam || '',
            teamName: l.teamName,
            opponentName: l.opponentName,
            matchup: l.matchup,
            sideKey: l.sideKey,
            commenceTime: l.commenceTime || '',
            kickoffLabel: l.kickoffLabel || '',
            isEarlyLock: Boolean(l.isEarlyLock),
            lockedMl: l.ml,
            lockedOppMl: l.oppMl,
            lockedTrueProb: Number(l.trueProb.toFixed(6)),
            fdLink: l.fdLink || null,
            espnEventId: l.game?.espn?.eventId || null,
            espnSport: l.game?.espn?.sport || null,
            espnLeague: l.game?.espn?.league || null,
            status: 'pending',
            liveScoreLine: ''
        }))
    };
}

/**
 * Exports any 2-to-25 leg Optimal Parlay (1 row per leg + full explanation & toss-up risk)
 * so large parlays (6-25 legs) are never truncated to 5 columns.
 */
export function buildOptimalParlayCsv(optimalResult, stake = 0.09, mode = 'bonus') {
    const headers = [
        'Leg #', 'Sport', 'League', 'Pick', 'FanDuel ML', 'Opp ML',
        'Matchup', 'Kickoff (EST)', 'True Win %', 'FanDuel Hold %',
        'Strategy', 'Why Best For Sport', 'Toss-Up Risk Tier', 'Why Not Guaranteed'
    ];
    const lines = [headers.map(csvCell).join(',')];
    for (const item of (optimalResult.legs || [])) {
        const p = item.pick;
        lines.push([
            item.slotIdx + 1,
            p.sport,
            p.subLeague,
            p.teamName,
            p.ml,
            p.oppMl,
            p.matchup,
            p.kickoffLabel,
            `${(p.trueProb * 100).toFixed(2)}%`,
            `${(p.hold * 100).toFixed(2)}%`,
            optimalResult.strategy,
            item.whyBest,
            item.tossUp.badge,
            item.tossUp.bullets.join(' | ')
        ].map(csvCell).join(','));
    }
    if (optimalResult.parlay) {
        const par = optimalResult.parlay;
        lines.push('');
        lines.push([
            'PARLAY TOTAL',
            `${par.legCount} Legs`,
            Object.entries(optimalResult.sportBreakdown || {}).map(([k, v]) => `${k}:${v}`).join(' / '),
            `${mode === 'bonus' ? 'Bonus Bet' : 'Cash'} $${Number(stake).toFixed(2)}`,
            par.americanOdds > 0 ? `+${par.americanOdds}` : `${par.americanOdds}`,
            '',
            `Payout: $${optimalResult.cappedPayout.toFixed(2)}${optimalResult.hitsFanDuelCap ? ' (FD $1M Cap)' : ''}`,
            '',
            `${(par.trueProb * 100).toFixed(4)}%`,
            `${(par.combinedHold * 100).toFixed(2)}%`,
            optimalResult.strategy,
            `Conversion/EV Rate: ${(par.conversionRate * 100).toFixed(2)}%`,
            '',
            ''
        ].map(csvCell).join(','));
    }
    return lines.join('\n');
}
