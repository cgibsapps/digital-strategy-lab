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
    const stats = `True Hit Prob (Power Devig): ${(parlay.trueProb * 100).toFixed(2)}% | Hold: ${(parlay.combinedHold * 100).toFixed(2)}% | Conv: ${(parlay.conversionRate * 100).toFixed(2)}% | Sweet Spot: ${(parlay.sweetSpotScore || 0).toFixed(3)}`;
    const legs = parlay.legs.map((l, i) => `  ${i + 1}. [${l.subLeague || l.sport}] ${l.teamName} (${(l.ml ?? l.lockedMl) > 0 ? '+' : ''}${l.ml ?? l.lockedMl}) — ${l.matchup} (${l.kickoffLabel || ''})`).join('\n');
    return `${header}\n${stats}\n${legs}`;
}

function csvCell(val) {
    const s = String(val ?? '');
    if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
    return s;
}

/**
 * Generates a Google Sheets-ready CSV matching the exact Multi-Sport 118 ($0.09) column layout
 * (Date, Sport, Legs 1-5 Pick / Odds / Opp Odds, Parlay Odds, Hit Prob, Payout, Conv Rate, Result).
 */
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

export function triggerCsvDownload(filename, csvString) {
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Converts an evaluated parlay object into a clean, compact Vault ticket for PARLAY_KV persistence.
 */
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
        status: 'open', // 'open' | 'won' | 'lost' | 'cashed_out'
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
            status: 'pending', // 'pending' | 'live' | 'win' | 'loss' | 'push'
            liveScoreLine: ''
        }))
    };
}
