import { AXES } from '../data/topTenFrameworks.js';
import { escapeHtml } from '../utils/helpers.js';

export function renderMirrorResults(root, { profile, choices, mode }) {
    const { archetype, inverseArchetype, primaryAxis, secondaryAxis, rankedAxes, topTenCrosswalk, totalArchetypes } = profile;

    root.innerHTML = `
        <section class="dream-stage results-stage" aria-labelledby="mirrorHeading">
            <div class="results-hero">
                <span class="eyebrow-dream">The Mirror at the End of the World &bull; 1 of ${totalArchetypes} Ordered Archetypes</span>
                <h1 id="mirrorHeading" class="archetype-title">${escapeHtml(archetype.title)}</h1>
                <p class="archetype-subtitle">&ldquo;${escapeHtml(archetype.subtitle)}&rdquo;</p>

                <div class="axis-order-strip" aria-label="Primary and secondary axis pairing">
                    <span class="axis-order-pill" style="--axis-color:${primaryAxis.color}">
                        <em>Primary Engine</em>
                        <strong>${escapeHtml(primaryAxis.label)} (${primaryAxis.score})</strong>
                    </span>
                    <span class="axis-order-arrow" aria-hidden="true">&rarr;</span>
                    <span class="axis-order-pill" style="--axis-color:${secondaryAxis.color}">
                        <em>Secondary Instrument</em>
                        <strong>${escapeHtml(secondaryAxis.label)} (${secondaryAxis.score})</strong>
                    </span>
                </div>

                <p class="archetype-summary">${escapeHtml(archetype.summary)}</p>

                <div class="order-nuance-box">
                    <p><strong>Why Order Matters:</strong> ${escapeHtml(archetype.orderNote)}</p>
                    <p class="inverse-sibling">
                        <span>Flip the order (${escapeHtml(secondaryAxis.shortLabel)} &rarr; ${escapeHtml(primaryAxis.shortLabel)}) and you become:</span>
                        <strong>${escapeHtml(inverseArchetype.title)}</strong> &mdash; &ldquo;${escapeHtml(inverseArchetype.subtitle)}&rdquo;
                    </p>
                </div>

                <div class="results-actions">
                    <button type="button" class="primary-dream-btn" id="copyMirrorBtn">Copy Full Mirror Dossier</button>
                    <button type="button" class="ghost-dream-btn" data-action="toggle-mode">
                        ${mode === 'observer' ? 'Switch to Clean Full-Width View' : 'Open Observer Decoder Sidebar'}
                    </button>
                    <button type="button" class="ghost-dream-btn" data-action="restart-game">Play Again</button>
                </div>
            </div>

            <div class="results-two-col">
                <div class="glass-card radar-card">
                    <div class="card-head-row">
                        <h2>6-Axis Aptitude Constellation</h2>
                        <button type="button" class="tester-chip" id="toggleWcagTableBtn" aria-expanded="false" aria-controls="wcagRadarTableWrap">
                            Accessible Data Table
                        </button>
                    </div>
                    <div class="radar-canvas-wrap">
                        <canvas id="mindRadarCanvas" width="380" height="340" role="img" aria-label="Six-axis aptitude radar chart"></canvas>
                    </div>
                    <div id="wcagRadarTableWrap" class="wcag-table-wrap" hidden>
                        <table class="wcag-table">
                            <caption>Six-Axis Aptitude Scores (0 to 100)</caption>
                            <thead>
                                <tr>
                                    <th scope="col">Rank</th>
                                    <th scope="col">Aptitude Axis</th>
                                    <th scope="col">Score</th>
                                    <th scope="col">Core Frameworks</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${rankedAxes
                                    .map(
                                        (ax, idx) => `
                                            <tr>
                                                <td>${idx === 0 ? 'Primary' : idx === 1 ? 'Secondary' : `#${idx + 1}`}</td>
                                                <td><strong>${escapeHtml(ax.label)}</strong></td>
                                                <td>${ax.score}/100</td>
                                                <td>${escapeHtml(ax.frameworks.join(', '))}</td>
                                            </tr>
                                        `
                                    )
                                    .join('')}
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="glass-card insights-card">
                    <h2>Unfiltered Mirror Read</h2>
                    <div class="insight-pill-box is-glow">
                        <span class="insight-kicker">Where You Create Outsized Leverage</span>
                        <p>${escapeHtml(archetype.superpower)}</p>
                    </div>
                    <div class="insight-pill-box is-shadow">
                        <span class="insight-kicker">Your Honest Shadow Trade-Off</span>
                        <p>${escapeHtml(archetype.shadow)}</p>
                    </div>
                    <div class="insight-pill-box is-horizon">
                        <span class="insight-kicker">Uncapped Horizon Arenas to Investigate</span>
                        <ul class="horizon-list">
                            ${archetype.horizons.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>

            <section class="glass-card crosswalk-section" aria-labelledby="crosswalkHeading">
                <div class="card-head-row">
                    <div>
                        <span class="eyebrow-dream">Phase 1 Benchmark Bridge</span>
                        <h2 id="crosswalkHeading">Predicted Signal Across the Top 10 Free Aptitude Tests</h2>
                    </div>
                </div>
                <p class="crosswalk-intro">
                    Compare this map against the real free psychometric instruments (O*NET, Big Five, VIA, CareerExplorer, and beyond)&mdash;notice where the live tests confirm these signals and where they diverge.
                </p>
                <div class="crosswalk-grid">
                    ${topTenCrosswalk
                        .map(
                            (row, i) => `
                                <article class="crosswalk-card">
                                    <span class="cw-num">${String(i + 1).padStart(2, '0')}</span>
                                    <h3>${escapeHtml(row.test)}</h3>
                                    <p class="cw-signal">${escapeHtml(row.predictedSignal)}</p>
                                    <p class="cw-note">${escapeHtml(row.note)}</p>
                                </article>
                            `
                        )
                        .join('')}
                </div>
            </section>

            <section class="glass-card debrief-section" aria-labelledby="debriefHeading">
                <h2 id="debriefHeading">Complete Chamber-by-Chamber Choice Debrief (${choices.length} Chambers)</h2>
                <div class="debrief-grid">
                    ${choices
                        .map(
                            (c) => `
                                <article class="debrief-card">
                                    <div class="debrief-top">
                                        <span class="debrief-ch">Chamber ${c.chamberNumeral} &bull; ${escapeHtml(c.chamberTitle)}</span>
                                    </div>
                                    <h3>${escapeHtml(c.option.observer.headline)}</h3>
                                    <p class="debrief-choice">&ldquo;${escapeHtml(c.option.label)}&rdquo;</p>
                                    <p class="debrief-meaning">${escapeHtml(c.option.observer.meaning)}</p>
                                </article>
                            `
                        )
                        .join('')}
                </div>
            </section>
        </section>
    `;

    drawConstellationRadar(document.getElementById('mindRadarCanvas'), profile.scores);

    const toggleBtn = document.getElementById('toggleWcagTableBtn');
    const tableWrap = document.getElementById('wcagRadarTableWrap');
    if (toggleBtn && tableWrap) {
        toggleBtn.addEventListener('click', () => {
            const isHidden = tableWrap.hasAttribute('hidden');
            if (isHidden) {
                tableWrap.removeAttribute('hidden');
                toggleBtn.setAttribute('aria-expanded', 'true');
                toggleBtn.textContent = 'Hide Data Table';
            } else {
                tableWrap.setAttribute('hidden', '');
                toggleBtn.setAttribute('aria-expanded', 'false');
                toggleBtn.textContent = 'Accessible Data Table';
            }
        });
    }
}

