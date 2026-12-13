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

export function parseHHMM(str = '11:00') {
    const [h, m] = String(str).split(':').map(Number);
    if (!Number.isFinite(h) || !Number.isFinite(m)) return 660;
    return h * 60 + m;
}

export function formatClock(totalMins) {
    const wrapped = ((Math.round(totalMins) % 1440) + 1440) % 1440;
    const h24 = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    const ampm = h24 >= 12 ? 'PM' : 'AM';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    const nextDay = totalMins >= 1440 ? ' (+1d)' : '';
    return `${h12}:${String(m).padStart(2, '0')} ${ampm}${nextDay}`;
}

export function calculateLayoverBudget(airport, state) {
    const landMins = parseHHMM(state.landingTime);
    let departMins = parseHHMM(state.departureTime);
    if (departMins <= landMins) departMins += 1440; // overnight layover

    const totalMins = Math.max(60, Math.min(18 * 60, departMins - landMins));
    const layoverHrs = Number((totalMins / 60).toFixed(1));

    const deplaneMins = state.isInternational ? 25 : 15;
    const customsMins = state.isInternational
        ? (state.hasTrustedTraveler ? 15 : 45)
        : 0;
    const bagStorageMins = state.needBagStorage ? 25 : 0;
    const oneWayTransit = airport.code === 'CUSTOM'
        ? Math.max(5, Math.min(120, Number(state.customTransitMins) || 30))
        : airport.transitMinsOneWay;
    const roundTripTransitMins = oneWayTransit * 2 + 12;
    const reSecurityMins = state.hasTrustedTraveler ? 20 : (state.isInternational ? 55 : 40);
    const gateCushionMins = 45;

    const overheadMins = deplaneMins + customsMins + bagStorageMins + roundTripTransitMins + reSecurityMins + gateCushionMins;
    const usableMins = Math.max(0, totalMins - overheadMins);
    const returnMinutesBeforeNextFlight = oneWayTransit + 6 + reSecurityMins + gateCushionMins;

    // Real local clock timestamps
    const exitAirportMins = landMins + deplaneMins + customsMins + bagStorageMins;
    const arriveDowntownMins = exitAirportMins + oneWayTransit + 6;
    const leaveDowntownCutoffMins = departMins - returnMinutesBeforeNextFlight;
    const hitSecurityMins = departMins - (reSecurityMins + gateCushionMins);
    const atGateMins = departMins - gateCushionMins;

    let verdict = 'Stay Airside';
    let tone = 'stay';
    let headline = 'Not Enough Safe Margin — Stay Inside the Terminal';
    let explanation = `After deplaning, transit, security re-entry, and a 45-minute boarding buffer, you have only ${formatMins(usableMins)} left. Exiting security risks missing your next flight.`;

    if (usableMins >= 90) {
        verdict = 'Go Explore!';
        tone = 'go';
        headline = `Green Light — ${formatMins(usableMins)} of Real City Time (${formatClock(arriveDowntownMins)} – ${formatClock(leaveDowntownCutoffMins)})`;
        explanation = `Even with conservative airport buffers, you can explore ${airport.city} calmly as long as you head back to ${airport.code} by ${formatClock(leaveDowntownCutoffMins)}.`;
    } else if (usableMins >= 45) {
        verdict = 'Tight & Risky';
        tone = 'risky';
        headline = `Borderline (${formatMins(usableMins)} Usable) — Hard Return Cutoff ${formatClock(leaveDowntownCutoffMins)}`;
        explanation = `One delayed train or unexpected security surge would wipe out your margin. Only step out if flights are on time and you stay right near the rail station.`;
    }

    return {
        landMins,
        departMins,
        totalMins,
        layoverHrs,
        deplaneMins,
        customsMins,
        bagStorageMins,
        roundTripTransitMins,
        reSecurityMins,
        gateCushionMins,
        usableMins,
        returnMinutesBeforeNextFlight,
        timeline: {
            exitAirport: formatClock(exitAirportMins),
            arriveDowntown: formatClock(arriveDowntownMins),
            leaveDowntownCutoff: formatClock(leaveDowntownCutoffMins),
            leaveDowntownCutoffMins,
            hitSecurity: formatClock(hitSecurityMins),
            atGate: formatClock(atGateMins),
            atGateMins
        },
        verdict,
        tone,
        headline,
        explanation
    };
}

function addDaysIso(isoDate, delta) {
    const d = new Date(`${isoDate}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return isoDate;
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
}

export function generateLayoverIcs(airport, state, calc) {
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const toStamp = (mins) => {
        const dayOff = Math.floor(mins / 1440);
        const dStr = addDaysIso(state.layoverDate, dayOff).replace(/-/g, '');
        const rem = mins % 1440;
        const hh = String(Math.floor(rem / 60)).padStart(2, '0');
        const mm = String(rem % 60).padStart(2, '0');
        return `${dStr}T${hh}${mm}00`;
    };

    const cutoffStart = calc.timeline.leaveDowntownCutoffMins;
    const gateStart = calc.timeline.atGateMins;

    return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Digital Strategy Lab//Layover Buffer Calculator//EN',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        `UID:layover-cutoff-${state.layoverDate}-${airport.code}@cgibsonlab.com`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${toStamp(cutoffStart)}`,
        `DTEND:${toStamp(cutoffStart + 20)}`,
        `SUMMARY:HARD CUTOFF: Head Back to ${airport.code} Airport NOW`,
        `DESCRIPTION:Board return transit (${airport.transitLine}) to clear security by ${calc.timeline.hitSecurity} and reach your gate by ${calc.timeline.atGate}.`,
        'BEGIN:VALARM',
        'TRIGGER:-PT15M',
        'ACTION:DISPLAY',
        `DESCRIPTION:15 mins until hard return cutoff for ${airport.code}!`,
        'END:VALARM',
        'END:VEVENT',
        'BEGIN:VEVENT',
        `UID:layover-gate-${state.layoverDate}-${airport.code}@cgibsonlab.com`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${toStamp(gateStart)}`,
        `DTEND:${toStamp(calc.departMins)}`,
        `SUMMARY:At Gate / Boarding Window (${airport.code})`,
        `DESCRIPTION:Next flight departs at ${formatClock(calc.departMins)}.`,
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');
}

export function buildLayoverExport(airport, state, calc) {
    return [
        `LAYOVER REAL-CLOCK PLAN — ${airport.name} (${state.layoverDate})`,
        `Flight Times: Lands ${formatClock(calc.landMins)} -> Next Departs ${formatClock(calc.departMins)} (${calc.layoverHrs}h total)`,
        `Verdict: ${calc.verdict.toUpperCase()} — ${formatMins(calc.usableMins)} Usable City Time`,
        '==================================================',
        `• Exit Airport: ~${calc.timeline.exitAirport}`,
        `• Arrive Downtown: ~${calc.timeline.arriveDowntown}`,
        `• HARD RETURN CUTOFF: ${calc.timeline.leaveDowntownCutoff} (${formatMins(calc.returnMinutesBeforeNextFlight)} before departure)`,
        `• Hit Security Re-Entry: ${calc.timeline.hitSecurity} | At Gate: ${calc.timeline.atGate}`,
        `• Transit Link: ${airport.transitLine}`,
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
