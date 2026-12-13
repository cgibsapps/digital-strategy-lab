async function geocodeCity(query) {
    const clean = String(query || '').trim();
    if (!clean) throw new Error('Enter both a starting city and destination city.');
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(clean)}&count=1&language=en&format=json`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error('Geocoding API temporarily unavailable.');
    const data = await res.json();
    const hit = data?.results?.[0];
    if (!hit) throw new Error(`Could not find "${clean}". Try adding a state or country (e.g. "Richmond, Virginia").`);
    const label = [hit.name, hit.admin1, hit.country_code].filter(Boolean).join(', ');
    return {
        name: hit.name,
        label,
        lat: Number(hit.latitude),
        lng: Number(hit.longitude)
    };
}

function haversineMiles(lat1, lng1, lat2, lng2) {
    const R = 3958.8;
    const toRad = d => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(a));
}

export async function buildLiveCityCorridor(originQuery, destQuery) {
    const [origin, dest] = await Promise.all([
        geocodeCity(originQuery),
        geocodeCity(destQuery)
    ]);

    const airMiles = haversineMiles(origin.lat, origin.lng, dest.lat, dest.lng);
    if (airMiles < 20) {
        throw new Error('Those two cities are under 20 miles apart — try a regional or intercity trip!');
    }

    const roadMiles = Math.max(40, Math.round(airMiles * 1.22));
    const thirdLat = (origin.lat * 2 + dest.lat) / 3;
    const thirdLng = (origin.lng * 2 + dest.lng) / 3;
    const twoThirdLat = (origin.lat + dest.lat * 2) / 3;
    const twoThirdLng = (origin.lng + dest.lng * 2) / 3;

    return {
        id: 'live-cities',
        label: `${origin.label} → ${dest.label} (${roadMiles.toLocaleString('en-US')} mi)`,
        from: origin.label,
        to: dest.label,
        miles: roadMiles,
        flightAirHrs: Number(Math.max(0.9, 0.55 + airMiles / 470).toFixed(2)),
        flightFarePerPerson: Math.round(135 + airMiles * 0.145),
        trainHrs: Number((roadMiles / 55).toFixed(1)),
        trainFarePerPerson: Math.round(35 + roadMiles * 0.13),
        trainName: 'Intercity Rail / Regional Train',
        tollsRoundTrip: Math.round(roadMiles * 0.04),
        metroOrigin: `Local rail / transit from ${origin.name} to regional airport or central train station (~$3–$10)`,
        metroDest: `Local transit / light rail into downtown ${dest.name} (~$3–$10)`,
        driveStops: [
            {
                name: `One-Third Break (~${Math.round(roadMiles / 3)} mi out of ${origin.name})`,
                note: `Coordinates ${thirdLat.toFixed(2)}°, ${thirdLng.toFixed(2)}° — exit the highway for a 25-minute local coffee shop or town-square stretch instead of a chain rest plaza.`
            },
            {
                name: `Two-Thirds Scenic Stop (~${Math.round(roadMiles / 3)} mi before ${dest.name})`,
                note: `Coordinates ${twoThirdLat.toFixed(2)}°, ${twoThirdLng.toFixed(2)}° — ideal spot for a quick EV top-up/refuel and local lunch before entering ${dest.name} traffic.`
            }
        ]
    };
}