function drawConstellationRadar(canvas, scores) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = 380;
    const h = 340;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = w / 2;
    const cy = h / 2 + 4;
    const maxR = 112;
    const count = AXES.length;

    ctx.clearRect(0, 0, w, h);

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
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.14)';
        ctx.lineWidth = 1;
        ctx.stroke();
    });

    ctx.font = '600 11px "Plus Jakarta Sans", system-ui, sans-serif';
    AXES.forEach((ax, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
        const xEnd = cx + Math.cos(angle) * maxR;
        const yEnd = cy + Math.sin(angle) * maxR;

        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(xEnd, yEnd);
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.16)';
        ctx.stroke();

        const lx = cx + Math.cos(angle) * (maxR + 24);
        const ly = cy + Math.sin(angle) * (maxR + 20);
        ctx.fillStyle = ax.color;
        ctx.textAlign = Math.abs(Math.cos(angle)) < 0.2 ? 'center' : Math.cos(angle) > 0 ? 'left' : 'right';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${ax.shortLabel} (${scores[ax.id]})`, lx, ly);
    });

    const grad = ctx.createLinearGradient(cx - maxR, cy - maxR, cx + maxR, cy + maxR);
    grad.addColorStop(0, 'rgba(103, 232, 249, 0.36)');
    grad.addColorStop(0.5, 'rgba(240, 171, 252, 0.32)');
    grad.addColorStop(1, 'rgba(252, 211, 77, 0.30)');

    ctx.beginPath();
    const pts = AXES.map((ax, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / count;
        const r = maxR * ((scores[ax.id] || 0) / 100);
        return { x: cx + Math.cos(angle) * r, y: cy + Math.sin(angle) * r, color: ax.color };
    });

    pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
    });
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
    ctx.strokeStyle = '#e0f2fe';
    ctx.lineWidth = 2;
    ctx.stroke();

    pts.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.strokeStyle = '#0f0a24';
        ctx.lineWidth = 1.5;
        ctx.stroke();
    });
}
