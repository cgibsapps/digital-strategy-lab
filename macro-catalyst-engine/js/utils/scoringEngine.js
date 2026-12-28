/**
 * STRATEGY SCORING ENGINE, DAILY TACTICAL ENTRY EVALUATOR,
 * NEXT-WAVE EMERGENCE PREDICTOR & ANY-TICKER HEDGE FUND X-RAY SYNTHESIZER
 */

import { INVESTMENT_STRATEGIES } from '../../data/strategiesAndPrinciples.js';
import { computeEnvironmentScore } from '../../data/environmentScoreEngine.js';
import { CURATED_TICKERS, SECTORS } from '../../data/sectorsAndTickers.js';
import {
    EXTRA_TICKER_GRAPH,
    INDUSTRY_FALLBACK_MAP,
    DEFAULT_INDUSTRY_FALLBACK
} from '../../data/tickerInfluenceGraph.js';

export function computeSectorEmergenceScore(sector, customWeights) {
    const f = sector.emergenceFactors || {};
    const w = customWeights || { grantVelocity: 30, chokepointSeverity: 30, costCurveProximity: 20, mainstreamBlindness: 20 };
    const total = Math.max(1, w.grantVelocity + w.chokepointSeverity + w.costCurveProximity + w.mainstreamBlindness);
    const score = (
        (f.grantVelocity || 50) * w.grantVelocity +
        (f.chokepointSeverity || 50) * w.chokepointSeverity +
        (f.costCurveProximity || 50) * w.costCurveProximity +
        (f.mainstreamBlindness || 50) * w.mainstreamBlindness
    ) / total;
    return Math.round(score);
}

/**
 * Merges live Finnhub quote onto a curated ticker if available
 */
export function hydrateTickerWithQuote(ticker, liveQuotes = {}) {
    const q = liveQuotes?.[ticker.symbol];
    if (!q || !Number.isFinite(q.price) || q.price <= 0) {
        return { ...ticker, isLiveQuote: false };
    }
    return {
        ...ticker,
        price: q.price,
        changePct: q.changePct ?? ticker.changePct,
        isLiveQuote: true
    };
}

/**
 * Evaluates a curated ticker under the currently selected Strategy Mode,
 * computing:
 *  - strategyScore (0-100)
 *  - dailyEntryScore (0-100) ("Best Setup Today" score)
 *  - entryBadge & clear timing explanation
 *  - activeConflict (which investment principle is overriding another!)
 *  - warnings (e.g., Fortress Balance Sheet Warning, Visionary Timing Trap Warning)
 */
