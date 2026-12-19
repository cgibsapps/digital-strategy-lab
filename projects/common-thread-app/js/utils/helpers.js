export function escapeHtml(str = "") {
    return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

export function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

export function formatClock(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export function playSoftChime() {
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(523.25, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(659.25, ctx.currentTime + 0.18);
        gain.gain.setValueAtTime(0.12, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.75);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.78);
    } catch {
        // Silent fallback when audio autoplay is restricted
    }
}

export async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    return true;
}

// Clean deterministic inline SVG QR pattern for the door check-in pass
export function renderDoorQrSvg(seedStr = "CT-DC") {
    let hash = 17;
    for (let i = 0; i < seedStr.length; i++) {
        hash = (hash * 31 + seedStr.charCodeAt(i)) % 9973;
    }
    const cells = [];
    const size = 9;
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            const isCorner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
            const bit = isCorner || (((hash + r * 13 + c * 7 + r * c * 3) % 5) < 2);
            if (bit) {
                cells.push(`<rect x="${c * 8 + 6}" y="${r * 8 + 6}" width="6.5" height="6.5" rx="1.5" fill="#172821"></rect>`);
            }
        }
    }
    return `<svg viewBox="0 0 84 84" width="76" height="76" role="img" aria-label="Door check-in QR pass" style="flex-shrink:0; background:#fff; border-radius:10px; border:1px solid #e4d8c5;">${cells.join("")}</svg>`;
}
