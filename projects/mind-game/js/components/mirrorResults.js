import { escapeHtml } from '../utils/helpers.js';
import { drawConstellationRadar } from '../services/radarRenderer.js';
import { PDF_THEMES } from '../services/pdfExporter.js';

export function renderMirrorResults(root, { profile, choices, mode, pdfTheme = 'twilight' }) {
    const { archetype, inverseArchetype, primaryAxis, secondaryAxis, rankedAxes, topTenCrosswalk, totalArchetypes } = profile;

    const themeCardsHtml = PDF_THEMES.map((t) => {
        const isActive = t.id === pdfTheme;
        const swatchesHtml = t.swatches
            .map((hex) => `<span class="swatch-dot" style="background:${hex}" aria-hidden="true"></span>`)
            .join('');
        return `
            <button
                type="button"
                class="pdf-theme-card ${isActive ? 'is-active' : ''}"
                data-pdf-theme="${t.id}"
                aria-pressed="${isActive ? 'true' : 'false'}"
            >
                <span class="pdf-theme-top">
                    <span class="pdf-theme-swatches">${swatchesHtml}</span>
                    <span class="pdf-theme-badge">${escapeHtml(t.badge)}</span>
                </span>
                <strong class="pdf-theme-name">${escapeHtml(t.name)}</strong>
                <span class="pdf-theme-purpose">${escapeHtml(t.purpose)}</span>
            </button>
        `;
    }).join('');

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

                <!-- Save & Export Studio: 3-Theme PDF Dossier + Shareable PNG Keepsake Card -->
                <div class="export-studio" aria-labelledby="exportStudioHeading">
                    <div class="export-studio-head">
                        <div>
                            <span class="eyebrow-dream" style="margin-bottom:0.2rem;">Take Your Results With You &bull; 1-Click Local Downloads</span>
                            <h2 id="exportStudioHeading">Download Your PDF Dossier or Keepsake Card</h2>
                        </div>
                        <span class="export-privacy-pill">100% Local &bull; Zero Sign-Up</span>
                    </div>

                    <div class="pdf-theme-grid" role="group" aria-label="Choose your PDF dossier style">
                        ${themeCardsHtml}
                    </div>

                    <div class="export-action-row">
                        <button type="button" class="primary-dream-btn" id="downloadPdfBtn">
                            Download 3&ndash;4 Page PDF Dossier
                        </button>
                        <button type="button" class="keepsake-png-btn" id="downloadPngCardBtn">
                            Save Shareable Summary Card (PNG)
                        </button>
                        <button type="button" class="ghost-dream-btn" id="copyMirrorBtn">
                            Copy Plain-Text Dossier
                        </button>
                    </div>
                    <p id="exportStatusNote" class="export-status-note" aria-live="polite"></p>
                </div>

                <div class="results-actions">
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
                        <span class="insight-kicker">Where You Naturally Shine</span>
                        <p>${escapeHtml(archetype.superpower)}</p>
                    </div>
                    <div class="insight-pill-box is-shadow">
                        <span class="insight-kicker">Your Honest Watch-Out</span>
                        <p>${escapeHtml(archetype.shadow)}</p>
                    </div>
                    <div class="insight-pill-box is-horizon">
                        <span class="insight-kicker">Worlds &amp; Paths Worth Exploring</span>
                        <ul class="horizon-list">
                            ${archetype.horizons.map((h) => `<li>${escapeHtml(h)}</li>`).join('')}
                        </ul>
                    </div>
                </div>
            </div>

            <section class="glass-card crosswalk-section" aria-labelledby="crosswalkHeading">
                <div class="card-head-row">
                    <div>
                        <span class="eyebrow-dream">Real-World Test Comparison</span>
                        <h2 id="crosswalkHeading">How This Connects to the Top 10 Free Aptitude Tests</h2>
                    </div>
                </div>
                <p class="crosswalk-intro">
                    Curious how your Mind Game instincts line up with the top free career and personality tests? Here is what your choices predict across all ten frameworks.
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
                                        <span class="debrief-ch">Chamber ${c.chamberNumber} &bull; ${escapeHtml(c.chamberTitle)}</span>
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

    drawConstellationRadar(document.getElementById('mindRadarCanvas'), profile.scores, { theme: 'dark' });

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
