import { renderRadarToDataUrl } from './radarRenderer.js';

export const PDF_THEMES = [
    {
        id: 'twilight',
        name: 'Twilight Keepsake',
        badge: 'Dark Purple',
        purpose: 'Best for phones, tablets & keeping the dreamlike screen vibe.',
        swatches: ['#12092c', '#2a1659', '#f0abfc', '#67e8f9']
    },
    {
        id: 'hybrid',
        name: 'Twilight Cover + Light Pages',
        badge: 'Hybrid',
        purpose: 'Dramatic purple cover banner with crisp light-paper pages inside.',
        swatches: ['#180c3b', '#f0abfc', '#fcfbff', '#4c1d95']
    },
    {
        id: 'light',
        name: 'Print-Friendly Paper',
        badge: 'Light Paper',
        purpose: 'Ink-friendly white paper with purple accents for printing or notes.',
        swatches: ['#ffffff', '#f3ecff', '#5b21b6', '#1e1b2e']
    }
];

const PALETTES = {
    twilight: {
        isDarkBody: true,
        isDarkCover: true,
        radarTheme: 'dark',
        pageBg: [17, 9, 41],
        coverBg: [26, 13, 62],
        coverTitle: [255, 255, 255],
        coverSub: [252, 211, 77],
        coverEyebrow: [103, 232, 249],
        coverBody: [226, 232, 240],
        coverPillBg: [13, 8, 33],
        coverPillBorder: [240, 171, 252],
        cardBg: [27, 16, 61],
        cardBorder: [78, 53, 122],
        subtleBg: [21, 13, 49],
        heading: [255, 255, 255],
        body: [226, 232, 240],
        muted: [165, 174, 200],
        accent: [240, 171, 252],
        accentCyan: [103, 232, 249],
        accentGold: [252, 211, 77],
        accentMint: [110, 231, 183],
        barTrack: [44, 29, 86],
        divider: [68, 48, 110]
    },
    hybrid: {
        isDarkBody: false,
        isDarkCover: true,
        radarTheme: 'light',
        pageBg: [252, 251, 255],
        coverBg: [24, 12, 59],
        coverTitle: [255, 255, 255],
        coverSub: [252, 211, 77],
        coverEyebrow: [103, 232, 249],
        coverBody: [232, 226, 248],
        coverPillBg: [14, 8, 38],
        coverPillBorder: [240, 171, 252],
        cardBg: [255, 255, 255],
        cardBorder: [221, 212, 238],
        subtleBg: [245, 240, 255],
        heading: [46, 16, 101],
        body: [39, 36, 56],
        muted: [100, 94, 124],
        accent: [109, 40, 217],
        accentCyan: [14, 116, 144],
        accentGold: [180, 83, 9],
        accentMint: [4, 120, 87],
        barTrack: [233, 224, 248],
        divider: [224, 215, 240]
    },
    light: {
        isDarkBody: false,
        isDarkCover: false,
        radarTheme: 'light',
        pageBg: [255, 255, 255],
        coverBg: [246, 241, 255],
        coverTitle: [46, 16, 101],
        coverSub: [126, 34, 206],
        coverEyebrow: [14, 116, 144],
        coverBody: [45, 40, 66],
        coverPillBg: [255, 255, 255],
        coverPillBorder: [167, 139, 250],
        cardBg: [255, 255, 255],
        cardBorder: [222, 214, 238],
        subtleBg: [248, 245, 255],
        heading: [46, 16, 101],
        body: [35, 32, 52],
        muted: [98, 92, 120],
        accent: [109, 40, 217],
        accentCyan: [14, 116, 144],
        accentGold: [180, 83, 9],
        accentMint: [4, 120, 87],
        barTrack: [233, 226, 248],
        divider: [224, 216, 240]
    }
};

