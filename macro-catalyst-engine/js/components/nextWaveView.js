/**
 * MODULE 03: PREDICTING THE NEXT SECTORS (2027–2046 EMERGENCE RADAR)
 * Uses a transparent, interactive 4-Factor Emergence Index to rank which
 * under-the-radar industries are next to break out—plus shows S-Curve stage,
 * realistic payoff clocks, and explicit "Too Early — Watchlist Only" guardrails.
 */

import { SECTORS, CURATED_TICKERS } from '../../data/sectorsAndTickers.js';
import { computeSectorEmergenceScore } from '../utils/scoringEngine.js';
import { computeEnvironmentScore } from '../../data/environmentScoreEngine.js';
import { escapeHtml } from '../utils/domHelpers.js';
import { autoJargon, jt } from '../utils/jargonTooltips.js';

export function renderNextWaveView(rootEl, state, callbacks) {
    if (!rootEl) return;

    const weights = state.emergenceWeights || {
        grantVelocity: 30,
        chokepointSeverity: 30,
        costCurveProximity: 20,
        mainstreamBlindness: 20
    };
    const wSum = Math.max(1, weights.grantVelocity + weights.chokepointSeverity + weights.costCurveProximity + weights.mainstreamBlindness);

    const rankedSectors = SECTORS.map(sec => ({
        ...sec,
        emergenceScore: computeSectorEmergenceScore(sec, weights),
        tickers: CURATED_TICKERS.filter(t => t.sectorId === sec.id && (!state.strictEnv75Only || computeEnvironmentScore(t.symbol, sec.name, null).overall > 75))
    })).sort((a, b) => b.emergenceScore - a.emergenceScore);

    const nextWaveOnly = rankedSectors.filter(s => s.wave === 2);

    rootEl.innerHTML = `
        <div class="module-hero-card">
            <div>
                <p class="terminal-kicker">MODULE_03 // 2027–2046 NEXT-SECTOR PREDICTIVE RADAR</p>
                <h2 class="section-title">How We Predict Which Sectors Break Out Next (Without Guessing Buzzwords)</h2>
                <p class="section-sub">
                    Real emerging winners leave physical footprints years before Wall Street talks about them. Adjust the four ${jt('s-curve', 'S-Curve')} &amp; ${jt('sovereign money', 'Sovereign Money')} sliders below to see how our <strong>Emergence Score</strong> ranks tomorrow&rsquo;s household-name industries—and flags which ones are still too early to buy.
                </p>
            </div>
        </div>

        <!-- INTERACTIVE 4-FACTOR EMERGENCE FORMULA SLIDERS -->
        <section class="panel-card">
            <div class="panel-head-row">
                <h3 class="panel-heading">&gt; INTERACTIVE 4-FACTOR EMERGENCE PREDICTOR (TWEAK YOUR WEIGHTS)</h3>
                <button type="button" class="matrix-btn is-xs is-ghost" id="resetEmergenceBtn">[RESET 30/30/20/20]</button>
            </div>

            <div class="emergence-sliders-grid">
                <label class="em-slider-box">
                    <div class="em-lbl-row">
                        <span>1. Government Grant &amp; Policy Velocity</span>
                        <strong>${Math.round((weights.grantVelocity / wSum) * 100)}%</strong>
                    </div>
                    <input type="range" id="emGrantSlider" min="0" max="60" step="5" value="${weights.grantVelocity}">
                    <small>Are real ${jt('appropriated', 'appropriated')} dollars flowing from DOE, Pentagon, or EU funds?</small>
                </label>

                <label class="em-slider-box">
                    <div class="em-lbl-row">
                        <span>2. Physical Bottleneck Severity</span>
                        <strong>${Math.round((weights.chokepointSeverity / wSum) * 100)}%</strong>
                    </div>
                    <input type="range" id="emChokeSlider" min="0" max="60" step="5" value="${weights.chokepointSeverity}">
                    <small>Are there multi-year waitlists, monopoly permits, or tough ${jt('pick-and-shovel', 'pick-and-shovel')} chokepoints?</small>
                </label>

                <label class="em-slider-box">
                    <div class="em-lbl-row">
                        <span>3. Cost-Curve Crossover Proximity</span>
                        <strong>${Math.round((weights.costCurveProximity / wSum) * 100)}%</strong>
                    </div>
                    <input type="range" id="emCostSlider" min="0" max="60" step="5" value="${weights.costCurveProximity}">
                    <small>How close is ${jt("wright's law", "Wright's Law")} to making the tech profitable without handouts?</small>
                </label>

                <label class="em-slider-box">
                    <div class="em-lbl-row">
                        <span>4. Mainstream Blindness (Under-the-Radar)</span>
                        <strong>${Math.round((weights.mainstreamBlindness / wSum) * 100)}%</strong>
                    </div>
                    <input type="range" id="emBlindSlider" min="0" max="60" step="5" value="${weights.mainstreamBlindness}">
                    <small>Is Wall Street ignoring or mispricing this space after a hype crash?</small>
                </label>
            </div>
        </section>

        <!-- NEXT-WAVE PREDICTED SECTORS DEEP CARDS -->
        <section class="panel-card">
            <h3 class="panel-heading">&gt; PREDICTED NEXT-WAVE SECTORS (2027–2046)</h3>
            <div class="two-col-grid">
                ${nextWaveOnly.map((sec, idx) => {
                    const isTooEarly = sec.id === 'biomanufacturing';
                    return `
                        <article class="nextwave-card ${isTooEarly ? 'is-too-early' : ''}">
                            <div class="card-top-bar">
                                <span class="rank-pill">${isTooEarly ? 'WATCHLIST ONLY' : `NEXT WAVE #${idx + 1}`}</span>
                                <span class="meta-chip ${isTooEarly ? 'is-warn' : 'is-good'}">EMERGENCE SCORE: ${sec.emergenceScore}/100</span>
                            </div>

                            <h4>${escapeHtml(sec.name)}</h4>
                            <p class="nw-stage"><strong>${jt('s-curve', 'S-Curve')} Stage:</strong> ${escapeHtml(sec.sCurveStage)}</p>
                            <p class="nw-clock"><strong>Expected Return Horizon:</strong> ${escapeHtml(sec.horizonBand)}</p>
                            <p class="nw-plain">${autoJargon(sec.plainEnglish)}</p>

                            <div class="nw-bars">
                                <div class="nw-bar-item"><span>Grant Flow</span><div class="mini-bar"><div style="width:${sec.emergenceFactors.grantVelocity}%"></div></div><strong>${sec.emergenceFactors.grantVelocity}</strong></div>
                                <div class="nw-bar-item"><span>Chokepoint</span><div class="mini-bar"><div style="width:${sec.emergenceFactors.chokepointSeverity}%"></div></div><strong>${sec.emergenceFactors.chokepointSeverity}</strong></div>
                                <div class="nw-bar-item"><span>Cost Curve</span><div class="mini-bar"><div style="width:${sec.emergenceFactors.costCurveProximity}%"></div></div><strong>${sec.emergenceFactors.costCurveProximity}</strong></div>
                                <div class="nw-bar-item"><span>Under Radar</span><div class="mini-bar"><div style="width:${sec.emergenceFactors.mainstreamBlindness}%"></div></div><strong>${sec.emergenceFactors.mainstreamBlindness}</strong></div>
                            </div>

                            <div class="nw-thesis-box">
                                <p><strong>Why Wall Street is Mispricing It:</strong> ${autoJargon(sec.mispricingThesis)}</p>
                                <p><strong>2046 Household-Name Archetype:</strong> ${autoJargon(sec.household2046)}</p>
                            </div>

                            <div class="nw-catalysts">
                                <span class="control-label">3-LEG CATALYST STACK TO WATCH:</span>
                                <ul>
                                    ${sec.catalystStack.map(c => `<li><strong>${escapeHtml(c.leg)} (${escapeHtml(c.prob)}):</strong> ${autoJargon(c.text)}</li>`).join('')}
                                </ul>
                            </div>

                            <div class="nw-kill">
                                <strong>Red-Team ${jt('kill switch', 'Kill Switch')}:</strong> ${autoJargon(sec.killSwitch)}
                            </div>

                            <div class="nw-tickers-row">
                                <button type="button" class="matrix-btn is-xs is-primary" data-run-chain-industry="${escapeHtml(sec.id)}">[⚡ 5-STEP REPORT]</button>
                                ${sec.tickers.length > 0 ? `
                                    <span class="control-label-inline">KEY TICKERS:</span>
                                    ${sec.tickers.map(tk => `
                                        <button type="button" class="mini-ticker-btn" data-open-xray="${escapeHtml(tk.symbol)}">
                                            <strong>${escapeHtml(tk.symbol)}</strong> <span>${escapeHtml(tk.tier)}</span>
                                        </button>
                                    `).join('')}
                                ` : `
                                    <span class="warn-inline-tag">GUARDRAIL ACTIVE: Stay in Grant-Tracking Mode — Do NOT chase pre-profit bio penny stocks yet!</span>
                                `}
                            </div>
                        </article>
                    `;
                }).join('')}
            </div>
        </section>

        <!-- FULL RANKED COMPARISON TABLE ACROSS ALL 7 SECTORS -->
        <section class="panel-card">
            <h3 class="panel-heading">&gt; ALL 7 TRACKED SECTORS RANKED BY YOUR LIVE EMERGENCE WEIGHTS</h3>
            <div class="table-wrap">
                <table class="clean-table">
                    <thead>
                        <tr>
                            <th>Rank</th>
                            <th>Sector</th>
                            <th>Wave</th>
                            <th>Emergence Score</th>
                            <th>ETF Proxy</th>
                            <th>Expected Return Clock</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rankedSectors.map((sec, i) => `
                            <tr>
                                <td><strong>#${i + 1}</strong></td>
                                <td><strong>${escapeHtml(sec.shortName)}</strong></td>
                                <td><span class="step-pill ${sec.wave === 1 ? 'is-solid' : ''}">${sec.wave === 1 ? 'WAVE 1' : 'NEXT WAVE'}</span></td>
                                <td><strong class="${sec.emergenceScore >= 82 ? 'is-good' : 'is-cyan'}">${sec.emergenceScore}/100</strong></td>
                                <td><code>${escapeHtml(sec.etfBenchmark)}</code></td>
                                <td>${escapeHtml(sec.horizonBand)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </section>
    `;

    const bindSlider = (id, key) => {
        rootEl.querySelector(`#${id}`)?.addEventListener('input', (e) => {
            callbacks.onChangeEmergenceWeights({ ...weights, [key]: Number(e.target.value) });
        });
    };
    bindSlider('emGrantSlider', 'grantVelocity');
    bindSlider('emChokeSlider', 'chokepointSeverity');
    bindSlider('emCostSlider', 'costCurveProximity');
    bindSlider('emBlindSlider', 'mainstreamBlindness');

    rootEl.querySelector('#resetEmergenceBtn')?.addEventListener('click', () => {
        callbacks.onChangeEmergenceWeights({ grantVelocity: 30, chokepointSeverity: 30, costCurveProximity: 20, mainstreamBlindness: 20 });
    });

    rootEl.querySelectorAll('[data-open-xray]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onOpenXray(btn.dataset.openXray));
    });
    rootEl.querySelectorAll('[data-run-chain-industry]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onRunChain('industry', btn.dataset.runChainIndustry));
    });
}
