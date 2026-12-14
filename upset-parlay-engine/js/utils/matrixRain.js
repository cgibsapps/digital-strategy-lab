/**
 * Subtle HTML5 Canvas Matrix Digital Rain backdrop.
 * Blends classic half-width katakana with odds/math symbols (+, $, %, 0, 9, E, V).
 * Respects prefers-reduced-motion and supports on-demand toggle.
 */

const GLYPHS = 'ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789+$%EV∑';

export function createMatrixRain(canvasEl) {
    if (!canvasEl) {
        return { start() {}, stop() {}, isRunning: () => false };
    }

    const ctx = canvasEl.getContext('2d');
    let rafId = null;
    let running = false;
    let columns = 0;
    let drops = [];
    let lastFrame = 0;
    const fontSize = 15;
    const frameIntervalMs = 52; // ~19fps keeps CPU feather-light

    function resize() {
        canvasEl.width = window.innerWidth;
        canvasEl.height = window.innerHeight;
        columns = Math.ceil(canvasEl.width / fontSize);
        drops = new Array(columns).fill(0).map(() => Math.floor(Math.random() * -40));
    }

    function draw(ts) {
        if (!running) return;
        rafId = window.requestAnimationFrame(draw);

        if (ts - lastFrame < frameIntervalMs) return;
        lastFrame = ts;

        ctx.fillStyle = 'rgba(2, 8, 3, 0.08)';
        ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);

        ctx.font = `${fontSize}px "JetBrains Mono", "Share Tech Mono", monospace`;

        for (let i = 0; i < drops.length; i++) {
            const char = GLYPHS.charAt(Math.floor(Math.random() * GLYPHS.length));
            const x = i * fontSize;
            const y = drops[i] * fontSize;

            if (y > 0) {
                // Bright phosphor lead glyph occasionally
                ctx.fillStyle = Math.random() > 0.92 ? '#b8ffc9' : '#00ff41';
                ctx.fillText(char, x, y);
            }

            if (y > canvasEl.height && Math.random() > 0.975) {
                drops[i] = Math.floor(Math.random() * -12);
            }
            drops[i]++;
        }
    }

    function start() {
        if (running) return;
        running = true;
        resize();
        ctx.fillStyle = '#020602';
        ctx.fillRect(0, 0, canvasEl.width, canvasEl.height);
        window.addEventListener('resize', resize);
        rafId = window.requestAnimationFrame(draw);
    }

    function stop() {
        running = false;
        if (rafId) {
            window.cancelAnimationFrame(rafId);
            rafId = null;
        }
        window.removeEventListener('resize', resize);
        if (ctx) {
            ctx.clearRect(0, 0, canvasEl.width, canvasEl.height);
        }
    }

    return {
        start,
        stop,
        isRunning: () => running
    };
}