const AXIS_RGB_DARK = {
    strategy: [103, 232, 249],
    creation: [240, 171, 252],
    stewardship: [110, 231, 183],
    drive: [252, 211, 77],
    architecture: [147, 197, 253],
    horizon: [253, 164, 175]
};

const AXIS_RGB_LIGHT = {
    strategy: [14, 116, 144],
    creation: [147, 51, 234],
    stewardship: [4, 120, 87],
    drive: [180, 83, 9],
    architecture: [29, 78, 216],
    horizon: [190, 18, 60]
};

/**
 * Sanitize Unicode characters into clean WinAnsi-safe text for jsPDF built-in fonts.
 */
function pdfSafe(text) {
    return String(text ?? '')
        .replace(/[\u2192\u2794]/g, '->')
        .replace(/[\u2190]/g, '<-')
        .replace(/[\u2014]/g, ' - ')
        .replace(/[\u2013]/g, '-')
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/[\u2026]/g, '...')
        .replace(/[\u2022\u00B7]/g, '|')
        .replace(/[\u00D7]/g, 'x')
        .replace(/[\u00A0]/g, ' ')
        .replace(/[^\x20-\x7E\n]/g, '')
        .replace(/[ \t]{2,}/g, ' ')
        .trim();
}

function slugify(str) {
    return String(str || 'dossier')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

export function exportMindGamePdf({ profile, choices, mode, themeId = 'twilight' }) {
    const JsPdfCtor = window.jspdf?.jsPDF;
    if (!JsPdfCtor) {
        throw new Error('PDF library is still loading or unavailable offline. Please check your connection and try again.');
    }

    const pal = PALETTES[themeId] || PALETTES.twilight;
    const axisRgb = pal.isDarkBody ? AXIS_RGB_DARK : AXIS_RGB_LIGHT;
    const doc = new JsPdfCtor({ orientation: 'portrait', unit: 'pt', format: 'letter' });

    const PW = doc.internal.pageSize.getWidth();  // 612
    const PH = doc.internal.pageSize.getHeight(); // 792
    const M = 40;
    const CW = PW - M * 2; // 532
    const FOOTER_Y = PH - 28;
    const MAX_Y = PH - 48;

    const { archetype, inverseArchetype, primaryAxis, secondaryAxis, rankedAxes, topTenCrosswalk, totalArchetypes } = profile;
    const dateLabel = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

    let y = 0;

    function paintPageBackdrop(isFirstPage = false) {
        doc.setFillColor(...pal.pageBg);
        doc.rect(0, 0, PW, PH, 'F');

        // Subtle tri-color aurora top strip across every page
        const segW = PW / 3;
        doc.setFillColor(...pal.accentCyan);
        doc.rect(0, 0, segW, 4, 'F');
        doc.setFillColor(...pal.accent);
        doc.rect(segW, 0, segW, 4, 'F');
        doc.setFillColor(...pal.accentGold);
        doc.rect(segW * 2, 0, segW, 4, 'F');

        if (!isFirstPage) {
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8);
            doc.setTextColor(...pal.muted);
            doc.text(pdfSafe(`THE MIND GAME  |  ${archetype.title.toUpperCase()}`), M, 28);
            doc.setFont('helvetica', 'normal');
            doc.text(pdfSafe(`${primaryAxis.shortLabel} -> ${secondaryAxis.shortLabel}`), PW - M, 28, { align: 'right' });
            doc.setDrawColor(...pal.divider);
            doc.setLineWidth(0.6);
            doc.line(M, 35, PW - M, 35);
            y = 54;
        }
    }

    function addNewPage() {
        doc.addPage();
        paintPageBackdrop(false);
    }

    function ensureSpace(neededHeight) {
        if (y + neededHeight > MAX_Y) {
            addNewPage();
            return true;
        }
        return false;
    }

    function drawSectionHeader(eyebrow, title) {
        ensureSpace(46);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(...pal.accentCyan);
        doc.text(pdfSafe(eyebrow.toUpperCase()), M, y);
        y += 16;

        doc.setFont('times', 'bold');
        doc.setFontSize(17);
        doc.setTextColor(...pal.heading);
        doc.text(pdfSafe(title), M, y);
        y += 8;

        doc.setDrawColor(...pal.divider);
        doc.setLineWidth(0.75);
        doc.line(M, y, PW - M, y);
        y += 14;
    }

    // =========================================================================
    // PAGE 1: COVER BANNER + CONSTELLATION + CORE MIRROR READ
    // =========================================================================
    paintPageBackdrop(true);

    // Measure cover text cleanly so cover banner adapts to any archetype length
    const summaryText = pdfSafe(archetype.summary);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.6);
    const summaryLines = doc.splitTextToSize(summaryText, CW - 36);

    const coverPadX = M + 18;
    const coverH = 148 + summaryLines.length * 13;

    doc.setFillColor(...pal.coverBg);
    doc.roundedRect(M, 20, CW, coverH, 10, 10, 'F');
    doc.setDrawColor(...pal.coverPillBorder);
    doc.setLineWidth(0.9);
    doc.roundedRect(M, 20, CW, coverH, 10, 10, 'S');

    let cy = 42;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...pal.coverEyebrow);
    doc.text(pdfSafe(`THE MIND GAME DOSSIER  |  1 OF ${totalArchetypes} ORDERED ARCHETYPES`), coverPadX, cy);
    cy += 26;

    doc.setFont('times', 'bold');
    doc.setFontSize(26);
    doc.setTextColor(...pal.coverTitle);
    doc.text(pdfSafe(archetype.title), coverPadX, cy);
    cy += 18;

    doc.setFont('times', 'italic');
    doc.setFontSize(12);
    doc.setTextColor(...pal.coverSub);
    const subLines = doc.splitTextToSize(`"${pdfSafe(archetype.subtitle)}"`, CW - 36);
    doc.text(subLines, coverPadX, cy);
    cy += subLines.length * 14 + 8;

    // Primary -> Secondary Engine Pill Bar inside Cover
    const pillW = (CW - 36 - 26) / 2;
    const pillH = 30;
    const drawCoverPill = (px, kicker, labelText, borderRgb) => {
        doc.setFillColor(...pal.coverPillBg);
        doc.roundedRect(px, cy, pillW, pillH, 6, 6, 'F');
        doc.setDrawColor(...borderRgb);
        doc.setLineWidth(0.9);
        doc.roundedRect(px, cy, pillW, pillH, 6, 6, 'S');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7);
        doc.setTextColor(...borderRgb);
        doc.text(kicker, px + 10, cy + 11);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.setTextColor(...pal.coverTitle);
        doc.text(pdfSafe(labelText), px + 10, cy + 23);
    };

    const p1Rgb = pal.isDarkCover ? (AXIS_RGB_DARK[primaryAxis.id] || pal.coverEyebrow) : (AXIS_RGB_LIGHT[primaryAxis.id] || pal.accent);
    const p2Rgb = pal.isDarkCover ? (AXIS_RGB_DARK[secondaryAxis.id] || pal.coverPillBorder) : (AXIS_RGB_LIGHT[secondaryAxis.id] || pal.accent);

    drawCoverPill(coverPadX, 'PRIMARY ENGINE', `${primaryAxis.label} (${primaryAxis.score}/100)`, p1Rgb);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...pal.coverSub);
    doc.text('->', coverPadX + pillW + 13, cy + 19, { align: 'center' });

    drawCoverPill(coverPadX + pillW + 26, 'SECONDARY INSTRUMENT', `${secondaryAxis.label} (${secondaryAxis.score}/100)`, p2Rgb);
    cy += pillH + 16;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.6);
    doc.setTextColor(...pal.coverBody);
    doc.text(summaryLines, coverPadX, cy);

    y = 20 + coverH + 14;

    // Order Nuance & Inverse Sibling Callout Box
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    const orderLines = doc.splitTextToSize(`Why Order Matters: ${pdfSafe(archetype.orderNote)}`, CW - 24);
    const flipLines = doc.splitTextToSize(
        `Flip the order (${pdfSafe(secondaryAxis.shortLabel)} -> ${pdfSafe(primaryAxis.shortLabel)}) and you become ${pdfSafe(inverseArchetype.title)} - "${pdfSafe(inverseArchetype.subtitle)}"`,
        CW - 24
    );
    const orderBoxH = 18 + orderLines.length * 11.5 + flipLines.length * 11.5 + 8;

    doc.setFillColor(...pal.subtleBg);
    doc.roundedRect(M, y, CW, orderBoxH, 7, 7, 'F');
    doc.setDrawColor(...pal.cardBorder);
    doc.setLineWidth(0.7);
    doc.roundedRect(M, y, CW, orderBoxH, 7, 7, 'S');

    let oy = y + 14;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.8);
    doc.setTextColor(...pal.body);
    doc.text(orderLines, M + 12, oy);
    oy += orderLines.length * 11.5 + 4;
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(8.4);
    doc.setTextColor(...pal.accent);
    doc.text(flipLines, M + 12, oy);

    y += orderBoxH + 14;

    // Two-Column Mid Section: Left = High-Res Radar Constellation, Right = Ranked 6-Axis Score Bars
    const colGap = 14;
    const leftW = 270;
    const rightW = CW - leftW - colGap;
    const radarCardH = 224;

    // Left Radar Card
    doc.setFillColor(...pal.cardBg);
    doc.roundedRect(M, y, leftW, radarCardH, 8, 8, 'F');
    doc.setDrawColor(...pal.cardBorder);
    doc.setLineWidth(0.7);
    doc.roundedRect(M, y, leftW, radarCardH, 8, 8, 'S');

    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...pal.heading);
    doc.text('6-Axis Aptitude Constellation', M + 12, y + 19);

    const radarDataUrl = renderRadarToDataUrl(profile.scores, pal.radarTheme);
    doc.addImage(radarDataUrl, 'PNG', M + 14, y + 26, leftW - 28, 190);

    // Right 6-Axis Ranked Score Bars Card
    const rx = M + leftW + colGap;
    doc.setFillColor(...pal.cardBg);
    doc.roundedRect(rx, y, rightW, radarCardH, 8, 8, 'F');
    doc.setDrawColor(...pal.cardBorder);
    doc.setLineWidth(0.7);
    doc.roundedRect(rx, y, rightW, radarCardH, 8, 8, 'S');

    doc.setFont('times', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...pal.heading);
    doc.text('Ranked Axis Profile', rx + 12, y + 19);

    let barY = y + 39;
    rankedAxes.forEach((ax, idx) => {
        const axColor = axisRgb[ax.id] || pal.accent;
        const rankTag = idx === 0 ? ' (1st)' : idx === 1 ? ' (2nd)' : '';

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.4);
        doc.setTextColor(...pal.body);
        doc.text(pdfSafe(`${ax.label}${rankTag}`), rx + 12, barY);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(...axColor);
        doc.text(`${ax.score}/100`, rx + rightW - 12, barY, { align: 'right' });

        const trackY = barY + 5;
        const trackW = rightW - 24;
        doc.setFillColor(...pal.barTrack);
        doc.roundedRect(rx + 12, trackY, trackW, 6.5, 3, 3, 'F');
        doc.setFillColor(...axColor);
        doc.roundedRect(rx + 12, trackY, Math.max(8, (trackW * ax.score) / 100), 6.5, 3, 3, 'F');

        barY += 30;
    });

    y += radarCardH + 14;

    // Three Unfiltered Mirror Read Callout Cards (Shine, Watch-Out, Paths Worth Exploring)
    function drawInsightBox(kicker, contentItems, stripeRgb, isList = false) {
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.9);
        const textWidth = CW - 28;
        let lineCount = 0;
        const wrappedBlocks = [];

        if (isList) {
            contentItems.forEach((item) => {
                const lines = doc.splitTextToSize(`- ${pdfSafe(item)}`, textWidth);
                wrappedBlocks.push(lines);
                lineCount += lines.length;
            });
        } else {
            const lines = doc.splitTextToSize(pdfSafe(contentItems), textWidth);
            wrappedBlocks.push(lines);
            lineCount = lines.length;
        }

        const boxH = 24 + lineCount * 11.8 + (isList ? (wrappedBlocks.length - 1) * 2.5 : 0) + 6;
        ensureSpace(boxH + 8);

        doc.setFillColor(...pal.cardBg);
        doc.roundedRect(M, y, CW, boxH, 7, 7, 'F');
        doc.setDrawColor(...pal.cardBorder);
        doc.setLineWidth(0.65);
        doc.roundedRect(M, y, CW, boxH, 7, 7, 'S');

        // Left colored accent stripe
        doc.setFillColor(...stripeRgb);
        doc.roundedRect(M, y, 4.5, boxH, 2, 2, 'F');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        doc.setTextColor(...stripeRgb);
        doc.text(pdfSafe(kicker.toUpperCase()), M + 14, y + 14);

        let iy = y + 27;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.9);
        doc.setTextColor(...pal.body);
        wrappedBlocks.forEach((lines) => {
            doc.text(lines, M + 14, iy);
            iy += lines.length * 11.8 + 2.5;
        });

        y += boxH + 8;
    }

    drawInsightBox('Where You Naturally Shine', archetype.superpower, pal.accentMint, false);
    drawInsightBox('Your Honest Watch-Out', archetype.shadow, pal.accentGold, false);
    drawInsightBox('Worlds & Paths Worth Exploring', archetype.horizons, pal.accent, true);

    // =========================================================================
    // PAGE 2: TOP 10 FREE APTITUDE TESTS CROSSWALK (Clean 2-Column Grid)
    // =========================================================================
    addNewPage();
    drawSectionHeader('Real-World Test Comparison', 'How Your Instincts Connect to the Top 10 Free Aptitude Tests');

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(...pal.muted);
    const cwIntro = doc.splitTextToSize(
        'Compare these predicted signals against the real free career and personality tests. Notice where live instruments confirm your instincts and where they surprise you.',
        CW
    );
    doc.text(cwIntro, M, y);
    y += cwIntro.length * 12 + 12;

    const cwColGap = 12;
    const cwCardW = (CW - cwColGap) / 2;

    for (let i = 0; i < topTenCrosswalk.length; i += 2) {
        const pair = [topTenCrosswalk[i], topTenCrosswalk[i + 1]].filter(Boolean);

        // Pre-measure both cards in the row so heights match cleanly
        const measured = pair.map((row, offset) => {
            const num = String(i + offset + 1).padStart(2, '0');
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.2);
            const titleLines = doc.splitTextToSize(`${num}  ${pdfSafe(row.test)}`, cwCardW - 20);

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8.5);
            const sigLines = doc.splitTextToSize(pdfSafe(row.predictedSignal), cwCardW - 20);

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.1);
            const noteLines = doc.splitTextToSize(pdfSafe(row.note), cwCardW - 20);

            const h = 18 + titleLines.length * 11.5 + 4 + sigLines.length * 11 + 5 + noteLines.length * 10.6 + 10;
            return { titleLines, sigLines, noteLines, h };
        });

        const rowH = Math.max(...measured.map((m) => m.h));
        ensureSpace(rowH + 10);

        measured.forEach((m, colIdx) => {
            const cx = M + colIdx * (cwCardW + cwColGap);
            doc.setFillColor(...pal.cardBg);
            doc.roundedRect(cx, y, cwCardW, rowH, 7, 7, 'F');
            doc.setDrawColor(...pal.cardBorder);
            doc.setLineWidth(0.65);
            doc.roundedRect(cx, y, cwCardW, rowH, 7, 7, 'S');

            let ty = y + 16;
            doc.setFont('helvetica', 'bold');
            doc.setFontSize(9.2);
            doc.setTextColor(...pal.heading);
            doc.text(m.titleLines, cx + 10, ty);
            ty += m.titleLines.length * 11.5 + 4;

            doc.setFont('helvetica', 'bold');
            doc.setFontSize(8.5);
            doc.setTextColor(...pal.accentGold);
            doc.text(m.sigLines, cx + 10, ty);
            ty += m.sigLines.length * 11 + 5;

            doc.setFont('helvetica', 'normal');
            doc.setFontSize(8.1);
            doc.setTextColor(...pal.muted);
            doc.text(m.noteLines, cx + 10, ty);
        });

        y += rowH + 10;
    }

    // =========================================================================
    // PAGES 3–4: COMPLETE 12-CHAMBER CHOICE DEBRIEF
    // =========================================================================
    addNewPage();
    drawSectionHeader('Complete Journey Log', `Chamber-by-Chamber Choice Debrief (${choices.length} Chambers)`);

    choices.forEach((c) => {
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.4);
        const quoteLines = doc.splitTextToSize(`"${pdfSafe(c.option.label)}"`, CW - 28);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.6);
        const meaningLines = doc.splitTextToSize(pdfSafe(c.option.observer.meaning), CW - 28);

        const cardH = 38 + quoteLines.length * 11 + 5 + meaningLines.length * 11.4 + 10;
        ensureSpace(cardH + 9);

        doc.setFillColor(...pal.cardBg);
        doc.roundedRect(M, y, CW, cardH, 7, 7, 'F');
        doc.setDrawColor(...pal.cardBorder);
        doc.setLineWidth(0.65);
        doc.roundedRect(M, y, CW, cardH, 7, 7, 'S');

        doc.setFillColor(...pal.accent);
        doc.roundedRect(M, y, 3.5, cardH, 2, 2, 'F');

        let dy = y + 14;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.4);
        doc.setTextColor(...pal.accent);
        doc.text(pdfSafe(`CHAMBER ${c.chamberNumber}  |  ${c.chamberTitle.toUpperCase()}`), M + 13, dy);

        dy += 13;
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(...pal.heading);
        doc.text(pdfSafe(c.option.observer.headline), M + 13, dy);

        dy += 13;
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.4);
        doc.setTextColor(...pal.muted);
        doc.text(quoteLines, M + 13, dy);

        dy += quoteLines.length * 11 + 5;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8.6);
        doc.setTextColor(...pal.body);
        doc.text(meaningLines, M + 13, dy);

        y += cardH + 9;
    });

    // =========================================================================
    // STAMP CONSISTENT RUNNING FOOTERS ACROSS ALL PAGES
    // =========================================================================
    const totalPages = doc.internal.getNumberOfPages();
    const modeLabel = mode === 'observer' ? 'Observer Console' : 'Immersive Run';
    for (let p = 1; p <= totalPages; p++) {
        doc.setPage(p);
        doc.setDrawColor(...pal.divider);
        doc.setLineWidth(0.5);
        doc.line(M, FOOTER_Y - 10, PW - M, FOOTER_Y - 10);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.6);
        doc.setTextColor(...pal.muted);
        doc.text(
            pdfSafe(`The Mind Game (${modeLabel})  |  cgibsonlab.com/projects/mind-game/`),
            M,
            FOOTER_Y
        );
        doc.text(pdfSafe(`${dateLabel}  |  Page ${p} of ${totalPages}`), PW - M, FOOTER_Y, { align: 'right' });
    }

    const filename = `The-Mind-Game-${slugify(archetype.title)}-${themeId}.pdf`;
    doc.save(filename);
    return filename;
}
