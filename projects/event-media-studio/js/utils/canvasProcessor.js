export function createSyntheticSceneCanvas(scene) {
    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1066;
    const ctx = canvas.getContext('2d');
    const [c1, c2, accent, light] = scene.palette;

    // Rich photographic-style gradient backdrop
    const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
    grad.addColorStop(0, c1);
    grad.addColorStop(0.55, c2);
    grad.addColorStop(1, '#0f172a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Soft ambient bokeh / architectural lighting circles
    const lights = [
        [280, 210, 220, 'rgba(255,255,255,0.09)'],
        [820, 170, 310, 'rgba(251,191,36,0.16)'],
        [1320, 260, 240, 'rgba(147,197,253,0.14)'],
        [520, 420, 180, 'rgba(255,255,255,0.07)'],
        [1120, 460, 260, 'rgba(255,255,255,0.06)']
    ];
    lights.forEach(([x, y, r, color]) => {
        const rg = ctx.createRadialGradient(x, y, 10, x, y, r);
        rg.addColorStop(0, color);
        rg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
    });

    // Subtle architectural arches / stage columns
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 4;
    for (let i = 0; i < 4; i++) {
        const cx = 240 + i * 375;
        ctx.beginPath();
        ctx.arc(cx, 540, 155, Math.PI, 0);
        ctx.stroke();
    }

    // Stylized warm event silhouettes (stage speakers / reception attendees)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.fillRect(0, 740, canvas.width, 326);

    const figures = [
        [430, 560, 56],
        [660, 535, 62],
        [930, 540, 60],
        [1170, 565, 54]
    ];
    figures.forEach(([fx, fy, fr]) => {
        ctx.fillStyle = 'rgba(248, 250, 252, 0.22)';
        ctx.beginPath();
        ctx.arc(fx, fy, fr, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(fx, fy + 165, fr * 1.65, 130, 0, Math.PI, 0);
        ctx.fill();
    });

    // Subtle gold accent floor highlight
    ctx.fillStyle = accent;
    ctx.globalAlpha = 0.28;
    ctx.fillRect(0, 736, canvas.width, 6);
    ctx.globalAlpha = 1;

    // Tiny subtle corner sample label inside scene
    ctx.fillStyle = light;
    ctx.globalAlpha = 0.7;
    ctx.font = '600 26px system-ui, -apple-system, sans-serif';
    ctx.fillText(`SAMPLE CAMPUS PHOTO • ${scene.label.toUpperCase()}`, 48, 72);
    ctx.globalAlpha = 1;

    return canvas;
}

function relativeLuminance(r, g, b) {
    const [rs, gs, bs] = [r, g, b].map(v => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

export function renderCroppedOutput(sourceImg, spec, { qualityPct, scrimPct, overlayHeadline }) {
    const out = document.createElement('canvas');
    out.width = spec.width;
    out.height = spec.height;
    const ctx = out.getContext('2d');

    const srcW = sourceImg.width || sourceImg.naturalWidth;
    const srcH = sourceImg.height || sourceImg.naturalHeight;
    const targetRatio = spec.width / spec.height;
    const srcRatio = srcW / srcH;

    let sx = 0;
    let sy = 0;
    let sw = srcW;
    let sh = srcH;

    if (srcRatio > targetRatio) {
        sw = srcH * targetRatio;
        sx = (srcW - sw) / 2;
    } else {
        sh = srcW / targetRatio;
        sy = (srcH - sh) / 2;
    }

    ctx.drawImage(sourceImg, sx, sy, sw, sh, 0, 0, spec.width, spec.height);

    let contrastRatio = null;

    if (spec.overlayText) {
        const alpha = Math.max(0, Math.min(0.85, scrimPct / 100));
        // Sample average luminance in the lower-left text zone after applying scrim
        const textBandY = Math.round(spec.height * 0.58);
        const textBandH = Math.round(spec.height * 0.34);

        ctx.fillStyle = `rgba(15, 23, 42, ${alpha})`;
        ctx.fillRect(0, 0, spec.width, spec.height);

        const imgData = ctx.getImageData(40, textBandY, Math.min(620, spec.width - 80), textBandH).data;
        let rSum = 0;
        let gSum = 0;
        let bSum = 0;
        let count = 0;
        for (let i = 0; i < imgData.length; i += 40) {
            rSum += imgData[i];
            gSum += imgData[i + 1];
            bSum += imgData[i + 2];
            count += 1;
        }
        const bgLum = count > 0 ? relativeLuminance(rSum / count, gSum / count, bSum / count) : 0.1;
        const whiteLum = 1.0;
        contrastRatio = Number(((whiteLum + 0.05) / (bgLum + 0.05)).toFixed(1));

        // Draw crisp white preview headline over hero scrim
        ctx.fillStyle = '#ffffff';
        ctx.font = '800 44px system-ui, -apple-system, sans-serif';
        const text = (overlayHeadline || 'Supporting Student Excellence').slice(0, 48);
        ctx.fillText(text, 54, spec.height - 96);
        ctx.font = '500 22px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
        ctx.fillText('WCAG AA Hero Overlay Contrast Preview', 54, spec.height - 54);
    }

    const q = Math.max(0.35, Math.min(0.95, qualityPct / 100));
    const dataUrl = out.toDataURL('image/jpeg', q);
    // Estimate exact byte size from base64 payload
    const base64Len = dataUrl.length - 'data:image/jpeg;base64,'.length;
    const sizeKb = Math.max(1, Math.round((base64Len * 3) / 4 / 1024));

    return {
        dataUrl,
        sizeKb,
        passesBudget: sizeKb <= spec.targetKb,
        contrastRatio
    };
}
