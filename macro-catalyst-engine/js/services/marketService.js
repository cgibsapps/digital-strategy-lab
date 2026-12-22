/**
 * Client service for live Finnhub quotes (/api/macro-slate),
 * Any-Ticker Hedge Fund X-Ray (/api/macro-ticker?symbol=XYZ),
 * and Prediction Scorecard KV sync (/api/macro-scorecard).
 */

const tickerCache = new Map();
const LOCAL_SCORECARD_KEY = 'mce_prediction_scorecard_v1';

export async function fetchWatchlistQuotes({ refresh = false } = {}) {
    try {
        const url = refresh ? '/api/macro-slate?refresh=1' : '/api/macro-slate';
        const res = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
        if (res.status === 401) return { unauthorized: true };
        if (!res.ok) {
            return { source: 'snapshot-fallback', liveAvailable: false, quotes: {}, note: 'Running on verified December 2026 baseline snapshot.' };
        }
        return await res.json();
    } catch {
        return { source: 'snapshot-fallback', liveAvailable: false, quotes: {}, note: 'Running on verified December 2026 baseline snapshot.' };
    }
}

export async function fetchTickerXrayLive(symbol, { refresh = false } = {}) {
    const clean = String(symbol || '').trim().toUpperCase();
    if (!clean) return { liveAvailable: false };
    if (!refresh && tickerCache.has(clean)) {
        return tickerCache.get(clean);
    }
    try {
        const url = `/api/macro-ticker?symbol=${encodeURIComponent(clean)}${refresh ? '&refresh=1' : ''}`;
        const res = await fetch(url, { credentials: 'same-origin', headers: { Accept: 'application/json' } });
        if (res.status === 401) return { unauthorized: true };
        if (!res.ok) {
            return { symbol: clean, liveAvailable: false, source: 'local-knowledge-only' };
        }
        const data = await res.json();
        tickerCache.set(clean, data);
        return data;
    } catch {
        return { symbol: clean, liveAvailable: false, source: 'local-knowledge-only' };
    }
}

export async function loadScorecard(defaultPredictions) {
    let localItems = null;
    try {
        const raw = localStorage.getItem(LOCAL_SCORECARD_KEY);
        if (raw) localItems = JSON.parse(raw);
    } catch {
        // Ignore storage errors
    }

    try {
        const res = await fetch('/api/macro-scorecard', { credentials: 'same-origin' });
        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data.predictions) && data.predictions.length > 0) {
                return { kvConfigured: Boolean(data.kvConfigured), predictions: data.predictions };
            }
            return { kvConfigured: Boolean(data.kvConfigured), predictions: localItems || defaultPredictions };
        }
    } catch {
        // Offline fallback
    }
    return { kvConfigured: false, predictions: localItems || defaultPredictions };
}

export async function saveScorecard(predictions) {
    try {
        localStorage.setItem(LOCAL_SCORECARD_KEY, JSON.stringify(predictions));
    } catch {
        // Non-blocking
    }
    try {
        const res = await fetch('/api/macro-scorecard', {
            method: 'POST',
            credentials: 'same-origin',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ predictions })
        });
        if (res.ok) {
            const data = await res.json();
            return { kvConfigured: Boolean(data.kvConfigured) };
        }
    } catch {
        // Ignore
    }
    return { kvConfigured: false };
}
