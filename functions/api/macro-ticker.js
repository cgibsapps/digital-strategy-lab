/**
 * /api/macro-ticker?symbol=NVDA
 * On-demand Hedge Fund & Analyst X-Ray for ANY US stock ticker using Finnhub's free tier:
 *   - Real-time quote
 *   - Company profile2 (sector, market cap, website, IPO)
 *   - Basic financials (P/E, beta, 52W range, ROE, margins, debt/equity, revenue growth)
 *   - Wall Street peers
 *   - Analyst buy/hold/sell consensus recommendations
 *   - Insider sentiment (MSPR)
 *   - USA Spending federal contracts (Sovereign Money!)
 *   - Senate lobbying disclosures (Geopolitical / Policy!)
 *   - Recent 30-day headlines
 * Cached 4 hours per ticker in MACRO_KV.
 */
import { verifyMacroSession, jsonResponse } from './_macroAuthHelper.js';

const CACHE_TTL_SEC = 60 * 60 * 4;

async function safeFinnhub(path, apiKey) {
    try {
        const sep = path.includes('?') ? '&' : '?';
        const res = await fetch(`https://finnhub.io/api/v1/${path}${sep}token=${encodeURIComponent(apiKey)}`);
        if (!res.ok) return null;
        return await res.json();
    } catch {
        return null;
    }
}

