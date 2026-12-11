import { NFL_31_TEAMS, ZIP_PREFIX_COORDS } from '../data/nfl31Teams.js';

export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function resolveZipCoords(zipRaw) {
    const clean = String(zipRaw || '').replace(/\D/g, '').slice(0, 5);
    if (!clean) {
        return { zip: '20001', lat: 38.90, lng: -77.04, region: 'Washington, DC', isTexas: false };
    }
    const prefix3 = Number(clean.slice(0, 3));
    const isTexas = (prefix3 >= 750 && prefix3 <= 799) || prefix3 === 885;
    const base = ZIP_PREFIX_COORDS[clean[0]] || ZIP_PREFIX_COORDS['2'];

    // Finer regional tweaks for major hubs
    let lat = base.lat;
    let lng = base.lng;
    let region = base.region;
    if (clean.startsWith('200') || clean.startsWith('201') || clean.startsWith('222')) {
        lat = 38.9072; lng = -77.0369; region = 'Washington, DC Metro';
    } else if (clean.startsWith('27')) {
        lat = 35.7796; lng = -78.6382; region = 'Raleigh / NC Triangle';
    } else if (clean.startsWith('75') || clean.startsWith('76')) {
        lat = 32.7767; lng = -96.7970; region = 'Dallas-Fort Worth, TX';
    } else if (clean.startsWith('90') || clean.startsWith('91')) {
        lat = 34.0522; lng = -118.2437; region = 'Los Angeles, CA';
    } else if (clean.startsWith('98')) {
        lat = 47.6062; lng = -122.3321; region = 'Seattle, WA';
    } else if (clean.startsWith('60')) {
        lat = 41.8781; lng = -87.6298; region = 'Chicago, IL';
    } else if (clean.startsWith('33')) {
        lat = 25.7617; lng = -80.1918; region = 'South Florida';
    } else if (clean.startsWith('19')) {
        lat = 39.9526; lng = -75.1652; region = 'Philadelphia, PA';
    }

    return { zip: clean, lat, lng, region, isTexas };
}

export function haversineMiles(lat1, lng1, lat2, lng2) {
    const R = 3958.8;
    const toRad = d => (d * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);
    const a = Math.sin(dLat / 2) ** 2
        + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

export function scoreAll31Teams(state) {
    const loc = resolveZipCoords(state.zip);

    const scored = NFL_31_TEAMS.map(team => {
        const miles = haversineMiles(loc.lat, loc.lng, team.lat, team.lng);
        let pts = 32;
        const reasons = [];

        // 1. Proximity weighting
        if (state.proximity === 'hometown') {
            if (miles <= 150) { pts += 24; reasons.push(`only ~${miles} miles from your ZIP`); }
            else if (miles <= 400) { pts += 14; }
            else if (miles <= 800) { pts += 6; }
        } else if (state.proximity === 'roadtrip') {
            if (miles >= 120 && miles <= 650) { pts += 18; reasons.push(`ideal ~${miles}-mile weekend road-trip distance`); }
            else if (miles < 120) { pts += 10; }
        } else if (state.proximity === 'chaos') {
            if (miles >= 1800) { pts += 22; reasons.push(`maximum chaos: ~${miles.toLocaleString('en-US')} miles away from your ZIP`); }
            else if (miles >= 1100) { pts += 12; }
        }

        // 2. Winning appetite
        if (team.winning === state.winning) {
            pts += 15;
            reasons.push(`matches your "${state.winning}" winning appetite`);
        }

        // 3. Personality
        if (team.personality === state.personality) {
            pts += 13;
            reasons.push(`fits your "${state.personality}" fan personality`);
        }

        // 4. Hobby
        if (team.hobby === state.hobby) {
            pts += 10;
            reasons.push(`city culture aligns with your free-time vibe`);
        }

        // 5. Color #1 & #2 ranking
        if (team.colorKey === state.color1) {
            pts += 11;
            reasons.push(`nails your #1 uniform color palette`);
        } else if (team.colorKey === state.color2) {
            pts += 6;
            reasons.push(`hits your #2 favorite color palette`);
        }

        // 6. Age / Era
        if (team.era === state.era) pts += 7;

        // 7. Favorite animal / mascot
        if (team.animal === state.animal) {
            pts += 9;
            reasons.push(`matches your favorite mascot/animal category`);
        }

        // 8. Weather
        if (team.weather === state.weather) pts += 7;

        // 9. Tailgate food
        if (team.food === state.food) {
            pts += 8;
            reasons.push(`elite local tailgate food match`);
        }

        // 10. Two-minute warning nerves
        if (team.twoMin === state.twoMin) pts += 6;

        const matchPct = Math.min(99, Math.max(52, Math.round((pts / 138) * 100)));

        return {
            ...team,
            miles,
            rawPts: pts,
            matchPct,
            reasons: reasons.slice(0, 3)
        };
    }).sort((a, b) => (b.rawPts - a.rawPts) || (a.miles - b.miles));

    return {
        location: loc,
        top3: scored.slice(0, 3)
    };
}

export function buildTransferCertificate(state, result) {
    const winner = result.top3[0];
    const runner = result.top3[1];
    return [
        '==================================================',
        '   OFFICIAL NON-COWBOYS FANDOM TRANSFER CERTIFICATE',
        '==================================================',
        `New Assigned Franchise: ${winner.name.toUpperCase()} (${winner.div})`,
        `Match Compatibility: ${winner.matchPct}% | Distance from ZIP ${result.location.zip}: ~${winner.miles.toLocaleString('en-US')} miles`,
        `Dallas Cowboys Compatibility: 0% (Permanently Disqualified)`,
        '',
        'WHY THIS TEAM FITS YOUR EXACT BRAIN:',
        `  • ${winner.vibeLine}`,
        ...(winner.reasons.length ? [`  • Key Match Triggers: ${winner.reasons.join('; ')}.`] : []),
        '',
        `MANDATORY RIVAL TO IMMEDIATELY DISLIKE: ${winner.rival}`,
        `BACKUP RUNNER-UP: ${runner.name} (${runner.matchPct}% match)`,
        '',
        'Certified via cgibsonlab.com/projects/anyone-but-cowboys/'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Certificate ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
