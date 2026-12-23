/**
 * AUTOMATIC 5-STEP SUNDAY INTELLIGENCE CHAIN REPORT ENGINE
 *
 * Takes ANY target (a curated Ticker, ANY arbitrary U.S. Ticker with live Finnhub data,
 * ANY of the 16 Universal Industries, or ANY custom topic typed by the user) + the user's
 * active Investment Strategy Mode, and automatically executes all 5 Steps of the Sunday
 * Intelligence Chain—outputting a rich, crystal-clear report written so an average high
 * schooler can understand every concept immediately (with interactive tooltips everywhere).
 */

import { CURATED_TICKERS, SECTORS } from '../../data/sectorsAndTickers.js';
import { INVESTMENT_STRATEGIES } from '../../data/strategiesAndPrinciples.js';
import { resolveIndustryCausalBlueprint } from '../../data/industryCausalEngine.js';
import { computeEnvironmentScore } from '../../data/environmentScoreEngine.js';
import { evaluateCuratedTicker, buildTickerXrayProfile } from './scoringEngine.js';
import { formatMoney, formatSignedPct, formatMultiple, formatMarketCapB } from './domHelpers.js';

export function buildAutoFiveStepReport({
    targetType = 'ticker', // 'ticker' | 'industry'
    targetValue = 'GEV',
    strategyId = 'upset',
    liveQuotes = {},
    liveTickerPayload = null,
    strictEnv75Only = false
}) {
    const strat = INVESTMENT_STRATEGIES[strategyId] || INVESTMENT_STRATEGIES.upset;
    const generatedAt = new Date().toLocaleString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit'
    });

    // ===================== PATH A: INDUSTRY / SECTOR REPORT =====================
    if (targetType === 'industry') {
        const bp = resolveIndustryCausalBlueprint(targetValue);
        const matchedSector = SECTORS.find(s => s.id === bp.id) || null;
        const sectorTickers = matchedSector
            ? CURATED_TICKERS
                .filter(t => t.sectorId === matchedSector.id)
                .map(t => evaluateCuratedTicker(t, strategyId, liveQuotes))
                .filter(t => !strictEnv75Only || (t.envScore?.overall ?? 0) > 75)
            : [];

        const topPick = [...sectorTickers].sort((a, b) => b.dailyEntryScore - a.dailyEntryScore)[0] || null;
        const verdictLabel = bp.id === 'biomanufacturing'
            ? 'WATCHLIST ONLY — TOO EARLY TO BUY'
            : (topPick && topPick.dailyEntryScore >= 80
                ? 'STRONG GREEN LIGHT TO RESEARCH & WATCH'
                : 'ACTIVE MACRO THEME — BE PICKY ON ENTRY PRICE');

        const verdictTone = bp.id === 'biomanufacturing'
            ? 'is-warn'
            : (topPick && topPick.dailyEntryScore >= 80 ? 'is-good' : 'is-cyan');

        const hsSummary = `Think of ${bp.name} like this: instead of guessing from TV news, the secret dial that actually drives money here is **${bp.determiningFactor}**. Right now in late 2026, ${bp.late2026Pulse} Under your **${strat.name}** strategy, the smart move is to focus on the unsexy middle suppliers who hold real bottlenecks—while keeping a strict Kill Switch ready in case the math changes.`;

        const recommendedPrediction = {
            sector: bp.name,
            ticker: topPick ? topPick.symbol : `${bp.keyTickers.core} / ${bp.keyTickers.proxy}`,
            call: `${bp.catalysts[0]?.text || `Leading physical signal stays favorable for ${bp.name} through 2027.`}`,
            logic: `5-Step Chain Report (${strat.name}): Tracking ${bp.determiningFactor}. Kill Switch: ${bp.killSwitch}`,
            checkInDate: '2027-09-30'
        };

        return {
            targetType: 'industry',
            title: bp.name,
            subtitle: `Industry Deep-Dive • ${bp.sCurveStage}`,
            emoji: bp.emoji || '🧭',
            generatedAt,
            strategyName: strat.name,
            verdictLabel,
            verdictTone,
            horizonLabel: bp.horizonLabel,
            envScore: computeEnvironmentScore(topPick ? topPick.symbol : bp.keyTickers.core, bp.name, null),
            highSchoolTldr: hsSummary,
            causalProxy: {
                analogyShort: bp.analogyShort,
                determiningFactor: bp.determiningFactor,
                whyItWorksPlain: bp.whyItWorksPlain,
                whereToCheckFree: bp.whereToCheckFree,
                late2026Pulse: bp.late2026Pulse
            },
            step1: {
                headline: 'Where Real Money & World Politics Are Pushing This Industry',
                signalStatus: matchedSector ? 'REAL MONEY & POLICY ACTIVE' : 'VERIFY APPROPRIATIONS VS. HEADLINES',
                plainBody: bp.sovereignContext,
                late2026Note: bp.late2026Pulse,
                keyRule: 'High-School Rule: Never celebrate when politicians merely "talk about" a bill. Look for real signed budgets, binding rules, or actual customer money changing hands.'
            },
            step2: {
                headline: 'Dig Underneath the Famous Names to Find the Boring Chokepoint',
                plainIntro: `When an industry booms, famous consumer brands often fight brutal price wars. The safest, smartest money usually hides in Layer 2—the boring middle supplier that EVERYONE has to buy from:`,
                layers: bp.supplyChainLayers,
                keyTickers: bp.keyTickers
            },
            step3: {
                headline: 'What Wall Street Already Believes — And the 3 Triggers That Could Surprise Them',
                consensusLine: bp.consensusLine,
                mispricingThesis: bp.mispricingThesis,
                catalysts: bp.catalysts,
                payoffPlain: 'If 2 of the 3 triggers hit, strong bottleneck leaders usually compound steadily over 1–3 years. If all 3 hit together, overlooked stocks can jump sharply as big funds rush in. If 0 hit, you rely on your Kill Switch so a bad idea never wrecks your account.'
            },
            step4: {
                headline: 'Try Hard to Break This Idea (Pretend It Is 2031 and It Totally Flopped)',
                preMortem: bp.preMortem,
                timingTrap: `Check the clock: ${bp.horizonLabel}. Ask yourself honestly—can the companies here survive 2 rough years of 4%+ interest rates without running out of cash or printing tons of new shares?`,
                killSwitch: bp.killSwitch
            },
            step5: {
                headline: `Should You Look At ${bp.name} Today Under "${strat.name}"?`,
                strategyTake: strat.whatItMeans,
                topTickers: sectorTickers.slice(0, 4).map(t => ({
                    symbol: t.symbol,
                    name: t.name,
                    price: formatMoney(t.price),
                    entryScore: t.dailyEntryScore,
                    badge: t.entryBadge.label,
                    tone: t.entryBadge.tone,
                    why: t.conflict?.explanation || t.plainSummary
                })),
                fallbackTickers: !sectorTickers.length ? [
                    { role: 'Core Anchor', symbol: bp.keyTickers.core, note: 'Established leader with scale and durability.' },
                    { role: 'Causal Proxy Play', symbol: bp.keyTickers.proxy, note: 'Moves most directly with the industry’s determining factor.' },
                    { role: 'Challenger / Pick-and-Shovel', symbol: bp.keyTickers.challenger, note: 'Higher-torque enabler or value alternative.' },
                    { role: 'Related Hedge / Companion', symbol: bp.keyTickers.hedge, note: 'Balances risk or plays the adjacent chokepoint.' }
                ] : [],
                sizingPlain: `Smart Sizing Rule: Put the heavy chunk of long-term money (80%–85%) only in profitable, low-debt leaders—and keep bumpy or early-stage bets capped small (15% or less total).`
            },
            recommendedPrediction
        };
    }

    // ===================== PATH B: SPECIFIC STOCK TICKER REPORT =====================
    const cleanSym = String(targetValue || 'GEV').trim().toUpperCase().replace(/[^A-Z0-9.\-]/g, '');
    const xray = buildTickerXrayProfile(cleanSym, liveTickerPayload, strategyId);

    if (!xray.found) {
        // Gracefully synthesize using custom industry fallback if unknown offline symbol
        const fallbackInd = buildAutoFiveStepReport({
            targetType: 'industry',
            targetValue: cleanSym,
            strategyId,
            liveQuotes
        });
        fallbackInd.title = `${cleanSym} (Offline Research Blueprint)`;
        fallbackInd.highSchoolTldr = `We don’t have live numbers cached offline for "${cleanSym}" yet (connect your free Finnhub key in Cloudflare Pages to pull live Wall Street stats for any U.S. stock). In the meantime, here is your complete 5-Step Sunday Chain framework so you know exactly what to verify before touching it.`;
        return fallbackInd;
    }

    const curated = CURATED_TICKERS.find(t => t.symbol === cleanSym) || null;
    const evalT = curated ? evaluateCuratedTicker(curated, strategyId, liveQuotes) : null;
    const matchedInd = resolveIndustryCausalBlueprint(curated?.sectorId || xray.industry);

    const entryScore = evalT ? evalT.dailyEntryScore : null;
    const verdictLabel = evalT
        ? `${evalT.entryBadge.label} (TODAY SETUP: ${evalT.dailyEntryScore}/100)`
        : (xray.metrics.debtToEquity !== null && xray.metrics.debtToEquity > 1.3
            ? 'CAUTION — WATCH DEBT & ENTRY PRICE'
            : 'SOLID CANDIDATE — VERIFY ENTRY & KILL SWITCH');
    const verdictTone = evalT ? evalT.entryBadge.tone : 'is-cyan';

    const priceSentence = xray.price
        ? `Right now ${cleanSym} trades around **${formatMoney(xray.price)}** (${formatSignedPct(xray.changePct, 2)} today${xray.pctBelowHigh !== null ? `, sitting ${xray.pctBelowHigh}% below its 52-week high` : ''}).`
        : '';

    const hsSummary = `**In plain English:** ${xray.name} (${cleanSym}) is ${xray.plainSummary.charAt(0).toLowerCase() + xray.plainSummary.slice(1)} ${priceSentence} Instead of guessing from headlines, the real-world physical signal that predicts where ${cleanSym} is heading is **${xray.causalProxy?.signal || matchedInd.determiningFactor}**. Under your **${strat.name}** lens, ${xray.strategyVerdict}`;

    // Build supply chain layers centered on this exact company
    const supplyLayers = matchedInd.supplyChainLayers.map((l, idx) => {
        if (idx === 1 && curated?.supplyChainLayer) {
            return { layer: l.layer, who: `${curated.symbol} sits right here: ${curated.supplyChainLayer}. (${l.who})` };
        }
        return l;
    });

    // Build 3-leg catalyst stack cleanly for curated or arbitrary tickers
    const matchedSec = curated ? SECTORS.find(s => s.id === curated.sectorId) : null;
    const catalysts = matchedSec?.catalystStack || [
        { leg: 'Leg 1', prob: 'High', text: `Real-world leading signal (${xray.causalProxy?.signal || matchedInd.determiningFactor}) stays strong ahead of next quarterly earnings.` },
        { leg: 'Leg 2', prob: 'Medium', text: `Sales growth (${xray.metrics.revGrowthPct !== null ? formatSignedPct(xray.metrics.revGrowthPct, 1) : 'watch next report'}) and margins (${xray.metrics.grossMarginPct !== null ? xray.metrics.grossMarginPct.toFixed(1) + '% gross margin' : 'check filings'}) beat Wall Street’s expectations.` },
        { leg: 'Leg 3', prob: 'Medium', text: `Big funds rotate into ${xray.industry} as connected upstream/downstream peers confirm the trend.` }
    ];

    const preMortemList = matchedSec?.preMortem || [
        `Valuation trap: If growth slows even slightly, Wall Street shrinks what it’s willing to pay (currently ${formatMultiple(xray.metrics.forwardPE || xray.metrics.peTTM)} earnings).`,
        `Competition or cost squeeze: Rivals undercut prices or tariffs/input costs eat into ${cleanSym}’s profit margins.`,
        `Macro & balance-sheet squeeze: Elevated interest rates (~4.15% Fed rate) slow customer spending or make debt (${xray.metrics.debtToEquity !== null ? xray.metrics.debtToEquity.toFixed(2) + 'x Debt/Equity' : 'check balance sheet'}) heavier to carry.`
    ];

    const killSwitchText = matchedSec?.killSwitch
        || (xray.bearCase.includes('Kill Switch:') ? xray.bearCase.split('Kill Switch:')[1].trim() : `Two straight quarters of slowing sales growth paired with shrinking profit margins or rising debt.`);

    const sizingAdvice = (evalT?.warnings?.some(w => w.tone === 'is-danger') || (xray.metrics.beta || 1.2) >= 1.9 || xray.metrics.peTTM === null)
        ? `Keep it small (Small Asymmetric Sleeve — max 2% to 5% of a portfolio) or Watchlist Only. High volatility (Beta ${xray.metrics.beta?.toFixed(2) || 'High'}) or turnaround/pre-revenue risk means it can drop 30%+ fast.`
        : `Candidate for a Core Anchor Sleeve (steady long-term sizing), scaling in gradually on calm pullback days rather than all at once.`;

    const recommendedPrediction = {
        sector: xray.industry,
        ticker: cleanSym,
        call: `${cleanSym} executes on its #1 catalyst (${evalT?.nextCatalystLabel || catalysts[0].text.slice(0, 95)}) while holding its key real-world signal.`,
        logic: `5-Step Chain Report (${strat.name}): ${xray.activeOverride ? `${xray.activeOverride.winner} overrides ${xray.activeOverride.overridden}.` : ''} Kill Switch: ${killSwitchText}`,
        checkInDate: '2027-09-30'
    };

    return {
        targetType: 'ticker',
        symbol: cleanSym,
        title: `${cleanSym} — ${xray.name}`,
        subtitle: `${xray.industry} • ${xray.sourceLabel}`,
        emoji: matchedInd.emoji || '🎯',
        generatedAt,
        strategyName: strat.name,
        verdictLabel,
        verdictTone,
        horizonLabel: xray.horizonLabel,
        envScore: xray.envScore,
        priceSnapshot: {
            price: xray.price ? formatMoney(xray.price) : '—',
            changePct: xray.price ? formatSignedPct(xray.changePct, 2) : '',
            marketCap: formatMarketCapB(xray.marketCapB),
            forwardPE: formatMultiple(xray.metrics.forwardPE || xray.metrics.peTTM),
            grossMargin: xray.metrics.grossMarginPct !== null ? `${xray.metrics.grossMarginPct.toFixed(1)}%` : '—',
            debtToEquity: xray.metrics.debtToEquity !== null ? `${xray.metrics.debtToEquity.toFixed(2)}x` : '—',
            beta: xray.metrics.beta !== null ? xray.metrics.beta.toFixed(2) : '—',
            offHigh: xray.pctBelowHigh !== null ? `-${xray.pctBelowHigh}%` : '—',
            entryScore
        },
        highSchoolTldr: hsSummary,
        causalProxy: {
            analogyShort: `Real-World Leading Signal → Predicts ${cleanSym}`,
            determiningFactor: xray.causalProxy?.signal || matchedInd.determiningFactor,
            whyItWorksPlain: xray.causalProxy?.causalChain || matchedInd.whyItWorksPlain,
            whereToCheckFree: xray.causalProxy?.whereToCheck || matchedInd.whereToCheckFree,
            late2026Pulse: matchedInd.late2026Pulse
        },
        step1: {
            headline: `Follow the Real Money & World Politics Around ${cleanSym}`,
            signalStatus: xray.isLive ? 'LIVE FINNHUB + POLICY AUDIT' : 'MACRO BASELINE AUDIT',
            plainBody: `${curated?.angles?.geopolitical ? curated.angles.geopolitical + ' ' : ''}${xray.sovereignSummary}`,
            late2026Note: matchedInd.late2026Pulse,
            keyRule: 'High-School Rule: Politicians make loud promises all the time. Check whether real budgets, signed contracts, or binding rules are actually forcing customers to buy from this company.'
        },
        step2: {
            headline: `Where ${cleanSym} Sits in the Supply Chain (And Who Moves Its Price)`,
            plainIntro: `A company’s power depends on how hard it is to replace. Here is where ${cleanSym} sits in its industry—plus the exact stocks that push its price up or down:`,
            layers: supplyLayers,
            influencedBy: xray.influencedBy.slice(0, 4),
            influences: xray.influences.slice(0, 4)
        },
        step3: {
            headline: `What Wall Street Expects — And the 3 Triggers That Move ${cleanSym}`,
            consensusLine: matchedSec?.consensusLine || `Check Wall Street’s mood: ${xray.hfChecks.find(c => c.pillar.includes('Wall Street'))?.plain || 'When almost every analyst already shouts BUY, good news is priced in; surprises happen when reality beats cautious expectations.'}`,
            mispricingThesis: matchedSec?.mispricingThesis || xray.bullCase,
            catalysts,
            payoffPlain: `Bullish Case in Plain English: ${xray.bullCase}`
        },
        step4: {
            headline: `Try Hard to Break ${cleanSym} (Red-Team Pre-Mortem & Kill Switch)`,
            preMortem: preMortemList,
            bearSummary: xray.bearCase,
            timingTrap: `Payoff Clock: ${xray.horizonLabel}. Check the numbers: Debt-to-Equity is ${xray.metrics.debtToEquity !== null ? xray.metrics.debtToEquity.toFixed(2) + 'x' : 'verify filings'}, Beta (bounciness) is ${xray.metrics.beta?.toFixed(2) || 'moderate'}. Make sure your patience matches this clock!`,
            killSwitch: killSwitchText
        },
        step5: {
            headline: `Today’s Entry Check for ${cleanSym} Under "${strat.name}"`,
            strategyTake: xray.strategyVerdict,
            activeOverride: xray.activeOverride,
            warnings: evalT?.warnings || [],
            hfChecks: xray.hfChecks,
            sizingPlain: sizingAdvice,
            nextCatalyst: evalT ? `${evalT.nextCatalystLabel} (~${evalT.nextCatalystDays} days away)` : 'Check the next quarterly earnings call and leading physical indicator above.'
        },
        recommendedPrediction
    };
}

