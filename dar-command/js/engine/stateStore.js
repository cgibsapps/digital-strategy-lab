// State Store v3: Full Editable State + Automatic Completed Work Ledger + Dual-Role Auth + Cloudflare D1 Sync

import { WEB_PAGES, SOLO_CLEANUP_QUEUE } from '../data/ecosystemData.js';
import { DAR_TEAMS, GATEKEEPERS, MEETING_CADENCE } from '../data/orgData.js';
import { ANNUAL_CALENDAR } from '../data/calendarMailData.js';
import { INITIAL_FRICTION_LOG, INITIAL_OUTREACH_ITEMS, GA4_BASELINE_STATS } from '../data/opsTemplatesData.js';
import { INITIAL_KNOWLEDGE_NOTES } from '../data/tutorialsData.js';

const STORAGE_KEY = 'cgibson_dar_command_state_v3';
const SESSION_KEY = 'cgibson_dar_command_session_v2';

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export const INITIAL_COMPLETED_LOG = [
  {
    id: 'done-seed-1',
    refKey: 'seed-sitemap-audit',
    date: '2026-12-30',
    category: 'Strategic Audit',
    domain: 'All 3 Domains (alum / giving / dar)',
    title: 'Audited all 709 indexed Drupal URLs across 3 sitemaps & mapped cleanup backlog',
    beforeState: 'No full URL inventory existed; 16 live lorem-ipsum/test pages, 20+ duplicate slugs, 400+ expired URLs, and site-wide http:// sitemap bug went unnoticed.',
    afterOutcome: 'Cataloged every active 2026–2027 campaign page, isolated 16 solo-deletable dummy URLs, and packaged an objective OUC technical SEO ticket.',
    proactive: true,
    minsSaved: 90,
    source: 'Web Ecosystem Audit'
  },
  {
    id: 'done-seed-2',
    refKey: 'seed-visual-audit',
    date: '2026-12-30',
    category: 'Strategic Audit',
    domain: 'giving.howard.edu & alum.howard.edu',
    title: 'Completed full visual screenshot audit across core DAR web pages',
    beforeState: 'Page freshness relied on manual ad-hoc spot checks; Charter Day Early Bird ($550) Jan 1 expiration, double Sponsorship widget, and empty Stories of Support page were unflagged.',
    afterOutcome: 'Documented exact fixes per page, identified Jan 1 urgent flips ahead of deadline, and modeled Institutional Stewardship as the Q8 team-embed blueprint.',
    proactive: true,
    minsSaved: 75,
    source: 'Live Visual Audit'
  },
  {
    id: 'done-seed-3',
    refKey: 'seed-org-map',
    date: '2026-12-30',
    category: 'Governance & Directory',
    domain: 'DAR Division (7 Teams)',
    title: 'Mapped 7 DAR teams, 26+ staff roles, gatekeeper routing & Profiles.Howard.edu gaps',
    beforeState: 'No central ownership map connecting public pages to DAR units; active directors were missing from Meet the Team without a repeatable HR fix.',
    afterOutcome: 'Built editable gatekeeper directory, mapped 10 public pages for team embeds, and designed a 1-line monthly HR onboarding check-in.',
    proactive: true,
    minsSaved: 60,
    source: 'Staff & Teams'
  },
  {
    id: 'done-seed-4',
    refKey: 'seed-workbench-launch',
    date: '2026-12-30',
    category: 'Async Workflow Win',
    domain: 'Advancement Comms & Mailchimp',
    title: 'Launched DAR Digital Ops Command Workbench, 5-Stage Escalation Ladder & Jan 2027 Mailchimp QA',
    beforeState: '95% of workweek spent reactively waiting on colleagues; Mailchimp performance was never tracked and newsletters ran on 7 ad-hoc import tags.',
    afterOutcome: 'Standardized 2-minute self-serve async kits, 24w/10w/8w/4w outreach triggers, UTM-tracked Mailchimp QA, and automated date-range executive reporting.',
    proactive: true,
    minsSaved: 120,
    source: 'Digital Ops System'
  }
];

export function buildSeedState() {
  return {
    version: 3,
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
    completedLog: deepClone(INITIAL_COMPLETED_LOG),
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
    version: 3,
    settings: { ...seed.settings, ...(parsed.settings || {}) },
    tutorialCollapsed: { ...(parsed.tutorialCollapsed || {}) },
    gatekeepers: Array.isArray(parsed.gatekeepers) && parsed.gatekeepers.length ? parsed.gatekeepers : seed.gatekeepers,
    teams: Array.isArray(parsed.teams) && parsed.teams.length ? parsed.teams : seed.teams,
    knowledgeNotes: Array.isArray(parsed.knowledgeNotes) ? parsed.knowledgeNotes : seed.knowledgeNotes,
    annualCalendar: Array.isArray(parsed.annualCalendar) && parsed.annualCalendar.length ? parsed.annualCalendar : seed.annualCalendar,
    completedLog: Array.isArray(parsed.completedLog) ? parsed.completedLog : seed.completedLog,
    mailchimp: { ...seed.mailchimp, ...(parsed.mailchimp || {}) },
    impactBrief: { ...seed.impactBrief, ...(parsed.impactBrief || {}) }
  };
}

export function parseEffortMinutes(str = '') {
  const s = String(str).toLowerCase();
  const hrMatch = s.match(/(\d+(?:\.\d+)?)\s*h/);
  if (hrMatch) return Math.round(Number(hrMatch[1]) * 60);
  const minMatch = s.match(/(\d+)\s*m/);
  if (minMatch) return Number(minMatch[1]);
  return 25;
}

export function recordCompletion(state, entry) {
  if (!Array.isArray(state.completedLog)) state.completedLog = [];
  const refKey = entry.refKey || '';
  if (refKey) {
    const existing = state.completedLog.find(x => x.refKey === refKey);
    if (existing) {
      Object.assign(existing, {
        date: entry.date || state.simDate,
        title: entry.title || existing.title,
        afterOutcome: entry.afterOutcome || existing.afterOutcome
      });
      return existing;
    }
  }
  const item = {
    id: 'done-' + Date.now() + '-' + Math.floor(Math.random() * 1000),
    refKey,
    date: entry.date || state.simDate || '2026-12-30',
    category: entry.category || 'Web Page Update',
    domain: entry.domain || 'DAR Ecosystem',
    title: entry.title || 'Completed Item',
    beforeState: entry.beforeState || '',
    afterOutcome: entry.afterOutcome || '',
    proactive: entry.proactive !== undefined ? Boolean(entry.proactive) : true,
    minsSaved: Number(entry.minsSaved) || 25,
    source: entry.source || 'Workbench'
  };
  state.completedLog.unshift(item);
  return item;
}

export function removeCompletionByRef(state, refKey) {
  if (!refKey || !Array.isArray(state.completedLog)) return;
  state.completedLog = state.completedLog.filter(x => x.refKey !== refKey);
}

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
      || localStorage.getItem('cgibson_dar_command_state_v2')
      || localStorage.getItem('cgibson_dar_command_state_v1');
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
