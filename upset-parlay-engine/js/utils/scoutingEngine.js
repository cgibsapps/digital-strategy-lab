/**
 * Zero-Hallucination Matchup Scouting & Live Intel Renderer (v1.2)
 * - Baseline layer: Strictly factual standings, scoreboard splits, venue, soccer L5 form,
 *   and FanDuel-vs-Sharp Power-Devig pricing math (no generic sport filler).
 * - Live Intel layer: Renders on-demand ESPN /summary + /schedule + /news facts
 *   (1-2 sentence team form briefs, actual L5 scores, official injury lists,
 *    H2H history, ESPN win predictor vs. FanDuel, and human beat headlines).
 */

import { formatAmerican, formatPct } from './mathEngine.js';
import { escapeHtml } from './domHelpers.js';

function parseSplitWinPct(recordStr) {
    if (!recordStr) return null;
    const parts = String(recordStr).split('-').map(Number);
    if (parts.length < 2 || parts.some(Number.isNaN)) return null;
    const total = parts.reduce((a, b) => a + b, 0);
    if (total <= 0) return null;
    return parts[0] / total;
}

function formatTeamSplitLine(teamName, stats, isHomeVenue) {
    if (!stats) {
        return `${teamName} (${isHomeVenue ? 'Home' : 'Away'}) — awaiting live ESPN game log.`;
    }
    const bits = [];
    if (stats.record) bits.push(`Overall ${stats.record}`);
    if (isHomeVenue && stats.homeRecord) bits.push(`Home ${stats.homeRecord}`);
    if (!isHomeVenue && stats.awayRecord) bits.push(`Road ${stats.awayRecord}`);
    if (stats.lastFiveForm) bits.push(`L5 Form: ${stats.lastFiveForm}`);
    else if (stats.lastTen) bits.push(`L10: ${stats.lastTen}`);
    if (stats.streak) bits.push(`Streak: ${stats.streak}`);
    if (stats.diff !== null && stats.diff !== undefined && stats.diff !== '') {
        const num = Number(stats.diff);
        bits.push(`Diff: ${Number.isFinite(num) && num > 0 ? `+${num}` : stats.diff}`);
    }
    return bits.length
        ? `${teamName}: ${bits.join(' · ')}.`
        : `${teamName} (${isHomeVenue ? 'Home' : 'Away'}).`;
}

export function buildPickScouting(pick) {
    const game = pick.game;
    const teamStats = pick.isHome ? game.homeStats : (pick.isDraw ? null : game.awayStats);
    const oppStats = pick.isHome ? game.awayStats : (pick.isDraw ? null : game.homeStats);

    const tags = [];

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
        tags.push({ label: '3WAY_DRAW', tone: 'cyan' });
    }
    if (pick.isEarlyLock) {
        tags.push({ label: 'EARLY_LOCK_<4PM', tone: 'purple' });
    }

    if (teamStats?.streak && /^W[2-9]|^W1\d/.test(teamStats.streak)) {
        tags.push({ label: `HOT_${teamStats.streak}`, tone: 'good' });
    }
    if (oppStats?.streak && /^L[2-9]|^L1\d/.test(oppStats.streak)) {
        tags.push({ label: `OPP_COLD_${oppStats.streak}`, tone: 'cyan' });
    }
    if (teamStats?.lastFiveForm) {
        tags.push({ label: `L5_${teamStats.lastFiveForm}`, tone: 'cyan' });
    } else if (teamStats?.lastTen) {
        const l10Pct = parseSplitWinPct(teamStats.lastTen);
        if (l10Pct !== null && l10Pct >= 0.6) {
            tags.push({ label: `L10_${teamStats.lastTen}`, tone: 'good' });
        }
    }
    if (teamStats?.diff !== null && teamStats?.diff !== undefined && Number(teamStats.diff) > 0 && pick.isUnderdog) {
        tags.push({ label: `POS_DIFF_+${teamStats.diff}`, tone: 'cyan' });
    }

    let teamProfile = '';
    let oppProfile = '';
    if (pick.isDraw) {
        teamProfile = formatTeamSplitLine(game.awayTeam, game.awayStats, false);
        oppProfile = formatTeamSplitLine(game.homeTeam, game.homeStats, true);
    } else {
        teamProfile = formatTeamSplitLine(pick.teamName, teamStats, pick.isHome);
        oppProfile = formatTeamSplitLine(pick.opponentName, oppStats, !pick.isHome);
    }

    let mathAngle = '';
    if (pick.isTrapLongshot) {
        mathAngle = `WARNING: Naive proportional devig exaggerates this blowout (${formatPct(pick.propProb)}), whereas Power Devig (k=${pick.powerExponent.toFixed(2)}) drops true win probability to ${formatPct(pick.fdPowerProb)}.`;
    } else if (pick.sharpPowerProb !== null) {
        const edgePct = (pick.sharpEdge * 100).toFixed(2);
        const edgeVerdict = pick.sharpEdge >= 0
            ? `FanDuel (${formatAmerican(pick.ml)}) beats ${pick.sharpSource}'s fair line (${formatAmerican(pick.fairAmerican)}) by +${edgePct}%`
            : `FanDuel (${formatAmerican(pick.ml)}) sits near ${pick.sharpSource}'s fair line (${formatAmerican(pick.fairAmerican)}) with a ${formatPct(pick.hold)} hold`;
        mathAngle = `${edgeVerdict} — ${formatPct(pick.trueProb)} true win prob and ${formatPct(pick.bonusConversion)} Bonus Bet conversion.`;
    } else {
        mathAngle = `FanDuel hold is ${formatPct(pick.hold)}; Power Devig prices ${pick.teamName} at ${formatPct(pick.trueProb)} true win probability (${formatPct(pick.bonusConversion)} Bonus Bet conversion).`;
    }

    const venue = game.espn?.venue || '';
    const scoreboardHeadline = game.espn?.headline || '';

    return {
        tags: tags.slice(0, 5),
        teamProfile,
        oppProfile,
        venue,
        scoreboardHeadline,
        mathAngle
    };
}