/**
 * Generates a clean, printable/downloadable Markdown file of the full 5-Step Report
 */
export function buildMarkdownReportExport(report) {
    const lines = [
        `# 5-Step Sunday Intelligence Chain Report: ${report.title}`,
        `**Generated:** ${report.generatedAt} | **Active Strategy:** ${report.strategyName}`,
        `**Verdict:** ${report.verdictLabel} | **Expected Return Clock:** ${report.horizonLabel}`,
        '',
        '## Explain It Like I’m 16 (Executive Summary)',
        report.highSchoolTldr.replace(/\*\*/g, ''),
        '',
        '## The Leading Real-World Signal ("The Weather to Its Oil")',
        `- **What to Track:** ${report.causalProxy.determiningFactor}`,
        `- **How It Drives the Price:** ${report.causalProxy.whyItWorksPlain}`,
        `- **Where to Check Free:** ${report.causalProxy.whereToCheckFree}`,
        '',
        `## STEP 01 — Sovereign Money & World Politics: ${report.step1.headline}`,
        report.step1.plainBody,
        `> *Late-2026 Reality Check:* ${report.step1.late2026Note}`,
        '',
        `## STEP 02 — Pick-and-Shovel Supply-Chain Forensics: ${report.step2.headline}`,
        ...report.step2.layers.map(l => `- **${l.layer}:** ${l.who}`),
        '',
        `## STEP 03 — Market Upset & 3-Leg Catalyst Stack: ${report.step3.headline}`,
        `- **What Everyone Currently Assumes:** ${report.step3.consensusLine}`,
        `- **Why They Might Be Wrong:** ${report.step3.mispricingThesis}`,
        ...report.step3.catalysts.map(c => `- **${c.leg} (${c.prob} Odds):** ${c.text}`),
        '',
        `## STEP 04 — Red-Team Pre-Mortem & Kill Switch: ${report.step4.headline}`,
        ...report.step4.preMortem.map((m, i) => `${i + 1}. ${m}`),
        `- **Timing Trap Check:** ${report.step4.timingTrap}`,
        `- **HARD KILL SWITCH:** ${report.step4.killSwitch}`,
        '',
        ...(report.envScore ? [
            `## Planet & Human Environment Audit (${report.envScore.overall}/100 — ${report.envScore.grade.label})`,
            `- **Physical & Planet (45%):** ${report.envScore.pillars.physical.score}/100 | **Mental & Emotional (30%):** ${report.envScore.pillars.mental.score}/100 | **Info, Civic & Ethics (25%):** ${report.envScore.pillars.civic.score}/100`,
            `- **Plain-English Impact Summary:** ${report.envScore.summary}`,
            ...report.envScore.positives.map(p => `- **Positive:** ${p}`),
            ...report.envScore.negatives.map(n => `- **Harm / Trade-Off:** ${n}`),
            ''
        ] : []),
        `## STEP 05 — Entry Timing, Sizing & Scorecard: ${report.step5.headline}`,
        `- **Strategy Take (${report.strategyName}):** ${report.step5.strategyTake}`,
        `- **Position Sizing Rule:** ${report.step5.sizingPlain}`,
        '',
        '*Educational research report generated by Macro Catalyst Engine v1.2 — not personalized financial advice.*'
    ];
    return lines.join('\n');
}
