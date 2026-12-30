// Interview Mode Privacy & Anonymization Engine v2
// Supports both built-in DAR scrubbing maps AND dynamic custom aliases for any user-added colleagues/staff.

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

export function scrubText(text, settings, extraAliases = []) {
  if (text === null || text === undefined) return '';
  let out = String(text);
  if (!settings || !settings.interviewMode) return out;

  // Polish candid internal notes if enabled
  if (settings.polishFriction || settings.fullWhiteLabel) {
    for (const [raw, polite] of FRICTION_POLISH_MAP) {
      out = out.replace(new RegExp(escapeRegExp(raw), 'gi'), polite);
    }
  }

  // Dynamic user-added colleague aliases first (longest names first)
  if (Array.isArray(extraAliases) && extraAliases.length) {
    const sorted = [...extraAliases].filter(p => p && p[0]).sort((a, b) => b[0].length - a[0].length);
    for (const [realVal, safeVal] of sorted) {
      out = out.replace(new RegExp(escapeRegExp(realVal), 'gi'), safeVal || 'Department Stakeholder');
    }
  }

  // Built-in staff, leadership, donor, email & dollar scrubs
  for (const [realVal, safeVal] of SCRUB_MAP_STAFF_AND_SENSITIVE) {
    out = out.replace(new RegExp(escapeRegExp(realVal), 'gi'), safeVal);
  }

  // Optional Full White-Label (institution + domains)
  if (settings.fullWhiteLabel) {
    for (const [realVal, safeVal] of SCRUB_MAP_FULL_WHITELABEL) {
      out = out.replace(new RegExp(escapeRegExp(realVal), 'gi'), safeVal);
    }
  }

  return out;
}

export function safeHtml(text, settings, extraAliases = []) {
  return escapeHtml(scrubText(text, settings, extraAliases));
}

export function scrubNumber(num, settings, fallbackDemo = 'Demo') {
  if (!settings || !settings.interviewMode) return num;
  if (typeof num === 'number') {
    if (num >= 10000) return Math.round(num * 0.85 / 100) * 100;
    if (num >= 1000) return Math.round(num * 0.9 / 10) * 10;
    return num;
  }
  return fallbackDemo;
}