export function evaluateCuratedTicker(rawTicker, strategyId = 'upset', liveQuotes = {}) {
    const t = hydrateTickerWithQuote(rawTicker, liveQuotes);
    const strat = INVESTMENT_STRATEGIES[strategyId] || INVESTMENT_STRATEGIES.upset;
    const w = strat.weights;
    const fs = t.factorScores;
    const secName = SECTORS.find(s => s.id === t.sectorId)?.name || '';
    const envScore = computeEnvironmentScore(t.symbol, secName, null);

    let rawStrategyScore =
        fs.moat * (w.moat || 0) +
        fs.catalyst * (w.catalyst || 0) +
        fs.value * (w.value || 0) +
        fs.balanceSheet * (w.balanceSheet || 0) +
        fs.scurve * (w.scurve || 0) +
        fs.tactical * (w.tactical || 0) +
        (fs.proxySignal ?? 70) * (w.proxySignal || 0) +
        (envScore?.overall ?? 60) * (w.envImpact || 0);

    // Barbell mode rewards clean anchors OR high-torque asymmetric plays, penalizes muddy middle
    if (strategyId === 'barbell') {
        const isCleanAnchor = fs.moat >= 85 && fs.balanceSheet >= 78;
        const isCleanAsymmetric = fs.catalyst >= 84 && fs.scurve >= 78;
        if (isCleanAnchor || isCleanAsymmetric) rawStrategyScore += 4;
        else rawStrategyScore -= 6;
    }

    // Fortress mode strictly penalizes negative earnings / heavy debt / pre-revenue
    const warnings = [];
    if (strategyId === 'compounder') {
        if (fs.balanceSheet < 55 || (t.peTTM === null && t.revGrowthPct < 10)) {
            rawStrategyScore -= 20;
            warnings.push({ tone: 'is-danger', text: 'FAILS FORTRESS SCREEN: Unprofitable or heavy balance-sheet risk.' });
        } else if (t.forwardPE && t.forwardPE > 60) {
            rawStrategyScore -= 8;
            warnings.push({ tone: 'is-warn', text: 'QUALITY BUT PRICEY: Valuation stretched above Fortress comfort zone.' });
        }
    }

    if (strategyId === 'value') {
        if (t.forwardPE === null) {
            rawStrategyScore -= 16;
            warnings.push({ tone: 'is-danger', text: 'NO EARNINGS FLOOR: A big price drop is not "Deep Value" without real profits.' });
        } else if (t.forwardPE > 40) {
            rawStrategyScore -= 10;
            warnings.push({ tone: 'is-warn', text: 'GREAT STORY, EXPENSIVE ENTRY: Wait for a deeper pullback for Margin of Safety.' });
        }
    }

    if (strategyId === 'visionary' && (t.horizonCode === 'moonshot' || fs.balanceSheet < 60)) {
        warnings.push({ tone: 'is-warn', text: 'TIMING TRAP GUARDRAIL: Exciting 2040s vision, but watch cash burn & dilution.' });
    }

    if (strategyId === 'proxy') {
        if ((fs.proxySignal ?? 70) < 55) {
            rawStrategyScore -= 18;
            warnings.push({ tone: 'is-danger', text: 'WEAK PHYSICAL PROXY: Pre-revenue or pure narrative stock, real-world weather/spot dials do NOT move sales yet.' });
        } else if ((fs.proxySignal ?? 70) >= 88) {
            rawStrategyScore += 4;
        }
    }

    if (strategyId === 'planet') {
        const ev = envScore?.overall ?? 60;
        if (ev < 45 || envScore?.harmCapTriggered) {
            rawStrategyScore -= 28;
            warnings.push({ tone: 'is-danger', text: `FAILS PLANET & HUMAN SCREEN (${ev}/100): Heavy physical, mental, or propaganda harm detected.` });
        } else if (ev < 68) {
            rawStrategyScore -= 10;
            warnings.push({ tone: 'is-warn', text: `TRANSITIONAL IMPACT (${ev}/100): Mixed physical, defense, or civic trade-offs, check the 16-factor breakdown.` });
        } else if (ev > 75) {
            rawStrategyScore += 4;
        }
    }

    const strategyScore = Math.max(15, Math.min(98, Math.round(rawStrategyScore)));

    // Compute Today's Tactical Setup Score (honest entry-window math)
    const pctBelowHigh = t.high52w > 0 ? ((t.high52w - t.price) / t.high52w) * 100 : 15;
    const vsMa50Pct = t.ma50 > 0 ? ((t.price - t.ma50) / t.ma50) * 100 : 0;

    // Sweet spot: calmly pulled back 10%-45% off 52W high and near/slightly below 50-DMA (not crashing vertically or sprinting +25% above MA50)
    let pullbackPts = 70;
    if (vsMa50Pct >= -12 && vsMa50Pct <= 3) pullbackPts = 92;
    else if (vsMa50Pct < -12 && vsMa50Pct >= -25) pullbackPts = 78;
    else if (vsMa50Pct > 3 && vsMa50Pct <= 10) pullbackPts = 68;
    else if (vsMa50Pct > 10) pullbackPts = 42; // Overheated chase zone
    else pullbackPts = 55; // Deep falling knife

    let rsiPts = 75;
    if (t.rsi >= 36 && t.rsi <= 52) rsiPts = 92;
    else if (t.rsi > 52 && t.rsi <= 63) rsiPts = 72;
    else if (t.rsi > 63) rsiPts = 45;
    else rsiPts = 66;

    const catalystPts = t.nextCatalystDays <= 45 ? 90 : (t.nextCatalystDays <= 70 ? 78 : 62);
    const dailyEntryScore = Math.max(
        18,
        Math.min(97, Math.round(strategyScore * 0.50 + pullbackPts * 0.22 + rsiPts * 0.13 + catalystPts * 0.15))
    );

    let entryBadge = { label: 'FAIR ENTRY ZONE', tone: 'is-cyan', explain: 'Reasonable everyday price, no rush to chase, fine to scale in slowly.' };
    if (t.horizonCode === 'moonshot' && strategyId !== 'visionary') {
        entryBadge = { label: 'WATCHLIST / TINY SIZE ONLY', tone: 'is-warn', explain: 'Early-stage execution risk is high; wait for commercial proof or size tiny.' };
    } else if (dailyEntryScore >= 82 && warnings.every(x => x.tone !== 'is-danger')) {
        entryBadge = { label: 'PRIME SETUP TODAY', tone: 'is-good', explain: 'High fit for your active strategy + calm pullback price + upcoming catalyst within ~60 days.' };
    } else if (vsMa50Pct > 10 || t.rsi >= 66) {
        entryBadge = { label: 'OVERHEATED, WAIT FOR DIP', tone: 'is-warn', explain: 'Stock has sprinted well above its 50-day average; chasing today increases short-term pullback risk.' };
    } else if (warnings.some(x => x.tone === 'is-danger')) {
        entryBadge = { label: 'CLASHES WITH STRATEGY', tone: 'is-danger', explain: 'Fails a core rule of your active investment strategy, switch modes to see why another lens likes it.' };
    }

    let conflict = t.principleConflict?.[strategyId] || t.principleConflict?.upset;
    if (strategyId === 'planet' && !t.principleConflict?.planet) {
        const ev = envScore.overall;
        if (ev > 75) {
            conflict = {
                winner: `Planet & Human Integrity (${ev}/100)`,
                overridden: 'Pure Short-Term Speculation',
                explanation: `${t.symbol} clears the strict >75 threshold (Planet ${envScore.pillars.physical.score}, Mental ${envScore.pillars.mental.score}, Civic ${envScore.pillars.civic.score}), actively advancing clean infrastructure or honest utility without exploiting human attention.`
            };
        } else if (ev < 45 || envScore.harmCapTriggered) {
            conflict = {
                winner: `Harm Screen OVERRIDES Financial Value (${ev}/100)`,
                overridden: 'Cheap Valuation / Cash Flow',
                explanation: `Even if ${t.symbol} looks financially attractive in Value or Causal Proxy mode, Mode_07 refuses to overlook heavy physical, mental, or civic externalities.`
            };
        } else {
            conflict = {
                winner: `Impact Trade-Off Audit (${ev}/100)`,
                overridden: 'Unfiltered Return Chasing',
                explanation: `${t.symbol} sits in the middle (${ev}/100, Planet ${envScore.pillars.physical.score}, Mental ${envScore.pillars.mental.score}, Civic ${envScore.pillars.civic.score}). Mode_07 weights cleaner >75 leaders ahead of transitional or defense-linked plays.`
            };
        }
    }

    return {
        ...t,
        strategyId,
        strategyScore,
        dailyEntryScore,
        pctBelowHigh: Number(pctBelowHigh.toFixed(1)),
        vsMa50Pct: Number(vsMa50Pct.toFixed(1)),
        entryBadge,
        conflict,
        warnings,
        envScore
    };
}

