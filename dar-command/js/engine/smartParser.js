// Client-Side Smart Paste Parser — Auto-Extracts Colleague, Page, URL, Due Date, Channel & Title from Pasted Emails/Teams/Wrike Requests

const MONTH_MAP = {
  jan: 1, january: 1, feb: 2, february: 2, mar: 3, march: 3,
  apr: 4, april: 4, may: 5, jun: 6, june: 6, jul: 7, july: 7,
  aug: 8, august: 8, sep: 9, sept: 9, september: 9,
  oct: 10, october: 10, nov: 11, november: 11, dec: 12, december: 12
};

function pad2(n) { return String(n).padStart(2, '0'); }

export function extractDateFromText(text, fallbackIso = '2027-01-15') {
  if (!text) return fallbackIso;
  // 1. ISO date YYYY-MM-DD
  const iso = text.match(/\b(202[5-9])-(\d{1,2})-(\d{1,2})\b/);
  if (iso) return `${iso[1]}-${pad2(iso[2])}-${pad2(iso[3])}`;

  // 2. US numeric M/D/YYYY or M/D/YY
  const us = text.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(20\d{2}|\d{2}))?\b/);
  if (us) {
    const m = Number(us[1]);
    const d = Number(us[2]);
    let y = us[3] ? Number(us[3]) : 2027;
    if (y < 100) y += 2000;
    if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
      return `${y}-${pad2(m)}-${pad2(d)}`;
    }
  }

  // 3. Named Month + Day (e.g., "January 20, 2027" or "Feb 15")
  const named = text.match(/\b(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t|tember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s*(202[5-9]))?/i);
  if (named) {
    const m = MONTH_MAP[named[1].toLowerCase()];
    const d = Number(named[2]);
    const y = named[3] ? Number(named[3]) : (m === 12 ? 2026 : 2027);
    if (m && d >= 1 && d <= 31) return `${y}-${pad2(m)}-${pad2(d)}`;
  }

  return fallbackIso;
}

export function smartParsePaste(rawText, state) {
  const text = String(rawText || '').trim();
  const lower = text.toLowerCase();
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

  // Extract Subject / Title
  let title = '';
  const subjMatch = text.match(/^(?:subject|re|fw|fwd|project|request|title)\s*:\s*(.+)$/im);
  if (subjMatch) {
    title = subjMatch[1].replace(/^(?:re|fw|fwd)\s*:\s*/i, '').trim();
  } else if (lines.length) {
    title = lines[0].replace(/^[-•*]\s*/, '').slice(0, 95);
  }

  // Extract URL
  const urlMatch = text.match(/https?:\/\/[^\s<>)\]]+/i);
  const detectedUrl = urlMatch ? urlMatch[0].replace(/[.,;]+$/, '') : '';

  // Match Domain
  let site = 'alum';
  if (/giving\.howard\.edu|charter\s*day|planned\s*giving|annual\s*giving|gift\s*at\s*work|scholarship|donor|givecampus/i.test(text)) {
    site = 'giving';
  } else if (/dar\.howard\.edu|wrike|meet\s*the\s*team|mission|intake/i.test(text)) {
    site = 'dar';
  }

  // Match Channel
  let channel = 'Email';
  if (/wrike|project request form|auto-tagged/i.test(text)) channel = 'Wrike';
  else if (/teams|chat|pinged/i.test(text)) channel = 'Teams';
  else if (/in-person|hallway|1:1|huddle|stopped by/i.test(text)) channel = 'In-Person';

  // Match Colleague / Gatekeeper
  let matchedContactId = state.gatekeepers?.[0]?.id || 'gk-kortnee';
  let matchedContactName = '';
  for (const gk of (state.gatekeepers || [])) {
    const tokens = gk.name.toLowerCase().split(/[\s,/()]+/).filter(t => t.length >= 4 && !['director', 'assoc', 'liaison', 'president'].includes(t));
    const emailTokens = (gk.email || '').toLowerCase().split(/[;\s]+/).filter(Boolean);
    if (tokens.some(t => lower.includes(t)) || emailTokens.some(em => em && lower.includes(em))) {
      matchedContactId = gk.id;
      matchedContactName = gk.name;
      break;
    }
  }

  // Match Existing Page
  let matchedPageId = '';
  let matchedPageTitle = '';
  for (const pg of (state.pages || [])) {
    const cleanUrl = (pg.url || '').replace(/^https?:\/\//i, '').toLowerCase();
    const titleWords = pg.title.toLowerCase().split(/[\s—–-]+/).filter(w => w.length >= 5);
    if ((detectedUrl && detectedUrl.toLowerCase().includes(cleanUrl)) ||
        (cleanUrl.length > 18 && lower.includes(cleanUrl)) ||
        (titleWords.length && titleWords.filter(w => lower.includes(w)).length >= Math.min(2, titleWords.length))) {
      matchedPageId = pg.id;
      matchedPageTitle = pg.title;
      site = pg.site || site;
      break;
    }
  }

  // Detect Due Date
  const dueDate = extractDateFromText(text, state.simDate || '2027-01-15');

  // Detect Suggested Type
  let suggestedType = 'outreach';
  if (/mailchimp|newsletter|subject line|open rate|ctr|email blast|beyond the yard/i.test(text) && !/wrike|request/i.test(text)) {
    suggestedType = 'mailchimp';
  } else if (/typo|broken link|unpublish|lorem|duplicate|404|cleanup|sitemap/i.test(text)) {
    suggestedType = 'cleanup';
  } else if (/policy|rule|credential|login|access|password|routing|note to self|fyi/i.test(text)) {
    suggestedType = 'note';
  } else if (/new page|landing page|create a page|campaign page/i.test(text)) {
    suggestedType = 'page';
  }

  // Priority / Urgency
  const isUrgent = /urgent|asap|today|tomorrow|expires|deadline|broken|wrong price/i.test(text);

  // Compact summary
  const cleanNotes = text.length > 420 ? text.slice(0, 417) + '...' : text;

  return {
    suggestedType,
    title: title || 'New Pasted Item',
    detectedUrl,
    site,
    channel,
    contactId: matchedContactId,
    contactName: matchedContactName,
    pageId: matchedPageId,
    pageTitle: matchedPageTitle,
    dueDate,
    priority: isUrgent ? 'Urgent Fix' : 'Needs Update',
    notes: cleanNotes
  };
}
