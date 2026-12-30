// DAR Digital Ops Command Workbench v2 — Color-Coded Modules, Dual-Tier Passcodes, Smart Paste, Editable Org & Per-Page Tutorials

import { MISSING_CONTENT_MATRIX } from './data/ecosystemData.js';
import { LEAD_TIME_RULES, SEASONAL_PLAYBOOKS, MAILCHIMP_DATA } from './data/calendarMailData.js';
import { ESCALATION_STAGES, OUTREACH_TEMPLATES, SELF_SERVE_KITS, JD_SCORECARD, GA4_BASELINE_STATS } from './data/opsTemplatesData.js';
import { TAB_TUTORIALS } from './data/tutorialsData.js';
import { scrubText, safeHtml, escapeHtml, scrubNumber } from './engine/privacyEngine.js';
import {
  buildSeedState, loadLocalState, saveLocalState, getSession, setSession,
  verifyPasscode, pullCloudState, pushCloudState,
  recordCompletion, removeCompletionByRef, parseEffortMinutes
} from './engine/stateStore.js';
import {
  buildDailyBrief, getEscalationStatus, formatShortDate, subtractWeeks
} from './engine/dailyAdvisor.js';
import {
  COMPLETED_CATEGORIES, EXPORT_AUDIENCES,
  filterCompletedLog, computeLedgerStats, getDateRangeLabel,
  buildSummaryEmail, buildTextOrMarkdownDoc, buildCsvExport, buildStyledReportHtml
} from './engine/exportEngine.js';
import { createModalController } from './engine/modalController.js';

let state = loadLocalState();
let activeTab = 'brief';
let sessionRole = 'owner'; // 'owner' | 'interview'
let lockMode = 'owner';    // lock screen selector
let subViews = {
  ecosystem: 'all',
  outreach: 'all',
  mailchimp: 'all',
  staff: 'all',
  impact: 'all'
};
let ecoFilters = { query: '', site: 'all', status: 'all' };
let noteFilterCat = 'all';
let exportOpts = {
  startDate: '2026-12-01',
  endDate: '2027-01-31',
  category: 'all',
  query: '',
  audience: 'manager-1on1',
  includeBeforeAfter: true,
  includeFriction: true,
  includeKpis: true,
  previewTab: 'email' // 'email' | 'text' | 'html'
};
let composerDraft = {
  templateId: OUTREACH_TEMPLATES[0].id,
  contactId: '',
  pageId: '',
  topic: 'Q1 2027 Updates',
  dueDate: '2027-01-08',
  defaultAction: 'keep clean evergreen placeholder copy live until edits arrive'
};
let repurposeInput = {
  headline: 'Howard Graduates Win Public Office & $100k School of Education Gift',
  summary: 'Five Howard School of Law alumni won federal and local posts in November, while education activists donated $100,000 for graduate scholarships.',
  url: 'https://alum.howard.edu/stay-connected/news-views',
  cta: 'Read the Full Story'
};
let syncTimer = null;

// Static DOM references
const dom = {
  lockScreen: document.getElementById('lockScreen'),
  modeOwnerBtn: document.getElementById('modeOwnerBtn'),
  modeInterviewBtn: document.getElementById('modeInterviewBtn'),
  passcodeLabel: document.getElementById('passcodeLabel'),
  unlockForm: document.getElementById('unlockForm'),
  passcodeInput: document.getElementById('passcodeInput'),
  unlockSubmitBtn: document.getElementById('unlockSubmitBtn'),
  lockWhiteLabelWrap: document.getElementById('lockWhiteLabelWrap'),
  lockWhiteLabelCheckbox: document.getElementById('lockWhiteLabelCheckbox'),
  lockError: document.getElementById('lockError'),
  appShell: document.getElementById('appShell'),
  interviewBanner: document.getElementById('interviewBanner'),
  interviewRolePill: document.getElementById('interviewRolePill'),
  interviewBannerText: document.getElementById('interviewBannerText'),
  bannerWhiteLabelToggle: document.getElementById('bannerWhiteLabelToggle'),
  workspaceHeading: document.getElementById('workspaceHeading'),
  workspaceSubheading: document.getElementById('workspaceSubheading'),
  openSmartPasteBtn: document.getElementById('openSmartPasteBtn'),
  simDateInput: document.getElementById('simDateInput'),
  quickDateJump: document.getElementById('quickDateJump'),
  interviewToggleBtn: document.getElementById('interviewToggleBtn'),
  interviewToggleLabel: document.getElementById('interviewToggleLabel'),
  syncStatusPill: document.getElementById('syncStatusPill'),
  lockBtn: document.getElementById('lockBtn'),
  mainContent: document.getElementById('mainContent'),
  toast: document.getElementById('toast'),
  printBriefSheet: document.getElementById('printBriefSheet')
};

function showToast(msg) {
  dom.toast.textContent = msg;
  dom.toast.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { dom.toast.hidden = true; }, 2700);
}

async function copyText(text, label = 'Copied to clipboard') {
  try {
    await navigator.clipboard.writeText(text);
    showToast(label);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    ta.remove();
    showToast(label);
  }
}

function downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function getExtraAliases() {
  const aliases = [];
  for (const g of (state.gatekeepers || [])) {
    if (g.interviewAlias && g.name) {
      aliases.push([g.name, g.interviewAlias]);
      if (g.email) aliases.push([g.email, 'stakeholder@university-demo.edu']);
    }
  }
  return aliases;
}

function cleanText(val) {
  return scrubText(val, state.settings, getExtraAliases());
}

function cleanHtml(val) {
  return safeHtml(val, state.settings, getExtraAliases());
}

function persistState() {
  if (sessionRole !== 'owner') {
    dom.syncStatusPill.textContent = 'Demo Sandbox';
    dom.syncStatusPill.className = 'pill pill-amber';
    return;
  }
  saveLocalState(state);
  dom.syncStatusPill.textContent = 'Local Saved';
  dom.syncStatusPill.className = 'pill pill-green';
  clearTimeout(syncTimer);
  syncTimer = setTimeout(async () => {
    const res = await pushCloudState(state);
    if (res.ok && res.mode !== 'local' && res.mode !== 'local-only') {
      dom.syncStatusPill.textContent = 'Cloud Synced';
      dom.syncStatusPill.className = 'pill pill-navy';
    }
  }, 900);
}

const modals = createModalController({
  getState: () => state,
  persistAndRender: () => { persistState(); renderActiveTab(); },
  showToast,
  setActiveTab: (t) => { activeTab = t; }
});

function findGatekeeper(id) {
  return (state.gatekeepers || []).find(g => g.id === id) || (state.gatekeepers || [])[0] || { id: '', name: 'Colleague', email: '', role: '' };
}

function findPage(id) {
  return (state.pages || []).find(p => p.id === id) || null;
}

function statusPillClass(status) {
  const s = String(status || '').toLowerCase();
  if (s.includes('urgent') || s.includes('blocked')) return 'pill-crimson';
  if (s.includes('needs') || s.includes('nudges') || s.includes('waiting')) return 'pill-amber';
  if (s.includes('healthy') || s.includes('fast') || s.includes('received') || s.includes('published') || s.includes('done') || s.includes('sent')) return 'pill-green';
  if (s.includes('watch') || s.includes('proposed') || s.includes('planned')) return 'pill-blue';
  return 'pill-neutral';
}

function renderTutorialBanner(tabId) {
  const tut = TAB_TUTORIALS[tabId];
  if (!tut) return '';
  const isOpen = !state.tutorialCollapsed?.[tabId];
  return `
    <details class="tab-tutorial" data-tutorial-tab="${tabId}" ${isOpen ? 'open' : ''}>
      <summary class="tab-tutorial-head">
        <span class="tab-tutorial-title">
          <span class="tut-badge">? Page Guide</span>
          <span>${escapeHtml(tut.title)}</span>
        </span>
        <span class="small mono" style="color:var(--tab-accent);font-weight:700;">${isOpen ? 'Click to Collapse −' : 'Click to Expand +'}</span>
      </summary>
      <div class="tab-tutorial-body">
        <p style="margin-bottom:8px;"><strong>What this page is for:</strong> ${cleanHtml(tut.purpose)}</p>
        <div class="tut-grid">
          <div class="tut-legend">
            <div class="mono-label">COLOR KEY — WHAT EACH SECTION DOES</div>
            ${tut.sections.map(sec => `
              <div class="tut-legend-item">
                <span class="tut-swatch" style="background:${sec.color};"></span>
                <div><strong>${escapeHtml(sec.name)}:</strong> <span class="soft">${cleanHtml(sec.desc)}</span></div>
              </div>
            `).join('')}
          </div>
          <div class="tut-steps">
            <div class="mono-label">QUICK 3-STEP ROUTINE</div>
            <ol>
              ${tut.steps.map(step => `<li>${cleanHtml(step)}</li>`).join('')}
            </ol>
          </div>
        </div>
      </div>
    </details>
  `;
}

function renderSubViewBar(tabId, options, rightBtnHtml = '') {
  const cur = subViews[tabId] || 'all';
  return `
    <div class="subtab-bar">
      <div class="subtab-pills" role="tablist" aria-label="Filter sections on this page">
        ${options.map(opt => `
          <button type="button" class="subtab-pill ${cur === opt.id ? 'is-active' : ''}" data-subview="${tabId}|${opt.id}">${escapeHtml(opt.label)}</button>
        `).join('')}
      </div>
      ${rightBtnHtml ? `<div class="action-row">${rightBtnHtml}</div>` : ''}
    </div>
  `;
}

function buildComposerPreview() {
  const tpl = OUTREACH_TEMPLATES.find(t => t.id === composerDraft.templateId) || OUTREACH_TEMPLATES[0];
  const gk = findGatekeeper(composerDraft.contactId);
  const pg = findPage(composerDraft.pageId);
  const rawFirst = (gk.name || 'there').split(' ')[0].replace(/[^a-zA-Z]/g, '') || 'there';

  const replaceVars = (str) => str
    .replace(/\{\{firstName\}\}/g, rawFirst)
    .replace(/\{\{topic\}\}/g, composerDraft.topic || 'Upcoming Update')
    .replace(/\{\{pageName\}\}/g, pg ? pg.title : 'our DAR website page')
    .replace(/\{\{pageUrl\}\}/g, pg ? pg.url : 'https://dar.howard.edu/')
    .replace(/\{\{dueDate\}\}/g, formatShortDate(composerDraft.dueDate || '2027-01-08'))
    .replace(/\{\{defaultAction\}\}/g, composerDraft.defaultAction || 'keep our clean default update live');

  const rawSubject = replaceVars(tpl.subject);
  const rawBody = replaceVars(tpl.body);

  return {
    to: cleanText(gk.email),
    contactName: cleanText(gk.name),
    subject: cleanText(rawSubject),
    body: cleanText(rawBody),
    teamsText: cleanText(`Hi ${rawFirst} — quick async ping about ${composerDraft.topic || 'our page update'} (${pg ? pg.title : 'DAR Web'}): ${rawBody.split('\n\n').slice(1, 3).join(' ')}`)
  };
}

function makeMailtoHref(to, subject, body, cc = '') {
  const params = new URLSearchParams();
  if (cc) params.set('cc', cc);
  params.set('subject', subject);
  params.set('body', body);
  return `mailto:${encodeURIComponent(to)}?${params.toString().replace(/\+/g, '%20')}`;
}

function updateTopChrome() {
  // Force interview mode ON if logged in with interview passcode
  if (sessionRole === 'interview') {
    state.settings.interviewMode = true;
  }

  const im = state.settings.interviewMode;
  const wl = state.settings.fullWhiteLabel;

  dom.appShell.dataset.tabTheme = activeTab;
  dom.interviewBanner.hidden = !im;
  dom.bannerWhiteLabelToggle.checked = wl;
  dom.interviewRolePill.textContent = sessionRole === 'interview' ? 'INTERVIEW SESSION (LOCKED)' : 'INTERVIEW MODE ACTIVE';
  dom.interviewBannerText.textContent = wl
    ? 'Full White-Label Mode ON: Institution, domains, staff names, donor details, and internal notes are anonymized.'
    : 'Interview Mode ON: Staff names, emails, donor details, and sensitive figures are scrubbed live.';

  dom.interviewToggleBtn.classList.toggle('is-on', im);
  dom.interviewToggleBtn.setAttribute('aria-pressed', im ? 'true' : 'false');
  dom.interviewToggleBtn.disabled = sessionRole === 'interview';
  dom.interviewToggleLabel.textContent = sessionRole === 'interview'
    ? 'Interview Locked'
    : (im ? 'Interview Mode: ON' : 'Interview Mode: OFF');

  dom.workspaceHeading.textContent = cleanText('DAR Digital Ops Command');
  dom.workspaceSubheading.textContent = cleanText('alum.howard.edu • giving.howard.edu • dar.howard.edu • Mailchimp');
  dom.simDateInput.value = state.simDate;

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.tab === activeTab);
  });
}

