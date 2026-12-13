// U.S. Federal Holidays (2025–2028) excluded from the statutory 20-business-day FOIA clock
const US_FEDERAL_HOLIDAYS = new Set([
    // 2025
    '2025-01-01', '2025-01-20', '2025-02-17', '2025-05-26', '2025-06-19', '2025-07-04',
    '2025-09-01', '2025-10-13', '2025-11-11', '2025-11-27', '2025-12-25',
    // 2026
    '2026-01-01', '2026-01-19', '2026-02-16', '2026-05-25', '2026-06-19', '2026-07-03',
    '2026-09-07', '2026-10-12', '2026-11-11', '2026-11-26', '2026-12-25',
    // 2027
    '2027-01-01', '2027-01-18', '2027-02-15', '2027-05-31', '2027-06-18', '2027-07-05',
    '2027-09-06', '2027-10-11', '2027-11-11', '2027-11-25', '2027-12-24',
    // 2028
    '2028-01-01', '2028-01-17', '2028-02-21', '2028-05-29', '2028-06-19', '2028-07-04',
    '2028-09-04', '2028-10-09', '2028-11-10', '2028-11-23', '2028-12-25'
]);

function toIso(d) {
    return d.toISOString().slice(0, 10);
}

export function addBusinessDays(startIso, bizDays) {
    const d = new Date(`${startIso}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return startIso;
    let added = 0;
    while (added < bizDays) {
        d.setUTCDate(d.getUTCDate() + 1);
        const dow = d.getUTCDay();
        const iso = toIso(d);
        if (dow !== 0 && dow !== 6 && !US_FEDERAL_HOLIDAYS.has(iso)) {
            added += 1;
        }
    }
    return toIso(d);
}

export function computeFoiaDeadlines(filedIso) {
    const checkIn10Iso = addBusinessDays(filedIso, 10);
    const statutory20Iso = addBusinessDays(filedIso, 20);
    const extended30Iso = addBusinessDays(filedIso, 30);

    const todayIso = new Date().toISOString().slice(0, 10);
    const todayMs = new Date(`${todayIso}T12:00:00Z`).getTime();
    const dueMs = new Date(`${statutory20Iso}T12:00:00Z`).getTime();
    const diffCalDays = Math.round((dueMs - todayMs) / 86400000);

    return {
        filedIso,
        checkIn10Iso,
        statutory20Iso,
        extended30Iso,
        isOverdue: diffCalDays < 0,
        daysUntilDue: diffCalDays
    };
}

export function generateFoiaIcs(req, clock) {
    const nowStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const d10 = clock.checkIn10Iso.replace(/-/g, '');
    const d20 = clock.statutory20Iso.replace(/-/g, '');
    const cleanTitle = String(req.title || 'FOIA Request').replace(/[,;]/g, '');
    const cleanAgency = String(req.agency || 'Federal Agency').replace(/[,;]/g, '');

    return [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Digital Strategy Lab//FOIA 20-Day Deadline Tracker//EN',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        `UID:foia-10d-${req.id}@cgibsonlab.com`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${d10}T100000`,
        `DTEND:${d10}T103000`,
        `SUMMARY:FOIA 10-Day Status Check-In: ${cleanTitle} (${cleanAgency})`,
        `DESCRIPTION:Midpoint check-in for FOIA filed ${req.filedDate}. Confirm tracking number and estimated completion date.`,
        'END:VEVENT',
        'BEGIN:VEVENT',
        `UID:foia-20d-${req.id}@cgibsonlab.com`,
        `DTSTAMP:${nowStamp}`,
        `DTSTART:${d20}T100000`,
        `DTEND:${d20}T104500`,
        `SUMMARY:FOIA 20-Business-Day Statutory Due Date: ${cleanTitle} (${cleanAgency})`,
        `DESCRIPTION:Federal 20-business-day FOIA statutory deadline (excluding federal holidays) for request filed ${req.filedDate}. Follow up or prepare administrative appeal if overdue.`,
        'END:VEVENT',
        'END:VCALENDAR'
    ].join('\r\n');
}
