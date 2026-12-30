// State Store: LocalStorage Persistence + JSON Backup + Optional Cloudflare D1 Cloud Sync

import { WEB_PAGES, SOLO_CLEANUP_QUEUE } from '../data/ecosystemData.js';
import { MEETING_CADENCE } from '../data/orgData.js';
import { MAILCHIMP_DATA } from '../data/calendarMailData.js';
import { INITIAL_FRICTION_LOG, INITIAL_OUTREACH_ITEMS, GA4_BASELINE_STATS } from '../data/opsTemplatesData.js';

const STORAGE_KEY = 'cgibson_dar_command_state_v1';
const TOKEN_KEY = 'cgibson_dar_command_token_v1';

export function buildSeedState() {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    simDate: '2026-12-30',
    settings: {
      interviewMode: false,
      fullWhiteLabel: false,
      polishFriction: true
    },
    pages: WEB_PAGES.map(p => ({ ...p, lastUpdated: p.status === 'Healthy' ? '2026-12-15' : '2026-10-22' })),
    cleanupQueue: SOLO_CLEANUP_QUEUE.map(c => ({ ...c })),
    outreach: INITIAL_OUTREACH_ITEMS.map(o => ({ ...o })),
    meetings: MEETING_CADENCE.map(m => ({ ...m, convertedToAsync: false, lastCheckIn: '' })),
    frictionLog: INITIAL_FRICTION_LOG.map(f => ({ ...f })),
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

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildSeedState();
    const parsed = JSON.parse(raw);
    const seed = buildSeedState();
    return {
      ...seed,
      ...parsed,
      settings: { ...seed.settings, ...(parsed.settings || {}) },
      mailchimp: { ...seed.mailchimp, ...(parsed.mailchimp || {}) },
      impactBrief: { ...seed.impactBrief, ...(parsed.impactBrief || {}) }
    };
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

export function getAuthToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  } catch {
    return '';
  }
}

export function setAuthToken(token) {
  try {
    if (token) sessionStorage.setItem(TOKEN_KEY, token);
    else sessionStorage.removeItem(TOKEN_KEY);
  } catch { /* ignore */ }
}

// Verify password via Cloudflare Pages Function (/api/dar-auth), with graceful local-dev fallback
export async function verifyPasscode(passcode) {
  const clean = String(passcode || '').trim();
  if (!clean) return { ok: false, error: 'Enter your workspace passcode.' };

  try {
    const res = await fetch('/api/dar-auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passcode: clean })
    });
    if (res.status === 404 || res.status === 405) {
      throw new Error('NO_EDGE_API');
    }
    const data = await res.json();
    if (data && data.ok && data.token) {
      setAuthToken(data.token);
      return { ok: true, mode: 'cloudflare-edge' };
    }
    return { ok: false, error: (data && data.error) || 'Invalid passcode.' };
  } catch {
    // Local preview fallback (python3 -m http.server) or before env secret is configured
    const localAccepted = ['bison-ops-2027', 'dar-command', 'howard-dar'];
    if (localAccepted.includes(clean.toLowerCase())) {
      setAuthToken('local-preview-session');
      return { ok: true, mode: 'local-sandbox' };
    }
    return { ok: false, error: 'Local preview passcode is "bison-ops-2027" (or set DAR_COMMAND_PASSCODE in Cloudflare).' };
  }
}

// Optional Cloudflare D1 cloud sync (pull & push)
export async function pullCloudState() {
  const token = getAuthToken();
  if (!token || token === 'local-preview-session') return { ok: false, mode: 'local' };
  try {
    const res = await fetch('/api/dar-state', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) return { ok: false, mode: 'local' };
    const data = await res.json();
    if (data && data.ok && data.state) {
      return { ok: true, mode: data.storage || 'cloudflare-d1', state: data.state };
    }
    return { ok: true, mode: data.storage || 'cloudflare-d1', state: null };
  } catch {
    return { ok: false, mode: 'local' };
  }
}

export async function pushCloudState(state) {
  const token = getAuthToken();
  if (!token || token === 'local-preview-session') return { ok: false, mode: 'local' };
  try {
    const res = await fetch('/api/dar-state', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`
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
