/**
 * DAYLIGHT MATRIX RAIN (LIGHTER MINT-PHOSPHOR CONSTRUCT)
 * Subtle, soothing pastel-emerald glyphs cascading across a bright phosphor-mist canvas
 * so the Matrix identity shines without dark-mode eye strain.
 */
export function createLightMatrixRain(canvas) {
    if (!canvas) return { start() {}, stop() {} };
    const ctx = canvas.getContext('2d');
    const glyphs = '01$%+▲Δ¥€£アイウエオカキクケコサシスセソタチツテトナニヌネノ';
    const fontSize = 15;

    let rafId = null;
    let running = false;
    let drops = [];
    let lastTime = 0;

    function resize() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        const cols = Math.max(10, Math.floor(canvas.width / fontSize));
        drops = Array.from({ length: cols }, () => Math.floor(Math.random() * -35));
    }

    function draw(ts) {
        if (!running) return;
        rafId = requestAnimationFrame(draw);
        if (ts - lastTime < 55) return; // Gentle ~18fps daylight drift
        lastTime = ts;

        // Light phosphor-mist trail fade
        ctx.fillStyle = 'rgba(238, 248, 242, 0.14)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.font = `600 ${fontSize}px "JetBrains Mono", monospace`;

        for (let i = 0; i < drops.length; i++) {
            const ch = glyphs.charAt(Math.floor(Math.random() * glyphs.length));
            const x = i * fontSize;
            const y = drops[i] * fontSize;

            // Occasional brighter mint lead glyph, mostly soft sage-emerald
            const isLead = Math.random() > 0.88;
            ctx.fillStyle = isLead ? 'rgba(5, 150, 105, 0.30)' : 'rgba(16, 185, 129, 0.16)';
            ctx.fillText(ch, x, y);

            if (y > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i] += 1;
        }
    }

    window.addEventListener('resize', () => {
        if (running) resize();
    });

    return {
        start() {
            if (running) return;
            running = true;
            canvas.style.opacity = '1';
            resize();
            ctx.fillStyle = '#eef8f2';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            rafId = requestAnimationFrame(draw);
        },
        stop() {
            running = false;
            if (rafId) cancelAnimationFrame(rafId);
            rafId = null;
            canvas.style.opacity = '0';
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    };
}
