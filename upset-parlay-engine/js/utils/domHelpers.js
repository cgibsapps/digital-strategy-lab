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
        try {
            ok = document.execCommand('copy');
        } catch {
            ok = false;
        }
        document.body.removeChild(ta);
        return ok;
    }
}

export function formatParlayTicketText(parlay, stake, mode) {
    const modeLabel = mode === 'bonus' ? 'Bonus Bet (Stake Not Returned)' : 'Cash Wager';
    const header = `[UPSET PARLAY ENGINE] ${parlay.legCount}-Leg Parlay | Odds: ${parlay.americanOdds > 0 ? '+' : ''}${parlay.americanOdds.toLocaleString('en-US')} | Stake: $${stake.toFixed(2)} (${modeLabel}) | Payout: $${parlay.payout.toFixed(2)}`;
    const stats = `True Hit Prob (Power Devig): ${(parlay.trueProb * 100).toFixed(2)}% | Hold: ${(parlay.combinedHold * 100).toFixed(2)}% | Conv: ${(parlay.conversionRate * 100).toFixed(2)}% | Sweet Spot: ${parlay.sweetSpotScore.toFixed(3)}`;
    const legs = parlay.legs.map((l, i) => `  ${i + 1}. [${l.subLeague}] ${l.teamName} (${l.ml > 0 ? '+' : ''}${l.ml}) — ${l.matchup} (${l.kickoffLabel})`).join('\n');
    return `${header}\n${stats}\n${legs}`;
}
