/**
 * The Analog Button — Exact-Now Calendar Memory Stamp (.ics + Google Calendar)
 * Captures the exact current minute, computes End = Start + durationMins,
 * builds an RFC 5545 .ics Blob or Google Calendar template link, and logs to the Memory Shelf.
 */
import { describeMarkers } from "./matchEngine.js";

const MEMORY_LOG_KEY = "cgibsonlab_analog_log_v1";

export function getExactNowRounded() {
  const now = new Date();
  now.setSeconds(0, 0);
  return now;
}

export function formatUtcIcsStamp(date) {
  const pad = n => String(n).padStart(2, "0");
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

export function formatLocalTimeRange(startDate, durationMins) {
  const endDate = new Date(startDate.getTime() + durationMins * 60000);
  const fmt = { hour: "numeric", minute: "2-digit" };
  return `${startDate.toLocaleTimeString([], fmt)} – ${endDate.toLocaleTimeString([], fmt)}`;
}

function escapeIcsText(str) {
  return String(str || "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

function foldIcsLine(line) {
  if (line.length <= 72) return line;
  const parts = [];
  let i = 0;
  parts.push(line.slice(0, 72));
  i = 72;
  while (i < line.length) {
    parts.push(" " + line.slice(i, i + 71));
    i += 71;
  }
  return parts.join("\r\n");
}

function buildCoreSummaryLine(activity) {
  const core5 = describeMarkers(activity.markers)
    .slice(0, 5)
    .map(m => `${m.label}: ${m.value}`)
    .join(" · ");
  return core5;
}

/**
 * Generates an RFC 5545 VCALENDAR string stamped to the exact start minute.
 */
export function buildIcsContent(activity, startDate, durationMins) {
  const start = new Date(startDate.getTime());
  start.setSeconds(0, 0);
  const end = new Date(start.getTime() + durationMins * 60000);
  const stamp = formatUtcIcsStamp(new Date());
  const uid = `${activity.id}-${start.getTime()}@analog.cgibsonlab.com`;

  const descriptionLines = [
    activity.prompt,
    "",
    `Vibe Profile: ${buildCoreSummaryLine(activity)}`,
    `Category: ${activity.category} (${durationMins} min)`,
    "",
    "Memory check-in (add a note afterward): What actually happened? Would you do it again?",
    "Logged via The Analog Button — cgibsonlab.com/analog"
  ].join("\n");

  const rawLines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//cgibsonlab.com//The Analog Button 1.0//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${stamp}`,
    `DTSTART:${formatUtcIcsStamp(start)}`,
    `DTEND:${formatUtcIcsStamp(end)}`,
    `SUMMARY:${escapeIcsText("Offline: " + activity.title)}`,
    `DESCRIPTION:${escapeIcsText(descriptionLines)}`,
    "CATEGORIES:Offline,Analog Button",
    "STATUS:CONFIRMED",
    "TRANSP:OPAQUE",
    "END:VEVENT",
    "END:VCALENDAR"
  ];

  return rawLines.map(foldIcsLine).join("\r\n") + "\r\n";
}

/**
 * Triggers a clean browser download of an .ics file (opens natively in Apple Calendar & Outlook).
 */
export function downloadIcsEvent(activity, durationMins, startDate = getExactNowRounded()) {
  const ics = buildIcsContent(activity, startDate, durationMins);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const slug = activity.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 42);
  const a = document.createElement("a");
  a.href = url;
  a.download = `offline-${slug || "activity"}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
  return { startDate, durationMins };
}

/**
 * Builds a 1-click Google Calendar template URL stamped to exact Now -> Now + durationMins.
 */
export function buildGoogleCalendarUrl(activity, durationMins, startDate = getExactNowRounded()) {
  const start = new Date(startDate.getTime());
  start.setSeconds(0, 0);
  const end = new Date(start.getTime() + durationMins * 60000);
  const dates = `${formatUtcIcsStamp(start)}/${formatUtcIcsStamp(end)}`;
  const details = [
    activity.prompt,
    "",
    `Vibe Profile: ${buildCoreSummaryLine(activity)}`,
    "",
    "Memory check-in: What actually happened? Jot 1 sentence here so you remember this moment later.",
    "— The Analog Button (cgibsonlab.com/analog)"
  ].join("\n");

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Offline: ${activity.title}`,
    dates,
    details
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/* --------------------------------------------------------------------------
 * In-App Offline Memory Shelf (localStorage)
 * -------------------------------------------------------------------------- */
export function loadMemoryLog() {
  try {
    const raw = localStorage.getItem(MEMORY_LOG_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveMemoryLog(entries) {
  try {
    localStorage.setItem(MEMORY_LOG_KEY, JSON.stringify(entries.slice(0, 200)));
  } catch {
    // Ignore quota errors
  }
}

export function recordMemoryStamp(activity, durationMins, method, startDate = getExactNowRounded()) {
  const log = loadMemoryLog();
  const entry = {
    logId: `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    activityId: activity.id,
    title: activity.title,
    prompt: activity.prompt,
    category: activity.category,
    durationMins,
    startedAt: startDate.toISOString(),
    method,
    note: ""
  };
  const updated = [entry, ...log];
  saveMemoryLog(updated);
  return updated;
}

export function updateMemoryNote(logId, noteText) {
  const log = loadMemoryLog().map(item =>
    item.logId === logId ? { ...item, note: String(noteText || "").slice(0, 280) } : item
  );
  saveMemoryLog(log);
  return log;
}

export function deleteMemoryEntry(logId) {
  const log = loadMemoryLog().filter(item => item.logId !== logId);
  saveMemoryLog(log);
  return log;
}

export function exportMemoryJournalMarkdown() {
  const log = loadMemoryLog();
  const lines = [
    "# My Offline Memory Log — The Analog Button",
    `Exported ${new Date().toLocaleString()} · ${log.length} screen-free moments logged`,
    ""
  ];
  for (const item of log) {
    const d = new Date(item.startedAt);
    lines.push(`## ${d.toLocaleDateString()} at ${d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} — ${item.title} (${item.durationMins}m)`);
    lines.push(`- **Category:** ${item.category}`);
    lines.push(`- **Mission:** ${item.prompt}`);
    lines.push(`- **What happened:** ${item.note ? item.note : "_(No note added yet)_"}`);
    lines.push("");
  }
  const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "offline-memory-journal.md";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
