// Date-Aware Daily Page Advisor, Lead-Time Clock & Q21 5-Stage Escalation Calculator

import { ANNUAL_CALENDAR, SEASONAL_PLAYBOOKS } from '../data/calendarMailData.js';
import { ESCALATION_STAGES } from '../data/opsTemplatesData.js';

export function parseIsoDate(isoStr) {
  if (!isoStr) return new Date('2026-12-30T12:00:00');
  const parts = String(isoStr).split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return new Date('2026-12-30T12:00:00');
  return new Date(parts[0], parts[1] - 1, parts[2], 12, 0, 0);
}

export function daysBetween(isoStart, isoEnd) {
  const a = parseIsoDate(isoStart);
  const b = parseIsoDate(isoEnd);
  return Math.round((b - a) / (1000 * 60 * 60 * 24));
}

export function formatShortDate(isoStr) {
  const d = parseIsoDate(isoStr);
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

export function subtractWeeks(isoStr, weeks) {
  const d = parseIsoDate(isoStr);
  d.setDate(d.getDate() - weeks * 7);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

// Compute exact Q21 escalation stage based on days elapsed since sentDate
export function getEscalationStatus(outreachItem, simDateIso) {
  if (outreachItem.status === 'Received' || outreachItem.status === 'Published') {
    return {
      elapsedDays: daysBetween(outreachItem.sentDate, simDateIso),
      stageIndex: -1,
      stageLabel: outreachItem.status,
      color: 'green',
      actionDueNow: false,
      recommendedTemplateId: null,
      nextBumpText: 'Completed'
    };
  }
  const elapsed = Math.max(0, daysBetween(outreachItem.sentDate, simDateIso));
  let stage = ESCALATION_STAGES[0];
  if (elapsed >= 12) stage = ESCALATION_STAGES[4];
  else if (elapsed >= 8) stage = ESCALATION_STAGES[3];
  else if (elapsed >= 4) stage = ESCALATION_STAGES[2];
  else if (elapsed >= 2) stage = ESCALATION_STAGES[1];

  const actionDueNow = elapsed >= 2;
  let recommendedTemplateId = 'tpl-nudge-gentle';
  if (elapsed >= 8) recommendedTemplateId = 'tpl-nudge-firm';

  let nextBumpText = 'Warm check-in active';
  if (elapsed < 2) nextBumpText = `Day 2 casual bump in ${2 - elapsed}d`;
  else if (elapsed < 4) nextBumpText = 'Send Day 2 casual bump today';
  else if (elapsed < 8) nextBumpText = 'Send Day 4 friendly bump today';
  else if (elapsed < 12) nextBumpText = 'Send Day 8 firm deadline / default-action notice';
  else nextBumpText = 'Day 12+ — CC manager politely & log in Friction Log';

  return {
    elapsedDays: elapsed,
    stageIndex: stage.stage,
    stageLabel: stage.label,
    color: stage.color,
    actionDueNow,
    recommendedTemplateId,
    nextBumpText
  };
}

// Generate concrete daily page recommendations based on simulated date, active season & page backlog
export function buildDailyBrief(state) {
  const simDate = state.simDate || '2026-12-30';
  const d = parseIsoDate(simDate);
  const month = d.getMonth() + 1;
  const day = d.getDate();

  const monthObj = ANNUAL_CALENDAR.find(c => c.month === month) || ANNUAL_CALENDAR[0];

  // Match active seasonal playbook
  let activePlaybook = SEASONAL_PLAYBOOKS[3]; // Quiet Weeks default
  if (month === 1 || month === 2 || (month === 3 && day <= 15)) activePlaybook = SEASONAL_PLAYBOOKS[0];
  else if ((month === 3 && day > 15) || month === 4 || (month === 5 && day <= 25)) activePlaybook = SEASONAL_PLAYBOOKS[1];
  else if (month === 6) activePlaybook = SEASONAL_PLAYBOOKS[2];
  else if (month === 7 || (month === 8 && day < 15)) activePlaybook = SEASONAL_PLAYBOOKS[3];
  else if ((month === 8 && day >= 15) || month === 9 || month === 10) activePlaybook = SEASONAL_PLAYBOOKS[4];
  else if (month === 11 || (month === 12 && day <= 20)) activePlaybook = SEASONAL_PLAYBOOKS[5];

  // Top 3 Daily Page Suggestions
  const suggestions = [];

  // Hard real-world trigger: Dec 30–Jan 3 Charter Day $550 -> $750 Early Bird flip
  if ((month === 12 && day >= 28) || (month === 1 && day <= 5)) {
    suggestions.push({
      priority: 'URGENT',
      pageTitle: 'Charter Day Homepage & Dinner Page',
      why: 'Early Bird ($550) pricing expires Dec 31, 2026 and switches to $750 on Jan 1 — plus the Sponsorship block renders twice and zip code reads 20000.',
      action: 'Execute the 15-minute solo fix on /CharterDay and /CharterDayDinner, then log it in your January Impact Brief.',
      pageId: 'pg-cd-home'
    });
  }

  // Urgent backlog pages
  const urgentPages = state.pages.filter(p => p.status === 'Urgent Fix' && p.id !== 'pg-cd-home' && p.id !== 'pg-cd-dinner');
  for (const p of urgentPages.slice(0, 2)) {
    suggestions.push({
      priority: 'HIGH',
      pageTitle: p.title,
      why: p.whyUpdate,
      action: p.suggestedUpdate,
      pageId: p.id
    });
  }

  // Seasonal peak pages for current month
  const seasonalPages = state.pages.filter(p => p.peakMonths && p.peakMonths.includes(month) && p.status !== 'Healthy');
  for (const p of seasonalPages) {
    if (suggestions.length >= 4) break;
    if (!suggestions.some(s => s.pageId === p.id)) {
      suggestions.push({
        priority: monthObj.isDowntime ? 'CLEANUP' : 'SEASONAL',
        pageTitle: p.title,
        why: p.whyUpdate,
        action: p.suggestedUpdate,
        pageId: p.id
      });
    }
  }

  // Downtime solo win suggestion if quiet window
  if (monthObj.isDowntime) {
    const nextSolo = state.cleanupQueue.find(c => !c.done);
    if (nextSolo) {
      suggestions.unshift({
        priority: 'SOLO WIN',
        pageTitle: nextSolo.title,
        why: 'Quiet calendar window — ship high-visibility technical cleanup without waiting on anyone.',
        action: nextSolo.detail,
        pageId: null
      });
    }
  }

  // Upcoming outreach lead-time alerts (first reach-out dates within +/- 21 days of simDate)
  const outreachTriggers = [];
  for (const cal of ANNUAL_CALENDAR) {
    for (const anc of cal.anchors) {
      const firstReachOut = subtractWeeks(anc.date, anc.leadWeeks);
      const diff = daysBetween(simDate, firstReachOut);
      if (diff >= -21 && diff <= 21) {
        outreachTriggers.push({
          ...anc,
          firstReachOut,
          daysUntilOutreach: diff
        });
      }
    }
  }
  outreachTriggers.sort((a, b) => a.daysUntilOutreach - b.daysUntilOutreach);

  // Mailchimp countdown
  const mailDaysLeft = daysBetween(simDate, state.mailchimp.targetSendDate);

  return {
    simDate,
    monthObj,
    activePlaybook,
    suggestions: suggestions.slice(0, 4),
    outreachTriggers: outreachTriggers.slice(0, 4),
    mailDaysLeft
  };
}
