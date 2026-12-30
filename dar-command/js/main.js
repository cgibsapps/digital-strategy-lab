// DAR Digital Ops Command Workbench — Main Controller (8 Interactive Modules + Interview Mode)

import { DAR_TEAMS, GATEKEEPERS } from './data/orgData.js';
import { MISSING_CONTENT_MATRIX } from './data/ecosystemData.js';
import { LEAD_TIME_RULES, ANNUAL_CALENDAR, SEASONAL_PLAYBOOKS, MAILCHIMP_DATA } from './data/calendarMailData.js';
import { ESCALATION_STAGES, OUTREACH_TEMPLATES, SELF_SERVE_KITS, JD_SCORECARD, GA4_BASELINE_STATS } from './data/opsTemplatesData.js';
import { scrubText, safeHtml, escapeHtml, scrubNumber } from './engine/privacyEngine.js';
import {
  buildSeedState, loadLocalState, saveLocalState, getAuthToken, setAuthToken,
  verifyPasscode, pullCloudState, pushCloudState
} from './engine/stateStore.js';
import {
  buildDailyBrief, getEscalationStatus, formatShortDate, subtractWeeks
} from './engine/dailyAdvisor.js';

let state = loadLocalState();
let activeTab = 'brief';
let ecoFilters = { query: '', site: 'all', status: 'all' };
let composerDraft = {
  templateId: OUTREACH_TEMPLATES[0].id,
  contactId: GATEKEEPERS[0].id,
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

// DOM refs
const dom = {
  lockScreen: document.getElementById('lockScreen'),
  unlockForm: document.getElementById('unlockForm'),
  passcodeInput: document.getElementById('passcodeInput'),
  lockError: document.getElementById('lockError'),
  enterInterviewBtn: document.getElementById('enterInterviewBtn'),
  enterWhiteLabelBtn: document.getElementById('enterWhiteLabelBtn'),
  appShell: document.getElementById('appShell'),
  interviewBanner: document.getElementById('interviewBanner'),
  interviewBannerText: document.getElementById('interviewBannerText'),
  bannerWhiteLabelToggle: document.getElementById('bannerWhiteLabelToggle'),
  workspaceHeading: document.getElementById('workspaceHeading'),
  workspaceSubheading: document.getElementById('workspaceSubheading'),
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
  showToast._t = setTimeout(() => { dom.toast.hidden = true; }, 2600);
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

function persistState() {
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

function findGatekeeper(id) {
  return GATEKEEPERS.find(g => g.id === id) || GATEKEEPERS[0];
}

function findPage(id) {
  return state.pages.find(p => p.id === id) || null;
}

function statusPillClass(status) {
  const s = String(status || '').toLowerCase();
  if (s.includes('urgent') || s.includes('blocked')) return 'pill-crimson';
  if (s.includes('needs') || s.includes('nudges') || s.includes('waiting')) return 'pill-amber';
  if (s.includes('healthy') || s.includes('fast') || s.includes('received') || s.includes('published') || s.includes('done')) return 'pill-green';
  if (s.includes('watch') || s.includes('proposed')) return 'pill-blue';
  return 'pill-neutral';
}

function buildComposerPreview() {
  const tpl = OUTREACH_TEMPLATES.find(t => t.id === composerDraft.templateId) || OUTREACH_TEMPLATES[0];
  const gk = findGatekeeper(composerDraft.contactId);
  const pg = findPage(composerDraft.pageId);
  const rawFirst = gk.name.split(' ')[0].replace(/[^a-zA-Z]/g, '') || 'there';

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
    to: scrubText(gk.email, state.settings),
    contactName: scrubText(gk.name, state.settings),
    subject: scrubText(rawSubject, state.settings),
    body: scrubText(rawBody, state.settings),
    teamsText: scrubText(`Hi ${rawFirst} — quick async ping about ${composerDraft.topic || 'our page update'} (${pg ? pg.title : 'DAR Web'}): ${rawBody.split('\n\n').slice(1, 3).join(' ')}`, state.settings)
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
  const im = state.settings.interviewMode;
  const wl = state.settings.fullWhiteLabel;

  dom.interviewBanner.hidden = !im;
  dom.bannerWhiteLabelToggle.checked = wl;
  dom.interviewBannerText.textContent = wl
    ? 'Full White-Label Mode ON: Institution, domains, staff names, donor details, and internal notes are anonymized.'
    : 'Interview Mode ON (Q25 Default): Staff names, emails, donor names, and sensitive figures are scrubbed live.';

  dom.interviewToggleBtn.classList.toggle('is-on', im);
  dom.interviewToggleBtn.setAttribute('aria-pressed', im ? 'true' : 'false');
  dom.interviewToggleLabel.textContent = im ? 'Interview Mode: ON' : 'Interview Mode: OFF';

  dom.workspaceHeading.textContent = scrubText('DAR Digital Ops Command', state.settings);
  dom.workspaceSubheading.textContent = scrubText('alum.howard.edu • giving.howard.edu • dar.howard.edu • Mailchimp', state.settings);
  dom.simDateInput.value = state.simDate;

  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.toggle('is-active', btn.dataset.tab === activeTab);
  });
}

// =========================================================================
// TAB 1: 9:00 AM BRIEF (Q26 EXACT 5-PILLAR HOME SCREEN)
// =========================================================================
function renderBriefTab() {
  const s = state.settings;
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
    <div class="stack">
      ${showEarlyBirdAlert ? `
        <div class="alert-strip">
          <div>
            <strong>IMMEDIATE ACTION (${formatShortDate(state.simDate)}): Charter Day Early Bird Price Flip &amp; Layout Glitch</strong>
            <div class="small soft">${safeHtml('Early Bird ($550) copy on /CharterDay and /CharterDayDinner expires Dec 31, 2026 and switches to $750 on Jan 1. Also remove the duplicated Sponsorship block, 2024 100th Dinner graphic, and 20000 zip typo.', s)}</div>
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-primary btn-sm" data-nav="ecosystem">Open Fix Checklist</button>
            <button type="button" class="btn btn-secondary btn-sm" data-quick-draft="tpl-signoff|gk-maria|pg-cd-dinner">Draft FYI to ${safeHtml('Maria Martineau', s)}</button>
          </div>
        </div>
      ` : ''}

      <!-- 4 Top Telemetry Cards -->
      <div class="grid-4">
        <div class="stat-card">
          <div class="stat-label">Follow-Up Nudges Due</div>
          <div class="stat-val">${dueNudges.length} <span class="small muted">/ ${nudges.length} open</span></div>
          <div class="stat-sub">Auto-tracked on Day 2 → 4 → 8 → 12 ladder</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Active Season Window</div>
          <div class="stat-val" style="font-size:21px;">${safeHtml(brief.monthObj.window, s)}</div>
          <div class="stat-sub"><span class="pill ${brief.monthObj.isDowntime ? 'pill-green' : 'pill-navy'}">${safeHtml(brief.monthObj.seasonType, s)}</span></div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Next Mailchimp Send</div>
          <div class="stat-val">${brief.mailDaysLeft >= 0 ? `${brief.mailDaysLeft}d` : 'Due'}</div>
          <div class="stat-sub">${safeHtml(state.mailchimp.nextIssueTitle, s)} &bull; QA ${qaCompleted}/${qaTotal}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">Async &amp; Solo Autonomy</div>
          <div class="stat-val">${soloDoneCount}/${state.cleanupQueue.length}</div>
          <div class="stat-sub">${asyncMeetings} team syncs shifted to async &bull; Remote proof</div>
        </div>
      </div>

      <!-- Pillar 1 & Pillar 2 -->
      <div class="grid-2">
        <!-- 1. Today's Outreach & Follow-Up Nudges Due -->
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">9 AM Priority #1</div>
              <h2 class="card-title">Outreach &amp; Follow-Up Nudges Due</h2>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-nav="outreach">Manage All &rarr;</button>
          </div>
          <div class="item-list">
            ${nudges.slice(0, 5).map(({ item, esc }) => {
              const gk = findGatekeeper(item.contactId);
              return `
                <div class="list-row">
                  <div class="list-row-top">
                    <strong>${safeHtml(item.title, s)}</strong>
                    <span class="pill pill-${esc.color}">${escapeHtml(esc.stageLabel)}</span>
                  </div>
                  <div class="small muted">
                    To: <strong>${safeHtml(gk.name, s)}</strong> &bull; Sent ${formatShortDate(item.sentDate)} (${esc.elapsedDays}d ago) &bull; ${escapeHtml(esc.nextBumpText)}
                  </div>
                  <div class="action-row">
                    <button type="button" class="btn btn-primary btn-sm" data-quick-draft="${esc.recommendedTemplateId || 'tpl-nudge-gentle'}|${item.contactId}|${item.pageId || ''}|${escapeHtml(item.title)}">Draft ${esc.elapsedDays >= 8 ? 'Day-8 Firm' : 'Bump'}</button>
                    <button type="button" class="btn btn-secondary btn-sm" data-mark-outreach="${item.id}|Received">Mark Received</button>
                  </div>
                </div>
              `;
            }).join('') || '<p class="muted">Zero overdue follow-ups. Everything waiting on colleagues is cleared.</p>'}
          </div>
        </section>

        <!-- 2. Daily Seasonal Page Recommendations -->
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">9 AM Priority #2 &bull; ${safeHtml(brief.activePlaybook.title, s)}</div>
              <h2 class="card-title">Daily Page Suggestions</h2>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-nav="calendar">Playbooks &rarr;</button>
          </div>
          <p class="small soft">${safeHtml(brief.monthObj.dailyFocus, s)}</p>
          <div class="item-list">
            ${brief.suggestions.map(sug => `
              <div class="list-row">
                <div class="list-row-top">
                  <strong>${safeHtml(sug.pageTitle, s)}</strong>
                  <span class="pill ${sug.priority === 'URGENT' ? 'pill-crimson' : sug.priority === 'SOLO WIN' ? 'pill-green' : 'pill-navy'}">${escapeHtml(sug.priority)}</span>
                </div>
                <div class="small muted"><strong>Why now:</strong> ${safeHtml(sug.why, s)}</div>
                <div class="small"><strong>Do today:</strong> ${safeHtml(sug.action, s)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>

      <!-- Pillar 3, 4 & 5 -->
      <div class="grid-3">
        <!-- 3. Active Mailchimp Countdown & Missing Pieces -->
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">9 AM Priority #3</div>
              <h2 class="card-title">Mailchimp Countdown</h2>
            </div>
            <span class="pill pill-navy">${brief.mailDaysLeft >= 0 ? `T-${brief.mailDaysLeft} Days` : 'Send Window'}</span>
          </div>
          <p class="small"><strong>Next Issue:</strong> ${safeHtml(state.mailchimp.nextIssueTitle, s)} (${formatShortDate(state.mailchimp.targetSendDate)})</p>
          <p class="small muted">Pre-flight QA: <strong>${qaCompleted} of ${qaTotal}</strong> checks complete. Web archive synced: <strong>${state.mailchimp.webArchiveTriggered ? 'Yes' : 'Pending'}</strong>.</p>
          <div class="list-row" style="margin-bottom:10px;background:var(--surface-alt);">
            <div class="small"><strong>January Quick Win:</strong> ${safeHtml('Verify CRM/CSV sync with Crystal Page & replace 7 raw import tags with clean segments so you report Open Rate + CTR for the first time.', s)}</div>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-nav="mailchimp">Open Mailchimp Studio &rarr;</button>
        </section>

        <!-- 4. Open Blockers & Lead-Time Triggers -->
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">9 AM Priority #4</div>
              <h2 class="card-title">Lead-Time Triggers &amp; Blockers</h2>
            </div>
            <button type="button" class="btn btn-ghost btn-sm" data-nav="impact">Friction Log &rarr;</button>
          </div>
          <div class="item-list">
            ${brief.outreachTriggers.length ? brief.outreachTriggers.map(tr => `
              <div class="list-row">
                <div class="list-row-top">
                  <strong class="small">${safeHtml(tr.title, s)}</strong>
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
              <div class="small muted">${safeHtml(state.frictionLog[0]?.title || '', s)}</div>
            </div>
          </div>
        </section>

        <!-- 5. Quick-Launch Outlook & Teams Buttons -->
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">9 AM Priority #5 &bull; Async-First</div>
              <h2 class="card-title">1-Click Colleague Launchers</h2>
            </div>
          </div>
          <p class="small muted">Eliminate hallway chasing and unnecessary meetings — fire structured 2-minute async prompts straight into Outlook or Teams.</p>
          <div class="item-list">
            <button type="button" class="btn btn-secondary" data-quick-draft="tpl-event|gk-bilal-timea|pg-alum-events|Q1 Alumni Events">Draft: Request Alumni Events</button>
            <button type="button" class="btn btn-secondary" data-quick-draft="tpl-stats|gk-crystal|pg-giving-ygaw|Your Gift At Work Stats">Draft: Request 2025/26 Giving Stats</button>
            <button type="button" class="btn btn-secondary" data-quick-draft="tpl-newsletter|gk-kortnee|pg-alum-bty|January 2027 Issue">Draft: Beyond the Yard Content Call</button>
            <button type="button" class="btn btn-secondary" data-quick-draft="tpl-profile|gk-jennifer-oboh|pg-dar-team|New Hire Profiles.Howard.edu">Draft: HR Profiles.Howard.edu Sync</button>
            <button type="button" class="btn btn-primary" data-nav="impact">Generate 1-Page Impact Brief</button>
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
  const s = state.settings;
  const filtered = state.pages.filter(p => {
    const q = ecoFilters.query.toLowerCase();
    const textMatch = !q || scrubText(`${p.title} ${p.url} ${p.whyUpdate} ${p.suggestedUpdate} ${p.embedTarget}`, s).toLowerCase().includes(q);
    const siteMatch = ecoFilters.site === 'all' || p.site === ecoFilters.site;
    const statusMatch = ecoFilters.status === 'all' || p.status === ecoFilters.status;
    return textMatch && siteMatch && statusMatch;
  });

  return `
    <div class="stack">
      <!-- Page Inventory & Update Playbook -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Audited Across 709 Sitemap URLs + Dec 2026 Live Screenshots</div>
            <h2 class="card-title">DAR Web Ecosystem &amp; Page Update Playbook</h2>
          </div>
          <div class="action-row">
            <span class="pill pill-crimson">${state.pages.filter(p => p.status === 'Urgent Fix').length} Urgent</span>
            <span class="pill pill-amber">${state.pages.filter(p => p.status === 'Needs Update').length} Needs Update</span>
            <span class="pill pill-green">${state.pages.filter(p => p.embedDone).length}/${state.pages.length} Team-Embedded</span>
          </div>
        </div>

        <div class="filter-row">
          <input id="ecoSearchInput" type="search" class="text-input" placeholder="Search pages, issues, teams..." value="${escapeHtml(ecoFilters.query)}">
          <select id="ecoSiteFilter" class="select-input">
            <option value="all" ${ecoFilters.site === 'all' ? 'selected' : ''}>All 3 Domains</option>
            <option value="alum" ${ecoFilters.site === 'alum' ? 'selected' : ''}>${safeHtml('alum.howard.edu', s)}</option>
            <option value="giving" ${ecoFilters.site === 'giving' ? 'selected' : ''}>${safeHtml('giving.howard.edu', s)}</option>
            <option value="dar" ${ecoFilters.site === 'dar' ? 'selected' : ''}>${safeHtml('dar.howard.edu', s)}</option>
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
                <th>Team Contact Embed (Q8 Blueprint)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(p => {
                const gk = findGatekeeper(p.contactId);
                return `
                  <tr>
                    <td style="min-width:200px;">
                      <strong>${safeHtml(p.title, s)}</strong><br>
                      <span class="mono small muted">${safeHtml(p.url.replace('https://', ''), s)}</span><br>
                      <span class="pill pill-neutral" style="margin-top:4px;">${escapeHtml(p.category)}</span>
                    </td>
                    <td style="min-width:140px;">
                      <span class="pill ${statusPillClass(p.status)}">${escapeHtml(p.status)}</span>
                      <div class="small muted" style="margin-top:6px;">Freq: ${escapeHtml(p.frequency)}</div>
                      <div class="small muted">Lead: <strong>${p.leadWeeks} wks</strong></div>
                      <div class="small muted">Logged: ${formatShortDate(p.lastUpdated)}</div>
                    </td>
                    <td style="min-width:280px;">
                      <div class="small"><strong>State:</strong> ${safeHtml(p.whyUpdate, s)}</div>
                      <div class="small soft" style="margin-top:5px;"><strong>Next move:</strong> ${safeHtml(p.suggestedUpdate, s)}</div>
                    </td>
                    <td style="min-width:170px;">
                      <div class="small"><strong>${safeHtml(p.embedTarget, s)}</strong></div>
                      <div class="small muted" style="margin-top:4px;">Owner: ${safeHtml(gk.name, s)}</div>
                      <label class="small" style="display:inline-flex;align-items:center;gap:5px;margin-top:6px;cursor:pointer;">
                        <input type="checkbox" data-toggle-embed="${p.id}" ${p.embedDone ? 'checked' : ''}>
                        <span>Team block live</span>
                      </label>
                    </td>
                    <td style="min-width:145px;">
                      <div class="stack" style="gap:6px;">
                        <button type="button" class="btn btn-primary btn-sm" data-quick-draft="tpl-event|${p.contactId}|${p.id}|${escapeHtml(p.title)}">Draft Outreach</button>
                        <button type="button" class="btn btn-secondary btn-sm" data-mark-page-healthy="${p.id}">Mark Updated</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Independent Downtime UX/CRO & Sitemap Cleanup Queue -->
      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">Q11 + Q22 Zero-Waiting Wins</div>
              <h2 class="card-title">Independent Solo Cleanup &amp; SEO Queue</h2>
            </div>
            <span class="pill pill-green">${state.cleanupQueue.filter(c => c.done).length}/${state.cleanupQueue.length} Done</span>
          </div>
          <p class="small muted">Tasks you can ship independently during quiet hours without waiting on colleagues — every checked item automatically feeds your Monthly Impact Brief.</p>
          <div class="item-list">
            ${state.cleanupQueue.map(c => `
              <label class="check-item ${c.done ? 'is-done' : ''}">
                <input type="checkbox" data-toggle-cleanup="${c.id}" ${c.done ? 'checked' : ''}>
                <div>
                  <div class="action-row" style="margin-bottom:3px;">
                    <strong>${safeHtml(c.title, s)}</strong>
                    <span class="pill pill-navy">${escapeHtml(c.count)}</span>
                    <span class="pill pill-neutral">${escapeHtml(c.effort)}</span>
                  </div>
                  <div class="small muted">${safeHtml(c.detail, s)}</div>
                </div>
              </label>
            `).join('')}
          </div>
        </section>

        <!-- Q12 Missing Content Matrix -->
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">Q12 Strategic Content Audit</div>
              <h2 class="card-title">Missing Content Visitors Expect</h2>
            </div>
          </div>
          <p class="small muted">High-value gaps across ${safeHtml('alum, giving, and dar.howard.edu', s)} that turn passive brochure pages into high-trust donor and alumni destinations.</p>
          <div class="item-list">
            ${MISSING_CONTENT_MATRIX.map(m => `
              <div class="list-row">
                <div class="list-row-top">
                  <strong>${safeHtml(m.gap, s)}</strong>
                  <span class="pill pill-amber">${escapeHtml(m.site.toUpperCase())}</span>
                </div>
                <div class="small muted">${safeHtml(m.visitorExpectation, s)}</div>
                <div class="small"><strong>How to fill:</strong> ${safeHtml(m.howToFill, s)} <span class="muted">(${safeHtml(m.owner, s)})</span></div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}

// =========================================================================
// TAB 3: OUTREACH, Q21 ESCALATION LADDER & SELF-SERVE ASYNC KITS
// =========================================================================
function renderOutreachTab() {
  const s = state.settings;
  const preview = buildComposerPreview();
  const mailtoUrl = makeMailtoHref(preview.to, preview.subject, preview.body);

  return `
    <div class="stack">
      <!-- Q21 5-Stage Escalation Ladder -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q21 Workplace-Calibrated Escalation Protocol</div>
            <h2 class="card-title">5-Stage Async Follow-Up Ladder</h2>
          </div>
        </div>
        <div class="ladder-grid">
          ${ESCALATION_STAGES.map(st => `
            <div class="ladder-step">
              <span class="pill pill-${st.color}" style="margin-bottom:6px;">Day ${st.day}</span>
              <strong>${escapeHtml(st.label.replace(/^Day \d+ — /, ''))}</strong>
              <div class="small muted">${escapeHtml(st.hint)}</div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- 1-Click Outreach Composer + Live Tracker -->
      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">Q19 Outlook &amp; Teams Launcher &bull; Q20 Templates</div>
              <h2 class="card-title">1-Click Colleague Request Composer</h2>
            </div>
          </div>

          <div class="stack" style="gap:12px;">
            <div>
              <label class="field-label" for="tplSelect">Request Template</label>
              <select id="tplSelect" class="select-input">
                ${OUTREACH_TEMPLATES.map(t => `<option value="${t.id}" ${t.id === composerDraft.templateId ? 'selected' : ''}>${safeHtml(t.name, s)}</option>`).join('')}
              </select>
            </div>

            <div class="grid-2" style="gap:10px;">
              <div>
                <label class="field-label" for="gkSelect">Recipient</label>
                <select id="gkSelect" class="select-input">
                  ${GATEKEEPERS.map(g => `<option value="${g.id}" ${g.id === composerDraft.contactId ? 'selected' : ''}>${safeHtml(g.name, s)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="field-label" for="pageSelect">Related Page (Optional)</label>
                <select id="pageSelect" class="select-input">
                  <option value="">General / Multiple Pages</option>
                  ${state.pages.map(p => `<option value="${p.id}" ${p.id === composerDraft.pageId ? 'selected' : ''}>${safeHtml(p.title, s)}</option>`).join('')}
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
              <button type="button" class="btn btn-secondary" id="copyEmailBtn">Copy Subject + Body</button>
              <button type="button" class="btn btn-secondary" id="copyTeamsBtn">Copy Short Teams Ping</button>
              <button type="button" class="btn btn-ghost" id="logSentBtn">+ Log Sent &amp; Start Clock</button>
            </div>
          </div>
        </section>

        <!-- Active Colleague Request Tracker -->
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">Automatic Day-2 / 4 / 8 / 12 Radar</div>
              <h2 class="card-title">Active Colleague Requests (${state.outreach.length})</h2>
            </div>
          </div>
          <div class="item-list">
            ${state.outreach.map(item => {
              const gk = findGatekeeper(item.contactId);
              const esc = getEscalationStatus(item, state.simDate);
              return `
                <div class="list-row ${item.status !== 'Waiting' ? 'is-done' : ''}">
                  <div class="list-row-top">
                    <strong>${safeHtml(item.title, s)}</strong>
                    <span class="pill pill-${esc.color}">${escapeHtml(esc.stageLabel)}</span>
                  </div>
                  <div class="small muted">
                    <strong>${safeHtml(gk.name, s)}</strong> (${escapeHtml(item.channel)}) &bull; Sent ${formatShortDate(item.sentDate)} &bull; Due ${formatShortDate(item.dueDate)}
                  </div>
                  <div class="small soft">${safeHtml(item.notes, s)}</div>
                  <div class="action-row">
                    ${item.status === 'Waiting' ? `
                      <button type="button" class="btn btn-primary btn-sm" data-quick-draft="${esc.recommendedTemplateId || 'tpl-nudge-gentle'}|${item.contactId}|${item.pageId || ''}|${escapeHtml(item.title)}">Draft Next Nudge</button>
                      <button type="button" class="btn btn-secondary btn-sm" data-mark-outreach="${item.id}|Received">Mark Received</button>
                      <button type="button" class="btn btn-ghost btn-sm" data-reset-clock="${item.id}">Reset Clock Today</button>
                    ` : `
                      <button type="button" class="btn btn-ghost btn-sm" data-mark-outreach="${item.id}|Waiting">Re-Open</button>
                    `}
                    <button type="button" class="btn btn-danger btn-sm" data-delete-outreach="${item.id}">Remove</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
        </section>
      </div>

      <!-- Q22 Self-Serve Async Submission Kits -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q22 Async Content Engine &bull; Replaces Unnecessary Meetings</div>
            <h2 class="card-title">Self-Serve Content Submission Kits</h2>
          </div>
        </div>
        <p class="small muted">Paste any kit into an Outlook email or Teams chat so colleagues send clean, complete inputs in 2 minutes instead of vague 2-line emails.</p>
        <div class="grid-2">
          ${SELF_SERVE_KITS.map(kit => `
            <div class="list-row">
              <div class="list-row-top">
                <strong>${safeHtml(kit.title, s)}</strong>
                <button type="button" class="btn btn-secondary btn-sm" data-copy-kit="${kit.id}">Copy Kit</button>
              </div>
              <div class="small muted">For: ${safeHtml(kit.forWho, s)}</div>
              <div class="output-box" style="font-size:11.5px;">${safeHtml(kit.copyText, s)}</div>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

// =========================================================================
// TAB 4: MAILCHIMP & EMAIL COMMAND (JAN 2027 TAKEOVER)
// =========================================================================
function renderMailchimpTab() {
  const s = state.settings;
  const qaDoneCount = Object.values(state.mailchimp.qaDone).filter(Boolean).length;

  const utmSlug = (repurposeInput.headline || 'story').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '').slice(0, 28);
  const utmUrl = `${repurposeInput.url}${repurposeInput.url.includes('?') ? '&' : '?'}utm_source=mailchimp&utm_medium=email&utm_campaign=bty_${utmSlug}`;

  const repurposedPromo = `DRUPAL PROMO CARD:
Title: ${repurposeInput.headline}
Body: ${repurposeInput.summary}
Button: ${repurposeInput.cta} -> ${repurposeInput.url}

MAILCHIMP FEATURE BLURB (WITH UTM TRACKING):
Headline: ${repurposeInput.headline}
Copy: ${repurposeInput.summary}
CTA Button: ${repurposeInput.cta} -> ${utmUrl}

ALUMNI EVENTS / NEWS SIDEBAR SNIPPET:
• ${repurposeInput.headline} — ${repurposeInput.summary.split('.')[0]}. [${repurposeInput.cta}]`;

  return `
    <div class="stack">
      <!-- Top Control: Next Issue + Unified Web Sync (Q18) -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q18 Unified Web + Email Calendar &bull; Jan 2027 Handoff</div>
            <h2 class="card-title">Active Mailchimp Send &amp; Paired Web Trigger</h2>
          </div>
          <span class="pill ${state.mailchimp.webArchiveTriggered ? 'pill-green' : 'pill-amber'}">
            ${state.mailchimp.webArchiveTriggered ? 'Web Archive Synced' : 'Web Archive Pending Send'}
          </span>
        </div>

        <div class="grid-3" style="margin-bottom:14px;">
          <div>
            <label class="field-label" for="mcIssueInput">Active Campaign / Newsletter Issue</label>
            <input id="mcIssueInput" type="text" class="text-input" value="${escapeHtml(state.mailchimp.nextIssueTitle)}">
          </div>
          <div>
            <label class="field-label" for="mcDateInput">Target Send Date</label>
            <input id="mcDateInput" type="date" class="text-input" value="${escapeHtml(state.mailchimp.targetSendDate)}">
          </div>
          <div style="display:flex;align-items:flex-end;gap:8px;">
            <button type="button" class="btn btn-primary" id="mcMarkSentBtn">Mark Sent &amp; Trigger Web Sync</button>
          </div>
        </div>

        <div class="grid-2">
          <!-- Pre-Flight QA Checklist -->
          <div>
            <h3 style="font-size:15px;margin-bottom:8px;">Pre-Flight QA Checklist (${qaDoneCount}/${MAILCHIMP_DATA.preflightChecklist.length})</h3>
            <div class="item-list">
              ${MAILCHIMP_DATA.preflightChecklist.map(chk => {
                const checked = Boolean(state.mailchimp.qaDone[chk.id]);
                return `
                  <label class="check-item ${checked ? 'is-done' : ''}">
                    <input type="checkbox" data-toggle-qa="${chk.id}" ${checked ? 'checked' : ''}>
                    <span class="small">${safeHtml(chk.label, s)}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>

          <!-- Tag Cleanup & Segment Architecture -->
          <div>
            <h3 style="font-size:15px;margin-bottom:8px;">Mailchimp Tag Cleanup &rarr; Clean Segments</h3>
            <p class="small muted">Currently Mailchimp has 7 ad-hoc tags and zero segments. Cleaning these in January unlocks real targeting &amp; reporting.</p>
            <div class="table-wrap" style="margin-bottom:12px;">
              <table class="data-table">
                <thead><tr><th>Current Tag</th><th>Status</th><th>Cleanup Action</th></tr></thead>
                <tbody>
                  ${MAILCHIMP_DATA.currentTags.map(t => `
                    <tr>
                      <td class="mono small">${escapeHtml(t.tag)}</td>
                      <td><span class="pill ${t.status.includes('Keep') ? 'pill-green' : 'pill-amber'}">${escapeHtml(t.status)}</span></td>
                      <td class="small">${safeHtml(t.fix, s)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <div class="list-row" style="background:var(--navy-soft);border-color:#C6D6E8;">
              <strong class="small">Recommended Starter Segments:</strong>
              <div class="small">${MAILCHIMP_DATA.recommendedSegments.map(seg => `• ${safeHtml(seg, s)}`).join('<br>')}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Current vs. Recommended Alumni Email Program -->
      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">Q16 Current Program Audit</div>
              <h2 class="card-title">Existing Alumni &amp; Donor Emails</h2>
            </div>
          </div>
          <div class="item-list">
            ${MAILCHIMP_DATA.existingEmails.map(em => `
              <div class="list-row">
                <div class="list-row-top">
                  <strong>${safeHtml(em.name, s)}</strong>
                  <span class="pill pill-navy">${escapeHtml(em.frequency)}</span>
                </div>
                <div class="small muted">Audience: ${escapeHtml(em.audience)} &bull; Approvers: ${safeHtml(em.approvers, s)}</div>
                <div class="small"><strong>Web Pairing:</strong> ${safeHtml(em.webPair, s)}</div>
                <div class="small soft"><strong>Your Move:</strong> ${safeHtml(em.action, s)}</div>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">Q17 High-ROI Expansion Pitch</div>
              <h2 class="card-title">Missing Emails Worth Pitching</h2>
            </div>
          </div>
          <p class="small muted">Low-lift additions that raise alumni engagement, fix the empty events calendar, and position you as Digital Strategy Lead (not just an email uploader).</p>
          <div class="item-list">
            ${MAILCHIMP_DATA.missingEmailsPitch.map(mp => `
              <div class="list-row">
                <div class="list-row-top">
                  <strong>${safeHtml(mp.name, s)}</strong>
                  <span class="pill pill-green">${escapeHtml(mp.priority)}</span>
                </div>
                <div class="small">${safeHtml(mp.why, s)}</div>
                <div class="small muted">Effort: ${escapeHtml(mp.effort)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>

      <!-- Q22 Cross-Channel Content Repurposing Helper -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q22 Multiply One Asset Across Web + Email</div>
            <h2 class="card-title">Cross-Channel Content Repurposing Helper</h2>
          </div>
          <button type="button" class="btn btn-primary btn-sm" id="copyRepurposeBtn">Copy All 3 Formats</button>
        </div>
        <div class="grid-2">
          <div class="stack" style="gap:10px;">
            <div>
              <label class="field-label" for="repHeadline">Source Story / Campaign Headline</label>
              <input id="repHeadline" type="text" class="text-input" value="${escapeHtml(repurposeInput.headline)}">
            </div>
            <div>
              <label class="field-label" for="repSummary">2-Sentence Summary (from Howard Magazine, YouTube, or GiveCampus)</label>
              <textarea id="repSummary" class="textarea-input" style="min-height:90px;">${escapeHtml(repurposeInput.summary)}</textarea>
            </div>
            <div class="grid-2" style="gap:10px;">
              <div>
                <label class="field-label" for="repUrl">Destination URL</label>
                <input id="repUrl" type="url" class="text-input" value="${escapeHtml(repurposeInput.url)}">
              </div>
              <div>
                <label class="field-label" for="repCta">Button CTA</label>
                <input id="repCta" type="text" class="text-input" value="${escapeHtml(repurposeInput.cta)}">
              </div>
            </div>
          </div>
          <div class="output-box" id="repurposeOutputBox">${safeHtml(repurposedPromo, s)}</div>
        </div>
      </section>
    </div>
  `;
}

// =========================================================================
// TAB 5: STAFF DIRECTORY, GATEKEEPERS & MEETING CADENCE
// =========================================================================
function renderStaffTab() {
  const s = state.settings;
  const allStaff = DAR_TEAMS.flatMap(t => t.keyStaff.map(st => ({ ...st, teamName: t.name })));
  const unlistedCount = allStaff.filter(st => !st.listedOnSite).length;

  return `
    <div class="stack">
      <!-- Gatekeeper Reach Playbook -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q7 Information Gatekeepers &amp; Routing Rules</div>
            <h2 class="card-title">Key Colleagues &amp; Best Reach Channels</h2>
          </div>
          <span class="pill pill-amber">${unlistedCount} Active Staff Missing from Meet the Team</span>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Colleague &amp; Role</th>
                <th>Pages / Info They Hold</th>
                <th>Responsiveness</th>
                <th>Best Channel &amp; Playbook Note</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              ${GATEKEEPERS.map(g => `
                <tr>
                  <td style="min-width:190px;">
                    <strong>${safeHtml(g.name, s)}</strong><br>
                    <span class="small muted">${safeHtml(g.role, s)}</span><br>
                    <span class="mono small muted">${safeHtml(g.email, s)}</span>
                  </td>
                  <td>${safeHtml(g.holds, s)}</td>
                  <td><span class="pill ${statusPillClass(g.responsiveness)}">${safeHtml(g.responsiveness, s)}</span></td>
                  <td>
                    <div class="small"><strong>${safeHtml(g.bestChannel, s)}</strong></div>
                    <div class="small muted" style="margin-top:3px;">${safeHtml(g.privateNote, s)}</div>
                  </td>
                  <td>
                    <button type="button" class="btn btn-secondary btn-sm" data-quick-draft="tpl-checkin|${g.id}||${escapeHtml(g.role)}">Draft Outreach</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Meeting Cadence & Remote/Async Conversion Tracker -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q9 Cadence Radar &bull; Remote-Work Leverage</div>
            <h2 class="card-title">Regular Meetings &amp; Async Conversion Tracker</h2>
          </div>
        </div>
        <p class="small muted">Check "Running Async" as you shift teams from hallway/in-person chasing to 2-minute async check-in kits — proving you manage the full division smoothly without needing physical presence.</p>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Team / Person</th>
                <th>Status &amp; Cadence</th>
                <th>Updates Pulled</th>
                <th>Async / Remote-First Alternative</th>
                <th>Async Status</th>
              </tr>
            </thead>
            <tbody>
              ${state.meetings.map(m => `
                <tr>
                  <td><strong>${safeHtml(m.team, s)}</strong></td>
                  <td>
                    <span class="pill ${m.status === 'Current' ? 'pill-green' : 'pill-blue'}">${escapeHtml(m.status)}</span>
                    <div class="small muted" style="margin-top:4px;">${escapeHtml(m.cadence)}</div>
                  </td>
                  <td class="small">${safeHtml(m.pulls, s)}</td>
                  <td class="small soft">${safeHtml(m.asyncAlternative, s)}</td>
                  <td>
                    <label class="small" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
                      <input type="checkbox" data-toggle-async-meeting="${m.id}" ${m.convertedToAsync ? 'checked' : ''}>
                      <span>${m.convertedToAsync ? 'Running Async' : 'Not Yet'}</span>
                    </label>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Complete 7-Team DAR Directory & Profiles.Howard.edu Audit -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q6 Full Division Roster + Profiles.Howard.edu Audit</div>
            <h2 class="card-title">7 DAR Teams &amp; Public Page Assignments</h2>
          </div>
        </div>
        <div class="grid-2">
          ${DAR_TEAMS.map(team => `
            <div class="list-row">
              <div class="list-row-top">
                <strong>${safeHtml(team.name, s)}</strong>
                <span class="pill pill-navy">${team.keyStaff.length} tracked</span>
              </div>
              <div class="small muted"><strong>Owns:</strong> ${safeHtml(team.owns, s)}</div>
              <div class="small"><strong>Public Pages:</strong> <span class="mono">${safeHtml(team.publicPages.join(', '), s)}</span></div>
              <div style="margin-top:6px;display:flex;flex-direction:column;gap:4px;">
                ${team.keyStaff.map(st => `
                  <div class="small" style="display:flex;justify-content:space-between;gap:8px;border-top:1px dashed var(--border);padding-top:4px;">
                    <span><strong>${safeHtml(st.name, s)}</strong> — ${safeHtml(st.title, s)}</span>
                    <span class="pill ${st.listedOnSite ? 'pill-green' : 'pill-crimson'}">${st.listedOnSite ? 'On Site' : 'Missing Profile'}</span>
                  </div>
                `).join('')}
              </div>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

// =========================================================================
// TAB 6: ANNUAL CALENDAR, LEAD-TIME CLOCK & SEASONAL PLAYBOOKS
// =========================================================================
function renderCalendarTab() {
  const s = state.settings;
  return `
    <div class="stack">
      <!-- Lead Time Rules Strip (Q14) -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q14 Custom Outreach Clock (Your Exact Lead Times)</div>
            <h2 class="card-title">When to First Reach Out Before Every Update</h2>
          </div>
        </div>
        <div class="grid-3">
          ${LEAD_TIME_RULES.map(r => `
            <div class="list-row" style="background:var(--surface-alt);">
              <div class="list-row-top">
                <strong class="small">${safeHtml(r.type, s)}</strong>
                <span class="pill pill-navy">${r.weeksBefore} wks out</span>
              </div>
              <div class="small muted">Follow-up cadence: ${escapeHtml(r.nudgeCadence)}</div>
            </div>
          `).join('')}
        </div>
      </section>

      <!-- 12-Month Calendar Table -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Verified From 2024–2026 Sitemaps &amp; Confirmed 2027 Anchors</div>
            <h2 class="card-title">12-Month DAR Digital Rhythm &amp; Auto-Calculated Outreach Dates</h2>
          </div>
        </div>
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
              ${ANNUAL_CALENDAR.map(m => `
                <tr>
                  <td style="min-width:145px;">
                    <strong>${escapeHtml(m.window)}</strong><br>
                    <span class="pill ${m.isDowntime ? 'pill-green' : 'pill-navy'}" style="margin-top:4px;">${escapeHtml(m.seasonType)}</span>
                  </td>
                  <td style="min-width:300px;">
                    ${m.anchors.map(a => `
                      <div class="small" style="margin-bottom:6px;">
                        <strong>${formatShortDate(a.date)}</strong> — ${safeHtml(a.title, s)}<br>
                        <span class="mono muted">First outreach (${a.leadWeeks}w prior): ${formatShortDate(subtractWeeks(a.date, a.leadWeeks))}</span>
                      </div>
                    `).join('')}
                  </td>
                  <td class="small muted" style="min-width:190px;">${safeHtml(m.pagesImpacted, s)}</td>
                  <td class="small" style="min-width:250px;">${safeHtml(m.dailyFocus, s)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </section>

      <!-- Q22 Seasonal Content Swap Playbooks -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q22 Pre-Built Hero, Promo &amp; CTA Kits</div>
            <h2 class="card-title">Seasonal Content Swap Playbooks</h2>
          </div>
        </div>
        <div class="grid-2">
          ${SEASONAL_PLAYBOOKS.map(pb => `
            <div class="list-row">
              <div class="list-row-top">
                <strong>${safeHtml(pb.title, s)}</strong>
                <span class="pill pill-amber">${escapeHtml(pb.window)}</span>
              </div>
              <div class="small"><strong>Hero / Promo Swap:</strong> ${safeHtml(pb.heroSwap, s)}</div>
              <div class="small muted">
                <strong>Checklist:</strong><br>
                ${pb.ctaChecklist.map(item => `• ${safeHtml(item, s)}`).join('<br>')}
              </div>
              <div class="small soft"><strong>Post-Event Flip:</strong> ${safeHtml(pb.postEventFlip, s)}</div>
            </div>
          `).join('')}
        </div>
      </section>
    </div>
  `;
}

// =========================================================================
// TAB 7: MONTHLY 1-PAGE IMPACT BRIEF, JD SCORECARD & FRICTION LOG
// =========================================================================
function renderImpactTab() {
  const s = state.settings;
  const ib = state.impactBrief;

  const execEmailText = scrubText(`Subject: DAR Monthly Web & Email Impact Brief — ${ib.monthLabel}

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
Christian`, s);

  return `
    <div class="stack">
      <!-- Monthly 1-Page Impact Brief Builder (Raise & Remote Work Lever) -->
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q22 + Part 9 Raise &amp; Remote-Work Proof Engine</div>
            <h2 class="card-title">Monthly 1-Page Web + Email Impact Brief</h2>
          </div>
          <div class="action-row">
            <button type="button" class="btn btn-primary" id="printBriefBtn">Print / Save 1-Page PDF</button>
            <button type="button" class="btn btn-secondary" id="copyBriefEmailBtn">Copy Executive Email</button>
          </div>
        </div>
        <p class="small muted">Pre-seeded with your real FY26 GA4 baseline (${scrubNumber(GA4_BASELINE_STATS.totalUsers, s).toLocaleString()} users, ${scrubNumber(GA4_BASELINE_STATS.totalViews, s).toLocaleString()} views, ${GA4_BASELINE_STATS.engagementRate}% engagement; March Charter Day spike hit ${scrubNumber(GA4_BASELINE_STATS.marchPeak.views, s).toLocaleString()} views). Edit the numbers each month so leadership sees measurable results without hand-holding.</p>

        <div class="grid-4" style="margin-bottom:14px;">
          <div>
            <label class="field-label" for="ibMonth">Reporting Month</label>
            <input id="ibMonth" type="text" class="text-input" value="${escapeHtml(ib.monthLabel)}">
          </div>
          <div>
            <label class="field-label" for="ibUsers">GA4 Total Users</label>
            <input id="ibUsers" type="number" class="text-input" value="${scrubNumber(ib.ga4Users, s)}">
          </div>
          <div>
            <label class="field-label" for="ibOpen">Mailchimp Open Rate (%)</label>
            <input id="ibOpen" type="number" step="0.1" class="text-input" value="${ib.mailOpenRate}">
          </div>
          <div>
            <label class="field-label" for="ibCtr">Mailchimp CTR (%)</label>
            <input id="ibCtr" type="number" step="0.1" class="text-input" value="${ib.mailCtr}">
          </div>
          <div>
            <label class="field-label" for="ibPages">Pages Refreshed</label>
            <input id="ibPages" type="number" class="text-input" value="${ib.pagesUpdatedCount}">
          </div>
          <div>
            <label class="field-label" for="ibFixes">Solo SEO / Cleanup Wins</label>
            <input id="ibFixes" type="number" class="text-input" value="${ib.soloFixesCount}">
          </div>
          <div>
            <label class="field-label" for="ibAsync">Async Requests Completed</label>
            <input id="ibAsync" type="number" class="text-input" value="${ib.asyncRequestsCount}">
          </div>
          <div>
            <label class="field-label" for="ibHours">Meeting Hours Saved</label>
            <input id="ibHours" type="number" step="0.5" class="text-input" value="${ib.meetingsSavedHours}">
          </div>
        </div>

        <div class="grid-2" style="margin-bottom:14px;">
          <div>
            <label class="field-label" for="ibWin">Headline Win Summary</label>
            <textarea id="ibWin" class="textarea-input" style="min-height:85px;">${escapeHtml(ib.headlineWin)}</textarea>
          </div>
          <div>
            <label class="field-label" for="ibNext">Next Month Strategic Focus</label>
            <textarea id="ibNext" class="textarea-input" style="min-height:85px;">${escapeHtml(ib.nextMonthFocus)}</textarea>
          </div>
        </div>

        <div class="output-box" id="execEmailPreview">${escapeHtml(execEmailText)}</div>
      </section>

      <!-- JD-to-Reality Scorecard & CMS Friction Log -->
      <div class="grid-2">
        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">Q5 Within-Purview Elevation Map</div>
              <h2 class="card-title">JD Accountability &amp; Leverage Scorecard</h2>
            </div>
          </div>
          <div class="item-list">
            ${JD_SCORECARD.map(j => `
              <div class="list-row">
                <div class="list-row-top">
                  <strong class="small">${j.num}. ${safeHtml(j.title, s)}</strong>
                  <span class="pill ${statusPillClass(j.status)}">${escapeHtml(j.status)}</span>
                </div>
                <div class="small muted"><strong>Constraint:</strong> ${safeHtml(j.blocker, s)}</div>
                <div class="small"><strong>Within-Purview Move:</strong> ${safeHtml(j.move, s)}</div>
              </div>
            `).join('')}
          </div>
        </section>

        <section class="card">
          <div class="card-header">
            <div>
              <div class="card-kicker">Q22 Objective Access &amp; Vendor Receipts</div>
              <h2 class="card-title">CMS Friction &amp; OUC Ticket Log</h2>
            </div>
          </div>
          <p class="small muted">Neutral, documented log of every task constrained by missing permissions — protects you in reviews, strengthens access requests, and frames constraints professionally in interviews.</p>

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
                  <strong class="small">${safeHtml(f.title, s)}</strong>
                  <span class="pill pill-amber">${escapeHtml(f.status)}</span>
                </div>
                <div class="small muted">${formatShortDate(f.date)} &bull; ${safeHtml(f.owner, s)} &bull; ${escapeHtml(f.category)}</div>
                <div class="small soft">${safeHtml(f.impact, s)}</div>
              </div>
            `).join('')}
          </div>
        </section>
      </div>
    </div>
  `;
}

// =========================================================================
// TAB 8: SETTINGS, SYNC, BACKUP & INTERVIEW MODE GUARDRAILS
// =========================================================================
function renderSettingsTab() {
  const s = state.settings;
  return `
    <div class="grid-2">
      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q25 Live Privacy &amp; Portfolio Controls</div>
            <h2 class="card-title">Interview Mode Guardrails</h2>
          </div>
        </div>
        <p class="small muted">Configure exactly what gets hidden when you turn on Interview Mode (either from the lock screen or the top bar).</p>
        <div class="item-list">
          <label class="check-item ${s.interviewMode ? 'is-done' : ''}">
            <input type="checkbox" id="setInterviewToggle" ${s.interviewMode ? 'checked' : ''}>
            <div>
              <strong>Interview Mode Active (Q25 Default Scrubbing)</strong>
              <div class="small muted">Automatically replaces all real staff &amp; leadership names, @howard.edu emails, donor names, and sensitive dollar totals with realistic demo roles &amp; figures.</div>
            </div>
          </label>
          <label class="check-item ${s.polishFriction ? 'is-done' : ''}">
            <input type="checkbox" id="setPolishToggle" ${s.polishFriction ? 'checked' : ''}>
            <div>
              <strong>Executive-Polish Internal Friction Notes</strong>
              <div class="small muted">Converts candid personal notes ("Slow", "Nudges", internal dynamics) into calm executive phrasing ("Long Lead Time", "Scheduled Follow-Up").</div>
            </div>
          </label>
          <label class="check-item ${s.fullWhiteLabel ? 'is-done' : ''}">
            <input type="checkbox" id="setWhiteLabelToggle" ${s.fullWhiteLabel ? 'checked' : ''}>
            <div>
              <strong>Optional Full White-Label (Meridian University)</strong>
              <div class="small muted">Also replaces Howard University, DAR, HUAA, Charter Day, and live domains with generic Meridian University demo labels if an interview calls for full anonymization.</div>
            </div>
          </label>
        </div>
      </section>

      <section class="card">
        <div class="card-header">
          <div>
            <div class="card-kicker">Q24 LocalStorage + JSON + Cloudflare D1 Sync</div>
            <h2 class="card-title">Backup, Restore &amp; Cloud Sync</h2>
          </div>
        </div>
        <p class="small muted">Your work saves automatically in this browser. Once you bind <code>DAR_COMMAND_DB</code> (D1) in Cloudflare Pages, updates sync automatically between your work computer and home Mac.</p>
        <div class="action-row" style="margin-bottom:14px;">
          <button type="button" class="btn btn-primary" id="exportJsonBtn">Export JSON Backup</button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            Import JSON Backup
            <input id="importJsonInput" type="file" accept="application/json" hidden>
          </label>
          <button type="button" class="btn btn-ghost" id="syncCloudNowBtn">Sync Cloud Now</button>
        </div>
        <div class="list-row" style="background:var(--surface-alt);margin-bottom:14px;">
          <strong class="small">Cloudflare Pages Setup (One-Time):</strong>
          <div class="small muted">
            1. Add secret env var <code>DAR_COMMAND_PASSCODE</code> in Cloudflare Pages &rarr; Settings &rarr; Environment Variables.<br>
            2. Create D1 DB <code>dar-command-db</code>, apply <code>docs/dar-command-d1-schema.sql</code>, and bind it as <code>DAR_COMMAND_DB</code>.<br>
            3. Visit <code>https://cgibsonlab.com/dar-command/</code> (hidden from homepage &amp; search engines via <code>noindex, nofollow</code>).
          </div>
        </div>
        <button type="button" class="btn btn-danger btn-sm" id="resetSeedBtn">Reset Workspace to Default Seed Data</button>
      </section>
    </div>
  `;
}

function buildPrintableBriefHtml() {
  const s = state.settings;
  const ib = state.impactBrief;
  return `
    <div class="print-sheet">
      <div style="border-bottom:2px solid #0B2D52;padding-bottom:10px;margin-bottom:14px;">
        <div style="font-family:monospace;font-size:10px;text-transform:uppercase;color:#666;">${safeHtml('Division of Development & Alumni Relations — Monthly Digital Operations Brief', s)}</div>
        <h1 style="font-size:22px;margin:4px 0 2px;">${safeHtml(`Web & Email Impact Summary — ${ib.monthLabel}`, s)}</h1>
        <div style="font-size:12px;color:#555;">Prepared by ${safeHtml('Christian Gibson, Web Developer', s)} &bull; Ecosystem: ${safeHtml('alum.howard.edu, giving.howard.edu, dar.howard.edu & Mailchimp', s)}</div>
      </div>
      <div class="print-grid">
        <div class="print-kpi"><div style="font-size:10px;color:#666;">GA4 TOTAL USERS</div><strong style="font-size:20px;">${scrubNumber(ib.ga4Users, s).toLocaleString()}</strong></div>
        <div class="print-kpi"><div style="font-size:10px;color:#666;">MAILCHIMP OPEN / CTR</div><strong style="font-size:20px;">${ib.mailOpenRate}% / ${ib.mailCtr}%</strong></div>
        <div class="print-kpi"><div style="font-size:10px;color:#666;">PAGES &amp; SOLO FIXES</div><strong style="font-size:20px;">${ib.pagesUpdatedCount} / ${ib.soloFixesCount}</strong></div>
        <div class="print-kpi"><div style="font-size:10px;color:#666;">ASYNC OPS / HRS SAVED</div><strong style="font-size:20px;">${ib.asyncRequestsCount} / ${ib.meetingsSavedHours}h</strong></div>
      </div>
      <h3 style="margin-top:14px;">Headline Accomplishments</h3>
      <p>${safeHtml(ib.headlineWin, s)}</p>
      <h3 style="margin-top:14px;">Next Month Strategic Priorities</h3>
      <p>${safeHtml(ib.nextMonthFocus, s)}</p>
      <h3 style="margin-top:14px;">Active Technical / Permission Dependencies (Logged)</h3>
      <ul>
        ${state.frictionLog.slice(0, 4).map(f => `<li><strong>${safeHtml(f.owner, s)}:</strong> ${safeHtml(f.title, s)} (${escapeHtml(f.status)})</li>`).join('')}
      </ul>
    </div>
  `;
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
  // Tab jump buttons inside cards
  dom.mainContent.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.nav;
      renderActiveTab();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  });

  // Quick-draft launchers (jump straight into Outreach Composer pre-filled)
  dom.mainContent.querySelectorAll('[data-quick-draft]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [tplId, gkId, pgId, topic] = btn.dataset.quickDraft.split('|');
      if (tplId) composerDraft.templateId = tplId;
      if (gkId) composerDraft.contactId = gkId;
      composerDraft.pageId = pgId || '';
      if (topic) composerDraft.topic = topic;
      activeTab = 'outreach';
      renderActiveTab();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      showToast('Outreach draft pre-loaded');
    });
  });

  // Ecosystem filters
  const ecoSearch = document.getElementById('ecoSearchInput');
  if (ecoSearch) {
    ecoSearch.addEventListener('input', (e) => { ecoFilters.query = e.target.value; renderActiveTab(); });
  }
  const ecoSite = document.getElementById('ecoSiteFilter');
  if (ecoSite) {
    ecoSite.addEventListener('change', (e) => { ecoFilters.site = e.target.value; renderActiveTab(); });
  }
  const ecoStatus = document.getElementById('ecoStatusFilter');
  if (ecoStatus) {
    ecoStatus.addEventListener('change', (e) => { ecoFilters.status = e.target.value; renderActiveTab(); });
  }

  // Toggle Team-Embed Checkbox
  dom.mainContent.querySelectorAll('[data-toggle-embed]').forEach(cb => {
    cb.addEventListener('change', () => {
      const pg = findPage(cb.dataset.toggleEmbed);
      if (pg) {
        pg.embedDone = cb.checked;
        persistState();
        renderActiveTab();
        showToast(cb.checked ? 'Team contact block marked live' : 'Team contact block unchecked');
      }
    });
  });

  // Mark Page Healthy
  dom.mainContent.querySelectorAll('[data-mark-page-healthy]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pg = findPage(btn.dataset.markPageHealthy);
      if (pg) {
        pg.status = 'Healthy';
        pg.lastUpdated = state.simDate;
        state.impactBrief.pagesUpdatedCount += 1;
        persistState();
        renderActiveTab();
        showToast(`Logged "${pg.title}" as updated`);
      }
    });
  });

  // Toggle Cleanup Queue Item
  dom.mainContent.querySelectorAll('[data-toggle-cleanup]').forEach(cb => {
    cb.addEventListener('change', () => {
      const item = state.cleanupQueue.find(c => c.id === cb.dataset.toggleCleanup);
      if (item) {
        item.done = cb.checked;
        persistState();
        renderActiveTab();
        showToast(cb.checked ? 'Solo cleanup win logged!' : 'Item reopened');
      }
    });
  });

  // Outreach Composer bindings
  const tplSel = document.getElementById('tplSelect');
  if (tplSel) {
    const syncComposer = () => {
      composerDraft.templateId = document.getElementById('tplSelect').value;
      composerDraft.contactId = document.getElementById('gkSelect').value;
      composerDraft.pageId = document.getElementById('pageSelect').value;
      composerDraft.topic = document.getElementById('topicInput').value;
      composerDraft.dueDate = document.getElementById('dueInput').value;
      composerDraft.defaultAction = document.getElementById('defaultActionInput').value;
      renderActiveTab();
    };
    ['tplSelect', 'gkSelect', 'pageSelect', 'dueInput'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('change', syncComposer);
    });
    ['topicInput', 'defaultActionInput'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('blur', syncComposer);
    });

    document.getElementById('copyEmailBtn')?.addEventListener('click', () => {
      const p = buildComposerPreview();
      copyText(`To: ${p.to}\nSubject: ${p.subject}\n\n${p.body}`, 'Copied Outlook email');
    });
    document.getElementById('copyTeamsBtn')?.addEventListener('click', () => {
      const p = buildComposerPreview();
      copyText(p.teamsText, 'Copied Teams ping');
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
      showToast('Logged sent — Day 2/4/8/12 follow-up clock started');
    });
  }

  // Outreach Item Actions
  dom.mainContent.querySelectorAll('[data-mark-outreach]').forEach(btn => {
    btn.addEventListener('click', () => {
      const [id, newStatus] = btn.dataset.markOutreach.split('|');
      const item = state.outreach.find(o => o.id === id);
      if (item) {
        item.status = newStatus;
        persistState();
        renderActiveTab();
        showToast(`Request marked ${newStatus}`);
      }
    });
  });

  dom.mainContent.querySelectorAll('[data-reset-clock]').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = state.outreach.find(o => o.id === btn.dataset.resetClock);
      if (item) {
        item.sentDate = state.simDate;
        persistState();
        renderActiveTab();
        showToast('Follow-up clock reset to active date');
      }
    });
  });

  dom.mainContent.querySelectorAll('[data-delete-outreach]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.outreach = state.outreach.filter(o => o.id !== btn.dataset.deleteOutreach);
      persistState();
      renderActiveTab();
      showToast('Request removed');
    });
  });

  // Self-Serve Kit Copy Buttons
  dom.mainContent.querySelectorAll('[data-copy-kit]').forEach(btn => {
    btn.addEventListener('click', () => {
      const kit = SELF_SERVE_KITS.find(k => k.id === btn.dataset.copyKit);
      if (kit) copyText(scrubText(kit.copyText, state.settings), `Copied ${kit.title}`);
    });
  });

  // Mailchimp bindings
  document.getElementById('mcIssueInput')?.addEventListener('change', (e) => {
    state.mailchimp.nextIssueTitle = e.target.value;
    persistState();
  });
  document.getElementById('mcDateInput')?.addEventListener('change', (e) => {
    state.mailchimp.targetSendDate = e.target.value;
    persistState();
    renderActiveTab();
  });
  document.getElementById('mcMarkSentBtn')?.addEventListener('click', () => {
    state.mailchimp.webArchiveTriggered = true;
    const btyPage = findPage('pg-alum-bty');
    if (btyPage) {
      btyPage.status = 'Needs Update';
      btyPage.whyUpdate = `Mailchimp issue "${state.mailchimp.nextIssueTitle}" marked sent — update Beyond the Yard web archive & ALUM Homepage promo card today.`;
    }
    persistState();
    renderActiveTab();
    showToast('Marked sent & triggered Beyond the Yard web archive alert!');
  });
  dom.mainContent.querySelectorAll('[data-toggle-qa]').forEach(cb => {
    cb.addEventListener('change', () => {
      state.mailchimp.qaDone[cb.dataset.toggleQa] = cb.checked;
      persistState();
      renderActiveTab();
    });
  });

  // Repurposing Helper bindings
  ['repHeadline', 'repSummary', 'repUrl', 'repCta'].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener('input', () => {
        repurposeInput.headline = document.getElementById('repHeadline').value;
        repurposeInput.summary = document.getElementById('repSummary').value;
        repurposeInput.url = document.getElementById('repUrl').value;
        repurposeInput.cta = document.getElementById('repCta').value;
        renderActiveTab();
      });
    }
  });
  document.getElementById('copyRepurposeBtn')?.addEventListener('click', () => {
    const box = document.getElementById('repurposeOutputBox');
    if (box) copyText(box.textContent, 'Copied all 3 cross-channel formats');
  });

  // Staff / Async Meeting Toggle
  dom.mainContent.querySelectorAll('[data-toggle-async-meeting]').forEach(cb => {
    cb.addEventListener('change', () => {
      const m = state.meetings.find(x => x.id === cb.dataset.toggleAsyncMeeting);
      if (m) {
        m.convertedToAsync = cb.checked;
        persistState();
        renderActiveTab();
        showToast(cb.checked ? 'Marked async-first!' : 'Switched back to live');
      }
    });
  });

  // Impact Brief bindings
  const ibFields = [
    ['ibMonth', 'monthLabel', 'str'],
    ['ibUsers', 'ga4Users', 'num'],
    ['ibOpen', 'mailOpenRate', 'num'],
    ['ibCtr', 'mailCtr', 'num'],
    ['ibPages', 'pagesUpdatedCount', 'num'],
    ['ibFixes', 'soloFixesCount', 'num'],
    ['ibAsync', 'asyncRequestsCount', 'num'],
    ['ibHours', 'meetingsSavedHours', 'num'],
    ['ibWin', 'headlineWin', 'str'],
    ['ibNext', 'nextMonthFocus', 'str']
  ];
  ibFields.forEach(([elId, key, kind]) => {
    const el = document.getElementById(elId);
    if (el) {
      el.addEventListener('change', () => {
        state.impactBrief[key] = kind === 'num' ? Number(el.value) || 0 : el.value;
        persistState();
        renderActiveTab();
      });
    }
  });
  document.getElementById('printBriefBtn')?.addEventListener('click', () => {
    dom.printBriefSheet.innerHTML = buildPrintableBriefHtml();
    window.print();
  });
  document.getElementById('copyBriefEmailBtn')?.addEventListener('click', () => {
    const box = document.getElementById('execEmailPreview');
    if (box) copyText(box.textContent, 'Copied 1-page executive email brief');
  });

  // Add Friction Receipt form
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
    persistState();
    renderActiveTab();
    showToast('Logged objective friction receipt');
  });

  // Settings Tab bindings
  document.getElementById('setInterviewToggle')?.addEventListener('change', (e) => {
    state.settings.interviewMode = e.target.checked;
    persistState();
    renderActiveTab();
  });
  document.getElementById('setPolishToggle')?.addEventListener('change', (e) => {
    state.settings.polishFriction = e.target.checked;
    persistState();
    renderActiveTab();
  });
  document.getElementById('setWhiteLabelToggle')?.addEventListener('change', (e) => {
    state.settings.fullWhiteLabel = e.target.checked;
    persistState();
    renderActiveTab();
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
        const parsed = JSON.parse(reader.result);
        state = { ...buildSeedState(), ...parsed };
        persistState();
        renderActiveTab();
        showToast('Backup restored cleanly');
      } catch {
        showToast('Invalid JSON backup file');
      }
    };
    reader.readAsText(file);
  });
  document.getElementById('syncCloudNowBtn')?.addEventListener('click', async () => {
    const res = await pushCloudState(state);
    showToast(res.ok && res.mode !== 'local' && res.mode !== 'local-only' ? `Synced to ${res.mode}` : 'Running in local browser mode (D1 not bound yet)');
  });
  document.getElementById('resetSeedBtn')?.addEventListener('click', () => {
    if (confirm('Reset all local edits back to the initial audited DAR seed data?')) {
      state = buildSeedState();
      persistState();
      renderActiveTab();
      showToast('Workspace reset to seed data');
    }
  });
}

