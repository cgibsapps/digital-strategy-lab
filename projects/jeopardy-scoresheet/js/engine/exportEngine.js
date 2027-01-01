/**
 * Multi Format Export & Share Engine (100% In Browser)
 * Supports:
 *  1. Instant Binary PDF Download (.pdf) via built in PDF 1.4 writer
 *  2. Styled Print Report (Save as PDF via browser print layout)
 *  3. Email Recap: Mail App (mailto:), Gmail Web Compose, Plain Text Copy, Rich HTML Table Copy
 *  4. Excel Multi Tab Workbook (.xls SpreadsheetML with live SUM formulas)
 *  5. UTF-8 BOM CSV (.csv) for Excel / Google Sheets
 *  6. Lossless JSON Game File (.json) export & import
 *  7. Markdown Recap (.md)
 *  8. Group Chat / Text Message Podium Recap (copy)
 *  9. Shareable Podium Card PNG (.png) rendered via HTML5 Canvas
 * 10. Shareable Snapshot URL Hash (#game=...)
 */

import { computeGameAnalytics, formatCurrency, formatAccountingCurrency, getClueImpacts } from './scoringEngine.js';

export function slugifyFilename(text) {
    return String(text || 'jeopardy-game')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'jeopardy-game';
}

function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
        a.remove();
        URL.revokeObjectURL(url);
    }, 500);
}

function accuracyPct(p) {
    const attempts = p.correctCount + p.incorrectCount;
    if (!attempts) return '0%';
    return `${Math.round((p.correctCount / attempts) * 100)}%`;
}

/* ============================================================================
   1. TEXT, EMAIL, GROUP CHAT & MARKDOWN BUILDERS
   ============================================================================ */

export function buildEmailSubject(state) {
    const analytics = computeGameAnalytics(state);
    const leaderText = analytics.leaders.length > 1
        ? `Tie: ${analytics.leaders.map(l => l.name).join(' & ')}`
        : analytics.leaders[0].name;
    return `Jeopardy Scoresheet Recap: ${state.episodeTitle} (Leader: ${leaderText} at ${formatCurrency(analytics.topScore)})`;
}

export function buildEmailPlainBody(state) {
    const analytics = computeGameAnalytics(state);
    const lines = [];
    lines.push(`JEOPARDY SCORESHEET RECAP`);
    lines.push(`Episode: ${state.episodeTitle}`);
    lines.push(`Date: ${state.episodeDate || new Date().toISOString().slice(0, 10)}`);
    lines.push(`Progress: ${analytics.cluesPlayed} of 60 clues played (${analytics.dailyDoublesUsed} Daily Doubles, ${analytics.tripleStumpers} Triple Stumpers)`);
    if (state.episodeNotes) {
        lines.push(`Notes: ${state.episodeNotes}`);
    }
    lines.push('');
    lines.push('FINAL STANDINGS');
    lines.push('------------------------------------------------------------');
    analytics.standings.forEach(p => {
        const rankStr = p.tied ? `T${p.rank}` : `#${p.rank}`;
        const gapStr = p.rank === 1 ? 'Leader' : `${formatCurrency(p.leadGap)} behind`;
        lines.push(
            `${rankStr} ${p.name}: ${formatCurrency(p.totalScore)} (${gapStr}) | R1: ${formatCurrency(p.round1)}, R2: ${formatCurrency(p.round2)}, Final: ${formatCurrency(p.finalDelta, { showPlus: true })} | Coryat: ${formatCurrency(p.coryatScore)} | ${p.correctCount} right, ${p.incorrectCount} wrong (${accuracyPct(p)})`
        );
    });

    lines.push('');
    lines.push(`FINAL JEOPARDY (${state.finalJeopardy.category || 'Final Category'})`);
    if (state.finalJeopardy.clueNote) {
        lines.push(`Clue note: ${state.finalJeopardy.clueNote}`);
    }
    analytics.players.forEach(p => {
        const status = p.finalResult === 'ineligible'
            ? 'Not eligible'
            : `${formatCurrency(p.finalWager)} (${p.finalResult})`;
        lines.push(`* ${p.name}: ${status}`);
    });

    if (analytics.dailyDoubleLog.length) {
        lines.push('');
        lines.push('DAILY DOUBLE LOG');
        analytics.dailyDoubleLog.forEach(dd => {
            const outcome = dd.correct === true ? 'Correct' : (dd.correct === false ? 'Incorrect' : 'Pending');
            lines.push(`* Round ${dd.round} (${dd.category}, ${formatCurrency(dd.faceValue)}): ${dd.playerName} wagered ${formatCurrency(dd.wager)} (${outcome}, ${formatCurrency(dd.delta, { showPlus: true })})`);
        });
    }

    lines.push('');
    lines.push('Generated with Jeopardy Scoresheet & Live Host (cgibsonlab.com/projects/jeopardy-scoresheet/)');
    return lines.join('\n');
}

