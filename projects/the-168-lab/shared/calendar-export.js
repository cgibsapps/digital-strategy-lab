/**
 * The 168 Lab — RFC 5545 .ics + Google Calendar Exporter
 * Converts any single weekly block or full array of blocks into instant calendar imports.
 */
import { DAYS } from './week-store.js';

function pad(n) {
    return String(n).padStart(2, '0');
}

function getNextDateForDay(dayIndex, startHour) {
    const targetJsDay = DAYS[dayIndex]?.jsDay ?? 1;
    const now = new Date();
    const diff = (targetJsDay - now.getDay() + 7) % 7;
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + (diff === 0 ? 7 : diff));
    const hr = Math.floor(startHour);
    const min = Math.round((startHour - hr) * 60);
    d.setHours(hr, min, 0, 0);
    return d;
}

function toLocalIcsStamp(date) {
    return (
        date.getFullYear() +
        pad(date.getMonth() + 1) +
        pad(date.getDate()) +
        'T' +
        pad(date.getHours()) +
        pad(date.getMinutes()) +
        '00'
    );
}

function toUtcIcsStamp(date) {
    return (
        date.getUTCFullYear() +
        pad(date.getUTCMonth() + 1) +
        pad(date.getUTCDate()) +
        'T' +
        pad(date.getUTCHours()) +
        pad(date.getUTCMinutes()) +
        pad(date.getUTCSeconds()) +
        'Z'
    );
}

function escapeIcsText(str) {
    return String(str || '')
        .replace(/\\/g, '\\\\')
        .replace(/;/g, '\\;')
        .replace(/,/g, '\\,')
        .replace(/\n/g, '\\n');
}

export function buildGoogleCalendarUrl(block, { recurring = true } = {}) {
    const start = getNextDateForDay(block.day, block.startHour);
    const end = new Date(start.getTime() + Math.round((block.duration || 1) * 60) * 60000);
    const dates = `${toLocalIcsStamp(start)}/${toLocalIcsStamp(end)}`;
    const details = block.notes
        ? `${block.notes}

Scheduled via The 168 Lab (cgibsonlab.com/168)`
        : 'Intentional weekly block scheduled via The 168 Lab (cgibsonlab.com/168).';
    const params = new URLSearchParams({
        action: 'TEMPLATE',
        text: block.title || '168 Lab Block',
        dates,
        details
    });
    if (recurring) {
        const icsDay = DAYS[block.day]?.ics || 'MO';
        params.set('recur', `RRULE:FREQ=WEEKLY;BYDAY=${icsDay}`);
    }
    return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(blocks, { recurring = true, calendarName = 'The 168 Lab Plan' } = {}) {
    const nowStamp = toUtcIcsStamp(new Date());
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Christian Gibson Lab//The 168 Lab//EN',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        `X-WR-CALNAME:${escapeIcsText(calendarName)}`
    ];

    blocks.forEach((block, i) => {
        const start = getNextDateForDay(block.day, block.startHour);
        const end = new Date(start.getTime() + Math.round((block.duration || 1) * 60) * 60000);
        const icsDay = DAYS[block.day]?.ics || 'MO';
        const desc = block.notes
            ? `${block.notes}\nScheduled via The 168 Lab (cgibsonlab.com/168)`
            : 'Intentional weekly block scheduled via The 168 Lab (cgibsonlab.com/168).';

        lines.push(
            'BEGIN:VEVENT',
            `UID:lab168-${block.id || i}-${Date.now()}@cgibsonlab.com`,
            `DTSTAMP:${nowStamp}`,
            `DTSTART:${toLocalIcsStamp(start)}`,
            `DTEND:${toLocalIcsStamp(end)}`,
            `SUMMARY:${escapeIcsText(block.title || '168 Lab Block')}`,
            `DESCRIPTION:${escapeIcsText(desc)}`
        );
        if (recurring) {
            lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${icsDay}`);
        }
        lines.push('END:VEVENT');
    });

    lines.push('END:VCALENDAR');
    return lines.join('\r\n');
}

export function downloadIcs(blocks, filename = 'the-168-lab-week.ics', opts = {}) {
    const list = Array.isArray(blocks) ? blocks : [blocks];
    if (!list.length) return false;
    const ics = buildIcsContent(list, opts);
    const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
}
