/**
 * /api/macro-slate
 * Pulls live quotes for the core watchlist tickers via Finnhub's free tier (60 calls/min)
 * and caches the bundle in MACRO_KV for 6 hours so daily visits cost 0 extra calls.
 * Gracefully falls back if FINNHUB_API_KEY is not set.
 */
import { verifyMacroSession, jsonResponse } from './_macroAuthHelper.js';

const WATCHLIST_TICKERS = [
    'GEV', 'ETN', 'PWR', 'POWL', 'VRT', 'CLF',
    'MP', 'UUUU', 'USAR', 'ALB',
    'HII', 'GD', 'BWXT', 'KTOS', 'AVAV', 'LHX', 'PLTR',
    'CEG', 'CCJ', 'LEU', 'OKLO', 'SMR',
    'FLNC', 'SYM', 'ROK', 'TER',
    'XOM', 'LNG', 'VST'
];

const CACHE_KEY = 'mce_slate_quotes_v1';
const CACHE_TTL_SEC = 60 * 60 * 6; // 6 hours

async function fetchFinnhubQuote(symbol, apiKey) {
    const url = `https://finnhub.io/api/v1/quote?symbol=${encodeURIComponent(symbol)}&token=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const q = await res.json();
    if (!q || !Number.isFinite(q.c) || q.c <= 0) return null;
    return {
        symbol,
        price: Number(q.c.toFixed(2)),
        change: Number((q.d ?? 0).toFixed(2)),
        changePct: Number((q.dp ?? 0).toFixed(2)),
        high: Number((q.h ?? q.c).toFixed(2)),
        low: Number((q.l ?? q.c).toFixed(2)),
        open: Number((q.o ?? q.c).toFixed(2)),
        prevClose: Number((q.pc ?? q.c).toFixed(2))
    };
}

export async function onRequestGet({ request, env }) {
    const auth = await verifyMacroSession(request, env);
    if (!auth.authenticated) {
        return jsonResponse({ unauthorized: true, error: 'Authentication required.' }, 401);
    }

    const url = new URL(request.url);
    const forceRefresh = url.searchParams.get('refresh') === '1';
    const apiKey = (env?.FINNHUB_API_KEY || '').trim();
    const kv = env?.MACRO_KV;

    if (!apiKey) {
        return jsonResponse({
            source: 'snapshot-fallback',
            liveAvailable: false,
            fetchedAt: new Date().toISOString(),
            quotes: {},
            note: 'Running on verified December 2026 baseline snapshot. Add a free FINNHUB_API_KEY secret in Cloudflare Pages to unlock live quotes and Any-Ticker X-Ray.'
        });
    }

    if (kv && !forceRefresh) {
        try {
            const cached = await kv.get(CACHE_KEY, 'json');
            if (cached && cached.quotes && Object.keys(cached.quotes).length > 0) {
                return jsonResponse({ ...cached, servedFromCache: 'MACRO_KV (6h Cache)' });
            }
        } catch {
            // Fall through to live fetch
        }
    }

    const quotes = {};
    // Fetch in small polite batches of 8 to respect Finnhub 30/sec burst cap
    for (let i = 0; i < WATCHLIST_TICKERS.length; i += 8) {
        const batch = WATCHLIST_TICKERS.slice(i, i + 8);
        const results = await Promise.allSettled(batch.map(sym => fetchFinnhubQuote(sym, apiKey)));
        results.forEach(r => {
            if (r.status === 'fulfilled' && r.value) {
                quotes[r.value.symbol] = r.value;
            }
        });
    }

    const payload = {
        source: Object.keys(quotes).length > 0 ? 'finnhub-live' : 'snapshot-fallback',
        liveAvailable: Object.keys(quotes).length > 0,
        fetchedAt: new Date().toISOString(),
        quotes,
        servedFromCache: forceRefresh ? 'Live Fresh Pull' : 'Live Pull'
    };

    if (kv && Object.keys(quotes).length > 0) {
        try {
            await kv.put(CACHE_KEY, JSON.stringify(payload), { expirationTtl: CACHE_TTL_SEC });
        } catch {
            // Non-blocking KV write error
        }
    }

    return jsonResponse(payload);
}