export function buildEmailRichHtml(state) {
    const analytics = computeGameAnalytics(state);
    const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const rows = analytics.standings.map(p => `
        <tr>
            <td style="padding:8px 10px;border-bottom:1px solid #d6dce8;font-weight:700;">${p.tied ? `T${p.rank}` : `#${p.rank}`}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #d6dce8;font-weight:600;">${esc(p.name)}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #d6dce8;text-align:right;font-weight:700;color:${p.totalScore < 0 ? '#b91c1c' : '#0b1630'};">${esc(formatCurrency(p.totalScore))}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #d6dce8;text-align:right;">${esc(formatCurrency(p.round1))}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #d6dce8;text-align:right;">${esc(formatCurrency(p.round2))}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #d6dce8;text-align:right;">${esc(formatCurrency(p.finalDelta, { showPlus: true }))}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #d6dce8;text-align:right;">${esc(formatCurrency(p.coryatScore))}</td>
            <td style="padding:8px 10px;border-bottom:1px solid #d6dce8;text-align:right;">${p.correctCount}/${p.correctCount + p.incorrectCount} (${accuracyPct(p)})</td>
        </tr>
    `).join('');

    return `
        <div style="font-family:system-ui,Segoe UI,Arial,sans-serif;color:#151b2b;max-width:720px;">
            <h2 style="margin:0 0 4px;color:#0b1630;">${esc(state.episodeTitle)}</h2>
            <p style="margin:0 0 14px;color:#475569;font-size:13px;">${esc(state.episodeDate)} | ${analytics.cluesPlayed} of 60 clues played | ${analytics.runawayStatus}</p>
            <table style="width:100%;border-collapse:collapse;font-size:13px;border:1px solid #cbd5e1;">
                <thead>
                    <tr style="background:#0b1630;color:#ffffff;">
                        <th style="padding:8px 10px;text-align:left;">Rank</th>
                        <th style="padding:8px 10px;text-align:left;">Player</th>
                        <th style="padding:8px 10px;text-align:right;">Final</th>
                        <th style="padding:8px 10px;text-align:right;">Round 1</th>
                        <th style="padding:8px 10px;text-align:right;">Round 2</th>
                        <th style="padding:8px 10px;text-align:right;">Final Delta</th>
                        <th style="padding:8px 10px;text-align:right;">Coryat</th>
                        <th style="padding:8px 10px;text-align:right;">Accuracy</th>
                    </tr>
                </thead>
                <tbody>${rows}</tbody>
            </table>
        </div>
    `.trim();
}

export function buildGroupChatRecap(state) {
    const analytics = computeGameAnalytics(state);
    const medals = { 1: '1st', 2: '2nd', 3: '3rd', 4: '4th', 5: '5th', 6: '6th' };
    const lines = [
        `JEOPARDY NIGHT: ${state.episodeTitle}`,
        `${analytics.cluesPlayed}/60 clues | ${analytics.runawayStatus}`,
        ''
    ];
    analytics.standings.forEach(p => {
        const place = p.tied ? `T-${medals[p.rank] || p.rank}` : (medals[p.rank] || `#${p.rank}`);
        lines.push(`${place} ${p.name}: ${formatCurrency(p.totalScore)} (${p.correctCount} right, ${p.incorrectCount} wrong)`);
    });
    if (analytics.biggestDD) {
        const dd = analytics.biggestDD;
        lines.push('');
        lines.push(`Biggest Daily Double: ${dd.playerName} (${formatCurrency(dd.delta, { showPlus: true })} in ${dd.category})`);
    }
    return lines.join('\n');
}

export function buildMarkdownRecap(state) {
    const analytics = computeGameAnalytics(state);
    const lines = [
        `# ${state.episodeTitle}`,
        '',
        `**Date:** ${state.episodeDate}  `,
        `**Clues Played:** ${analytics.cluesPlayed} / 60  `,
        `**Daily Doubles:** ${analytics.dailyDoublesUsed} | **Triple Stumpers:** ${analytics.tripleStumpers}  `,
        `**Race Status:** ${analytics.runawayStatus}`,
        ''
    ];
    if (state.episodeNotes) {
        lines.push(`> ${state.episodeNotes}`, '');
    }

    lines.push('## Standings & Final Jeopardy', '');
    lines.push('| Rank | Player | Round 1 | Round 2 | Manual | Pre Final | Final Wager | Final Result | Final Score | Lead Gap | Coryat | Accuracy |');
    lines.push('| :--- | :--- | ---: | ---: | ---: | ---: | ---: | :--- | ---: | ---: | ---: | ---: |');
    analytics.standings.forEach(p => {
        const rankStr = p.tied ? `T${p.rank}` : `${p.rank}`;
        const gapStr = p.rank === 1 ? 'Leader' : formatCurrency(p.leadGap);
        lines.push(`| ${rankStr} | ${p.name} | ${formatCurrency(p.round1)} | ${formatCurrency(p.round2)} | ${formatCurrency(p.manual, { showPlus: true })} | ${formatCurrency(p.preFinalScore)} | ${formatCurrency(p.finalWager)} | ${p.finalResult} | **${formatCurrency(p.totalScore)}** | ${gapStr} | ${formatCurrency(p.coryatScore)} | ${p.correctCount}/${p.correctCount + p.incorrectCount} (${accuracyPct(p)}) |`);
    });

    if (analytics.dailyDoubleLog.length) {
        lines.push('', '## Daily Doubles', '');
        lines.push('| Clue | Round | Category | Face Value | Player | Wager | Outcome | Impact |');
        lines.push('| :--- | :---: | :--- | ---: | :--- | ---: | :--- | ---: |');
        analytics.dailyDoubleLog.forEach(dd => {
            const outcome = dd.correct === true ? 'Correct' : (dd.correct === false ? 'Incorrect' : 'Pending');
            lines.push(`| #${dd.clueNum} | R${dd.round} | ${dd.category} | ${formatCurrency(dd.faceValue)} | ${dd.playerName} | ${formatCurrency(dd.wager)} | ${outcome} | ${formatCurrency(dd.delta, { showPlus: true })} |`);
        });
    }

    return lines.join('\n');
}

