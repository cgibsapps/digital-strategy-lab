export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatMins(totalMins) {
    const m = Math.max(0, Math.round(totalMins));
    const hrs = Math.floor(m / 60);
    const rem = m % 60;
    if (hrs === 0) return `${rem}m`;
    return `${hrs}h ${String(rem).padStart(2, '0')}m`;
}

export function calculateLayoverBudget(airport, state) {
    const totalMins = Math.round(state.layoverHrs * 60);
    const deplaneMins = state.isInternational ? 25 : 15;
    const customsMins = state.isInternational
        ? (state.hasTrustedTraveler ? 15 : 45)
        : 0;
    const bagStorageMins = state.needBagStorage ? 25 : 0;
    const oneWayTransit = state.transitMode === 'taxi'
        ? Math.max(12, Math.round(airport.transitMinsOneWay * 0.85))
        : airport.transitMinsOneWay;
    const roundTripTransitMins = oneWayTransit * 2 + 12; // includes waiting for train/cab
    const reSecurityMins = state.hasTrustedTraveler ? 20 : (state.isInternational ? 55 : 40);
    const gateCushionMins = 45;

    const overheadMins = deplaneMins + customsMins + bagStorageMins + roundTripTransitMins + reSecurityMins + gateCushionMins;
    const usableMins = Math.max(0, totalMins - overheadMins);
    const leaveCityBeforeLandingOffset = totalMins - (oneWayTransit + reSecurityMins + gateCushionMins);

    let verdict = 'Stay Airside';
    let tone = 'stay';
    let headline = 'Not Enough Safe Margin — Stay Inside the Terminal';
    let explanation = `After deplaning, transit, security re-entry, and a 45-minute boarding buffer, you have only ${formatMins(usableMins)} left. Exiting security risks missing your next flight.`;

    if (usableMins >= 90) {
        verdict = 'Go Explore!';
        tone = 'go';
        headline = `Green Light — You Have ${formatMins(usableMins)} of Real City Time`;
        explanation = `Even with conservative airport buffers, you have plenty of time to ride into ${airport.city}, enjoy one focused stop, and return calmly.`;
    } else if (usableMins >= 45) {
        verdict = 'Tight & Risky';
        tone = 'risky';
        headline = `Borderline (${formatMins(usableMins)} Usable) — Only If Flights Are On Time`;
        explanation = `One delayed train or unexpected security surge would wipe out your margin. Only step out if you travel light and stay very close to the rail line.`;
    }

    return {
        totalMins,
        deplaneMins,
        customsMins,
        bagStorageMins,
        roundTripTransitMins,
        reSecurityMins,
        gateCushionMins,
        usableMins,
        returnMinutesBeforeNextFlight: oneWayTransit + reSecurityMins + gateCushionMins,
        leaveCityBeforeLandingOffset,
        verdict,
        tone,
        headline,
        explanation
    };
}

export function buildLayoverExport(airport, state, calc) {
    return [
        `LAYOVER BUFFER PLAN — ${airport.name} (${state.layoverHrs}h Layover)`,
        `Verdict: ${calc.verdict.toUpperCase()} — ${formatMins(calc.usableMins)} Usable City Time`,
        '==================================================',
        `Time Budget: Deplane ${calc.deplaneMins}m | Customs ${calc.customsMins}m | Bag Drop ${calc.bagStorageMins}m | Round-Trip Transit ${calc.roundTripTransitMins}m | Security Re-Entry ${calc.reSecurityMins}m | Gate Cushion ${calc.gateCushionMins}m`,
        `Hard Cutoff: Head back toward ${airport.code} at least ${formatMins(calc.returnMinutesBeforeNextFlight)} before your next departure.`,
        `Transit Link: ${airport.transitLine}`,
        '',
        calc.tone === 'stay' ? `AIRSIDE TERMINAL TIP: ${airport.airsideTip}` : `RECOMMENDED 1-STOP MICRO-MISSION: ${airport.mission}`,
        '(Calculated via cgibsonlab.com/projects/layover-buffer-calc/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Layover Plan ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
