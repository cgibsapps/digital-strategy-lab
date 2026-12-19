import { AXES } from '../data/topTenFrameworks.js';

const LIGHT_AXIS_COLORS = {
    strategy: '#0e7490',
    creation: '#9333ea',
    stewardship: '#047857',
    drive: '#b45309',
    architecture: '#1d4ed8',
    horizon: '#be123c'
};

export function drawConstellationRadar(
    canvas,
    scores,
    { theme = 'dark', width = 380, height = 340, dpr = Math.min(window.devicePixelRatio || 1, 2), scaleFactor = 1 } = {}
) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = width;
    const h = height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const isLight = theme === 'light';
    const cx = w / 2;
    const cy = h / 2 + 4 * scaleFactor;
    const maxR = Math.min(w, h) * 0.315;
    const count = AXES.length;

    ctx.clearRect(0, 0, w, h);

    if (isLight) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
    }

    // Concentric hexagonal rings
    [0.25, 0.5, 0.75, 1].forEach((level) => {
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
            const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
            const r = maxR * level;
            const x = cx + Math.cos(angle) * r;
            const y = cy + Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.strokeStyle = isLight ? 'rgba(76, 29, 149, 0.16)' : 'rgba(226, 232, 240, 0.16)';
        ctx.lineWidth = 1 * scaleFactor;
        ctx.stroke();
    });

    // Axis spokes & labels
    const fontSize = Math.round(11 * scaleFactor);
    ctx.font = `600 ${fontSize}px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif`;

    AXES.forEach((ax, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
        const xEnd = cx + Math.cos(angle) * maxR;
        const yEnd = cy + Math.sin(angle) * maxR;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(xEnd, yEnd);
        ctx.strokeStyle = isLight ? 'rgba(76, 29, 149, 0.18)' : 'rgba(226, 232, 240, 0.18)';
        ctx.stroke();

        const lx = cx + Math.cos(angle) * (maxR + 24 * scaleFactor);
        const ly = cy + Math.sin(angle) * (maxR + 19 * scaleFactor);
        ctx.fillStyle = isLight ? (LIGHT_AXIS_COLORS[ax.id] || '#3b0764') : ax.color;
        ctx.textAlign = Math.abs(Math.cos(angle)) < 0.2 ? 'center' : Math.cos(angle) > 0 ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${ax.shortLabel} (${scores[ax.id] || 0})`, lx, ly);
    });

    // Filled constellation polygon
    const grad = ctx.createLinearGradient(cx - maxR, cy - maxR, cx + maxR, cy + maxR);
    if (isLight) {
        grad.addColorStop(0, 'rgba(14, 116, 144, 0.24)');
        grad.addColorStop(0.5, 'rgba(147, 51, 234, 0.26)');
        grad.addColorStop(1, 'rgba(180, 83, 9, 0.22)');
    } else {
        grad.addColorStop(0, 'rgba(103, 232, 249, 0.36)');
        grad.addColorStop(0.5, 'rgba(240, 171, 252, 0.34)');
        grad.addColorStop(1, 'rgba(252, 211, 77, 0.30)');
    }

    ctx.beginPath();
    const pts = AXES.map((ax, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
        const r = maxR * ((scores[ax.id] || 0) / 100);
        return {
            x: cx + Math.cos(angle) * r,
            y: cy + Math.sin(angle) * r,
            color: isLight ? (LIGHT_AXIS_COLORS[ax.id] || '#581c87') : ax.color
        };
    });

    pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = isLight ? '#581c87' : '#e0f2fe';
    ctx.lineWidth = 2 * scaleFactor;
    ctx.stroke();

    // Vertices
    pts.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5 * scaleFactor, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.strokeStyle = isLight ? '#ffffff' : '#0f0a24';
        ctx.lineWidth = 1.6 * scaleFactor;
        ctx.stroke();
    });
}

export function renderRadarToDataUrl(scores, theme = 'dark') {
    const offscreen = document.createElement('canvas');
    drawConstellationRadar(offscreen, scores, {
        theme,
        width: 440,
        height: 360,
        dpr: 2,
        scaleFactor: 1.08
    });
    return offscreen.toDataURL('image/png');
}