export function openMailtoEmail(state, recipients = '') {
    const subject = buildEmailSubject(state);
    let body = buildEmailPlainBody(state);
    // Keep mailto URI safely below OS/browser limits (~1800 chars encoded)
    if (body.length > 1450) {
        body = body.slice(0, 1400) + '\n\n[Truncated for mail app link limit. Use Copy Email Text for the full clue log.]';
    }
    const cleanTo = String(recipients || '').trim();
    const url = `mailto:${encodeURIComponent(cleanTo)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.location.href = url;
}

export function openGmailCompose(state, recipients = '') {
    const subject = buildEmailSubject(state);
    let body = buildEmailPlainBody(state);
    if (body.length > 1700) {
        body = body.slice(0, 1650) + '\n\n[Shortened for URL limit. Use Copy Email Text for full notes.]';
    }
    const cleanTo = String(recipients || '').trim();
    const url = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(cleanTo)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
}

export async function copyRichEmailTable(state) {
    const html = buildEmailRichHtml(state);
    const plain = buildEmailPlainBody(state);
    if (navigator.clipboard && window.ClipboardItem) {
        try {
            const item = new ClipboardItem({
                'text/html': new Blob([html], { type: 'text/html' }),
                'text/plain': new Blob([plain], { type: 'text/plain' })
            });
            await navigator.clipboard.write([item]);
            return true;
        } catch {
            // Fall back to plain text copy
        }
    }
    await navigator.clipboard.writeText(plain);
    return false;
}

/* ============================================================================
   2. INSTANT BINARY PDF GENERATOR (ZERO DEPENDENCIES, VALID PDF 1.4)
   ============================================================================ */

function sanitizePdfText(str) {
    return String(str ?? '')
        .replace(/[^\x20-\x7E]/g, ' ')
        .replace(/\\/g, '\\\\')
        .replace(/\(/g, '\\(')
        .replace(/\)/g, '\\)');
}

function wrapPdfText(text, maxChars) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    const lines = [];
    let current = '';
    for (const w of words) {
        if ((current + ' ' + w).trim().length <= maxChars) {
            current = (current + ' ' + w).trim();
        } else {
            if (current) lines.push(current);
            current = w.slice(0, maxChars);
        }
    }
    if (current) lines.push(current);
    return lines.length ? lines : [''];
}

export function buildBinaryPdfBytes(state) {
    const analytics = computeGameAnalytics(state);
    const pages = [];
    let cmds = [];

    const startNewPage = () => {
        if (cmds.length) pages.push(cmds.join('\n'));
        cmds = [];
    };

    const drawRect = (x, y, w, h, r, g, b) => {
        cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
        cmds.push(`${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
    };

    const drawLine = (x1, y1, x2, y2, r = 0.82, g = 0.85, b = 0.90, width = 0.6) => {
        cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} RG ${width} w`);
        cmds.push(`${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`);
    };

    const drawText = (x, y, text, { size = 10, bold = false, r = 0.08, g = 0.11, b = 0.17 } = {}) => {
        const font = bold ? 'F2' : 'F1';
        cmds.push(`${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)} rg`);
        cmds.push(`BT /${font} ${size} Tf ${x.toFixed(1)} ${y.toFixed(1)} Td (${sanitizePdfText(text)}) Tj ET`);
    };

    // PAGE 1: Executive Scorecard, Standings, Final Jeopardy, Daily Doubles
    // Navy header banner (Letter size: 612 x 792)
    drawRect(0, 712, 612, 80, 0.043, 0.086, 0.188);
    drawRect(0, 708, 612, 4, 0.788, 0.592, 0.102); // Gold bar
    drawText(40, 756, 'JEOPARDY SCORESHEET OFFICIAL RECAP', { size: 9, bold: true, r: 0.94, g: 0.80, b: 0.36 });
    drawText(40, 734, state.episodeTitle.slice(0, 62), { size: 17, bold: true, r: 1, g: 1, b: 1 });
    drawText(40, 719, `Date: ${state.episodeDate}   |   Clues Played: ${analytics.cluesPlayed} / 60   |   Status: ${analytics.runawayStatus}`, { size: 9, r: 0.82, g: 0.88, b: 0.96 });

    let y = 682;

    // Leader callout box
    drawRect(40, y - 34, 532, 44, 0.965, 0.957, 0.937);
    drawLine(40, y - 34, 572, y - 34, 0.84, 0.78, 0.62, 0.8);
    const leaderNames = analytics.leaders.map(l => l.name).join(' & ');
    drawText(52, y - 6, analytics.leaders.length > 1 ? 'CURRENT CO-LEADERS' : 'GAME LEADER', { size: 8, bold: true, r: 0.55, g: 0.40, b: 0.06 });
    drawText(52, y - 24, `${leaderNames} (${formatCurrency(analytics.topScore)})`, { size: 14, bold: true, r: 0.043, g: 0.086, b: 0.188 });
    drawText(330, y - 10, `Daily Doubles: ${analytics.dailyDoublesUsed}   |   Triple Stumpers: ${analytics.tripleStumpers}`, { size: 9, r: 0.25, g: 0.31, b: 0.42 });
    drawText(330, y - 25, analytics.runawayDetail.slice(0, 48), { size: 8.5, r: 0.25, g: 0.31, b: 0.42 });

    y -= 60;

    // Standings Table
    drawText(40, y, 'STANDINGS & SCORE BREAKDOWN', { size: 11, bold: true, r: 0.043, g: 0.086, b: 0.188 });
    y -= 16;

    // Table Header
    drawRect(40, y - 6, 532, 20, 0.09, 0.15, 0.28);
    const cols = [
        { x: 46, label: 'Rank' },
        { x: 82, label: 'Player' },
        { x: 196, label: 'Round 1' },
        { x: 256, label: 'Round 2' },
        { x: 316, label: 'Final' },
        { x: 374, label: 'Total' },
        { x: 440, label: 'Coryat' },
        { x: 504, label: 'Right/Wrong' }
    ];
    cols.forEach(c => drawText(c.x, y, c.label, { size: 8.5, bold: true, r: 1, g: 1, b: 1 }));
    y -= 22;

    analytics.standings.forEach((p, idx) => {
        if (idx % 2 === 1) {
            drawRect(40, y - 5, 532, 20, 0.96, 0.97, 0.99);
        }
        const rankStr = p.tied ? `T${p.rank}` : `#${p.rank}`;
        drawText(46, y, rankStr, { size: 9, bold: true });
        drawText(82, y, p.name.slice(0, 20), { size: 9, bold: p.rank === 1 });
        drawText(196, y, formatAccountingCurrency(p.round1), { size: 9 });
        drawText(256, y, formatAccountingCurrency(p.round2), { size: 9 });
        drawText(316, y, formatCurrency(p.finalDelta, { showPlus: true }), { size: 9 });
        drawText(374, y, formatAccountingCurrency(p.totalScore), {
            size: 9.5,
            bold: true,
            r: p.totalScore < 0 ? 0.72 : 0.04,
            g: p.totalScore < 0 ? 0.11 : 0.09,
            b: p.totalScore < 0 ? 0.11 : 0.19
        });
        drawText(440, y, formatAccountingCurrency(p.coryatScore), { size: 9 });
        drawText(504, y, `${p.correctCount} / ${p.incorrectCount} (${accuracyPct(p)})`, { size: 8.5 });
        drawLine(40, y - 6, 572, y - 6);
        y -= 21;
    });

    y -= 16;

    // Final Jeopardy Section
    drawText(40, y, `FINAL JEOPARDY: ${(state.finalJeopardy.category || 'Final Category').slice(0, 56)}`, { size: 11, bold: true, r: 0.043, g: 0.086, b: 0.188 });
    y -= 14;
    if (state.finalJeopardy.clueNote) {
        const noteLines = wrapPdfText(`Clue Note: ${state.finalJeopardy.clueNote}`, 92).slice(0, 2);
        noteLines.forEach(ln => {
            drawText(40, y, ln, { size: 8.5, r: 0.30, g: 0.35, b: 0.45 });
            y -= 12;
        });
    }
    y -= 4;
    drawRect(40, y - 5, 532, 18, 0.91, 0.93, 0.96);
    drawText(46, y, 'Player', { size: 8.5, bold: true });
    drawText(180, y, 'Pre Final', { size: 8.5, bold: true });
    drawText(265, y, 'Wager', { size: 8.5, bold: true });
    drawText(350, y, 'Outcome', { size: 8.5, bold: true });
    drawText(455, y, 'Final Total', { size: 8.5, bold: true });
    y -= 19;

    analytics.players.forEach(p => {
        drawText(46, y, p.name.slice(0, 22), { size: 8.5 });
        drawText(180, y, formatAccountingCurrency(p.preFinalScore), { size: 8.5 });
        drawText(265, y, p.finalEligible ? formatCurrency(p.finalWager) : 'Ineligible', { size: 8.5 });
        drawText(350, y, p.finalResult.toUpperCase(), { size: 8.5, bold: p.finalResult === 'correct' });
        drawText(455, y, formatAccountingCurrency(p.totalScore), { size: 8.5, bold: true });
        drawLine(40, y - 5, 572, y - 5);
        y -= 17;
    });

    y -= 18;

    // Daily Double Log
    drawText(40, y, 'DAILY DOUBLE SUMMARY', { size: 11, bold: true, r: 0.043, g: 0.086, b: 0.188 });
    y -= 16;
    if (!analytics.dailyDoubleLog.length) {
        drawText(40, y, 'No Daily Doubles recorded yet.', { size: 9, r: 0.35, g: 0.40, b: 0.48 });
        y -= 16;
    } else {
        analytics.dailyDoubleLog.slice(0, 6).forEach(dd => {
            const outcome = dd.correct === true ? 'Correct' : (dd.correct === false ? 'Incorrect' : 'Pending');
            const line = `Clue #${dd.clueNum} (R${dd.round}, ${dd.category.slice(0, 24)}): ${dd.playerName} wagered ${formatCurrency(dd.wager)} -> ${outcome} (${formatCurrency(dd.delta, { showPlus: true })})`;
            drawText(44, y, line.slice(0, 96), { size: 8.5 });
            y -= 14;
        });
    }

    // Footer Page 1
    drawLine(40, 44, 572, 44);
    drawText(40, 30, 'Jeopardy Scoresheet & Live Host | The Third Place at cgibsonlab.com', { size: 8, r: 0.45, g: 0.50, b: 0.58 });
    drawText(518, 30, 'Page 1 of 2', { size: 8, r: 0.45, g: 0.50, b: 0.58 });

    // PAGE 2: Played Clue Log
    startNewPage();
    drawRect(0, 742, 612, 50, 0.043, 0.086, 0.188);
    drawText(40, 764, `CLUE BY CLUE LOG: ${state.episodeTitle.slice(0, 52)}`, { size: 12, bold: true, r: 1, g: 1, b: 1 });
    drawText(40, 749, `Recorded Clues (${analytics.cluesPlayed} of 60)`, { size: 8.5, r: 0.85, g: 0.89, b: 0.96 });

    y = 718;
    drawRect(40, y - 5, 532, 18, 0.91, 0.93, 0.96);
    drawText(44, y, '#', { size: 8, bold: true });
    drawText(66, y, 'Rd', { size: 8, bold: true });
    drawText(90, y, 'Category', { size: 8, bold: true });
    drawText(224, y, 'Val', { size: 8, bold: true });
    drawText(268, y, 'Outcome & Player Impacts', { size: 8, bold: true });
    y -= 18;

    const playedClues = state.clues.filter(c => c.played);
    if (!playedClues.length) {
        drawText(44, y, 'No clues have been scored yet.', { size: 9, r: 0.40, g: 0.45, b: 0.52 });
    } else {
        for (const clue of playedClues) {
            if (y < 64) {
                drawLine(40, 44, 572, 44);
                drawText(40, 30, 'Jeopardy Scoresheet & Live Host | Continued', { size: 8, r: 0.45, g: 0.50, b: 0.58 });
                startNewPage();
                y = 750;
            }
            const cat = (state.categories[clue.round] && state.categories[clue.round][clue.catIndex]) || `Cat ${clue.catIndex + 1}`;
            const impacts = getClueImpacts(clue, state.rules);
            let summary = '';
            if (clue.isDailyDouble && clue.ddPlayerIndex !== null) {
                const pName = state.players[clue.ddPlayerIndex]?.name || `P${clue.ddPlayerIndex + 1}`;
                summary = `DD: ${pName} ${formatCurrency(impacts[clue.ddPlayerIndex], { showPlus: true })}`;
            } else if (clue.tripleStumper) {
                summary = 'Triple Stumper';
            } else {
                const parts = [];
                impacts.forEach((d, i) => {
                    if (d !== 0) parts.push(`${state.players[i].name.split(' ')[0]} ${formatCurrency(d, { showPlus: true })}`);
                });
                summary = parts.join(', ') || 'Played (no score change)';
            }
            if (clue.note) {
                summary += ` | ${clue.note}`;
            }

            drawText(44, y, String(clue.num), { size: 8 });
            drawText(66, y, `R${clue.round}`, { size: 8 });
            drawText(90, y, cat.slice(0, 24), { size: 8 });
            drawText(224, y, formatCurrency(clue.value), { size: 8 });
            drawText(268, y, summary.slice(0, 62), { size: 8 });
            drawLine(40, y - 4, 572, y - 4, 0.90, 0.92, 0.95, 0.4);
            y -= 14;
        }
    }

    drawLine(40, 44, 572, 44);
    drawText(40, 30, 'Jeopardy Scoresheet & Live Host | The Third Place at cgibsonlab.com', { size: 8, r: 0.45, g: 0.50, b: 0.58 });
    drawText(518, 30, `Page ${pages.length + 1} of ${pages.length + 1}`, { size: 8, r: 0.45, g: 0.50, b: 0.58 });
    pages.push(cmds.join('\n'));

    // Assemble PDF 1.4 objects
    const objects = [];
    const addObj = (content) => {
        objects.push(content);
        return objects.length;
    };

    const catalogId = addObj(''); // 1
    const pagesId = addObj(''); // 2
    const fontRegularId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'); // 3
    const fontBoldId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'); // 4

    const pageIds = [];
    for (const stream of pages) {
        const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
        const pageId = addObj(
            `<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontRegularId} 0 R /F2 ${fontBoldId} 0 R >> >> /Contents ${contentId} 0 R >>`
        );
        pageIds.push(pageId);
    }

    objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objects[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    for (let i = 0; i < objects.length; i++) {
        offsets.push(pdf.length);
        pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
    }
    const xrefOffset = pdf.length;
    pdf += `xref\n0 ${objects.length + 1}\n`;
    pdf += '0000000000 65535 f \n';
    for (let i = 1; i <= objects.length; i++) {
        pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

    return new TextEncoder().encode(pdf);
}

export function downloadBinaryPdf(state) {
    const bytes = buildBinaryPdfBytes(state);
    const blob = new Blob([bytes], { type: 'application/pdf' });
    triggerBlobDownload(blob, `${slugifyFilename(state.episodeTitle)}-scorecard.pdf`);
}

/* ============================================================================
   3. PRINT SCORECARD (SAVE AS VISUAL PDF)
   ============================================================================ */

export function buildPrintScorecardHtml(state) {
    const analytics = computeGameAnalytics(state);
    const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const maxAbs = Math.max(1000, ...analytics.players.map(p => Math.abs(p.totalScore)));

    const standingsRows = analytics.standings.map(p => `
        <tr>
            <td>${p.tied ? `T${p.rank}` : `#${p.rank}`}</td>
            <td><strong>${esc(p.name)}</strong></td>
            <td class="num">${esc(formatAccountingCurrency(p.round1))}</td>
            <td class="num">${esc(formatAccountingCurrency(p.round2))}</td>
            <td class="num">${esc(formatCurrency(p.manual, { showPlus: true }))}</td>
            <td class="num">${esc(formatCurrency(p.finalDelta, { showPlus: true }))}</td>
            <td class="num"><strong>${esc(formatAccountingCurrency(p.totalScore))}</strong></td>
            <td class="num">${esc(formatAccountingCurrency(p.coryatScore))}</td>
            <td class="num">${p.correctCount} / ${p.incorrectCount} (${accuracyPct(p)})</td>
        </tr>
    `).join('');

    const barsHtml = analytics.standings.map(p => {
        const pct = Math.min(100, Math.round((Math.abs(p.totalScore) / maxAbs) * 100));
        return `
            <div class="print-bar-row">
                <span class="print-bar-name">${esc(p.name)}</span>
                <div class="print-bar-track">
                    <div class="print-bar-fill ${p.totalScore < 0 ? 'is-neg' : ''}" style="width:${Math.max(4, pct)}%;"></div>
                </div>
                <span class="print-bar-val">${esc(formatCurrency(p.totalScore))}</span>
            </div>
        `;
    }).join('');

    const ddRows = analytics.dailyDoubleLog.length
        ? analytics.dailyDoubleLog.map(dd => `
            <tr>
                <td>#${dd.clueNum}</td>
                <td>Round ${dd.round}</td>
                <td>${esc(dd.category)}</td>
                <td>${esc(dd.playerName)}</td>
                <td class="num">${esc(formatCurrency(dd.wager))}</td>
                <td>${dd.correct === true ? 'Correct' : (dd.correct === false ? 'Incorrect' : 'Pending')}</td>
                <td class="num">${esc(formatCurrency(dd.delta, { showPlus: true }))}</td>
            </tr>
        `).join('')
        : '<tr><td colspan="7">No Daily Doubles recorded yet.</td></tr>';

    return `
        <div class="print-sheet">
            <header class="print-header">
                <div>
                    <div class="print-kicker">THE THIRD PLACE | JEOPARDY SCORESHEET</div>
                    <h1>${esc(state.episodeTitle)}</h1>
                    <p>${esc(state.episodeDate)} | ${analytics.cluesPlayed} of 60 clues played | ${analytics.dailyDoublesUsed} Daily Doubles | ${analytics.tripleStumpers} Triple Stumpers</p>
                </div>
                <div class="print-leader-box">
                    <span>${analytics.leaders.length > 1 ? 'Co Leaders' : 'Leader'}</span>
                    <strong>${esc(analytics.leaders.map(l => l.name).join(' & '))}</strong>
                    <em>${esc(formatCurrency(analytics.topScore))}</em>
                </div>
            </header>

            <section class="print-section">
                <h2>Standings &amp; Analytics</h2>
                <table class="print-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Player</th>
                            <th class="num">Round 1</th>
                            <th class="num">Round 2</th>
                            <th class="num">Manual</th>
                            <th class="num">Final</th>
                            <th class="num">Total</th>
                            <th class="num">Coryat</th>
                            <th class="num">Right / Wrong</th>
                        </tr>
                    </thead>
                    <tbody>${standingsRows}</tbody>
                </table>
            </section>

            <section class="print-section">
                <h2>Score Comparison</h2>
                <div class="print-bars">${barsHtml}</div>
            </section>

            <section class="print-section">
                <h2>Final Jeopardy: ${esc(state.finalJeopardy.category || 'Final Category')}</h2>
                ${state.finalJeopardy.clueNote ? `<p class="print-note">${esc(state.finalJeopardy.clueNote)}</p>` : ''}
                <table class="print-table">
                    <thead>
                        <tr>
                            <th>Player</th>
                            <th class="num">Pre Final</th>
                            <th class="num">Wager</th>
                            <th>Result</th>
                            <th class="num">Ending Score</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${analytics.players.map(p => `
                            <tr>
                                <td>${esc(p.name)}</td>
                                <td class="num">${esc(formatAccountingCurrency(p.preFinalScore))}</td>
                                <td class="num">${p.finalEligible ? esc(formatCurrency(p.finalWager)) : 'Ineligible'}</td>
                                <td>${esc(p.finalResult)}</td>
                                <td class="num"><strong>${esc(formatAccountingCurrency(p.totalScore))}</strong></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </section>

            <section class="print-section">
                <h2>Daily Double Log</h2>
                <table class="print-table">
                    <thead>
                        <tr>
                            <th>Clue</th>
                            <th>Round</th>
                            <th>Category</th>
                            <th>Player</th>
                            <th class="num">Wager</th>
                            <th>Outcome</th>
                            <th class="num">Impact</th>
                        </tr>
                    </thead>
                    <tbody>${ddRows}</tbody>
                </table>
            </section>
        </div>
    `;
}

/* ============================================================================
   4. CSV, EXCEL WORKBOOK (.xls SpreadsheetML), MARKDOWN & JSON EXPORTS
   ============================================================================ */

function csvEscape(val) {
    const str = String(val ?? '');
    if (/[",\n\r]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}

export function downloadCsv(state) {
    const analytics = computeGameAnalytics(state);
    const pNames = state.players.map(p => p.name);
    const rows = [];

    rows.push(['Episode', state.episodeTitle, 'Date', state.episodeDate, 'Clues Played', analytics.cluesPlayed]);
    rows.push([]);
    rows.push(['STANDINGS SUMMARY']);
    rows.push(['Rank', 'Player', 'Round 1', 'Round 2', 'Manual Adj', 'Pre Final', 'Final Wager', 'Final Result', 'Final Delta', 'Final Score', 'Lead Gap', 'Coryat Score', 'Correct', 'Incorrect', 'Accuracy']);
    analytics.standings.forEach(p => {
        rows.push([
            p.tied ? `T${p.rank}` : p.rank,
            p.name,
            p.round1,
            p.round2,
            p.manual,
            p.preFinalScore,
            p.finalWager,
            p.finalResult,
            p.finalDelta,
            p.totalScore,
            p.leadGap,
            p.coryatScore,
            p.correctCount,
            p.incorrectCount,
            accuracyPct(p)
        ]);
    });

    rows.push([]);
    rows.push(['CLUE BY CLUE TRACKER']);
    rows.push([
        'Clue #', 'Round', 'Category', 'Value', 'Played', 'Daily Double', 'DD Player', 'DD Wager', 'DD Result', 'Triple Stumper', 'Notes',
        ...pNames.map(n => `${n} Impact`)
    ]);

    state.clues.forEach(c => {
        const cat = (state.categories[c.round] && state.categories[c.round][c.catIndex]) || `Category ${c.catIndex + 1}`;
        const impacts = getClueImpacts(c, state.rules);
        const ddPlayer = c.isDailyDouble && c.ddPlayerIndex !== null ? pNames[c.ddPlayerIndex] : '';
        const ddRes = c.isDailyDouble ? (c.ddCorrect === true ? 'Correct' : (c.ddCorrect === false ? 'Incorrect' : 'Pending')) : '';
        rows.push([
            c.num,
            c.round === 1 ? 'Jeopardy' : 'Double Jeopardy',
            cat,
            c.value,
            c.played ? 'Yes' : 'No',
            c.isDailyDouble ? 'Yes' : 'No',
            ddPlayer,
            c.isDailyDouble ? c.ddWager : '',
            ddRes,
            c.tripleStumper ? 'Yes' : 'No',
            c.note || '',
            ...impacts
        ]);
    });

    const csvString = '\uFEFF' + rows.map(r => r.map(csvEscape).join(',')).join('\r\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    triggerBlobDownload(blob, `${slugifyFilename(state.episodeTitle)}-scoresheet.csv`);
}

function xmlEsc(v) {
    return String(v ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

export function downloadExcelWorkbook(state) {
    const analytics = computeGameAnalytics(state);
    const pNames = state.players.map(p => p.name);

    const cell = (val, type = 'String', style = 'sBody', formula = '') => {
        const fAttr = formula ? ` ss:Formula="${xmlEsc(formula)}"` : '';
        return `<Cell ss:StyleID="${style}"${fAttr}><Data ss:Type="${type}">${xmlEsc(val)}</Data></Cell>`;
    };

    // Sheet 1: Standings & Final (with live formulas referencing Clue Tracker!)
    const s1Rows = [];
    s1Rows.push(`<Row>${cell('Jeopardy Scoresheet & Live Standings', 'String', 'sTitle')}</Row>`);
    s1Rows.push(`<Row>${cell(state.episodeTitle, 'String', 'sSub')}${cell(state.episodeDate, 'String', 'sSub')}</Row>`);
    s1Rows.push('<Row></Row>');
    s1Rows.push('<Row>' + [
        'Rank', 'Player', 'Round 1', 'Round 2', 'Manual Adj', 'Pre Final', 'Final Wager', 'Final Result', 'Final Delta', 'Final Score', 'Coryat Score', 'Correct', 'Incorrect'
    ].map(h => cell(h, 'String', 'sHead')).join('') + '</Row>');

    analytics.players.forEach((p, idx) => {
        const r = idx + 5; // Excel 1-indexed row for player
        const clueCol = String.fromCharCode(74 + idx); // J..O in Clue Tracker (col 10..15)
        s1Rows.push('<Row>' + [
            cell(p.rank, 'Number', 'sBody'),
            cell(p.name, 'String', 'sBold'),
            cell(p.round1, 'Number', 'sCurrency', `=SUM('Clue Tracker'!${clueCol}2:${clueCol}31)`),
            cell(p.round2, 'Number', 'sCurrency', `=SUM('Clue Tracker'!${clueCol}32:${clueCol}61)`),
            cell(p.manual, 'Number', 'sCurrency'),
            cell(p.preFinalScore, 'Number', 'sCurrency', `=SUM(C${r}:E${r})`),
            cell(p.finalWager, 'Number', 'sCurrency'),
            cell(p.finalResult, 'String', 'sBody'),
            cell(p.finalDelta, 'Number', 'sCurrency'),
            cell(p.totalScore, 'Number', 'sCurrencyBold', `=F${r}+I${r}`),
            cell(p.coryatScore, 'Number', 'sCurrency'),
            cell(p.correctCount, 'Number', 'sBody'),
            cell(p.incorrectCount, 'Number', 'sBody')
        ].join('') + '</Row>');
    });

    // Sheet 2: Clue Tracker (60 rows)
    const s2Rows = [];
    s2Rows.push('<Row>' + [
        'Clue #', 'Round', 'Category', 'Value', 'Played', 'Daily Double', 'DD Player', 'DD Wager', 'Notes',
        ...pNames
    ].map(h => cell(h, 'String', 'sHead')).join('') + '</Row>');

    state.clues.forEach(c => {
        const cat = (state.categories[c.round] && state.categories[c.round][c.catIndex]) || `Category ${c.catIndex + 1}`;
        const impacts = getClueImpacts(c, state.rules);
        const ddPlayer = c.isDailyDouble && c.ddPlayerIndex !== null ? pNames[c.ddPlayerIndex] : '';
        s2Rows.push('<Row>' + [
            cell(c.num, 'Number', 'sBody'),
            cell(c.round === 1 ? 'Jeopardy' : 'Double Jeopardy', 'String', 'sBody'),
            cell(cat, 'String', 'sBody'),
            cell(c.value, 'Number', 'sCurrency'),
            cell(c.played ? 'Yes' : 'No', 'String', 'sBody'),
            cell(c.isDailyDouble ? 'Yes' : 'No', 'String', 'sBody'),
            cell(ddPlayer, 'String', 'sBody'),
            cell(c.isDailyDouble ? c.ddWager : 0, 'Number', 'sCurrency'),
            cell(c.note || '', 'String', 'sBody'),
            ...impacts.map(v => cell(v, 'Number', 'sCurrency'))
        ].join('') + '</Row>');
    });

    const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="sTitle"><Font ss:Bold="1" ss:Size="14" ss:Color="#0B1630"/></Style>
  <Style ss:ID="sSub"><Font ss:Size="10" ss:Color="#475569"/></Style>
  <Style ss:ID="sHead"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#0B1630" ss:Pattern="Solid"/></Style>
  <Style ss:ID="sBody"><Font ss:Size="10"/></Style>
  <Style ss:ID="sBold"><Font ss:Bold="1" ss:Size="10"/></Style>
  <Style ss:ID="sCurrency"><NumberFormat ss:Format="$#,##0;($#,##0);&quot;$0&quot;"/></Style>
  <Style ss:ID="sCurrencyBold"><Font ss:Bold="1"/><NumberFormat ss:Format="$#,##0;($#,##0);&quot;$0&quot;"/></Style>
 </Styles>
 <Worksheet ss:Name="Standings &amp; Final"><Table>${s1Rows.join('')}</Table></Worksheet>
 <Worksheet ss:Name="Clue Tracker"><Table>${s2Rows.join('')}</Table></Worksheet>
</Workbook>`;

    const blob = new Blob([workbookXml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    triggerBlobDownload(blob, `${slugifyFilename(state.episodeTitle)}-workbook.xls`);
}

export function downloadMarkdown(state) {
    const md = buildMarkdownRecap(state);
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8;' });
    triggerBlobDownload(blob, `${slugifyFilename(state.episodeTitle)}-recap.md`);
}

export function downloadJsonBackup(state) {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8;' });
    triggerBlobDownload(blob, `${slugifyFilename(state.episodeTitle)}-backup.json`);
}

/* ============================================================================
   5. HIGH DPI PODIUM CARD PNG GENERATOR (CANVAS)
   ============================================================================ */

export function downloadScoreboardPng(state) {
    const analytics = computeGameAnalytics(state);
    const canvas = document.createElement('canvas');
    const width = 1200;
    const height = 760;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Background navy gradient
    const grad = ctx.createLinearGradient(0, 0, width, height);
    grad.addColorStop(0, '#091229');
    grad.addColorStop(1, '#14264e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Top gold rule
    ctx.fillStyle = '#d4a12a';
    ctx.fillRect(0, 0, width, 10);

    // Header
    ctx.fillStyle = '#e7c266';
    ctx.font = '700 18px system-ui, -apple-system, sans-serif';
    ctx.fillText('THE THIRD PLACE  |  JEOPARDY SCORESHEET RECAP', 56, 64);

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 38px Georgia, serif';
    ctx.fillText(state.episodeTitle.slice(0, 48), 56, 114);

    ctx.fillStyle = '#b9c8e6';
    ctx.font = '500 20px system-ui, -apple-system, sans-serif';
    ctx.fillText(`${state.episodeDate}  |  ${analytics.cluesPlayed} of 60 Clues Played  |  ${analytics.runawayStatus}`, 56, 150);

    // Standings Bars
    const maxAbs = Math.max(1000, ...analytics.players.map(p => Math.abs(p.totalScore)));
    const startY = 205;
    const rowH = 76;

    analytics.standings.forEach((p, idx) => {
        const y = startY + idx * rowH;

        // Card backdrop
        ctx.fillStyle = p.rank === 1 ? 'rgba(212, 161, 42, 0.16)' : 'rgba(255, 255, 255, 0.06)';
        ctx.fillRect(56, y, width - 112, 62);
        if (p.rank === 1) {
            ctx.strokeStyle = '#d4a12a';
            ctx.lineWidth = 2;
            ctx.strokeRect(56, y, width - 112, 62);
        }

        // Rank badge
        ctx.fillStyle = p.rank === 1 ? '#f5cb5c' : '#94a8cf';
        ctx.font = '800 22px system-ui, sans-serif';
        ctx.fillText(p.tied ? `T${p.rank}` : `#${p.rank}`, 78, y + 39);

        // Player name
        ctx.fillStyle = '#ffffff';
        ctx.font = '700 22px system-ui, sans-serif';
        ctx.fillText(p.name.slice(0, 20), 144, y + 38);

        // Bar
        const barX = 420;
        const barMaxW = 430;
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        ctx.fillRect(barX, y + 20, barMaxW, 22);

        const barW = Math.max(10, Math.round((Math.abs(p.totalScore) / maxAbs) * barMaxW));
        ctx.fillStyle = p.totalScore < 0 ? '#dc2626' : (p.rank === 1 ? '#e0aa2b' : '#4f86f7');
        ctx.fillRect(barX, y + 20, barW, 22);

        // Score & accuracy
        ctx.fillStyle = p.totalScore < 0 ? '#fca5a5' : '#ffffff';
        ctx.font = '800 26px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'right';
        ctx.fillText(formatCurrency(p.totalScore), width - 78, y + 33);

        ctx.fillStyle = '#a5b7d9';
        ctx.font = '500 14px system-ui, sans-serif';
        ctx.fillText(`${p.correctCount} right, ${p.incorrectCount} wrong | Coryat ${formatCurrency(p.coryatScore)}`, width - 78, y + 53);
        ctx.textAlign = 'left';
    });

    // Footer
    ctx.fillStyle = '#8fa4cc';
    ctx.font = '500 16px system-ui, sans-serif';
    ctx.fillText('cgibsonlab.com/projects/jeopardy-scoresheet/', 56, height - 30);

    canvas.toBlob((blob) => {
        if (blob) {
            triggerBlobDownload(blob, `${slugifyFilename(state.episodeTitle)}-scoreboard.png`);
        }
    }, 'image/png');
}

/* ============================================================================
   6. URL HASH SNAPSHOT SHARE LINK (#game=...)
   ============================================================================ */

export function buildShareSnapshotUrl(state) {
    // Compact snapshot keeps URL short while preserving full scores, settings, and played clues
    const compact = {
        v: 2,
        t: state.episodeTitle,
        d: state.episodeDate,
        n: state.episodeNotes,
        p: state.players.map(p => [p.name, p.manualAdjustment || 0]),
        c1: state.categories[1],
        c2: state.categories[2],
        r: state.rules,
        fj: state.finalJeopardy,
        pc: state.clues
            .filter(c => c.played)
            .map(c => [
                c.num,
                c.isDailyDouble ? 1 : 0,
                c.ddPlayerIndex,
                c.ddWager,
                c.ddCorrect,
                c.responses,
                c.tripleStumper ? 1 : 0,
                c.note || ''
            ])
    };
    const json = JSON.stringify(compact);
    const bytes = new TextEncoder().encode(json);
    let bin = '';
    bytes.forEach(b => { bin += String.fromCharCode(b); });
    const encoded = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    const baseUrl = window.location.href.split('#')[0];
    return `${baseUrl}#game=${encoded}`;
}

export function parseShareSnapshotHash(hash, freshStateFactory) {
    if (!hash || !hash.startsWith('#game=')) return null;
    try {
        let b64 = hash.slice(6).replace(/-/g, '+').replace(/_/g, '/');
        while (b64.length % 4) b64 += '=';
        const bin = atob(b64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const compact = JSON.parse(new TextDecoder().decode(bytes));
        if (!compact || !Array.isArray(compact.p) || compact.p.length !== 6) return null;

        const state = freshStateFactory('blankCustom');
        state.episodeTitle = compact.t || state.episodeTitle;
        state.episodeDate = compact.d || state.episodeDate;
        state.episodeNotes = compact.n || '';
        state.players = compact.p.map((item, idx) => ({
            id: `p${idx + 1}`,
            name: String(item[0] || `Player ${idx + 1}`),
            manualAdjustment: Number(item[1]) || 0
        }));
        if (Array.isArray(compact.c1) && compact.c1.length === 6) state.categories[1] = compact.c1;
        if (Array.isArray(compact.c2) && compact.c2.length === 6) state.categories[2] = compact.c2;
        if (compact.r) state.rules = { ...state.rules, ...compact.r };
        // Sync clue values to rules
        state.clues.forEach(c => {
            const vals = c.round === 1 ? state.rules.r1Values : state.rules.r2Values;
            c.value = Number(vals[c.rowIndex]) || c.value;
        });
        if (compact.fj) state.finalJeopardy = compact.fj;
        if (Array.isArray(compact.pc)) {
            compact.pc.forEach(row => {
                const clue = state.clues.find(c => c.num === row[0]);
                if (!clue) return;
                clue.played = true;
                clue.isDailyDouble = Boolean(row[1]);
                clue.ddPlayerIndex = row[2];
                clue.ddWager = Number(row[3]) || 0;
                clue.ddCorrect = row[4];
                clue.responses = Array.isArray(row[5]) ? row[5] : [0, 0, 0, 0, 0, 0];
                clue.tripleStumper = Boolean(row[6]);
                clue.note = row[7] || '';
            });
        }
        return state;
    } catch {
        return null;
    }
}
