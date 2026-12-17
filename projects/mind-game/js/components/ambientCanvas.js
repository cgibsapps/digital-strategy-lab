export function initAmbientCanvas(canvasEl) {
    if (!canvasEl) return { setAccent: () => {} };
    const ctx = canvasEl.getContext('2d');
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = 0;
    let height = 0;
    let accentRgb = '103, 232, 249';
    let secondaryRgb = '240, 171, 252';
    let rafId = null;

    const motes = Array.from({ length: 46 }, () => ({
        x: Math.random(),
        y: Math.random(),
        r: 0.7 + Math.random() * 2.1,
        vx: (Math.random() - 0.5) * 0.00018,
        vy: -0.00008 - Math.random() * 0.00022,
        phase: Math.random() * Math.PI * 2,
        hueMix: Math.random()
    }));

    function hexToRgb(hex) {
        const clean = hex.replace('#', '');
        const num = parseInt(clean, 16);
        return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
    }

    function resize() {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvasEl.width = width * dpr;
        canvasEl.height = height * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        if (prefersReduced) drawFrame(0);
    }

    function drawFrame(t) {
        ctx.clearRect(0, 0, width, height);

        // Soft drifting nebula washes
        const driftX = Math.sin(t * 0.00025) * width * 0.08;
        const driftY = Math.cos(t * 0.0002) * height * 0.06;

        const g1 = ctx.createRadialGradient(
            width * 0.24 + driftX,
            height * 0.28 + driftY,
            10,
            width * 0.24 + driftX,
            height * 0.28 + driftY,
            Math.max(width, height) * 0.48
        );
        g1.addColorStop(0, `rgba(${accentRgb}, 0.16)`);
        g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, width, height);

        const g2 = ctx.createRadialGradient(
            width * 0.78 - driftX,
            height * 0.72 - driftY,
            10,
            width * 0.78 - driftX,
            height * 0.72 - driftY,
            Math.max(width, height) * 0.45
        );
        g2.addColorStop(0, `rgba(${secondaryRgb}, 0.15)`);
        g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, width, height);

        // Luminous floating dream motes
        motes.forEach((m) => {
            if (!prefersReduced) {
                m.x += m.vx;
                m.y += m.vy;
                if (m.y < -0.02) {
                    m.y = 1.02;
                    m.x = Math.random();
                }
                if (m.x < -0.02) m.x = 1.02;
                if (m.x > 1.02) m.x = -0.02;
            }
            const alpha = 0.22 + 0.45 * (0.5 + 0.5 * Math.sin(t * 0.0014 + m.phase));
            const rgb = m.hueMix > 0.45 ? accentRgb : secondaryRgb;
            ctx.beginPath();
            ctx.arc(m.x * width, m.y * height, m.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.fill();
        });

        if (!prefersReduced) {
            rafId = requestAnimationFrame(drawFrame);
        }
    }

    resize();
    window.addEventListener('resize', resize);
    if (!prefersReduced) {
        rafId = requestAnimationFrame(drawFrame);
    }

    return {
        setAccent(hexAccent) {
            if (!hexAccent) return;
            accentRgb = hexToRgb(hexAccent);
            if (prefersReduced) drawFrame(0);
        },
        destroy() {
            if (rafId) cancelAnimationFrame(rafId);
            window.removeEventListener('resize', resize);
        }
    };
}
