// State Store v2: Full Editable Workspace State + Dual-Role Auth (Owner vs Interview-Locked) + Cloudflare D1 Sync

import { WEB_PAGES, SOLO_CLEANUP_QUEUE } from '../data/ecosystemData.js';
import { DAR_TEAMS, GATEKEEPERS, MEETING_CADENCE } from '../data/orgData.js';
import { ANNUAL_CALENDAR } from '../data/calendarMailData.js';
import { INITIAL_FRICTION_LOG, INITIAL_OUTREACH_ITEMS, GA4_BASELINE_STATS } from '../data/opsTemplatesData.js';
import { INITIAL_KNOWLEDGE_NOTES } from '../data/tutorialsData.js';

const STORAGE_KEY = 'cgibson_dar_command_state_v2';
const SESSION_KEY = 'cgibson_dar_command_session_v2';

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function buildSeedState() {
  return {
    version: 2,
    updatedAt: new Date().toISOString(),
    simDate: '2026-12-30',
    settings: {
      interviewMode: false,
      fullWhiteLabel: false,
      polishFriction: true
    },
    tutorialCollapsed: {},
    pages: WEB_PAGES.map(p => ({ ...p, lastUpdated: p.status === 'Healthy' ? '2026-12-15' : '2026-10-22' })),
    cleanupQueue: deepClone(SOLO_CLEANUP_QUEUE),
    outreach: deepClone(INITIAL_OUTREACH_ITEMS),
    gatekeepers: GATEKEEPERS.map(g => ({ ...g, interviewAlias: '' })),
    teams: deepClone(DAR_TEAMS),
    meetings: MEETING_CADENCE.map(m => ({ ...m, convertedToAsync: false, lastCheckIn: '' })),
    knowledgeNotes: deepClone(INITIAL_KNOWLEDGE_NOTES),
    annualCalendar: deepClone(ANNUAL_CALENDAR),
    frictionLog: deepClone(INITIAL_FRICTION_LOG),
    mailchimp: {
      nextIssueTitle: 'January 2027 — Beyond the Yard',
      targetSendDate: '2027-01-20',
      webArchiveTriggered: false,
      qaDone: {},
      campaigns: [
        { id: 'mc-2027-01', issue: 'January 2027 — Beyond the Yard', sendDate: '2027-01-20', audience: 'Alumni & Friends', openRate: '', ctr: '', topClick: 'Charter Day 2027 / Golden Reunion', webSynced: false, status: 'In Prep' }
      ]
    },
    impactBrief: {
      monthLabel: 'January 2027',
      ga4Users: GA4_BASELINE_STATS.totalUsers,
      ga4Views: GA4_BASELINE_STATS.totalViews,
      ga4Engagement: GA4_BASELINE_STATS.engagementRate,
      mailOpenRate: 34.5,
      mailCtr: 3.8,
      pagesUpdatedCount: 12,
      soloFixesCount: 16,
      asyncRequestsCount: 8,
      meetingsSavedHours: 4.5,
      headlineWin: 'Transitioned Beyond the Yard Mailchimp production cleanly, executed Jan 1 Charter Day pricing/layout fixes, and removed 16 live test/dummy URLs across all 3 domains.',
      nextMonthFocus: 'Publish 160th Charter Day keynote & 2027 honorees, refresh Your Gift At Work with FY25/FY26 metrics, and roll out biweekly 2-minute async check-ins.'
    }
  };
}

