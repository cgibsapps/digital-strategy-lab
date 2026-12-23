/**
 * MODULE 04: ANY-TICKER HEDGE FUND & ANALYST X-RAY
 * Type ANY stock ticker (e.g., GEV, NVDA, AAPL, CLF, MP, HII, TSLA, COST, LMT, etc.)
 * and get:
 *  - Plain-English company overview & live/curated hedge-fund financial grid
 *  - Active Strategy Verdict + Principle Conflict Override (updates live when strategy changes!)
 *  - Expected Return-Horizon Clock
 *  - 6-Pillar Hedge Fund & Wall Street Analyst Audit Checklist
 *  - Connected Sectors & 2-Way Price-Influence Network:
 *      * Stock Tickers Influencing Its Price (Upstream / Buyers / Macro)
 *      * Stock Tickers Influenced By Its Price (Downstream / Peers / Sympathy)
 *    (Every node is 1-click jumpable to X-Ray that ticker next!)
 *  - Related 2046 Emerging Fields (S-Curve Stage + Horizon)
 *  - Sovereign Money / Federal Contracts & Senate Lobbying Signals
 *  - Bull Case vs. Red-Team Bear Case Pre-Mortem & Kill Switch
 */

import { INVESTMENT_STRATEGIES } from '../../data/strategiesAndPrinciples.js';
import { buildTickerXrayProfile } from '../utils/scoringEngine.js';
import { computeEnvironmentScore } from '../../data/environmentScoreEngine.js';
import {
    escapeHtml,
    formatMoney,
    formatSignedPct,
    formatMarketCapB,
    formatMultiple
} from '../utils/domHelpers.js';
import { autoJargon, jt } from '../utils/jargonTooltips.js';

const QUICK_TICKERS = ['META', 'XOM', 'FLNC', 'GEV', 'LNG', 'VST', 'NVDA', 'MP', 'HII', 'CLF', 'LEU', 'CEG', 'GOOGL', 'TSLA', 'MSFT', 'AAPL', 'PLTR'];

