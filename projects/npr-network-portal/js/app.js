/* ==========================================================================
   NPR Network Philanthropy Portal — Interactive Application Controller
   Supports ?module=readiness|resources|onboarding|tours|consent|council
   and ?tour=1 for instant 3-slide walkthrough replay.
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.NPR_PORTAL_DATA;
  const ENGINE = window.NPR_PORTAL_ENGINE;
  if (!DATA || !ENGINE) return;

  const TOUR_KEY = 'wb_tour_seen_npr-network-portal';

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
      rationale: 'Station Dev Lead and NPR Gift Officer are co-developing a 2-year local/national investigative reporting gift.'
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
      kicker: 'Slide 1 of 3 · Why This Portal Exists',
      title: 'Systems for scale. Humans for trust.',
      body: 'The Collaboration, Music, and Membership tiers represent the largest share of the NPR Network. The honest measure of this role is whether a station that never gets a 1:1 call still feels supported—while knowing the exact moments a real human conversation or Director brief cannot be automated.'
    },
    {
      kicker: 'Slide 2 of 3 · Six Connected Modules',
      title: 'Built around FY27 deliverables + unlisted station realities',
      bullets: [
        '01 Readiness Radar — Spots revenue-distribution risk early & routes nudges vs. 1:1 calls.',
        '02 Resource Hub & Inbox — Living FY27 guides + repeat-email macro builder.',
        '03 Cohort Launchpad — Tiered 30-60-90 onboarding, Q2 cadence & internal team SLAs.',
        '04 HQ Tour Scorer — Transparent tier + prospect-value rubric & stewardship logs.',
        '05 Consent & Case Briefs — Hard-locked affirmative consent gate + 1-page Director packets.',
        '06 Council & Pulse — Balances Advisory Council voices with quiet-station inbox equity.'
      ]
    },
    {
      kicker: 'Slide 3 of 3 · How to Test It',
      title: 'Everything is live and saves locally',
      body: 'Click any station row, toggle checklists, score a new HQ tour, unlock or lock a donor consent gate, or copy a formatted Director brief straight to your clipboard. All sample stations are clearly labeled synthetic archetypes, and you can reset demo data anytime from the top bar.'
    }
  ];

  // ---------- Helpers ----------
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
        showToast(successMsg || 'Copied to clipboard');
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
    showToast(successMsg || 'Copied to clipboard');
  }

  function persist() {
    ENGINE.saveState(state);
  }

  function routeBadgeHtml(route, label) {
    if (route === 'HUMAN_CALL') return `<span class="badge badge-red">${esc(label)}</span>`;
    if (route === 'DIRECTOR_PACKET') return `<span class="badge badge-plum">${esc(label)}</span>`;
    if (route === 'HYBRID') return `<span class="badge badge-amber">${esc(label)}</span>`;
    return `<span class="badge badge-green">${esc(label)}</span>`;
  }

  function tierBadgeHtml(tier) {
    if (tier === 'Collaboration') return `<span class="badge badge-blue">Collaboration</span>`;
    if (tier === 'Music') return `<span class="badge badge-plum">Music</span>`;
    return `<span class="badge badge-neutral">Membership</span>`;
  }

  // ---------- URL Sync & Tab Navigation ----------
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
      counter.textContent = `SWITCH MODULE · ${idx + 1} OF ${DATA.modules.length}`;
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
    if (ruleEl) ruleEl.textContent = `Tech vs. 1:1 Rule: ${mod.techRule}`;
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
  // MODULE 01: READINESS RADAR
  // =========================================================================
  function renderReadinessModule(stage) {
    const evaluated = state.stations.map(s => ({ station: s, eval: ENGINE.evaluateStation(s) }));
    const humanCalls = evaluated.filter(x => x.eval.risk === 'human-call');
    const autoNudges = evaluated.filter(x => x.eval.risk === 'auto-nudge');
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
      <div class="grid-4" style="margin-bottom:1.15rem;">
        <div class="kpi-tile">
          <div class="kpi-label">1:1 Human Calls Needed</div>
          <div class="kpi-value" style="color:var(--npr-red);">${humanCalls.length}</div>
          <div class="kpi-sub">Revenue distribution cliff &lt;21 days</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Handled by Systems</div>
          <div class="kpi-value" style="color:var(--sage);">${state.stations.length - humanCalls.length}</div>
          <div class="kpi-sub">Automated nudges or on-track self-serve</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Network Rev At Risk</div>
          <div class="kpi-value">$${revAtRiskTotal.toLocaleString()}</div>
          <div class="kpi-sub">Across stations missing NPR+ / Streamline</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Voluntary Data Matching</div>
          <div class="kpi-value">${matchingAdopted} / ${state.stations.length}</div>
          <div class="kpi-sub">Optional program adoption rate</div>
        </div>
      </div>

      <div class="filter-bar">
        ${['All', 'Collaboration', 'Music', 'Membership'].map(t => `
          <button type="button" class="pill-toggle ${state.stationTierFilter === t ? 'is-active' : ''}" data-tier-filter="${t}">${t === 'All' ? 'All Tiers' : t}</button>
        `).join('')}
        <select id="riskFilterSelect" class="select" style="width:auto; min-width:190px;">
          <option value="All" ${state.stationRiskFilter === 'All' ? 'selected' : ''}>All Routing States</option>
          <option value="human-call" ${state.stationRiskFilter === 'human-call' ? 'selected' : ''}>1:1 Human Call Needed</option>
          <option value="auto-nudge" ${state.stationRiskFilter === 'auto-nudge' ? 'selected' : ''}>Automated Nudge Queue</option>
          <option value="on-track" ${state.stationRiskFilter === 'on-track' ? 'selected' : ''}>On Track / Self-Serve</option>
        </select>
        <input id="stationSearchInput" type="search" class="input" style="max-width:240px;" placeholder="Filter call letters or lead..." value="${esc(state.stationSearch)}">
      </div>

      <div class="split-layout">
        <div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Station (Synthetic)</th>
                  <th>Tier</th>
                  <th>FY27 Score</th>
                  <th>Routing Decision</th>
                </tr>
              </thead>
              <tbody>
                ${filtered.length ? filtered.map(({ station: s, eval: ev }) => `
                  <tr class="selectable-row ${s.id === sel.id ? 'is-selected' : ''}" data-select-station="${s.id}">
                    <td>
                      <strong>${esc(s.callLetters)}</strong> · ${esc(s.name.replace(' (Archetype)', ''))}<br>
                      <span style="font-size:0.78rem; color:var(--ink-muted);">${esc(s.devLead)} · ${esc(s.staffSize)}</span>
                    </td>
                    <td>${tierBadgeHtml(s.tier)}</td>
                    <td>
                      <strong>${ev.score}%</strong><br>
                      <span style="font-size:0.76rem; color:var(--ink-soft);">${s.daysToDeadline}d left</span>
                    </td>
                    <td>${routeBadgeHtml(ev.route, ev.routeLabel)}</td>
                  </tr>
                `).join('') : `<tr><td colspan="4" style="text-align:center; color:var(--ink-muted); padding:1.4rem;">No stations match that filter.</td></tr>`}
              </tbody>
            </table>
          </div>

          <div class="card card-muted" style="margin-top:1.15rem;">
            <h4>Optional Basic Donor Data Matching — Plain-English Lift Estimator</h4>
            <p style="font-size:0.84rem; color:var(--ink-muted); margin-top:0;">Use this during webinars or 1:1 calls to show why participating pays off even when it isn’t required for revenue distribution.</p>
            <div class="grid-3">
              <div class="field-group">
                <label for="liftDonorsInput">Station Active Donors: <strong id="liftDonorsVal">${state.liftDonors.toLocaleString()}</strong></label>
                <input id="liftDonorsInput" type="range" min="400" max="12000" step="200" value="${state.liftDonors}">
              </div>
              <div class="field-group">
                <label for="liftGiftInput">Average Annual Gift: <strong id="liftGiftVal">$${state.liftAvgGift}</strong></label>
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
                <div class="kpi-label">Likely Matched Prospects</div>
                <div class="kpi-value">${lift.matchedMidMajor}</div>
                <div class="kpi-sub">Shared mid/major households</div>
              </div>
              <div class="kpi-tile">
                <div class="kpi-label">High-Fit Joint Asks</div>
                <div class="kpi-value">${lift.collaborativePool}</div>
                <div class="kpi-sub">Ready for station-approved cultivation</div>
              </div>
              <div class="kpi-tile">
                <div class="kpi-label">Illustrative Joint Upside</div>
                <div class="kpi-value" style="color:var(--sage);">$${lift.conservativeLift.toLocaleString()}</div>
                <div class="kpi-sub">Zero outreach without affirmative consent</div>
              </div>
            </div>
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:${selEval.risk === 'human-call' ? 'var(--npr-red)' : 'var(--npr-cobalt)'};">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.6rem; flex-wrap:wrap;">
            <div>
              <span class="eyebrow-pill">${esc(sel.callLetters)} · ${esc(sel.tier)} Tier</span>
              <h3 style="margin-top:0.45rem;">${esc(sel.name)}</h3>
              <p style="font-size:0.83rem; color:var(--ink-muted); margin:0;">Lead: <strong>${esc(sel.devLead)}</strong> · ${esc(sel.market)}</p>
            </div>
            ${routeBadgeHtml(selEval.route, selEval.routeLabel)}
          </div>

          <div class="friction-box">
            <strong>Unlisted Station Friction Spotted</strong>
            ${esc(sel.unlistedFriction)}
          </div>

          <p style="font-size:0.86rem; margin:0.6rem 0 0.8rem;"><strong>Recommended Action:</strong> ${esc(selEval.recommendation)}</p>

          <h4 style="margin-bottom:0.5rem;">Interactive FY27 Readiness Checklist (Toggle Live)</h4>
          ${[
            ['tierBriefed', 'Understands FY27 tier benefits & fundraising impacts'],
            ['nprPlus', 'NPR+ activated (required for Collaboration/Music revenue distribution)'],
            ['streamline', 'Streamline onboarding complete (required for FY27 Q3 distribution)'],
            ['donorMatching', 'Opted into Basic Donor Data Matching (voluntary high-upside)']
          ].map(([key, label]) => `
            <label class="check-row">
              <input type="checkbox" data-toggle-check="${key}" ${sel.checklist[key] ? 'checked' : ''}>
              <span style="font-size:0.85rem;">${esc(label)}</span>
            </label>
          `).join('')}

          <div style="margin-top:0.9rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:0.45rem;">
              <h4 style="margin:0;">Auto-Tailored Outreach Draft</h4>
              <button type="button" class="btn btn-sm btn-primary" id="copyStationDraftBtn">Copy Draft</button>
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
          showToast(`Updated ${target.callLetters} — readiness recalculated`);
        }
      });
    });

    const copyBtn = document.getElementById('copyStationDraftBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => {
      copyText(`Subject: ${draft.subject}\n\n${draft.body}`, 'Station outreach draft copied!');
    });

    const ldIn = document.getElementById('liftDonorsInput');
    const lgIn = document.getElementById('liftGiftInput');
    const ltIn = document.getElementById('liftTierSelect');
    if (ldIn) ldIn.addEventListener('input', () => { state.liftDonors = Number(ldIn.value); persist(); renderReadinessModule(stage); });
    if (lgIn) lgIn.addEventListener('input', () => { state.liftAvgGift = Number(lgIn.value); persist(); renderReadinessModule(stage); });
    if (ltIn) ltIn.addEventListener('change', () => { state.liftTier = ltIn.value; persist(); renderReadinessModule(stage); });
  }

  // =========================================================================
  // MODULE 02: RESOURCE HUB & INBOX TRIAGE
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
      <div class="grid-3" style="margin-bottom:1.15rem;">
        <div class="kpi-tile">
          <div class="kpi-label">Month-1 Station Repository Reach</div>
          <div class="kpi-value" style="color:var(--sage);">${avgAdoption}%</div>
          <div class="kpi-sub">Target: 50% active station access in Month 1</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Docs Verified for FY27</div>
          <div class="kpi-value">${DATA.repositoryItems.filter(d => d.status === 'current').length} / ${DATA.repositoryItems.length}</div>
          <div class="kpi-sub">Prevents local PDF version drift</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Top Repeat Inbox Theme</div>
          <div class="kpi-value">${Math.max(...Object.values(state.macroCounts))}x</div>
          <div class="kpi-sub">Auto-feeds next Office Hour & guide refresh</div>
        </div>
      </div>

      <div class="split-layout">
        <div>
          <div class="filter-bar">
            ${[
              ['all', 'All Station Tasks'],
              ['claim', 'Claim a Benefit'],
              ['setup', 'NPR+ & Streamline'],
              ['overlap', 'Donor Guidelines'],
              ['broken', 'Something Isn’t Working']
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
                  <div style="text-align:right; font-size:0.78rem; color:var(--ink-muted);">
                    <strong>${doc.stationAdoptionPct}%</strong> stations opened<br>${doc.monthlyOpens} views / 30d
                  </div>
                </div>
                <p style="font-size:0.86rem; color:var(--ink-muted); margin:0.4rem 0 0.55rem;">${esc(doc.summary)}</p>
                <div style="font-size:0.82rem; background:var(--surface-tint); border:1px solid var(--border); padding:0.55rem 0.75rem; border-radius:8px;">
                  <strong>Plain-English Bottom Line:</strong> ${esc(doc.keyTakeaway)}
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:var(--npr-cobalt);">
          <span class="eyebrow-pill" style="color:var(--npr-cobalt); background:var(--npr-cobalt-soft); border-color:rgba(35,87,137,0.25);">Network Philanthropy Inbox Engine</span>
          <h3 style="margin-top:0.45rem;">Standardized Triage &amp; Macro Builder</h3>
          <p style="font-size:0.84rem; color:var(--ink-muted); margin-top:0;">Pick a recurring station email to verify whether it gets a standardized macro + doc link or a real human call.</p>

          <div class="field-group">
            <label for="macroSelect">Incoming Station Question</label>
            <select id="macroSelect" class="select">
              ${DATA.inboxMacros.map(m => `<option value="${m.id}" ${m.id === activeMacro.id ? 'selected' : ''}>${esc(m.title)} (${state.macroCounts[m.id] || m.repeatCount}x)</option>`).join('')}
            </select>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="macroStationIn">Station Call Letters</label>
              <input id="macroStationIn" class="input" value="${esc(state.macroStation)}">
            </div>
            <div class="field-group">
              <label for="macroLeadIn">Development Lead First Name</label>
              <input id="macroLeadIn" class="input" value="${esc(state.macroLead)}">
            </div>
          </div>

          <div style="display:flex; align-items:center; justify-content:space-between; gap:0.5rem; margin-bottom:0.75rem; flex-wrap:wrap;">
            ${routeBadgeHtml(activeMacro.route, activeMacro.routeLabel)}
            <span style="font-size:0.79rem; color:var(--ink-muted);">Logged <strong>${activeCount} times</strong> this quarter</span>
          </div>

          <div class="code-preview" style="max-height:270px;">Subject: ${esc(rendered.subject)}\n\n${esc(rendered.body)}</div>

          <div style="display:flex; gap:0.5rem; margin-top:0.85rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="copyMacroBtn">Copy Reply</button>
            <button type="button" class="btn btn-sm" id="logMacroHitBtn">+ Log Repeat Ticket (Update Telemetry)</button>
          </div>
          ${activeCount >= 15 ? `
            <div class="friction-box" style="margin-top:0.85rem;">
              <strong>System Signal Triggered (&ge;15 Repeat Emails)</strong>
              This question is repeating too often for 1:1 replies. Promote "${esc(activeMacro.docRef)}" to the top of next month’s newsletter and Q2 Office Hours.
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
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(`Subject: ${rendered.subject}\n\n${rendered.body}`, 'Inbox macro copied!'));

    const logBtn = document.getElementById('logMacroHitBtn');
    if (logBtn) logBtn.addEventListener('click', () => {
      state.macroCounts[activeMacro.id] = (state.macroCounts[activeMacro.id] || activeMacro.repeatCount) + 1;
      persist();
      renderResourcesModule(stage);
      showToast('Ticket logged — repeat telemetry updated');
    });
  }

  // =========================================================================
  // MODULE 03: COHORT LAUNCHPAD & INTERNAL SLAS
  // =========================================================================
  function renderOnboardingModule(stage) {
    const track = DATA.onboardingTracks[state.activeTrackKey] || DATA.onboardingTracks.collaboration;
    const totalSteps = track.steps.length;
    const doneSteps = track.steps.filter((_, i) => state.completedSteps[`${state.activeTrackKey}_${i}`]).length;
    const pct = Math.round((doneSteps / totalSteps) * 100);

    stage.innerHTML = `
      <div class="split-layout">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.75rem;">
            <div>
              <span class="eyebrow-pill" style="color:var(--sage); background:var(--sage-soft); border-color:rgba(31,110,88,0.25);">Cohort Onboarding &amp; NPR Studio</span>
              <h3 style="margin-top:0.4rem;">30-60-90 Day Fundraiser Onboarding Tracks</h3>
            </div>
            <strong style="font-family:var(--font-mono); font-size:0.88rem; color:var(--sage);">${doneSteps}/${totalSteps} (${pct}%)</strong>
          </div>

          <div class="filter-bar">
            ${Object.entries(DATA.onboardingTracks).map(([k, t]) => `
              <button type="button" class="pill-toggle ${state.activeTrackKey === k ? 'is-active' : ''}" data-track-key="${k}">${esc(t.label)}</button>
            `).join('')}
          </div>

          <p style="font-size:0.86rem; color:var(--ink-muted); margin-top:0;">${esc(track.audience)}</p>
          <div class="progress-track" style="margin-bottom:0.9rem;"><div class="progress-fill" style="width:${pct}%"></div></div>

          ${track.steps.map((st, idx) => {
            const key = `${state.activeTrackKey}_${idx}`;
            const checked = Boolean(state.completedSteps[key]);
            return `
              <label class="check-row">
                <input type="checkbox" data-step-key="${key}" ${checked ? 'checked' : ''}>
                <div style="flex:1;">
                  <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                    <strong style="font-size:0.78rem; color:var(--npr-cobalt);">${esc(st.phase)}</strong>
                    <span class="badge ${st.channel.includes('1:1') ? 'badge-red' : st.channel.includes('Cohort') ? 'badge-amber' : 'badge-green'}">${esc(st.channel)}</span>
                  </div>
                  <div style="font-size:0.87rem; margin-top:0.15rem; ${checked ? 'text-decoration:line-through; color:var(--ink-soft);' : ''}">${esc(st.task)}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>

        <div style="display:flex; flex-direction:column; gap:1.1rem;">
          <div class="card">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
              <h3 style="margin:0;">FY27 Q2 Sustained Cadence</h3>
              <button type="button" class="btn btn-sm" id="addInboxTopicBtn">+ Add Trending Inbox Topic</button>
            </div>
            <p style="font-size:0.83rem; color:var(--ink-muted); margin:0.35rem 0 0.75rem;">Newsletters, office hours, webinars, and roundtables run on a predictable rhythm so small shops can plan ahead.</p>
            <div style="display:flex; flex-direction:column; gap:0.65rem;">
              ${state.cadenceEvents.map(ev => `
                <div style="border:1px solid var(--border); border-radius:9px; padding:0.7rem 0.85rem; background:var(--surface-tint);">
                  <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                    <strong style="font-size:0.82rem; color:var(--npr-red);">${esc(ev.month)}</strong>
                    <span class="badge badge-blue">${esc(ev.type)}</span>
                  </div>
                  <div style="font-weight:700; font-size:0.9rem; margin:0.2rem 0;">${esc(ev.title)}</div>
                  <div style="font-size:0.81rem; color:var(--ink-muted);">${esc(ev.focus)}</div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card card-accent" style="--card-accent:var(--amber);">
            <h3>Internal Cross-Team SLA Accountability</h3>
            <p style="font-size:0.83rem; color:var(--ink-muted); margin-top:0;">Holding Digital Fundraising, Audio Promos, and Comms to station-friendly lead times. Click status to cycle or copy a gentle nudge.</p>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Team &amp; Asset</th><th>Lead Cushion</th><th>Status</th><th>Action</th></tr>
                </thead>
                <tbody>
                  ${DATA.internalSlas.map(sla => {
                    const st = state.slaStatuses[sla.id] || sla.status;
                    const badgeCls = st === 'on-track' ? 'badge-green' : (st === 'needs-nudge' ? 'badge-amber' : 'badge-red');
                    const lbl = st === 'on-track' ? 'On Track' : (st === 'needs-nudge' ? 'Needs Nudge' : 'At Risk');
                    return `
                      <tr>
                        <td><strong>${esc(sla.team)}</strong><br><span style="font-size:0.79rem; color:var(--ink-muted);">${esc(sla.asset)}</span></td>
                        <td style="font-size:0.8rem;">${esc(sla.cushion)}</td>
                        <td><button type="button" class="badge ${badgeCls}" style="cursor:pointer;" data-cycle-sla="${sla.id}">${lbl}</button></td>
                        <td><button type="button" class="btn btn-sm" data-nudge-sla="${sla.id}">Copy Ping</button></td>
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
        showToast('Trending inbox topic is already on the Q2 agenda');
        return;
      }
      state.cadenceEvents.push({
        id: 'cad-inbox-auto',
        month: 'FY27 Q2 • Bonus Clinic',
        type: 'Office Hours',
        title: 'Live Clinic: Answering Station Board Questions on Donor Data Matching',
        owner: 'Sr. Manager (Auto-promoted from 19+ Inbox tickets)',
        focus: 'Walkthrough of the 1-page Board FAQ + Affirmative Consent lock.'
      });
      persist();
      renderOnboardingModule(stage);
      showToast('Promoted top repeat inbox topic to FY27 Q2 Office Hours!');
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
        const msg = `Hi ${sla.owner} — quick check-in on "${sla.asset}" (${sla.dueDate}). Our smaller Collaboration and Music stations need that ${sla.cushion} so their local traffic/dev teams can actually use it on air. Are we still on track, or is there anything I can help unblock today?`;
        copyText(msg, `Accountability ping copied for ${sla.team}!`);
      });
    });
  }

  // =========================================================================
  // MODULE 04: HQ TOUR POLICY & SCORER
  // =========================================================================
  function renderToursModule(stage) {
    const f = state.tourForm;
    const scored = ENGINE.scoreHqTour(f);

    stage.innerHTML = `
      <div class="split-layout">
        <div class="card">
          <span class="eyebrow-pill" style="color:var(--amber); background:var(--amber-soft); border-color:rgba(180,83,9,0.25);">Documented Business Rationale Intake</span>
          <h3 style="margin-top:0.45rem;">NPR HQ Donor Tour Priority Scorer</h3>
          <p style="font-size:0.84rem; color:var(--ink-muted); margin-top:0;">Transparent policy weighing station tier (30 pts), collaborative prospect value (40 pts), cultivation stage (18 pts), and internal host capacity (12 pts).</p>

          <div class="grid-2">
            <div class="field-group">
              <label for="tourStationIn">Requesting Station</label>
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
              <label for="tourProspectIn">Prospect / Donor Label</label>
              <input id="tourProspectIn" class="input" value="${esc(f.prospectName)}">
            </div>
            <div class="field-group">
              <label for="tourValIn">Collaborative Project Value ($)</label>
              <input id="tourValIn" type="number" min="0" step="5000" class="input" value="${Number(f.prospectValue)}">
            </div>
          </div>

          <div class="grid-2">
            <div class="field-group">
              <label for="tourStageIn">Cultivation Stage</label>
              <select id="tourStageIn" class="select">
                ${['Pre-Solicitation Briefing', 'Active Joint Cultivation', 'Major Discovery', 'General Stewardship'].map(s => `<option value="${s}" ${f.stage === s ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
            </div>
            <div class="field-group">
              <label for="tourHostIn">Internal NPR Host Availability</label>
              <select id="tourHostIn" class="select">
                ${['Available', 'Tight — Needs 3 Weeks', 'Peak Broadcast Week (Waitlist)'].map(h => `<option value="${h}" ${f.hostAvailability === h ? 'selected' : ''}>${h}</option>`).join('')}
              </select>
            </div>
          </div>

          <div class="field-group">
            <label for="tourRationaleIn">Documented Business Rationale</label>
            <textarea id="tourRationaleIn" class="textarea">${esc(f.rationale)}</textarea>
          </div>

          <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="saveTourBtn">+ Save Request to Tour Queue</button>
            <button type="button" class="btn" id="copyTourReplyBtn">Copy Fair Station Reply</button>
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:var(--amber);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap;">
            <div>
              <div class="kpi-label">Transparent Rubric Score</div>
              <div class="kpi-value">${scored.total} <span style="font-size:1rem; color:var(--ink-soft);">/ 100</span></div>
            </div>
            <span class="badge ${scored.badgeClass}">${esc(scored.decision)}</span>
          </div>

          <div class="grid-4" style="margin:0.75rem 0;">
            <div class="kpi-tile"><div class="kpi-label">Tier</div><div style="font-weight:800;">${scored.breakdown.tierPoints}/30</div></div>
            <div class="kpi-tile"><div class="kpi-label">Value</div><div style="font-weight:800;">${scored.breakdown.valuePoints}/40</div></div>
            <div class="kpi-tile"><div class="kpi-label">Stage</div><div style="font-weight:800;">${scored.breakdown.stagePoints}/18</div></div>
            <div class="kpi-tile"><div class="kpi-label">Host</div><div style="font-weight:800;">${scored.breakdown.hostPoints}/12</div></div>
          </div>

          <p style="font-size:0.85rem; margin:0.4rem 0 0.85rem;"><strong>Policy Guidance:</strong> ${esc(scored.rationaleSummary)}</p>

          <h4>Relationship-Preserving Station Reply</h4>
          <div class="code-preview" style="max-height:245px;">${esc(scored.replyDraft)}</div>
        </div>
      </div>

      <div class="card" style="margin-top:1.15rem;">
        <h3>Active HQ Tour Queue &amp; 30/90-Day Solicitation Outcome Log</h3>
        <div class="table-wrap" style="margin-top:0.65rem;">
          <table>
            <thead>
              <tr><th>Station &amp; Tier</th><th>Prospect &amp; Value</th><th>Policy Score &amp; Slot</th><th>Post-Tour Solicitation / Stewardship Outcome</th></tr>
            </thead>
            <tbody>
              ${state.tours.map(t => `
                <tr>
                  <td><strong>${esc(t.station)}</strong><br>${tierBadgeHtml(t.tier)}</td>
                  <td>${esc(t.prospectName)}<br><strong style="color:var(--sage);">$${Number(t.prospectValue).toLocaleString()}</strong> · ${esc(t.stage)}</td>
                  <td><strong>${t.score}/100</strong><br><span class="badge ${t.score >= 78 ? 'badge-green' : t.score >= 56 ? 'badge-amber' : 'badge-neutral'}">${esc(t.decision)}</span></td>
                  <td style="font-size:0.83rem;">${esc(t.loggedOutcome)}</td>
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
        loggedOutcome: 'Logged via intake — 30/90-day post-tour follow-up reminder armed.'
      });
      persist();
      renderToursModule(stage);
      showToast('HQ Tour request scored & saved to queue!');
    });

    const copyBtn = document.getElementById('copyTourReplyBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(scored.replyDraft, 'Station tour reply copied!'));
  }

  // =========================================================================
  // MODULE 05: CONSENT GATE & DIRECTOR CONTESTED-CASE BRIEF BUILDER
  // =========================================================================
  function renderConsentModule(stage) {
    const activeCase = state.cases.find(c => c.id === state.selectedCaseId) || state.cases[0];
    const gate = ENGINE.evaluateConsentGate(activeCase.consentChecks);
    const briefText = ENGINE.formatDirectorBrief({
      ...activeCase,
      gateStatus: gate.statusLabel
    });

    stage.innerHTML = `
      <div class="filter-bar">
        ${state.cases.map(c => `
          <button type="button" class="pill-toggle ${c.id === activeCase.id ? 'is-active' : ''}" data-case-id="${c.id}">
            ${c.isContested ? '⚖️ ' : '✓ '}${esc(c.title)}
          </button>
        `).join('')}
      </div>

      <div class="gate-banner ${gate.unlocked ? 'gate-unlocked' : 'gate-locked'}">
        <span>${gate.unlocked ? '🔓' : '🔒'} ${esc(gate.statusLabel)}</span>
        <span style="font-size:0.8rem; font-weight:600;">
          ${gate.unlocked ? 'Safe to connect NPR Gift Officer & station lead.' : `Blocked — Missing: ${esc(gate.missing.join(' · '))}`}
        </span>
      </div>

      <div class="split-layout">
        <div class="card">
          <h3>Affirmative Consent Hard-Stop Checklist</h3>
          <p style="font-size:0.84rem; color:var(--ink-muted); margin-top:0;">NPR never acts on a matched mid/major donor until every trust gate below is explicitly verified. Toggle to test the hard lock.</p>

          ${[
            ['relationshipConfirmed', '1. Station relationship confirmed on matched donor record'],
            ['affirmativeConsent', '2. Affirmative station consent logged in writing (silence != consent)'],
            ['multiStationAligned', '3. Multi-station overlap coordinated across every matched station'],
            ['jointCreditLogged', '4. Joint cultivation plan & shared stewardship credit agreed']
          ].map(([k, lbl]) => `
            <label class="check-row">
              <input type="checkbox" data-consent-key="${k}" ${activeCase.consentChecks[k] ? 'checked' : ''}>
              <span style="font-size:0.85rem;">${esc(lbl)}</span>
            </label>
          `).join('')}

          <hr style="border:none; border-top:1px solid var(--border); margin:1rem 0;">

          <h4>Edit Facts &amp; Station Position (Feeds Director Packet Live)</h4>
          <div class="field-group">
            <label for="caseHistoryIn">Verified Giving History &amp; Facts</label>
            <textarea id="caseHistoryIn" class="textarea" style="min-height:70px;">${esc(activeCase.givingHistory)}</textarea>
          </div>
          <div class="field-group">
            <label for="caseStationPosIn">Station’s Position (Represented Fairly)</label>
            <textarea id="caseStationPosIn" class="textarea" style="min-height:76px;">${esc(activeCase.stationPosition)}</textarea>
          </div>
          <div class="field-group">
            <label for="caseSignalIn">Donor Signal &amp; Mission Context</label>
            <textarea id="caseSignalIn" class="textarea" style="min-height:66px;">${esc(activeCase.donorSignal)}</textarea>
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:var(--plum);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.55rem;">
            <div>
              <span class="eyebrow-pill" style="color:var(--plum); background:var(--plum-soft); border-color:rgba(109,59,125,0.25);">Director Escalation Standard</span>
              <h3 style="margin-top:0.35rem;">1-Page Contested-Case Packet</h3>
            </div>
            <div style="display:flex; gap:0.4rem;">
              <button type="button" class="btn btn-primary btn-sm" id="copyDirectorBriefBtn">Copy Packet</button>
              <button type="button" class="btn btn-sm" id="printBriefBtn">Print 1-Pager</button>
            </div>
          </div>

          <div class="friction-box" style="margin-top:0;">
            <strong>Scope Discipline (Why Hiring Managers Notice This)</strong>
            The Senior Manager compiles objective facts, the station’s position, and 3 actionable options—explicitly preserving adjudication for the Director of Network Philanthropy.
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
      copyText(ENGINE.formatDirectorBrief({ ...activeCase, gateStatus: g.statusLabel }), 'Director 1-page packet copied!');
    });

    const printBtn = document.getElementById('printBriefBtn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());
  }

  // =========================================================================
  // MODULE 06: ADVISORY COUNCIL & NETWORK INTELLIGENCE
  // =========================================================================
  function renderCouncilModule(stage) {
    const selectedThemes = DATA.councilThemes.filter(t => state.selectedThemeIds.includes(t.id));
    const agendaText = ENGINE.buildCouncilAgenda(selectedThemes, state.coChairNames, state.meetingDate);

    stage.innerHTML = `
      <div class="split-layout">
        <div class="card">
          <span class="eyebrow-pill" style="color:#0F6B75; background:#ebf7f8; border-color:rgba(15,107,117,0.25);">Anti-Loudest-Room Equity Check</span>
          <h3 style="margin-top:0.4rem;">Advisory Council Voices vs. Quiet-Station Inbox Signals</h3>
          <p style="font-size:0.84rem; color:var(--ink-muted); margin-top:0;">Select themes below to assemble your Co-Chair Advisory Council agenda. Notice how inbox clustering catches quiet Music &amp; Membership station pain points.</p>

          ${DATA.councilThemes.map(t => {
            const checked = state.selectedThemeIds.includes(t.id);
            return `
              <label class="check-row" style="align-items:flex-start;">
                <input type="checkbox" data-theme-id="${t.id}" ${checked ? 'checked' : ''}>
                <div style="flex:1;">
                  <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                    <strong style="font-size:0.9rem;">${esc(t.theme)}</strong>
                    ${t.blindSpot ? '<span class="badge badge-red">Equity Blind-Spot Alert</span>' : '<span class="badge badge-green">Council + Inbox Consensus</span>'}
                  </div>
                  <div style="font-size:0.79rem; color:var(--npr-cobalt); margin:0.2rem 0; font-weight:700;">
                    Advisory Council mentions: ${t.councilMentions} &nbsp;|&nbsp; Quiet-Station Inbox tickets: ${t.quietInboxMentions}
                  </div>
                  <div style="font-size:0.83rem; color:var(--ink-muted);">${esc(t.summary)}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>

        <div class="card card-accent" style="--card-accent:#0F6B75;">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
            <h3 style="margin:0;">Co-Chair Agenda Builder</h3>
            <button type="button" class="btn btn-primary btn-sm" id="copyAgendaBtn">Copy 60-Min Agenda</button>
          </div>
          <div class="grid-2" style="margin-top:0.75rem;">
            <div class="field-group">
              <label for="coChairsIn">Volunteer Co-Chairs</label>
              <input id="coChairsIn" class="input" value="${esc(state.coChairNames)}">
            </div>
            <div class="field-group">
              <label for="meetDateIn">Session Target</label>
              <input id="meetDateIn" class="input" value="${esc(state.meetingDate)}">
            </div>
          </div>
          <div class="code-preview" style="max-height:290px;">${esc(agendaText)}</div>
        </div>
      </div>

      <div class="card" style="margin-top:1.15rem;">
        <div style="display:flex; justify-content:space-between; align-items:flex-end; gap:1rem; flex-wrap:wrap; margin-bottom:0.8rem;">
          <div>
            <h3 style="margin:0;">Salesforce / CRM Interaction Continuity Log</h3>
            <p style="font-size:0.83rem; color:var(--ink-muted); margin:0.2rem 0 0;">Maintains timely cross-departmental visibility so Member Partnership, Audience Revenue, and Gift Officers never walk into a station call blind.</p>
          </div>
        </div>

        <form id="crmLogForm" class="grid-4" style="margin-bottom:0.9rem; align-items:end;">
          <div class="field-group" style="margin:0;">
            <label for="crmStationIn">Station</label>
            <input id="crmStationIn" class="input" placeholder="e.g., KSND-FM" required>
          </div>
          <div class="field-group" style="margin:0;">
            <label for="crmTierIn">Tier &amp; Mode</label>
            <select id="crmTierIn" class="select">
              <option value="Collaboration|Human Call">Collaboration · Human Call</option>
              <option value="Music|Human Call">Music · Human Call</option>
              <option value="Membership|System / Cohort">Membership · System / Cohort</option>
              <option value="Collaboration|Director Brief">Collaboration · Director Brief</option>
            </select>
          </div>
          <div class="field-group" style="margin:0;">
            <label for="crmNoteIn">Plain-English Interaction Note</label>
            <input id="crmNoteIn" class="input" placeholder="What happened &amp; next step..." required>
          </div>
          <div>
            <button type="submit" class="btn btn-cobalt" style="width:100%;">+ Log to CRM Feed</button>
          </div>
        </form>

        <div class="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Station</th><th>Mode</th><th>Cross-Dept Continuity Note</th><th>Owner</th></tr></thead>
            <tbody>
              ${state.crmLogs.map(log => `
                <tr>
                  <td style="font-family:var(--font-mono); font-size:0.79rem;">${esc(log.date)}</td>
                  <td><strong>${esc(log.station)}</strong><br>${tierBadgeHtml(log.tier)}</td>
                  <td><span class="badge badge-neutral">${esc(log.mode)}</span></td>
                  <td style="font-size:0.84rem;">${esc(log.summary)}</td>
                  <td style="font-size:0.8rem; color:var(--ink-muted);">${esc(log.owner)}</td>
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
      copyText(ENGINE.buildCouncilAgenda(sel, state.coChairNames, state.meetingDate), 'Advisory Council 60-min agenda copied!');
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
        channel: 'Logged in Portal',
        mode,
        summary: note,
        owner: 'Sr. Manager'
      });
      persist();
      renderCouncilModule(stage);
      showToast(`CRM continuity log added for ${st}`);
    });
  }

  // ---------- 3-Slide Skippable Tour Modal ----------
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
        body.innerHTML = `<ul style="padding-left:1.15rem; margin:0.4rem 0; font-size:0.9rem; display:grid; gap:0.45rem;">${s.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`;
      } else {
        body.innerHTML = `<p style="margin:0.4rem 0 0; font-size:0.94rem; color:var(--ink-muted);">${esc(s.body)}</p>`;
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
      copyText(window.location.href, 'Direct module link copied!');
    });

    const resetBtn = document.getElementById('resetDemoBtn');
    if (resetBtn) resetBtn.addEventListener('click', () => {
      ENGINE.resetState();
      state = ENGINE.loadState(DEFAULT_STATE);
      renderStage();
      showToast('Demo data reset to clean FY27 defaults');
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
