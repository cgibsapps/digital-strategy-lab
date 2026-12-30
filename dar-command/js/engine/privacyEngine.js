// Interview Mode Privacy & Anonymization Engine
// Default Interview Mode (per Q25): Scrubs Staff/Leadership Names, Emails, and Sensitive Donor/Dollar Figures
// Optional Full White-Label Mode: Also replaces Howard University / DAR / domains & polishes candid notes

import {
  SCRUB_MAP_STAFF_AND_SENSITIVE,
  SCRUB_MAP_FULL_WHITELABEL,
  FRICTION_POLISH_MAP
} from '../data/orgData.js';

export function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function scrubText(text, settings) {
  if (text === null || text === undefined) return '';
  let out = String(text);
  if (!settings || !settings.interviewMode) return out;

  // Always polish candid private friction labels if white-label OR polishFriction is active
  if (settings.polishFriction || settings.fullWhiteLabel) {
    for (const [raw, polite] of FRICTION_POLISH_MAP) {
      out = out.replace(new RegExp(escapeRegExp(raw), 'gi'), polite);
    }
  }

  // Q25 Default: Scrub staff/leadership names, emails, donor names & dollar totals
  for (const [realVal, safeVal] of SCRUB_MAP_STAFF_AND_SENSITIVE) {
    out = out.replace(new RegExp(escapeRegExp(realVal), 'gi'), safeVal);
  }

  // Optional Full White-Label: Scrub institution name & domains
  if (settings.fullWhiteLabel) {
    for (const [realVal, safeVal] of SCRUB_MAP_FULL_WHITELABEL) {
      out = out.replace(new RegExp(escapeRegExp(realVal), 'gi'), safeVal);
    }
  }

  return out;
}

export function safeHtml(text, settings) {
  return escapeHtml(scrubText(text, settings));
}

export function scrubNumber(num, settings, fallbackDemo = 'Demo') {
  if (!settings || !settings.interviewMode) return num;
  if (typeof num === 'number') {
    // Provide clean, realistic demo-scale figures instead of live internal totals
    if (num >= 10000) return Math.round(num * 0.85 / 100) * 100;
    if (num >= 1000) return Math.round(num * 0.9 / 10) * 10;
    return num;
  }
  return fallbackDemo;
}
