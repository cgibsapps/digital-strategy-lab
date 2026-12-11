export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function isLeagueInSeason(leagueCfg, dateObj = new Date()) {
    const month = dateObj.getMonth() + 1; // 1-12
    return leagueCfg.seasonMonths.includes(month);
}

export function computeTeamScore(team, leagueCfg) {
    const gp = team.wins + team.losses + (team.ties || 0);
    if (leagueCfg.usesPoints) {
        return team.wins * leagueCfg.pointsPerWin + (team.ties || 0) * leagueCfg.pointsPerTie;
    }
    return gp > 0 ? (team.wins + (team.ties || 0) * 0.5) / gp : 0;
}

export function analyzeTeamPaths(leagueCfg, allTeams, selectedTeam, simResults) {
    const baseGp = selectedTeam.wins + selectedTeam.losses + (selectedTeam.ties || 0);
    const gamesLeft = Math.max(0, leagueCfg.totalGames - baseGp);
    const simSlice = simResults.slice(0, Math.min(gamesLeft, 8));
    const simWins = simSlice.filter(r => r === 'W').length;
    const simLosses = simSlice.filter(r => r === 'L').length;

    const projWins = selectedTeam.wins + simWins;
    const projLosses = selectedTeam.losses + simLosses;
    const projTies = selectedTeam.ties || 0;
    const projRemaining = Math.max(0, gamesLeft - simSlice.length);

    const projectedTeam = {
        ...selectedTeam,
        wins: projWins,
        losses: projLosses,
        ties: projTies
    };

    // Rank inside conference (or single league table)
    const confPeers = allTeams
        .filter(t => leagueCfg.singleTable || t.conference === selectedTeam.conference)
        .map(t => (t.name === selectedTeam.name ? projectedTeam : t))
        .sort((a, b) => computeTeamScore(b, leagueCfg) - computeTeamScore(a, leagueCfg));

    const confRank = confPeers.findIndex(t => t.name === selectedTeam.name) + 1;
    const cutIdx = Math.min(leagueCfg.playoffSpotsPerConf - 1, confPeers.length - 1);
    const cutTeam = confPeers[cutIdx];
    const nextOutTeam = confPeers[Math.min(cutIdx + 1, confPeers.length - 1)];

    // Overall league rank (for draft order)
    const allSortedAsc = allTeams
        .map(t => (t.name === selectedTeam.name ? projectedTeam : t))
        .sort((a, b) => computeTeamScore(a, leagueCfg) - computeTeamScore(b, leagueCfg));
    const draftPos = allSortedAsc.findIndex(t => t.name === selectedTeam.name) + 1;
    const worstTeam = allSortedAsc[0];

    // Playoff math
    let playoffStatus = 'in';
    let playoffBadge = `In Playoff Spot (#${confRank})`;
    let playoffHeadline = 'Controls Own Playoff Destiny';
    let playoffAdvice = '';

    const cutScore = computeTeamScore(cutTeam, leagueCfg);
    const myScore = computeTeamScore(projectedTeam, leagueCfg);
    const maxPossibleScore = leagueCfg.usesPoints
        ? myScore + projRemaining * leagueCfg.pointsPerWin
        : (projWins + projRemaining) / leagueCfg.totalGames;

    if (confRank <= leagueCfg.playoffSpotsPerConf) {
        const bufferWins = leagueCfg.usesPoints
            ? Math.max(0, Math.floor((myScore - computeTeamScore(nextOutTeam, leagueCfg)) / leagueCfg.pointsPerWin))
            : Math.max(0, projWins - nextOutTeam.wins);
        const cushionGames = Math.min(projRemaining, bufferWins);
        const targetWinsNeeded = Math.max(0, Math.ceil(projRemaining * 0.55) - cushionGames);
        playoffStatus = 'in';
        playoffBadge = `Currently #${confRank} Seed`;
        playoffHeadline = projRemaining === 0
            ? 'Clinched Playoff Position'
            : `Controls Destiny — Win ${targetWinsNeeded} of Remaining ${projRemaining} to Stay Safe`;
        playoffAdvice = projRemaining === 0
            ? `Finished inside the top ${leagueCfg.playoffSpotsPerConf} (${selectedTeam.conference}). No help needed.`
            : `Sitting #${confRank} of ${confPeers.length} in ${selectedTeam.conference}. They can afford roughly ${Math.max(1, projRemaining - targetWinsNeeded)} loss(es) down the stretch and still stay above ${nextOutTeam.name}.`;
    } else if (maxPossibleScore < cutScore - 0.001) {
        playoffStatus = 'out';
        playoffBadge = 'Mathematically Eliminated';
        playoffHeadline = 'Playoff Door Is Closed';
        playoffAdvice = `Even winning all ${projRemaining} remaining game(s) leaves ${selectedTeam.name} behind ${cutTeam.name}'s current cut-line. Shift focus to player evaluation and next season.`;
    } else {
        const gapWins = leagueCfg.usesPoints
            ? Math.max(1, Math.ceil((cutScore - myScore) / leagueCfg.pointsPerWin))
            : Math.max(1, Math.ceil((cutTeam.wins - projWins) + 0.5));
        const mustWinCount = Math.min(projRemaining, Math.max(gapWins, Math.ceil(projRemaining * 0.72)));
        playoffStatus = 'bubble';
        playoffBadge = `#${confRank} • Chasing Cut-Line`;
        playoffHeadline = mustWinCount >= projRemaining && projRemaining > 0
            ? `Must Win Out (${projRemaining}-for-${projRemaining}) + Needs Help`
            : `Must Win At Least ${mustWinCount} of Last ${projRemaining}`;
        playoffAdvice = `Trailing ${cutTeam.name} (#${leagueCfg.playoffSpotsPerConf}) by ~${gapWins} game(s) in the standings. Losing more than ${Math.max(0, projRemaining - mustWinCount)} game(s) likely ends their playoff bid.`;
    }

    // #1 Draft Pick / Tank Path
    let tankBadge = `Projected Pick #${draftPos}`;
    let tankHeadline = '';
    let tankAdvice = '';

    if (leagueCfg.draftType === 'no-draft') {
        tankBadge = `Table Pos #${allSortedAsc.length - draftPos + 1} of ${allSortedAsc.length}`;
        tankHeadline = 'No College Draft in NWSL — Rebuild via Free Agency';
        tankAdvice = `${leagueCfg.draftNote} Currently #${draftPos} from the bottom, which puts ${selectedTeam.name} near the top of league waiver-wire priority rather than tanking for a rookie pick.`;
    } else if (draftPos === 1) {
        tankBadge = leagueCfg.draftType === 'lottery' ? '#1 Lottery Odds Leader' : 'Holds #1 Overall Pick';
        tankHeadline = leagueCfg.draftType === 'lottery'
            ? 'In Prime Position for Top #1 Lottery Balls'
            : 'Controls #1 Overall Pick — Keep Losing to Lock It';
        tankAdvice = `${selectedTeam.name} sits at the very bottom of the ${leagueCfg.label} table. ${leagueCfg.draftNote}`;
    } else if (draftPos <= 5) {
        const winsAboveWorst = Math.max(1, projWins - worstTeam.wins);
        tankBadge = `Top-5 Draft Range (#${draftPos})`;
        tankHeadline = `In Tank Range — Needs ${winsAboveWorst}+ Fewer Wins Than ${worstTeam.abbr}`;
        tankAdvice = `Only ${winsAboveWorst} win(s) ahead of ${worstTeam.name} for the bottom spot. To chase the #1 pick, they need to lose at least ${Math.min(projRemaining, Math.max(1, Math.ceil(projRemaining * 0.8)))} of their remaining ${projRemaining} game(s). ${leagueCfg.draftNote}`;
    } else {
        tankBadge = `Out of #1 Pick Race (#${draftPos})`;
        tankHeadline = 'Too Many Wins to Tank for #1';
        tankAdvice = `Sitting ${Math.max(1, projWins - worstTeam.wins)} wins ahead of ${worstTeam.name} (${worstTeam.wins}-${worstTeam.losses}). Even a full losing streak won't catch the bottom tier—push for playoffs or winning culture instead.`;
    }

    return {
        projectedTeam,
        baseGp,
        gamesLeft,
        projRemaining,
        simCount: simSlice.length,
        confRank,
        draftPos,
        cutTeam,
        worstTeam,
        playoffStatus,
        playoffBadge,
        playoffHeadline,
        playoffAdvice,
        tankBadge,
        tankHeadline,
        tankAdvice
    };
}