// =========================================================================
// TAB 1: 9:00 AM BRIEF
// =========================================================================
function renderBriefTab() {
  const brief = buildDailyBrief(state);
  const nudges = state.outreach
    .map(item => ({ item, esc: getEscalationStatus(item, state.simDate) }))
    .filter(x => x.item.status === 'Waiting')
    .sort((a, b) => b.esc.elapsedDays - a.esc.elapsedDays);

  const dueNudges = nudges.filter(x => x.esc.actionDueNow);
  const qaCompleted = Object.values(state.mailchimp.qaDone).filter(Boolean).length;
  const qaTotal = MAILCHIMP_DATA.preflightChecklist.length;
  const soloDoneCount = state.cleanupQueue.filter(c => c.done).length;
  const asyncMeetings = state.meetings.filter(m => m.convertedToAsync).length;

  const simMonth = Number(state.simDate.split('-')[1]);
  const simDay = Number(state.simDate.split('-')[2]);
  const showEarlyBirdAlert = (simMonth === 12 && simDay >= 25) || (simMonth === 1 && simDay <= 5);

  return `
    ${renderTutorialBanner('brief')}
    <div class="stack">
      ${showEarlyBirdAlert ? `
        <div class="alert-strip">
          <div>
            <strong>IMMEDIATE ACTION (${formatShortDate(state.simDate)}): Charter Day Early Bird Price Flip &amp; Layout Glitch</strong>
            <div class="small soft">${cleanHtml('Early Bird ($550) copy on /CharterDay and /CharterDayDinner expires Dec 31, 2026 and switches to $750 on Jan 1. Also remove the duplicated Sponsorship block, 2024 100th Dinner graphic, and 20000 zip typo.')}</div>
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-primary btn-sm" data-nav="ecosystem">Open Fix Checklist</button>
            <button type="button" class="btn btn-secondary btn-sm" data-quick-draft="tpl-signoff|gk-maria|pg-cd-dinner">Draft FYI to ${cleanHtml('Maria Martineau')}</button>
          </div>
        </div>
      ` : ''}

      <!-- 4 Color-Coded Telemetry Cards -->
      <div class="grid-4">
        <div class="stat-card" style="--s-accent:var(--crimson);">
          <div class="stat-label">Follow-Up Nudges Due</div>
          <div class="stat-val">${dueNudges.length} <span class="small muted">/ ${nudges.length} open</span></div>
          <div class="stat-sub">Auto-tracked on Day 2 → 4 → 8 → 12 ladder</div>
        </div>
        <div class="stat-card" style="--s-accent:var(--forest);">
          <div class="stat-label">Active Season Window</div>
          <div class="stat-val" style="font-size:21px;">${cleanHtml(brief.monthObj.window)}</div>
          <div class="stat-sub"><span class="pill ${brief.monthObj.isDowntime ? 'pill-green' : 'pill-navy'}">${cleanHtml(brief.monthObj.seasonType)}</span></div>
        </div>
        <div class="stat-card" style="--s-accent:var(--plum);">
          <div class="stat-label">Next Mailchimp Send</div>
          <div class="stat-val">${brief.mailDaysLeft >= 0 ? `${brief.mailDaysLeft}d` : 'Due'}</div>
          <div class="stat-sub">${cleanHtml(state.mailchimp.nextIssueTitle)} &bull; QA ${qaCompleted}/${qaTotal}</div>
        </div>
        <div class="stat-card" style="--s-accent:var(--teal);">
          <div class="stat-label">Completed Ledger &amp; ROI</div>
          <div class="stat-val">${(state.completedLog || []).length} <span class="small muted">wins</span></div>
          <div class="stat-sub">${computeLedgerStats(state.completedLog || []).proactivePct}% proactive &bull; ~${computeLedgerStats(state.completedLog || []).hoursSaved}h reclaimed &bull; <button type="button" class="btn btn-ghost btn-sm" style="padding:1px 6px;font-size:11px;" data-nav="impact">Export &rarr;</button></div>
        </div>
      </div>

      <div class="grid-2">
        <section class="card accent-crimson">
          <div class="card-header">
            <div>
              <div class="card-kicker">Module 1 of 5 &bull; Red Queue</div>
              <h2 class="card-title">Outreach &amp; Follow-Up Nudges Due</h2>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="outreach">Manage All &rarr;</button>
          </div>
          <div class="card-body">
            <div class="item-list">
              ${nudges.slice(0, 5).map(({ item, esc }) => {
                const gk = findGatekeeper(item.contactId);
                return `
                  <div class="list-row">
                    <div class="list-row-top">
                      <strong>${cleanHtml(item.title)}</strong>
                      <span class="pill pill-${esc.color}">${escapeHtml(esc.stageLabel)}</span>
                    </div>
                    <div class="small muted">
                      To: <strong>${cleanHtml(gk.name)}</strong> &bull; Sent ${formatShortDate(item.sentDate)} (${esc.elapsedDays}d ago) &bull; ${escapeHtml(esc.nextBumpText)}
                    </div>
                    <div class="action-row">
                      <button type="button" class="btn btn-primary btn-sm" data-quick-draft="${esc.recommendedTemplateId || 'tpl-nudge-gentle'}|${item.contactId}|${item.pageId || ''}|${escapeHtml(item.title)}">Draft ${esc.elapsedDays >= 8 ? 'Day-8 Firm' : 'Bump'}</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-mark-outreach="${item.id}|Received">Mark Received</button>
                    </div>
                  </div>
                `;
              }).join('') || '<p class="muted">Zero overdue follow-ups. Everything waiting on colleagues is cleared.</p>'}
            </div>
          </div>
        </section>

        <section class="card accent-green">
          <div class="card-header">
            <div>
              <div class="card-kicker">Module 2 of 5 &bull; ${cleanHtml(brief.activePlaybook.title)}</div>
              <h2 class="card-title">Daily Page Suggestions</h2>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="calendar">Playbooks &rarr;</button>
          </div>
          <div class="card-body">
            <p class="small soft">${cleanHtml(brief.monthObj.dailyFocus)}</p>
            <div class="item-list">
              ${brief.suggestions.map(sug => `
                <div class="list-row">
                  <div class="list-row-top">
                    <strong>${cleanHtml(sug.pageTitle)}</strong>
                    <span class="pill ${sug.priority === 'URGENT' ? 'pill-crimson' : sug.priority === 'SOLO WIN' ? 'pill-green' : 'pill-navy'}">${escapeHtml(sug.priority)}</span>
                  </div>
                  <div class="small muted"><strong>Why now:</strong> ${cleanHtml(sug.why)}</div>
                  <div class="small"><strong>Do today:</strong> ${cleanHtml(sug.action)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      </div>

      <div class="grid-3">
        <section class="card accent-plum">
          <div class="card-header">
            <div>
              <div class="card-kicker">Module 3 of 5 &bull; Email</div>
              <h2 class="card-title">Mailchimp Countdown</h2>
            </div>
            <span class="pill pill-plum">${brief.mailDaysLeft >= 0 ? `T-${brief.mailDaysLeft} Days` : 'Send Window'}</span>
          </div>
          <div class="card-body">
            <p class="small"><strong>Next Issue:</strong> ${cleanHtml(state.mailchimp.nextIssueTitle)} (${formatShortDate(state.mailchimp.targetSendDate)})</p>
            <p class="small muted">Pre-flight QA: <strong>${qaCompleted} of ${qaTotal}</strong> checks complete. Web archive synced: <strong>${state.mailchimp.webArchiveTriggered ? 'Yes' : 'Pending'}</strong>.</p>
            <div class="list-row" style="margin-bottom:10px;background:var(--surface-alt);">
              <div class="small"><strong>January Quick Win:</strong> ${cleanHtml('Verify CRM/CSV sync with Crystal Page & replace 7 raw import tags with clean segments so you report Open Rate + CTR for the first time.')}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-nav="mailchimp">Open Mailchimp Studio &rarr;</button>
          </div>
        </section>

        <section class="card accent-amber">
          <div class="card-header">
            <div>
              <div class="card-kicker">Module 4 of 5 &bull; Radar</div>
              <h2 class="card-title">Lead-Time Triggers &amp; Blockers</h2>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" data-nav="impact">Friction Log &rarr;</button>
          </div>
          <div class="card-body">
            <div class="item-list">
              ${brief.outreachTriggers.length ? brief.outreachTriggers.map(tr => `
                <div class="list-row">
                  <div class="list-row-top">
                    <strong class="small">${cleanHtml(tr.title)}</strong>
                    <span class="pill pill-amber">${tr.leadWeeks}w lead</span>
                  </div>
                  <div class="small muted">Target: ${formatShortDate(tr.date)} &bull; First reach-out: ${formatShortDate(tr.firstReachOut)}</div>
                </div>
              `).join('') : `<div class="list-row"><div class="small muted">No new 24-week/8-week outreach windows opening this week. Use quiet hours to clear the Solo Cleanup Queue.</div></div>`}
              <div class="list-row">
                <div class="list-row-top">
                  <strong class="small">Active Logged Blockers</strong>
                  <span class="pill pill-crimson">${state.frictionLog.length} tracked</span>
                </div>
                <div class="small muted">${cleanHtml(state.frictionLog[0]?.title || '')}</div>
              </div>
            </div>
          </div>
        </section>

        <section class="card accent-navy">
          <div class="card-header">
            <div>
              <div class="card-kicker">Module 5 of 5 &bull; Quick Actions</div>
              <h2 class="card-title">1-Click Colleague Launchers</h2>
            </div>
          </div>
          <div class="card-body">
            <div class="item-list">
              <button type="button" class="btn btn-accent" data-open-smart="outreach">+ Smart-Paste a Wrike / Email Request</button>
              <button type="button" class="btn btn-secondary" data-quick-draft="tpl-event|gk-bilal-timea|pg-alum-events|Q1 Alumni Events">Draft: Request Alumni Events</button>
              <button type="button" class="btn btn-secondary" data-quick-draft="tpl-stats|gk-crystal|pg-giving-ygaw|Your Gift At Work Stats">Draft: Request 2025/26 Giving Stats</button>
              <button type="button" class="btn btn-secondary" data-quick-draft="tpl-newsletter|gk-kortnee|pg-alum-bty|January 2027 Issue">Draft: Beyond the Yard Content Call</button>
              <button type="button" class="btn btn-primary" data-nav="impact">Generate 1-Page Impact Brief</button>
            </div>
          </div>
        </section>
      </div>
    </div>
  `;
}

// =========================================================================
// TAB 2: WEB ECOSYSTEM, Q8 TEAM EMBEDS, Q11 CLEANUP QUEUE & Q12 GAPS
// =========================================================================
function renderEcosystemTab() {
  const view = subViews.ecosystem || 'all';
  const filtered = state.pages.filter(p => {
    const q = ecoFilters.query.toLowerCase();
    const textMatch = !q || cleanText(`${p.title} ${p.url} ${p.whyUpdate} ${p.suggestedUpdate} ${p.embedTarget}`).toLowerCase().includes(q);
    const siteMatch = ecoFilters.site === 'all' || p.site === ecoFilters.site;
    const statusMatch = ecoFilters.status === 'all' || p.status === ecoFilters.status;
    return textMatch && siteMatch && statusMatch;
  });

  const subBar = renderSubViewBar('ecosystem', [
    { id: 'all', label: 'All 3 Sections' },
    { id: 'pages', label: `1. Page Playbook (${state.pages.length})` },
    { id: 'cleanup', label: `2. Solo Cleanup (${state.cleanupQueue.filter(c => !c.done).length} left)` },
    { id: 'gaps', label: `3. Missing Content (${MISSING_CONTENT_MATRIX.length})` }
  ], `
    <button type="button" class="btn btn-primary btn-sm" data-open-smart="page">+ Add Web Page</button>
    <button type="button" class="btn btn-secondary btn-sm" data-open-smart="cleanup">+ Add Solo Fix</button>
  `);

  return `
    ${renderTutorialBanner('ecosystem')}
    ${subBar}
    <div class="stack">
      ${(view === 'all' || view === 'pages') ? `
        <section class="card accent-green">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 1 of 3 &bull; Audited Across 709 Sitemap URLs + Live Screenshots</div>
              <h2 class="card-title">DAR Web Ecosystem &amp; Page Update Playbook</h2>
            </div>
            <div class="action-row">
              <span class="pill pill-crimson">${state.pages.filter(p => p.status === 'Urgent Fix').length} Urgent</span>
              <span class="pill pill-amber">${state.pages.filter(p => p.status === 'Needs Update').length} Needs Update</span>
              <span class="pill pill-green">${state.pages.filter(p => p.embedDone).length}/${state.pages.length} Team-Embedded</span>
            </div>
          </div>
          <div class="card-body">
            <div class="filter-row">
              <input id="ecoSearchInput" type="search" class="text-input" placeholder="Search pages, issues, teams..." value="${escapeHtml(ecoFilters.query)}">
              <select id="ecoSiteFilter" class="select-input">
                <option value="all" ${ecoFilters.site === 'all' ? 'selected' : ''}>All 3 Domains</option>
                <option value="alum" ${ecoFilters.site === 'alum' ? 'selected' : ''}>${cleanHtml('alum.howard.edu')}</option>
                <option value="giving" ${ecoFilters.site === 'giving' ? 'selected' : ''}>${cleanHtml('giving.howard.edu')}</option>
                <option value="dar" ${ecoFilters.site === 'dar' ? 'selected' : ''}>${cleanHtml('dar.howard.edu')}</option>
              </select>
              <select id="ecoStatusFilter" class="select-input">
                <option value="all" ${ecoFilters.status === 'all' ? 'selected' : ''}>All Health States</option>
                <option value="Urgent Fix" ${ecoFilters.status === 'Urgent Fix' ? 'selected' : ''}>Urgent Fix</option>
                <option value="Needs Update" ${ecoFilters.status === 'Needs Update' ? 'selected' : ''}>Needs Update</option>
                <option value="Watch" ${ecoFilters.status === 'Watch' ? 'selected' : ''}>Watch</option>
                <option value="Healthy" ${ecoFilters.status === 'Healthy' ? 'selected' : ''}>Healthy</option>
              </select>
            </div>

            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Page &amp; Domain</th>
                    <th>Health &amp; Cadence</th>
                    <th>Why Update &amp; Suggested Refresh</th>
                    <th>Team Contact Embed (Q8)</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${filtered.map(p => {
                    const gk = findGatekeeper(p.contactId);
                    return `
                      <tr>
                        <td style="min-width:195px;">
                          <strong>${cleanHtml(p.title)}</strong><br>
                          <span class="mono small muted">${cleanHtml(p.url.replace('https://', ''))}</span><br>
                          <span class="pill pill-neutral" style="margin-top:4px;">${escapeHtml(p.category)}</span>
                        </td>
                        <td style="min-width:135px;">
                          <span class="pill ${statusPillClass(p.status)}">${escapeHtml(p.status)}</span>
                          <div class="small muted" style="margin-top:6px;">Freq: ${escapeHtml(p.frequency)}</div>
                          <div class="small muted">Lead: <strong>${p.leadWeeks} wks</strong></div>
                          <div class="small muted">Logged: ${formatShortDate(p.lastUpdated)}</div>
                        </td>
                        <td style="min-width:270px;">
                          <div class="small"><strong>State:</strong> ${cleanHtml(p.whyUpdate)}</div>
                          <div class="small soft" style="margin-top:5px;"><strong>Next move:</strong> ${cleanHtml(p.suggestedUpdate)}</div>
                        </td>
                        <td style="min-width:165px;">
                          <div class="small"><strong>${cleanHtml(p.embedTarget)}</strong></div>
                          <div class="small muted" style="margin-top:4px;">Owner: ${cleanHtml(gk.name)}</div>
                          <label class="small" style="display:inline-flex;align-items:center;gap:5px;margin-top:6px;cursor:pointer;">
                            <input type="checkbox" data-toggle-embed="${p.id}" ${p.embedDone ? 'checked' : ''}>
                            <span>Team block live</span>
                          </label>
                        </td>
                        <td style="min-width:140px;">
                          <div class="stack" style="gap:6px;">
                            <button type="button" class="btn btn-primary btn-sm" data-quick-draft="tpl-event|${p.contactId}|${p.id}|${escapeHtml(p.title)}">Draft Outreach</button>
                            <button type="button" class="btn btn-secondary btn-sm" data-mark-page-healthy="${p.id}">Mark Updated</button>
                            <button type="button" class="btn btn-ghost btn-sm" data-edit-page="${p.id}">Edit Page</button>
                          </div>
                        </td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ` : ''}

      <div class="${view === 'all' ? 'grid-2' : 'stack'}">
        ${(view === 'all' || view === 'cleanup') ? `
          <section class="card accent-navy">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 2 of 3 &bull; Zero-Waiting Solo Wins</div>
                <h2 class="card-title">Independent Solo Cleanup &amp; SEO Queue</h2>
              </div>
              <span class="pill pill-green">${state.cleanupQueue.filter(c => c.done).length}/${state.cleanupQueue.length} Done</span>
            </div>
            <div class="card-body">
              <div class="item-list">
                ${state.cleanupQueue.map(c => `
                  <label class="check-item ${c.done ? 'is-done' : ''}">
                    <input type="checkbox" data-toggle-cleanup="${c.id}" ${c.done ? 'checked' : ''}>
                    <div>
                      <div class="action-row" style="margin-bottom:3px;">
                        <strong>${cleanHtml(c.title)}</strong>
                        <span class="pill pill-navy">${escapeHtml(c.count)}</span>
                        <span class="pill pill-neutral">${escapeHtml(c.effort)}</span>
                      </div>
                      <div class="small muted">${cleanHtml(c.detail)}</div>
                    </div>
                  </label>
                `).join('')}
              </div>
            </div>
          </section>
        ` : ''}

        ${(view === 'all' || view === 'gaps') ? `
          <section class="card accent-amber">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 3 of 3 &bull; Strategic Content Gaps</div>
                <h2 class="card-title">Missing Content Visitors Expect</h2>
              </div>
            </div>
            <div class="card-body">
              <div class="item-list">
                ${MISSING_CONTENT_MATRIX.map(m => `
                  <div class="list-row">
                    <div class="list-row-top">
                      <strong>${cleanHtml(m.gap)}</strong>
                      <span class="pill pill-amber">${escapeHtml(m.site.toUpperCase())}</span>
                    </div>
                    <div class="small muted">${cleanHtml(m.visitorExpectation)}</div>
                    <div class="small"><strong>How to fill:</strong> ${cleanHtml(m.howToFill)} <span class="muted">(${cleanHtml(m.owner)})</span></div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        ` : ''}
      </div>
    </div>
  `;
}

// =========================================================================
// TAB 3: OUTREACH, ESCALATION LADDER & SELF-SERVE ASYNC KITS
// =========================================================================
function renderOutreachTab() {
  const view = subViews.outreach || 'all';
  if (!composerDraft.contactId && state.gatekeepers.length) {
    composerDraft.contactId = state.gatekeepers[0].id;
  }
  const preview = buildComposerPreview();
  const mailtoUrl = makeMailtoHref(preview.to, preview.subject, preview.body);

  const subBar = renderSubViewBar('outreach', [
    { id: 'all', label: 'All Sections' },
    { id: 'work', label: `1. Composer & Active Tracker (${state.outreach.length})` },
    { id: 'kits', label: '2. Self-Serve Async Kits (4)' }
  ], `<button type="button" class="btn btn-accent btn-sm" data-open-smart="outreach">+ Smart-Paste New Request</button>`);

  const stepColors = ['#0F6B75', '#235B96', '#B45309', '#C2410C', '#B02A37'];

  return `
    ${renderTutorialBanner('outreach')}
    ${subBar}
    <div class="stack">
      ${(view === 'all' || view === 'work') ? `
        <section class="card accent-terracotta">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 1 of 4 &bull; Workplace-Calibrated Tone Ladder</div>
              <h2 class="card-title">5-Stage Async Follow-Up Ladder</h2>
            </div>
          </div>
          <div class="card-body">
            <div class="ladder-grid">
              ${ESCALATION_STAGES.map((st, idx) => `
                <div class="ladder-step" style="--step-c:${stepColors[idx] || '#0B2D52'};">
                  <span class="pill pill-${st.color}" style="margin-bottom:6px;">Day ${st.day}</span>
                  <strong>${escapeHtml(st.label.replace(/^Day \d+ — /, ''))}</strong>
                  <div class="small muted">${escapeHtml(st.hint)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>

        <div class="grid-2">
          <section class="card accent-navy">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 2 of 4 &bull; Outlook &amp; Teams Launcher</div>
                <h2 class="card-title">1-Click Colleague Request Composer</h2>
              </div>
            </div>
            <div class="card-body">
              <div class="stack" style="gap:11px;">
                <div>
                  <label class="field-label" for="tplSelect">Request Template</label>
                  <select id="tplSelect" class="select-input">
                    ${OUTREACH_TEMPLATES.map(t => `<option value="${t.id}" ${t.id === composerDraft.templateId ? 'selected' : ''}>${cleanHtml(t.name)}</option>`).join('')}
                  </select>
                </div>
                <div class="grid-2" style="gap:10px;">
                  <div>
                    <label class="field-label" for="gkSelect">Recipient</label>
                    <select id="gkSelect" class="select-input">
                      ${state.gatekeepers.map(g => `<option value="${g.id}" ${g.id === composerDraft.contactId ? 'selected' : ''}>${cleanHtml(g.name)}</option>`).join('')}
                    </select>
                  </div>
                  <div>
                    <label class="field-label" for="pageSelect">Related Page (Optional)</label>
                    <select id="pageSelect" class="select-input">
                      <option value="">General / Multiple Pages</option>
                      ${state.pages.map(p => `<option value="${p.id}" ${p.id === composerDraft.pageId ? 'selected' : ''}>${cleanHtml(p.title)}</option>`).join('')}
                    </select>
                  </div>
                </div>
                <div class="grid-2" style="gap:10px;">
                  <div>
                    <label class="field-label" for="topicInput">Topic / Campaign Name</label>
                    <input id="topicInput" type="text" class="text-input" value="${escapeHtml(composerDraft.topic)}">
                  </div>
                  <div>
                    <label class="field-label" for="dueInput">Target Reply / Publish Date</label>
                    <input id="dueInput" type="date" class="text-input" value="${escapeHtml(composerDraft.dueDate)}">
                  </div>
                </div>
                <div>
                  <label class="field-label" for="defaultActionInput">Default Action (Used on Day-8 Firm Notice)</label>
                  <input id="defaultActionInput" type="text" class="text-input" value="${escapeHtml(composerDraft.defaultAction)}">
                </div>
                <div class="output-box" id="composerPreviewBox">TO: ${escapeHtml(preview.to)}
SUBJECT: ${escapeHtml(preview.subject)}

${escapeHtml(preview.body)}</div>
                <div class="action-row">
                  <a class="btn btn-primary" href="${escapeHtml(mailtoUrl)}">Open in Outlook (mailto)</a>
                  <button type="button" class="btn btn-secondary" id="copyEmailBtn">Copy Email</button>
                  <button type="button" class="btn btn-secondary" id="copyTeamsBtn">Copy Teams Ping</button>
                  <button type="button" class="btn btn-accent" id="logSentBtn">+ Log Sent &amp; Start Clock</button>
                </div>
              </div>
            </div>
          </section>

          <section class="card accent-crimson">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 3 of 4 &bull; Automatic Day-2 / 4 / 8 / 12 Radar</div>
                <h2 class="card-title">Active Colleague Requests (${state.outreach.length})</h2>
              </div>
            </div>
            <div class="card-body">
              <div class="item-list">
                ${state.outreach.map(item => {
                  const gk = findGatekeeper(item.contactId);
                  const esc = getEscalationStatus(item, state.simDate);
                  return `
                    <div class="list-row ${item.status !== 'Waiting' ? 'is-done' : ''}">
                      <div class="list-row-top">
                        <strong>${cleanHtml(item.title)}</strong>
                        <span class="pill pill-${esc.color}">${escapeHtml(esc.stageLabel)}</span>
                      </div>
                      <div class="small muted">
                        <strong>${cleanHtml(gk.name)}</strong> (${escapeHtml(item.channel)}) &bull; Sent ${formatShortDate(item.sentDate)} &bull; Due ${formatShortDate(item.dueDate)}
                      </div>
                      <div class="small soft">${cleanHtml(item.notes)}</div>
                      <div class="action-row">
                        ${item.status === 'Waiting' ? `
                          <button type="button" class="btn btn-primary btn-sm" data-quick-draft="${esc.recommendedTemplateId || 'tpl-nudge-gentle'}|${item.contactId}|${item.pageId || ''}|${escapeHtml(item.title)}">Draft Next Nudge</button>
                          <button type="button" class="btn btn-secondary btn-sm" data-mark-outreach="${item.id}|Received">Mark Received</button>
                          <button type="button" class="btn btn-ghost btn-sm" data-reset-clock="${item.id}">Reset Clock</button>
                        ` : `
                          <button type="button" class="btn btn-ghost btn-sm" data-mark-outreach="${item.id}|Waiting">Re-Open</button>
                        `}
                        <button type="button" class="btn btn-danger btn-sm" data-delete-outreach="${item.id}">Remove</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
            </div>
          </section>
        </div>
      ` : ''}

      ${(view === 'all' || view === 'kits') ? `
        <section class="card accent-green">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 4 of 4 &bull; Replaces Unnecessary Meetings</div>
              <h2 class="card-title">Self-Serve 2-Minute Content Submission Kits</h2>
            </div>
          </div>
          <div class="card-body">
            <div class="grid-2">
              ${SELF_SERVE_KITS.map(kit => `
                <div class="list-row">
                  <div class="list-row-top">
                    <strong>${cleanHtml(kit.title)}</strong>
                    <button type="button" class="btn btn-secondary btn-sm" data-copy-kit="${kit.id}">Copy Kit</button>
                  </div>
                  <div class="small muted">For: ${cleanHtml(kit.forWho)}</div>
                  <div class="output-box" style="font-size:11.5px;">${cleanHtml(kit.copyText)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      ` : ''}
    </div>
  `;
}

// =========================================================================
// TAB 4: MAILCHIMP & EMAIL STUDIO
// =========================================================================
function renderMailchimpTab() {
  const view = subViews.mailchimp || 'all';
  const qaDoneCount = Object.values(state.mailchimp.qaDone).filter(Boolean).length;

  const utmSlug = (repurposeInput.headline || 'story').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 28);
  const utmUrl = `${repurposeInput.url}${repurposeInput.url.includes('?') ? '&' : '?'}utm_source=mailchimp&utm_medium=email&utm_campaign=bty_${utmSlug}`;
  const repurposedPromo = `DRUPAL PROMO CARD:\nTitle: ${repurposeInput.headline}\nBody: ${repurposeInput.summary}\nButton: ${repurposeInput.cta} -> ${repurposeInput.url}\n\nMAILCHIMP FEATURE BLURB (WITH UTM TRACKING):\nHeadline: ${repurposeInput.headline}\nCopy: ${repurposeInput.summary}\nCTA Button: ${repurposeInput.cta} -> ${utmUrl}\n\nALUMNI EVENTS / NEWS SIDEBAR SNIPPET:\n• ${repurposeInput.headline} — ${repurposeInput.summary.split('.')[0]}. [${repurposeInput.cta}]`;

  const subBar = renderSubViewBar('mailchimp', [
    { id: 'all', label: 'All 4 Sections' },
    { id: 'send', label: `1. Active Send & QA (${qaDoneCount}/${MAILCHIMP_DATA.preflightChecklist.length})` },
    { id: 'tags', label: `2. Tag Cleanup & Campaign Log (${state.mailchimp.campaigns.length})` },
    { id: 'strategy', label: '3. Pitches & Repurposer' }
  ], `<button type="button" class="btn btn-primary btn-sm" data-open-smart="mailchimp">+ Add Mailchimp Send</button>`);

  return `
    ${renderTutorialBanner('mailchimp')}
    ${subBar}
    <div class="stack">
      ${(view === 'all' || view === 'send') ? `
        <section class="card accent-plum">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 1 of 4 &bull; Unified Web + Email Calendar</div>
              <h2 class="card-title">Active Mailchimp Send &amp; 8-Point Pre-Flight QA</h2>
            </div>
            <span class="pill ${state.mailchimp.webArchiveTriggered ? 'pill-green' : 'pill-amber'}">
              ${state.mailchimp.webArchiveTriggered ? 'Web Archive Synced' : 'Web Archive Pending Send'}
            </span>
          </div>
          <div class="card-body">
            <div class="grid-3" style="margin-bottom:16px;">
              <div>
                <label class="field-label" for="mcIssueInput">Active Newsletter / Campaign</label>
                <input id="mcIssueInput" type="text" class="text-input" value="${escapeHtml(state.mailchimp.nextIssueTitle)}">
              </div>
              <div>
                <label class="field-label" for="mcDateInput">Target Send Date</label>
                <input id="mcDateInput" type="date" class="text-input" value="${escapeHtml(state.mailchimp.targetSendDate)}">
              </div>
              <div style="display:flex;align-items:flex-end;">
                <button type="button" class="btn btn-primary" id="mcMarkSentBtn">Mark Sent &amp; Trigger Web Sync</button>
              </div>
            </div>
            <div class="grid-2">
              ${MAILCHIMP_DATA.preflightChecklist.map(chk => {
                const checked = Boolean(state.mailchimp.qaDone[chk.id]);
                return `
                  <label class="check-item ${checked ? 'is-done' : ''}">
                    <input type="checkbox" data-toggle-qa="${chk.id}" ${checked ? 'checked' : ''}>
                    <span class="small">${cleanHtml(chk.label)}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        </section>
      ` : ''}

      ${(view === 'all' || view === 'tags') ? `
        <div class="grid-2">
          <section class="card accent-teal">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 2A of 4 &bull; Audience Hygiene</div>
                <h2 class="card-title">Tag Cleanup &rarr; Clean Segments</h2>
              </div>
            </div>
            <div class="card-body">
              <div class="table-wrap" style="margin-bottom:12px;">
                <table class="data-table">
                  <thead><tr><th>Current Tag</th><th>Status</th><th>Cleanup Action</th></tr></thead>
                  <tbody>
                    ${MAILCHIMP_DATA.currentTags.map(t => `
                      <tr>
                        <td class="mono small">${escapeHtml(t.tag)}</td>
                        <td><span class="pill ${t.status.includes('Keep') ? 'pill-green' : 'pill-amber'}">${escapeHtml(t.status)}</span></td>
                        <td class="small">${cleanHtml(t.fix)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
              <div class="list-row" style="background:var(--teal-soft);border-color:#B5DCE0;">
                <strong class="small">Recommended Starter Segments:</strong>
                <div class="small">${MAILCHIMP_DATA.recommendedSegments.map(seg => `• ${cleanHtml(seg)}`).join('<br>')}</div>
              </div>
            </div>
          </section>

          <section class="card accent-indigo">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 2B of 4 &bull; Performance History</div>
                <h2 class="card-title">2027 Mailchimp Campaign Scorecard</h2>
              </div>
              <button type="button" class="btn btn-secondary btn-sm" data-open-smart="mailchimp">+ Log Send</button>
            </div>
            <div class="card-body">
              <p class="small muted">Track Open Rate and CTR here after every send — Mailchimp performance was never tracked before you took over.</p>
              <div class="item-list">
                ${state.mailchimp.campaigns.map(c => `
                  <div class="list-row">
                    <div class="list-row-top">
                      <strong>${cleanHtml(c.issue)}</strong>
                      <span class="pill ${statusPillClass(c.status)}">${escapeHtml(c.status)}</span>
                    </div>
                    <div class="small muted">${formatShortDate(c.sendDate)} &bull; ${escapeHtml(c.audience)}</div>
                    <div class="grid-3" style="gap:8px;margin-top:4px;">
                      <div><label class="field-label">Open %</label><input type="text" class="text-input" data-camp-field="${c.id}|openRate" value="${escapeHtml(c.openRate)}" placeholder="e.g. 36.2%"></div>
                      <div><label class="field-label">CTR %</label><input type="text" class="text-input" data-camp-field="${c.id}|ctr" value="${escapeHtml(c.ctr)}" placeholder="e.g. 4.1%"></div>
                      <div><label class="field-label">Status</label>
                        <select class="select-input" data-camp-field="${c.id}|status">
                          ${['Planned', 'In Prep', 'Sent'].map(st => `<option ${st === c.status ? 'selected' : ''}>${st}</option>`).join('')}
                        </select>
                      </div>
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        </div>
      ` : ''}

      ${(view === 'all' || view === 'strategy') ? `
        <div class="grid-2">
          <section class="card accent-green">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 3A of 4 &bull; Current Program</div>
                <h2 class="card-title">Existing Alumni &amp; Donor Emails</h2>
              </div>
            </div>
            <div class="card-body">
              <div class="item-list">
                ${MAILCHIMP_DATA.existingEmails.map(em => `
                  <div class="list-row">
                    <div class="list-row-top">
                      <strong>${cleanHtml(em.name)}</strong>
                      <span class="pill pill-navy">${escapeHtml(em.frequency)}</span>
                    </div>
                    <div class="small muted">Approvers: ${cleanHtml(em.approvers)}</div>
                    <div class="small"><strong>Web Pairing:</strong> ${cleanHtml(em.webPair)}</div>
                    <div class="small soft"><strong>Your Move:</strong> ${cleanHtml(em.action)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>

          <section class="card accent-amber">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 3B of 4 &bull; High-ROI Pitch</div>
                <h2 class="card-title">Missing Emails Worth Pitching</h2>
              </div>
            </div>
            <div class="card-body">
              <div class="item-list">
                ${MAILCHIMP_DATA.missingEmailsPitch.map(mp => `
                  <div class="list-row">
                    <div class="list-row-top">
                      <strong>${cleanHtml(mp.name)}</strong>
                      <span class="pill pill-green">${escapeHtml(mp.priority)}</span>
                    </div>
                    <div class="small">${cleanHtml(mp.why)}</div>
                    <div class="small muted">Effort: ${escapeHtml(mp.effort)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        </div>

        <section class="card accent-terracotta">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 4 of 4 &bull; Multiply 1 Story Into 3 Formats</div>
              <h2 class="card-title">Cross-Channel Content Repurposing Helper</h2>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="copyRepurposeBtn">Copy All 3 Formats</button>
          </div>
          <div class="card-body">
            <div class="grid-2">
              <div class="stack" style="gap:10px;">
                <div><label class="field-label" for="repHeadline">Source Headline</label><input id="repHeadline" type="text" class="text-input" value="${escapeHtml(repurposeInput.headline)}"></div>
                <div><label class="field-label" for="repSummary">2-Sentence Summary</label><textarea id="repSummary" class="textarea-input" style="min-height:85px;">${escapeHtml(repurposeInput.summary)}</textarea></div>
                <div class="grid-2" style="gap:10px;">
                  <div><label class="field-label" for="repUrl">Destination URL</label><input id="repUrl" type="url" class="text-input" value="${escapeHtml(repurposeInput.url)}"></div>
                  <div><label class="field-label" for="repCta">Button CTA</label><input id="repCta" type="text" class="text-input" value="${escapeHtml(repurposeInput.cta)}"></div>
                </div>
              </div>
              <div class="output-box" id="repurposeOutputBox">${cleanHtml(repurposedPromo)}</div>
            </div>
          </div>
        </section>
      ` : ''}
    </div>
  `;
}

// =========================================================================
// TAB 5: STAFF DIRECTORY, GATEKEEPERS, KNOWLEDGE VAULT (NON-TASK) & CADENCE
// =========================================================================
function renderStaffTab() {
  const view = subViews.staff || 'all';
  const allStaff = state.teams.flatMap(t => t.keyStaff.map(st => ({ ...st, teamName: t.name })));
  const unlistedCount = allStaff.filter(st => !st.listedOnSite).length;
  const visibleNotes = noteFilterCat === 'all'
    ? state.knowledgeNotes
    : state.knowledgeNotes.filter(n => n.category === noteFilterCat);

  const subBar = renderSubViewBar('staff', [
    { id: 'all', label: 'All 4 Sections' },
    { id: 'gatekeepers', label: `1. Key Colleagues (${state.gatekeepers.length})` },
    { id: 'notes', label: `2. Non-Task Knowledge Vault (${state.knowledgeNotes.length})` },
    { id: 'meetings', label: `3. Meetings & Cadence (${state.meetings.length})` },
    { id: 'roster', label: `4. 7-Team Roster (${allStaff.length})` }
  ], `
    <button type="button" class="btn btn-primary btn-sm" id="addGkBtn">+ Add Key Colleague</button>
    <button type="button" class="btn btn-secondary btn-sm" id="addNoteBtn">+ Add Non-Task Note</button>
  `);

  return `
    ${renderTutorialBanner('staff')}
    ${subBar}
    <div class="stack">
      ${(view === 'all' || view === 'gatekeepers') ? `
        <section class="card accent-teal">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 1 of 4 &bull; Fully Editable Gatekeeper Playbook</div>
              <h2 class="card-title">Key Colleagues &amp; Best Reach Channels</h2>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-add-gk>+ Add Key Colleague</button>
          </div>
          <div class="card-body">
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Colleague &amp; Role</th>
                    <th>Pages / Info They Hold</th>
                    <th>Responsiveness</th>
                    <th>Best Channel &amp; Playbook Note</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.gatekeepers.map(g => `
                    <tr>
                      <td style="min-width:185px;">
                        <strong>${cleanHtml(g.name)}</strong><br>
                        <span class="small muted">${cleanHtml(g.role)}</span><br>
                        <span class="mono small muted">${cleanHtml(g.email)}</span>
                      </td>
                      <td>${cleanHtml(g.holds)}</td>
                      <td><span class="pill ${statusPillClass(g.responsiveness)}">${cleanHtml(g.responsiveness)}</span></td>
                      <td>
                        <div class="small"><strong>${cleanHtml(g.bestChannel)}</strong></div>
                        <div class="small muted" style="margin-top:3px;">${cleanHtml(g.privateNote)}</div>
                      </td>
                      <td style="min-width:130px;">
                        <div class="stack" style="gap:6px;">
                          <button type="button" class="btn btn-secondary btn-sm" data-quick-draft="tpl-checkin|${g.id}||${escapeHtml(g.role)}">Draft Outreach</button>
                          <button type="button" class="btn btn-ghost btn-sm" data-edit-gk="${g.id}">Edit / Alias</button>
                        </div>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ` : ''}

      ${(view === 'all' || view === 'notes') ? `
        <section class="card accent-indigo">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 2 of 4 &bull; Non-Task Institutional Knowledge</div>
              <h2 class="card-title">Division Knowledge &amp; Reference Vault</h2>
            </div>
            <button type="button" class="btn btn-primary btn-sm" data-add-note>+ Add Reference Note</button>
          </div>
          <div class="card-body">
            <div class="filter-row">
              ${['all', 'Access & Tools', 'Routing & Politics', 'Drupal / Tech Rules', 'Vendors & Contractors', 'General Reference'].map(cat => `
                <button type="button" class="subtab-pill ${noteFilterCat === cat ? 'is-active' : ''}" data-note-cat="${cat}">${cat === 'all' ? 'All Categories' : cat}</button>
              `).join('')}
            </div>
            <div class="grid-2">
              ${visibleNotes.map(n => `
                <div class="list-row">
                  <div class="list-row-top">
                    <strong>${cleanHtml(n.title)}</strong>
                    <span class="pill pill-indigo">${escapeHtml(n.category)}</span>
                  </div>
                  <div class="small soft">${cleanHtml(n.body)}</div>
                  <div class="action-row" style="justify-content:space-between;margin-top:4px;">
                    <span class="small muted">Updated ${formatShortDate(n.updatedAt)}</span>
                    <button type="button" class="btn btn-ghost btn-sm" data-edit-note="${n.id}">Edit Note</button>
                  </div>
                </div>
              `).join('') || '<p class="muted">No notes in this category yet.</p>'}
            </div>
          </div>
        </section>
      ` : ''}

      ${(view === 'all' || view === 'meetings') ? `
        <section class="card accent-green">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 3 of 4 &bull; Remote-Work Async Proof</div>
              <h2 class="card-title">Regular Meetings &amp; Async Conversion Tracker</h2>
            </div>
            <button type="button" class="btn btn-secondary btn-sm" id="addMeetingBtn">+ Add Check-In</button>
          </div>
          <div class="card-body">
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Team / Person</th>
                    <th>Status &amp; Cadence</th>
                    <th>Updates Pulled</th>
                    <th>Async / Remote-First Alternative</th>
                    <th>Async &amp; Edit</th>
                  </tr>
                </thead>
                <tbody>
                  ${state.meetings.map(m => `
                    <tr>
                      <td><strong>${cleanHtml(m.team)}</strong></td>
                      <td>
                        <span class="pill ${m.status === 'Current' ? 'pill-green' : 'pill-blue'}">${escapeHtml(m.status)}</span>
                        <div class="small muted" style="margin-top:4px;">${escapeHtml(m.cadence)}</div>
                      </td>
                      <td class="small">${cleanHtml(m.pulls)}</td>
                      <td class="small soft">${cleanHtml(m.asyncAlternative)}</td>
                      <td style="min-width:135px;">
                        <label class="small" style="display:flex;align-items:center;gap:6px;cursor:pointer;margin-bottom:6px;">
                          <input type="checkbox" data-toggle-async-meeting="${m.id}" ${m.convertedToAsync ? 'checked' : ''}>
                          <span>${m.convertedToAsync ? 'Running Async' : 'Not Yet'}</span>
                        </label>
                        <button type="button" class="btn btn-ghost btn-sm" data-edit-meeting="${m.id}">Edit</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ` : ''}

      ${(view === 'all' || view === 'roster') ? `
        <section class="card accent-amber">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 4 of 4 &bull; Editable Roster + Profiles.Howard.edu Audit</div>
              <h2 class="card-title">7 DAR Teams &amp; Public Page Assignments</h2>
            </div>
            <span class="pill pill-crimson">${unlistedCount} Missing Profiles.Howard.edu</span>
          </div>
          <div class="card-body">
            <div class="grid-2">
              ${state.teams.map(team => `
                <div class="list-row">
                  <div class="list-row-top">
                    <strong>${cleanHtml(team.name)}</strong>
                    <div class="action-row">
                      <span class="pill pill-amber">${team.keyStaff.length} staff</span>
                      <button type="button" class="btn btn-ghost btn-sm" data-add-staff="${team.id}">+ Add Staff</button>
                    </div>
                  </div>
                  <div class="small muted"><strong>Owns:</strong> ${cleanHtml(team.owns)}</div>
                  <div class="small"><strong>Public Pages:</strong> <span class="mono">${cleanHtml(team.publicPages.join(', '))}</span></div>
                  <div style="margin-top:6px;display:flex;flex-direction:column;gap:5px;">
                    ${team.keyStaff.map((st, idx) => `
                      <div class="small" style="display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px dashed var(--border);padding-top:5px;">
                        <span><strong>${cleanHtml(st.name)}</strong> — ${cleanHtml(st.title)}</span>
                        <div class="action-row" style="gap:5px;">
                          <button type="button" class="pill ${st.listedOnSite ? 'pill-green' : 'pill-crimson'}" style="border:none;cursor:pointer;" data-toggle-profile="${team.id}|${idx}" title="Click to toggle On Site status">${st.listedOnSite ? 'On Site' : 'Missing Profile'}</button>
                          <button type="button" class="btn btn-ghost btn-sm" style="padding:2px 7px;" data-edit-staff="${team.id}|${idx}">Edit</button>
                        </div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        </section>
      ` : ''}
    </div>
  `;
}

// =========================================================================
// TAB 6: ANNUAL CALENDAR & PLAYBOOKS
// =========================================================================
function renderCalendarTab() {
  return `
    ${renderTutorialBanner('calendar')}
    <div class="stack">
      <section class="card accent-amber">
        <div class="card-header">
          <div>
            <div class="card-kicker">Section 1 of 3 &bull; Your Custom Lead-Time Clock</div>
            <h2 class="card-title">When to First Reach Out Before Every Update</h2>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-open-smart="calendar">+ Add Calendar Event</button>
        </div>
        <div class="card-body">
          <div class="grid-3">
            ${LEAD_TIME_RULES.map(r => `
              <div class="list-row" style="background:var(--surface-alt);">
                <div class="list-row-top">
                  <strong class="small">${cleanHtml(r.type)}</strong>
                  <span class="pill pill-amber">${r.weeksBefore} wks out</span>
                </div>
                <div class="small muted">Follow-up cadence: ${escapeHtml(r.nudgeCadence)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <section class="card accent-navy">
        <div class="card-header">
          <div>
            <div class="card-kicker">Section 2 of 3 &bull; Proven by 2024–2026 Sitemaps &amp; Confirmed 2027 Anchors</div>
            <h2 class="card-title">12-Month DAR Digital Rhythm &amp; Auto-Calculated Outreach Dates</h2>
          </div>
        </div>
        <div class="card-body">
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Month &amp; Mode</th>
                  <th>Key Anchors &amp; First Reach-Out Date</th>
                  <th>Pages &amp; Emails Impacted</th>
                  <th>Recommended Daily Focus</th>
                </tr>
              </thead>
              <tbody>
                ${state.annualCalendar.map(m => `
                  <tr>
                    <td style="min-width:145px;">
                      <strong>${escapeHtml(m.window)}</strong><br>
                      <span class="pill ${m.isDowntime ? 'pill-green' : 'pill-navy'}" style="margin-top:4px;">${escapeHtml(m.seasonType)}</span>
                    </td>
                    <td style="min-width:300px;">
                      ${m.anchors.map(a => `
                        <div class="small" style="margin-bottom:6px;">
                          <strong>${formatShortDate(a.date)}</strong> — ${cleanHtml(a.title)}<br>
                          <span class="mono muted">First outreach (${a.leadWeeks}w prior): ${formatShortDate(subtractWeeks(a.date, a.leadWeeks))}</span>
                        </div>
                      `).join('')}
                    </td>
                    <td class="small muted" style="min-width:185px;">${cleanHtml(m.pagesImpacted)}</td>
                    <td class="small" style="min-width:240px;">${cleanHtml(m.dailyFocus)}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section class="card accent-green">
        <div class="card-header">
          <div>
            <div class="card-kicker">Section 3 of 3 &bull; Pre-Built Hero, Promo &amp; CTA Checklists</div>
            <h2 class="card-title">Seasonal Content Swap Playbooks</h2>
          </div>
        </div>
        <div class="card-body">
          <div class="grid-2">
            ${SEASONAL_PLAYBOOKS.map(pb => `
              <div class="list-row">
                <div class="list-row-top">
                  <strong>${cleanHtml(pb.title)}</strong>
                  <span class="pill pill-green">${escapeHtml(pb.window)}</span>
                </div>
                <div class="small"><strong>Hero / Promo Swap:</strong> ${cleanHtml(pb.heroSwap)}</div>
                <div class="small muted">
                  <strong>Checklist:</strong><br>
                  ${pb.ctaChecklist.map(item => `• ${cleanHtml(item)}`).join('<br>')}
                </div>
                <div class="small soft"><strong>Post-Event Flip:</strong> ${cleanHtml(pb.postEventFlip)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>
    </div>
  `;
}

// =========================================================================
// TAB 7: COMPLETED WORK LEDGER, DATE-RANGE EXPORT STUDIO & IMPACT RECEIPTS
// =========================================================================
function getFilteredExportData() {
  const entries = filterCompletedLog(state.completedLog || [], exportOpts, cleanText);
  const stats = computeLedgerStats(entries);
  return { entries, stats };
}

function renderImpactTab() {
  const view = subViews.impact || 'all';
  const s = state.settings;
  const ib = state.impactBrief;
  const { entries, stats } = getFilteredExportData();
  const rangeLabel = getDateRangeLabel(exportOpts.startDate, exportOpts.endDate);

  const summaryEmail = buildSummaryEmail(entries, stats, exportOpts, state, cleanText);
  const plainTextDoc = buildTextOrMarkdownDoc(entries, stats, exportOpts, state, cleanText, false);
  const styledReportPreview = buildStyledReportHtml(entries, stats, exportOpts, state, cleanHtml, { standalone: false });

  // Extract subject/body for Outlook mailto button
  const emailFirstNewline = summaryEmail.indexOf('\n');
  const emailSubj = summaryEmail.slice(0, emailFirstNewline).replace(/^Subject:\s*/i, '');
  const emailBody = summaryEmail.slice(emailFirstNewline + 1).trim();
  const kortneeEmail = cleanText(findGatekeeper('gk-kortnee').email || '');
  const outlookExportHref = makeMailtoHref(kortneeEmail, emailSubj, emailBody);

  const execEmailText = cleanText(`Subject: DAR Monthly Web & Email Impact Brief — ${ib.monthLabel}

Hi Kortnee,

Here is our 1-page digital snapshot for ${ib.monthLabel} across alum.howard.edu, giving.howard.edu, dar.howard.edu, and Mailchimp:

KEY METRICS
• Website Traffic (GA4 Baseline): ${scrubNumber(ib.ga4Users, s).toLocaleString()} users | ${scrubNumber(ib.ga4Views, s).toLocaleString()} views | ${ib.ga4Engagement}% engagement rate
• Mailchimp Beyond the Yard: ${ib.mailOpenRate}% Open Rate | ${ib.mailCtr}% Click-Through Rate
• Operational Output: ${ib.pagesUpdatedCount} pages refreshed | ${ib.soloFixesCount} technical/SEO/cleanup fixes shipped | ${ib.asyncRequestsCount} stakeholder updates handled asynchronously (~${ib.meetingsSavedHours} meeting hours saved)

HEADLINE WIN THIS MONTH
${ib.headlineWin}

NEXT MONTH FOCUS
${ib.nextMonthFocus}

Let me know if you want to highlight any of these wins for Princess Gamble or the leadership team!

Best,
Christian`);

  const subBar = renderSubViewBar('impact', [
    { id: 'all', label: 'All 4 Sections' },
    { id: 'ledger', label: `1. Completed Ledger (${entries.length})` },
    { id: 'export', label: '2. Date-Range Export Studio (5 Formats)' },
    { id: 'brief', label: '3. Monthly Executive Brief' },
    { id: 'receipts', label: `4. JD & Friction Receipts (${state.frictionLog.length})` }
  ], `
    <button type="button" class="btn btn-primary btn-sm" id="addCompletedWinBtn">+ Log Completed Win</button>
    <button type="button" class="btn btn-secondary btn-sm" id="quickPrintRangePdfBtn">Print / Save PDF</button>
  `);

  return `
    ${renderTutorialBanner('impact')}
    ${subBar}
    <div class="stack">

      <!-- Shared Date-Range & Proof Telemetry Strip -->
      <div class="grid-4">
        <div class="stat-card" style="--s-accent:var(--forest);">
          <div class="stat-label">Completed In Range</div>
          <div class="stat-val">${stats.totalDone} <span class="small muted">items</span></div>
          <div class="stat-sub">${escapeHtml(rangeLabel)}</div>
        </div>
        <div class="stat-card" style="--s-accent:var(--navy);">
          <div class="stat-label">Proactive Ownership</div>
          <div class="stat-val">${stats.proactivePct}%</div>
          <div class="stat-sub">${stats.proactiveCount} self-initiated vs. ${stats.totalDone - stats.proactiveCount} requested</div>
        </div>
        <div class="stat-card" style="--s-accent:var(--plum);">
          <div class="stat-label">Time / Meetings Reclaimed</div>
          <div class="stat-val">${stats.hoursSaved}h</div>
          <div class="stat-sub">Async workflows &amp; batched solo wins</div>
        </div>
        <div class="stat-card" style="--s-accent:var(--amber);">
          <div class="stat-label">Before &rarr; After Receipts</div>
          <div class="stat-val">${stats.beforeAfterCount}</div>
          <div class="stat-sub">Anti-amnesia proof ready for reviews</div>
        </div>
      </div>

      ${(view === 'all' || view === 'ledger') ? `
        <section class="card accent-green">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 1 of 4 &bull; Auto-Captures Every Check-Off Across Tabs 1–5</div>
              <h2 class="card-title">Completed Work Ledger &amp; Before &rarr; After Receipts</h2>
            </div>
            <div class="action-row">
              <button type="button" class="btn btn-primary btn-sm" data-add-completed-win>+ Log Completed Win</button>
              <button type="button" class="btn btn-secondary btn-sm" id="syncLedgerToBriefBtn">Sync Totals to Monthly Brief</button>
            </div>
          </div>
          <div class="card-body">
            <div class="filter-row">
              <div>
                <label class="mono-label">START DATE</label>
                <input id="ledStartInput" type="date" class="date-input" value="${escapeHtml(exportOpts.startDate)}">
              </div>
              <div>
                <label class="mono-label">END DATE</label>
                <input id="ledEndInput" type="date" class="date-input" value="${escapeHtml(exportOpts.endDate)}">
              </div>
              <select id="ledCatFilter" class="select-input">
                <option value="all" ${exportOpts.category === 'all' ? 'selected' : ''}>All Categories</option>
                ${COMPLETED_CATEGORIES.map(c => `<option value="${escapeHtml(c)}" ${exportOpts.category === c ? 'selected' : ''}>${escapeHtml(c)}</option>`).join('')}
              </select>
              <input id="ledSearchInput" type="search" class="text-input" placeholder="Search completed work..." value="${escapeHtml(exportOpts.query)}">
            </div>

            <div class="export-presets-row">
              <span class="mono-label" style="align-self:center;margin-right:4px;">QUICK RANGE:</span>
              <button type="button" class="btn btn-ghost btn-sm" data-range-preset="7d">Last 7 Days</button>
              <button type="button" class="btn btn-ghost btn-sm" data-range-preset="month">Active Month</button>
              <button type="button" class="btn btn-ghost btn-sm" data-range-preset="30d">Last 30 Days</button>
              <button type="button" class="btn btn-ghost btn-sm" data-range-preset="q1">Q1 2027</button>
              <button type="button" class="btn btn-ghost btn-sm" data-range-preset="2027">Full 2027</button>
              <button type="button" class="btn btn-ghost btn-sm" data-range-preset="all">All Time</button>
            </div>

            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Category &amp; Origin</th>
                    <th>Deliverable &amp; Before &rarr; After Proof</th>
                    <th>Domain / Team</th>
                    <th>Saved</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  ${entries.map(item => `
                    <tr>
                      <td class="mono small" style="white-space:nowrap;">${formatShortDate(item.date)}</td>
                      <td style="min-width:160px;">
                        <span class="pill pill-green">${escapeHtml(item.category)}</span>
                        <div style="margin-top:4px;">
                          <span class="pill ${item.proactive !== false ? 'pill-navy' : 'pill-neutral'}">${item.proactive !== false ? 'Proactive' : 'Requested'}</span>
                        </div>
                      </td>
                      <td style="min-width:300px;">
                        <strong>${cleanHtml(item.title)}</strong>
                        ${(item.beforeState || item.afterOutcome) ? `
                          <div class="ba-stack">
                            ${item.beforeState ? `<div class="ba-line"><span class="ba-tag is-before">BEFORE</span>${cleanHtml(item.beforeState)}</div>` : ''}
                            ${item.afterOutcome ? `<div class="ba-line"><span class="ba-tag is-after">AFTER</span>${cleanHtml(item.afterOutcome)}</div>` : ''}
                          </div>
                        ` : `<div class="small muted">Tip: Click Edit to add a 1-line Before → After receipt.</div>`}
                      </td>
                      <td class="small muted" style="min-width:140px;">${cleanHtml(item.domain)}<br><span style="font-size:11px;">(${escapeHtml(item.source || 'Workbench')})</span></td>
                      <td class="mono small" style="white-space:nowrap;">${Number(item.minsSaved) || 0}m</td>
                      <td style="min-width:110px;">
                        <div class="action-row" style="gap:5px;">
                          <button type="button" class="btn btn-secondary btn-sm" data-edit-win="${item.id}">Edit</button>
                          <button type="button" class="btn btn-danger btn-sm" data-delete-win="${item.id}">&times;</button>
                        </div>
                      </td>
                    </tr>
                  `).join('') || `<tr><td colspan="6" class="muted">No completed items fall between ${escapeHtml(rangeLabel)}. Check off any task on Tabs 1–5 or click "+ Log Completed Win".</td></tr>`}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ` : ''}

      ${(view === 'all' || view === 'export') ? `
        <section class="card accent-plum">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 2 of 4 &bull; Instant Multi-Format Document Generator</div>
              <h2 class="card-title">Date-Range Export Studio (${entries.length} Completed Items Ready)</h2>
            </div>
            <span class="pill pill-plum">${escapeHtml(rangeLabel)}</span>
          </div>
          <div class="card-body">
            <div class="grid-3" style="margin-bottom:12px;">
              <div>
                <label class="field-label" for="expStartDate">Start Date</label>
                <input id="expStartDate" type="date" class="text-input" value="${escapeHtml(exportOpts.startDate)}">
              </div>
              <div>
                <label class="field-label" for="expEndDate">End Date</label>
                <input id="expEndDate" type="date" class="text-input" value="${escapeHtml(exportOpts.endDate)}">
              </div>
              <div>
                <label class="field-label" for="expAudience">Audience / Context Tone</label>
                <select id="expAudience" class="select-input">
                  ${EXPORT_AUDIENCES.map(a => `<option value="${a.id}" ${a.id === exportOpts.audience ? 'selected' : ''}>${escapeHtml(a.label)}</option>`).join('')}
                </select>
              </div>
            </div>

            <div class="action-row" style="margin-bottom:12px;">
              <label class="small" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                <input type="checkbox" id="expIncBA" ${exportOpts.includeBeforeAfter ? 'checked' : ''}>
                <span>Include Before &rarr; After Proof</span>
              </label>
              <label class="small" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                <input type="checkbox" id="expIncKpis" ${exportOpts.includeKpis ? 'checked' : ''}>
                <span>Include GA4 &amp; Mailchimp KPIs</span>
              </label>
              <label class="small" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                <input type="checkbox" id="expIncFriction" ${exportOpts.includeFriction ? 'checked' : ''}>
                <span>Include Logged Friction / OUC Dependencies</span>
              </label>
            </div>

            <!-- 6 Context-Ready Export Actions -->
            <div class="export-action-grid">
              <button type="button" class="export-action-btn is-primary" id="expPrintPdfBtn">
                <strong>1. Print / Save Styled PDF</strong>
                <span>Clean publication-grade executive report</span>
              </button>
              <button type="button" class="export-action-btn" id="expCopyEmailBtn">
                <strong>2. Copy Summary Email</strong>
                <span>Ready to paste into Outlook or Teams</span>
              </button>
              <a class="export-action-btn" href="${escapeHtml(outlookExportHref)}">
                <strong>3. Open Email in Outlook</strong>
                <span>Pre-filled subject, metrics &amp; itemized wins</span>
              </a>
              <button type="button" class="export-action-btn" id="expCsvBtn">
                <strong>4. Download Spreadsheet (.csv)</strong>
                <span>Opens cleanly in Excel &amp; Google Sheets</span>
              </button>
              <button type="button" class="export-action-btn" id="expTxtBtn">
                <strong>5. Download Text / Markdown (.txt / .md)</strong>
                <span>Paste into Word, Google Docs or HR forms</span>
              </button>
              <button type="button" class="export-action-btn" id="expHtmlBtn">
                <strong>6. Download Standalone HTML Report</strong>
                <span>Self-contained formatted file to email/attach</span>
              </button>
            </div>

            <!-- Live Document Preview Switcher -->
            <div class="action-row" style="justify-content:space-between;margin:12px 0 8px;">
              <div class="subtab-pills">
                <button type="button" class="subtab-pill ${exportOpts.previewTab === 'email' ? 'is-active' : ''}" data-exp-preview="email">Summary Email Preview</button>
                <button type="button" class="subtab-pill ${exportOpts.previewTab === 'html' ? 'is-active' : ''}" data-exp-preview="html">Styled PDF / HTML Preview</button>
                <button type="button" class="subtab-pill ${exportOpts.previewTab === 'text' ? 'is-active' : ''}" data-exp-preview="text">Plain Text Doc Preview</button>
              </div>
              <button type="button" class="btn btn-ghost btn-sm" id="expMdBtn">Download .md (Markdown)</button>
            </div>

            ${exportOpts.previewTab === 'html'
              ? `<div class="preview-frame-box">${styledReportPreview}</div>`
              : `<div class="output-box" style="max-height:420px;overflow-y:auto;">${escapeHtml(exportOpts.previewTab === 'email' ? summaryEmail : plainTextDoc)}</div>`
            }
          </div>
        </section>
      ` : ''}

      ${(view === 'all' || view === 'brief') ? `
        <section class="card accent-indigo">
          <div class="card-header">
            <div>
              <div class="card-kicker">Section 3 of 4 &bull; Monthly Executive Snapshot</div>
              <h2 class="card-title">Monthly 1-Page Web + Email Impact Brief</h2>
            </div>
            <div class="action-row">
              <button type="button" class="btn btn-secondary btn-sm" data-sync-brief>Pull Counts From Ledger</button>
              <button type="button" class="btn btn-primary btn-sm" id="copyBriefEmailBtn">Copy Brief Email</button>
            </div>
          </div>
          <div class="card-body">
            <p class="small muted">Pre-seeded with your real FY26 GA4 baseline (${scrubNumber(GA4_BASELINE_STATS.totalUsers, s).toLocaleString()} users, ${scrubNumber(GA4_BASELINE_STATS.totalViews, s).toLocaleString()} views, ${GA4_BASELINE_STATS.engagementRate}% engagement; March Charter Day spike hit ${scrubNumber(GA4_BASELINE_STATS.marchPeak.views, s).toLocaleString()} views).</p>
            <div class="grid-4" style="margin-bottom:14px;">
              <div><label class="field-label" for="ibMonth">Reporting Month</label><input id="ibMonth" type="text" class="text-input" value="${escapeHtml(ib.monthLabel)}"></div>
              <div><label class="field-label" for="ibUsers">GA4 Total Users</label><input id="ibUsers" type="number" class="text-input" value="${scrubNumber(ib.ga4Users, s)}"></div>
              <div><label class="field-label" for="ibOpen">Mailchimp Open %</label><input id="ibOpen" type="number" step="0.1" class="text-input" value="${ib.mailOpenRate}"></div>
              <div><label class="field-label" for="ibCtr">Mailchimp CTR %</label><input id="ibCtr" type="number" step="0.1" class="text-input" value="${ib.mailCtr}"></div>
              <div><label class="field-label" for="ibPages">Pages Refreshed</label><input id="ibPages" type="number" class="text-input" value="${ib.pagesUpdatedCount}"></div>
              <div><label class="field-label" for="ibFixes">Solo SEO / Cleanup</label><input id="ibFixes" type="number" class="text-input" value="${ib.soloFixesCount}"></div>
              <div><label class="field-label" for="ibAsync">Async Requests Done</label><input id="ibAsync" type="number" class="text-input" value="${ib.asyncRequestsCount}"></div>
              <div><label class="field-label" for="ibHours">Meeting Hrs Saved</label><input id="ibHours" type="number" step="0.5" class="text-input" value="${ib.meetingsSavedHours}"></div>
            </div>
            <div class="grid-2" style="margin-bottom:14px;">
              <div><label class="field-label" for="ibWin">Headline Win Summary</label><textarea id="ibWin" class="textarea-input" style="min-height:80px;">${escapeHtml(ib.headlineWin)}</textarea></div>
              <div><label class="field-label" for="ibNext">Next Month Strategic Focus</label><textarea id="ibNext" class="textarea-input" style="min-height:80px;">${escapeHtml(ib.nextMonthFocus)}</textarea></div>
            </div>
            <div class="output-box" id="execEmailPreview">${escapeHtml(execEmailText)}</div>
          </div>
        </section>
      ` : ''}

      ${(view === 'all' || view === 'receipts') ? `
        <div class="grid-2">
          <section class="card accent-teal">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 4A of 4 &bull; Within-Purview Elevation Map</div>
                <h2 class="card-title">JD Accountability Scorecard</h2>
              </div>
            </div>
            <div class="card-body">
              <div class="item-list">
                ${JD_SCORECARD.map(j => `
                  <div class="list-row">
                    <div class="list-row-top">
                      <strong class="small">${j.num}. ${cleanHtml(j.title)}</strong>
                      <span class="pill ${statusPillClass(j.status)}">${escapeHtml(j.status)}</span>
                    </div>
                    <div class="small muted"><strong>Constraint:</strong> ${cleanHtml(j.blocker)}</div>
                    <div class="small"><strong>Within-Purview Move:</strong> ${cleanHtml(j.move)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>

          <section class="card accent-crimson">
            <div class="card-header">
              <div>
                <div class="card-kicker">Section 4B of 4 &bull; Objective Access &amp; Vendor Receipts</div>
                <h2 class="card-title">CMS Friction &amp; OUC Ticket Log</h2>
              </div>
            </div>
            <div class="card-body">
              <form id="addFrictionForm" class="stack" style="gap:8px;margin-bottom:14px;background:var(--surface-alt);padding:12px;border-radius:8px;">
                <div class="grid-2" style="gap:8px;">
                  <input id="frOwnerInput" type="text" class="text-input" placeholder="Owner (e.g., OUC / HR / Vendor)" required>
                  <input id="frCatInput" type="text" class="text-input" placeholder="Category (e.g., CMS / SEO / Access)" required>
                </div>
                <input id="frTitleInput" type="text" class="text-input" placeholder="Objective blocker description..." required>
                <input id="frImpactInput" type="text" class="text-input" placeholder="Measurable impact on alumni, donors, or turnaround..." required>
                <button type="submit" class="btn btn-primary btn-sm" style="align-self:flex-start;">+ Log Friction Receipt</button>
              </form>
              <div class="item-list">
                ${state.frictionLog.map(f => `
                  <div class="list-row">
                    <div class="list-row-top">
                      <strong class="small">${cleanHtml(f.title)}</strong>
                      <span class="pill pill-amber">${escapeHtml(f.status)}</span>
                    </div>
                    <div class="small muted">${formatShortDate(f.date)} &bull; ${cleanHtml(f.owner)} &bull; ${escapeHtml(f.category)}</div>
                    <div class="small soft">${cleanHtml(f.impact)}</div>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        </div>
      ` : ''}
    </div>
  `;
}

// =========================================================================
// TAB 8: SETTINGS, SYNC, SECURITY & INTERVIEW MODE GUARDRAILS
// =========================================================================
function renderSettingsTab() {
  const s = state.settings;
  const lockedDemo = sessionRole === 'interview';

  return `
    ${renderTutorialBanner('settings')}
    <div class="grid-2">
      <section class="card accent-amber">
        <div class="card-header">
          <div>
            <div class="card-kicker">Section 1 of 2 &bull; Dual-Passcode Security &amp; Scrubbing</div>
            <h2 class="card-title">Interview Mode Guardrails</h2>
          </div>
          <span class="pill ${lockedDemo ? 'pill-amber' : 'pill-green'}">${lockedDemo ? 'Interview Session (Locked)' : 'Owner Session'}</span>
        </div>
        <div class="card-body">
          ${lockedDemo ? `<div class="list-row" style="background:var(--amber-soft);margin-bottom:12px;"><div class="small"><strong>Session Locked to Interview Mode:</strong> You signed in with the Interview passcode, so real names and private live database records cannot be revealed. Click <strong>Lock</strong> in the top bar and sign in with your Owner passcode to access live data.</div></div>` : ''}
          <div class="item-list">
            <label class="check-item ${s.interviewMode ? 'is-done' : ''}">
              <input type="checkbox" id="setInterviewToggle" ${s.interviewMode ? 'checked' : ''} ${lockedDemo ? 'disabled' : ''}>
              <div>
                <strong>Interview Mode Active (Default Scrubbing)</strong>
                <div class="small muted">Replaces real staff &amp; leadership names, @howard.edu emails, custom colleague aliases, donor names, and sensitive dollar totals.</div>
              </div>
            </label>
            <label class="check-item ${s.polishFriction ? 'is-done' : ''}">
              <input type="checkbox" id="setPolishToggle" ${s.polishFriction ? 'checked' : ''}>
              <div>
                <strong>Executive-Polish Internal Friction Notes</strong>
                <div class="small muted">Converts candid notes ("Slow", "Nudges", internal dynamics) into calm executive phrasing.</div>
              </div>
            </label>
            <label class="check-item ${s.fullWhiteLabel ? 'is-done' : ''}">
              <input type="checkbox" id="setWhiteLabelToggle" ${s.fullWhiteLabel ? 'checked' : ''}>
              <div>
                <strong>Optional Full White-Label (Meridian University)</strong>
                <div class="small muted">Also swaps institution name, DAR, HUAA, Charter Day, and live domains with generic Meridian University labels.</div>
              </div>
            </label>
          </div>
        </div>
      </section>

      <section class="card accent-navy">
        <div class="card-header">
          <div>
            <div class="card-kicker">Section 2 of 2 &bull; LocalStorage + JSON + Cloudflare D1</div>
            <h2 class="card-title">Backup, Restore &amp; Cloud Sync</h2>
          </div>
        </div>
        <div class="card-body">
          <p class="small muted">Changes save automatically in your browser and sync to Cloudflare D1 once <code>DAR_COMMAND_DB</code> is bound (Owner sessions only).</p>
          <div class="action-row" style="margin-bottom:14px;">
            <button type="button" class="btn btn-primary" id="exportJsonBtn">Export JSON Backup</button>
            <label class="btn btn-secondary" style="cursor:pointer;">
              Import JSON Backup
              <input id="importJsonInput" type="file" accept="application/json" hidden>
            </label>
            <button type="button" class="btn btn-ghost" id="syncCloudNowBtn">Sync Cloud Now</button>
          </div>
          <div class="list-row" style="background:var(--surface-alt);margin-bottom:14px;">
            <strong class="small">Cloudflare Environment Variables (Both Modes Protected):</strong>
            <div class="small muted">
              • <code>DAR_COMMAND_PASSCODE</code> — Your private Owner passcode (full live access + D1 sync).<br>
              • <code>DAR_INTERVIEW_PASSCODE</code> — Easy demo passcode (hard-locks Interview Mode ON; isolated from D1).<br>
              • <code>DAR_COMMAND_DB</code> — Optional Cloudflare D1 binding to sync work + home browsers.
            </div>
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-secondary btn-sm" id="reopenAllTutorialsBtn">Expand All Page Tutorials</button>
            <button type="button" class="btn btn-danger btn-sm" id="resetSeedBtn">Reset to Default Seed Data</button>
          </div>
        </div>
      </section>
    </div>
  `;
}

function buildPrintableBriefHtml() {
  const { entries, stats } = getFilteredExportData();
  return buildStyledReportHtml(entries, stats, exportOpts, state, cleanHtml, { standalone: false });
}

// =========================================================================
// RENDER & EVENT BINDING
// =========================================================================
function renderActiveTab() {
  updateTopChrome();
  let html = '';
  if (activeTab === 'brief') html = renderBriefTab();
  else if (activeTab === 'ecosystem') html = renderEcosystemTab();
  else if (activeTab === 'outreach') html = renderOutreachTab();
  else if (activeTab === 'mailchimp') html = renderMailchimpTab();
  else if (activeTab === 'staff') html = renderStaffTab();
  else if (activeTab === 'calendar') html = renderCalendarTab();
  else if (activeTab === 'impact') html = renderImpactTab();
  else if (activeTab === 'settings') html = renderSettingsTab();

  dom.mainContent.innerHTML = html;
  dom.printBriefSheet.innerHTML = buildPrintableBriefHtml();
  bindDynamicHandlers();
}

function bindDynamicHandlers() {
  // Tutorial collapse memory
  dom.mainContent.querySelectorAll('[data-tutorial-tab]').forEach(det => {
    det.addEventListener('toggle', () => {
      state.tutorialCollapsed[det.dataset.tutorialTab] = !det.open;
      persistState();
      const labelSpan = det.querySelector('.tab-tutorial-head > span:last-child');
      if (labelSpan) labelSpan.textContent = det.open ? 'Click to Collapse −' : 'Click to Expand +';
    });
  });

  // Sub-view pills
  dom.mainContent.querySelectorAll('[data-subview]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [tab, sub] = btn.dataset.subview.split('|');
      subViews[tab] = sub;
      renderActiveTab();
    });
  });

  // Smart Paste modal shortcuts
  dom.mainContent.querySelectorAll('[data-open-smart]').forEach(btn => {
    btn.addEventListener('click', () => modals.openSmartPasteModal(btn.dataset.openSmart));
  });

  // Tab jumps
  dom.mainContent.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.nav;
      renderActiveTab();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Quick-draft launchers
  dom.mainContent.querySelectorAll('[data-quick-draft]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [tplId, gkId, pgId, topic] = btn.dataset.quickDraft.split('|');
      if (tplId) composerDraft.templateId = tplId;
      if (gkId) composerDraft.contactId = gkId;
      composerDraft.pageId = pgId || '';
      if (topic) composerDraft.topic = topic;
      activeTab = 'outreach';
      subViews.outreach = 'all';
      renderActiveTab();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Outreach draft pre-loaded');
    });
  });

  // Ecosystem filters & inline page actions
  document.getElementById('ecoSearchInput')?.addEventListener('input', (e) => { ecoFilters.query = e.target.value; renderActiveTab(); });
  document.getElementById('ecoSiteFilter')?.addEventListener('change', (e) => { ecoFilters.site = e.target.value; renderActiveTab(); });
  document.getElementById('ecoStatusFilter')?.addEventListener('change', (e) => { ecoFilters.status = e.target.value; renderActiveTab(); });

  dom.mainContent.querySelectorAll('[data-edit-page]').forEach(btn => {
    btn.addEventListener('click', () => modals.openPageEditor(btn.dataset.editPage));
  });
  dom.mainContent.querySelectorAll('[data-toggle-embed]').forEach(cb => {
    cb.addEventListener('change', () => {
      const pg = findPage(cb.dataset.toggleEmbed);
      if (pg) {
        pg.embedDone = cb.checked;
        const refKey = `embed-${pg.id}`;
        if (cb.checked) {
          recordCompletion(state, {
            refKey,
            date: state.simDate,
            category: 'Team Contact Embed',
            domain: `${pg.site}.howard.edu`,
            title: `Published direct team contact block on ${pg.title}`,
            beforeState: 'Public page lacked direct unit contact details (forced generic form routing).',
            afterOutcome: `Embedded ${pg.embedTarget} contact section following the Institutional Stewardship blueprint.`,
            proactive: true,
            minsSaved: 25,
            source: 'Web Ecosystem'
          });
        } else {
          removeCompletionByRef(state, refKey);
        }
        persistState(); renderActiveTab();
        showToast(cb.checked ? 'Team embed live — logged to Completed Ledger!' : 'Team embed unchecked');
      }
    });
  });
  dom.mainContent.querySelectorAll('[data-mark-page-healthy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pg = findPage(btn.dataset.markPageHealthy);
      if (pg) {
        const prevWhy = pg.whyUpdate;
        pg.status = 'Healthy';
        pg.lastUpdated = state.simDate;
        state.impactBrief.pagesUpdatedCount += 1;
        recordCompletion(state, {
          refKey: `page-${pg.id}-${state.simDate}`,
          date: state.simDate,
          category: 'Web Page Update',
          domain: `${pg.site}.howard.edu`,
          title: `Refreshed ${pg.title}`,
          beforeState: prevWhy,
          afterOutcome: pg.suggestedUpdate || 'Updated live copy, links, and media verified in Drupal.',
          proactive: true,
          minsSaved: 30,
          source: 'Web Ecosystem'
        });
        persistState();
        renderActiveTab();
        showToast(`"${pg.title}" updated & logged to Completed Ledger!`);
      }
    });
  });
  dom.mainContent.querySelectorAll('[data-toggle-cleanup]').forEach(cb => {
    cb.addEventListener('change', () => {
      const item = state.cleanupQueue.find(c => c.id === cb.dataset.toggleCleanup);
      if (item) {
        item.done = cb.checked;
        const refKey = `cleanup-${item.id}`;
        if (cb.checked) {
          recordCompletion(state, {
            refKey,
            date: state.simDate,
            category: 'Solo SEO / Cleanup',
            domain: item.site === 'all' ? 'All 3 Domains' : `${item.site}.howard.edu`,
            title: item.title,
            beforeState: item.detail,
            afterOutcome: `Shipped independently (${item.count}, ${item.effort}) with zero stakeholder wait time.`,
            proactive: true,
            minsSaved: parseEffortMinutes(item.effort),
            source: 'Solo Cleanup Queue'
          });
        } else {
          removeCompletionByRef(state, refKey);
        }
        persistState(); renderActiveTab();
        showToast(cb.checked ? 'Solo win checked off & added to Completed Ledger!' : 'Item reopened');
      }
    });
  });

  // Outreach Composer & Tracker
  if (document.getElementById('tplSelect')) {
    const syncComposer = () => {
      composerDraft.templateId = document.getElementById('tplSelect').value;
      composerDraft.contactId = document.getElementById('gkSelect').value;
      composerDraft.pageId = document.getElementById('pageSelect').value;
      composerDraft.topic = document.getElementById('topicInput').value;
      composerDraft.dueDate = document.getElementById('dueInput').value;
      composerDraft.defaultAction = document.getElementById('defaultActionInput').value;
      renderActiveTab();
    };
    ['tplSelect', 'gkSelect', 'pageSelect', 'dueInput'].forEach(id => document.getElementById(id)?.addEventListener('change', syncComposer));
    ['topicInput', 'defaultActionInput'].forEach(id => document.getElementById(id)?.addEventListener('blur', syncComposer));

    document.getElementById('copyEmailBtn')?.addEventListener('click', () => {
      const p = buildComposerPreview();
      copyText(`To: ${p.to}\nSubject: ${p.subject}\n\n${p.body}`, 'Copied Outlook email');
    });
    document.getElementById('copyTeamsBtn')?.addEventListener('click', () => {
      copyText(buildComposerPreview().teamsText, 'Copied Teams ping');
    });
    document.getElementById('logSentBtn')?.addEventListener('click', () => {
      const p = buildComposerPreview();
      state.outreach.unshift({
        id: 'out-' + Date.now(),
        title: `${composerDraft.topic || 'Colleague Request'} (${p.contactName})`,
        contactId: composerDraft.contactId,
        pageId: composerDraft.pageId,
        channel: 'Outlook / Teams',
        sentDate: state.simDate,
        dueDate: composerDraft.dueDate,
        defaultAction: composerDraft.defaultAction,
        status: 'Waiting',
        notes: 'Logged from 1-Click Composer — Day 2/4/8/12 ladder armed.'
      });
      state.impactBrief.asyncRequestsCount += 1;
      persistState();
      renderActiveTab();
      showToast('Logged sent — Day 2/4/8/12 clock started');
    });
  }

  dom.mainContent.querySelectorAll('[data-mark-outreach]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [id, newStatus] = btn.dataset.markOutreach.split('|');
      const item = state.outreach.find(o => o.id === id);
      if (item) {
        item.status = newStatus;
        const refKey = `outreach-${item.id}`;
        if (newStatus === 'Received' || newStatus === 'Published') {
          const gk = findGatekeeper(item.contactId);
          recordCompletion(state, {
            refKey,
            date: state.simDate,
            category: 'Async Colleague Delivery',
            domain: gk.name,
            title: item.title,
            beforeState: `Pending stakeholder assets via ${item.channel} (originally sent ${formatShortDate(item.sentDate)}).`,
            afterOutcome: `Resolved asynchronously via escalation ladder without needing a live status meeting.`,
            proactive: true,
            minsSaved: 30,
            source: 'Outreach Tracker'
          });
        } else {
          removeCompletionByRef(state, refKey);
        }
        persistState(); renderActiveTab();
        showToast(newStatus === 'Received' ? 'Marked Received & added to Completed Ledger!' : `Marked ${newStatus}`);
      }
    });
  });
  dom.mainContent.querySelectorAll('[data-reset-clock]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = state.outreach.find(o => o.id === btn.dataset.resetClock);
      if (item) { item.sentDate = state.simDate; persistState(); renderActiveTab(); showToast('Clock reset to today'); }
    });
  });
  dom.mainContent.querySelectorAll('[data-delete-outreach]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.outreach = state.outreach.filter(o => o.id !== btn.dataset.deleteOutreach);
      persistState(); renderActiveTab(); showToast('Request removed');
    });
  });
  dom.mainContent.querySelectorAll('[data-copy-kit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const kit = SELF_SERVE_KITS.find(k => k.id === btn.dataset.copyKit);
      if (kit) copyText(cleanText(kit.copyText), `Copied ${kit.title}`);
    });
  });

  // Mailchimp & Campaign Scorecard
  document.getElementById('mcIssueInput')?.addEventListener('change', (e) => { state.mailchimp.nextIssueTitle = e.target.value; persistState(); });
  document.getElementById('mcDateInput')?.addEventListener('change', (e) => { state.mailchimp.targetSendDate = e.target.value; persistState(); renderActiveTab(); });
  document.getElementById('mcMarkSentBtn')?.addEventListener('click', () => {
    state.mailchimp.webArchiveTriggered = true;
    const btyPage = findPage('pg-alum-bty');
    if (btyPage) {
      btyPage.status = 'Needs Update';
      btyPage.whyUpdate = `Mailchimp issue "${state.mailchimp.nextIssueTitle}" marked sent — update Beyond the Yard web archive & ALUM Homepage promo card today.`;
    }
    recordCompletion(state, {
      refKey: `mailchimp-${state.mailchimp.nextIssueTitle}-${state.simDate}`,
      date: state.simDate,
      category: 'Mailchimp & Email',
      domain: 'Mailchimp & alum.howard.edu',
      title: `Sent ${state.mailchimp.nextIssueTitle} & triggered web archive sync`,
      beforeState: 'Newsletter production lacked standardized 8-point QA, UTM tracking, and same-day web archive pairing.',
      afterOutcome: 'Completed pre-flight QA, deployed tracked campaign, and armed same-day Beyond the Yard web archive update.',
      proactive: true,
      minsSaved: 45,
      source: 'Mailchimp Studio'
    });
    persistState(); renderActiveTab(); showToast('Sent, synced & logged to Completed Ledger!');
  });
  dom.mainContent.querySelectorAll('[data-toggle-qa]').forEach(cb => {
    cb.addEventListener('change', () => { state.mailchimp.qaDone[cb.dataset.toggleQa] = cb.checked; persistState(); renderActiveTab(); });
  });
  dom.mainContent.querySelectorAll('[data-camp-field]').forEach(el => {
    el.addEventListener('change', () => {
      const [id, field] = el.dataset.campField.split('|');
      const camp = state.mailchimp.campaigns.find(c => c.id === id);
      if (camp) { camp[field] = el.value; persistState(); showToast('Campaign metric saved'); }
    });
  });
  ['repHeadline', 'repSummary', 'repUrl', 'repCta'].forEach(id => {
    document.getElementById(id)?.addEventListener('input', () => {
      repurposeInput.headline = document.getElementById('repHeadline').value;
      repurposeInput.summary = document.getElementById('repSummary').value;
      repurposeInput.url = document.getElementById('repUrl').value;
      repurposeInput.cta = document.getElementById('repCta').value;
      renderActiveTab();
    });
  });
  document.getElementById('copyRepurposeBtn')?.addEventListener('click', () => {
    const box = document.getElementById('repurposeOutputBox');
    if (box) copyText(box.textContent, 'Copied all 3 cross-channel formats');
  });

  // Staff, Key Colleagues, Knowledge Vault & Meetings Inline Editing
  document.getElementById('addGkBtn')?.addEventListener('click', () => modals.openGatekeeperEditor(null));
  dom.mainContent.querySelectorAll('[data-add-gk]').forEach(btn => btn.addEventListener('click', () => modals.openGatekeeperEditor(null)));
  dom.mainContent.querySelectorAll('[data-edit-gk]').forEach(btn => btn.addEventListener('click', () => modals.openGatekeeperEditor(btn.dataset.editGk)));

  document.getElementById('addNoteBtn')?.addEventListener('click', () => modals.openNoteEditor(null));
  dom.mainContent.querySelectorAll('[data-add-note]').forEach(btn => btn.addEventListener('click', () => modals.openNoteEditor(null)));
  dom.mainContent.querySelectorAll('[data-edit-note]').forEach(btn => btn.addEventListener('click', () => modals.openNoteEditor(btn.dataset.editNote)));
  dom.mainContent.querySelectorAll('[data-note-cat]').forEach(btn => {
    btn.addEventListener('click', () => { noteFilterCat = btn.dataset.noteCat; renderActiveTab(); });
  });

  document.getElementById('addMeetingBtn')?.addEventListener('click', () => modals.openMeetingEditor(null));
  dom.mainContent.querySelectorAll('[data-edit-meeting]').forEach(btn => btn.addEventListener('click', () => modals.openMeetingEditor(btn.dataset.editMeeting)));
  dom.mainContent.querySelectorAll('[data-toggle-async-meeting]').forEach(cb => {
    cb.addEventListener('change', () => {
      const m = state.meetings.find(x => x.id === cb.dataset.toggleAsyncMeeting);
      if (m) {
        m.convertedToAsync = cb.checked;
        const refKey = `async-meeting-${m.id}`;
        if (cb.checked) {
          recordCompletion(state, {
            refKey,
            date: state.simDate,
            category: 'Async Workflow Win',
            domain: m.team,
            title: `Shifted ${m.team} (${m.cadence}) to async-first workflow`,
            beforeState: 'Required manual hallway chasing or recurring live calendar meetings.',
            afterOutcome: m.asyncAlternative || 'Replaced with structured 2-minute async submission kit.',
            proactive: true,
            minsSaved: 60,
            source: 'Cadence Tracker'
          });
        } else {
          removeCompletionByRef(state, refKey);
        }
        persistState(); renderActiveTab();
        showToast(cb.checked ? 'Shifted to async & logged to Completed Ledger!' : 'Switched back to live');
      }
    });
  });

  dom.mainContent.querySelectorAll('[data-add-staff]').forEach(btn => btn.addEventListener('click', () => modals.openStaffEditor(btn.dataset.addStaff, -1)));
  dom.mainContent.querySelectorAll('[data-edit-staff]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [tid, idx] = btn.dataset.editStaff.split('|');
      modals.openStaffEditor(tid, Number(idx));
    });
  });
  dom.mainContent.querySelectorAll('[data-toggle-profile]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [tid, idx] = btn.dataset.toggleProfile.split('|');
      const team = state.teams.find(t => t.id === tid);
      const person = team && team.keyStaff[Number(idx)];
      if (person) {
        person.listedOnSite = !person.listedOnSite;
        const refKey = `profile-${tid}-${person.name}`;
        if (person.listedOnSite) {
          recordCompletion(state, {
            refKey,
            date: state.simDate,
            category: 'Governance & Directory',
            domain: team.name,
            title: `Added ${person.name} (${person.title}) to Meet the Team directory`,
            beforeState: 'Active DAR staff member missing from public Meet the Team page.',
            afterOutcome: 'Completed Profiles.Howard.edu listing and verified live display.',
            proactive: true,
            minsSaved: 15,
            source: 'Staff Directory'
          });
        } else {
          removeCompletionByRef(state, refKey);
        }
        persistState();
        renderActiveTab();
        showToast(person.listedOnSite ? 'Marked On Site & logged to Completed Ledger!' : 'Marked Missing Profile');
      }
    });
  });

  // Impact Brief & Friction Log
  const ibFields = [
    ['ibMonth', 'monthLabel', 'str'], ['ibUsers', 'ga4Users', 'num'],
    ['ibOpen', 'mailOpenRate', 'num'], ['ibCtr', 'mailCtr', 'num'],
    ['ibPages', 'pagesUpdatedCount', 'num'], ['ibFixes', 'soloFixesCount', 'num'],
    ['ibAsync', 'asyncRequestsCount', 'num'], ['ibHours', 'meetingsSavedHours', 'num'],
    ['ibWin', 'headlineWin', 'str'], ['ibNext', 'nextMonthFocus', 'str']
  ];
  ibFields.forEach(([elId, key, kind]) => {
    document.getElementById(elId)?.addEventListener('change', (e) => {
      state.impactBrief[key] = kind === 'num' ? Number(e.target.value) || 0 : e.target.value;
      persistState(); renderActiveTab();
    });
  });
  // Completed Work Ledger & Date-Range Export Studio Bindings
  const syncBriefFromLedger = () => {
    const { entries, stats } = getFilteredExportData();
    state.impactBrief.pagesUpdatedCount = stats.pageUpdatesCount;
    state.impactBrief.soloFixesCount = stats.soloCount;
    state.impactBrief.asyncRequestsCount = stats.asyncCount;
    state.impactBrief.meetingsSavedHours = stats.hoursSaved;
    if (entries.length) {
      state.impactBrief.headlineWin = entries.slice(0, 3).map(e => e.title).join('; ') + '.';
    }
    persistState();
    renderActiveTab();
    showToast(`Synced ${entries.length} ledger wins into Monthly Brief!`);
  };

  document.getElementById('addCompletedWinBtn')?.addEventListener('click', () => modals.openCompletedWinEditor(null));
  dom.mainContent.querySelectorAll('[data-add-completed-win]').forEach(btn => btn.addEventListener('click', () => modals.openCompletedWinEditor(null)));
  dom.mainContent.querySelectorAll('[data-edit-win]').forEach(btn => btn.addEventListener('click', () => modals.openCompletedWinEditor(btn.dataset.editWin)));
  dom.mainContent.querySelectorAll('[data-delete-win]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.completedLog = (state.completedLog || []).filter(w => w.id !== btn.dataset.deleteWin);
      persistState(); renderActiveTab(); showToast('Completed entry removed');
    });
  });

  document.getElementById('syncLedgerToBriefBtn')?.addEventListener('click', syncBriefFromLedger);
  dom.mainContent.querySelectorAll('[data-sync-brief]').forEach(btn => btn.addEventListener('click', syncBriefFromLedger));

  const updateRangeAndRender = (start, end) => {
    exportOpts.startDate = start;
    exportOpts.endDate = end;
    renderActiveTab();
  };

  document.getElementById('ledStartInput')?.addEventListener('change', (e) => updateRangeAndRender(e.target.value, exportOpts.endDate));
  document.getElementById('ledEndInput')?.addEventListener('change', (e) => updateRangeAndRender(exportOpts.startDate, e.target.value));
  document.getElementById('expStartDate')?.addEventListener('change', (e) => updateRangeAndRender(e.target.value, exportOpts.endDate));
  document.getElementById('expEndDate')?.addEventListener('change', (e) => updateRangeAndRender(exportOpts.startDate, e.target.value));
  document.getElementById('ledCatFilter')?.addEventListener('change', (e) => { exportOpts.category = e.target.value; renderActiveTab(); });
  document.getElementById('ledSearchInput')?.addEventListener('input', (e) => { exportOpts.query = e.target.value; renderActiveTab(); });

  dom.mainContent.querySelectorAll('[data-range-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const p = btn.dataset.rangePreset;
      const cur = state.simDate || '2026-12-30';
      const [y, m] = cur.split('-').map(Number);
      const pad = (n) => String(n).padStart(2, '0');
      if (p === '7d') {
        const d = new Date(cur + 'T12:00:00'); d.setDate(d.getDate() - 7);
        updateRangeAndRender(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, cur);
      } else if (p === '30d') {
        const d = new Date(cur + 'T12:00:00'); d.setDate(d.getDate() - 30);
        updateRangeAndRender(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`, cur);
      } else if (p === 'month') {
        const lastDay = new Date(y, m, 0).getDate();
        updateRangeAndRender(`${y}-${pad(m)}-01`, `${y}-${pad(m)}-${pad(lastDay)}`);
      } else if (p === 'q1') {
        updateRangeAndRender('2027-01-01', '2027-03-31');
      } else if (p === '2027') {
        updateRangeAndRender('2027-01-01', '2027-12-31');
      } else {
        updateRangeAndRender('', '');
      }
      showToast('Date range updated');
    });
  });

  document.getElementById('expAudience')?.addEventListener('change', (e) => { exportOpts.audience = e.target.value; renderActiveTab(); });
  document.getElementById('expIncBA')?.addEventListener('change', (e) => { exportOpts.includeBeforeAfter = e.target.checked; renderActiveTab(); });
  document.getElementById('expIncKpis')?.addEventListener('change', (e) => { exportOpts.includeKpis = e.target.checked; renderActiveTab(); });
  document.getElementById('expIncFriction')?.addEventListener('change', (e) => { exportOpts.includeFriction = e.target.checked; renderActiveTab(); });

  dom.mainContent.querySelectorAll('[data-exp-preview]').forEach(btn => {
    btn.addEventListener('click', () => { exportOpts.previewTab = btn.dataset.expPreview; renderActiveTab(); });
  });

  const triggerRangePrint = () => {
    dom.printBriefSheet.innerHTML = buildPrintableBriefHtml();
    window.print();
  };
  document.getElementById('expPrintPdfBtn')?.addEventListener('click', triggerRangePrint);
  document.getElementById('quickPrintRangePdfBtn')?.addEventListener('click', triggerRangePrint);

  document.getElementById('expCopyEmailBtn')?.addEventListener('click', () => {
    const { entries, stats } = getFilteredExportData();
    copyText(buildSummaryEmail(entries, stats, exportOpts, state, cleanText), 'Copied summary email to clipboard!');
  });
  document.getElementById('expCsvBtn')?.addEventListener('click', () => {
    const { entries } = getFilteredExportData();
    const fname = `dar-completed-work-${exportOpts.startDate || 'all'}_to_${exportOpts.endDate || 'now'}.csv`;
    downloadFile(fname, buildCsvExport(entries, cleanText), 'text/csv;charset=utf-8');
    showToast('Downloaded Excel/Sheets CSV spreadsheet!');
  });
  document.getElementById('expTxtBtn')?.addEventListener('click', () => {
    const { entries, stats } = getFilteredExportData();
    const fname = `dar-impact-report-${exportOpts.startDate || 'all'}_to_${exportOpts.endDate || 'now'}.txt`;
    downloadFile(fname, buildTextOrMarkdownDoc(entries, stats, exportOpts, state, cleanText, false), 'text/plain;charset=utf-8');
    showToast('Downloaded plain-text report (.txt)!');
  });
  document.getElementById('expMdBtn')?.addEventListener('click', () => {
    const { entries, stats } = getFilteredExportData();
    const fname = `dar-impact-report-${exportOpts.startDate || 'all'}_to_${exportOpts.endDate || 'now'}.md`;
    downloadFile(fname, buildTextOrMarkdownDoc(entries, stats, exportOpts, state, cleanText, true), 'text/markdown;charset=utf-8');
    showToast('Downloaded Markdown report (.md)!');
  });
  document.getElementById('expHtmlBtn')?.addEventListener('click', () => {
    const { entries, stats } = getFilteredExportData();
    const fname = `dar-executive-report-${exportOpts.startDate || 'all'}_to_${exportOpts.endDate || 'now'}.html`;
    downloadFile(fname, buildStyledReportHtml(entries, stats, exportOpts, state, cleanHtml, { standalone: true }), 'text/html;charset=utf-8');
    showToast('Downloaded standalone styled HTML report!');
  });
  document.getElementById('copyBriefEmailBtn')?.addEventListener('click', () => {
    const box = document.getElementById('execEmailPreview');
    if (box) copyText(box.textContent, 'Copied 1-page executive email brief');
  });
  document.getElementById('addFrictionForm')?.addEventListener('submit', (e) => {
    e.preventDefault();
    state.frictionLog.unshift({
      id: 'fr-' + Date.now(),
      date: state.simDate,
      owner: document.getElementById('frOwnerInput').value.trim(),
      category: document.getElementById('frCatInput').value.trim(),
      title: document.getElementById('frTitleInput').value.trim(),
      impact: document.getElementById('frImpactInput').value.trim(),
      status: 'Logged'
    });
    persistState(); renderActiveTab(); showToast('Friction receipt logged');
  });

  // Settings Tab
  document.getElementById('setInterviewToggle')?.addEventListener('change', (e) => {
    if (sessionRole === 'interview') return;
    state.settings.interviewMode = e.target.checked;
    persistState(); renderActiveTab();
  });
  document.getElementById('setPolishToggle')?.addEventListener('change', (e) => {
    state.settings.polishFriction = e.target.checked;
    persistState(); renderActiveTab();
  });
  document.getElementById('setWhiteLabelToggle')?.addEventListener('change', (e) => {
    state.settings.fullWhiteLabel = e.target.checked;
    persistState(); renderActiveTab();
  });
  document.getElementById('exportJsonBtn')?.addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dar-command-backup-${state.simDate}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('JSON backup downloaded');
  });
  document.getElementById('importJsonInput')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state = { ...buildSeedState(), ...JSON.parse(reader.result) };
        persistState(); renderActiveTab(); showToast('Backup restored cleanly');
      } catch { showToast('Invalid JSON backup file'); }
    };
    reader.readAsText(file);
  });
  document.getElementById('syncCloudNowBtn')?.addEventListener('click', async () => {
    const res = await pushCloudState(state);
    showToast(res.ok && res.mode !== 'local' && res.mode !== 'local-only' ? `Synced to ${res.mode}` : 'Local browser mode (or Demo sandbox)');
  });
  document.getElementById('reopenAllTutorialsBtn')?.addEventListener('click', () => {
    state.tutorialCollapsed = {};
    persistState();
    renderActiveTab();
    showToast('All 8 page tutorials expanded');
  });
  document.getElementById('resetSeedBtn')?.addEventListener('click', () => {
    if (confirm('Reset all local edits back to the audited DAR seed data?')) {
      state = buildSeedState();
      persistState(); renderActiveTab(); showToast('Workspace reset');
    }
  });
}

// =========================================================================
// LOCK SCREEN (DUAL-PASSCODE) & TOP CHROME EVENTS
// =========================================================================
function setLockModeUI(mode) {
  lockMode = mode;
  dom.modeOwnerBtn.classList.toggle('is-active', mode === 'owner');
  dom.modeOwnerBtn.setAttribute('aria-selected', mode === 'owner' ? 'true' : 'false');
  dom.modeInterviewBtn.classList.toggle('is-active', mode === 'interview');
  dom.modeInterviewBtn.setAttribute('aria-selected', mode === 'interview' ? 'true' : 'false');

  dom.passcodeLabel.textContent = mode === 'interview' ? 'Interview Demo Passcode' : 'Owner Workspace Passcode';
  dom.unlockSubmitBtn.textContent = mode === 'interview' ? 'Unlock Interview Demo' : 'Unlock Workspace';
  dom.lockWhiteLabelWrap.hidden = mode !== 'interview';
  dom.lockError.hidden = true;
  dom.passcodeInput.focus();
}

dom.modeOwnerBtn.addEventListener('click', () => setLockModeUI('owner'));
dom.modeInterviewBtn.addEventListener('click', () => setLockModeUI('interview'));

async function enterWorkspace({ role = 'owner', fullWhiteLabel = false } = {}) {
  sessionRole = role;
  if (role === 'interview') {
    // Isolated sandbox seed data — never leaks real live edits or cloud state!
    state = buildSeedState();
    state.settings.interviewMode = true;
    state.settings.fullWhiteLabel = fullWhiteLabel;
    state.settings.polishFriction = true;
    dom.syncStatusPill.textContent = 'Demo Sandbox';
    dom.syncStatusPill.className = 'pill pill-amber';
  } else {
    state = loadLocalState();
    state.settings.interviewMode = false;
    const cloud = await pullCloudState();
    if (cloud.ok && cloud.state) {
      state = cloud.state;
      state.settings.interviewMode = false;
      dom.syncStatusPill.textContent = 'Cloud Synced';
      dom.syncStatusPill.className = 'pill pill-navy';
    }
  }

  dom.lockScreen.hidden = true;
  dom.appShell.hidden = false;
  window.scrollTo({ top: 0 });
  renderActiveTab();
}

dom.unlockForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  dom.lockError.hidden = true;
  const res = await verifyPasscode(dom.passcodeInput.value, lockMode);
  if (res.ok) {
    dom.passcodeInput.value = '';
    const wl = res.role === 'interview' && dom.lockWhiteLabelCheckbox.checked;
    await enterWorkspace({ role: res.role, fullWhiteLabel: wl });
    showToast(res.role === 'interview' ? 'Interview Demo unlocked (anonymized)' : 'Owner Workspace unlocked');
  } else {
    dom.lockError.textContent = res.error;
    dom.lockError.hidden = false;
  }
});

dom.lockBtn.addEventListener('click', () => {
  setSession(null);
  modals.closeModal();
  dom.appShell.hidden = true;
  dom.lockScreen.hidden = false;
  dom.passcodeInput.value = '';
  dom.lockError.hidden = true;
  setLockModeUI('owner');
});

dom.openSmartPasteBtn.addEventListener('click', () => {
  const defaultByTab = {
    brief: 'outreach', ecosystem: 'page', outreach: 'outreach',
    mailchimp: 'mailchimp', staff: 'note', calendar: 'calendar', impact: 'outreach', settings: 'note'
  };
  modals.openSmartPasteModal(defaultByTab[activeTab] || 'outreach');
});

dom.interviewToggleBtn.addEventListener('click', () => {
  if (sessionRole === 'interview') return;
  state.settings.interviewMode = !state.settings.interviewMode;
  persistState();
  renderActiveTab();
  showToast(state.settings.interviewMode ? 'Interview Mode ON' : 'Interview Mode OFF');
});

dom.bannerWhiteLabelToggle.addEventListener('change', (e) => {
  state.settings.fullWhiteLabel = e.target.checked;
  persistState();
  renderActiveTab();
});

dom.simDateInput.addEventListener('change', (e) => {
  if (e.target.value) { state.simDate = e.target.value; persistState(); renderActiveTab(); }
});

dom.quickDateJump.addEventListener('change', (e) => {
  if (e.target.value) {
    state.simDate = e.target.value;
    e.target.value = '';
    persistState();
    renderActiveTab();
    showToast(`Date simulated: ${formatShortDate(state.simDate)}`);
  }
});

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    renderActiveTab();
    window.scrollTo({ top: 0 });
  });
});

// Auto-restore active session on page refresh (if logged in this tab)
const existingSession = getSession();
if (existingSession) {
  enterWorkspace({ role: existingSession.role || 'owner', fullWhiteLabel: false });
}
