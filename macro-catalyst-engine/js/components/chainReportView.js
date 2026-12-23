/**
 * MODULE 06: AUTOMATIC 5-STEP SUNDAY INTELLIGENCE CHAIN REPORT
 *
 * Triggered automatically from ANY "[⚡ 5-STEP REPORT]" button across the app,
 * OR directly from this page by choosing ANY of the 16 industries, typing ANY
 * custom industry/topic, or entering ANY stock ticker.
 *
 * Runs all 5 steps in order and outputs a complete, printable/downloadable report
 * written in plain conversational English that an average high schooler can understand
 * immediately—complete with interactive dotted-green tooltips on any jargon.
 */

import { UNIVERSAL_INDUSTRIES } from '../../data/industryCausalEngine.js';
import { computeEnvironmentScore } from '../../data/environmentScoreEngine.js';
import {
    buildAutoFiveStepReport,
    buildMarkdownReportExport
} from '../utils/chainReportEngine.js';
import { escapeHtml, triggerDownload } from '../utils/domHelpers.js';
import { autoJargon, jt } from '../utils/jargonTooltips.js';

const QUICK_REPORT_TICKERS = ['GEV', 'NVDA', 'LNG', 'MP', 'HII', 'XOM', 'VST', 'LEU', 'AAPL', 'TSLA', 'MSFT', 'CLF'];

