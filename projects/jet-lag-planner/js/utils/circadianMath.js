export function escapeHtml(str = '') {
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

export function formatClockHour(rawHour) {
    let h = ((rawHour % 24) + 24) % 24;
    const hrs = Math.floor(h);
    const mins = Math.round((h - hrs) * 60);
    const ampm = hrs >= 12 ? 'PM' : 'AM';
    const hr12 = hrs % 12 === 0 ? 12 : hrs % 12;
    return `${hr12}:${String(mins).padStart(2, '0')} ${ampm}`;
}

function addDaysIso(isoDate, deltaDays) {
    const d = new Date(`${isoDate}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return isoDate;
    d.setUTCDate(d.getUTCDate() + deltaDays);
    return d.toISOString().slice(0, 10);
}

export function buildCircadianPlan({ homeTz, destTz, departDate, normalBedHr }) {
    let rawDiff = destTz.offset - homeTz.offset;
    // Take shortest rotational shift around 24-hour clock (-12..+12)
    if (rawDiff > 12) rawDiff -= 24;
    if (rawDiff < -12) rawDiff += 24;

    const absShift = Math.abs(rawDiff);
    const direction = rawDiff === 0 ? 'none' : rawDiff > 0 ? 'eastbound' : 'westbound';
    const recoveryDays = direction === 'none'
        ? 0
        : Math.max(1, Math.ceil(absShift / (direction === 'eastbound' ? 1.0 : 1.5)));

    const stepPerDay = direction === 'eastbound' ? -1 : direction === 'westbound' ? 1 : 0;
    const normalWakeHr = (normalBedHr + 8) % 24;

    const schedule = [
        {
            offsetDays: -2,
            phase: 'Pre-Flight Prep',
            badge: '2 Days Before',
            cardCls: '',
            bedHr: normalBedHr + stepPerDay,
            wakeHr: normalWakeHr + stepPerDay,
            tzLabel: 'Home Time',
            lightAdvice: direction === 'eastbound'
                ? `Seek 30–45 min bright outdoor sunlight right after waking (${formatClockHour(normalWakeHr + stepPerDay)}). Dim screens 90 min before bed.`
                : direction === 'westbound'
                    ? `Get bright late-afternoon sunlight (${formatClockHour(normalWakeHr + 9)}–${formatClockHour(normalWakeHr + 11)}) to gently push your clock later.`
                    : 'No time-zone shift needed — keep your regular sleep routine.'
        },
        {
            offsetDays: -1,
            phase: 'Pre-Flight Prep',
            badge: '1 Day Before',
            cardCls: '',
            bedHr: normalBedHr + stepPerDay * 2,
            wakeHr: normalWakeHr + stepPerDay * 2,
            tzLabel: 'Home Time',
            lightAdvice: direction === 'eastbound'
                ? `Morning bright light at ${formatClockHour(normalWakeHr + stepPerDay * 2)}; wear sunglasses if outside late in the afternoon.`
                : direction === 'westbound'
                    ? `Wear sunglasses in the early morning and soak up late-day light before staying up a bit later tonight.`
                    : 'Hydrate well and pack early for a stress-free departure.'
        },
        {
            offsetDays: 0,
            phase: 'Travel / Flight Day',
            badge: 'Departure Day',
            cardCls: 'is-flight',
            bedHr: normalBedHr,
            wakeHr: normalWakeHr,
            tzLabel: 'Switch Watch to Dest. Time',
            lightAdvice: direction === 'eastbound'
                ? 'Set your watch to destination time upon boarding. Skip heavy alcohol, use an eye mask during destination night, and avoid bright cabin screens.'
                : direction === 'westbound'
                    ? 'Stay awake during the daytime flight, hydrate steadily, and push through until at least 9:00 PM local destination time.'
                    : 'Enjoy an easy zero-jet-lag flight!'
        },
        {
            offsetDays: 1,
            phase: 'Arrival Day 1',
            badge: 'Landed • Local Time',
            cardCls: 'is-arrival',
            bedHr: normalBedHr,
            wakeHr: normalWakeHr,
            tzLabel: 'Destination Local Time',
            lightAdvice: direction === 'eastbound'
                ? `Avoid bright light if landing before 8:00 AM local (wear sunglasses), then get 45 min outdoor sun between ${formatClockHour(normalWakeHr + 2)} and ${formatClockHour(normalWakeHr + 5)}.`
                : direction === 'westbound'
                    ? `Get outside in afternoon daylight (${formatClockHour(14)}–${formatClockHour(17)}) and skip long naps (>20 min) so you sleep deeply tonight.`
                    : 'Follow normal local daylight and meals.'
        },
        {
            offsetDays: 2,
            phase: 'Arrival Day 2',
            badge: 'Lock In Local Clock',
            cardCls: 'is-arrival',
            bedHr: normalBedHr,
            wakeHr: normalWakeHr,
            tzLabel: 'Destination Local Time',
            lightAdvice: `Anchor your clock with outdoor morning daylight (${formatClockHour(normalWakeHr + 1)}) and local meal times — most travelers feel 80%+ adjusted by Day ${Math.max(2, recoveryDays)}.`
        }
    ].map(item => ({
        ...item,
        dateIso: addDaysIso(departDate, item.offsetDays),
        caffeineCutoff: formatClockHour(item.bedHr - 8),
        bedClock: formatClockHour(item.bedHr),
        wakeClock: formatClockHour(item.wakeHr)
    }));

    return {
        rawDiff,
        absShift,
        direction,
        recoveryDays,
        schedule
    };
}

function icsDateStamp(isoDate, hourFloat) {
    const cleanDate = isoDate.replace(/-/g, '');
    let h = ((hourFloat % 24) + 24) % 24;
    const hh = String(Math.floor(h)).padStart(2, '0');
    const mm = String(Math.round((h - Math.floor(h)) * 60)).padStart(2, '0');
    return `${cleanDate}T${hh}${mm}00`;
}

export function generateIcsContent({ homeTz, destTz, plan }) {
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Digital Strategy Lab//Jet Lag Circadian Planner//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH'
    ];

    plan.schedule.forEach((day, idx) => {
        const uid = `jetlag-${day.dateIso}-${idx}@cgibsonlab.com`;
        const start = icsDateStamp(day.dateIso, day.wakeHr);
        const end = icsDateStamp(day.dateIso, day.wakeHr + 1);
        const summary = `Jet Lag Plan (${day.badge}): ${destTz.label.split('(')[0].trim()}`;
        const desc = `Light Strategy: ${day.lightAdvice} | Caffeine Cutoff: ${day.caffeineCutoff} | Target Bedtime: ${day.bedClock} (${day.tzLabel})`;

        lines.push(
            'BEGIN:VEVENT',
            `UID:${uid}`,
            `DTSTAMP:${nowStamp}`,
            `DTSTART:${start}`,
            `DTEND:${end}`,
            `SUMMARY:${summary.replace(/[,;]/g, '')}`,
            `DESCRIPTION:${desc.replace(/\n/g, ' ')}`,
            'END:VEVENT'
        );
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
}

export function triggerIcsDownload(icsText, filename = 'jet-lag-shift-plan.ics') {
    const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function buildTextScheduleExport({ homeTz, destTz, plan }) {
    return [
        `JET LAG & CIRCADIAN SHIFT PLAN`,
        `Route: ${homeTz.label} -> ${destTz.label}`,
        `Shift: ${plan.absShift}h ${plan.direction.toUpperCase()} | Est. Natural Adaptation: ~${plan.recoveryDays} day(s)`,
        '==================================================',
        '',
        ...plan.schedule.map(d => [
            `${d.dateIso} [${d.badge} — ${d.tzLabel}]`,
            `  • Target Wake: ${d.wakeClock} | Caffeine Cutoff: ${d.caffeineCutoff} | Target Bedtime: ${d.bedClock}`,
            `  • Light & Strategy: ${d.lightAdvice}`,
            ''
        ].join('\n')),
        '(Built via cgibsonlab.com/projects/jet-lag-planner/)'
    ].join('\n');
}

export async function copyToClipboard(text, buttonEl, defaultLabel) {
    if (!text || !buttonEl) return;
    try {
        await navigator.clipboard.writeText(text);
        buttonEl.textContent = 'Copied Schedule ✓';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    } catch {
        buttonEl.textContent = 'Copy unavailable';
        setTimeout(() => { buttonEl.textContent = defaultLabel; }, 2200);
    }
}