export function mergeWithSeed(parsed) {
  const seed = buildSeedState();
  if (!parsed || typeof parsed !== 'object') return seed;
  return {
    ...seed,
    ...parsed,
    settings: { ...seed.settings, ...(parsed.settings || {}) },
    tutorialCollapsed: { ...(parsed.tutorialCollapsed || {}) },
    gatekeepers: Array.isArray(parsed.gatekeepers) && parsed.gatekeepers.length ? parsed.gatekeepers : seed.gatekeepers,
    teams: Array.isArray(parsed.teams) && parsed.teams.length ? parsed.teams : seed.teams,
    knowledgeNotes: Array.isArray(parsed.knowledgeNotes) ? parsed.knowledgeNotes : seed.knowledgeNotes,
    annualCalendar: Array.isArray(parsed.annualCalendar) && parsed.annualCalendar.length ? parsed.annualCalendar : seed.annualCalendar,
    mailchimp: { ...seed.mailchimp, ...(parsed.mailchimp || {}) },
    impactBrief: { ...seed.impactBrief, ...(parsed.impactBrief || {}) }
  };
}

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('cgibson_dar_command_state_v1');
    if (!raw) return buildSeedState();
    return mergeWithSeed(JSON.parse(raw));
  } catch {
    return buildSeedState();
  }
}

export function saveLocalState(state) {
  state.updatedAt = new Date().toISOString();
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('LocalStorage write failed:', err);
  }
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && parsed.token ? parsed : null;
  } catch {
    return null;
  }
}

export function setSession(sessionObj) {
  try {
    if (sessionObj) sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionObj));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch { /* ignore */ }
}

// Dual-Passcode Auth: Both Owner Mode and Interview Mode require a valid passcode
export async function verifyPasscode(passcode, requestedMode = 'owner') {
  const clean = String(passcode || '').trim();
  if (!clean) return { ok: false, error: 'Please enter a passcode.' };

  try {
    const res = await fetch('/api/dar-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: clean, requestedMode })
    });
    if (res.status === 404 || res.status === 405) {
      throw new Error('NO_EDGE_API');
    }
    const data = await res.json();
    if (data && data.ok && data.token) {
      const role = data.role === 'owner' ? 'owner' : 'interview';
      setSession({ token: data.token, role, mode: 'cloudflare-edge' });
      return { ok: true, role, mode: 'cloudflare-edge' };
    }
    return { ok: false, error: (data && data.error) || 'Incorrect passcode.' };
  } catch {
    // Local python3 -m http.server preview fallback
    const lower = clean.toLowerCase();
    if (lower === 'bison-ops-2027' || lower === 'dar-command') {
      const role = requestedMode === 'interview' ? 'interview' : 'owner';
      setSession({ token: 'local-preview-owner', role, mode: 'local-sandbox' });
      return { ok: true, role, mode: 'local-sandbox' };
    }
    if (lower === 'demo2027' || lower === 'interview') {
      setSession({ token: 'local-preview-interview', role: 'interview', mode: 'local-sandbox' });
      return { ok: true, role: 'interview', mode: 'local-sandbox' };
    }
    return { ok: false, error: 'Incorrect passcode. Check your Owner or Interview passcode and try again.' };
  }
}

export async function pullCloudState() {
  const sess = getSession();
  if (!sess || sess.role !== 'owner' || sess.token.startsWith('local-preview')) {
    return { ok: false, mode: 'local' };
  }
  try {
    const res = await fetch('/api/dar-state', {
      headers: { Authorization: `Bearer ${sess.token}` }
    });
    if (!res.ok) return { ok: false, mode: 'local' };
    const data = await res.json();
    if (data && data.ok && data.state) {
      return { ok: true, mode: data.storage || 'cloudflare-d1', state: mergeWithSeed(data.state) };
    }
    return { ok: true, mode: data.storage || 'cloudflare-d1', state: null };
  } catch {
    return { ok: false, mode: 'local' };
  }
}

export async function pushCloudState(state) {
  const sess = getSession();
  if (!sess || sess.role !== 'owner' || sess.token.startsWith('local-preview')) {
    return { ok: false, mode: 'local' };
  }
  try {
    const res = await fetch('/api/dar-state', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${sess.token}`
      },
      body: JSON.stringify({ state })
    });
    if (!res.ok) return { ok: false, mode: 'local' };
    const data = await res.json();
    return { ok: Boolean(data && data.ok), mode: (data && data.storage) || 'cloudflare-d1' };
  } catch {
    return { ok: false, mode: 'local' };
  }
}