function formatShortAge(isoStr) {
    if (!isoStr) return '';
    const ms = Date.parse(isoStr);
    if (!Number.isFinite(ms)) return '';
    const diffHrs = Math.round((Date.now() - ms) / 3600_000);
    if (diffHrs < 1) return 'just now';
    if (diffHrs < 24) return `${diffHrs}h ago`;
    return `${Math.round(diffHrs / 24)}d ago`;
}

function renderL5Chips(lastFive) {
    if (!Array.isArray(lastFive) || !lastFive.length) return '';
    return `
        <div class="intel-l5-row" aria-label="Last 5 results">
            ${lastFive.map(g => {
                const res = String(g.result || '').toUpperCase();
                const tone = res === 'W' ? 'is-win' : (res === 'L' ? 'is-loss' : 'is-draw');
                const title = `${res || '?'} ${g.atVs || ''} ${g.opponent || ''} ${g.score || ''}`.trim();
                return `<span class="l5-chip ${tone}" title="${escapeHtml(title)}">${escapeHtml(res || '•')} ${escapeHtml(g.atVs || '')} ${escapeHtml(g.opponent || '')}${g.score ? ` ${escapeHtml(g.score)}` : ''}</span>`;
            }).join('')}
        </div>
    `;
}

function renderInjuryStrip(injuries) {
    if (!Array.isArray(injuries) || !injuries.length) {
        return '<p class="intel-muted">Injuries: None listed on ESPN game summary.</p>';
    }
    return `
        <div class="intel-injuries">
            <span class="intel-sub-lbl">INJURY REPORT:</span>
            ${injuries.map(inj => {
                const st = String(inj.status || '');
                const cls = /out|ir|injured|suspended/i.test(st) ? 'is-danger' : 'is-warn';
                return `<span class="inj-chip ${cls}">${escapeHtml(inj.name)}${inj.pos ? ` (${escapeHtml(inj.pos)})` : ''}: ${escapeHtml(st)}</span>`;
            }).join('')}
        </div>
    `;
}

/**
 * Renders the zero-hallucination live ESPN intel payload inside any Scouting Report drawer
 * or Matchup Sandbox card.
 */