export function renderChainReportView(rootEl, state, callbacks) {
    if (!rootEl) return;

    const targetType = state.chainTargetType || 'industry';
    const targetValue = state.chainTargetValue || 'semiconductors-ai';
    const isRunning = Boolean(state.chainRunning);
    const activeStepNum = Number(state.chainStepProgress) || 5;

    const report = buildAutoFiveStepReport({
        targetType,
        targetValue,
        strategyId: state.strategyId,
        liveQuotes: state.liveQuotes,
        liveTickerPayload: state.chainLiveTickerData,
        strictEnv75Only: Boolean(state.strictEnv75Only)
    });
    const visibleQuickReportTickers = state.strictEnv75Only
        ? QUICK_REPORT_TICKERS.filter(sym => computeEnvironmentScore(sym, '', null).overall > 75)
        : QUICK_REPORT_TICKERS;

    const stepLabels = [
        { num: 1, tag: 'STEP 01', label: 'Real Cash & Politics' },
        { num: 2, tag: 'STEP 02', label: 'Boring Chokepoint' },
        { num: 3, tag: 'STEP 03', label: '3 Price Triggers' },
        { num: 4, tag: 'STEP 04', label: 'Try to Break It' },
        { num: 5, tag: 'STEP 05', label: 'Entry & Keep Score' }
    ];

    rootEl.innerHTML = `
        <div class="module-hero-card">
            <div style="flex:1;">
                <p class="terminal-kicker">MODULE_06 // AUTOMATIC 5-STEP SUNDAY INTELLIGENCE CHAIN</p>
                <h2 class="section-title">One-Click Plain-English Market Report (High-School Reading Level)</h2>
                <p class="section-sub">
                    Pick <strong>any industry</strong>, type <strong>any topic</strong> (like &ldquo;Airlines,&rdquo; &ldquo;Housing,&rdquo; or &ldquo;Coffee&rdquo;), or enter <strong>any stock ticker</strong>. Click run and the workbench automatically executes all 5 steps of the Sunday Intelligence Chain—plus finds that industry&rsquo;s exact &ldquo;Weather &rarr; Oil&rdquo; determining factor—and writes a clear report anyone can understand.
                </p>

                <!-- MODE PICKER: ANY INDUSTRY vs. ANY STOCK TICKER -->
                <div class="chain-launcher-box">
                    <div class="chain-mode-toggle" role="group" aria-label="Choose report target type">
                        <button type="button" class="matrix-pill ${targetType === 'industry' ? 'is-active' : ''}" data-chain-mode="industry">
                            Analyze ANY Industry / Sector
                        </button>
                        <button type="button" class="matrix-pill ${targetType === 'ticker' ? 'is-active' : ''}" data-chain-mode="ticker">
                            Analyze ANY Stock Ticker
                        </button>
                    </div>

                    ${targetType === 'industry' ? `
                        <form id="chainIndustryForm" class="chain-input-row" autocomplete="off">
                            <select id="chainIndustrySelect" class="matrix-select" aria-label="Choose an industry">
                                ${UNIVERSAL_INDUSTRIES.map(ind => `
                                    <option value="${escapeHtml(ind.id)}" ${ind.id === targetValue ? 'selected' : ''}>
                                        ${ind.emoji} ${escapeHtml(ind.name)}
                                    </option>
                                `).join('')}
                            </select>
                            <input
                                type="text"
                                id="chainCustomIndustryInput"
                                class="matrix-input"
                                placeholder="Or type ANY custom industry (e.g. Space, Coffee, Gaming)..."
                                value="${UNIVERSAL_INDUSTRIES.some(i => i.id === targetValue) ? '' : escapeHtml(targetValue)}"
                            >
                            <button type="submit" class="matrix-btn is-primary" ${isRunning ? 'disabled' : ''}>
                                ${isRunning ? '[RUNNING 5-STEP CHAIN...]' : '[⚡ RUN 5-STEP REPORT]'}
                            </button>
                        </form>
                    ` : `
                        <form id="chainTickerForm" class="chain-input-row" autocomplete="off">
                            <input
                                type="text"
                                id="chainTickerInput"
                                class="matrix-input is-ticker-input"
                                placeholder="Type ANY US stock ticker (e.g. NVDA, GEV, DHI, DAL, AAPL, JPM)..."
                                value="${escapeHtml(targetValue)}"
                                maxlength="10"
                                required
                            >
                            <button type="submit" class="matrix-btn is-primary" ${isRunning ? 'disabled' : ''}>
                                ${isRunning ? '[RUNNING 5-STEP CHAIN...]' : '[⚡ RUN 5-STEP REPORT]'}
                            </button>
                        </form>
                        <div class="quick-ticker-strip" style="margin-top:0.5rem;">
                            <span class="control-label-inline">QUICK TICKERS:</span>
                            ${visibleQuickReportTickers.map(sym => `
                                <button type="button" class="matrix-pill ${sym === targetValue ? 'is-active' : ''}" data-chain-quick-ticker="${sym}">${sym}</button>
                            `).join('')}
                        </div>
                    `}
                </div>
            </div>
        </div>

        <!-- 5-STEP LIVE EXECUTION PIPELINE BAR -->
        <section class="chain-progress-bar" aria-label="5-Step Chain Execution Status">
            ${stepLabels.map(st => {
                const done = !isRunning && activeStepNum >= st.num;
                const active = isRunning && activeStepNum === st.num;
                return `
                    <div class="chain-prog-step ${done ? 'is-done' : ''} ${active ? 'is-running' : ''}">
                        <span class="cps-num">${escapeHtml(st.tag)} ${done ? '✓' : (active ? '⟳' : '')}</span>
                        <strong>${escapeHtml(st.label)}</strong>
                    </div>
                `;
            }).join('')}
        </section>

        <!-- COMPLETE PRINTABLE PLAIN-ENGLISH REPORT -->
        <article class="report-sheet" id="fiveStepReportSheet">
            <!-- REPORT HEADER & EXPLAIN-LIKE-IM-16 EXECUTIVE BOX -->
            <header class="report-sheet-head">
                <div class="rsh-top">
                    <div>
                        <span class="terminal-kicker">AUTOMATED 5-STEP SUNDAY INTELLIGENCE REPORT // GENERATED ${escapeHtml(report.generatedAt.toUpperCase())}</span>
                        <h3 class="report-main-title">${report.emoji} ${escapeHtml(report.title)}</h3>
                        <p class="report-sub-meta">${escapeHtml(report.subtitle)} &bull; Active Strategy: <strong>${escapeHtml(report.strategyName)}</strong></p>
                    </div>
                    <div class="rsh-actions no-print">
                        <button type="button" class="matrix-btn is-sm is-primary" id="logReportToScorecardBtn">[+ LOG TO SCORECARD]</button>
                        <button type="button" class="matrix-btn is-sm is-ghost" id="downloadReportMdBtn">[DOWNLOAD .MD]</button>
                        <button type="button" class="matrix-btn is-sm is-ghost" id="printReportBtn">[PRINT / PDF]</button>
                    </div>
                </div>

                <div class="report-verdict-row">
                    <span class="status-chip ${report.verdictTone}" style="font-size:0.78rem; padding:0.32rem 0.7rem;">VERDICT: ${escapeHtml(report.verdictLabel)}</span>
                    ${report.envScore ? `<span class="status-chip ${report.envScore.grade.tone}" style="font-size:0.78rem; padding:0.32rem 0.7rem;">PLANET &amp; HUMAN ENV: ${report.envScore.overall}/100 (${escapeHtml(report.envScore.grade.short)})</span>` : ''}
                    <span class="horizon-pill">Realistic Payoff Clock: ${escapeHtml(report.horizonLabel)}</span>
                </div>

                ${report.priceSnapshot ? `
                    <div class="report-snap-strip">
                        <div><span>PRICE</span><strong>${report.priceSnapshot.price} <small>${report.priceSnapshot.changePct}</small></strong></div>
                        <div><span>OFF 52W HIGH</span><strong>${report.priceSnapshot.offHigh}</strong></div>
                        <div><span>${jt('market cap', 'MKT CAP')}</span><strong>${report.priceSnapshot.marketCap}</strong></div>
                        <div><span>${jt('forward p/e', 'P/E')}</span><strong>${report.priceSnapshot.forwardPE}</strong></div>
                        <div><span>${jt('gross margin', 'GROSS MARGIN')}</span><strong>${report.priceSnapshot.grossMargin}</strong></div>
                        <div><span>${jt('debt-to-equity', 'DEBT / EQ')}</span><strong>${report.priceSnapshot.debtToEquity}</strong></div>
                        <div><span>${jt('beta', 'BOUNCINESS (BETA)')}</span><strong>${report.priceSnapshot.beta}</strong></div>
                    </div>
                ` : ''}

                <div class="eli16-box">
                    <span class="eli16-tag">PLAIN-ENGLISH SUMMARY (EXPLAIN IT LIKE I&rsquo;M IN HIGH SCHOOL)</span>
                    <p>${autoJargon(report.highSchoolTldr)}</p>
                </div>
            </header>

            <!-- BONUS STEP 00: THE DETERMINING FACTOR ("THE WEATHER TO ITS OIL") -->
            <section class="report-step-card is-proxy-step">
                <div class="rsc-head">
                    <span class="step-pill is-solid">LEADING SIGNAL // MODE_06</span>
                    <h4>The #1 Real-World Factor That Moves This (The &ldquo;Weather &rarr; Oil&rdquo; Secret)</h4>
                </div>
                <p class="proxy-equation-banner">&gt; ${escapeHtml(report.causalProxy.analogyShort)}</p>
                <div class="three-col-grid">
                    <div class="sub-card">
                        <span class="control-label">WHAT ACTUALLY DECIDES THE MOVE</span>
                        <p>${autoJargon(report.causalProxy.determiningFactor)}</p>
                    </div>
                    <div class="sub-card">
                        <span class="control-label">WHY IT WORKS BEFORE EARNINGS</span>
                        <p>${autoJargon(report.causalProxy.whyItWorksPlain)}</p>
                    </div>
                    <div class="sub-card">
                        <span class="control-label">WHERE ANYONE CAN CHECK IT FREE</span>
                        <p>${autoJargon(report.causalProxy.whereToCheckFree)}</p>
                    </div>
                </div>
            </section>

            <!-- STEP 01: SOVEREIGN MONEY & GEOPOLITICAL DOMINOES -->
            <section class="report-step-card">
                <div class="rsc-head">
                    <span class="step-pill is-solid">STEP 01</span>
                    <h4>${escapeHtml(report.step1.headline)}</h4>
                    <span class="meta-chip is-cyan">${escapeHtml(report.step1.signalStatus)}</span>
                </div>
                <p class="rsc-body">${autoJargon(report.step1.plainBody)}</p>
                <div class="rsc-callout">
                    <strong>Right Now in Late 2026:</strong> ${autoJargon(report.step1.late2026Note)}
                </div>
                <p class="rsc-tip">${escapeHtml(report.step1.keyRule)}</p>
            </section>

            <!-- STEP 02: PICK-AND-SHOVEL SUPPLY-CHAIN FORENSICS -->
            <section class="report-step-card">
                <div class="rsc-head">
                    <span class="step-pill is-solid">STEP 02</span>
                    <h4>${escapeHtml(report.step2.headline)}</h4>
                </div>
                <p class="rsc-body">${autoJargon(report.step2.plainIntro)}</p>

                <div class="supply-chain-grid">
                    ${report.step2.layers.map((layer, i) => `
                        <div class="sc-layer-box ${i === 1 ? 'is-chokepoint' : ''}">
                            <span class="sc-layer-tag">${escapeHtml(layer.layer)}</span>
                            <p>${autoJargon(layer.who)}</p>
                        </div>
                    `).join('')}
                </div>

                ${report.step2.influencedBy ? `
                    <div class="two-col-grid" style="margin-top:0.85rem;">
                        <div class="sub-card">
                            <span class="control-label">&larr; STOCKS THAT PUSH ${escapeHtml(report.symbol)} UP OR DOWN</span>
                            <div class="mini-sym-row" style="margin-top:0.35rem;">
                                ${report.step2.influencedBy.map(n => `
                                    <button type="button" class="mini-ticker-btn" data-chain-jump-ticker="${escapeHtml(n.symbol)}" title="${escapeHtml(n.why)}">
                                        <strong>${escapeHtml(n.symbol)}</strong> <span>${escapeHtml(n.relation)}</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                        <div class="sub-card">
                            <span class="control-label">STOCKS THAT REACT WHEN ${escapeHtml(report.symbol)} MOVES &rarr;</span>
                            <div class="mini-sym-row" style="margin-top:0.35rem;">
                                ${report.step2.influences.map(n => `
                                    <button type="button" class="mini-ticker-btn" data-chain-jump-ticker="${escapeHtml(n.symbol)}" title="${escapeHtml(n.why)}">
                                        <strong>${escapeHtml(n.symbol)}</strong> <span>${escapeHtml(n.relation)}</span>
                                    </button>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                ` : ''}
            </section>

            <!-- STEP 03: MARKET UPSET & 3-LEG CATALYST STACK -->
            <section class="report-step-card">
                <div class="rsc-head">
                    <span class="step-pill is-solid">STEP 03</span>
                    <h4>${escapeHtml(report.step3.headline)}</h4>
                </div>
                <div class="two-col-grid" style="margin-bottom:0.8rem;">
                    <div class="sub-card">
                        <span class="control-label">WHAT EVERYONE CURRENTLY BELIEVES (THE CONSENSUS)</span>
                        <p>${autoJargon(report.step3.consensusLine)}</p>
                    </div>
                    <div class="sub-card is-good-border">
                        <span class="control-label">WHY THE CROWD MIGHT BE MISSING SOMETHING</span>
                        <p>${autoJargon(report.step3.mispricingThesis)}</p>
                    </div>
                </div>

                <div class="three-col-grid">
                    ${report.step3.catalysts.map(cat => `
                        <div class="sub-card is-accent-left">
                            <div class="card-top-bar" style="margin-bottom:0.3rem;">
                                <span class="step-pill">${escapeHtml(cat.leg)}</span>
                                <span class="meta-chip ${cat.prob === 'High' ? 'is-good' : 'is-cyan'}">${escapeHtml(cat.prob)} Odds</span>
                            </div>
                            <p>${autoJargon(cat.text)}</p>
                        </div>
                    `).join('')}
                </div>

                <div class="rsc-callout" style="margin-top:0.75rem;">
                    <strong>Payoff Breakdown:</strong> ${autoJargon(report.step3.payoffPlain)}
                </div>
            </section>

            <!-- STEP 04: THESIS RED-TEAMER & PRE-MORTEM AUDIT -->
            <section class="report-step-card is-danger-step">
                <div class="rsc-head">
                    <span class="step-pill is-danger-pill">STEP 04</span>
                    <h4>${escapeHtml(report.step4.headline)}</h4>
                </div>
                <p class="rsc-body">Before risking a single dollar, pretend it is five years from now and this idea completely failed. Here are the <strong>3 most realistic ways it could blow up</strong>:</p>

                <ol class="premortem-list">
                    ${report.step4.preMortem.map(reason => `<li>${autoJargon(reason)}</li>`).join('')}
                </ol>

                <div class="two-col-grid" style="margin-top:0.8rem;">
                    <div class="sub-card">
                        <span class="control-label">TIMING TRAP CHECK</span>
                        <p>${autoJargon(report.step4.timingTrap)}</p>
                    </div>
                    <div class="nw-kill" style="display:flex; flex-direction:column; justify-content:center;">
                        <span class="control-label is-danger" style="margin-bottom:0.2rem;">HARD KILL SWITCH (WHEN TO WALK AWAY)</span>
                        <strong>${autoJargon(report.step4.killSwitch)}</strong>
                    </div>
                </div>
            </section>


            <!-- PLANET & HUMAN ENVIRONMENT AUDIT (PHYSICAL + MENTAL/EMOTIONAL + CIVIC) -->
            ${report.envScore ? `
                <section class="report-step-card ${report.envScore.overall < 45 ? 'is-danger-step' : 'is-proxy-step'}">
                    <div class="rsc-head">
                        <span class="step-pill ${report.envScore.overall < 45 ? 'is-danger-pill' : 'is-solid'}">PLANET &amp; HUMAN ENV</span>
                        <h4>How This Affects Earth, Human Minds &amp; Society (${report.envScore.overall}/100 &mdash; ${escapeHtml(report.envScore.grade.label)})</h4>
                    </div>
                    <p class="rsc-body">${autoJargon(report.envScore.summary)}</p>
                    <div class="three-col-grid" style="margin-bottom:0.75rem;">
                        <div class="sub-card">
                            <span class="control-label">PHYSICAL &amp; PLANET (45%)</span>
                            <strong style="font-size:1.15rem;" class="${report.envScore.pillars.physical.score < 45 ? 'is-danger' : (report.envScore.pillars.physical.score >= 70 ? 'is-good' : 'is-cyan')}">${report.envScore.pillars.physical.score}/100</strong>
                            <p style="margin-top:0.25rem;">Air, climate emissions, water/toxics, habitat, and clean-grid contribution.</p>
                        </div>
                        <div class="sub-card">
                            <span class="control-label">MENTAL &amp; EMOTIONAL (30%)</span>
                            <strong style="font-size:1.15rem;" class="${report.envScore.pillars.mental.score < 45 ? 'is-danger' : (report.envScore.pillars.mental.score >= 70 ? 'is-good' : 'is-cyan')}">${report.envScore.pillars.mental.score}/100</strong>
                            <p style="margin-top:0.25rem;">Addictive design, youth mental health, surveillance ads, marketing traps, and worker dignity.</p>
                        </div>
                        <div class="sub-card">
                            <span class="control-label">INFO, CIVIC &amp; ETHICS (25%)</span>
                            <strong style="font-size:1.15rem;" class="${report.envScore.pillars.civic.score < 45 ? 'is-danger' : (report.envScore.pillars.civic.score >= 70 ? 'is-good' : 'is-cyan')}">${report.envScore.pillars.civic.score}/100</strong>
                            <p style="margin-top:0.25rem;">Propaganda/outrage amplification, Senate lobbying, greenwashing, and real community utility.</p>
                        </div>
                    </div>
                    <div class="two-col-grid">
                        <div class="sub-card is-good-border">
                            <span class="control-label">WHERE IT HELPS</span>
                            <ul class="env-bullet-list">${report.envScore.positives.map(p => `<li>${autoJargon(p)}</li>`).join('')}</ul>
                        </div>
                        <div class="sub-card is-danger-border">
                            <span class="control-label is-danger">WHERE IT HARMS</span>
                            <ul class="env-bullet-list">${report.envScore.negatives.map(n => `<li>${autoJargon(n)}</li>`).join('')}</ul>
                        </div>
                    </div>
                </section>
            ` : ''}

            <!-- STEP 05: CAPITAL FLOW, ENTRY TIMING & SCORECARD -->
            <section class="report-step-card is-good-step">
                <div class="rsc-head">
                    <span class="step-pill is-solid">STEP 05</span>
                    <h4>${escapeHtml(report.step5.headline)}</h4>
                </div>

                <p class="rsc-body"><strong>How Your Active Strategy (${escapeHtml(report.strategyName)}) Sees This Right Now:</strong> ${autoJargon(report.step5.strategyTake)}</p>

                ${report.step5.activeOverride ? `
                    <div class="conflict-box" style="margin-bottom:0.85rem;">
                        <div class="conflict-head">
                            <span class="conflict-kicker">WHICH INVESTMENT PRINCIPLE WINS HERE:</span>
                            <span class="conflict-vs">
                                <strong class="is-good">${escapeHtml(report.step5.activeOverride.winner)}</strong>
                                <em>overrides</em>
                                <span class="is-muted-strike">${escapeHtml(report.step5.activeOverride.overridden)}</span>
                            </span>
                        </div>
                        <p>${autoJargon(report.step5.activeOverride.explanation)}</p>
                    </div>
                ` : ''}

                ${report.step5.warnings && report.step5.warnings.length > 0 ? `
                    <div class="warning-stack" style="margin-bottom:0.85rem;">
                        ${report.step5.warnings.map(w => `<div class="warn-banner ${w.tone}">&gt; ${autoJargon(w.text)}</div>`).join('')}
                    </div>
                ` : ''}

                ${report.step5.topTickers && report.step5.topTickers.length > 0 ? `
                    <div style="margin-bottom:0.85rem;">
                        <span class="control-label">TOP TRACKED TICKERS IN THIS INDUSTRY (CLICK ANY TO RUN ITS INDIVIDUAL REPORT OR X-RAY):</span>
                        <div class="two-col-grid" style="margin-top:0.4rem;">
                            ${report.step5.topTickers.map(tk => `
                                <div class="sub-card">
                                    <div class="card-top-bar">
                                        <strong>${escapeHtml(tk.symbol)} &mdash; ${escapeHtml(tk.name)} (${tk.price})</strong>
                                        <span class="status-chip ${tk.tone}">${escapeHtml(tk.badge)} (${tk.entryScore}/100)</span>
                                    </div>
                                    <p style="margin-bottom:0.55rem;">${autoJargon(tk.why)}</p>
                                    <div class="card-actions no-print">
                                        <button type="button" class="matrix-btn is-xs is-primary" data-chain-jump-ticker="${escapeHtml(tk.symbol)}">[⚡ 5-STEP FOR ${escapeHtml(tk.symbol)}]</button>
                                        <button type="button" class="matrix-btn is-xs is-ghost" data-open-xray="${escapeHtml(tk.symbol)}">[FULL X-RAY]</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                ${report.step5.fallbackTickers && report.step5.fallbackTickers.length > 0 ? `
                    <div style="margin-bottom:0.85rem;">
                        <span class="control-label">KEY TICKERS TO STUDY IN THIS INDUSTRY (CLICK ANY TO RUN ITS LIVE 5-STEP REPORT OR X-RAY):</span>
                        <div class="two-col-grid" style="margin-top:0.4rem;">
                            ${report.step5.fallbackTickers.map(tk => `
                                <div class="sub-card">
                                    <div class="card-top-bar">
                                        <strong>${escapeHtml(tk.symbol)}</strong>
                                        <span class="meta-chip is-cyan">${escapeHtml(tk.role)}</span>
                                    </div>
                                    <p style="margin-bottom:0.55rem;">${escapeHtml(tk.note)}</p>
                                    <div class="card-actions no-print">
                                        <button type="button" class="matrix-btn is-xs is-primary" data-chain-jump-ticker="${escapeHtml(tk.symbol)}">[⚡ 5-STEP FOR ${escapeHtml(tk.symbol)}]</button>
                                        <button type="button" class="matrix-btn is-xs is-ghost" data-open-xray="${escapeHtml(tk.symbol)}">[FULL X-RAY]</button>
                                    </div>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                ` : ''}

                <div class="rsc-callout">
                    <strong>Smart Position Sizing &amp; Next Step:</strong> ${autoJargon(report.step5.sizingPlain)}
                    ${report.step5.nextCatalyst ? `<br><strong>Next Calendar Watch:</strong> ${autoJargon(report.step5.nextCatalyst)}` : ''}
                </div>

                <div class="report-bottom-cta no-print">
                    <button type="button" class="matrix-btn is-primary" id="logReportBottomBtn">[+ 1-CLICK LOG THIS CALL &amp; KILL SWITCH TO MY SCORECARD]</button>
                    ${report.symbol ? `<button type="button" class="matrix-btn is-ghost" data-open-xray="${escapeHtml(report.symbol)}">[OPEN FULL HEDGE-FUND X-RAY FOR ${escapeHtml(report.symbol)} &rarr;]</button>` : ''}
                </div>
            </section>
        </article>
    `;

    // Wire Mode Switcher (Industry vs. Ticker)
    rootEl.querySelectorAll('[data-chain-mode]').forEach(btn => {
        btn.addEventListener('click', () => {
            const nextMode = btn.dataset.chainMode;
            const defaultVal = nextMode === 'industry' ? 'semiconductors-ai' : (state.xraySymbol || 'GEV');
            callbacks.onRunChain(nextMode, defaultVal);
        });
    });

    // Wire Industry Form
    rootEl.querySelector('#chainIndustrySelect')?.addEventListener('change', (e) => {
        callbacks.onRunChain('industry', e.target.value);
    });
    rootEl.querySelector('#chainIndustryForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const custom = rootEl.querySelector('#chainCustomIndustryInput')?.value.trim();
        const sel = rootEl.querySelector('#chainIndustrySelect')?.value;
        callbacks.onRunChain('industry', custom || sel || 'semiconductors-ai');
    });

    // Wire Ticker Form & Quick Tickers
    rootEl.querySelector('#chainTickerForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const raw = rootEl.querySelector('#chainTickerInput')?.value.trim().toUpperCase().replace(/[^A-Z0-9.\-]/g, '');
        if (raw) callbacks.onRunChain('ticker', raw);
    });
    rootEl.querySelectorAll('[data-chain-quick-ticker], [data-chain-jump-ticker]').forEach(btn => {
        btn.addEventListener('click', () => {
            const sym = btn.dataset.chainQuickTicker || btn.dataset.chainJumpTicker;
            if (sym) {
                callbacks.onRunChain('ticker', sym);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });

    // Wire X-Ray Jumps
    rootEl.querySelectorAll('[data-open-xray]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onOpenXray(btn.dataset.openXray));
    });

    // Wire Log to Scorecard, Download .md, Print
    const handleLog = () => {
        callbacks.onLogPrediction({
            id: `pred-${Date.now()}`,
            dateLogged: new Date().toISOString().slice(0, 10),
            sector: report.recommendedPrediction.sector,
            ticker: report.recommendedPrediction.ticker,
            call: report.recommendedPrediction.call,
            logic: report.recommendedPrediction.logic,
            checkInDate: report.recommendedPrediction.checkInDate,
            status: 'pending',
            outcome: '',
            lesson: ''
        });
    };
    rootEl.querySelector('#logReportToScorecardBtn')?.addEventListener('click', handleLog);
    rootEl.querySelector('#logReportBottomBtn')?.addEventListener('click', handleLog);

    rootEl.querySelector('#downloadReportMdBtn')?.addEventListener('click', () => {
        const slug = (report.symbol || report.title).toLowerCase().replace(/[^a-z0-9]+/g, '-');
        const md = buildMarkdownReportExport(report);
        triggerDownload(`5-step-report-${slug}.md`, md, 'text/markdown;charset=utf-8;');
    });

    rootEl.querySelector('#printReportBtn')?.addEventListener('click', () => {
        window.print();
    });
}
