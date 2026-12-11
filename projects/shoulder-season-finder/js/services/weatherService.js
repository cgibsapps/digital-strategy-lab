const wxCache = new Map();
const archiveCache = new Map();

const WMO_LABELS = {
    0: 'Clear Sky', 1: 'Mainly Clear', 2: 'Partly Cloudy', 3: 'Overcast',
    45: 'Foggy', 48: 'Rime Fog', 51: 'Light Drizzle', 53: 'Drizzle',
    61: 'Light Rain', 63: 'Moderate Rain', 65: 'Heavy Rain',
    71: 'Light Snow', 73: 'Snow', 80: 'Rain Showers', 95: 'Thunderstorm'
};

export async function fetchLiveWeather(dest, { forceRefresh = false } = {}) {
    if (!forceRefresh && wxCache.has(dest.id)) {
        return wxCache.get(dest.id);
    }

    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${dest.lat}&longitude=${dest.lng}&current=temperature_2m,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph`;
        const res = await fetch(url, { headers: { Accept: 'application/json' } });
        if (res.ok) {
            const data = await res.json();
            const cur = data?.current;
            if (cur && typeof cur.temperature_2m === 'number') {
                const tempF = Math.round(cur.temperature_2m);
                const tempC = Math.round((cur.temperature_2m - 32) * (5 / 9));
                const payload = {
                    sourceMode: 'live',
                    sourceLabel: dest.isCustom
                        ? 'Live Open-Meteo Geocoding, 12-Month Climate Archive & Current Weather'
                        : 'Live Open-Meteo Weather API',
                    tempF,
                    tempC,
                    windMph: Math.round(cur.wind_speed_10m || 0),
                    condition: WMO_LABELS[cur.weather_code] || 'Active Weather'
                };
                wxCache.set(dest.id, payload);
                return payload;
            }
        }
    } catch {
        // Graceful fallback
    }

    const curMonthIdx = new Date().getMonth();
    const refF = dest.tempF[curMonthIdx];
    const refC = Math.round((refF - 32) * (5 / 9));
    return {
        sourceMode: 'fallback',
        sourceLabel: 'Hardcoded Climate Normals (Live Open-Meteo Offline)',
        tempF: refF,
        tempC: refC,
        windMph: null,
        condition: 'Historical Monthly Avg'
    };
}

// Search any place worldwide via keyless Open-Meteo Geocoding API
export async function searchPlaces(query) {
    const clean = String(query || '').trim();
    if (!clean) return [];

    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=5&language=en&format=json`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Geocoding service returned ${res.status}`);
    const data = await res.json();
    const results = Array.isArray(data?.results) ? data.results : [];

    return results.map(r => {
        const parts = [r.name, r.admin1, r.country].filter(Boolean);
        return {
            id: `custom-${r.id}`,
            name: parts.join(', '),
            shortName: r.name,
            country: r.country || '',
            lat: Number(r.latitude),
            lng: Number(r.longitude),
            timezone: r.timezone || ''
        };
    });
}

function inferContinent(lat, lng, timezone = '') {
    const tz = String(timezone || '').toLowerCase();
    if (tz.startsWith('europe/')) return 'Europe';
    if (tz.startsWith('africa/')) return 'Africa';
    if (tz.startsWith('asia/')) return 'Asia';
    if (tz.startsWith('australia/') || tz.startsWith('pacific/')) return 'Oceania';
    if (tz.startsWith('america/')) return lat >= 12 ? 'North America' : 'South America';
    if (lng < -30) return lat >= 12 ? 'North America' : 'South America';
    if (lng > 110 && lat < -8) return 'Oceania';
    if (lat < 35 && lng > -20 && lng < 52) return 'Africa';
    if (lat >= 35 && lng > -15 && lng < 45) return 'Europe';
    return 'Asia';
}

// Build realistic 12-month crowd & hotel-price seasonality curves from hemisphere, latitude & actual climate
function modelSeasonalityCurves(lat, tempF, rain) {
    const absLat = Math.abs(lat);
    const isNorth = lat >= 0;

    const crowd = [];
    const price = [];

    for (let m = 0; m < 12; m++) {
        let base;
        if (absLat < 23.5) {
            // Tropical / subtropical: dry comfortable months + Dec/Jan holidays peak
            const dryness = 100 - rain[m];
            const holidayBoost = (m === 11 || m === 0 || m === 1) ? 16 : 0;
            base = 34 + dryness * 0.45 + holidayBoost;
        } else if (isNorth) {
            // Northern temperate: Jun-Aug summer peak + Dec holiday bump, spring/fall shoulders
            const northCurve = [42, 44, 56, 68, 76, 88, 96, 95, 78, 66, 48, 62];
            base = northCurve[m];
            if (tempF[m] > 94) base -= 14; // scorching desert summer dip
        } else {
            // Southern temperate: Dec-Feb summer peak, Mar-May & Sep-Nov shoulders
            const southCurve = [94, 90, 74, 62, 48, 44, 50, 48, 58, 68, 78, 96];
            base = southCurve[m];
        }

        const cVal = Math.max(24, Math.min(100, Math.round(base)));
        const pVal = Math.max(46, Math.min(100, Math.round(cVal * 0.85 + 15)));
        crowd.push(cVal);
        price.push(pVal);
    }

    return { crowd, price };
}

// Fetch real 12-month historical daily highs & rain from Open-Meteo Archive API for any typed place
export async function buildCustomDestination(geoPlace) {
    if (archiveCache.has(geoPlace.id)) {
        return archiveCache.get(geoPlace.id);
    }

    const url = `https://archive-api.open-meteo.com/v1/archive?latitude=${geoPlace.lat}&longitude=${geoPlace.lng}&start_date=2025-01-01&end_date=2025-12-31&daily=temperature_2m_max,precipitation_sum&temperature_unit=fahrenheit&timezone=auto`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`Climate archive returned ${res.status}`);
    const data = await res.json();

    const dates = data?.daily?.time || [];
    const highs = data?.daily?.temperature_2m_max || [];
    const precips = data?.daily?.precipitation_sum || [];

    const buckets = Array.from({ length: 12 }, () => ({ tempSum: 0, tempCnt: 0, wetDays: 0, totalDays: 0 }));

    dates.forEach((iso, idx) => {
        const monthIdx = Number(String(iso).slice(5, 7)) - 1;
        if (monthIdx < 0 || monthIdx > 11) return;
        const b = buckets[monthIdx];
        b.totalDays += 1;
        if (typeof highs[idx] === 'number') {
            b.tempSum += highs[idx];
            b.tempCnt += 1;
        }
        if (typeof precips[idx] === 'number' && precips[idx] >= 1.5) {
            b.wetDays += 1;
        }
    });

    const tempF = buckets.map(b => (b.tempCnt > 0 ? Math.round(b.tempSum / b.tempCnt) : 68));
    const rain = buckets.map(b => (b.totalDays > 0 ? Math.min(95, Math.round((b.wetDays / b.totalDays) * 100)) : 25));
    const { crowd, price } = modelSeasonalityCurves(geoPlace.lat, tempF, rain);
    const continent = inferContinent(geoPlace.lat, geoPlace.lng, geoPlace.timezone);

    const customDest = {
        id: geoPlace.id,
        name: geoPlace.name,
        continent,
        tier: 'custom',
        isCustom: true,
        lat: geoPlace.lat,
        lng: geoPlace.lng,
        blurb: `Custom lookup powered by real 2025 Open-Meteo daily temperature & precipitation history for ${geoPlace.name}, paired with a hemisphere & latitude crowd/price seasonality model.`,
        tempF,
        rain,
        crowd,
        price
    };

    archiveCache.set(geoPlace.id, customDest);
    return customDest;
}