export function renderLiveIntelMarkup(intel, pick, { compact = false } = {}) {
    if (!intel) {
        return '<p class="intel-loading">&gt; PULLING LIVE TEAM FORM, L5 SCORES, INJURIES &amp; WIRE FROM ESPN...</p>';
    }
    if (intel.error) {
        return `<p class="intel-muted">&gt; ${escapeHtml(intel.message || 'Live ESPN intel unavailable.')}</p>`;
    }

    // Order the two teams so the user's selected pick appears FIRST
    const pickIsHome = Boolean(pick?.isHome);
    const firstSide = pickIsHome ? intel.home : intel.away;
    const secondSide = pickIsHome ? intel.away : intel.home;
    const firstRole = pick?.isDraw ? 'AWAY' : (pickIsHome ? 'YOUR PICK (HOME)' : 'YOUR PICK (AWAY)');
    const secondRole = pick?.isDraw ? 'HOME' : (pickIsHome ? 'OPPONENT (AWAY)' : 'OPPONENT (HOME)');

    // Optional ESPN Predictor comparison vs FanDuel Power Devig
    let predictorHtml = '';
    if (intel.predictor && !pick?.isDraw) {
        const espnProb = pickIsHome ? intel.predictor.homeWinPct : intel.predictor.awayWinPct;
        if (espnProb !== null && espnProb !== undefined && pick) {
            const delta = espnProb - pick.trueProb;
            const tone = delta >= 0.025 ? 'is-good' : (delta <= -0.04 ? 'is-warn' : 'is-cyan');
            predictorHtml = `
                <div class="intel-meta-pill">
                    <span class="intel-sub-lbl">ESPN MODEL VS FANDUEL:</span>
                    ESPN gives <strong>${escapeHtml(pick.teamName)}</strong> <strong class="${tone}">${formatPct(espnProb, 1)}</strong>
                    vs. FanDuel Power-Devig <strong>${formatPct(pick.trueProb, 1)}</strong>
                    (${delta >= 0 ? '+' : ''}${(delta * 100).toFixed(1)} pts)
                </div>
            `;
        }
    }

    // Head-to-head strip
    let h2hHtml = '';
    if (Array.isArray(intel.headToHead) && intel.headToHead.length > 0) {
        h2hHtml = `
            <div class="intel-meta-pill">
                <span class="intel-sub-lbl">HEAD-TO-HEAD:</span>
                ${intel.headToHead.map(m => `<span class="h2h-chip">${m.date ? `${escapeHtml(m.date)}: ` : ''}${escapeHtml(m.summary)}</span>`).join(' ')}
            </div>
        `;
    }

    // Real human beat headlines (combine freshest from both teams, cap at 2 in compact mode or 3 in full mode)
    const combinedNews = [
        ...(firstSide?.news || []).map(n => ({ ...n, team: firstSide.team })),
        ...(secondSide?.news || []).map(n => ({ ...n, team: secondSide.team }))
    ]
        .sort((a, b) => Date.parse(b.published || 0) - Date.parse(a.published || 0))
        .slice(0, compact ? 2 : 3);

    const wireHtml = combinedNews.length > 0 ? `
        <div class="intel-wire">
            <span class="intel-sub-lbl">LATEST TEAM WIRE (ESPN):</span>
            <ul class="intel-wire-list">
                ${combinedNews.map(n => {
                    const age = formatShortAge(n.published);
                    const linkHtml = n.link
                        ? `<a href="${escapeHtml(n.link)}" target="_blank" rel="noopener noreferrer" class="intel-wire-link">${escapeHtml(n.headline)} &#8599;</a>`
                        : `<span>${escapeHtml(n.headline)}</span>`;
                    return `<li><strong class="is-cyan">[${escapeHtml(n.team)}]</strong> ${linkHtml}${age ? ` <span class="intel-age">(${escapeHtml(age)})</span>` : ''}</li>`;
                }).join('')}
            </ul>
        </div>
    ` : '';

    const cacheLabel = intel.servedFromCache ? ` (${intel.servedFromCache})` : '';

    return `
        <div class="intel-live-wrap">
            <div class="intel-header-line">
                <span class="is-good">&gt; VERIFIED MATCHUP REPORT (${escapeHtml(intel.source || 'espn-live')}${escapeHtml(cacheLabel)})</span>
                ${intel.venue ? `<span class="intel-venue">${escapeHtml(intel.venue)}</span>` : ''}
            </div>

            ${intel.previewArticle ? `
                <p class="intel-preview-headline"><strong>Preview:</strong> ${escapeHtml(intel.previewArticle.headline)}</p>
            ` : ''}

            <div class="intel-teams-grid ${compact ? 'is-compact' : ''}">
                <div class="intel-team-box">
                    <div class="intel-team-head">
                        <span class="intel-role">${escapeHtml(firstRole)}</span>
                        <strong>${escapeHtml(firstSide?.team || '')}</strong>
                    </div>
                    <p class="intel-brief">${escapeHtml(firstSide?.brief || '')}</p>
                    ${renderL5Chips(firstSide?.lastFive)}
                    ${renderInjuryStrip(firstSide?.injuries)}
                </div>

                <div class="intel-team-box">
                    <div class="intel-team-head">
                        <span class="intel-role">${escapeHtml(secondRole)}</span>
                        <strong>${escapeHtml(secondSide?.team || '')}</strong>
                    </div>
                    <p class="intel-brief">${escapeHtml(secondSide?.brief || '')}</p>
                    ${renderL5Chips(secondSide?.lastFive)}
                    ${renderInjuryStrip(secondSide?.injuries)}
                </div>
            </div>

            ${predictorHtml}
            ${h2hHtml}
            ${wireHtml}
        </div>
    `;
}

export function buildParlayScoutingBrief(parlay) {
    const legTimes = parlay.legs
        .map(l => ({ team: l.teamName, sport: l.sport, ms: Date.parse(l.commenceTime || 0), early: l.isEarlyLock, label: l.kickoffLabel }))
        .sort((a, b) => a.ms - b.ms);

    const earlyLegs = legTimes.filter(t => t.early);
    const lateLegs = legTimes.filter(t => !t.early);

    let pacingNote = '';
    if (earlyLegs.length > 0 && lateLegs.length > 0) {
        pacingNote = `Staggered Sweat / Cashout Window: ${earlyLegs.map(e => e.team).join(', ')} starts before 4:00 PM EST — if the early leg cashes, you unlock live cashout leverage before evening legs (${lateLegs.map(l => l.team).join(', ')}) begin.`;
    } else if (earlyLegs.length > 0) {
        pacingNote = `Early Afternoon Slate: All legs lock before 4:00 PM EST — place early before kickoff.`;
    } else {
        pacingNote = `Prime-Time / Later Slate: Zero pre-4:00 PM rush; all ${parlay.legCount} legs settle across upcoming evening/weekend windows.`;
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