// =========================================================================
// LOCK SCREEN & GLOBAL CHROME EVENTS
// =========================================================================
async function enterWorkspace({ interviewMode = false, fullWhiteLabel = false } = {}) {
  state.settings.interviewMode = interviewMode;
  state.settings.fullWhiteLabel = fullWhiteLabel;

  dom.lockScreen.hidden = true;
  dom.appShell.hidden = false;

  if (!interviewMode) {
    const cloud = await pullCloudState();
    if (cloud.ok && cloud.state) {
      state = { ...buildSeedState(), ...cloud.state, settings: { ...state.settings, ...(cloud.state.settings || {}), interviewMode: false } };
      dom.syncStatusPill.textContent = 'Cloud Synced';
      dom.syncStatusPill.className = 'pill pill-navy';
    }
  }

  renderActiveTab();
}

dom.unlockForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  dom.lockError.hidden = true;
  const res = await verifyPasscode(dom.passcodeInput.value);
  if (res.ok) {
    dom.passcodeInput.value = '';
    await enterWorkspace({ interviewMode: false, fullWhiteLabel: false });
    showToast(res.mode === 'cloudflare-edge' ? 'Unlocked via Cloudflare Edge' : 'Unlocked (Local Sandbox)');
  } else {
    dom.lockError.textContent = res.error;
    dom.lockError.hidden = false;
  }
});

dom.enterInterviewBtn.addEventListener('click', () => {
  enterWorkspace({ interviewMode: true, fullWhiteLabel: false });
  showToast('Interview Mode active — staff & sensitive numbers scrubbed');
});

dom.enterWhiteLabelBtn.addEventListener('click', () => {
  enterWorkspace({ interviewMode: true, fullWhiteLabel: true });
  showToast('Full White-Label Demo active');
});

dom.lockBtn.addEventListener('click', () => {
  setAuthToken('');
  dom.appShell.hidden = true;
  dom.lockScreen.hidden = false;
});

dom.interviewToggleBtn.addEventListener('click', () => {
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
  if (e.target.value) {
    state.simDate = e.target.value;
    persistState();
    renderActiveTab();
  }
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
  });
});

// Auto-enter if already unlocked in this session
if (getAuthToken()) {
  enterWorkspace({ interviewMode: false, fullWhiteLabel: false });
}