export async function onRequestGet({ request, env }) {
    const auth = await verifyMacroSession(request, env);
    if (!auth.authenticated) {
        return jsonResponse({ unauthorized: true, error: 'Authentication required.' }, 401);
    }

    const url = new URL(request.url);
    const rawSym = (url.searchParams.get('symbol') || '').toUpperCase().replace(/[^A-Z0-9.\-]/g, '').slice(0, 10);
    if (!rawSym) {
        return jsonResponse({ error: 'Please provide a valid stock ticker symbol.' }, 400);
    }

    const apiKey = (env?.FINNHUB_API_KEY || '').trim();
    const kv = env?.MACRO_KV;
    const cacheKey = `mce_ticker_v1:${rawSym}`;

    if (!apiKey) {
        return jsonResponse({
            symbol: rawSym,
            liveAvailable: false,
            source: 'local-knowledge-only',
            note: 'Add free FINNHUB_API_KEY in Cloudflare Pages Secrets to pull live data for any US stock.'
        });
    }

    if (kv && url.searchParams.get('refresh') !== '1') {
        try {
            const cached = await kv.get(cacheKey, 'json');
            if (cached) {
                return jsonResponse({ ...cached, servedFromCache: 'MACRO_KV (4h Cache)' });
            }
        } catch {
            // Continue to live fetch
        }
    }

    const now = new Date();
    const toDate = now.toISOString().slice(0, 10);
    const fromNews = new Date(now.getTime() - 30 * 86400 * 1000).toISOString().slice(0, 10);
    const fromYear = new Date(now.getTime() - 365 * 86400 * 1000).toISOString().slice(0, 10);

    const [quote, profile, metrics, peers, recs, insiders, news, usaSpending, lobbying] = await Promise.all([
        safeFinnhub(`quote?symbol=${encodeURIComponent(rawSym)}`, apiKey),
        safeFinnhub(`stock/profile2?symbol=${encodeURIComponent(rawSym)}`, apiKey),
        safeFinnhub(`stock/metric?symbol=${encodeURIComponent(rawSym)}&metric=all`, apiKey),
        safeFinnhub(`stock/peers?symbol=${encodeURIComponent(rawSym)}`, apiKey),
        safeFinnhub(`stock/recommendation?symbol=${encodeURIComponent(rawSym)}`, apiKey),
        safeFinnhub(`stock/insider-sentiment?symbol=${encodeURIComponent(rawSym)}&from=${fromYear}&to=${toDate}`, apiKey),
        safeFinnhub(`company-news?symbol=${encodeURIComponent(rawSym)}&from=${fromNews}&to=${toDate}`, apiKey),
        safeFinnhub(`stock/usa-spending?symbol=${encodeURIComponent(rawSym)}&from=${fromYear}&to=${toDate}`, apiKey),
        safeFinnhub(`stock/lobbying?symbol=${encodeURIComponent(rawSym)}&from=${fromYear}&to=${toDate}`, apiKey)
    ]);

    const hasQuote = quote && Number.isFinite(quote.c) && quote.c > 0;
    const hasProfile = profile && profile.name;
    if (!hasQuote && !hasProfile) {
        return jsonResponse({
            symbol: rawSym,
            liveAvailable: false,
            notFoundOnFinnhub: true,
            source: 'local-knowledge-only',
            note: `No live US listing found for "${rawSym}" on Finnhub free tier.`
        });
    }

    const m = metrics?.metric || {};
    const latestRec = Array.isArray(recs) && recs.length > 0 ? recs[0] : null;
    const insiderList = Array.isArray(insiders?.data) ? insiders.data : [];
    const recentMspr = insiderList.length > 0
        ? insiderList.slice(-3).reduce((s, x) => s + (Number(x.mspr) || 0), 0) / Math.min(3, insiderList.length)
        : null;

    const awards = Array.isArray(usaSpending?.data) ? usaSpending.data : [];
    const totalFedAward = awards.reduce((s, a) => s + (Number(a.totalValue) || 0), 0);

    const lobbyList = Array.isArray(lobbying?.data) ? lobbying.data : [];
    const totalLobbying = lobbyList.reduce((s, l) => s + (Number(l.income) || Number(l.expenses) || 0), 0);

    const payload = {
        symbol: rawSym,
        liveAvailable: true,
        source: 'finnhub-live',
        fetchedAt: now.toISOString(),
        quote: hasQuote ? {
            price: Number(quote.c.toFixed(2)),
            change: Number((quote.d ?? 0).toFixed(2)),
            changePct: Number((quote.dp ?? 0).toFixed(2)),
            high: Number((quote.h ?? quote.c).toFixed(2)),
            low: Number((quote.l ?? quote.c).toFixed(2)),
            prevClose: Number((quote.pc ?? quote.c).toFixed(2))
        } : null,
        profile: hasProfile ? {
            name: profile.name,
            industry: profile.finnhubIndustry || 'Diversified',
            exchange: profile.exchange || 'US',
            marketCapB: profile.marketCapitalization ? Number((profile.marketCapitalization / 1000).toFixed(2)) : null,
            weburl: profile.weburl || '',
            ipo: profile.ipo || '',
            country: profile.country || 'US'
        } : null,
        metrics: {
            peTTM: m.peNormalizedAnnual ?? m.peTTM ?? null,
            psTTM: m.psTTM ?? null,
            pbQuarterly: m.pbQuarterly ?? null,
            beta: m.beta ?? null,
            high52w: m['52WeekHigh'] ?? null,
            low52w: m['52WeekLow'] ?? null,
            return52w: m['52WeekPriceReturnDaily'] ?? null,
            grossMarginTTM: m.grossMarginTTM ?? null,
            operatingMarginTTM: m.operatingMarginTTM ?? null,
            netMarginTTM: m.netProfitMarginTTM ?? null,
            roeTTM: m.roeTTM ?? null,
            roicTTM: m.roiTTM ?? null,
            debtToEquity: m['totalDebt/totalEquityQuarterly'] ?? m['longTermDebt/equityQuarterly'] ?? null,
            currentRatio: m.currentRatioQuarterly ?? null,
            revGrowthTTM: m.revenueGrowthTTMYoy ?? null,
            epsGrowthTTM: m.epsGrowthTTMYoy ?? null,
            dividendYield: m.dividendYieldIndicatedAnnual ?? null
        },
        peers: Array.isArray(peers) ? peers.filter(p => p && p !== rawSym && !p.includes('.')).slice(0, 8) : [],
        analystConsensus: latestRec ? {
            period: latestRec.period,
            strongBuy: latestRec.strongBuy || 0,
            buy: latestRec.buy || 0,
            hold: latestRec.hold || 0,
            sell: latestRec.sell || 0,
            strongSell: latestRec.strongSell || 0
        } : null,
        insiderMspr: recentMspr !== null ? Number(recentMspr.toFixed(1)) : null,
        sovereignSignals: {
            usaSpendingCount: awards.length,
            usaSpendingTotalUsd: Math.round(totalFedAward),
            topAgencies: Array.from(new Set(awards.map(a => a.awardingAgencyName).filter(Boolean))).slice(0, 4),
            lobbyingCount: lobbyList.length,
            lobbyingTotalUsd: Math.round(totalLobbying)
        },
        news: Array.isArray(news) ? news.slice(0, 6).map(n => ({
            headline: n.headline,
            source: n.source,
            datetime: n.datetime,
            url: n.url,
            summary: (n.summary || '').slice(0, 200)
        })) : []
    };

    if (kv) {
        try {
            await kv.put(cacheKey, JSON.stringify(payload), { expirationTtl: CACHE_TTL_SEC });
        } catch {
            // Non-blocking
        }
    }

    return jsonResponse(payload);
}
