import { drawConstellationRadar } from './radarRenderer.js';

function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
}

function wrapCanvasText(ctx, text, maxWidth) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let current = '';
    for (const word of words) {
        const test = current ? `${current} ${word}` : word;
        if (ctx.measureText(test).width > maxWidth && current) {
            lines.push(current);
            current = word;
        } else {
            current = test;
        }
    }
    if (current) lines.push(current);
    return lines;
}

function slugify(str) {
    return String(str || 'summary-card')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
}

export function exportShareableSummaryCardPng(profile) {
    const W = 1200;
    const H = 1500;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    const { archetype, primaryAxis, secondaryAxis, rankedAxes, topTenCrosswalk, totalArchetypes } = profile;

    // 1. Rich twilight purple gradient backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, '#0d0624');
    bgGrad.addColorStop(0.48, '#23104f');
    bgGrad.addColorStop(1, '#0e2848');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Soft aurora nebula washes
    const drawGlow = (gx, gy, gr, rgba) => {
        const g = ctx.createRadialGradient(gx, gy, 10, gx, gy, gr);
        g.addColorStop(0, rgba);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);
    };
    drawGlow(240, 260, 520, 'rgba(103, 232, 249, 0.18)');
    drawGlow(980, 320, 540, 'rgba(240, 171, 252, 0.22)');
    drawGlow(620, 1280, 560, 'rgba(252, 211, 77, 0.14)');

    // Deterministic starlight motes (subtle twilight texture)
    for (let i = 0; i < 64; i++) {
        const sx = ((i * 197.3) % 1140) + 30;
        const sy = ((i * 313.7) % 1440) + 30;
        const sr = 1 + (i % 3) * 0.85;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0 ? 'rgba(103,232,249,0.45)' : i % 2 === 0 ? 'rgba(240,171,252,0.42)' : 'rgba(253,230,138,0.38)';
        ctx.fill();
    }

    // Outer glass frame
    const pad = 48;
    drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 34);
    ctx.fillStyle = 'rgba(14, 9, 36, 0.56)';
    ctx.fill();
    ctx.lineWidth = 2;
    const borderGrad = ctx.createLinearGradient(pad, pad, W - pad, H - pad);
    borderGrad.addColorStop(0, 'rgba(103, 232, 249, 0.55)');
    borderGrad.addColorStop(0.5, 'rgba(240, 171, 252, 0.65)');
    borderGrad.addColorStop(1, 'rgba(252, 211, 77, 0.55)');
    ctx.strokeStyle = borderGrad;
    ctx.stroke();

    // 2. Header & Archetype Hero
    ctx.textAlign = 'center';
    ctx.fillStyle = '#67e8f9';
    ctx.font = '700 18px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText(`THE MIND GAME  •  1 OF ${totalArchetypes} ORDERED ARCHETYPES`, W / 2, 118);

    // Gradient Archetype Title
    ctx.font = '600 72px "Cormorant Garamond", Georgia, serif';
    const titleGrad = ctx.createLinearGradient(220, 160, 980, 220);
    titleGrad.addColorStop(0, '#ffffff');
    titleGrad.addColorStop(0.45, '#bae6fd');
    titleGrad.addColorStop(0.78, '#f5d0fe');
    titleGrad.addColorStop(1, '#fde68a');
    ctx.fillStyle = titleGrad;
    ctx.fillText(archetype.title, W / 2, 198);

    // Subtitle
    ctx.font = 'italic 500 28px "Cormorant Garamond", Georgia, serif';
    ctx.fillStyle = '#fcd34d';
    const subLines = wrapCanvasText(ctx, `“${archetype.subtitle}”`, 940);
    let y = 246;
    subLines.forEach((ln) => {
        ctx.fillText(ln, W / 2, y);
        y += 34;
    });

    // Primary -> Secondary Engine Pills
    y += 16;
    const pillW = 415;
    const pillH = 74;
    const arrowGap = 62;
    const startX = (W - (pillW * 2 + arrowGap)) / 2;

    const drawEnginePill = (px, kicker, axisObj) => {
        drawRoundedRect(ctx, px, y, pillW, pillH, 18);
        ctx.fillStyle = 'rgba(10, 6, 28, 0.78)';
        ctx.fill();
        ctx.strokeStyle = axisObj.color;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.textAlign = 'left';
        ctx.fillStyle = axisObj.color;
        ctx.font = '700 14px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(kicker, px + 24, y + 29);

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 23px "Plus Jakarta Sans", -apple-system, sans-serif';
        ctx.fillText(`${axisObj.label} (${axisObj.score})`, px + 24, y + 57);
    };

    drawEnginePill(startX, 'PRIMARY ENGINE', primaryAxis);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fcd34d';
    ctx.font = '700 32px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('→', startX + pillW + arrowGap / 2, y + 48);

    drawEnginePill(startX + pillW + arrowGap, 'SECONDARY INSTRUMENT', secondaryAxis);

    // 3. Mid Row: Left = Radar Constellation, Right = Ranked 6-Axis Bars
    y += pillH + 34;
    const innerPad = 88;
    const innerW = W - innerPad * 2; // 1024
    const colGap = 28;
    const leftW = 524;
    const rightW = innerW - leftW - colGap; // 472
    const midH = 446;

    // Left glass panel + embedded high-res radar
    drawRoundedRect(ctx, innerPad, y, leftW, midH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('6-Axis Aptitude Constellation', innerPad + 26, y + 44);

    const radarCanvas = document.createElement('canvas');
    drawConstellationRadar(radarCanvas, profile.scores, {
        theme: 'dark',
        width: 484,
        height: 384,
        dpr: 1,
        scaleFactor: 1.25
    });
    ctx.drawImage(radarCanvas, innerPad + 20, y + 54, 484, 384);

    // Right glass panel + 6 ranked glowing bars
    const rx = innerPad + leftW + colGap;
    drawRoundedRect(ctx, rx, y, rightW, midH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.045)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.fillStyle = '#ffffff';
    ctx.font = '600 26px "Cormorant Garamond", Georgia, serif';
    ctx.fillText('Ranked Signal Profile', rx + 26, y + 44);

    let by = y + 92;
    rankedAxes.forEach((ax, idx) => {
        const tag = idx === 0 ? '  ★ 1st' : idx === 1 ? '  • 2nd' : '';
        ctx.textAlign = 'left';
        ctx.fillStyle = '#e2e8f0';
        ctx.font = '600 18px "Plus Jakarta Sans", -apple-system, sans-serif';
        ctx.fillText(`${ax.label}${tag}`, rx + 26, by);

        ctx.textAlign = 'right';
        ctx.fillStyle = ax.color;
        ctx.font = '700 18px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(`${ax.score}`, rx + rightW - 26, by);

        const barW = rightW - 52;
        drawRoundedRect(ctx, rx + 26, by + 12, barW, 12, 6);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
        ctx.fill();

        drawRoundedRect(ctx, rx + 26, by + 12, Math.max(16, (barW * ax.score) / 100), 12, 6);
        ctx.fillStyle = ax.color;
        ctx.fill();

        by += 58;
    });

    // 4. Bottom Insight Cards: Shine + Watch-Out + Predicted O*NET/Top-10 Snapshot
    y += midH + 28;
    const drawFeatureCard = (cy, kicker, bodyText, accentHex) => {
        ctx.font = '500 20px "Plus Jakarta Sans", -apple-system, sans-serif';
        const lines = wrapCanvasText(ctx, bodyText, innerW - 64);
        const cardH = 62 + lines.length * 29 + 18;

        drawRoundedRect(ctx, innerPad, cy, innerW, cardH, 20);
        ctx.fillStyle = 'rgba(10, 6, 28, 0.56)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Left glowing accent rail
        drawRoundedRect(ctx, innerPad, cy, 8, cardH, 4);
        ctx.fillStyle = accentHex;
        ctx.fill();

        ctx.textAlign = 'left';
        ctx.fillStyle = accentHex;
        ctx.font = '700 14px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(kicker.toUpperCase(), innerPad + 30, cy + 34);

        ctx.fillStyle = '#f1f5f9';
        ctx.font = '500 20px "Plus Jakarta Sans", -apple-system, sans-serif';
        let ty = cy + 68;
        lines.forEach((ln) => {
            ctx.fillText(ln, innerPad + 30, ty);
            ty += 29;
        });

        return cardH;
    };

    const h1 = drawFeatureCard(y, 'Where You Naturally Shine', archetype.superpower, '#6ee7b7');
    y += h1 + 20;
    const h2 = drawFeatureCard(y, 'Your Honest Watch-Out', archetype.shadow, '#fcd34d');
    y += h2 + 20;

    // Compact Top-10 Predicted Signal Ribbon
    const onetRow = topTenCrosswalk[0];
    const viaRow = topTenCrosswalk[2];
    const ribbonText = `${onetRow?.predictedSignal || ''}   •   VIA: ${viaRow?.predictedSignal || ''}`;
    drawFeatureCard(y, 'Predicted Real-World Test Signals', ribbonText, '#f0abfc');

    // 5. Footer Signature
    const dateLabel = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    ctx.textAlign = 'left';
    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 16px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('cgibsonlab.com/projects/mind-game/', innerPad, H - 84);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#cbd5e1';
    ctx.fillText(`The Mind Game Keepsake Card  •  ${dateLabel}`, W - innerPad, H - 84);

    // Trigger 1-click download
    const filename = `The-Mind-Game-${slugify(archetype.title)}-Card.png`;
    const link = document.createElement('a');
    link.download = filename;
    link.href = canvas.toDataURL('image/png');
    document.body.appendChild(link);
    link.click();
    link.remove();

    return filename;
}
