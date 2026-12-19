export function renderPoolSimulator(container, state, sim, handlers) {
    const rStats = sim.randomStats;
    const cStats = sim.clusteredStats;
    const lift = cStats.avg - rStats.avg;

    const labels = ["< 60%", "60–69%", "70–74%", "75–84%", "85%+"];
    const maxCount = Math.max(1, ...rStats.buckets, ...cStats.buckets);

    // Pure inline SVG grouped bar chart (crisp, zero CDN risk)
    const svgWidth = 640;
    const svgHeight = 200;
    const padLeft = 36;
    const padBottom = 34;
    const padTop = 18;
    const chartH = svgHeight - padBottom - padTop;
    const groupW = (svgWidth - padLeft - 20) / labels.length;

    const barsSvg = labels.map((lbl, i) => {
        const x0 = padLeft + i * groupW + 18;
        const rH = (rStats.buckets[i] / maxCount) * chartH;
        const cH = (cStats.buckets[i] / maxCount) * chartH;
        const rY = padTop + (chartH - rH);
        const cY = padTop + (chartH - cH);
        const barW = 28;
        const isTargetZone = i >= 3;
        return `
            ${isTargetZone ? `<rect x="${x0 - 8}" y="${padTop - 4}" width="${barW * 2 + 24}" height="${chartH + 8}" rx="8" fill="var(--ct-secondary-tint)" opacity="0.65"></rect>` : ""}
            <rect x="${x0}" y="${rY}" width="${barW}" height="${Math.max(2, rH)}" rx="5" fill="var(--ct-chart-muted)"></rect>
            <text x="${x0 + barW / 2}" y="${rY - 5}" text-anchor="middle" font-size="11" font-weight="700" fill="var(--ct-muted)">${rStats.buckets[i]}</text>
            <rect x="${x0 + barW + 8}" y="${cY}" width="${barW}" height="${Math.max(2, cH)}" rx="5" fill="${isTargetZone ? "var(--ct-primary)" : "var(--ct-accent)"}"></rect>
            <text x="${x0 + barW + 8 + barW / 2}" y="${cY - 5}" text-anchor="middle" font-size="11" font-weight="800" fill="var(--ct-ink)">${cStats.buckets[i]}</text>
            <text x="${x0 + barW + 4}" y="${svgHeight - 10}" text-anchor="middle" font-size="12" font-weight="700" fill="${isTargetZone ? "var(--ct-primary)" : "var(--ct-muted)"}">${lbl}</text>
        `;
    }).join("");

    container.innerHTML = `
        <div class="ct-section-head">
            <div>
                <span class="ct-step-tag">Step 3 &bull; Soft-75% Clustering Math</span>
                <h2 id="poolHeading">Random Speed Dating vs. Common Thread DC Pool (${sim.poolSize} Seats)</h2>
                <p>Drawn live from a synthetic waitlist of <strong>64 verified DC locals</strong>. See how clustering boosts compatibility without failing when strict cutoffs aren&rsquo;t possible.</p>
            </div>
            <div class="ct-pill-group">
                <button type="button" class="ct-btn-pill ${state.poolSize === 16 ? "is-selected" : ""}" data-size="16">16 Seats (8 Rounds)</button>
                <button type="button" class="ct-btn-pill ${state.poolSize === 24 ? "is-selected" : ""}" data-size="24">24 Seats (DC Max)</button>
                <button type="button" id="rerollWaitlistBtn" class="ct-btn-secondary">Draw Fresh 64-Person Waitlist</button>
            </div>
        </div>

        <div class="sim-kpi-grid">
            <div class="sim-kpi">
                <span class="sim-kpi-label">Random Room Average</span>
                <div class="sim-kpi-val">${rStats.avg.toFixed(1)}%</div>
                <div class="sim-kpi-sub">Range: ${rStats.min}% – ${rStats.max}%</div>
            </div>
            <div class="sim-kpi is-good">
                <span class="sim-kpi-label">Common Thread Pool Avg</span>
                <div class="sim-kpi-val">${cStats.avg.toFixed(1)}%</div>
                <div class="sim-kpi-sub">+${lift.toFixed(1)} pts over random seating</div>
            </div>
            <div class="sim-kpi is-good">
                <span class="sim-kpi-label">Soft-75% Target Hit Rate</span>
                <div class="sim-kpi-val">${cStats.above75} / ${cStats.total}</div>
                <div class="sim-kpi-sub">vs. ${rStats.above75} / ${rStats.total} in a random room</div>
            </div>
            <div class="sim-kpi">
                <span class="sim-kpi-label">Lowest Pair in Your Pool</span>
                <div class="sim-kpi-val">${cStats.min}%</div>
                <div class="sim-kpi-sub">vs. ${rStats.min}% worst blind pairing</div>
            </div>
        </div>

        <div class="chart-card">
            <div class="chart-legend">
                <span><span class="swatch" style="background:var(--ct-chart-muted);"></span>Random Blind Speed Dating (${sim.rounds} rounds)</span>
                <span><span class="swatch" style="background:var(--ct-primary);"></span>Common Thread Soft-75% Cluster (${sim.rounds} rounds)</span>
                <span style="color:var(--ct-secondary);">Shaded area = 75%+ target zone</span>
            </div>
            <svg viewBox="0 0 ${svgWidth} ${svgHeight}" width="100%" height="auto" role="img" aria-label="Histogram comparing compatibility scores between random speed dating and Common Thread clustering">
                <line x1="${padLeft}" y1="${padTop + chartH}" x2="${svgWidth - 16}" y2="${padTop + chartH}" stroke="var(--ct-border)" stroke-width="1.5"></line>
                ${barsSvg}
            </svg>
        </div>
    `;

    container.querySelectorAll("[data-size]").forEach((btn) => {
        btn.addEventListener("click", () => handlers.onPoolSize(Number(btn.dataset.size)));
    });
    container.querySelector("#rerollWaitlistBtn").addEventListener("click", handlers.onReroll);
}