/**
 * Builds the COMPLETE Hedge Fund & Wall Street Analyst X-Ray for ANY ticker symbol
 * by combining:
 *   1. Live Finnhub data (if fetched from /api/macro-ticker)
 *   2. Curated Macro Catalyst Watchlist (if in CURATED_TICKERS)
 *   3. Extended Influence Graph (if in EXTRA_TICKER_GRAPH)
 *   4. Smart Industry-Aware Deterministic Synthesizer (for any arbitrary US ticker!)
 */
export function buildTickerXrayProfile(rawSymbol, livePayload, strategyId = 'upset') {
    const symbol = String(rawSymbol || '').trim().toUpperCase();
    const curated = CURATED_TICKERS.find(t => t.symbol === symbol) || null;
    const extra = EXTRA_TICKER_GRAPH[symbol] || null;
    const live = livePayload?.liveAvailable ? livePayload : null;

    if (!curated && !extra && !live) {
        return {
            found: false,
            symbol,
            message: livePayload?.note || `We don't have "${symbol}" cached offline yet. Connect your free Finnhub API key in Cloudflare Pages to pull live Wall Street data for literally any U.S. stock, or click one of the pre-loaded tickers below!`
        };
    }

    const strat = INVESTMENT_STRATEGIES[strategyId] || INVESTMENT_STRATEGIES.upset;

    // 1. Merge core company profile & financials (prefer live Finnhub numbers where available)
    const name = live?.profile?.name || curated?.name || extra?.name || symbol;
    const industry = live?.profile?.industry
        || (curated ? SECTORS.find(s => s.id === curated.sectorId)?.shortName : null)
        || extra?.sectorName
        || 'U.S. Public Equity';

    const price = live?.quote?.price ?? curated?.price ?? extra?.snapshot?.price ?? null;
    const changePct = live?.quote?.changePct ?? curated?.changePct ?? extra?.snapshot?.changePct ?? 0;
    const marketCapB = live?.profile?.marketCapB ?? curated?.marketCapB ?? extra?.snapshot?.marketCapB ?? null;

    const m = live?.metrics || {};
    const snap = curated || extra?.snapshot || {};

    const metrics = {
        peTTM: m.peTTM ?? snap.peTTM ?? null,
        forwardPE: snap.forwardPE ?? (m.peTTM ? Number((m.peTTM * 0.88).toFixed(1)) : null),
        evEbitda: snap.evEbitda ?? null,
        psTTM: m.psTTM ?? null,
        pbQuarterly: m.pbQuarterly ?? null,
        revGrowthPct: m.revGrowthTTM ?? snap.revGrowthPct ?? null,
        grossMarginPct: m.grossMarginTTM ?? snap.grossMarginPct ?? null,
        opMarginPct: m.operatingMarginTTM ?? snap.opMarginPct ?? null,
        netMarginPct: m.netMarginTTM ?? null,
        roicPct: m.roicTTM ?? m.roeTTM ?? snap.roicPct ?? null,
        debtToEquity: m.debtToEquity ?? snap.debtToEquity ?? null,
        currentRatio: m.currentRatio ?? null,
        beta: m.beta ?? snap.beta ?? 1.15,
        high52w: m.high52w ?? snap.high52w ?? null,
        low52w: m.low52w ?? snap.low52w ?? null,
        return52w: m.return52w ?? null,
        ma50: snap.ma50 ?? null,
        ma200: snap.ma200 ?? null,
        rsi: snap.rsi ?? null,
        shortInterestPct: snap.shortInterestPct ?? null,
        dividendYield: m.dividendYield ?? null
    };

    const pctBelowHigh = (price && metrics.high52w && metrics.high52w > 0)
        ? Number((((metrics.high52w - price) / metrics.high52w) * 100).toFixed(1))
        : null;

    // 2. Match industry fallback for arbitrary tickers
    const matchedInd = INDUSTRY_FALLBACK_MAP.find(item => item.match.test(industry)) || DEFAULT_INDUSTRY_FALLBACK;

    // 3. Connected Sectors
    const connectedSectors = curated
        ? [
            SECTORS.find(s => s.id === curated.sectorId)?.name || industry,
            curated.supplyChainLayer,
            ...(curated.emergingFields || []).map(ef => ef.field)
        ]
        : (extra?.connectedSectors || [industry, ...matchedInd.connectedSectors]);

    // 4. Price Influence Network (Influenced BY & Influences)
    const livePeers = (live?.peers || []).filter(p => p !== symbol);
    let influencedBy = curated?.influencedBy || extra?.influencedBy || [...matchedInd.influencedBy];
    let influences = curated?.influences || extra?.influences || [...matchedInd.influences];

    // Enrich downstream/peer sympathy list with real Finnhub peers if not already listed
    if (livePeers.length > 0) {
        const existingDown = new Set(influences.map(x => x.symbol));
        const existingUp = new Set(influencedBy.map(x => x.symbol));
        for (const p of livePeers.slice(0, 4)) {
            if (!existingDown.has(p) && !existingUp.has(p)) {
                influences = [
                    ...influences,
                    { symbol: p, relation: 'Direct Wall Street Peer', why: `Funds compare ${symbol} and ${p} side-by-side, earnings surprises at ${symbol} often move ${p} immediately.` }
                ];
            }
        }
    }

    // 5. Related Emerging 2046 Fields
    const emergingFields = curated?.emergingFields || extra?.emergingFields || matchedInd.emergingFields;

    // 6. Hedge Fund & Wall Street Analyst 6-Pillar Checklist
    const hfChecks = [];

    // Check 1: Valuation
    const pe = metrics.forwardPE ?? metrics.peTTM;
    if (pe === null) {
        hfChecks.push({ pillar: 'Valuation Check', grade: 'SPECULATIVE', tone: 'is-warn', plain: 'Not currently profitable on standard earnings, hedge funds value this on future sales, cash runway, or strategic asset replacement value instead of P/E.' });
    } else if (pe <= 20) {
        hfChecks.push({ pillar: 'Valuation Check', grade: 'ATTRACTIVE', tone: 'is-good', plain: `Trading around ${pe.toFixed(1)}x earnings, reasonably priced with a solid Margin of Safety if profits hold up.` });
    } else if (pe <= 36) {
        hfChecks.push({ pillar: 'Valuation Check', grade: 'FAIR / GROWTH', tone: 'is-cyan', plain: `Trading around ${pe.toFixed(1)}x earnings, Wall Street expects steady double-digit profit growth to justify the price tag.` });
    } else {
        hfChecks.push({ pillar: 'Valuation Check', grade: 'STRETCHED', tone: 'is-danger', plain: `Priced at ${pe.toFixed(1)}x earnings, priced for near-perfection. Any minor growth slowdown could trigger a sharp valuation reset.` });
    }

    // Check 2: Profitability & Moat Quality
    const gm = metrics.grossMarginPct;
    const roic = metrics.roicPct;
    if ((roic !== null && roic >= 15) || (gm !== null && gm >= 40)) {
        hfChecks.push({ pillar: 'Moat & Capital Efficiency', grade: 'ELITE', tone: 'is-good', plain: `Strong pricing power (${gm !== null ? gm.toFixed(1) + '% gross margin' : 'solid margins'}${roic !== null ? ', ' + roic.toFixed(1) + '% ROIC' : ''}), signs of a durable Economic Moat that competitors struggle to copy.` });
    } else if ((gm !== null && gm >= 18) || (roic !== null && roic >= 8)) {
        hfChecks.push({ pillar: 'Moat & Capital Efficiency', grade: 'SOLID', tone: 'is-cyan', plain: `Healthy industrial/operating margins (${gm !== null ? gm.toFixed(1) + '% gross margin' : 'positive returns'}). Watch backlog and operating leverage for margin expansion.` });
    } else {
        hfChecks.push({ pillar: 'Moat & Capital Efficiency', grade: 'THIN / RAMPING', tone: 'is-warn', plain: 'Thin or negative current margins, typical of cyclical turnarounds or early-stage factories still scaling up.' });
    }

    // Check 3: Balance Sheet & Survival Safety
    const de = metrics.debtToEquity;
    if (de !== null && de <= 0.45) {
        hfChecks.push({ pillar: 'Balance-Sheet Safety', grade: 'FORTRESS', tone: 'is-good', plain: `Low debt-to-equity (${de.toFixed(2)}x), plenty of breathing room to survive recessions or high interest rates without diluting shareholders.` });
    } else if (de !== null && de <= 1.1) {
        hfChecks.push({ pillar: 'Balance-Sheet Safety', grade: 'MANAGEABLE', tone: 'is-cyan', plain: `Moderate debt-to-equity (${de.toFixed(2)}x), normal for capital-intensive businesses as long as Free Cash Flow stays positive.` });
    } else if (de !== null) {
        hfChecks.push({ pillar: 'Balance-Sheet Safety', grade: 'ELEVATED DEBT', tone: 'is-danger', plain: `Higher debt load (${de.toFixed(2)}x debt-to-equity), magnifies upside in booms, but adds real fragility during downturns.` });
    } else {
        hfChecks.push({ pillar: 'Balance-Sheet Safety', grade: 'CHECK FILINGS', tone: 'is-warn', plain: 'Check latest quarterly cash balance vs. quarterly cash burn to verify at least 24 months of Cash Runway.' });
    }

    // Check 4: Growth & Earnings Momentum
    const rg = metrics.revGrowthPct;
    if (rg !== null && rg >= 18) {
        hfChecks.push({ pillar: 'Top-Line Growth Engine', grade: 'FAST ACCELERATION', tone: 'is-good', plain: `Revenue expanding rapidly (+${rg.toFixed(1)}% YoY), institutional growth funds actively hunt companies sustaining 18%+ sales growth.` });
    } else if (rg !== null && rg >= 5) {
        hfChecks.push({ pillar: 'Top-Line Growth Engine', grade: 'STEADY COMPOUNDER', tone: 'is-cyan', plain: `Consistent +${rg.toFixed(1)}% annual sales growth, dependable pacing when paired with strong pricing power.` });
    } else {
        hfChecks.push({ pillar: 'Top-Line Growth Engine', grade: 'CYCLICAL / EARLY', tone: 'is-warn', plain: `${rg !== null ? rg.toFixed(1) + '% YoY revenue change' : 'Early or cyclical revenue'}—investors are betting on a future inflection or turnaround rather than recent sales.` });
    }

    // Check 5: Technical Entry & Volatility
    if (pctBelowHigh !== null) {
        if (pctBelowHigh >= 15 && pctBelowHigh <= 48) {
            hfChecks.push({ pillar: 'Technical Setup & Volatility', grade: 'PULLBACK WINDOW', tone: 'is-good', plain: `Sitting ${pctBelowHigh}% below its 52-week high (Beta ${metrics.beta?.toFixed(2) || '1.1'}), cooled off from peak euphoria, offering a calmer entry than chasing highs.` });
        } else if (pctBelowHigh < 15) {
            hfChecks.push({ pillar: 'Technical Setup & Volatility', grade: 'NEAR HIGHS', tone: 'is-cyan', plain: `Trading within ${pctBelowHigh}% of its 52-week high (Beta ${metrics.beta?.toFixed(2) || '1.1'}), strong momentum, though patience for a 5%–10% dip lowers short-term risk.` });
        } else {
            hfChecks.push({ pillar: 'Technical Setup & Volatility', grade: 'DEEP DRAWDOWN', tone: 'is-warn', plain: `Down ${pctBelowHigh}% from its 52-week high, either an asymmetric turnaround opportunity OR a falling knife. Check the Bear Case carefully.` });
        }
    }

    // Check 6: Wall Street Consensus, Insiders & Sovereign Money
    const rec = live?.analystConsensus || curated?.analystConsensus || null;
    if (rec) {
        const buys = (rec.strongBuy || 0) + (rec.buy || 0);
        const holds = rec.hold || 0;
        const sells = (rec.sell || 0) + (rec.strongSell || 0);
        const total = Math.max(1, buys + holds + sells);
        const buyPct = Math.round((buys / total) * 100);
        hfChecks.push({
            pillar: 'Wall Street & Insider Pulse',
            grade: buyPct >= 70 ? `${buyPct}% BUY CONSENSUS` : (buyPct >= 45 ? `${buyPct}% MIXED-BULLISH` : 'CONTRARIAN / SKEPTICAL'),
            tone: buyPct >= 70 ? 'is-cyan' : 'is-good',
            plain: `${buys} Buy / ${holds} Hold / ${sells} Sell ratings.${live?.insiderMspr !== null && live?.insiderMspr !== undefined ? ` Recent executive Insider Sentiment score: ${live.insiderMspr > 0 ? '+' : ''}${live.insiderMspr}.` : ''} Remember: 95% Buy consensus means good news is already widely expected; mixed ratings often hide bigger surprise upside.`
        });
    }

    // 7. Sovereign Money & Policy Footprint (Live USA Spending + Lobbying from Finnhub!)
    const sov = live?.sovereignSignals;
    let sovereignSummary = curated?.angles?.sovereign || extra?.sovereignNote || 'Check federal contract awards, tariff exposure, and sector regulatory rules to see if policy is a tailwind or headwind.';
    if (sov && (sov.usaSpendingCount > 0 || sov.lobbyingCount > 0)) {
        const parts = [];
        if (sov.usaSpendingCount > 0) {
            parts.push(`Finnhub USA Spending shows ${sov.usaSpendingCount} federal contract award(s) totaling $${(sov.usaSpendingTotalUsd / 1e6).toFixed(1)}M over the last 12 months${sov.topAgencies?.length ? ` (including ${sov.topAgencies.slice(0, 2).join(', ')})` : ''}.`);
        }
        if (sov.lobbyingCount > 0) {
            parts.push(`Senate disclosures log ${sov.lobbyingCount} lobbying filing(s) (~$${Math.round(sov.lobbyingTotalUsd / 1000).toLocaleString('en-US')}K) over the past year.`);
        }
        sovereignSummary = `${parts.join(' ')} ${curated?.angles?.sovereign || extra?.sovereignNote || ''}`.trim();
    }

    const computedEnvScore = computeEnvironmentScore(symbol, industry, live?.sovereignSignals || null);

    // 8. Compute Strategy-Aware Verdict for ANY stock
    let evaluatedCurated = curated ? evaluateCuratedTicker(curated, strategyId, live?.quote ? { [symbol]: live.quote } : {}) : null;
    let strategyVerdict = '';
    let activeOverride = null;
    let horizonLabel = curated?.horizonLabel || extra?.horizonLabel || (pe === null ? '3–7+ Years (Execution / Inflection Horizon)' : '1–5 Years (Fundamental Compounding Horizon)');

    if (evaluatedCurated) {
        strategyVerdict = `Scores ${evaluatedCurated.strategyScore}/100 under ${strat.name} (${evaluatedCurated.entryBadge.label}). ${evaluatedCurated.entryBadge.explain}`;
        activeOverride = evaluatedCurated.conflict;
    } else {
        // Synthesize strategy lens verdict dynamically for any arbitrary ticker
        if (strategyId === 'compounder') {
            const pass = (metrics.debtToEquity === null || metrics.debtToEquity <= 1.0) && (metrics.grossMarginPct === null || metrics.grossMarginPct >= 25) && pe !== null;
            strategyVerdict = pass
                ? `Strong fit for Fortress Compounder: profitable business with durable margins and manageable debt.`
                : `Caution in Fortress Compounder mode: thin margins, higher debt, or missing profits violate Buffett-style safety rules.`;
            activeOverride = {
                winner: pass ? 'Economic Moat & Balance-Sheet Quality' : 'Balance-Sheet Safety Guardrail',
                overridden: pass ? 'Short-Term Noise' : 'Growth Narrative',
                explanation: pass
                    ? `${symbol} clears quality checks, Fortress mode prioritizes compounding reliability over chasing short-term pops.`
                    : `Fortress mode refuses to compromise on profitability and debt safety, even if ${symbol} has an exciting future story.`
            };
        } else if (strategyId === 'value') {
            const isCheap = pe !== null && pe <= 22;
            strategyVerdict = isCheap
                ? `Appealing for Deep Value: trading at ${pe.toFixed(1)}x earnings offers a real Margin of Safety.`
                : `Wait for a better price in Deep Value mode: ${pe ? pe.toFixed(1) + 'x earnings leaves' : 'unprofitable valuation leaves'} a thin Margin of Safety.`;
            activeOverride = {
                winner: 'Margin of Safety Valuation Floor',
                overridden: 'Headline Growth Story',
                explanation: `Deep Value mode demands buying below intrinsic value, ${isCheap ? `${symbol} passes the price check.` : `${symbol} may be a great company, but today’s price tag is rich.`}`
            };
        } else if (strategyId === 'visionary') {
            strategyVerdict = `Visionary 2046 Lens: evaluate whether ${symbol} sits on the rising slope of its connected emerging fields (${emergingFields.map(e => e.field).join(', ')}), and check Cash Runway before sizing up.`;
            activeOverride = {
                winner: '20-Year S-Curve & Platform Potential',
                overridden: 'Near-Term Valuation Multiple',
                explanation: `Visionary mode looks 10–20 years ahead to see if ${symbol} owns the standards or infrastructure of 2046.`
            };
        } else if (strategyId === 'proxy') {
            strategyVerdict = `Causal Proxy Lens (Weather → Oil Logic): track ${symbol}’s leading physical indicator (${(curated?.causalProxy || extra?.causalProxy || matchedInd.causalProxy)?.signal || 'sector spot/freight/weather dials'}) weeks before quarterly earnings to spot inflection points early.`;
            activeOverride = {
                winner: 'Leading Real-World Physical Signal',
                overridden: 'Backward-Looking Quarterly Reports',
                explanation: `Mode_06 prioritizes measurable physical cause-and-effect (weather, spot curves, monthly factory/freight output) over waiting for lagging financial statements.`
            };
        } else if (strategyId === 'planet') {
            const ev = computedEnvScore.overall;
            const passes75 = ev > 75;
            strategyVerdict = passes75
                ? `Passes Planet & Human First (${ev}/100, strictly above 75): strong alignment across Earth (${computedEnvScore.pillars.physical.score}), Mental (${computedEnvScore.pillars.mental.score}), and Civic (${computedEnvScore.pillars.civic.score}) pillars.`
                : (ev < 45 || computedEnvScore.harmCapTriggered
                    ? `FAILS Planet & Human First (${ev}/100): Severe physical, mental, or propaganda harm detected, disqualified under ethical screening regardless of profit margins.`
                    : `Transitional / Mixed under Planet & Human First (${ev}/100): below the strict >75 threshold. Inspect the 16 factors below before deciding if its trade-offs fit your values.`);
            activeOverride = {
                winner: passes75 ? `Planet & Human Integrity (${ev}/100)` : `16-Factor Harm Guardrail (${ev}/100)`,
                overridden: passes75 ? 'Pure Short-Term Speculation' : 'Financial Profit / Valuation Alone',
                explanation: passes75
                    ? `Mode_07 elevates ${symbol} because it combines real business utility with clean ecological, mental-health, and civic scores above 75.`
                    : `Mode_07 weights real-world harm at 40%, refusing to let high profits or cheap multiples hide negative physical, emotional, or propaganda externalities.`
            };
        } else if (strategyId === 'barbell') {
            const isCore = (metrics.beta || 1.2) <= 1.4 && pe !== null && (metrics.debtToEquity === null || metrics.debtToEquity <= 1.0);
            strategyVerdict = isCore
                ? `Barbell Placement: fits the Core Anchor (85% Sleeve) thanks to profitable cash flows and contained volatility.`
                : `Barbell Placement: keep strictly inside the Asymmetric Optionality (15% Sleeve) due to elevated volatility (Beta ${metrics.beta?.toFixed(2) || 'High'}) or valuation torque.`;
            activeOverride = {
                winner: isCore ? '85% Core Anchor Durability' : '15% Capped Asymmetric Sizing',
                overridden: 'All-or-Nothing Betting',
                explanation: `Barbell mode protects you from ruin by matching position size directly to balance-sheet durability and volatility.`
            };
        } else {
            strategyVerdict = `Asymmetric Upset Lens: check whether consensus is underpricing ${symbol}’s catalysts, pullback discount (${pctBelowHigh !== null ? pctBelowHigh + '% below 52W high' : 'check chart'}), or sovereign tailwinds.`;
            activeOverride = {
                winner: 'Catalyst Stack & Mispriced Odds',
                overridden: 'Crowd Comfort',
                explanation: `Upset mode asks one question: what 2 or 3 upcoming events could surprise Wall Street over the next 6–24 months?`
            };
        }
    }

    return {
        found: true,
        symbol,
        name,
        industry,
        sourceLabel: live ? 'LIVE FINNHUB + INTELLIGENCE LAYER' : (curated ? 'CURATED MACRO WATCHLIST' : 'BUILT-IN KNOWLEDGE GRAPH'),
        isLive: Boolean(live),
        price,
        changePct,
        marketCapB,
        pctBelowHigh,
        metrics,
        plainSummary: curated?.plainSummary || extra?.plainSummary || `${name} (${symbol}) operates in ${industry}. Use the Hedge Fund X-Ray, Price-Influence Network, and Strategy Switcher below to separate its real financial strength from market headlines.`,
        horizonLabel,
        connectedSectors,
        influencedBy,
        influences,
        emergingFields,
        causalProxy: curated?.causalProxy || extra?.causalProxy || matchedInd.causalProxy || DEFAULT_INDUSTRY_FALLBACK.causalProxy,
        envScore: computedEnvScore,
        hfChecks,
        sovereignSummary,
        strategyVerdict,
        activeOverride,
        bullCase: curated?.angles?.bullCase || extra?.bullCase || `1) Core revenue growth (${metrics.revGrowthPct !== null ? metrics.revGrowthPct.toFixed(1) + '%' : 'watch next quarter'}) beats Wall Street consensus; 2) Operating margins expand through pricing power; 3) Institutional sector rotation lifts valuation multiples.`,
        bearCase: curated?.angles?.bearCase || extra?.bearCase || `Pre-Mortem: Margin compression from rivals, an unexpected macro slowdown, or valuation multiple contraction hurts returns even if headlines sound upbeat. Kill Switch: Two consecutive quarters of slowing sales growth combined with shrinking gross margins.`,
        news: live?.news || [],
        weburl: live?.profile?.weburl || '',
        curatedDossier: evaluatedCurated
    };
}