export function buildStretchReport(leagueCfg, team, analysis, sourceLabel) {
    const recStr = leagueCfg.usesPoints
        ? `${analysis.projectedTeam.wins}-${analysis.projectedTeam.losses}-${analysis.projectedTeam.ties} (${computeTeamScore(analysis.projectedTeam, leagueCfg)} pts)`
        : `${analysis.projectedTeam.wins}-${analysis.projectedTeam.losses}${analysis.projectedTeam.ties ? '-' + analysis.projectedTeam.ties : ''}`;

    return [
        `PLAYOFF PATH & TANK-A-THON REPORT — ${team.name.toUpperCase()} (${leagueCfg.label})`,
        `Projected Record: ${recStr} | Games Left: ${analysis.projRemaining} | Data: ${sourceLabel}`,
        '==================================================',
        '',
        `PLAYOFF PATH [${analysis.playoffBadge}]:`,
        `  ${analysis.playoffHeadline}`,
        `  ${analysis.playoffAdvice}`,
        '',
        `#1 DRAFT PICK / TANK PATH [${analysis.tankBadge}]:`,
        `  ${analysis.tankHeadline}`,
        `  ${analysis.tankAdvice}`,
        '',
        '(Generated via cgibsonlab.com/projects/playoff-tank-calculator/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Report ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
