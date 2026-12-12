const MONTH_MAP = {
    jan: 1, january: 1,
    feb: 2, february: 2,
    mar: 3, march: 3,
    apr: 4, april: 4,
    may: 5,
    jun: 6, june: 6,
    jul: 7, july: 7,
    aug: 8, august: 8,
    sep: 9, sept: 9, september: 9,
    oct: 10, october: 10,
    nov: 11, november: 11,
    dec: 12, december: 12
};

function slugify(str = '') {
    return String(str)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'stage';
}

function parseDateHeader(line, fallbackIso) {
    const trimmed = line.trim().replace(/^#+\s*/, '').replace(/:$/, '').trim();
    if (!trimmed || /\(.+,.+\)/.test(trimmed)) return null;

    // Match "Friday, April 10, 2026" or "April 10, 2026" or "Fri Apr 10"
    const fullMatch = trimmed.match(/^(?:(?:mon|tue|tues|wed|thu|thur|thurs|fri|sat|sun)[a-z]*,?\s+)?([a-z]+)\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?$/i);
    if (fullMatch) {
        const monthNum = MONTH_MAP[fullMatch[1].toLowerCase()];
        if (monthNum) {
            const dayNum = Number(fullMatch[2]);
            const yearNum = fullMatch[3] ? Number(fullMatch[3]) : Number(fallbackIso.slice(0, 4)) || 2026;
            const iso = `${yearNum}-${String(monthNum).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
            return { label: trimmed, dateIso: iso };
        }
    }

    // Match "Day 1", "Day 2 — Saturday", "Friday", "Saturday", "Sunday"
    if (/^(day\s+\d+|friday|saturday|sunday|thursday|monday|tuesday|wednesday)(\b|\s|[-—:])/i.test(trimmed) && trimmed.length <= 48) {
        return { label: trimmed, dateIso: fallbackIso };
    }

    return null;
}

function parseSingleClock(rawStr) {
    const m = String(rawStr || '').trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(am|pm)?$/i);
    if (!m) return null;
    const hr = Number(m[1]);
    const min = m[2] ? Number(m[2]) : 0;
    const meridiem = m[3] ? m[3].toLowerCase() : null;
    if (hr < 0 || hr > 24 || min < 0 || min > 59) return null;

    // Explicit AM/PM
    if (meridiem) {
        if (meridiem === 'am') {
            // In a festival context, 12:00 AM – 4:59 AM is late night (past midnight: 24:00 – 28:59)
            if (hr === 12) return { mins: 24 * 60 + min, explicit: true, rawHr: 12 };
            if (hr <= 4) return { mins: (24 + hr) * 60 + min, explicit: true, rawHr: hr };
            return { mins: hr * 60 + min, explicit: true, rawHr: hr };
        }
        // PM
        const h24 = hr === 12 ? 12 : hr + 12;
        return { mins: h24 * 60 + min, explicit: true, rawHr: hr };
    }

    // 24-hour clock (13:00–23:59)
    if (hr >= 13) {
        return { mins: hr * 60 + min, explicit: true, rawHr: hr };
    }

    // Ambiguous 12-hour festival time (no AM/PM)
    // 1:00–11:59 at a music festival is almost always PM (13:00–23:59).
    // 12:00–12:59 is flagged as ambiguous12 so we can resolve midnight (24:xx) vs noon (12:xx) cleanly.
    if (hr === 12) {
        return { mins: 24 * 60 + min, explicit: false, ambiguous12: true, rawHr: 12, rawMin: min };
    }
    if (hr === 0) {
        return { mins: 24 * 60 + min, explicit: true, rawHr: 0 };
    }
    return { mins: (hr + 12) * 60 + min, explicit: false, rawHr: hr };
}

function parseTimeToken(token) {
    const cleaned = String(token || '').trim();
    // Range format: "7:00 - 8:15" or "7:00 PM – 8:15 PM"
    const rangeMatch = cleaned.match(/^(.+?)\s*[-–—]\s*(.+)$/);
    if (rangeMatch) {
        const s = parseSingleClock(rangeMatch[1]);
        const e = parseSingleClock(rangeMatch[2]);
        if (s && e) {
            let endMins = e.mins;
            if (endMins <= s.mins) endMins += 12 * 60;
            return { startObj: s, endMins };
        }
    }
    const single = parseSingleClock(cleaned);
    if (!single) return null;
    return { startObj: single, endMins: null };
}

function parseSetLine(line) {
    const trimmed = line.trim().replace(/^[-•*]\s*/, '');
    if (!trimmed) return null;

    // Format 1 (Primary): "Artist Name (9:05, Coachella Stage)" or "Joy (Anonymous) (6:00, Quasar)"
    // Matches the LAST parenthesized (time, stage) pair so nested parentheses in artist names stay intact!
    const parenMatch = trimmed.match(/^(.+?)\s*\(([^()]+),\s*([^()]+)\)\s*$/);
    if (parenMatch) {
        const artist = parenMatch[1].trim();
        const timePart = parenMatch[2].trim();
        const stageName = parenMatch[3].trim();
        const parsedTime = parseTimeToken(timePart);
        if (artist && stageName && parsedTime) {
            return { artist, stageName, parsedTime };
        }
    }

    // Format 2 (Pipe-separated): "7:00 PM | Artist Name | Main Stage" or "Artist | 7:00 PM | Main Stage"
    if (trimmed.includes('|')) {
        const parts = trimmed.split('|').map(p => p.trim()).filter(Boolean);
        if (parts.length >= 3) {
            const tFirst = parseTimeToken(parts[0]);
            if (tFirst) {
                return { artist: parts[1], stageName: parts[2], parsedTime: tFirst };
            }
            const tSecond = parseTimeToken(parts[1]);
            if (tSecond) {
                return { artist: parts[0], stageName: parts[2], parsedTime: tSecond };
            }
        }
    }

    return null;
}

function addDaysIso(isoDate, delta) {
    const d = new Date(`${isoDate}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return isoDate;
    d.setUTCDate(d.getUTCDate() + delta);
    return d.toISOString().slice(0, 10);
}

/**
 * Parses a pasted multi-day or single-day festival schedule into structured days, dynamic stages, and sets.
 */
export function parseFestivalLineup(rawText, { defaultDurationMins = 55, fallbackDateIso = '2026-04-10' } = {}) {
    const lines = String(rawText || '').split(/\r?\n/);
    const days = [];
    const stageOrder = [];
    const stageMap = new Map();

    let currentDay = null;
    let idCounter = 1;

    function ensureDay(label, dateIso) {
        const dayObj = {
            id: `day-${days.length + 1}`,
            label,
            dateIso,
            sets: []
        };
        days.push(dayObj);
        return dayObj;
    }

    function ensureStage(stageName) {
        const key = slugify(stageName);
        if (!stageMap.has(key)) {
            const st = { id: key, label: stageName, zone: stageOrder.length };
            stageMap.set(key, st);
            stageOrder.push(st);
        }
        return stageMap.get(key);
    }

    for (const rawLine of lines) {
        const line = rawLine.trim();
        if (!line) continue;

        const dayHeader = parseDateHeader(line, addDaysIso(fallbackDateIso, days.length));
        if (dayHeader) {
            currentDay = ensureDay(dayHeader.label, dayHeader.dateIso);
            continue;
        }

        const parsed = parseSetLine(line);
        if (parsed) {
            if (!currentDay) {
                currentDay = ensureDay('Festival Day 1', fallbackDateIso);
            }
            const st = ensureStage(parsed.stageName);
            currentDay.sets.push({
                id: `p-${idCounter++}`,
                artist: parsed.artist,
                stage: st.id,
                start: parsed.parsedTime.startObj.mins,
                end: parsed.parsedTime.endMins,
                ambiguous12: Boolean(parsed.parsedTime.startObj.ambiguous12),
                rawMin: parsed.parsedTime.startObj.rawMin || 0,
                selected: false
            });
        }
    }

    // Filter out empty day headers and resolve ambiguous 12:xx times + end times per day & stage
    const cleanDays = days.filter(d => d.sets.length > 0);

    cleanDays.forEach(day => {
        // Group by stage in input order to detect whether a 12:xx set is Midnight (next to 9–11 PM) or Noon (next to 1–2 PM)
        const byStage = new Map();
        day.sets.forEach(s => {
            if (!byStage.has(s.stage)) byStage.set(s.stage, []);
            byStage.get(s.stage).push(s);
        });

        byStage.forEach(stageSets => {
            stageSets.forEach((s, idx) => {
                if (s.ambiguous12) {
                    const prev = stageSets[idx - 1];
                    const next = stageSets[idx + 1];
                    const neighborStart = (next?.start ?? prev?.start ?? 21 * 60);
                    // If neighboring set on this stage is early afternoon (<= 2:30 PM), treat 12:xx as Noon (12:xx PM);
                    // otherwise (headliner next to 9–11 PM) treat as Midnight (24:xx = 12:xx AM).
                    if (neighborStart <= 14 * 60 + 30) {
                        s.start = 12 * 60 + s.rawMin;
                    } else {
                        s.start = 24 * 60 + s.rawMin;
                    }
                }
            });

            // Sort chronologically on this stage and fill missing end times without falsely colliding with the next act on the same stage
            stageSets.sort((a, b) => a.start - b.start);
            stageSets.forEach((s, idx) => {
                if (s.end === null || s.end === undefined) {
                    const nextOnStage = stageSets[idx + 1];
                    const defaultEnd = s.start + defaultDurationMins;
                    if (nextOnStage && nextOnStage.start > s.start + 15 && nextOnStage.start < defaultEnd) {
                        s.end = Math.max(s.start + 25, nextOnStage.start - 5);
                    } else {
                        s.end = defaultEnd;
                    }
                }
                delete s.ambiguous12;
                delete s.rawMin;
            });
        });
    });

    const totalSets = cleanDays.reduce((acc, d) => acc + d.sets.length, 0);

    return {
        days: cleanDays,
        stages: stageOrder,
        totalSets
    };
}
