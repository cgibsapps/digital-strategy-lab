let cachedRates = null;

export async function fetchLiveFxRates({ forceRefresh = false } = {}) {
    if (!forceRefresh && cachedRates) {
        return cachedRates;
    }

    try {
        const res = await fetch('https://api.frankfurter.app/latest?from=USD', {
            headers: { Accept: 'application/json' }
        });
        if (res.ok) {
            const data = await res.json();
            if (data && data.rates && Object.keys(data.rates).length > 10) {
                cachedRates = {
                    sourceMode: 'live',
                    sourceLabel: `Live ECB Daily Rates via Frankfurter API (${data.date || 'Today'})`,
                    rates: data.rates,
                    date: data.date || ''
                };
                return cachedRates;
            }
        }
    } catch {
        // Graceful fallback
    }

    return {
        sourceMode: 'fallback',
        sourceLabel: 'Hardcoded Reference Rates (Live Frankfurter API Offline)',
        rates: {},
        date: ''
    };
}