export function renderTickerXrayView(rootEl, state, callbacks) {
    if (!rootEl) return;

    const currentSymbol = (state.xraySymbol || 'GEV').toUpperCase();
    const isLoading = Boolean(state.xrayLoading);
    const strat = INVESTMENT_STRATEGIES[state.strategyId] || INVESTMENT_STRATEGIES.upset;
    const profile = buildTickerXrayProfile(currentSymbol, state.xrayLiveData, state.strategyId);
    const strict75 = Boolean(state.strictEnv75Only);
    const visibleQuickTickers = strict75
        ? QUICK_TICKERS.filter(sym => computeEnvironmentScore(sym, '', null).overall > 75)
        : QUICK_TICKERS;
    const isBlockedBy75 = Boolean(
        strict75 &&
        profile.found &&
        profile.envScore &&
        profile.envScore.overall <= 75 &&
        !(state.xrayOverrideBelow75 || []).includes(currentSymbol)
    );

    rootEl.innerHTML = `
        <div class="module-hero-card">
            <div style="flex:1;">
                <p class="terminal-kicker">MODULE_04 // ANY-TICKER HEDGE FUND &amp; ANALYST X-RAY</p>
                <h2 class="section-title">Type Any Stock Ticker for a Full Multi-Angle Breakdown</h2>
                <p class="section-sub">
                    See everything hedge funds and Wall Street analysts look at—translated into plain English with interactive tooltips—plus <strong>which tickers move this stock</strong>, <strong>which tickers it moves</strong>, connected sectors, federal contracts, and related 2046 emerging fields.
                </p>

                <form id="xraySearchForm" class="xray-search-row" autocomplete="off">
                    <input
                        type="text"
                        id="xrayTickerInput"
                        class="matrix-input is-ticker-input"
                        placeholder="Enter any US ticker (e.g. GEV, NVDA, MP, AAPL, LMT)..."
                        value="${escapeHtml(currentSymbol)}"
                        maxlength="10"
                        required
                    >
                    <button type="submit" class="matrix-btn is-primary" ${isLoading ? 'disabled' : ''}>
                        ${isLoading ? '[SCANNING WALL STREET DATA...]' : '[RUN HEDGE-FUND X-RAY]'}
                    </button>
                    ${state.hasFinnhub ? `<button type="button" id="xrayRefreshLiveBtn" class="matrix-btn is-ghost" ${isLoading ? 'disabled' : ''}>[REFRESH LIVE]</button>` : ''}
                </form>

                <div class="quick-ticker-strip">
                    <span class="control-label-inline">${strict75 ? 'QUICK JUMP (&gt;75 ENV ONLY):' : 'QUICK JUMP:'}</span>
                    ${visibleQuickTickers.map(sym => `
                        <button type="button" class="matrix-pill ${sym === currentSymbol ? 'is-active' : ''}" data-quick-sym="${sym}">${sym}</button>
                    `).join('')}
                </div>
            </div>
        </div>

        ${!profile.found ? `
            <section class="panel-card">
                <div class="empty-box">
                    <h3>Ticker &ldquo;${escapeHtml(profile.symbol)}&rdquo; Not Found Locally</h3>
                    <p>${escapeHtml(profile.message)}</p>
                </div>
            </section>
        ` : isBlockedBy75 ? `
            <section class="panel-card is-env-harm-panel">
                <div class="card-top-bar">
                    <span class="step-pill is-danger-pill">🛡️ HIDDEN BY YOUR &gt;75 PLANET &amp; HUMAN SETTING</span>
                    <span class="status-chip ${profile.envScore.grade.tone}">${escapeHtml(profile.symbol)} SCORED ${profile.envScore.overall}/100</span>
                </div>
                <h3 style="margin:0.35rem 0 0.45rem;">${escapeHtml(profile.symbol)} &mdash; ${escapeHtml(profile.name)} Did Not Pass Your &gt;75 Threshold</h3>
                <p style="margin:0 0 0.75rem;">${autoJargon(profile.envScore.summary)}</p>
                <div class="score-duo-row" style="max-width:520px; margin-bottom:0.9rem;">
                    <div class="score-pill-box"><span>PHYSICAL &amp; PLANET</span><strong>${profile.envScore.pillars.physical.score}/100</strong></div>
                    <div class="score-pill-box"><span>MENTAL &amp; EMOTIONAL</span><strong>${profile.envScore.pillars.mental.score}/100</strong></div>
                    <div class="score-pill-box"><span>INFO, CIVIC &amp; ETHICS</span><strong>${profile.envScore.pillars.civic.score}/100</strong></div>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:0.55rem;">
                    <button type="button" class="matrix-btn is-sm is-primary" id="xrayOverride75Btn">[INSPECT ${escapeHtml(profile.symbol)} AUDIT ANYWAY]</button>
                    <button type="button" class="matrix-btn is-sm is-ghost" id="xrayDisable75Btn">[TURN OFF &gt;75 FILTER GLOBALLY]</button>
                </div>
            </section>
        ` : `
            <!-- TOP COMPANY SNAPSHOT & STRATEGY VERDICT -->
            <section class="panel-card is-highlight-panel">
                <div class="xray-company-head">
                    <div>
                        <div class="card-top-bar" style="margin-bottom:0.4rem;">
                            <span class="step-pill is-solid">${escapeHtml(profile.symbol)}</span>
                            <span class="meta-chip is-cyan">${escapeHtml(profile.industry)}</span>
                            <span class="meta-chip ${profile.isLive ? 'is-good' : ''}">${escapeHtml(profile.sourceLabel)}</span>
                        </div>
                        <div class="sync-row" style="display:flex; flex-wrap:wrap; align-items:center; gap:0.6rem;">
                            <h3 class="xray-company-name" style="margin:0;">${escapeHtml(profile.name)}</h3>
                            <button type="button" class="matrix-btn is-sm is-primary" id="xrayRunChainBtn">[⚡ RUN 5-STEP PLAIN-ENGLISH REPORT]</button>
                        </div>
                        <p class="xray-plain-summary">${autoJargon(profile.plainSummary)}</p>
                    </div>
                    <div class="xray-price-box">
                        <span class="control-label">CURRENT / REFERENCE PRICE</span>
                        <strong class="xray-big-price">${profile.price ? formatMoney(profile.price) : '—'}</strong>
                        <span class="${(profile.changePct || 0) >= 0 ? 'is-good' : 'is-danger'}">
                            ${profile.price ? formatSignedPct(profile.changePct, 2) + ' today' : ''}
                        </span>
                        ${profile.pctBelowHigh !== null ? `<small>${profile.pctBelowHigh}% below 52-week high</small>` : ''}
                    </div>
                </div>

                <!-- LIVE STRATEGY VERDICT & PRINCIPLE OVERRIDE -->
                <div class="xray-verdict-banner">
                    <div class="xv-top">
                        <strong>ACTIVE STRATEGY VERDICT (${escapeHtml(strat.name.toUpperCase())}):</strong>
                        <span class="horizon-pill">Return Clock: ${escapeHtml(profile.horizonLabel)}</span>
                    </div>
                    <p>${autoJargon(profile.strategyVerdict)}</p>
                    ${profile.activeOverride ? `
                        <div class="conflict-box" style="margin-top:0.65rem;">
                            <div class="conflict-head">
                                <span class="conflict-kicker">WHICH PRINCIPLE WINS HERE:</span>
                                <span class="conflict-vs">
                                    <strong class="is-good">${escapeHtml(profile.activeOverride.winner)}</strong>
                                    <em>overrides</em>
                                    <span class="is-muted-strike">${escapeHtml(profile.activeOverride.overridden)}</span>
                                </span>
                            </div>
                            <p>${autoJargon(profile.activeOverride.explanation)}</p>
                        </div>
                    ` : ''}
                </div>

                <!-- HEDGE FUND FINANCIAL METRICS GRID -->
                <div class="xray-kpi-grid">
                    <div class="xkpi"><span>${jt('market cap', 'Market Cap')}</span><strong>${formatMarketCapB(profile.marketCapB)}</strong></div>
                    <div class="xkpi"><span>${jt('p/e ratio', 'Trailing P/E')}</span><strong>${formatMultiple(profile.metrics.peTTM)}</strong></div>
                    <div class="xkpi"><span>${jt('forward p/e', 'Forward P/E')}</span><strong>${formatMultiple(profile.metrics.forwardPE)}</strong></div>
                    <div class="xkpi"><span>${jt('ev/ebitda', 'EV / EBITDA')}</span><strong>${formatMultiple(profile.metrics.evEbitda)}</strong></div>
                    <div class="xkpi"><span>Sales Growth (YoY)</span><strong class="${(profile.metrics.revGrowthPct ?? 0) >= 10 ? 'is-good' : ''}">${profile.metrics.revGrowthPct !== null ? formatSignedPct(profile.metrics.revGrowthPct, 1) : '—'}</strong></div>
                    <div class="xkpi"><span>${jt('gross margin', 'Gross Margin')}</span><strong>${profile.metrics.grossMarginPct !== null ? profile.metrics.grossMarginPct.toFixed(1) + '%' : '—'}</strong></div>
                    <div class="xkpi"><span>${jt('operating margin', 'Operating Margin')}</span><strong>${profile.metrics.opMarginPct !== null ? profile.metrics.opMarginPct.toFixed(1) + '%' : '—'}</strong></div>
                    <div class="xkpi"><span>${jt('roic', 'ROIC / ROI')}</span><strong>${profile.metrics.roicPct !== null ? profile.metrics.roicPct.toFixed(1) + '%' : '—'}</strong></div>
                    <div class="xkpi"><span>${jt('debt-to-equity', 'Debt / Equity')}</span><strong class="${(profile.metrics.debtToEquity ?? 0) > 1.1 ? 'is-danger' : 'is-good'}">${profile.metrics.debtToEquity !== null ? profile.metrics.debtToEquity.toFixed(2) + 'x' : '—'}</strong></div>
                    <div class="xkpi"><span>${jt('beta', 'Beta (Volatility)')}</span><strong>${profile.metrics.beta !== null ? profile.metrics.beta.toFixed(2) : '—'}</strong></div>
                    <div class="xkpi"><span>52-Week Range</span><strong>${profile.metrics.low52w && profile.metrics.high52w ? `${formatMoney(profile.metrics.low52w, 0)}–${formatMoney(profile.metrics.high52w, 0)}` : '—'}</strong></div>
                    <div class="xkpi"><span>${jt('short interest', 'Short Interest')}</span><strong>${profile.metrics.shortInterestPct !== null ? profile.metrics.shortInterestPct.toFixed(1) + '%' : '—'}</strong></div>
                </div>
            </section>



            <!-- 16-FACTOR PLANET & HUMAN ENVIRONMENT SCORE (PHYSICAL + MENTAL/EMOTIONAL + CIVIC/INFO) -->
            ${profile.envScore ? `
                <section class="panel-card ${profile.envScore.overall < 45 ? 'is-env-harm-panel' : 'is-highlight-panel'}">
                    <div class="panel-head-row">
                        <div>
                            <h3 class="panel-heading">&gt; PLANET &amp; HUMAN ENVIRONMENT SCORE (16 TRANSPARENT FACTORS &mdash; PHYSICAL + MENTAL + CIVIC)</h3>
                            <p class="strategy-bar-sub" style="margin:0.15rem 0 0;">Lower score = heavier physical, emotional, mental, or propaganda harm (e.g., crude oil, addictive feeds, disinformation). Higher score = cleaner &amp; healthier for planet and people.</p>
                        </div>
                        <div style="display:flex; flex-wrap:wrap; align-items:center; gap:0.45rem;">
                            <span class="meta-chip">${escapeHtml(profile.envScore.sourceTag)}</span>
                            <span class="status-chip ${profile.envScore.grade.tone}" style="font-size:0.84rem; padding:0.35rem 0.72rem;">
                                ${profile.envScore.overall}/100 &mdash; ${escapeHtml(profile.envScore.grade.label)}
                            </span>
                        </div>
                    </div>

                    <p class="xray-plain-summary" style="margin:0.65rem 0 0.85rem; max-width:95ch;">${autoJargon(profile.envScore.summary)}</p>

                    ${profile.envScore.harmCapTriggered ? `
                        <div class="warn-banner is-danger" style="margin-bottom:0.85rem;">
                            &gt; SEVERE HARM CAP TRIGGERED: A company causing heavy damage in ANY single pillar (like oil emissions OR addictive youth feeds/propaganda) cannot mask that harm with good marks in another pillar.
                        </div>
                    ` : ''}

                    ${profile.envScore.liveLobbyNote ? `
                        <div class="warn-banner is-warn" style="margin-bottom:0.85rem;">
                            &gt; ${escapeHtml(profile.envScore.liveLobbyNote)}
                        </div>
                    ` : ''}

                    <!-- 3 PILLAR SUMMARY CARDS -->
                    <div class="three-col-grid" style="margin-bottom:0.9rem;">
                        <article class="sub-card">
                            <div class="card-top-bar">
                                <span class="step-pill">PILLAR 1 &bull; 45% WEIGHT</span>
                                <strong class="${profile.envScore.pillars.physical.score < 45 ? 'is-danger' : (profile.envScore.pillars.physical.score >= 70 ? 'is-good' : 'is-cyan')}">${profile.envScore.pillars.physical.score}/100</strong>
                            </div>
                            <h4>Physical &amp; Ecological Planet</h4>
                            <p>Carbon footprint, clean-grid impact, water/toxics, habitat, circularity, and EPA safety compliance.</p>
                        </article>
                        <article class="sub-card">
                            <div class="card-top-bar">
                                <span class="step-pill">PILLAR 2 &bull; 30% WEIGHT</span>
                                <strong class="${profile.envScore.pillars.mental.score < 45 ? 'is-danger' : (profile.envScore.pillars.mental.score >= 70 ? 'is-good' : 'is-cyan')}">${profile.envScore.pillars.mental.score}/100</strong>
                            </div>
                            <h4>Mental, Emotional &amp; Attention</h4>
                            <p>Addictive design, youth mental health, behavioral surveillance ads, dark patterns, and worker dignity.</p>
                        </article>
                        <article class="sub-card">
                            <div class="card-top-bar">
                                <span class="step-pill">PILLAR 3 &bull; 25% WEIGHT</span>
                                <strong class="${profile.envScore.pillars.civic.score < 45 ? 'is-danger' : (profile.envScore.pillars.civic.score >= 70 ? 'is-good' : 'is-cyan')}">${profile.envScore.pillars.civic.score}/100</strong>
                            </div>
                            <h4>Information, Civic &amp; Ethics</h4>
                            <p>Propaganda/outrage amplification, Senate lobbying capture, greenwashing honesty, conflict impact, and community utility.</p>
                        </article>
                    </div>

                    <!-- POSITIVES vs. NEGATIVES PLAIN ENGLISH -->
                    <div class="two-col-grid" style="margin-bottom:0.9rem;">
                        <article class="sub-card is-good-border">
                            <span class="step-pill is-solid">HOW ${escapeHtml(profile.symbol)} CONTRIBUTES POSITIVELY</span>
                            <ul class="env-bullet-list">
                                ${profile.envScore.positives.map(p => `<li>${autoJargon(p)}</li>`).join('')}
                            </ul>
                        </article>
                        <article class="sub-card is-danger-border">
                            <span class="step-pill is-danger-pill">HOW ${escapeHtml(profile.symbol)} CAUSES PHYSICAL, MENTAL OR CIVIC HARM</span>
                            <ul class="env-bullet-list">
                                ${profile.envScore.negatives.map(n => `<li>${autoJargon(n)}</li>`).join('')}
                            </ul>
                        </article>
                    </div>

                    <!-- FULL 16-FACTOR TRANSPARENT RUBRIC GRID -->
                    <details class="env-factors-details" open>
                        <summary class="env-factors-summary">&gt; INSPECT ALL 16 EXPLAINED FACTORS FOR ${escapeHtml(profile.symbol)} (CLICK TO COLLAPSE/EXPAND)</summary>
                        <div class="env-factors-grid">
                            ${profile.envScore.allFactors.map((f, idx) => `
                                <div class="env-factor-tile">
                                    <div class="eft-top">
                                        <span class="eft-name">${String(idx + 1).padStart(2, '0')}. ${escapeHtml(f.name)}</span>
                                        <strong class="${f.score < 45 ? 'is-danger' : (f.score >= 70 ? 'is-good' : 'is-cyan')}">${f.score}/100</strong>
                                    </div>
                                    <div class="mini-bar" style="margin:0.32rem 0;"><div style="width:${f.score}%" class="${f.score < 45 ? 'is-bar-bad' : (f.score >= 70 ? 'is-bar-good' : 'is-bar-mid')}"></div></div>
                                    <p class="eft-note">${autoJargon(f.note)}</p>
                                </div>
                            `).join('')}
                        </div>
                    </details>
                </section>
            ` : ''}

            <!-- MODE_06 REAL-WORLD CAUSAL PROXY (WEATHER -> OIL LOGIC) -->
            ${profile.causalProxy ? `
                <section class="panel-card">
                    <div class="panel-head-row">
                        <h3 class="panel-heading">&gt; MODE_06 REAL-WORLD CAUSAL PROXY (&ldquo;WEATHER &rarr; OIL FUTURES&rdquo; SIGNAL FOR ${escapeHtml(profile.symbol)})</h3>
                        <span class="meta-chip is-good">LEADING PHYSICAL DIAL</span>
                    </div>
                    <p class="panel-lead">Don&rsquo;t wait for lagging quarterly earnings reports. Here is the observable, real-world physical signal that tends to move <strong>${escapeHtml(profile.symbol)}</strong> before Wall Street headlines catch up:</p>
                    <div class="three-col-grid">
                        <article class="sub-card is-accent-left">
                            <span class="step-pill is-solid">1. PHYSICAL SIGNAL TO WATCH</span>
                            <h4>What Actually Causes the Move</h4>
                            <p>${autoJargon(profile.causalProxy.signal)}</p>
                        </article>
                        <article class="sub-card">
                            <span class="step-pill">2. WHERE TO CHECK IT FREE</span>
                            <h4>Public / Alternative Data Source</h4>
                            <p>${autoJargon(profile.causalProxy.whereToCheck)}</p>
                        </article>
                        <article class="sub-card is-good-border">
                            <span class="step-pill">3. CAUSE &rarr; PRICE CHAIN</span>
                            <h4>How It Hits ${escapeHtml(profile.symbol)}</h4>
                            <p>${autoJargon(profile.causalProxy.causalChain)}</p>
                        </article>
                    </div>
                </section>
            ` : ''}

            <!-- 2-WAY PRICE INFLUENCE NETWORK (WHO MOVES IT ↔ WHO IT MOVES) -->
            <section class="panel-card">
                <div class="panel-head-row">
                    <h3 class="panel-heading">&gt; PRICE-INFLUENCE NETWORK: WHAT MOVES ${escapeHtml(profile.symbol)} &amp; WHAT ${escapeHtml(profile.symbol)} MOVES</h3>
                    <span class="meta-chip is-cyan">CLICK ANY TICKER TO JUMP ITS X-RAY</span>
                </div>
                <p class="panel-lead">Stocks never trade in isolation. Hedge funds map upstream suppliers, big customers, and ${jt('sympathy mover', 'sympathy movers')} so they know *why* a stock moved before headlines explain it.</p>

                <div class="influence-two-col">
                    <div class="influence-col">
                        <h4 class="inf-col-title">&larr; TICKERS INFLUENCING ${escapeHtml(profile.symbol)}&rsquo;S PRICE (UPSTREAM / BUYERS / MACRO)</h4>
                        <div class="inf-node-list">
                            ${profile.influencedBy.map(node => `
                                <button type="button" class="inf-node-card" data-quick-sym="${escapeHtml(node.symbol)}">
                                    <div class="inf-node-top">
                                        <strong class="inf-sym">${escapeHtml(node.symbol)}</strong>
                                        <span class="inf-rel">${escapeHtml(node.relation)}</span>
                                    </div>
                                    <p>${autoJargon(node.why)}</p>
                                </button>
                            `).join('')}
                        </div>
                    </div>

                    <div class="influence-col">
                        <h4 class="inf-col-title">TICKERS INFLUENCED BY ${escapeHtml(profile.symbol)}&rsquo;S PRICE (DOWNSTREAM / PEERS / SYMPATHY) &rarr;</h4>
                        <div class="inf-node-list">
                            ${profile.influences.map(node => `
                                <button type="button" class="inf-node-card is-downstream" data-quick-sym="${escapeHtml(node.symbol)}">
                                    <div class="inf-node-top">
                                        <strong class="inf-sym">${escapeHtml(node.symbol)}</strong>
                                        <span class="inf-rel">${escapeHtml(node.relation)}</span>
                                    </div>
                                    <p>${autoJargon(node.why)}</p>
                                </button>
                            `).join('')}
                        </div>
                    </div>
                </div>
            </section>

            <!-- CONNECTED SECTORS & RELATED 2046 EMERGING FIELDS -->
            <section class="panel-card">
                <h3 class="panel-heading">&gt; CONNECTED SECTORS &amp; RELATED 2046 EMERGING FIELDS</h3>
                <div class="connected-chips-row">
                    <span class="control-label-inline">CONNECTED SECTORS:</span>
                    ${profile.connectedSectors.map(sec => `<span class="meta-chip is-good">${escapeHtml(sec)}</span>`).join('')}
                </div>

                <div class="three-col-grid" style="margin-top:0.85rem;">
                    ${profile.emergingFields.map(ef => `
                        <article class="sub-card is-accent-left">
                            <div class="card-top-bar" style="margin-bottom:0.35rem;">
                                <span class="step-pill">${escapeHtml(ef.stage)}</span>
                                <span class="meta-chip">${escapeHtml(ef.horizon)}</span>
                            </div>
                            <h4>${escapeHtml(ef.field)}</h4>
                            <p>${autoJargon(ef.tie)}</p>
                        </article>
                    `).join('')}
                </div>
            </section>

            <!-- HEDGE FUND & WALL STREET ANALYST 6-PILLAR CHECKLIST -->
            <section class="panel-card">
                <h3 class="panel-heading">&gt; HEDGE FUND &amp; WALL STREET ANALYST CHECKLIST</h3>
                <div class="two-col-grid">
                    ${profile.hfChecks.map(chk => `
                        <article class="hf-check-card">
                            <div class="card-top-bar">
                                <strong>${escapeHtml(chk.pillar)}</strong>
                                <span class="status-chip ${chk.tone}">${escapeHtml(chk.grade)}</span>
                            </div>
                            <p>${autoJargon(chk.plain)}</p>
                        </article>
                    `).join('')}
                </div>
            </section>

            <!-- SOVEREIGN MONEY, BULL CASE & RED-TEAM PRE-MORTEM -->
            <section class="panel-card">
                <h3 class="panel-heading">&gt; MULTI-ANGLE OUTLOOK: SOVEREIGN MONEY, BULL CASE &amp; RED-TEAM BEAR CASE</h3>
                <div class="three-col-grid">
                    <article class="sub-card">
                        <span class="step-pill">SOVEREIGN MONEY &amp; POLICY</span>
                        <h4>Government Contracts, Tariffs &amp; Lobbying</h4>
                        <p>${autoJargon(profile.sovereignSummary)}</p>
                    </article>

                    <article class="sub-card is-good-border">
                        <span class="step-pill is-solid">BULL CASE // CATALYST STACK</span>
                        <h4>How This Stock Wins Big</h4>
                        <p>${autoJargon(profile.bullCase)}</p>
                    </article>

                    <article class="sub-card is-danger-border">
                        <span class="step-pill is-danger-pill">RED-TEAM PRE-MORTEM &amp; KILL SWITCH</span>
                        <h4>How This Thesis Fails</h4>
                        <p>${autoJargon(profile.bearCase)}</p>
                    </article>
                </div>

                ${profile.news && profile.news.length > 0 ? `
                    <div class="xray-news-block">
                        <h4 class="panel-sub-heading">&gt; LATEST LIVE WIRE HEADLINES (30-DAY FINNHUB FEED)</h4>
                        <ul class="news-list">
                            ${profile.news.map(n => `
                                <li>
                                    <a href="${escapeHtml(n.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(n.headline)}</a>
                                    <span class="news-meta">${escapeHtml(n.source)} &bull; ${n.datetime ? new Date(n.datetime * 1000).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}</span>
                                </li>
                            `).join('')}
                        </ul>
                    </div>
                ` : ''}
            </section>
        `}
    `;

    rootEl.querySelector('#xraySearchForm')?.addEventListener('submit', (e) => {
        e.preventDefault();
        const raw = rootEl.querySelector('#xrayTickerInput')?.value || '';
        const sym = raw.trim().toUpperCase().replace(/[^A-Z0-9.\-]/g, '');
        if (sym) callbacks.onSearchTicker(sym, false);
    });

    rootEl.querySelector('#xrayRefreshLiveBtn')?.addEventListener('click', () => {
        callbacks.onSearchTicker(currentSymbol, true);
    });
    rootEl.querySelector('#xrayRunChainBtn')?.addEventListener('click', () => {
        callbacks.onRunChain('ticker', currentSymbol);
    });
    rootEl.querySelector('#xrayOverride75Btn')?.addEventListener('click', () => {
        callbacks.onOverrideEnv75(currentSymbol);
    });
    rootEl.querySelector('#xrayDisable75Btn')?.addEventListener('click', () => {
        callbacks.onSetStrictEnv75(false);
    });

    rootEl.querySelectorAll('[data-quick-sym]').forEach(btn => {
        btn.addEventListener('click', () => {
            const sym = btn.dataset.quickSym;
            if (sym) {
                callbacks.onSearchTicker(sym, false);
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
    });
}
