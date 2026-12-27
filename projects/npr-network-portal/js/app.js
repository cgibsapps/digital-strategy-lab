/* ==========================================================================
   NPR Station Fundraising Portal — Main Interactive Controller
   Plain, friendly UI for all 6 modules:
     ?module=readiness | resources | onboarding | tours | consent | council
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.NPR_PORTAL_DATA;
  const ENGINE = window.NPR_PORTAL_ENGINE;
  if (!DATA || !ENGINE) return;

  const TOUR_KEY = 'wb_tour_seen_npr-network-portal_v2';

  const DEFAULT_STATE = {
    stations: DATA.stations,
    selectedStationId: DATA.stations[0].id,
    stationTierFilter: 'All',
    stationRiskFilter: 'All',
    stationSearch: '',
    liftDonors: 1800,
    liftAvgGift: 115,
    liftTier: 'Music',

    repoTaskFilter: 'all',
    selectedMacroId: DATA.inboxMacros[0].id,
    macroStation: 'WBLU-FM',
    macroLead: 'Maya',
    macroCounts: Object.fromEntries(DATA.inboxMacros.map(m => [m.id, m.repeatCount])),

    activeTrackKey: 'collaboration',
    completedSteps: {},
    cadenceEvents: DATA.cadenceEvents,
    slaStatuses: Object.fromEntries(DATA.internalSlas.map(s => [s.id, s.status])),

    tours: DATA.sampleTours,
    tourForm: {
      station: 'WBLU-FM (Blue Ridge Public Radio)',
      tier: 'Collaboration',
      prospectName: 'Regional Journalism Endowment Trustee',
      prospectValue: 65000,
      stage: 'Active Joint Cultivation',
      hostAvailability: 'Available',
      rationale: 'Station fundraising lead and NPR gift officer are working together on a 2-year local and national reporting gift.'
    },

    selectedCaseId: DATA.consentCases[0].id,
    cases: DATA.consentCases,

    selectedThemeIds: ['th-1', 'th-2', 'th-4'],
    coChairNames: 'Rachel Osei (WPTC-FM) & Elena Vasquez (WBAY-FM)',
    meetingDate: 'FY27 Q2 — Third Thursday',
    crmLogs: DATA.crmLogs
  };

  let state = ENGINE.loadState(DEFAULT_STATE);
  let activeModuleId = 'readiness';
  let tourSlideIndex = 0;

  const TOUR_SLIDES = [
    {
      kicker: 'Step 1 of 3 · Welcome',
      title: 'Simple tools that make room for real conversations',
      body: 'I work in development and advancement today, and before this role I worked with 30+ nonprofit clients. I know I still have a lot to learn about how NPR works day to day, so I built this set of 6 simple tools as a starting point to show how I think about helping busy local stations.'
    },
    {
      kicker: 'Step 2 of 3 · What Is Inside',
      title: 'Six clear tools named so any station manager knows what they do',
      bullets: [
        '01 Station Deadline Tracker — See which stations are ready for funding deadlines and who needs a phone call soon.',
        '02 Guides & Email Replies — Keep up-to-date guides in one place and answer repeat station emails fast.',
        '03 New Staff Training & Schedule — Train new station leads in small groups and keep monthly webinars and promos on time.',
        '04 NPR HQ Tour Requests — Score tour requests fairly and track results after the visit.',
        '05 Donor Permission & Review — Lock outreach until a station says "yes" and write fair 1-page summaries for the Director.',
        '06 Council Meetings & Station Notes — Plan council agendas, hear quieter small stations, and save quick call notes.'
      ]
    },
    {
      kicker: 'Step 3 of 3 · Try Anything Out',
      title: 'Every button works and all station names are made-up examples',
      body: 'Click any station row, check off boxes, test the HQ tour score, or copy an email draft. Everything saves right in your browser, and you can click "Reset Examples" at the top anytime.'
    }
  ];

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const el = document.getElementById('portalToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-visible'), 2600);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(successMsg || 'Copied!');
      }).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (e) { /* ignore */ }
    document.body.removeChild(ta);
    showToast(successMsg || 'Copied!');
  }

  function persist() {
    ENGINE.saveState(state);
  }

  function routeBadgeHtml(route, label) {
    if (route === 'HUMAN_CALL') return `<span class="badge badge-red">${esc(label)}</span>`;
    if (route === 'DIRECTOR_PACKET') return `<span class="badge badge-black">${esc(label)}</span>`;
    if (route === 'HYBRID') return `<span class="badge badge-blue">${esc(label)}</span>`;
    return `<span class="badge badge-green">${esc(label)}</span>`;
  }

  function tierBadgeHtml(tier) {
    if (tier === 'Collaboration') return `<span class="badge badge-blue">Collaboration</span>`;
    if (tier === 'Music') return `<span class="badge badge-red">Music</span>`;
    return `<span class="badge badge-neutral">Membership</span>`;
  }

  function getInitialModule() {
    const params = new URLSearchParams(window.location.search);
    const mod = params.get('module');
    if (mod && DATA.modules.some(m => m.id === mod)) return mod;
    return 'readiness';
  }

  function setActiveModule(modId, pushUrl) {
    if (!DATA.modules.some(m => m.id === modId)) modId = 'readiness';
    activeModuleId = modId;
    if (pushUrl !== false && window.history && window.history.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set('module', modId);
      window.history.replaceState({}, '', url.toString());
    }
    renderTabs();
    renderOrientation();
    renderStage();
  }

  function renderTabs() {
    const list = document.getElementById('moduleTabList');
    const counter = document.getElementById('tabRailCounter');
    if (!list) return;
    const idx = DATA.modules.findIndex(m => m.id === activeModuleId);
    if (counter) {
      counter.textContent = `TOOL ${idx + 1} OF ${DATA.modules.length}`;
    }
    list.innerHTML = DATA.modules.map(m => {
      const selected = m.id === activeModuleId;
      return `<button type="button" class="tab-btn" role="tab" aria-selected="${selected ? 'true' : 'false'}" style="--tab-accent:${m.accent}" data-mod="${m.id}">
        <span class="tab-num">${m.number}</span>
        <span>${esc(m.shortTitle)}</span>
      </button>`;
    }).join('');

    list.querySelectorAll('[data-mod]').forEach(btn => {
      btn.addEventListener('click', () => setActiveModule(btn.dataset.mod, true));
    });
  }

  function renderOrientation() {
    const mod = DATA.modules.find(m => m.id === activeModuleId);
    const titleEl = document.getElementById('stageTitle');
    const ruleEl = document.getElementById('stageTechRule');
    const prevBtn = document.getElementById('prevModuleBtn');
    const nextBtn = document.getElementById('nextModuleBtn');
    if (!mod) return;
    if (titleEl) titleEl.textContent = `${mod.number} · ${mod.title}`;
    if (ruleEl) ruleEl.textContent = `When to use email vs. a phone call: ${mod.whenToCall}`;
    const idx = DATA.modules.findIndex(m => m.id === activeModuleId);
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= DATA.modules.length - 1;
  }

  function renderStage() {
    const stage = document.getElementById('portalStage');
    if (!stage) return;
    switch (activeModuleId) {
      case 'readiness': renderReadinessModule(stage); break;
      case 'resources': renderResourcesModule(stage); break;
      case 'onboarding': renderOnboardingModule(stage); break;
      case 'tours': renderToursModule(stage); break;
      case 'consent': renderConsentModule(stage); break;
      case 'council': renderCouncilModule(stage); break;
      default: renderReadinessModule(stage);
    }
  }

  // =========================================================================
  // 01: STATION DEADLINE TRACKER
  // =========================================================================
  function renderReadinessModule(stage) {
    const evaluated = state.stations.map(s => ({ station: s, eval: ENGINE.evaluateStation(s) }));
    const humanCalls = evaluated.filter(x => x.eval.risk === 'human-call');
    const revAtRiskTotal = evaluated
      .filter(x => !x.eval.revEligible)
      .reduce((sum, x) => sum + (x.station.revenueAtStake || 0), 0);
    const matchingAdopted = state.stations.filter(s => s.checklist.donorMatching).length;

    const filtered = evaluated.filter(x => {
      if (state.stationTierFilter !== 'All' && x.station.tier !== state.stationTierFilter) return false;
      if (state.stationRiskFilter !== 'All' && x.eval.risk !== state.stationRiskFilter) return false;
      if (state.stationSearch.trim()) {
        const q = state.stationSearch.toLowerCase();
        const hay = `${x.station.callLetters} ${x.station.name} ${x.station.devLead} ${x.station.market}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const selectedObj = evaluated.find(x => x.station.id === state.selectedStationId) || filtered[0] || evaluated[0];
    const sel = selectedObj.station;
    const selEval = selectedObj.eval;
    const draft = ENGINE.buildStationOutreachDraft(sel);
    const lift = ENGINE.estimateMatchingLift(state.liftDonors, state.liftAvgGift, state.liftTier);

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>How to use this page:</strong> 1) Click any station row on the left to see its status. 2) Check or uncheck the 4 boxes on the right to see if the station still needs a phone call. 3) Click <strong>Copy Email</strong> to grab a ready-to-send note.
      </div>

      <div class="grid-4" style="margin-bottom:1.15rem;">
        <div class="kpi-tile">
          <div class="kpi-label">Needs a Phone Call Today</div>
          <div class="kpi-value" style="color:var(--npr-red);">${humanCalls.length}</div>
          <div class="kpi-sub">Less than 21 days left or 2 missed emails</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">OK With Email or Newsletter</div>
          <div class="kpi-value" style="color:var(--npr-blue);">${state.stations.length - humanCalls.length}</div>
          <div class="kpi-sub">No urgent phone call needed right now</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Station Funding at Risk</div>
          <div class="kpi-value">$${revAtRiskTotal.toLocaleString()}</div>
          <div class="kpi-sub">Total for stations missing NPR+ or Streamline</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Joined Optional Matching</div>
          <div class="kpi-value">${matchingAdopted} of ${state.stations.length}</div>
          <div class="kpi-sub">Basic Donor Data Matching (not required)</div>
        </div>
      </div>

      <div class="filter-bar">
        ${['All', 'Collaboration', 'Music', 'Membership'].map(t => `
          <button type="button" class="pill-toggle ${state.stationTierFilter === t ? 'is-active' : ''}" data-tier-filter="${t}">${t === 'All' ? 'All Tiers' : t}</button>
        `).join('')}
        <select id="riskFilterSelect" class="select" style="width:auto; min-width:205px;">
          <option value="All" ${state.stationRiskFilter === 'All' ? 'selected' : ''}>Show All Stations</option>
          <option value="human-call" ${state.stationRiskFilter === 'human-call' ? 'selected' : ''}>Call Today Only</option>
          <option value="auto-nudge" ${state.stationRiskFilter === 'auto-nudge' ? 'selected' : ''}>Send Email Reminder Only</option>
          <option value="on-track" ${state.stationRiskFilter === 'on-track' ? 'selected' : ''}>All Set Only</option>
        </select>
        <input id="stationSearchInput" type="search" class="input" style="max-width:240px;" placeholder="Search station or name..." value="${esc(state.stationSearch)}">
      </div>

      <div class="split-layout">
        <div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Station (Example)</th>
                  <th>Tier</th>
                  <th>Done</th>
                  <th>What To Do Next</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.length ? filtered.map(({ station: s, eval: ev }) => `
                  <tr class="selectable-row ${s.id === sel.id ? 'is-selected' : ''}" data-select-station="${s.id}">
                    <td>
                      <strong>${esc(s.callLetters)}</strong> · ${esc(s.name.replace(' (Example)', ''))}<br>
                      <span style="font-size:0.79rem; color:var(--ink-muted);">${esc(s.devLead)} · ${esc(s.staffSize)}</span>
                    </td>
                    <td>${tierBadgeHtml(s.tier)}</td>
                    <td>
                      <strong>${ev.score}%</strong><br>
                      <span style="font-size:0.77rem; color:var(--ink-soft);">${s.daysToDeadline} days left</span>
                    </td>
                    <td>${routeBadgeHtml(ev.route, ev.routeLabel)}</td>
                  </tr>
                `).join('') : `<tr><td colspan="4" style="text-align:center; color:var(--ink-muted); padding:1.4rem;">No stations match that filter.</td></tr>`}
              </tbody>
            </table>
          </div>

          <div class="card card-muted" style="margin-top:1.15rem;">
            <h4>Optional Basic Donor Data Matching — Simple Estimator</h4>
            <p style="font-size:0.86rem; color:var(--ink-muted); margin-top:0;">Move the sliders to show a station roughly how many shared major donors they might find if they choose to try matching.</p>
            <div class="grid-3">
              <div class="field-group">
                <label for="liftDonorsInput">Station Donors: <strong>${state.liftDonors.toLocaleString()}</strong></label>
                <input id="liftDonorsInput" type="range" min="400" max="12000" step="200" value="${state.liftDonors}">
              </div>
              <div class="field-group">
                <label for="liftGiftInput">Average Gift: <strong>$${state.liftAvgGift}</strong></label>
                <input id="liftGiftInput" type="range" min="50" max="350" step="5" value="${state.liftAvgGift}">
              </div>
              <div class="field-group">
                <label for="liftTierSelect">Station Tier</label>
                <select id="liftTierSelect" class="select">
                  ${['Collaboration', 'Music', 'Membership'].map(t => `<option value="${t}" ${state.liftTier === t ? 'selected' : ''}>${t}</option>`).join('')}
                </select>
              </div>
            </div>
            <div class="grid-3" style="margin-top:0.5rem;">
              <div class="kpi-tile">
                <div class="kpi-label">Likely Shared Donors</div>
                <div class="kpi-value">${lift.matchedMidMajor}</div>
                <div class="kpi-sub">Give to both station and NPR</div>
              </div>
              <div class="kpi-tile">
                <div class="kpi-label">Good Joint-Gift Matches</div>
                <div class="kpi-value">${lift.collaborativePool}</div>
                <div class="kpi-sub">Only contacted with station "yes"</div>
              </div>
              <div class="kpi-tile">
                <div class="kpi-label">Rough Extra Giving</div>
                <div class="kpi-value" style="color:var(--green);">$${lift.conservativeLift.toLocaleString()}</div>
                <div class="kpi-sub">Example estimate only</div>
              </div>
            </div>
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:${selEval.risk === 'human-call' ? 'var(--npr-red)' : 'var(--npr-blue)'};">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.6rem; flex-wrap:wrap;">
            <div>
              <span class="eyebrow-pill">${esc(sel.callLetters)} · ${esc(sel.tier)} Tier</span>
              <h3 style="margin-top:0.45rem;">${esc(sel.name)}</h3>
              <p style="font-size:0.84rem; color:var(--ink-muted); margin:0;">Contact: <strong>${esc(sel.devLead)}</strong> · ${esc(sel.market)}</p>
            </div>
            ${routeBadgeHtml(selEval.route, selEval.routeLabel)}
          </div>

          <div class="note-callout">
            <strong>What Is Really Happening at This Station</strong>
            ${esc(sel.realSituation)}
          </div>

          <p style="font-size:0.88rem; margin:0.6rem 0 0.85rem;"><strong>Next Step:</strong> ${esc(selEval.recommendation)}</p>

          <h4 style="margin-bottom:0.5rem;">Station Checklist (Click Any Box to Test)</h4>
          ${[
            ['tierBriefed', 'Knows what their tier includes for FY27'],
            ['nprPlus', 'NPR+ is turned on (required for Collaboration & Music funding)'],
            ['streamline', 'Streamline is set up (required for Collaboration & Music funding)'],
            ['donorMatching', 'Joined Basic Donor Data Matching (optional)']
          ].map(([key, label]) => `
            <label class="check-row">
              <input type="checkbox" data-toggle-check="${key}" ${sel.checklist[key] ? 'checked' : ''}>
              <span style="font-size:0.86rem;">${esc(label)}</span>
            </label>
          `).join('')}

          <div style="margin-top:0.95rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.45rem;">
              <h4 style="margin:0;">Ready-to-Send Email</h4>
              <button type="button" class="btn btn-sm btn-npr-blue" id="copyStationDraftBtn">Copy Email</button>
            </div>
            <div class="code-preview" style="max-height:220px;">Subject: ${esc(draft.subject)}\n\n${esc(draft.body)}</div>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-tier-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.stationTierFilter = btn.dataset.tierFilter;
        persist();
        renderReadinessModule(stage);
      });
    });

    const riskSel = document.getElementById('riskFilterSelect');
    if (riskSel) riskSel.addEventListener('change', () => {
      state.stationRiskFilter = riskSel.value;
      persist();
      renderReadinessModule(stage);
    });

    const searchIn = document.getElementById('stationSearchInput');
    if (searchIn) searchIn.addEventListener('input', () => {
      state.stationSearch = searchIn.value;
      renderReadinessModule(stage);
      const ref = document.getElementById('stationSearchInput');
      if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
    });

    stage.querySelectorAll('[data-select-station]').forEach(row => {
      row.addEventListener('click', () => {
        state.selectedStationId = row.dataset.selectStation;
        persist();
        renderReadinessModule(stage);
      });
    });

    stage.querySelectorAll('[data-toggle-check]').forEach(cb => {
      cb.addEventListener('change', () => {
        const target = state.stations.find(s => s.id === sel.id);
        if (target) {
          target.checklist[cb.dataset.toggleCheck] = cb.checked;
          persist();
          renderReadinessModule(stage);
          showToast(`Updated ${target.callLetters}`);
        }
      });
    });

    const copyBtn = document.getElementById('copyStationDraftBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => {
      copyText(`Subject: ${draft.subject}\n\n${draft.body}`, 'Email copied!');
    });

    const ldIn = document.getElementById('liftDonorsInput');
    const lgIn = document.getElementById('liftGiftInput');
    const ltIn = document.getElementById('liftTierSelect');
    if (ldIn) ldIn.addEventListener('input', () => { state.liftDonors = Number(ldIn.value); persist(); renderReadinessModule(stage); });
    if (lgIn) lgIn.addEventListener('input', () => { state.liftAvgGift = Number(lgIn.value); persist(); renderReadinessModule(stage); });
    if (ltIn) ltIn.addEventListener('change', () => { state.liftTier = ltIn.value; persist(); renderReadinessModule(stage); });
  }

  // =========================================================================
  // 02: GUIDES & EMAIL REPLIES
  // =========================================================================
  function renderResourcesModule(stage) {
    const avgAdoption = Math.round(
      DATA.repositoryItems.reduce((acc, r) => acc + r.stationAdoptionPct, 0) / DATA.repositoryItems.length
    );
    const filteredDocs = state.repoTaskFilter === 'all'
      ? DATA.repositoryItems
      : DATA.repositoryItems.filter(d => d.taskGroup === state.repoTaskFilter);

    const activeMacro = DATA.inboxMacros.find(m => m.id === state.selectedMacroId) || DATA.inboxMacros[0];
    const rendered = ENGINE.renderMacro(activeMacro, state.macroStation, state.macroLead);
    const activeCount = state.macroCounts[activeMacro.id] || activeMacro.repeatCount;

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>How to use this page:</strong> On the left, pick a topic to see the latest station guides and how many stations actually opened them. On the right, choose a common station email, type the station name, and click <strong>Copy Reply</strong>.
      </div>

      <div class="grid-3" style="margin-bottom:1.15rem;">
        <div class="kpi-tile">
          <div class="kpi-label">Stations Opening Guides (Month 1)</div>
          <div class="kpi-value" style="color:var(--green);">${avgAdoption}%</div>
          <div class="kpi-sub">Goal: 50% of stations using the library in Month 1</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Guides Checked for FY27</div>
          <div class="kpi-value">${DATA.repositoryItems.filter(d => d.status === 'current').length} of ${DATA.repositoryItems.length}</div>
          <div class="kpi-sub">Clear dates so nobody uses an old PDF</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Most Common Email Question</div>
          <div class="kpi-value">${Math.max(...Object.values(state.macroCounts))} times</div>
          <div class="kpi-sub">Helps pick topics for next month’s webinar</div>
        </div>
      </div>

      <div class="split-layout">
        <div>
          <div class="filter-bar">
            ${[
              ['all', 'All Guides'],
              ['claim', 'Check Your Benefits'],
              ['setup', 'NPR+ & Streamline'],
              ['overlap', 'Shared Donor Rules'],
              ['broken', 'Fix a Problem']
            ].map(([k, lbl]) => `
              <button type="button" class="pill-toggle ${state.repoTaskFilter === k ? 'is-active' : ''}" data-repo-filter="${k}">${lbl}</button>
            `).join('')}
          </div>

          <div style="display:flex; flex-direction:column; gap:0.85rem;">
            ${filteredDocs.map(doc => `
              <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.6rem; flex-wrap:wrap;">
                  <div>
                    <span class="badge ${doc.status === 'current' ? 'badge-green' : 'badge-amber'}">${esc(doc.verifiedDate)}</span>
                    <span class="badge badge-neutral">${esc(doc.taskLabel)}</span>
                    <h4 style="margin-top:0.45rem;">${esc(doc.title)}</h4>
                  </div>
                  <div style="text-align:right; font-size:0.8rem; color:var(--ink-muted);">
                    <strong>${doc.stationAdoptionPct}%</strong> stations opened<br>${doc.monthlyOpens} opens this month
                  </div>
                </div>
                <p style="font-size:0.88rem; color:var(--ink-muted); margin:0.4rem 0 0.55rem;">${esc(doc.summary)}</p>
                <div style="font-size:0.84rem; background:var(--surface-tint); border:1px solid var(--border); padding:0.55rem 0.75rem; border-radius:6px;">
                  <strong>Key Point:</strong> ${esc(doc.keyTakeaway)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:var(--npr-blue);">
          <span class="eyebrow-pill eyebrow-blue">Shared Email Inbox</span>
          <h3 style="margin-top:0.45rem;">Quick Reply Builder</h3>
          <p style="font-size:0.86rem; color:var(--ink-muted); margin-top:0;">Pick a question from the list to see if it should get a saved reply or a real phone call.</p>

          <div class="field-group">
            <label for="macroSelect">Question from a Station</label>
            <select id="macroSelect" class="select">
              ${DATA.inboxMacros.map(m => `<option value="${m.id}" ${m.id === activeMacro.id ? 'selected' : ''}>${esc(m.title)} (${state.macroCounts[m.id] || m.repeatCount}x)</option>`).join('')}
            </select>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="macroStationIn">Station Name</label>
              <input id="macroStationIn" class="input" value="${esc(state.macroStation)}">
            </div>
            <div class="field-group">
              <label for="macroLeadIn">Person’s First Name</label>
              <input id="macroLeadIn" class="input" value="${esc(state.macroLead)}">
            </div>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.75rem; flex-wrap:wrap;">
            ${routeBadgeHtml(activeMacro.route, activeMacro.routeLabel)}
            <span style="font-size:0.8rem; color:var(--ink-muted);">Asked <strong>${activeCount} times</strong> this quarter</span>
          </div>

          <div class="code-preview" style="max-height:270px;">Subject: ${esc(rendered.subject)}\n\n${esc(rendered.body)}</div>

          <div style="display:flex; gap:0.5rem; margin-top:0.85rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-npr-blue btn-sm" id="copyMacroBtn">Copy Reply</button>
            <button type="button" class="btn btn-sm" id="logMacroHitBtn">+ Count Another Email</button>
          </div>
          ${activeCount >= 15 ? `
            <div class="note-callout" style="margin-top:0.85rem;">
              <strong>Heads Up (Asked 15+ Times)</strong>
              Too many stations are emailing about this one question. Put "${esc(activeMacro.docRef)}" at the top of next month’s newsletter and talk about it on Office Hours.
            </div>
          ` : ''}
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-repo-filter]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.repoTaskFilter = btn.dataset.repoFilter;
        persist();
        renderResourcesModule(stage);
      });
    });

    const mSel = document.getElementById('macroSelect');
    const mSt = document.getElementById('macroStationIn');
    const mLd = document.getElementById('macroLeadIn');
    if (mSel) mSel.addEventListener('change', () => { state.selectedMacroId = mSel.value; persist(); renderResourcesModule(stage); });
    if (mSt) mSt.addEventListener('input', () => { state.macroStation = mSt.value; persist(); renderResourcesModule(stage); const r = document.getElementById('macroStationIn'); if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); } });
    if (mLd) mLd.addEventListener('input', () => { state.macroLead = mLd.value; persist(); renderResourcesModule(stage); const r = document.getElementById('macroLeadIn'); if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); } });

    const copyBtn = document.getElementById('copyMacroBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(`Subject: ${rendered.subject}\n\n${rendered.body}`, 'Reply copied!'));

    const logBtn = document.getElementById('logMacroHitBtn');
    if (logBtn) logBtn.addEventListener('click', () => {
      state.macroCounts[activeMacro.id] = (state.macroCounts[activeMacro.id] || activeMacro.repeatCount) + 1;
      persist();
      renderResourcesModule(stage);
      showToast('Counted! Question total updated.');
    });
  }

  // =========================================================================
  // 03: NEW STAFF TRAINING & SCHEDULE
  // =========================================================================
  function renderOnboardingModule(stage) {
    const track = DATA.onboardingTracks[state.activeTrackKey] || DATA.onboardingTracks.collaboration;
    const totalSteps = track.steps.length;
    const doneSteps = track.steps.filter((_, i) => state.completedSteps[`${state.activeTrackKey}_${i}`]).length;
    const pct = Math.round((doneSteps / totalSteps) * 100);

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>How to use this page:</strong> On the left, pick a station type to see the 90-day training checklist for new staff and check off steps. On the right, see the monthly webinar schedule and click any NPR team status button to update it or copy a friendly reminder.
      </div>

      <div class="split-layout">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.75rem;">
            <div>
              <span class="eyebrow-pill eyebrow-black">Group Training &amp; NPR Studio</span>
              <h3 style="margin-top:0.4rem;">90-Day Checklist for New Station Staff</h3>
            </div>
            <strong style="font-family:var(--font-mono); font-size:0.88rem; color:var(--npr-blue);">${doneSteps} of ${totalSteps} (${pct}%)</strong>
          </div>

          <div class="filter-bar">
            ${Object.entries(DATA.onboardingTracks).map(([k, t]) => `
              <button type="button" class="pill-toggle ${state.activeTrackKey === k ? 'is-active' : ''}" data-track-key="${k}">${esc(t.label)}</button>
            `).join('')}
          </div>

          <p style="font-size:0.88rem; color:var(--ink-muted); margin-top:0;">${esc(track.audience)}</p>
          <div class="progress-track" style="margin-bottom:0.9rem;"><div class="progress-fill" style="width:${pct}%"></div></div>

          ${track.steps.map((st, idx) => {
            const key = `${state.activeTrackKey}_${idx}`;
            const checked = Boolean(state.completedSteps[key]);
            return `
              <label class="check-row">
                <input type="checkbox" data-step-key="${key}" ${checked ? 'checked' : ''}>
                <div style="flex:1;">
                  <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                    <strong style="font-size:0.8rem; color:var(--npr-blue);">${esc(st.phase)}</strong>
                    <span class="badge ${st.channel.includes('1-on-1') ? 'badge-red' : st.channel.includes('Group') ? 'badge-blue' : 'badge-neutral'}">${esc(st.channel)}</span>
                  </div>
                  <div style="font-size:0.88rem; margin-top:0.15rem; ${checked ? 'text-decoration:line-through; color:var(--ink-soft);' : ''}">${esc(st.task)}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>

        <div style="display:flex; flex-direction:column; gap:1.1rem;">
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <h3 style="margin:0;">Monthly Webinar &amp; Newsletter Schedule</h3>
              <button type="button" class="btn btn-sm" id="addInboxTopicBtn">+ Add Top Email Topic</button>
            </div>
            <p style="font-size:0.85rem; color:var(--ink-muted); margin:0.35rem 0 0.75rem;">Running on the same simple schedule every month helps small teams plan ahead.</p>
            <div style="display:flex; flex-direction:column; gap:0.65rem;">
              ${state.cadenceEvents.map(ev => `
                <div style="border:1px solid var(--border); border-radius:7px; padding:0.7rem 0.85rem; background:var(--surface-tint);">
                  <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                    <strong style="font-size:0.82rem; color:var(--npr-red);">${esc(ev.month)}</strong>
                    <span class="badge badge-blue">${esc(ev.type)}</span>
                  </div>
                  <div style="font-weight:700; font-size:0.92rem; margin:0.2rem 0;">${esc(ev.title)}</div>
                  <div style="font-size:0.83rem; color:var(--ink-muted);">${esc(ev.focus)}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card card-accent" style="--card-accent:var(--npr-red);">
            <h3>Keeping Internal NPR Teams on Time</h3>
            <p style="font-size:0.85rem; color:var(--ink-muted); margin-top:0;">Stations need promo files early so they have time to schedule them. Click a status button to change it, or click <strong>Copy Reminder</strong>.</p>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>NPR Team &amp; File</th><th>Early Window</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  ${DATA.internalSlas.map(sla => {
                    const st = state.slaStatuses[sla.id] || sla.status;
                    const badgeCls = st === 'on-track' ? 'badge-green' : (st === 'needs-nudge' ? 'badge-amber' : 'badge-red');
                    const lbl = st === 'on-track' ? 'On Time' : (st === 'needs-nudge' ? 'Check In' : 'Running Late');
                    return `
                      <tr>
                        <td><strong>${esc(sla.team)}</strong><br><span style="font-size:0.8rem; color:var(--ink-muted);">${esc(sla.asset)}</span></td>
                        <td style="font-size:0.81rem;">${esc(sla.cushion)}</td>
                        <td><button type="button" class="badge ${badgeCls}" style="cursor:pointer;" data-cycle-sla="${sla.id}">${lbl}</button></td>
                        <td><button type="button" class="btn btn-sm" data-nudge-sla="${sla.id}">Copy Reminder</button></td>
                      </tr>
                    `;
                  }).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-track-key]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeTrackKey = btn.dataset.trackKey;
        persist();
        renderOnboardingModule(stage);
      });
    });

    stage.querySelectorAll('[data-step-key]').forEach(cb => {
      cb.addEventListener('change', () => {
        state.completedSteps[cb.dataset.stepKey] = cb.checked;
        persist();
        renderOnboardingModule(stage);
      });
    });

    const addTopicBtn = document.getElementById('addInboxTopicBtn');
    if (addTopicBtn) addTopicBtn.addEventListener('click', () => {
      if (state.cadenceEvents.some(e => e.id === 'cad-inbox-auto')) {
        showToast('That topic is already on the schedule');
        return;
      }
      state.cadenceEvents.push({
        id: 'cad-inbox-auto',
        month: 'FY27 Q2 · Extra Help Desk',
        type: 'Office Hours',
        title: 'Live Q&A: Answering Local Board Questions About Donor Matching',
        owner: 'Sr. Manager (Added from 19+ station emails)',
        focus: 'Walk through the simple 2-page board handout and how station permission works.'
      });
      persist();
      renderOnboardingModule(stage);
      showToast('Added top email topic to the schedule!');
    });

    stage.querySelectorAll('[data-cycle-sla]').forEach(btn => {
      btn.addEventListener('click', () => {
        const order = ['on-track', 'needs-nudge', 'at-risk'];
        const cur = state.slaStatuses[btn.dataset.cycleSla] || 'on-track';
        state.slaStatuses[btn.dataset.cycleSla] = order[(order.indexOf(cur) + 1) % order.length];
        persist();
        renderOnboardingModule(stage);
      });
    });

    stage.querySelectorAll('[data-nudge-sla]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sla = DATA.internalSlas.find(x => x.id === btn.dataset.nudgeSla);
        if (!sla) return;
        const msg = `Hi ${sla.owner} — quick check-in on "${sla.asset}" (${sla.dueDate}). Smaller Collaboration and Music stations really need that ${sla.cushion} so their local staff can get everything scheduled in time. Are we still looking good, or can I help clear anything up today?`;
        copyText(msg, `Friendly reminder copied for ${sla.team}!`);
      });
    });
  }

  // =========================================================================
  // 04: NPR HQ TOUR REQUESTS
  // =========================================================================
  function renderToursModule(stage) {
    const f = state.tourForm;
    const scored = ENGINE.scoreHqTour(f);

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>How to use this page:</strong> Fill out or change any box on the left to see how the 100-point tour guide scores the request on the right. Click <strong>Copy Station Reply</strong> for a kind, clear answer, or click <strong>Save to Tour List</strong> to track follow-up after the visit.
      </div>

      <div class="split-layout">
        <div class="card">
          <span class="eyebrow-pill">NPR Headquarters Visits</span>
          <h3 style="margin-top:0.45rem;">Tour Request &amp; Fair Scoring Form</h3>
          <p style="font-size:0.86rem; color:var(--ink-muted); margin-top:0;">Every request is scored the same way: Station Tier (30 pts), Joint Gift Goal (40 pts), Fundraising Stage (18 pts), and Host Availability (12 pts).</p>

          <div class="grid-2">
            <div class="field-group">
              <label for="tourStationIn">Station Name</label>
              <input id="tourStationIn" class="input" value="${esc(f.station)}">
            </div>
            <div class="field-group">
              <label for="tourTierIn">Station Tier</label>
              <select id="tourTierIn" class="select">
                ${['Collaboration', 'Music', 'Membership'].map(t => `<option value="${t}" ${f.tier === t ? 'selected' : ''}>${t}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="tourProspectIn">Donor or Visitor Name</label>
              <input id="tourProspectIn" class="input" value="${esc(f.prospectName)}">
            </div>
            <div class="field-group">
              <label for="tourValIn">Potential Joint Gift ($)</label>
              <input id="tourValIn" type="number" min="0" step="5000" class="input" value="${Number(f.prospectValue)}">
            </div>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="tourStageIn">Fundraising Stage</label>
              <select id="tourStageIn" class="select">
                ${['Ready to Ask Soon', 'Active Joint Cultivation', 'Early Conversations', 'Thank-You Visit Only'].map(s => `<option value="${s}" ${f.stage === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label for="tourHostIn">NPR Host Schedule</label>
              <select id="tourHostIn" class="select">
                ${['Available', 'Busy — Needs 3 Weeks', 'Very Busy Week (Waitlist)'].map(h => `<option value="${h}" ${f.hostAvailability === h ? 'selected' : ''}>${h}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="field-group">
            <label for="tourRationaleIn">Why This Visit Matters</label>
            <textarea id="tourRationaleIn" class="textarea">${esc(f.rationale)}</textarea>
          </div>

          <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-npr-red" id="saveTourBtn">+ Save to Tour List</button>
            <button type="button" class="btn btn-npr-blue" id="copyTourReplyBtn">Copy Station Reply</button>
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:var(--npr-red);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap;">
            <div>
              <div class="kpi-label">Fair Priority Score</div>
              <div class="kpi-value">${scored.total} <span style="font-size:1rem; color:var(--ink-soft);">out of 100</span></div>
            </div>
            <span class="badge ${scored.badgeClass}">${esc(scored.decision)}</span>
          </div>

          <div class="grid-4" style="margin:0.75rem 0;">
            <div class="kpi-tile"><div class="kpi-label">Tier</div><div style="font-weight:800;">${scored.breakdown.tierPoints}/30</div></div>
            <div class="kpi-tile"><div class="kpi-label">Gift Size</div><div style="font-weight:800;">${scored.breakdown.valuePoints}/40</div></div>
            <div class="kpi-tile"><div class="kpi-label">Stage</div><div style="font-weight:800;">${scored.breakdown.stagePoints}/18</div></div>
            <div class="kpi-tile"><div class="kpi-label">Host</div><div style="font-weight:800;">${scored.breakdown.hostPoints}/12</div></div>
          </div>

          <p style="font-size:0.88rem; margin:0.4rem 0 0.85rem;"><strong>What to do:</strong> ${esc(scored.rationaleSummary)}</p>

          <h4>Kind, Clear Reply to the Station</h4>
          <div class="code-preview" style="max-height:245px;">${esc(scored.replyDraft)}</div>
        </div>
      </div>

      <div class="card" style="margin-top:1.15rem;">
        <h3>Saved Tour Requests &amp; Results After the Visit</h3>
        <div class="table-wrap" style="margin-top:0.65rem;">
          <table>
            <thead>
              <tr><th>Station &amp; Tier</th><th>Visitor &amp; Potential Gift</th><th>Score &amp; Priority</th><th>What Happened After the Tour</th></tr>
            </thead>
            <tbody>
              ${state.tours.map(t => `
                <tr>
                  <td><strong>${esc(t.station)}</strong><br>${tierBadgeHtml(t.tier)}</td>
                  <td>${esc(t.prospectName)}<br><strong style="color:var(--green);">$${Number(t.prospectValue).toLocaleString()}</strong> · ${esc(t.stage)}</td>
                  <td><strong>${t.score}/100</strong><br><span class="badge ${t.score >= 78 ? 'badge-green' : t.score >= 56 ? 'badge-blue' : 'badge-neutral'}">${esc(t.decision)}</span></td>
                  <td style="font-size:0.85rem;">${esc(t.loggedOutcome)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const bind = (id, key, isNum) => {
      const el = document.getElementById(id);
      if (!el) return;
      const evt = el.tagName === 'SELECT' ? 'change' : 'input';
      el.addEventListener(evt, () => {
        state.tourForm[key] = isNum ? Number(el.value) : el.value;
        persist();
        renderToursModule(stage);
        if (evt === 'input') {
          const ref = document.getElementById(id);
          if (ref) { ref.focus(); if (ref.setSelectionRange && ref.type !== 'number') ref.setSelectionRange(ref.value.length, ref.value.length); }
        }
      });
    };
    bind('tourStationIn', 'station');
    bind('tourTierIn', 'tier');
    bind('tourProspectIn', 'prospectName');
    bind('tourValIn', 'prospectValue', true);
    bind('tourStageIn', 'stage');
    bind('tourHostIn', 'hostAvailability');
    bind('tourRationaleIn', 'rationale');

    const saveBtn = document.getElementById('saveTourBtn');
    if (saveBtn) saveBtn.addEventListener('click', () => {
      const s = ENGINE.scoreHqTour(state.tourForm);
      state.tours.unshift({
        id: 'tour-' + Date.now(),
        station: state.tourForm.station,
        tier: state.tourForm.tier,
        prospectName: state.tourForm.prospectName,
        prospectValue: Number(state.tourForm.prospectValue) || 0,
        stage: state.tourForm.stage,
        hostAvailability: state.tourForm.hostAvailability,
        rationale: state.tourForm.rationale,
        score: s.total,
        decision: s.decision,
        loggedOutcome: 'Saved! Reminder set to check back 30 and 90 days after the tour.'
      });
      persist();
      renderToursModule(stage);
      showToast('Tour request saved to list!');
    });

    const copyBtn = document.getElementById('copyTourReplyBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(scored.replyDraft, 'Station reply copied!'));
  }

  // =========================================================================
  // 05: DONOR PERMISSION & REVIEW
  // =========================================================================
  function renderConsentModule(stage) {
    const activeCase = state.cases.find(c => c.id === state.selectedCaseId) || state.cases[0];
    const gate = ENGINE.evaluateConsentGate(activeCase.consentChecks);
    const briefText = ENGINE.formatDirectorBrief({
      ...activeCase,
      gateStatus: gate.statusLabel
    });

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>How to use this page:</strong> Pick one of the 3 donor examples below. Check or uncheck the 4 permission boxes to see how the top lock turns red or green. If a station disagrees, edit the notes on the left and click <strong>Copy 1-Page Summary</strong> to send the facts fairly to the Director.
      </div>

      <div class="filter-bar">
        ${state.cases.map(c => `
          <button type="button" class="pill-toggle ${c.id === activeCase.id ? 'is-active' : ''}" data-case-id="${c.id}">
            ${esc(c.title)}
          </button>
        `).join('')}
      </div>

      <div class="gate-banner ${gate.unlocked ? 'gate-unlocked' : 'gate-locked'}">
        <span>${gate.unlocked ? 'OPEN:' : 'LOCKED:'} ${esc(gate.statusLabel)}</span>
        <span style="font-size:0.82rem; font-weight:600;">
          ${gate.unlocked ? 'Safe to connect the NPR gift officer and station lead.' : `Still needed: ${esc(gate.missing.join(' · '))}`}
        </span>
      </div>

      <div class="split-layout">
        <div class="card">
          <h3>4 Permission Steps Before NPR Contacts a Shared Donor</h3>
          <p style="font-size:0.86rem; color:var(--ink-muted); margin-top:0;">NPR does not reach out until all 4 boxes are checked. Click any box to test the lock.</p>

          ${[
            ['relationshipConfirmed', '1. Checked the station’s history with this donor'],
            ['affirmativeConsent', '2. Got a clear written "yes" from the station (no reply does NOT count as yes)'],
            ['multiStationAligned', '3. Spoke with every local station connected to this donor'],
            ['jointCreditLogged', '4. Agreed on how both teams will thank and work with the donor together']
          ].map(([k, lbl]) => `
            <label class="check-row">
              <input type="checkbox" data-consent-key="${k}" ${activeCase.consentChecks[k] ? 'checked' : ''}>
              <span style="font-size:0.86rem;">${esc(lbl)}</span>
            </label>
          `).join('')}

          <hr style="border:none; border-top:1px solid var(--border); margin:1rem 0;">

          <h4>Edit Notes (Updates the 1-Page Summary Live)</h4>
          <div class="field-group">
            <label for="caseHistoryIn">Verified Giving Facts</label>
            <textarea id="caseHistoryIn" class="textarea" style="min-height:68px;">${esc(activeCase.givingHistory)}</textarea>
          </div>
          <div class="field-group">
            <label for="caseStationPosIn">The Station’s Side of the Story</label>
            <textarea id="caseStationPosIn" class="textarea" style="min-height:76px;">${esc(activeCase.stationPosition)}</textarea>
          </div>
          <div class="field-group">
            <label for="caseSignalIn">What the Donor Shared</label>
            <textarea id="caseSignalIn" class="textarea" style="min-height:64px;">${esc(activeCase.donorSignal)}</textarea>
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:var(--npr-blue);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.55rem;">
            <div>
              <span class="eyebrow-pill eyebrow-blue">For Director Review</span>
              <h3 style="margin-top:0.35rem;">1-Page Disagreement Summary</h3>
            </div>
            <div style="display:flex; gap:0.4rem;">
              <button type="button" class="btn btn-npr-blue btn-sm" id="copyDirectorBriefBtn">Copy 1-Page Summary</button>
              <button type="button" class="btn btn-sm" id="printBriefBtn">Print</button>
            </div>
          </div>

          <div class="note-callout" style="margin-top:0;">
            <strong>Respecting Role Boundaries</strong>
            When a station and NPR disagree, the Senior Manager writes down the facts, the station’s view, and 3 clear options so the Director can make the final decision fairly.
          </div>

          <div class="code-preview" style="max-height:420px;">${esc(briefText)}</div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-case-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedCaseId = btn.dataset.caseId;
        persist();
        renderConsentModule(stage);
      });
    });

    stage.querySelectorAll('[data-consent-key]').forEach(cb => {
      cb.addEventListener('change', () => {
        const target = state.cases.find(c => c.id === activeCase.id);
        if (target) {
          target.consentChecks[cb.dataset.consentKey] = cb.checked;
          persist();
          renderConsentModule(stage);
        }
      });
    });

    const bindField = (id, prop) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const target = state.cases.find(c => c.id === activeCase.id);
        if (target) {
          target[prop] = el.value;
          persist();
          const pre = stage.querySelector('.code-preview');
          if (pre) {
            const g = ENGINE.evaluateConsentGate(target.consentChecks);
            pre.textContent = ENGINE.formatDirectorBrief({ ...target, gateStatus: g.statusLabel });
          }
        }
      });
    };
    bindField('caseHistoryIn', 'givingHistory');
    bindField('caseStationPosIn', 'stationPosition');
    bindField('caseSignalIn', 'donorSignal');

    const copyBtn = document.getElementById('copyDirectorBriefBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => {
      const g = ENGINE.evaluateConsentGate(activeCase.consentChecks);
      copyText(ENGINE.formatDirectorBrief({ ...activeCase, gateStatus: g.statusLabel }), '1-page summary copied!');
    });

    const printBtn = document.getElementById('printBriefBtn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());
  }

  // =========================================================================
  // 06: COUNCIL MEETINGS & STATION NOTES
  // =========================================================================
  function renderCouncilModule(stage) {
    const selectedThemes = DATA.councilThemes.filter(t => state.selectedThemeIds.includes(t.id));
    const agendaText = ENGINE.buildCouncilAgenda(selectedThemes, state.coChairNames, state.meetingDate);

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>How to use this page:</strong> Check the topics on the left to build a 60-minute Advisory Council meeting agenda on the right (notice how red tags highlight issues small stations emailed about). At the bottom, add a quick station call note for Salesforce.
      </div>

      <div class="split-layout">
        <div class="card">
          <span class="eyebrow-pill eyebrow-black">Hearing Every Station</span>
          <h3 style="margin-top:0.4rem;">Council Topics vs. Small-Station Emails</h3>
          <p style="font-size:0.86rem; color:var(--ink-muted); margin-top:0;">Pick topics to include in the next meeting. Comparing council comments with inbox emails keeps smaller stations from being overlooked.</p>

          ${DATA.councilThemes.map(t => {
            const checked = state.selectedThemeIds.includes(t.id);
            return `
              <label class="check-row" style="align-items:flex-start;">
                <input type="checkbox" data-theme-id="${t.id}" ${checked ? 'checked' : ''}>
                <div style="flex:1;">
                  <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                    <strong style="font-size:0.9rem;">${esc(t.theme)}</strong>
                    ${t.blindSpot ? '<span class="badge badge-red">Small-Station Priority</span>' : '<span class="badge badge-blue">Shared Priority</span>'}
                  </div>
                  <div style="font-size:0.8rem; color:var(--npr-blue-dark); margin:0.2rem 0; font-weight:700;">
                    Council mentions: ${t.councilMentions} &nbsp;|&nbsp; Station inbox emails: ${t.quietInboxMentions}
                  </div>
                  <div style="font-size:0.84rem; color:var(--ink-muted);">${esc(t.summary)}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>

        <div class="card card-accent" style="--card-accent:var(--npr-black);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
            <h3 style="margin:0;">60-Minute Council Agenda</h3>
            <button type="button" class="btn btn-npr-blue btn-sm" id="copyAgendaBtn">Copy Agenda</button>
          </div>
          <div class="grid-2" style="margin-top:0.75rem;">
            <div class="field-group">
              <label for="coChairsIn">Volunteer Co-Chairs</label>
              <input id="coChairsIn" class="input" value="${esc(state.coChairNames)}">
            </div>
            <div class="field-group">
              <label for="meetDateIn">Meeting Date</label>
              <input id="meetDateIn" class="input" value="${esc(state.meetingDate)}">
            </div>
          </div>
          <div class="code-preview" style="max-height:290px;">${esc(agendaText)}</div>
        </div>
      </div>

      <div class="card" style="margin-top:1.15rem;">
        <h3 style="margin:0 0 0.25rem;">Shared Station Call &amp; Email Notes (Salesforce Style)</h3>
        <p style="font-size:0.85rem; color:var(--ink-muted); margin:0 0 0.9rem;">Save quick, clear notes after every call so other NPR teams know what happened before they talk to the same station.</p>

        <form id="crmLogForm" class="grid-4" style="margin-bottom:0.95rem; align-items:end;">
          <div class="field-group" style="margin:0;">
            <label for="crmStationIn">Station</label>
            <input id="crmStationIn" class="input" placeholder="Example: KSND-FM" required>
          </div>
          <div class="field-group" style="margin:0;">
            <label for="crmTierIn">Tier &amp; Contact Type</label>
            <select id="crmTierIn" class="select">
              <option value="Collaboration|1-on-1 Call">Collaboration · 1-on-1 Call</option>
              <option value="Music|1-on-1 Call">Music · 1-on-1 Call</option>
              <option value="Membership|Group Training">Membership · Group Training</option>
              <option value="Collaboration|Director Summary">Collaboration · Director Summary</option>
            </select>
          </div>
          <div class="field-group" style="margin:0;">
            <label for="crmNoteIn">What Happened &amp; Next Step</label>
            <input id="crmNoteIn" class="input" placeholder="Short, clear note..." required>
          </div>
          <div>
            <button type="submit" class="btn btn-npr-red" style="width:100%;">+ Save Station Note</button>
          </div>
        </form>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Station</th><th>Type</th><th>Note for NPR Teams</th><th>Owner</th></tr></thead>
            <tbody>
              ${state.crmLogs.map(log => `
                <tr>
                  <td style="font-family:var(--font-mono); font-size:0.8rem;">${esc(log.date)}</td>
                  <td><strong>${esc(log.station)}</strong><br>${tierBadgeHtml(log.tier)}</td>
                  <td><span class="badge badge-neutral">${esc(log.mode)}</span></td>
                  <td style="font-size:0.86rem;">${esc(log.summary)}</td>
                  <td style="font-size:0.81rem; color:var(--ink-muted);">${esc(log.owner)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-theme-id]').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.themeId;
        if (cb.checked && !state.selectedThemeIds.includes(id)) state.selectedThemeIds.push(id);
        if (!cb.checked) state.selectedThemeIds = state.selectedThemeIds.filter(x => x !== id);
        persist();
        renderCouncilModule(stage);
      });
    });

    const coIn = document.getElementById('coChairsIn');
    const mdIn = document.getElementById('meetDateIn');
    const refreshAgenda = () => {
      const sel = DATA.councilThemes.filter(t => state.selectedThemeIds.includes(t.id));
      const pre = stage.querySelector('.code-preview');
      if (pre) pre.textContent = ENGINE.buildCouncilAgenda(sel, state.coChairNames, state.meetingDate);
    };
    if (coIn) coIn.addEventListener('input', () => { state.coChairNames = coIn.value; persist(); refreshAgenda(); });
    if (mdIn) mdIn.addEventListener('input', () => { state.meetingDate = mdIn.value; persist(); refreshAgenda(); });

    const copyAgBtn = document.getElementById('copyAgendaBtn');
    if (copyAgBtn) copyAgBtn.addEventListener('click', () => {
      const sel = DATA.councilThemes.filter(t => state.selectedThemeIds.includes(t.id));
      copyText(ENGINE.buildCouncilAgenda(sel, state.coChairNames, state.meetingDate), 'Agenda copied!');
    });

    const form = document.getElementById('crmLogForm');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const st = document.getElementById('crmStationIn').value.trim();
      const [tier, mode] = document.getElementById('crmTierIn').value.split('|');
      const note = document.getElementById('crmNoteIn').value.trim();
      if (!st || !note) return;
      state.crmLogs.unshift({
        date: new Date().toISOString().slice(0, 10),
        station: st,
        tier,
        channel: 'Saved in Portal',
        mode,
        summary: note,
        owner: 'Sr. Manager'
      });
      persist();
      renderCouncilModule(stage);
      showToast(`Saved note for ${st}`);
    });
  }

  // ---------- 3-Step Welcome Tour ----------
  function openTour(startIndex) {
    tourSlideIndex = startIndex || 0;
    const modal = document.getElementById('tourModal');
    if (!modal) return;
    modal.hidden = false;
    renderTourSlide();
  }

  function closeTour() {
    const modal = document.getElementById('tourModal');
    if (modal) modal.hidden = true;
    try { localStorage.setItem(TOUR_KEY, '1'); } catch (e) { /* ignore */ }
  }

  function renderTourSlide() {
    const s = TOUR_SLIDES[tourSlideIndex];
    const kicker = document.getElementById('tourKicker');
    const title = document.getElementById('tourTitle');
    const body = document.getElementById('tourBody');
    const nextBtn = document.getElementById('tourNextBtn');
    if (!s) return;
    if (kicker) kicker.textContent = s.kicker;
    if (title) title.textContent = s.title;
    if (body) {
      if (s.bullets) {
        body.innerHTML = `<ul style="padding-left:1.15rem; margin:0.45rem 0; font-size:0.92rem; display:grid; gap:0.45rem;">${s.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`;
      } else {
        body.innerHTML = `<p style="margin:0.45rem 0 0; font-size:0.95rem; color:var(--ink-muted);">${esc(s.body)}</p>`;
      }
    }
    if (nextBtn) {
      nextBtn.textContent = tourSlideIndex === TOUR_SLIDES.length - 1 ? 'Start Exploring →' : 'Next →';
    }
  }

  // ---------- Boot ----------
  function init() {
    const prevBtn = document.getElementById('prevModuleBtn');
    const nextBtn = document.getElementById('nextModuleBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => {
      const idx = DATA.modules.findIndex(m => m.id === activeModuleId);
      if (idx > 0) setActiveModule(DATA.modules[idx - 1].id, true);
    });
    if (nextBtn) nextBtn.addEventListener('click', () => {
      const idx = DATA.modules.findIndex(m => m.id === activeModuleId);
      if (idx < DATA.modules.length - 1) setActiveModule(DATA.modules[idx + 1].id, true);
    });

    const copyLinkBtn = document.getElementById('copyDeepLinkBtn');
    if (copyLinkBtn) copyLinkBtn.addEventListener('click', () => {
      copyText(window.location.href, 'Direct link to this tool copied!');
    });

    const resetBtn = document.getElementById('resetDemoBtn');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      ENGINE.resetState();
      state = ENGINE.loadState(DEFAULT_STATE);
      renderStage();
      showToast('All example data reset');
    });

    const openTourBtn = document.getElementById('openTourBtn');
    if (openTourBtn) openTourBtn.addEventListener('click', () => openTour(0));

    const closeTourBtn = document.getElementById('closeTourBtn');
    const skipTourBtn = document.getElementById('skipTourBtn');
    const tourNextBtn = document.getElementById('tourNextBtn');
    const modal = document.getElementById('tourModal');
    if (closeTourBtn) closeTourBtn.addEventListener('click', closeTour);
    if (skipTourBtn) skipTourBtn.addEventListener('click', closeTour);
    if (tourNextBtn) tourNextBtn.addEventListener('click', () => {
      if (tourSlideIndex < TOUR_SLIDES.length - 1) {
        tourSlideIndex += 1;
        renderTourSlide();
      } else {
        closeTour();
      }
    });
    if (modal) {
      modal.addEventListener('click', e => { if (e.target === modal) closeTour(); });
    }
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal && !modal.hidden) closeTour();
    });

    setActiveModule(getInitialModule(), false);

    const params = new URLSearchParams(window.location.search);
    const forceTour = params.get('tour') === '1';
    let seen = false;
    try { seen = localStorage.getItem(TOUR_KEY) === '1'; } catch (e) { seen = false; }
    if (forceTour || !seen) {
      openTour(0);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
