/**
 * MODULE 02: DAILY TACTICAL SETUPS & SECTOR LEADERS BOARD
 * Answers:
 *  - What are the most important tickers in each active sector?
 *  - Which tickers look best to look at TODAY (honest Tactical Entry Window)?
 *  - How long should you realistically wait before returns show up?
 *  - Which investment principle is overriding the others on each pick right now?
 */

import { SECTORS, CURATED_TICKERS } from '../../data/sectorsAndTickers.js';
import { INVESTMENT_STRATEGIES } from '../../data/strategiesAndPrinciples.js';
import { evaluateCuratedTicker } from '../utils/scoringEngine.js';
import {
    escapeHtml,
    formatMoney,
    formatSignedPct,
    formatMarketCapB,
    formatMultiple
} from '../utils/domHelpers.js';
import { autoJargon, jt } from '../utils/jargonTooltips.js';

export function renderDailyBoardView(rootEl, state, callbacks) {
    if (!rootEl) return;

    const strat = INVESTMENT_STRATEGIES[state.strategyId] || INVESTMENT_STRATEGIES.upset;
    const evaluatedAll = CURATED_TICKERS.map(t => evaluateCuratedTicker(t, state.strategyId, state.liveQuotes));
    const strict75 = Boolean(state.strictEnv75Only);
    const eligiblePool = strict75
        ? evaluatedAll.filter(t => (t.envScore?.overall ?? 0) > 75)
        : evaluatedAll;
    const hiddenBy75Count = evaluatedAll.length - eligiblePool.length;

    // Top 3 Daily Tactical Setups across eligible tickers for the active strategy
    const topToday = [...eligiblePool]
        .filter(t => t.warnings.every(w => w.tone !== 'is-danger'))
        .sort((a, b) => b.dailyEntryScore - a.dailyEntryScore)
        .slice(0, 3);

    const sectorFilter = state.boardSectorFilter || 'ALL';
    const envFilter = strict75 ? 'STRICT_75' : (state.boardEnvFilter || 'ALL');
    const sortBy = state.boardSortBy || 'dailyEntryScore';

    let visibleTickers = eligiblePool.filter(t => {
        const secOk = sectorFilter === 'ALL'
            ? true
            : (sectorFilter === 'WAVE1'
                ? Boolean(SECTORS.find(s => s.id === t.sectorId)?.wave === 1)
                : t.sectorId === sectorFilter);
        if (!secOk) return false;
        const envVal = t.envScore?.overall ?? 60;
        if (envFilter === 'STRICT_75') return envVal > 75;
        if (envFilter === 'NO_HARM') return envVal >= 45;
        if (envFilter === 'CLEAN_ONLY') return envVal >= 70;
        return true;
    });

    visibleTickers.sort((a, b) => {
        if (sortBy === 'strategyScore') return b.strategyScore - a.strategyScore;
        if (sortBy === 'envScore') return (b.envScore?.overall ?? 0) - (a.envScore?.overall ?? 0);
        if (sortBy === 'pullback') return b.pctBelowHigh - a.pctBelowHigh;
        if (sortBy === 'catalyst') return a.nextCatalystDays - b.nextCatalystDays;
        return b.dailyEntryScore - a.dailyEntryScore;
    });

    const wave1Sectors = SECTORS.filter(s => s.wave === 1);

    rootEl.innerHTML = `
        <div class="module-hero-card">
            <div>
                <p class="terminal-kicker">MODULE_02 // DAILY TACTICAL SETUPS &amp; ACTIVE SECTOR LEADERS</p>
                <h2 class="section-title">Best Setups to Look At Today (${escapeHtml(strat.name)} Lens)</h2>
                <p class="section-sub">
                    Nobody can legitimately guarantee which stock rises today, so instead of fake day-trading tips, this board combines your <strong>${escapeHtml(strat.name)}</strong> score with today&rsquo;s ${jt('pullback', 'pullback vs. 50-day average')}, ${jt('rsi', 'RSI momentum')}, and upcoming ${jt('catalyst stack', 'catalyst proximity')} to surface calm, high-conviction entry windows.
                </p>
            </div>
            <div class="honest-guardrail-box">
                <strong>Educational Research Sandbox</strong>
                <p>Not personalized financial advice. Every pick displays its realistic return clock and Red-Team ${jt('kill switch', 'Kill Switch')} so you always know what you own and why.</p>
            </div>
        </div>


        ${strict75 ? `
            <div class="env75-active-banner" role="status">
                <div>
                    <strong>🛡️ STRICT &gt;75 PLANET &amp; HUMAN SETTING IS ON:</strong>
                    Showing only the <strong>${eligiblePool.length} of ${evaluatedAll.length}</strong> tracked tickers scoring strictly above 75/100 on our 16-Factor Planet, Mental &amp; Civic Environment Audit (<strong>${hiddenBy75Count}</strong> lower-scoring tickers hidden).
                </div>
                <button type="button" id="disableEnv75BannerBtn" class="matrix-btn is-xs is-ghost">[SHOW ALL 24 TICKERS]</button>
            </div>
        ` : ''}

        <!-- TOP 3 SETUPS TODAY SPOTLIGHT -->
        <section class="panel-card is-highlight-panel">
            <div class="panel-head-row">
                <h3 class="panel-heading">&gt; TOP 3 TACTICAL ENTRY WINDOWS TODAY UNDER &ldquo;${escapeHtml(strat.name.toUpperCase())}&rdquo;</h3>
                <span class="meta-chip is-good">AUTO-RECALCULATED ON STRATEGY SWITCH</span>
            </div>
            <div class="three-col-grid">
                ${topToday.map((t, idx) => {
                    const sec = SECTORS.find(s => s.id === t.sectorId);
                    return `
                        <article class="spotlight-card">
                            <div class="card-top-bar">
                                <span class="rank-pill">#${idx + 1} TODAY</span>
                                <span class="status-chip ${t.entryBadge.tone}">${escapeHtml(t.entryBadge.label)}</span>
                            </div>
                            <div class="spot-title-row">
                                <div>
                                    <h4>${escapeHtml(t.symbol)} <span class="company-sub">${escapeHtml(t.name)}</span></h4>
                                    <span class="sector-tag">${escapeHtml(sec?.shortName || '')} &bull; ${escapeHtml(t.tier)}</span>
                                </div>
                                <div class="price-col">
                                    <strong>${formatMoney(t.price)}</strong>
                                    <span class="${t.changePct >= 0 ? 'is-good' : 'is-danger'}">${formatSignedPct(t.changePct, 2)}</span>
                                </div>
                            </div>

                            <div class="score-duo-row">
                                <div class="score-pill-box">
                                    <span>TODAY&rsquo;S SETUP</span>
                                    <strong class="is-good">${t.dailyEntryScore}/100</strong>
                                </div>
                                <div class="score-pill-box">
                                    <span>STRATEGY FIT</span>
                                    <strong class="is-cyan">${t.strategyScore}/100</strong>
                                </div>
                                <div class="score-pill-box">
                                    <span>PLANET &amp; HUMAN</span>
                                    <strong class="${t.envScore?.grade?.tone || 'is-cyan'}">${t.envScore?.overall ?? ', '}/100</strong>
                                </div>
                            </div>

                            <p class="horizon-strip"><strong>Expected Return Clock:</strong> ${escapeHtml(t.horizonLabel)}</p>
                            <p class="spot-why">${autoJargon(t.conflict?.explanation || t.plainSummary)}</p>

                            <div class="card-actions">
                                <button type="button" class="matrix-btn is-sm is-primary" data-open-dossier="${escapeHtml(t.symbol)}">[7-ANGLE + ENV]</button>
                                <button type="button" class="matrix-btn is-sm is-ghost" data-open-xray="${escapeHtml(t.symbol)}">[X-RAY]</button>
                                <button type="button" class="matrix-btn is-sm" data-run-chain-ticker="${escapeHtml(t.symbol)}">[⚡ 5-STEP REPORT]</button>
                            </div>
                        </article>
                    `;
                }).join('')}
            </div>
        </section>

        <!-- ACTIVE WAVE 1 SECTORS AT A GLANCE -->
        <section class="panel-card">
            <h3 class="panel-heading">&gt; ACTIVE WAVE 1 SECTORS: WHY THESE 4 REAL-WORLD BOTTLENECK & PROXY SECTORS MATTER RIGHT NOW</h3>
            <div class="two-col-grid">
                ${wave1Sectors.map(sec => {
                    const secTickers = eligiblePool.filter(t => t.sectorId === sec.id);
                    return `
                        <article class="sector-summary-card">
                            <div class="card-top-bar">
                                <span class="step-pill is-solid">${escapeHtml(sec.waveLabel)}</span>
                                <span class="meta-chip">ETF: ${escapeHtml(sec.etfBenchmark)}</span>
                            </div>
                            <h4>${escapeHtml(sec.name)}</h4>
                            <p class="sec-plain">${autoJargon(sec.plainEnglish)}</p>
                            <p class="sec-clock"><strong>Return Horizon:</strong> ${escapeHtml(sec.horizonBand)}</p>
                            <div class="sec-ticker-chips">
                                ${secTickers.length > 0 ? secTickers.map(tk => `
                                    <button type="button" class="mini-ticker-btn" data-open-xray="${escapeHtml(tk.symbol)}">
                                        <strong>${escapeHtml(tk.symbol)}</strong> <span>${tk.dailyEntryScore}</span>
                                    </button>
                                `).join('') : `<span class="muted-filter-note">No tickers &gt;75 in this sector</span>`}
                                <button type="button" class="matrix-btn is-xs is-primary" data-run-chain-industry="${escapeHtml(sec.id)}">[⚡ 5-STEP SECTOR REPORT]</button>
                            </div>
                        </article>
                    `;
                }).join('')}
            </div>
        </section>

        <!-- FILTER TOOLBAR + FULL RANKED TICKER CARDS WITH PRINCIPLE CONFLICT RESOLVER -->
        <section class="panel-card">
            <div class="filter-bar">
                <div class="pill-group" role="group" aria-label="Filter by sector">
                    <button type="button" class="matrix-pill ${sectorFilter === 'ALL' ? 'is-active' : ''}" data-sec-filter="ALL">All Eligible (${eligiblePool.length})</button>
                    <button type="button" class="matrix-pill ${sectorFilter === 'WAVE1' ? 'is-active' : ''}" data-sec-filter="WAVE1">Wave 1 Only</button>
                    ${SECTORS.filter(s => s.id !== 'biomanufacturing').map(s => `
                        <button type="button" class="matrix-pill ${sectorFilter === s.id ? 'is-active' : ''}" data-sec-filter="${escapeHtml(s.id)}">${escapeHtml(s.shortName)}</button>
                    `).join('')}
                </div>

                <div class="sort-wrap" style="display:flex; flex-wrap:wrap; align-items:center; gap:0.55rem;">
                    <label for="boardEnvFilterSelect" class="control-label-inline">ENV IMPACT:</label>
                    <select id="boardEnvFilterSelect" class="matrix-select">
                        <option value="ALL" ${envFilter === 'ALL' ? 'selected' : ''}>All Impact Scores</option>
                        <option value="NO_HARM" ${envFilter === 'NO_HARM' ? 'selected' : ''}>Skip Heavy Harm (45+)</option>
                        <option value="CLEAN_ONLY" ${envFilter === 'CLEAN_ONLY' ? 'selected' : ''}>Clean &amp; Human-Positive (70+)</option>
                        <option value="STRICT_75" ${envFilter === 'STRICT_75' ? 'selected' : ''}>Strictly Above 75 (&gt;75 Only, Global)</option>
                    </select>
                    <label for="boardSortSelect" class="control-label-inline">SORT BY:</label>
                    <select id="boardSortSelect" class="matrix-select">
                        <option value="dailyEntryScore" ${sortBy === 'dailyEntryScore' ? 'selected' : ''}>Best Setup Today (Entry Score)</option>
                        <option value="strategyScore" ${sortBy === 'strategyScore' ? 'selected' : ''}>Highest Strategy Fit (${escapeHtml(strat.name)})</option>
                        <option value="envScore" ${sortBy === 'envScore' ? 'selected' : ''}>Highest Planet &amp; Human Score (0–100)</option>
                        <option value="pullback" ${sortBy === 'pullback' ? 'selected' : ''}>Biggest Pullback Off 52W High</option>
                        <option value="catalyst" ${sortBy === 'catalyst' ? 'selected' : ''}>Soonest Upcoming Catalyst</option>
                    </select>
                </div>
            </div>

            <div class="ticker-cards-grid">
                ${visibleTickers.length === 0 ? `
                    <div class="sub-card" style="grid-column: 1 / -1; text-align:center; padding:1.4rem;">
                        <h4 style="margin-top:0;">No Tickers in This Sector Score Strictly Above 75/100</h4>
                        <p style="margin-bottom:0.75rem;">Your global <strong>&gt;75 Planet &amp; Human Only</strong> setting is filtering out fossil, heavy-industrial, or defense-linked tickers in this view.</p>
                        <div style="display:flex; justify-content:center; gap:0.5rem; flex-wrap:wrap;">
                            <button type="button" class="matrix-btn is-sm is-primary" data-sec-filter="ALL">[SHOW ALL ${eligiblePool.length} TICKERS ABOVE 75]</button>
                            <button type="button" class="matrix-btn is-sm is-ghost" id="emptyDisableEnv75Btn">[TURN OFF &gt;75 SETTING]</button>
                        </div>
                    </div>
                ` : visibleTickers.map((t, idx) => {
                    const sec = SECTORS.find(s => s.id === t.sectorId);
                    return `
                        <article class="ticker-card ${t.warnings.some(w => w.tone === 'is-danger') ? 'is-caution-card' : ''}">
                            <div class="card-top-bar">
                                <span class="rank-pill">#${idx + 1}</span>
                                <span class="sector-tag">${escapeHtml(sec?.shortName || '')} &bull; ${escapeHtml(t.barbellRole)}</span>
                                <span class="status-chip ${t.entryBadge.tone}">${escapeHtml(t.entryBadge.label)}</span>
                            </div>

                            <div class="tc-head">
                                <div>
                                    <h4>${escapeHtml(t.symbol)} <span class="company-sub">${escapeHtml(t.name)}</span></h4>
                                    <p class="tc-layer">${autoJargon(t.supplyChainLayer)}</p>
                                </div>
                                <div class="price-col">
                                    <strong>${formatMoney(t.price)} ${t.isLiveQuote ? '<span class="live-dot" title="Live Finnhub quote">●</span>' : ''}</strong>
                                    <span class="${t.changePct >= 0 ? 'is-good' : 'is-danger'}">${formatSignedPct(t.changePct, 2)}</span>
                                </div>
                            </div>

                            <p class="tc-summary">${autoJargon(t.plainSummary)}</p>

                            <div class="tc-metrics-strip">
                                <div><span>TODAY SETUP</span><strong class="is-good">${t.dailyEntryScore}/100</strong></div>
                                <div><span>${jt('forward p/e', 'FWD P/E')}</span><strong>${formatMultiple(t.forwardPE)}</strong></div>
                                <div><span>${jt('market cap', 'MKT CAP')}</span><strong>${formatMarketCapB(t.marketCapB)}</strong></div>
                                <div><span>${jt('roic', 'ROIC')}</span><strong>${t.roicPct !== null ? t.roicPct.toFixed(1) + '%' : ', '}</strong></div>
                                <div><span>${jt('debt-to-equity', 'DEBT/EQ')}</span><strong>${t.debtToEquity !== null ? t.debtToEquity.toFixed(2) + 'x' : ', '}</strong></div>
                                <div><span>VS ${jt('50-day moving average', '50-DMA')}</span><strong class="${t.vsMa50Pct <= 0 ? 'is-good' : 'is-warn'}">${formatSignedPct(t.vsMa50Pct, 1)}</strong></div>
                            </div>



                            ${t.envScore ? `
                                <div class="env-mini-strip">
                                    <div class="ems-left">
                                        <span class="ems-kicker">PLANET &amp; HUMAN ENV SCORE:</span>
                                        <strong class="status-chip ${t.envScore.grade.tone}">${t.envScore.overall}/100 &bull; ${escapeHtml(t.envScore.grade.short)}</strong>
                                    </div>
                                    <div class="ems-pillars">
                                        <span title="Physical & Ecological Environment">Planet: <strong>${t.envScore.pillars.physical.score}</strong></span>
                                        <span title="Mental, Emotional & Attention Environment">Mental: <strong>${t.envScore.pillars.mental.score}</strong></span>
                                        <span title="Information, Civic & Ethics Environment">Civic: <strong>${t.envScore.pillars.civic.score}</strong></span>
                                    </div>
                                </div>
                            ` : ''}

                            ${state.strategyId === 'proxy' && t.causalProxy ? `
                                <div class="proxy-signal-box">
                                    <div class="psb-head">
                                        <span class="psb-tag">MODE_06 CAUSAL PROXY DIAL (${t.factorScores?.proxySignal ?? 70}/100)</span>
                                        <span class="psb-where">Check free: ${escapeHtml(t.causalProxy.whereToCheck)}</span>
                                    </div>
                                    <p><strong>Real-World Signal:</strong> ${autoJargon(t.causalProxy.signal)}</p>
                                    <p><strong>Causal Chain:</strong> ${autoJargon(t.causalProxy.causalChain)}</p>
                                </div>
                            ` : ''}

                            <!-- PRINCIPLE CONFLICT RESOLVER -->
                            ${t.conflict ? `
                                <div class="conflict-box">
                                    <div class="conflict-head">
                                        <span class="conflict-kicker">PRINCIPLE CONFLICT RESOLVER (${escapeHtml(strat.name.toUpperCase())}):</span>
                                        <span class="conflict-vs">
                                            <strong class="is-good">${escapeHtml(t.conflict.winner)}</strong>
                                            <em>overrides</em>
                                            <span class="is-muted-strike">${escapeHtml(t.conflict.overridden)}</span>
                                        </span>
                                    </div>
                                    <p>${autoJargon(t.conflict.explanation)}</p>
                                </div>
                            ` : ''}

                            ${t.warnings.length > 0 ? `
                                <div class="warning-stack">
                                    ${t.warnings.map(w => `<div class="warn-banner ${w.tone}">&gt; ${autoJargon(w.text)}</div>`).join('')}
                                </div>
                            ` : ''}

                            <div class="tc-footer-meta">
                                <div><strong>Return Horizon:</strong> ${escapeHtml(t.horizonLabel)}</div>
                                <div><strong>Next Trigger (~${t.nextCatalystDays}d):</strong> ${autoJargon(t.nextCatalystLabel)}</div>
                            </div>

                            <div class="card-actions">
                                <button type="button" class="matrix-btn is-sm is-primary" data-open-dossier="${escapeHtml(t.symbol)}">[7-ANGLE OUTLOOK &amp; ENV]</button>
                                <button type="button" class="matrix-btn is-sm is-ghost" data-open-xray="${escapeHtml(t.symbol)}">[TICKER X-RAY]</button>
                                <button type="button" class="matrix-btn is-sm" data-run-chain-ticker="${escapeHtml(t.symbol)}">[⚡ 5-STEP REPORT]</button>
                            </div>
                        </article>
                    `;
                }).join('')}
            </div>
        </section>
    `;

    rootEl.querySelectorAll('[data-sec-filter]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onChangeFilter({ boardSectorFilter: btn.dataset.secFilter }));
    });
    rootEl.querySelector('#boardEnvFilterSelect')?.addEventListener('change', (e) => {
        const val = e.target.value;
        if (val === 'STRICT_75') {
            callbacks.onSetStrictEnv75(true);
        } else {
            callbacks.onChangeFilter({ boardEnvFilter: val, strictEnv75Only: false });
        }
    });
    rootEl.querySelector('#disableEnv75BannerBtn')?.addEventListener('click', () => {
        callbacks.onSetStrictEnv75(false);
    });
    rootEl.querySelector('#emptyDisableEnv75Btn')?.addEventListener('click', () => {
        callbacks.onSetStrictEnv75(false);
    });
    rootEl.querySelector('#boardSortSelect')?.addEventListener('change', (e) => {
        callbacks.onChangeFilter({ boardSortBy: e.target.value });
    });
    rootEl.querySelectorAll('[data-open-dossier]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onOpenDossier(btn.dataset.openDossier));
    });
    rootEl.querySelectorAll('[data-open-xray]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onOpenXray(btn.dataset.openXray));
    });
    rootEl.querySelectorAll('[data-run-chain-ticker]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onRunChain('ticker', btn.dataset.runChainTicker));
    });
    rootEl.querySelectorAll('[data-run-chain-industry]').forEach(btn => {
        btn.addEventListener('click', () => callbacks.onRunChain('industry', btn.dataset.runChainIndustry));
    });
}
