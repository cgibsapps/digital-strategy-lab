/* ==========================================================================
   NPR Station Fundraising Portal: Selective Dual-View Controller (v4)
   - Only shows "NPR Team View | Local Station View" on tabs where BOTH apply:
       01 benefits    -> Station Page only (no fake Team toggle)
       02 readiness   -> Both Views (help-call button flips NPR side live!)
       03 resources   -> Both Views (50% Month-1 goal + 3 entry paths + FY27 diff)
       04 onboarding  -> Both Views (empathetic Station View + "What you'll get")
       05 tours       -> Both Views
       06 consent     -> Both Views
       07 inbox       -> NPR Team Only (hidden from Local Station View)
       08 council     -> NPR Team Only (hidden from Local Station View)
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.NPR_PORTAL_DATA;
  const ENGINE = window.NPR_PORTAL_ENGINE;
  if (!DATA || !ENGINE) return;

  const TOUR_KEY = 'wb_tour_seen_npr-network-portal_v6';

  const DEFAULT_STATE = {
    preferredView: 'team', // 'team' | 'station'
    activeStationViewId: 'wblu',
    benefitsTierPreview: 'Collaboration',
    lastEntryPath: '',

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
    macroLead: 'Tanya',
    macroCounts: Object.fromEntries(DATA.inboxMacros.map(m => [m.id, m.repeatCount])),
    stationHelpMessages: [],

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

    councilThemes: DATA.councilThemes,
    selectedThemeIds: ['th-1', 'th-2', 'th-4'],
    coChairNames: 'Rachel Osei (WPTC-FM) & Keisha Grant (WBAY-FM)',
    meetingDate: 'FY27 Q2 (Third Thursday)',
    crmLogs: DATA.crmLogs
  };

  let state = ENGINE.loadState(DEFAULT_STATE);
  let activeModuleId = 'readiness';
  let tourSlideIndex = 0;

  const TOUR_SLIDES = [
    {
      kicker: 'Step 1 of 3 · Welcome',
      title: 'Two views, only where both sides need one',
      body: 'Most day-to-day tracking belongs on the NPR team’s desk, while local station managers just need a simple page with their tier benefits, funding checklist, and current guides. Each tab only shows a Team vs. Station switch when both sides use it.'
    },
    {
      kicker: 'Step 2 of 3 · How the 8 Tabs Split Up',
      title: 'Clear split between station pages and internal tools',
      bullets: [
        '01 Tier Benefits: Built for local stations (Collaboration, Music, Membership) to see what comes with their tier and how to claim it.',
        '02 to 06 (Shared Tools): Include the NPR Team View | Local Station View switcher at the top. Changes made in Station View show up right away when you switch back to NPR Team View.',
        '07 Shared Inbox & Replies + 08 Council & Station Notes: NPR Team Only. These stay hidden in Local Station View.'
      ]
    },
    {
      kicker: 'Step 3 of 3 · Two Quick Things to Try',
      title: 'Example data, live browser updates',
      body: 'In Local Station View, click "Ask NPR for a 10-Min Help Call" in Tool 02 and watch it flip to "Call This Station Today" on the NPR side. Or switch to KSND-FM in Tool 03 and open a guide to push the Month-1 library count from 38% to 50%.'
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

  function getMod(modId) {
    return DATA.modules.find(m => m.id === modId) || DATA.modules[0];
  }

  function getEffectiveView(mod) {
    if (mod.viewScope === 'station-only') return 'station';
    if (mod.viewScope === 'team-only') return 'team';
    return state.preferredView === 'station' ? 'station' : 'team';
  }

  function getVisibleModules() {
    if (state.preferredView === 'station') {
      return DATA.modules.filter(m => m.viewScope !== 'team-only');
    }
    return DATA.modules;
  }

  function getActiveStation() {
    return state.stations.find(s => s.id === state.activeStationViewId) || state.stations[0];
  }

  function showToast(msg) {
    const el = document.getElementById('portalToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove('is-visible'), 3000);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg || 'Copied!')).catch(() => fallbackCopy(text, successMsg));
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

  function syncUrl() {
    if (window.history && window.history.replaceState) {
      const mod = getMod(activeModuleId);
      const eff = getEffectiveView(mod);
      const url = new URL(window.location.href);
      url.searchParams.set('module', activeModuleId);
      url.searchParams.set('view', eff);
      if (eff === 'station') {
        url.searchParams.set('station', state.activeStationViewId);
      } else {
        url.searchParams.delete('station');
      }
      window.history.replaceState({}, '', url.toString());
    }
  }

  function setPreferredView(mode) {
    state.preferredView = mode === 'station' ? 'station' : 'team';
    // If switching to station view while on a team-only tab, gently jump to Shared Resource Library
    const curMod = getMod(activeModuleId);
    if (state.preferredView === 'station' && curMod.viewScope === 'team-only') {
      activeModuleId = 'resources';
    }
    persist();
    syncUrl();
    renderAll();
  }

  function setActiveModule(modId, shouldSync) {
    const mod = DATA.modules.find(m => m.id === modId) || DATA.modules[0];
    if (state.preferredView === 'station' && mod.viewScope === 'team-only') {
      activeModuleId = 'resources';
    } else {
      activeModuleId = mod.id;
    }
    if (shouldSync !== false) syncUrl();
    renderAll();
  }

  function renderAll() {
    renderViewSwitcher();
    renderTabs();
    renderMobileToolBar();
    renderOrientation();
    renderStage();
  }

  // ---------- Context-Aware Top Bar (Only Shows Toggle When Both Views Apply) ----------
  function renderViewSwitcher() {
    const bar = document.getElementById('viewSwitcherBar');
    if (!bar) return;
    const mod = getMod(activeModuleId);
    const curStation = getActiveStation();

    bar.classList.remove('is-station-mode', 'is-team-only', 'is-station-only');

    if (mod.viewScope === 'station-only') {
      bar.classList.add('is-station-only');
      bar.innerHTML = `
        <div class="view-context-note">
          <span class="badge badge-blue" style="margin-right:0.45rem;">Station Page</span>
          <strong>Station Page:</strong> Built for local stations to see what comes with their tier. NPR staff can open this same page anytime to double-check a rule.
        </div>
        <div style="display:flex; gap:0.55rem; align-items:center; flex-wrap:wrap;">
          <label class="station-picker-pill">
            <span>Preview as station:</span>
            <select id="stationViewSelect" aria-label="Choose example station">
              ${state.stations.map(s => `<option value="${s.id}" ${s.id === curStation.id ? 'selected' : ''}>${esc(s.callLetters)} (${esc(s.tier)})</option>`).join('')}
            </select>
          </label>
          <button type="button" class="btn btn-sm btn-dark" id="switchBackTeamBtn" ${state.preferredView === 'team' ? 'hidden' : ''}>Switch to NPR Team View</button>
        </div>
      `;
    } else if (mod.viewScope === 'team-only') {
      bar.classList.add('is-team-only');
      bar.innerHTML = `
        <div class="view-context-note">
          <span class="badge badge-black" style="margin-right:0.45rem;">NPR Team Only</span>
          <strong>Internal NPR Team Tool:</strong> Hidden from local stations. Stations send questions and topic ideas from <strong>Shared Resource Library</strong>.
        </div>
        <button type="button" class="btn btn-sm btn-npr-blue" id="jumpStationViewFromTeamOnly">Open Station View</button>
      `;
    } else {
      const isStation = getEffectiveView(mod) === 'station';
      if (isStation) bar.classList.add('is-station-mode');
      bar.innerHTML = `
        <div class="view-toggle-group" role="group" aria-label="Switch between NPR Team View and Local Station View">
          <button type="button" class="view-toggle-btn ${!isStation ? 'is-active' : ''}" data-view="team">
            NPR Team View (My Role)
          </button>
          <button type="button" class="view-toggle-btn ${isStation ? 'is-active' : ''}" data-view="station">
            Local Station View (What Stations See)
          </button>
        </div>
        <div class="view-context-note">
          ${isStation
            ? `<strong>Viewing as ${esc(curStation.callLetters)}:</strong> Shows only this station’s checklist and records. Updates sync straight to NPR Team View.`
            : `<strong>Viewing as NPR Network Philanthropy:</strong> Full internal view across all stations. Tabs 07 &amp; 08 stay hidden from stations.`
          }
        </div>
        ${isStation ? `
          <label class="station-picker-pill">
            <span>Preview station:</span>
            <select id="stationViewSelect" aria-label="Choose example station to preview">
              ${state.stations.map(s => `<option value="${s.id}" ${s.id === curStation.id ? 'selected' : ''}>${esc(s.callLetters)} (${esc(s.tier)})</option>`).join('')}
            </select>
          </label>
        ` : ''}
      `;
    }

    bar.querySelectorAll('[data-view]').forEach(btn => {
      btn.addEventListener('click', () => setPreferredView(btn.dataset.view));
    });

    const stSel = document.getElementById('stationViewSelect');
    if (stSel) {
      stSel.addEventListener('change', () => {
        state.activeStationViewId = stSel.value;
        const chosen = getActiveStation();
        state.benefitsTierPreview = chosen.tier;
        persist();
        syncUrl();
        renderAll();
      });
    }

    const backTeamBtn = document.getElementById('switchBackTeamBtn');
    if (backTeamBtn) backTeamBtn.addEventListener('click', () => setPreferredView('team'));

    const jumpStBtn = document.getElementById('jumpStationViewFromTeamOnly');
    if (jumpStBtn) jumpStBtn.addEventListener('click', () => {
      state.preferredView = 'station';
      activeModuleId = 'resources';
      persist();
      syncUrl();
      renderAll();
    });
  }

  function renderTabs() {
    const list = document.getElementById('moduleTabList');
    const counter = document.getElementById('tabRailCounter');
    if (!list) return;
    const isStationMode = state.preferredView === 'station';
    const visible = getVisibleModules();
    const idx = visible.findIndex(m => m.id === activeModuleId);
    if (counter) {
      counter.textContent = isStationMode
        ? `LOCAL STATION VIEW · ${idx + 1} OF ${visible.length} STATION TABS`
        : `NPR TEAM VIEW · ${idx + 1} OF ${visible.length} TOOLS (TABS 07–08 HIDDEN FROM STATIONS)`;
    }
    list.innerHTML = visible.map((m, i) => {
      const selected = m.id === activeModuleId;
      const label = isStationMode ? (m.stationTitle || m.teamTitle) : m.teamTitle;
      const numLabel = isStationMode ? String(i + 1).padStart(2, '0') : m.number;
      let scopeChip = '';
      if (!isStationMode && m.viewScope === 'station-only') {
        scopeChip = '<span class="tab-scope-dot tab-scope-station">Station</span>';
      } else if (!isStationMode && m.viewScope === 'team-only') {
        scopeChip = '<span class="tab-scope-dot tab-scope-team">Team Only</span>';
      }
      return `<button type="button" class="tab-btn" role="tab" aria-selected="${selected ? 'true' : 'false'}" style="--tab-accent:${isStationMode ? '#237BBD' : m.accent}" data-mod="${m.id}">
        <span class="tab-num">${numLabel}</span>
        <span>${esc(label)}</span>
        ${scopeChip}
      </button>`;
    }).join('');

    list.querySelectorAll('[data-mod]').forEach(btn => {
      btn.addEventListener('click', () => setActiveModule(btn.dataset.mod, true));
    });
  }

  function isMobileViewport() {
    return window.innerWidth <= 768;
  }

  function renderMobileToolBar() {
    const visible = getVisibleModules();
    const idx = visible.findIndex(m => m.id === activeModuleId);
    const mod = visible[idx] || visible[0];
    const isStationMode = state.preferredView === 'station';
    const posEl = document.getElementById('mobPickerPos');
    const nameEl = document.getElementById('mobPickerName');
    const prevBtn = document.getElementById('mobPrevToolBtn');
    const nextBtn = document.getElementById('mobNextToolBtn');
    if (posEl) posEl.textContent = `${String(idx + 1).padStart(2, '0')}/${String(visible.length).padStart(2, '0')}`;
    if (nameEl && mod) nameEl.textContent = isStationMode ? (mod.stationTitle || mod.teamTitle) : mod.teamTitle;
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= visible.length - 1;
  }

  function openMobileToolSheet() {
    const sheet = document.getElementById('mobToolSheet');
    const list = document.getElementById('mobSheetList');
    const trigger = document.getElementById('mobOpenSheetBtn');
    if (!sheet || !list) return;
    const isStationMode = state.preferredView === 'station';
    const visible = getVisibleModules();

    const groups = isStationMode
      ? [{ label: 'Station Tools (6)', items: visible }]
      : [
          { label: 'Station Benefits Page', items: visible.filter(m => m.viewScope === 'station-only') },
          { label: 'Shared Tools (NPR Team & Station Views)', items: visible.filter(m => m.viewScope === 'both') },
          { label: 'NPR Team Only (Hidden From Stations)', items: visible.filter(m => m.viewScope === 'team-only') }
        ];

    list.innerHTML = groups.filter(g => g.items.length).map(g => `
      <div class="mob-sheet-group-label">${esc(g.label)}</div>
      ${g.items.map(m => {
        const isAct = m.id === activeModuleId;
        const idx = visible.findIndex(x => x.id === m.id);
        const num = isStationMode ? String(idx + 1).padStart(2, '0') : m.number;
        const lbl = isStationMode ? (m.stationTitle || m.teamTitle) : m.teamTitle;
        const sub = isStationMode ? m.stationSummary : m.teamSummary;
        return `
          <button type="button" class="mob-sheet-item ${isAct ? 'is-active' : ''}" data-sheet-mod="${m.id}">
            <span class="mob-sheet-num">${num}</span>
            <span class="mob-sheet-item-text">
              <strong>${esc(lbl)}</strong>
              <span>${esc(String(sub || '').slice(0, 78))}${String(sub || '').length > 78 ? '...' : ''}</span>
            </span>
          </button>
        `;
      }).join('')}
    `).join('');

    list.querySelectorAll('[data-sheet-mod]').forEach(btn => {
      btn.addEventListener('click', () => {
        closeMobileToolSheet();
        setActiveModule(btn.dataset.sheetMod, true);
        const shell = document.querySelector('.portal-shell');
        if (shell) shell.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });

    sheet.hidden = false;
    if (trigger) trigger.setAttribute('aria-expanded', 'true');
  }

  function closeMobileToolSheet() {
    const sheet = document.getElementById('mobToolSheet');
    const trigger = document.getElementById('mobOpenSheetBtn');
    if (sheet) sheet.hidden = true;
    if (trigger) trigger.setAttribute('aria-expanded', 'false');
  }

  function renderOrientation() {
    const mod = getMod(activeModuleId);
    const titleEl = document.getElementById('stageTitle');
    const ruleEl = document.getElementById('stageTechRule');
    const prevBtn = document.getElementById('prevModuleBtn');
    const nextBtn = document.getElementById('nextModuleBtn');
    const visible = getVisibleModules();
    const idx = visible.findIndex(m => m.id === activeModuleId);
    const eff = getEffectiveView(mod);
    const numLabel = state.preferredView === 'station' ? String(idx + 1).padStart(2, '0') : mod.number;
    if (titleEl) titleEl.textContent = `${numLabel} · ${eff === 'station' ? (mod.stationTitle || mod.teamTitle) : mod.teamTitle}`;
    if (ruleEl) {
      ruleEl.textContent = eff === 'station'
        ? mod.stationSummary
        : `How we decide: ${mod.whenToCall}`;
    }
    if (prevBtn) prevBtn.disabled = idx <= 0;
    if (nextBtn) nextBtn.disabled = idx >= visible.length - 1;
  }

  function renderStage() {
    const stage = document.getElementById('portalStage');
    if (!stage) return;
    const mod = getMod(activeModuleId);
    const eff = getEffectiveView(mod);

    if (mod.id === 'benefits') { renderBenefitsPage(stage); return; }
    if (mod.id === 'inbox') { renderInboxModule(stage); return; }
    if (mod.id === 'council') { renderCouncilModule(stage); return; }

    if (eff === 'station') {
      if (mod.id === 'readiness') renderStationChecklistView(stage);
      else if (mod.id === 'resources') renderStationLibraryView(stage);
      else if (mod.id === 'onboarding') renderStationTrainingView(stage);
      else if (mod.id === 'tours') renderStationTourRequestView(stage);
      else if (mod.id === 'consent') renderStationPermissionsView(stage);
    } else {
      if (mod.id === 'readiness') renderTeamReadinessView(stage);
      else if (mod.id === 'resources') renderTeamLibraryView(stage);
      else if (mod.id === 'onboarding') renderTeamTrainingView(stage);
      else if (mod.id === 'tours') renderTeamToursView(stage);
      else if (mod.id === 'consent') renderTeamConsentView(stage);
    }
  }

  // ---------- Reusable Guide Reader Modal (with FY27 Collaborative Guidelines Diff!) ----------
  function openGuideModal(doc, stationAccessNote) {
    const modal = document.getElementById('guideModal');
    const title = document.getElementById('guideModalTitle');
    const body = document.getElementById('guideModalBody');
    const meta = document.getElementById('guideModalMeta');
    if (!modal || !title || !body) return;
    if (meta) meta.textContent = `${doc.verifiedDate} · ${doc.readTime || '2-min read'}`;
    title.textContent = doc.title;

    let html = '';
    if (stationAccessNote) {
      html += `<div class="gate-banner gate-unlocked" style="margin-bottom:0.85rem;"><span>${esc(stationAccessNote)}</span></div>`;
    }
    html += `<p style="font-size:0.93rem; color:var(--ink); margin-top:0;">${esc(doc.summary)}</p>`;

    if (doc.isGuidelines && DATA.collaborativeGuidelinesDiff) {
      const diff = DATA.collaborativeGuidelinesDiff;
      html += `
        <div class="card card-muted" style="margin:0.85rem 0;">
          <h4 style="margin-bottom:0.25rem;">What Changed in ${esc(diff.version)} (Before vs. After)</h4>
          <p style="font-size:0.85rem; color:var(--ink-muted); margin-top:0;">${esc(diff.summary)}</p>
          ${diff.changes.map(ch => `
            <div style="margin-top:0.7rem;">
              <strong style="font-size:0.86rem; color:var(--npr-black);">${esc(ch.topic)}</strong>
              <div class="diff-grid">
                <div class="diff-old"><strong style="display:block; color:var(--npr-red-dark); font-size:0.72rem; text-transform:uppercase; margin-bottom:0.2rem;">Old Dense Wording</strong>${esc(ch.before)}</div>
                <div class="diff-new"><strong style="display:block; color:var(--green); font-size:0.72rem; text-transform:uppercase; margin-bottom:0.2rem;">FY27 Plain-English Update</strong>${esc(ch.after)}</div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    if (Array.isArray(doc.fullPreview) && doc.fullPreview.length) {
      html += `<h4 style="margin:0.85rem 0 0.45rem;">Inside This Guide</h4><ul style="margin:0; padding-left:1.2rem; display:grid; gap:0.45rem; font-size:0.9rem;">${doc.fullPreview.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
    }

    body.innerHTML = html;
    modal.hidden = false;
  }

  function closeGuideModal() {
    const modal = document.getElementById('guideModal');
    if (modal) modal.hidden = true;
  }

  function markStationRepoAccessed(stationObj, viaLabel) {
    const wasNew = !stationObj.repoAccessedMonth1;
    stationObj.repoAccessedMonth1 = true;
    stationObj.repoAccessVia = viaLabel || stationObj.repoAccessVia || 'Direct Library link';
    state.lastEntryPath = viaLabel || '';
    persist();
    return wasNew;
  }

  // =========================================================================
  // TAB 01: TIER BENEFITS PAGE (STATION PAGE: NO TEAM VS. STATION TOGGLE)
  // =========================================================================
  function renderBenefitsPage(stage) {
    const curStation = getActiveStation();
    const activeTier = DATA.tierDetails[state.benefitsTierPreview] ? state.benefitsTierPreview : curStation.tier;
    const t = DATA.tierDetails[activeTier];
    const stationMatchesTier = curStation.tier === activeTier;

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>How to use this page:</strong> Pick a membership tier below to see everything included, what is required if your station wants FY27 Q3 NPR Network funding, what is optional, and exactly where to click to use each benefit.
      </div>

      <div class="benefits-control-bar">
        <div class="tier-seg-bar" role="tablist" aria-label="Choose station tier">
          ${['Collaboration', 'Music', 'Membership'].map(tierName => {
            const isYours = curStation.tier === tierName;
            return `<button type="button" class="tier-seg-btn ${activeTier === tierName ? 'is-active' : ''}" data-pick-tier="${tierName}">
              <span>${esc(tierName)}</span>
              ${isYours ? `<small class="tier-seg-yours">${esc(curStation.callLetters)}</small>` : `<small class="tier-seg-yours">Tier</small>`}
            </button>`;
          }).join('')}
        </div>
        ${stationMatchesTier ? `
          <button type="button" class="btn btn-sm mob-full-btn ${curStation.checklist.tierBriefed ? 'btn-npr-blue' : 'btn-npr-red'}" id="confirmTierUnderstoodBtn">
            ${curStation.checklist.tierBriefed ? '✓ Marked Understood for ' + esc(curStation.callLetters) : 'I Understand My Tier Benefits (' + esc(curStation.callLetters) + ')'}
          </button>
        ` : ''}
      </div>

      <div class="benefits-tier-card" style="--tier-color:${t.accent};">
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.8rem; flex-wrap:wrap;">
          <div>
            <span class="badge ${activeTier === 'Music' ? 'badge-red' : activeTier === 'Collaboration' ? 'badge-blue' : 'badge-black'}">${esc(t.name)}</span>
            <h3 style="margin-top:0.45rem; font-size:1.3rem;">What Comes With ${esc(t.name)}</h3>
            <p style="margin:0.2rem 0 0; font-size:0.93rem; color:var(--ink-muted); max-width:68ch;">${esc(t.tagline)}</p>
          </div>
          <span class="badge ${t.fundingRequired ? 'badge-amber' : 'badge-green'}">
            ${t.fundingRequired ? 'NPR+ & Streamline Required for FY27 Q3 Funding' : 'No Required Tech Programs for Funding'}
          </span>
        </div>

        <div class="note-callout" style="margin-top:0.9rem; border-left-color:${t.accent}; background:${t.fundingRequired ? 'var(--amber-soft)' : 'var(--green-soft)'}; border-color:var(--border);">
          <strong style="color:${t.fundingRequired ? 'var(--amber)' : 'var(--green)'};">Funding Rule in Plain English</strong>
          ${esc(t.fundingRule)}
        </div>

        <h4 style="margin:1rem 0 0.55rem;">Included Right Away (How to Claim Each Benefit)</h4>
        ${t.includedNow.map(b => `
          <div class="claim-row">
            <div style="flex:1; min-width:220px;">
              <strong style="font-size:0.92rem;">${esc(b.item)}</strong>
              <div style="font-size:0.84rem; color:var(--ink-muted); margin-top:0.15rem;">${esc(b.howToClaim)}</div>
            </div>
            <button type="button" class="btn btn-sm btn-npr-blue" data-jump-benefit="${esc(b.moduleId)}">${esc(b.cta)}</button>
          </div>
        `).join('')}

        <div class="grid-2" style="margin-top:1rem;">
          <div class="card card-muted">
            <h4>${t.requiredForFunding.length ? 'Required for FY27 Q3 Funding' : 'Required Tech Setup'}</h4>
            ${t.requiredForFunding.length ? `
              <ul style="margin:0.4rem 0 0; padding-left:1.15rem; font-size:0.88rem; display:grid; gap:0.4rem;">
                ${t.requiredForFunding.map(r => `<li><strong>${esc(r.item)}:</strong> ${esc(r.note)}</li>`).join('')}
              </ul>
            ` : `<p style="font-size:0.88rem; color:var(--green); margin:0.35rem 0 0;"><strong>None!</strong> Membership Tier stations do not have to turn on NPR+ or Streamline to keep their membership benefits.</p>`}
          </div>

          <div class="card card-muted">
            <h4>Optional Extra Help (Never Required)</h4>
            <ul style="margin:0.4rem 0 0; padding-left:1.15rem; font-size:0.88rem; display:grid; gap:0.4rem;">
              ${t.optionalPrograms.map(o => `<li><strong>${esc(o.item)}:</strong> ${esc(o.note)}</li>`).join('')}
            </ul>
          </div>
        </div>

        <p style="font-size:0.84rem; color:var(--ink-muted); margin:0.9rem 0 0;"><strong>What if a deadline slips?</strong> ${esc(t.missedDeadlineNote)}</p>
      </div>

      <details class="mobile-fold" ${isMobileViewport() ? '' : 'open'}>
        <summary>Side-by-Side Comparison: All 3 Tiers</summary>
        <div class="mobile-fold-body">
          <span class="table-swipe-hint">&larr; Swipe left or right to compare all 3 tiers &rarr;</span>
          <div class="table-wrap is-compare-matrix">
          <table>
            <thead>
              <tr><th>Benefit or Rule</th><th>Collaboration</th><th>Music</th><th>Membership</th></tr>
            </thead>
            <tbody>
              ${DATA.tierComparisonRows.map(row => `
                <tr>
                  <td><strong>${esc(row.feature)}</strong></td>
                  <td>${esc(row.col)}</td>
                  <td>${esc(row.mus)}</td>
                  <td>${esc(row.mem)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
          </div>
        </div>
      </details>
    `;

    stage.querySelectorAll('[data-pick-tier]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.benefitsTierPreview = btn.dataset.pickTier;
        persist();
        renderBenefitsPage(stage);
      });
    });

    stage.querySelectorAll('[data-jump-benefit]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.preferredView = 'station';
        setActiveModule(btn.dataset.jumpBenefit, true);
      });
    });

    const confirmBtn = document.getElementById('confirmTierUnderstoodBtn');
    if (confirmBtn) confirmBtn.addEventListener('click', () => {
      curStation.checklist.tierBriefed = true;
      state.crmLogs.unshift({
        date: new Date().toISOString().slice(0, 10),
        station: curStation.callLetters,
        tier: curStation.tier,
        channel: 'Tier Benefits Page',
        mode: 'Self-Service',
        summary: `${curStation.devLead} confirmed they understand ${curStation.tier} Tier benefits.`,
        owner: 'Station Self-Serve'
      });
      persist();
      renderBenefitsPage(stage);
      showToast(`Saved! ${curStation.callLetters} is marked as briefed on the NPR Team Tracker.`);
    });
  }

  // =========================================================================
  // TAB 02: STATION DEADLINE TRACKER (TEAM) / MY FUNDING CHECKLIST (STATION)
  // =========================================================================
  function renderStationChecklistView(stage) {
    const st = getActiveStation();
    const ev = ENGINE.evaluateStation(st);
    const benefits = (DATA.tierDetails[st.tier] && DATA.tierDetails[st.tier].requiredForFunding) || [];
    const needsFundingSteps = st.tier === 'Collaboration' || st.tier === 'Music';

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>${esc(st.callLetters)} (${esc(st.devLead)}):</strong> Check off items as you finish them, or click <strong>Ask NPR for a 10-Min Help Call</strong> below to flag the NPR team to call you today.
      </div>

      <div class="gate-banner ${st.helpCallRequested ? 'gate-locked' : ev.revEligible ? 'gate-unlocked' : 'gate-locked'}">
        <span>${st.helpCallRequested ? 'HELP CALL REQUESTED' : ev.revEligible ? 'ALL SET FOR FY27 FUNDING' : 'ACTION NEEDED BEFORE DEADLINE'}</span>
        <span style="font-size:0.84rem; font-weight:600;">${esc(ev.stationFriendlyStatus)}</span>
      </div>

      <div class="split-layout">
        <div class="card card-accent" style="--card-accent:var(--npr-blue);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.65rem;">
            <div>
              ${tierBadgeHtml(st.tier)}
              <h3 style="margin-top:0.4rem;">${esc(st.callLetters)}: My FY27 Checklist</h3>
            </div>
            <strong style="font-family:var(--font-mono); color:var(--npr-blue);">${ev.score}% Done</strong>
          </div>

          <div class="progress-track" style="margin-bottom:0.9rem;"><div class="progress-fill" style="width:${ev.score}%"></div></div>

          ${[
            ['tierBriefed', 'I reviewed what our station tier includes for FY27'],
            ['nprPlus', needsFundingSteps ? 'NPR+ is turned on (required for FY27 Q3 funding)' : 'NPR+ is turned on (optional for Membership Tier)'],
            ['streamline', needsFundingSteps ? 'Streamline donation setup is complete (required for FY27 Q3 funding)' : 'Streamline donation setup is complete (optional)'],
            ['donorMatching', 'Optional: Joined Basic Donor Data Matching (never required; NPR asks permission before calling any donor)']
          ].map(([key, label]) => `
            <label class="check-row">
              <input type="checkbox" data-st-check="${key}" ${st.checklist[key] ? 'checked' : ''}>
              <span style="font-size:0.88rem;">${esc(label)}</span>
            </label>
          `).join('')}

          <div style="margin-top:1rem; padding-top:0.85rem; border-top:1px solid var(--border);">
            ${st.helpCallRequested ? `
              <div class="note-callout" style="margin:0 0 0.65rem;">
                <strong>Call Request Sent (${esc(st.helpCallRequestedAt || 'Today')})</strong>
                NPR Team View now flags <strong>${esc(st.callLetters)}</strong> as <strong>"Call This Station Today."</strong>
                ${st.helpCallNote ? `<div style="margin-top:0.25rem;">Your note: "${esc(st.helpCallNote)}"</div>` : ''}
              </div>
              <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
                <button type="button" class="btn btn-sm btn-dark" id="jumpTeamCheckBtn">Check NPR Team View</button>
                <button type="button" class="btn btn-sm" id="cancelHelpCallBtn">Cancel Call Request</button>
              </div>
            ` : `
              <div class="field-group" style="margin-bottom:0.65rem;">
                <label for="helpCallNoteInput">Optional short note (what are you stuck on?)</label>
                <textarea id="helpCallNoteInput" class="textarea" rows="2" style="min-height:66px;" placeholder="Example: Waiting on our finance office to sign the Streamline form"></textarea>
              </div>
              <div class="mob-btn-stack" style="display:flex; gap:0.55rem; flex-wrap:wrap;">
                <button type="button" class="btn btn-npr-red btn-sm" id="requestHelpCallBtn">Ask NPR for a 10-Min Help Call</button>
                <button type="button" class="btn btn-sm" id="jumpStationBenefitsBtn">Review My Tier Benefits</button>
              </div>
            `}
          </div>
        </div>

        <div class="card">
          <h3>Quick Reminder: ${esc(st.tier)} Tier Funding Rules</h3>
          ${needsFundingSteps ? `
            <ul style="margin:0.5rem 0 0.9rem; padding-left:1.15rem; display:grid; gap:0.5rem; font-size:0.9rem;">
              ${benefits.map(b => `<li><strong>${esc(b.item)}:</strong> ${esc(b.note)}</li>`).join('')}
              <li><strong>Basic Donor Data Matching:</strong> Optional, never required for funding.</li>
            </ul>
          ` : `
            <p style="font-size:0.9rem; color:var(--ink-muted); margin:0.4rem 0 0.9rem;">
              NPR+, Streamline, and Basic Donor Data Matching are all <strong>optional</strong> for Membership Tier stations. Check off what helps your team and skip the rest.
            </p>
          `}
          <div class="note-callout" style="margin:0; border-left-color:var(--npr-blue); background:var(--npr-blue-soft); border-color:rgba(35,123,189,0.28);">
            <strong style="color:var(--npr-blue-dark);">Connected to the NPR Team</strong>
            Checking a box or requesting a call updates the NPR Team View right away so you will not get reminders for steps you already finished.
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-st-check]').forEach(cb => {
      cb.addEventListener('change', () => {
        st.checklist[cb.dataset.stCheck] = cb.checked;
        persist();
        renderStationChecklistView(stage);
        showToast(`Saved for ${st.callLetters}! Synced with NPR Team View.`);
      });
    });

    const callBtn = document.getElementById('requestHelpCallBtn');
    if (callBtn) callBtn.addEventListener('click', () => {
      const noteEl = document.getElementById('helpCallNoteInput');
      const note = noteEl ? noteEl.value.trim() : '';
      const today = new Date().toISOString().slice(0, 10);
      st.helpCallRequested = true;
      st.helpCallRequestedAt = today;
      st.helpCallNote = note;
      state.selectedStationId = st.id;
      state.crmLogs.unshift({
        date: today,
        station: st.callLetters,
        tier: st.tier,
        channel: 'Station Help Request',
        mode: 'Call This Station Today',
        summary: note
          ? `${st.devLead} asked for a 10-min help call: "${note}"`
          : `${st.devLead} clicked "Ask NPR for a 10-Min Help Call" in Local Station View.`,
        owner: 'Sr. Manager'
      });
      persist();
      renderStationChecklistView(stage);
      showToast(`${st.callLetters} flipped to "Call This Station Today" on NPR Team View!`);
    });

    const cancelBtn = document.getElementById('cancelHelpCallBtn');
    if (cancelBtn) cancelBtn.addEventListener('click', () => {
      st.helpCallRequested = false;
      st.helpCallNote = '';
      st.helpCallRequestedAt = '';
      persist();
      renderStationChecklistView(stage);
      showToast('Help call request canceled.');
    });

    const jumpTeamBtn = document.getElementById('jumpTeamCheckBtn');
    if (jumpTeamBtn) jumpTeamBtn.addEventListener('click', () => {
      state.selectedStationId = st.id;
      setPreferredView('team');
    });

    const benBtn = document.getElementById('jumpStationBenefitsBtn');
    if (benBtn) benBtn.addEventListener('click', () => {
      state.benefitsTierPreview = st.tier;
      setActiveModule('benefits', true);
    });
  }

  function renderTeamReadinessView(stage) {
    const evaluated = state.stations.map(s => ({ station: s, eval: ENGINE.evaluateStation(s) }));
    const humanCalls = evaluated.filter(x => x.eval.risk === 'human-call');
    const requestedCalls = evaluated.filter(x => x.station.helpCallRequested);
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
        <strong>NPR Team View:</strong> Click any station row to view details or edit its checklist. Any station that requests a 10-minute help call flips straight into <strong>Call This Station Today</strong>.
      </div>

      <div class="grid-4" style="margin-bottom:1.15rem;">
        <div class="kpi-tile">
          <div class="kpi-label">Call This Station Today</div>
          <div class="kpi-value" style="color:var(--npr-red);">${humanCalls.length}</div>
          <div class="kpi-sub">${requestedCalls.length} asked for a call directly</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">OK With Email or Newsletter</div>
          <div class="kpi-value" style="color:var(--npr-blue);">${state.stations.length - humanCalls.length}</div>
          <div class="kpi-sub">No urgent phone call needed</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Station Funding at Risk</div>
          <div class="kpi-value">$${revAtRiskTotal.toLocaleString()}</div>
          <div class="kpi-sub">Missing NPR+ or Streamline</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Joined Optional Matching</div>
          <div class="kpi-value">${matchingAdopted} of ${state.stations.length}</div>
          <div class="kpi-sub">Optional, not required</div>
        </div>
      </div>

      <div class="filter-bar">
        <div class="pill-grid-4">
          ${['All', 'Collaboration', 'Music', 'Membership'].map(t => `
            <button type="button" class="pill-toggle ${state.stationTierFilter === t ? 'is-active' : ''}" data-tier-filter="${t}">${t === 'All' ? 'All Tiers' : t}</button>
          `).join('')}
        </div>
        <select id="riskFilterSelect" class="select" style="width:auto; min-width:215px;">
          <option value="All" ${state.stationRiskFilter === 'All' ? 'selected' : ''}>Show All Stations</option>
          <option value="human-call" ${state.stationRiskFilter === 'human-call' ? 'selected' : ''}>Call This Station Today Only</option>
          <option value="auto-nudge" ${state.stationRiskFilter === 'auto-nudge' ? 'selected' : ''}>Send Email Reminder Only</option>
          <option value="on-track" ${state.stationRiskFilter === 'on-track' ? 'selected' : ''}>All Set Only</option>
        </select>
        <input id="stationSearchInput" type="search" class="input" style="max-width:230px;" placeholder="Search station or name..." value="${esc(state.stationSearch)}">
      </div>

      <div class="split-layout">
        <div id="stationRosterTop">
          <div class="table-wrap is-desktop-roster">
            <table>
              <thead>
                <tr><th>Station (Example)</th><th>Tier</th><th>Done</th><th>What To Do Next</th></tr>
              </thead>
              <tbody>
                ${filtered.length ? filtered.map(({ station: s, eval: ev }) => `
                  <tr class="selectable-row ${s.id === sel.id ? 'is-selected' : ''}" data-select-station="${s.id}">
                    <td>
                      <strong>${esc(s.callLetters)}</strong> · ${esc(s.name.replace(' (Example)', ''))}<br>
                      <span style="font-size:0.79rem; color:var(--ink-muted);">${esc(s.devLead)} · ${esc(s.staffSize)}</span>
                      ${s.helpCallRequested ? `<br><span class="call-flag-pill">Requested 10-Min Call</span>` : ''}
                    </td>
                    <td>${tierBadgeHtml(s.tier)}</td>
                    <td><strong>${ev.score}%</strong><br><span style="font-size:0.77rem; color:var(--ink-soft);">${s.daysToDeadline}d left</span></td>
                    <td>${routeBadgeHtml(ev.route, ev.routeLabel)}</td>
                  </tr>
                `).join('') : `<tr><td colspan="4" style="text-align:center; color:var(--ink-muted); padding:1.4rem;">No stations match that filter.</td></tr>`}
              </tbody>
            </table>
          </div>

          <!-- Phone-Native Tappable Station Cards (Replaces Cramped 4-Col Table on Mobile) -->
          <div class="mob-station-list" aria-label="Stations list">
            ${filtered.length ? filtered.map(({ station: s, eval: ev }) => `
              <button type="button" class="mob-st-card ${ev.risk === 'human-call' ? 'is-urgent' : ''} ${s.id === sel.id ? 'is-selected' : ''}" data-select-station="${s.id}" data-mob-jump="1">
                <div class="mob-st-top">
                  <div>
                    <div class="mob-st-title">${esc(s.callLetters)} &middot; ${esc(s.name.replace(' (Example)', ''))}</div>
                    <div class="mob-st-meta">${esc(s.devLead)} &middot; ${esc(s.staffSize)}</div>
                    ${s.helpCallRequested ? `<span class="call-flag-pill">Requested 10-Min Call</span>` : ''}
                  </div>
                  <strong style="font-family:var(--font-mono); font-size:0.84rem; flex-shrink:0;">${ev.score}%</strong>
                </div>
                <div class="mob-st-foot">
                  <div style="display:flex; gap:0.35rem; flex-wrap:wrap; align-items:center;">
                    ${tierBadgeHtml(s.tier)}
                    <span style="font-size:0.76rem; color:var(--ink-soft);">${s.daysToDeadline}d left</span>
                  </div>
                  ${routeBadgeHtml(ev.route, ev.routeLabel)}
                </div>
              </button>
            `).join('') : `<div class="card" style="text-align:center; color:var(--ink-muted);">No stations match that filter.</div>`}
          </div>

          <details class="mobile-fold" ${isMobileViewport() ? '' : 'open'}>
            <summary>Optional Basic Donor Data Matching Estimator</summary>
            <div class="mobile-fold-body">
            <p style="font-size:0.86rem; color:var(--ink-muted); margin-top:0;">Move the sliders to show a station roughly how many shared supporters they might discover. Numbers are illustrative estimates.</p>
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
              <div class="kpi-tile"><div class="kpi-label">Likely Shared Donors</div><div class="kpi-value">${lift.matchedMidMajor}</div><div class="kpi-sub">Give to both station and NPR</div></div>
              <div class="kpi-tile"><div class="kpi-label">Good Joint Matches</div><div class="kpi-value">${lift.collaborativePool}</div><div class="kpi-sub">Only contacted with station "yes"</div></div>
              <div class="kpi-tile"><div class="kpi-label">Rough Extra Giving</div><div class="kpi-value" style="color:var(--green);">~$${lift.conservativeLift.toLocaleString()}</div><div class="kpi-sub">Illustrative range</div></div>
            </div>
            </div>
          </details>
        </div>

        <div class="card card-accent" id="selectedStationDetailCard" style="--card-accent:${selEval.risk === 'human-call' ? 'var(--npr-red)' : 'var(--npr-blue)'};">
          <button type="button" class="btn btn-sm mob-back-list-btn" id="mobBackToStationsBtn">&larr; Back to All Stations</button>
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.6rem; flex-wrap:wrap;">
            <div>
              <span class="eyebrow-pill">${esc(sel.callLetters)} · ${esc(sel.tier)} Tier</span>
              <h3 style="margin-top:0.45rem;">${esc(sel.name)}</h3>
              <p style="font-size:0.84rem; color:var(--ink-muted); margin:0;">Contact: <strong>${esc(sel.devLead)}</strong> · ${esc(sel.market)}</p>
            </div>
            ${routeBadgeHtml(selEval.route, selEval.routeLabel)}
          </div>

          ${sel.helpCallRequested ? `
            <div class="gate-banner gate-locked" style="margin:0.85rem 0;">
              <div>
                <strong>Station Requested a 10-Min Help Call</strong>
                <div style="font-size:0.82rem; font-weight:600; margin-top:0.15rem;">
                  ${sel.helpCallNote ? `Note: "${esc(sel.helpCallNote)}"` : 'Sent from Local Station View.'}
                </div>
              </div>
              <button type="button" class="btn btn-sm btn-dark" id="markCallDoneBtn">Mark Call Done</button>
            </div>
          ` : ''}

          <div class="note-callout">
            <strong>What Is Really Happening at This Station</strong>
            ${esc(sel.realSituation)}
          </div>

          <p style="font-size:0.88rem; margin:0.6rem 0 0.85rem;"><strong>Next Step:</strong> ${esc(selEval.recommendation)}</p>

          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.5rem; flex-wrap:wrap;">
            <h4 style="margin:0;">Station Checklist</h4>
            <button type="button" class="btn btn-sm" id="previewAsThisStationBtn">Preview as ${esc(sel.callLetters)}</button>
          </div>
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
      btn.addEventListener('click', () => { state.stationTierFilter = btn.dataset.tierFilter; persist(); renderTeamReadinessView(stage); });
    });
    const riskSel = document.getElementById('riskFilterSelect');
    if (riskSel) riskSel.addEventListener('change', () => { state.stationRiskFilter = riskSel.value; persist(); renderTeamReadinessView(stage); });
    const searchIn = document.getElementById('stationSearchInput');
    if (searchIn) searchIn.addEventListener('input', () => {
      state.stationSearch = searchIn.value;
      renderTeamReadinessView(stage);
      const ref = document.getElementById('stationSearchInput');
      if (ref) { ref.focus(); ref.setSelectionRange(ref.value.length, ref.value.length); }
    });
    stage.querySelectorAll('[data-select-station]').forEach(row => {
      row.addEventListener('click', () => {
        const shouldScroll = row.dataset.mobJump === '1';
        state.selectedStationId = row.dataset.selectStation;
        persist();
        renderTeamReadinessView(stage);
        if (shouldScroll) {
          const det = document.getElementById('selectedStationDetailCard');
          if (det) det.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
    const backListBtn = document.getElementById('mobBackToStationsBtn');
    if (backListBtn) backListBtn.addEventListener('click', () => {
      document.getElementById('stationRosterTop')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    stage.querySelectorAll('[data-toggle-check]').forEach(cb => {
      cb.addEventListener('change', () => {
        const target = state.stations.find(s => s.id === sel.id);
        if (target) { target.checklist[cb.dataset.toggleCheck] = cb.checked; persist(); renderTeamReadinessView(stage); showToast(`Updated ${target.callLetters}`); }
      });
    });

    const markDone = document.getElementById('markCallDoneBtn');
    if (markDone) markDone.addEventListener('click', () => {
      sel.helpCallRequested = false;
      sel.helpCallNote = '';
      sel.helpCallRequestedAt = '';
      state.crmLogs.unshift({
        date: new Date().toISOString().slice(0, 10),
        station: sel.callLetters,
        tier: sel.tier,
        channel: 'Help Call Complete',
        mode: '1-on-1 Call',
        summary: `Completed requested 10-min help call with ${sel.devLead}.`,
        owner: 'Sr. Manager'
      });
      persist();
      renderTeamReadinessView(stage);
      showToast(`Marked ${sel.callLetters} help call complete & logged in Tool 08.`);
    });

    const prevStBtn = document.getElementById('previewAsThisStationBtn');
    if (prevStBtn) prevStBtn.addEventListener('click', () => { state.activeStationViewId = sel.id; setPreferredView('station'); });
    const copyBtn = document.getElementById('copyStationDraftBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(`Subject: ${draft.subject}\n\n${draft.body}`, 'Email copied!'));
    const ldIn = document.getElementById('liftDonorsInput');
    const lgIn = document.getElementById('liftGiftInput');
    const ltIn = document.getElementById('liftTierSelect');
    if (ldIn) ldIn.addEventListener('input', () => { state.liftDonors = Number(ldIn.value); persist(); renderTeamReadinessView(stage); });
    if (lgIn) lgIn.addEventListener('input', () => { state.liftAvgGift = Number(lgIn.value); persist(); renderTeamReadinessView(stage); });
    if (ltIn) ltIn.addEventListener('change', () => { state.liftTier = ltIn.value; persist(); renderTeamReadinessView(stage); });
  }

  // =========================================================================
  // TAB 03: SHARED RESOURCE LIBRARY (50% MONTH-1 GOAL + 3 ACCESS PATHS + DIFF)
  // =========================================================================
  function renderAccessPathsBlock(isStation) {
    const st = getActiveStation();
    return `
      <details class="mobile-fold" style="margin-top:0; margin-bottom:1.1rem;" ${isMobileViewport() ? '' : 'open'}>
        <summary>How Stations Access the Library (3 Entry Paths)</summary>
        <div class="mobile-fold-body">
        <p style="font-size:0.86rem; color:var(--ink-muted); margin:0;">Stations reach the library in one click from three places they already use. Test any path below to open the updated Collaborative Fundraising Guidelines:</p>

        <div class="access-paths-grid">
          <div class="access-path-card" style="--path-accent:var(--npr-red);">
            <div>
              <span class="badge badge-red" style="margin-bottom:0.4rem;">Path 1 · Biggest Reach</span>
              <h4>Monthly Newsletter Link</h4>
              <div class="newsletter-preview-card" style="margin-top:0.45rem;">
                <div class="newsletter-preview-head">
                  <span>Monthly Station Update</span>
                  <span style="color:var(--npr-red);">FY27 Q2</span>
                </div>
                <div style="font-size:0.81rem;">Top 3 links this month (no password needed):<br>
                  &bull; <strong>Updated Collaborative Guidelines</strong> (3-min read)<br>
                  &bull; Small-Shop Streamline Setup Kit
                </div>
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-npr-red" data-sim-entry="Monthly newsletter link">Simulate Opening From Email</button>
          </div>

          <div class="access-path-card" style="--path-accent:var(--npr-blue);">
            <div>
              <span class="badge badge-blue" style="margin-bottom:0.4rem;">Path 2 · One Saved Link</span>
              <h4>NPR Studio Bookmark</h4>
              <p>Saved once inside NPR Studio and pinned in onboarding emails so busy leads stop downloading outdated PDFs to their desktops.</p>
              <div style="margin-top:0.5rem; font-family:var(--font-mono); font-size:0.74rem; background:var(--surface-alt); padding:0.4rem 0.55rem; border-radius:5px; word-break:break-all;">
                /projects/npr-network-portal/?view=station&amp;module=resources
              </div>
            </div>
            <button type="button" class="btn btn-sm btn-npr-blue" data-sim-entry="NPR Studio bookmark">Simulate Opening Bookmark</button>
          </div>

          <div class="access-path-card" style="--path-accent:var(--npr-black);">
            <div>
              <span class="badge badge-black" style="margin-bottom:0.4rem;">Path 3 · Live Answers</span>
              <h4>Support Reply Link</h4>
              <p>Every saved reply from the Network Philanthropy inbox links directly to the live FY27 guide instead of attaching a static PDF that goes stale.</p>
              <p style="margin-top:0.4rem; font-size:0.8rem;"><em>"Here is the live FY27 guide (always kept current)..."</em></p>
            </div>
            <button type="button" class="btn btn-sm btn-dark" data-sim-entry="Support reply link">Simulate Opening Reply Link</button>
          </div>
        </div>
        ${isStation ? `<p style="font-size:0.8rem; color:var(--ink-muted); margin:0;">Clicking any button above opens the updated <strong>Collaborative Fundraising Guidelines</strong> and logs <strong>${esc(st.callLetters)}</strong> as having accessed the library this month.</p>` : `<p style="font-size:0.8rem; color:var(--ink-muted); margin:0;">Switch to <strong>Local Station View</strong> as an unvisited station (like <strong>KSND-FM</strong> or <strong>KPLN-FM</strong>) and open any guide to watch the 50% Month-1 counter update live.</p>`}
        </div>
      </details>
    `;
  }

  function renderStationLibraryView(stage) {
    const st = getActiveStation();
    const filteredDocs = state.repoTaskFilter === 'all'
      ? DATA.repositoryItems
      : DATA.repositoryItems.filter(d => d.taskGroup === state.repoTaskFilter);

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>${esc(st.callLetters)} Library:</strong> Every guide carries a FY27 check date. Click <strong>Open &amp; Read</strong> on any guide below.
      </div>

      ${renderAccessPathsBlock(true)}

      <div class="split-layout">
        <div>
          <div class="filter-bar is-swipe-pills">
            ${[
              ['all', 'All Guides'],
              ['claim', 'My Benefits'],
              ['setup', 'NPR+ & Streamline'],
              ['overlap', 'Shared Donor Rules'],
              ['broken', 'Fix a Problem']
            ].map(([k, lbl]) => `
              <button type="button" class="pill-toggle ${state.repoTaskFilter === k ? 'is-active' : ''}" data-repo-filter="${k}">${lbl}</button>
            `).join('')}
          </div>

          <div style="display:flex; flex-direction:column; gap:0.85rem;">
            ${filteredDocs.map(doc => `
              <div class="card ${doc.isGuidelines ? 'card-accent' : ''}" style="${doc.isGuidelines ? '--card-accent:var(--npr-red);' : ''}">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.4rem;">
                  <div style="display:flex; gap:0.4rem; flex-wrap:wrap;">
                    <span class="badge ${doc.status === 'current' ? 'badge-green' : 'badge-amber'}">${esc(doc.verifiedDate)}</span>
                    <span class="badge badge-neutral">${esc(doc.taskLabel)}</span>
                    ${doc.isGuidelines ? '<span class="badge badge-red">Before vs. After Included</span>' : ''}
                  </div>
                  <span style="font-size:0.78rem; color:var(--ink-soft);">${esc(doc.readTime || '2-min read')}</span>
                </div>
                <h4>${esc(doc.title)}</h4>
                <p style="font-size:0.88rem; color:var(--ink-muted); margin:0.35rem 0 0.55rem;">${esc(doc.summary)}</p>
                <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap;">
                  <div style="font-size:0.83rem; flex:1; min-width:190px;"><strong>Short answer:</strong> ${esc(doc.keyTakeaway)}</div>
                  <button type="button" class="btn btn-sm ${doc.isGuidelines ? 'btn-npr-red' : 'btn-npr-blue'}" data-open-guide="${doc.id}">Open &amp; Read</button>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div style="display:flex; flex-direction:column; gap:1rem;">
          <div class="card card-accent" style="--card-accent:var(--npr-blue);">
            <h3>Send a Quick Question</h3>
            <p style="font-size:0.85rem; color:var(--ink-muted); margin-top:0;">Sent straight to the NPR team’s inbox (Tab 07 in NPR Team View). Stations never have to manage a ticket system.</p>
            <form id="stationHelpForm">
              <div class="field-group">
                <label for="stHelpTopic">Topic</label>
                <select id="stHelpTopic" class="select">
                  <option value="mac-optional-match">Optional Basic Donor Data Matching</option>
                  <option value="mac-missing-assets">Audio promos or digital fundraising files</option>
                  <option value="mac-new-lead">New staff catch-up help</option>
                  <option value="mac-donor-overlap">Question about a shared major donor</option>
                </select>
              </div>
              <div class="field-group">
                <label for="stHelpText">Short note</label>
                <textarea id="stHelpText" class="textarea" placeholder="1 or 2 plain sentences..."></textarea>
              </div>
              <button type="submit" class="btn btn-npr-blue" style="width:100%;">Send Question to NPR</button>
            </form>
            ${state.stationHelpMessages.length ? `
              <div style="margin-top:0.85rem;">
                <h4>Recently Sent</h4>
                ${state.stationHelpMessages.slice(0, 2).map(m => `
                  <div style="border:1px solid var(--border); border-radius:6px; padding:0.55rem 0.7rem; margin-bottom:0.4rem; font-size:0.82rem; background:var(--surface-tint);">
                    <strong>${esc(m.station)}</strong> · ${esc(m.date)}<br>${esc(m.note)}
                  </div>
                `).join('')}
              </div>
            ` : ''}
          </div>

          <div class="card card-accent" style="--card-accent:var(--npr-black);">
            <h3>Suggest an Advisory Council Topic</h3>
            <p style="font-size:0.84rem; color:var(--ink-muted); margin-top:0;">Even 2-person stations deserve a voice. Your idea goes straight onto the NPR team’s Council Agenda list (Tab 08).</p>
            <form id="stationFeedbackForm">
              <div class="field-group">
                <label for="stFbTitle">Topic idea</label>
                <input id="stFbTitle" class="input" placeholder="Example: Shorter pledge scripts for bilingual listeners" required>
              </div>
              <button type="submit" class="btn btn-dark btn-sm" style="width:100%;">Send Topic Idea</button>
            </form>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-repo-filter]').forEach(btn => {
      btn.addEventListener('click', () => { state.repoTaskFilter = btn.dataset.repoFilter; persist(); renderStationLibraryView(stage); });
    });

    stage.querySelectorAll('[data-sim-entry]').forEach(btn => {
      btn.addEventListener('click', () => {
        const via = btn.dataset.simEntry;
        const wasNew = markStationRepoAccessed(st, via);
        const guideDoc = DATA.repositoryItems.find(d => d.isGuidelines) || DATA.repositoryItems[0];
        const goal = ENGINE.evaluateRepoGoal(state.stations);
        openGuideModal(
          guideDoc,
          wasNew
            ? `Opened via ${via}! ${st.callLetters} now counts toward the Month-1 goal (${goal.accessed} of ${goal.total} = ${goal.pct}%${goal.goalMet ? ' (50% Goal Met)' : ''}).`
            : `Opened via ${via} as ${st.callLetters} (Month-1 library access: ${goal.accessed} of ${goal.total} = ${goal.pct}%).`
        );
        renderStationLibraryView(stage);
      });
    });

    stage.querySelectorAll('[data-open-guide]').forEach(btn => {
      btn.addEventListener('click', () => {
        const doc = DATA.repositoryItems.find(d => d.id === btn.dataset.openGuide);
        if (!doc) return;
        const wasNew = markStationRepoAccessed(st, `Direct open: ${doc.title}`);
        const goal = ENGINE.evaluateRepoGoal(state.stations);
        openGuideModal(
          doc,
          wasNew
            ? `${st.callLetters} logged in Month-1 access (${goal.accessed} of ${goal.total} = ${goal.pct}%${goal.goalMet ? ' (50% Goal Met)' : ''}).`
            : ''
        );
        renderStationLibraryView(stage);
      });
    });

    const helpForm = document.getElementById('stationHelpForm');
    if (helpForm) helpForm.addEventListener('submit', e => {
      e.preventDefault();
      const macroId = document.getElementById('stHelpTopic').value;
      const note = document.getElementById('stHelpText').value.trim() || 'Sent a question from Shared Resource Library.';
      state.macroCounts[macroId] = (state.macroCounts[macroId] || 1) + 1;
      state.selectedMacroId = macroId;
      state.macroStation = st.callLetters;
      state.macroLead = st.devLead.split(' ')[0];
      state.stationHelpMessages.unshift({ date: new Date().toISOString().slice(0, 10), station: st.callLetters, note });
      persist();
      renderStationLibraryView(stage);
      showToast('Question sent! NPR Team sees it in Tab 07 (Shared Inbox & Replies).');
    });

    const fbForm = document.getElementById('stationFeedbackForm');
    if (fbForm) fbForm.addEventListener('submit', e => {
      e.preventDefault();
      const title = document.getElementById('stFbTitle').value.trim();
      if (!title) return;
      const newId = 'th-' + Date.now();
      state.councilThemes.unshift({
        id: newId,
        theme: `${title} (from ${st.callLetters})`,
        councilMentions: 0,
        quietInboxMentions: 1,
        blindSpot: true,
        affectedTiers: [st.tier],
        summary: `Submitted directly by ${st.devLead} via Shared Resource Library.`,
        actionProposal: `Review ${st.callLetters}’s suggestion with co-chairs and address in Office Hours.`
      });
      state.selectedThemeIds.push(newId);
      persist();
      renderStationLibraryView(stage);
      showToast('Topic sent! NPR Team sees it in Tab 08 (Council & Station Notes).');
    });
  }

  function renderTeamLibraryView(stage) {
    const goal = ENGINE.evaluateRepoGoal(state.stations);
    const filteredDocs = state.repoTaskFilter === 'all'
      ? DATA.repositoryItems
      : DATA.repositoryItems.filter(d => d.taskGroup === state.repoTaskFilter);

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>NPR Team View:</strong> Tracks the 50% Month-1 library access target (scaled to 8 example stations so 4 of 8 = 50%) along with the updated Collaborative Fundraising Guidelines.
      </div>

      <div class="grid-3" style="margin-bottom:1.15rem;">
        <div class="kpi-tile">
          <div class="kpi-label">Month-1 Station Access Goal (Target: 50%)</div>
          <div class="kpi-value" style="color:${goal.goalMet ? 'var(--green)' : 'var(--amber)'};">${goal.accessed} of ${goal.total} (${goal.pct}%)</div>
          <div class="progress-track" style="margin:0.4rem 0;"><div class="progress-fill" style="width:${goal.pct}%; background:${goal.goalMet ? 'var(--green)' : 'var(--npr-red)'};"></div></div>
          <div class="kpi-sub">${goal.goalMet ? '50% first-month goal met!' : `Needs ${goal.needed} more station${goal.needed === 1 ? '' : 's'} to hit 50%`}</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Guides Checked for FY27</div>
          <div class="kpi-value">${DATA.repositoryItems.filter(d => d.status === 'current').length} of ${DATA.repositoryItems.length}</div>
          <div class="kpi-sub">Clear FY27 stamps stop old PDF drift</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Collaborative Guidelines Status</div>
          <div class="kpi-value" style="color:var(--green); font-size:1.3rem;">FY27 Updated</div>
          <div class="kpi-sub"><button type="button" class="btn btn-sm btn-npr-red" id="openGuidelinesDiffBtn" style="margin-top:0.25rem;">View Before vs. After</button></div>
        </div>
      </div>

      ${renderAccessPathsBlock(false)}

      <div class="split-layout">
        <div>
          <div class="filter-bar is-swipe-pills">
            ${[
              ['all', 'All Guides'],
              ['claim', 'Benefits'],
              ['setup', 'NPR+ & Streamline'],
              ['overlap', 'Shared Donor Rules'],
              ['broken', 'Fix a Problem']
            ].map(([k, lbl]) => `
              <button type="button" class="pill-toggle ${state.repoTaskFilter === k ? 'is-active' : ''}" data-repo-filter="${k}">${lbl}</button>
            `).join('')}
          </div>

          <div style="display:flex; flex-direction:column; gap:0.8rem;">
            ${filteredDocs.map(doc => `
              <div class="card">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.6rem; flex-wrap:wrap;">
                  <div>
                    <span class="badge ${doc.status === 'current' ? 'badge-green' : 'badge-amber'}">${esc(doc.verifiedDate)}</span>
                    <span class="badge badge-neutral">${esc(doc.taskLabel)}</span>
                    <h4 style="margin-top:0.4rem;">${esc(doc.title)}</h4>
                  </div>
                  <div style="text-align:right; font-size:0.8rem; color:var(--ink-muted);">
                    <strong>${doc.stationAdoptionPct}%</strong> sample reach<br>
                    <button type="button" class="btn btn-sm" data-team-preview-guide="${doc.id}" style="margin-top:0.25rem;">Preview Guide</button>
                  </div>
                </div>
                <p style="font-size:0.86rem; color:var(--ink-muted); margin:0.35rem 0 0;">${esc(doc.summary)}</p>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:var(--npr-blue);">
          <h3>Month-1 Access by Station</h3>
          <p style="font-size:0.84rem; color:var(--ink-muted); margin-top:0;">Shows which example stations have opened the library and how they arrived. Click a station row’s button to preview their view.</p>
          <div class="table-wrap is-desktop-table">
            <table>
              <thead><tr><th>Station</th><th>Month-1 Status</th><th>How They Got Here</th></tr></thead>
              <tbody>
                ${state.stations.map(s => `
                  <tr>
                    <td><strong>${esc(s.callLetters)}</strong><br>${tierBadgeHtml(s.tier)}</td>
                    <td>${s.repoAccessedMonth1 ? '<span class="badge badge-green">Accessed</span>' : '<span class="badge badge-neutral">Not Yet</span>'}</td>
                    <td style="font-size:0.81rem;">
                      ${s.repoAccessedMonth1 ? esc(s.repoAccessVia || 'Direct link') : `<button type="button" class="btn btn-sm" data-open-as-station="${s.id}">Open as ${esc(s.callLetters)}</button>`}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          <div class="mob-card-list" aria-label="Month-1 access by station">
            ${state.stations.map(s => `
              <div class="mob-rec-card ${s.repoAccessedMonth1 ? 'is-ok' : ''}">
                <div class="mob-rec-head">
                  <div class="mob-rec-title-row">
                    <strong>${esc(s.callLetters)}</strong>
                    ${tierBadgeHtml(s.tier)}
                  </div>
                  ${s.repoAccessedMonth1 ? '<span class="badge badge-green">Accessed</span>' : '<span class="badge badge-neutral">Not Yet</span>'}
                </div>
                <div class="mob-rec-foot">
                  ${s.repoAccessedMonth1
                    ? `<span class="mob-rec-sub"><strong>Via:</strong> ${esc(s.repoAccessVia || 'Direct link')}</span>`
                    : `<button type="button" class="btn btn-sm mob-full-btn" data-open-as-station="${s.id}">Open Library as ${esc(s.callLetters)}</button>`
                  }
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-repo-filter]').forEach(btn => {
      btn.addEventListener('click', () => { state.repoTaskFilter = btn.dataset.repoFilter; persist(); renderTeamLibraryView(stage); });
    });
    const diffBtn = document.getElementById('openGuidelinesDiffBtn');
    if (diffBtn) diffBtn.addEventListener('click', () => {
      const g = DATA.repositoryItems.find(d => d.isGuidelines) || DATA.repositoryItems[0];
      openGuideModal(g, '');
    });
    stage.querySelectorAll('[data-team-preview-guide]').forEach(btn => {
      btn.addEventListener('click', () => {
        const doc = DATA.repositoryItems.find(d => d.id === btn.dataset.teamPreviewGuide);
        if (doc) openGuideModal(doc, '');
      });
    });
    stage.querySelectorAll('[data-sim-entry]').forEach(btn => {
      btn.addEventListener('click', () => {
        const firstUnvisited = state.stations.find(s => !s.repoAccessedMonth1) || getActiveStation();
        const via = btn.dataset.simEntry;
        markStationRepoAccessed(firstUnvisited, via);
        const goalNow = ENGINE.evaluateRepoGoal(state.stations);
        const g = DATA.repositoryItems.find(d => d.isGuidelines) || DATA.repositoryItems[0];
        openGuideModal(g, `Simulated ${firstUnvisited.callLetters} arriving via ${via}! Month-1 access is now ${goalNow.accessed} of ${goalNow.total} (${goalNow.pct}%${goalNow.goalMet ? ' (50% Goal Met)' : ''}).`);
        renderTeamLibraryView(stage);
      });
    });
    stage.querySelectorAll('[data-open-as-station]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.activeStationViewId = btn.dataset.openAsStation;
        setPreferredView('station');
      });
    });
  }

  // =========================================================================
  // TAB 04: TRAINING & CALENDAR (EMPATHETIC STATION VIEW + "WHAT YOU'LL GET")
  // =========================================================================
  function renderStationTrainingView(stage) {
    const st = getActiveStation();
    const trackKey = state.activeTrackKey || st.tier.toLowerCase();
    const track = DATA.onboardingTracks[trackKey] || DATA.onboardingTracks.collaboration;
    const total = track.steps.length;
    const done = track.steps.filter((_, i) => state.completedSteps[`${trackKey}_${i}`]).length;
    const pct = Math.round((done / total) * 100);

    stage.innerHTML = `
      <div class="empathy-banner">
        <strong>Take this at your own pace.</strong> We know station teams are stretched thin between pledge drives and local shows, so each step lists roughly how long it takes and what you get out of it before you start.
      </div>

      <div class="split-layout">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.7rem;">
            <h3 style="margin:0;">Your Go-At-Your-Own-Pace Guide</h3>
            <strong style="font-family:var(--font-mono); color:var(--npr-blue);">${done} of ${total} (${pct}%)</strong>
          </div>

          <div class="pill-grid-4" style="margin-bottom:0.9rem;">
            ${Object.entries(DATA.onboardingTracks).map(([k, t]) => `
              <button type="button" class="pill-toggle ${trackKey === k ? 'is-active' : ''}" data-track-key="${k}">${esc(t.label)}</button>
            `).join('')}
          </div>

          <p style="font-size:0.88rem; color:var(--ink-muted); margin-top:0;">${esc(track.audience)}</p>
          <div class="progress-track" style="margin-bottom:0.9rem;"><div class="progress-fill" style="width:${pct}%"></div></div>

          ${track.steps.map((step, idx) => {
            const key = `${trackKey}_${idx}`;
            const checked = Boolean(state.completedSteps[key]);
            return `
              <label class="check-row">
                <input type="checkbox" data-step-key="${key}" ${checked ? 'checked' : ''}>
                <div style="flex:1;">
                  <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap; align-items:center;">
                    <strong style="font-size:0.8rem; color:var(--npr-blue);">${esc(step.phase)} &middot; ${esc(step.timeEst || '')}</strong>
                    <span class="badge badge-neutral">${esc(step.channel)}</span>
                  </div>
                  <div style="font-size:0.9rem; font-weight:700; margin-top:0.15rem; ${checked ? 'text-decoration:line-through; color:var(--ink-soft);' : ''}">${esc(step.task)}</div>
                  <div class="benefit-payoff"><strong>What you’ll get out of this:</strong> ${esc(step.benefit || '')}</div>
                </div>
              </label>
            `;
          }).join('')}
        </div>

        <div class="card">
          <h3>Upcoming Office Hours &amp; Peer Chats</h3>
          <p style="font-size:0.86rem; color:var(--ink-muted); margin-top:0;">Join whenever a topic is useful. Recordings stay up afterward, and anonymous questions are always welcome.</p>
          <div style="display:flex; flex-direction:column; gap:0.65rem;">
            ${state.cadenceEvents.map(ev => `
              <div style="border:1px solid var(--border); border-radius:7px; padding:0.7rem 0.85rem; background:var(--surface-tint);">
                <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                  <strong style="font-size:0.82rem; color:var(--npr-red);">${esc(ev.month)}</strong>
                  <span class="badge badge-blue">${esc(ev.type)}</span>
                </div>
                <div style="font-weight:700; font-size:0.92rem; margin:0.2rem 0;">${esc(ev.title)}</div>
                <div style="font-size:0.84rem; color:var(--ink-muted);">${esc(ev.focus)}</div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-track-key]').forEach(btn => {
      btn.addEventListener('click', () => { state.activeTrackKey = btn.dataset.trackKey; persist(); renderStationTrainingView(stage); });
    });
    stage.querySelectorAll('[data-step-key]').forEach(cb => {
      cb.addEventListener('change', () => { state.completedSteps[cb.dataset.stepKey] = cb.checked; persist(); renderStationTrainingView(stage); });
    });
  }

  function renderTeamTrainingView(stage) {
    const track = DATA.onboardingTracks[state.activeTrackKey] || DATA.onboardingTracks.collaboration;
    const totalSteps = track.steps.length;
    const doneSteps = track.steps.filter((_, i) => state.completedSteps[`${state.activeTrackKey}_${i}`]).length;
    const pct = Math.round((doneSteps / totalSteps) * 100);

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>NPR Team View:</strong> Manage the 90-day training checklists, monthly Q&amp;A calendar, and internal NPR promo deadlines.
      </div>

      <div class="split-layout">
        <div class="card">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.75rem;">
            <div>
              <h3>90-Day Training Checklists</h3>
            </div>
            <strong style="font-family:var(--font-mono); font-size:0.88rem; color:var(--npr-blue);">${doneSteps} of ${totalSteps} (${pct}%)</strong>
          </div>

          <div class="pill-grid-4" style="margin-bottom:0.9rem;">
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
                    <strong style="font-size:0.8rem; color:var(--npr-blue);">${esc(st.phase)} &middot; ${esc(st.timeEst || '')}</strong>
                    <span class="badge ${st.channel.includes('1-on-1') ? 'badge-red' : st.channel.includes('Group') ? 'badge-blue' : 'badge-neutral'}">${esc(st.channel)}</span>
                  </div>
                  <div style="font-size:0.88rem; font-weight:700; margin-top:0.15rem;">${esc(st.task)}</div>
                  <div style="font-size:0.8rem; color:var(--ink-muted); margin-top:0.15rem;">Payoff shown to station: ${esc(st.benefit || '')}</div>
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
            <div style="display:flex; flex-direction:column; gap:0.65rem; margin-top:0.65rem;">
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
            <p style="font-size:0.84rem; color:var(--ink-muted); margin-top:0;">Internal-only tracker (hidden from Local Station View). Click any status button to update it, or click <strong>Copy Reminder</strong>.</p>
            <div class="table-wrap is-desktop-table">
              <table>
                <thead><tr><th>NPR Team &amp; File</th><th>Early Window</th><th>Status</th><th>Action</th></tr></thead>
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
            <div class="mob-card-list" aria-label="Internal NPR team deadlines">
              ${DATA.internalSlas.map(sla => {
                const st = state.slaStatuses[sla.id] || sla.status;
                const badgeCls = st === 'on-track' ? 'badge-green' : (st === 'needs-nudge' ? 'badge-amber' : 'badge-red');
                const lbl = st === 'on-track' ? 'On Time' : (st === 'needs-nudge' ? 'Check In' : 'Running Late');
                return `
                  <div class="mob-rec-card ${st === 'at-risk' ? 'is-urgent' : st === 'on-track' ? 'is-ok' : 'is-warn'}">
                    <div class="mob-rec-head">
                      <strong>${esc(sla.team)}</strong>
                      <span class="mob-rec-pill-meta">${esc(sla.cushion)}</span>
                    </div>
                    <div class="mob-rec-body">${esc(sla.asset)}</div>
                    <div class="mob-rec-actions-2">
                      <button type="button" class="btn btn-sm mob-status-btn ${badgeCls}" data-cycle-sla="${sla.id}">${lbl} &#8635;</button>
                      <button type="button" class="btn btn-sm" data-nudge-sla="${sla.id}">Copy Reminder</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-track-key]').forEach(btn => {
      btn.addEventListener('click', () => { state.activeTrackKey = btn.dataset.trackKey; persist(); renderTeamTrainingView(stage); });
    });
    stage.querySelectorAll('[data-step-key]').forEach(cb => {
      cb.addEventListener('change', () => { state.completedSteps[cb.dataset.stepKey] = cb.checked; persist(); renderTeamTrainingView(stage); });
    });
    const addTopicBtn = document.getElementById('addInboxTopicBtn');
    if (addTopicBtn) addTopicBtn.addEventListener('click', () => {
      if (state.cadenceEvents.some(e => e.id === 'cad-inbox-auto')) { showToast('Already on the schedule'); return; }
      state.cadenceEvents.push({
        id: 'cad-inbox-auto',
        month: 'FY27 Q2 · Extra Help Desk',
        type: 'Office Hours',
        title: 'Live Q&A: Answering Local Board Questions About Donor Matching',
        owner: 'Sr. Manager (Added from 19+ emails)',
        focus: 'Walk through the simple 2-page board handout and how written station permission works.'
      });
      persist();
      renderTeamTrainingView(stage);
      showToast('Added top email topic to the schedule!');
    });
    stage.querySelectorAll('[data-cycle-sla]').forEach(btn => {
      btn.addEventListener('click', () => {
        const order = ['on-track', 'needs-nudge', 'at-risk'];
        const cur = state.slaStatuses[btn.dataset.cycleSla] || 'on-track';
        state.slaStatuses[btn.dataset.cycleSla] = order[(order.indexOf(cur) + 1) % order.length];
        persist();
        renderTeamTrainingView(stage);
      });
    });
    stage.querySelectorAll('[data-nudge-sla]').forEach(btn => {
      btn.addEventListener('click', () => {
        const sla = DATA.internalSlas.find(x => x.id === btn.dataset.nudgeSla);
        if (!sla) return;
        copyText(`Hey ${sla.owner}, quick check-in on "${sla.asset}" (${sla.dueDate}). Smaller Collaboration and Music stations really need that ${sla.cushion} so their local staff can schedule everything in time. Are we still on track, or can I help with anything today?`, `Reminder copied for ${sla.team}!`);
      });
    });
  }

  // =========================================================================
  // TAB 05: NPR HQ TOUR REQUESTS (BOTH VIEWS)
  // =========================================================================
  function renderStationTourRequestView(stage) {
    const st = getActiveStation();
    const myTours = state.tours.filter(t => t.stationId === st.id || t.station.includes(st.callLetters));

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>Request an NPR HQ donor visit:</strong> Send requests 4 to 6 weeks before your donor’s DC trip. Private staff-hosted slots go first to active joint major-gift visits, and we offer public tour welcomes or live producer Zoom Q&amp;As when studio calendars fill up.
      </div>

      <div class="split-layout">
        <div class="card card-accent" style="--card-accent:var(--npr-blue);">
          <h3>Submit a Tour Request for ${esc(st.callLetters)}</h3>
          <form id="stationTourSubmitForm">
            <div class="field-group">
              <label for="stTourVisitor">Donor or Visitor Name</label>
              <input id="stTourVisitor" class="input" placeholder="Example: Pat &amp; Jordan Rivera" required>
            </div>
            <div class="grid-2">
              <div class="field-group">
                <label for="stTourGift">Expected Joint Gift Goal ($; enter 0 for a thank-you visit)</label>
                <input id="stTourGift" type="number" min="0" step="1000" class="input" value="25000">
              </div>
              <div class="field-group">
                <label for="stTourStage">Type of Visit</label>
                <select id="stTourStage" class="select">
                  <option value="Ready to Ask Soon">Ready to Ask Soon (Joint Major Gift)</option>
                  <option value="Active Joint Cultivation" selected>Active Joint Cultivation</option>
                  <option value="Early Conversations">Early Conversations</option>
                  <option value="Thank-You Visit Only">Thank-You Visit Only</option>
                </select>
              </div>
            </div>
            <div class="field-group">
              <label for="stTourWhy">Short note (favorite shows, trip dates, or goal)</label>
              <textarea id="stTourWhy" class="textarea" placeholder="Example: Donors visiting DC in May..." required></textarea>
            </div>
            <button type="submit" class="btn btn-npr-red">Send Request to NPR Team</button>
          </form>
        </div>

        <div class="card">
          <h3>Your Station’s Tour Requests</h3>
          ${myTours.length ? myTours.map(t => `
            <div style="border:1px solid var(--border); border-radius:7px; padding:0.75rem 0.9rem; margin-bottom:0.65rem; background:var(--surface-tint);">
              <div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap;">
                <strong>${esc(t.prospectName)}</strong>
                <span class="badge ${t.score >= 78 ? 'badge-green' : t.score >= 56 ? 'badge-blue' : 'badge-neutral'}">${esc(t.decision)}</span>
              </div>
              <div style="font-size:0.84rem; color:var(--ink-muted); margin-top:0.3rem;">${esc(t.loggedOutcome)}</div>
            </div>
          `).join('') : `<p style="font-size:0.9rem; color:var(--ink-muted);">No tour requests saved for ${esc(st.callLetters)} yet. Submit one on the left and switch to <strong>NPR Team View</strong> to see it scored automatically!</p>`}
        </div>
      </div>
    `;

    const form = document.getElementById('stationTourSubmitForm');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const reqObj = {
        station: `${st.callLetters} (${st.name.replace(' (Example)', '')})`,
        tier: st.tier,
        prospectName: document.getElementById('stTourVisitor').value.trim(),
        prospectValue: Number(document.getElementById('stTourGift').value) || 0,
        stage: document.getElementById('stTourStage').value,
        hostAvailability: 'Available',
        rationale: document.getElementById('stTourWhy').value.trim()
      };
      const scored = ENGINE.scoreHqTour(reqObj);
      state.tours.unshift({ id: 'tour-' + Date.now(), stationId: st.id, ...reqObj, score: scored.total, decision: scored.decision, loggedOutcome: 'Received from Local Station View (ready for NPR team scheduling).' });
      state.tourForm = reqObj;
      persist();
      renderStationTourRequestView(stage);
      showToast('Tour request sent! Switch to NPR Team View -> Tool 05 to review it.');
    });
  }

  function renderTeamToursView(stage) {
    const f = state.tourForm;
    const scored = ENGINE.scoreHqTour(f);

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>NPR Team View:</strong> Edit any field on the left to score a tour request. Requests sent from Local Station View show up in the table below.
      </div>

      <div class="split-layout">
        <div class="card">
          <h3>Tour Request &amp; Scoring Form</h3>
          <div class="grid-2">
            <div class="field-group"><label for="tourStationIn">Station Name</label><input id="tourStationIn" class="input" value="${esc(f.station)}"></div>
            <div class="field-group"><label for="tourTierIn">Station Tier</label><select id="tourTierIn" class="select">${['Collaboration', 'Music', 'Membership'].map(t => `<option value="${t}" ${f.tier === t ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
          </div>
          <div class="grid-2">
            <div class="field-group"><label for="tourProspectIn">Donor or Visitor Name</label><input id="tourProspectIn" class="input" value="${esc(f.prospectName)}"></div>
            <div class="field-group"><label for="tourValIn">Potential Joint Gift ($)</label><input id="tourValIn" type="number" min="0" step="5000" class="input" value="${Number(f.prospectValue)}"></div>
          </div>
          <div class="grid-2">
            <div class="field-group"><label for="tourStageIn">Fundraising Stage</label><select id="tourStageIn" class="select">${['Ready to Ask Soon', 'Active Joint Cultivation', 'Early Conversations', 'Thank-You Visit Only'].map(s => `<option value="${s}" ${f.stage === s ? 'selected' : ''}>${s}</option>`).join('')}</select></div>
            <div class="field-group"><label for="tourHostIn">NPR Host Schedule</label><select id="tourHostIn" class="select">${['Available', 'Busy (Needs 3 Weeks)', 'Very Busy Week (Waitlist)'].map(h => `<option value="${h}" ${f.hostAvailability === h ? 'selected' : ''}>${h}</option>`).join('')}</select></div>
          </div>
          <div class="field-group"><label for="tourRationaleIn">Why This Visit Matters</label><textarea id="tourRationaleIn" class="textarea">${esc(f.rationale)}</textarea></div>
          <div class="mob-btn-pair" style="display:flex; gap:0.55rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-npr-red" id="saveTourBtn">+ Save to Tour List</button>
            <button type="button" class="btn btn-npr-blue" id="copyTourReplyBtn">Copy Station Reply</button>
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:var(--npr-red);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap;">
            <div><div class="kpi-label">Fair Priority Score</div><div class="kpi-value">${scored.total} <span style="font-size:1rem; color:var(--ink-soft);">out of 100</span></div></div>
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
        <h3>Saved Tour Requests &amp; 30/90-Day Results</h3>
        <div class="table-wrap is-desktop-table" style="margin-top:0.65rem;">
          <table>
            <thead><tr><th>Station &amp; Tier</th><th>Visitor &amp; Potential Gift</th><th>Score &amp; Priority</th><th>What Happened After the Tour</th></tr></thead>
            <tbody>
              ${state.tours.map(t => `
                <tr>
                  <td><strong>${esc(t.station)}</strong><br>${tierBadgeHtml(t.tier)}</td>
                  <td>${esc(t.prospectName)}<br><strong style="color:var(--green);">$${Number(t.prospectValue).toLocaleString()}</strong> · ${esc(t.stage)}</td>
                  <td><strong>${t.score}/100</strong><br><span class="badge is-wrap-ok ${t.score >= 78 ? 'badge-green' : t.score >= 56 ? 'badge-blue' : 'badge-neutral'}">${esc(t.decision)}</span></td>
                  <td style="font-size:0.85rem;">${esc(t.loggedOutcome)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="mob-card-list" style="margin-top:0.65rem;" aria-label="Saved tour requests">
          ${state.tours.map(t => `
            <div class="mob-rec-card ${t.score >= 78 ? 'is-ok' : ''}">
              <div class="mob-rec-head">
                <div class="mob-rec-title-row">
                  <strong>${esc(t.station)}</strong>
                  ${tierBadgeHtml(t.tier)}
                </div>
                <strong style="font-family:var(--font-mono); font-size:0.84rem; flex-shrink:0;">${t.score}/100</strong>
              </div>
              <div class="mob-rec-body">
                <div><strong>${esc(t.prospectName)}</strong></div>
                <div style="font-size:0.83rem; margin-top:0.15rem;"><strong style="color:var(--green);">$${Number(t.prospectValue).toLocaleString()}</strong> &middot; ${esc(t.stage)}</div>
              </div>
              <div style="margin:0.15rem 0;">
                <span class="badge is-wrap-ok ${t.score >= 78 ? 'badge-green' : t.score >= 56 ? 'badge-blue' : 'badge-neutral'}">${esc(t.decision)}</span>
              </div>
              <div class="mob-rec-outcome"><strong>Outcome:</strong> ${esc(t.loggedOutcome)}</div>
            </div>
          `).join('')}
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
        renderTeamToursView(stage);
        if (evt === 'input') {
          const ref = document.getElementById(id);
          if (ref) { ref.focus(); if (ref.setSelectionRange && ref.type !== 'number') ref.setSelectionRange(ref.value.length, ref.value.length); }
        }
      });
    };
    bind('tourStationIn', 'station'); bind('tourTierIn', 'tier'); bind('tourProspectIn', 'prospectName');
    bind('tourValIn', 'prospectValue', true); bind('tourStageIn', 'stage'); bind('tourHostIn', 'hostAvailability');
    bind('tourRationaleIn', 'rationale');

    const saveBtn = document.getElementById('saveTourBtn');
    if (saveBtn) saveBtn.addEventListener('click', () => {
      const s = ENGINE.scoreHqTour(state.tourForm);
      state.tours.unshift({ id: 'tour-' + Date.now(), ...state.tourForm, score: s.total, decision: s.decision, loggedOutcome: 'Saved! Reminder set to check back 30 and 90 days after the tour.' });
      persist(); renderTeamToursView(stage); showToast('Tour request saved!');
    });
    const copyBtn = document.getElementById('copyTourReplyBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(scored.replyDraft, 'Station reply copied!'));
  }

  // =========================================================================
  // TAB 06: DONOR PERMISSION & REVIEW (BOTH VIEWS)
  // =========================================================================
  function renderStationPermissionsView(stage) {
    const st = getActiveStation();
    const myCases = state.cases.filter(c => (c.stationIds || []).includes(st.id) || c.stationsInvolved.includes(st.callLetters));

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>Our promise to ${esc(st.callLetters)}:</strong> NPR never reaches out to a matched major donor without a clear written "yes" from your station first. Below are any shared matches tied to your station.
      </div>
      ${myCases.length ? myCases.map(c => {
        const gate = ENGINE.evaluateConsentGate(c.consentChecks);
        return `
          <div class="card card-accent" style="--card-accent:${gate.unlocked ? 'var(--green)' : 'var(--npr-red)'}; margin-bottom:1rem;">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.55rem;">
              <div><h3 style="margin:0;">${esc(c.title)}</h3><div style="font-size:0.84rem; color:var(--ink-muted); margin-top:0.2rem;">${esc(c.donorLabel)}</div></div>
              <span class="badge ${gate.unlocked ? 'badge-green' : 'badge-red'}">${gate.unlocked ? 'You Approved Joint Plan' : 'Locked (Waiting on Your Yes)'}</span>
            </div>
            <p style="font-size:0.88rem; margin:0.4rem 0;"><strong>Giving history:</strong> ${esc(c.givingHistory)}</p>
            <p style="font-size:0.88rem; margin:0.4rem 0 0.85rem;"><strong>Current note:</strong> ${esc(c.stationPosition)}</p>
            <div style="display:flex; gap:0.55rem; flex-wrap:wrap;">
              <button type="button" class="btn btn-npr-blue btn-sm" data-st-approve="${c.id}">Say "Yes" (OK to Plan Together)</button>
              <button type="button" class="btn btn-npr-red btn-sm" data-st-pause="${c.id}">Pause (Please Call Us First)</button>
            </div>
          </div>
        `;
      }).join('') : `
        <div class="card">
          <h3>No Pending Shared-Donor Requests for ${esc(st.callLetters)}</h3>
          <p style="font-size:0.9rem; color:var(--ink-muted); margin-bottom:0;">Try switching the preview station at the top to <strong>WBLU-FM</strong>, <strong>WGRD-FM</strong>, or <strong>WBAY-FM</strong> to test a live match.</p>
        </div>
      `}
    `;

    stage.querySelectorAll('[data-st-approve]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = state.cases.find(c => c.id === btn.dataset.stApprove);
        if (target) {
          target.consentChecks = { relationshipConfirmed: true, affirmativeConsent: true, multiStationAligned: true, jointCreditLogged: true };
          state.selectedCaseId = target.id;
          persist(); renderStationPermissionsView(stage);
          showToast('Saved your "Yes"! NPR Team View -> Tool 06 is now unlocked.');
        }
      });
    });
    stage.querySelectorAll('[data-st-pause]').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = state.cases.find(c => c.id === btn.dataset.stPause);
        if (target) {
          target.consentChecks.affirmativeConsent = false;
          target.isContested = true;
          state.selectedCaseId = target.id;
          persist(); renderStationPermissionsView(stage);
          showToast('Outreach stays locked. Flagged for a phone call in NPR Team View.');
        }
      });
    });
  }

  function renderTeamConsentView(stage) {
    const activeCase = state.cases.find(c => c.id === state.selectedCaseId) || state.cases[0];
    const gate = ENGINE.evaluateConsentGate(activeCase.consentChecks);
    const briefText = ENGINE.formatDirectorBrief({ ...activeCase, gateStatus: gate.statusLabel });

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>NPR Team View:</strong> Toggle the 4 permission boxes to test the outreach lock, or copy/print the internal 1-page summary for Director review.
      </div>
      <div class="filter-bar is-case-stack">
        ${state.cases.map(c => `<button type="button" class="pill-toggle ${c.id === activeCase.id ? 'is-active' : ''}" data-case-id="${c.id}">${esc(c.title)}</button>`).join('')}
      </div>
      <div class="gate-banner ${gate.unlocked ? 'gate-unlocked' : 'gate-locked'}">
        <span>${gate.unlocked ? 'OPEN:' : 'LOCKED:'} ${esc(gate.statusLabel)}</span>
        <span style="font-size:0.82rem; font-weight:600;">${gate.unlocked ? 'Safe to connect the NPR gift officer and station lead.' : `Still needed: ${esc(gate.missing.join(' · '))}`}</span>
      </div>
      <div class="split-layout">
        <div class="card">
          <h3>4 Permission Steps Before NPR Contacts a Shared Donor</h3>
          ${[
            ['relationshipConfirmed', '1. Checked the station’s history with this donor'],
            ['affirmativeConsent', '2. Got a clear written "yes" from the station (no reply does NOT count as yes)'],
            ['multiStationAligned', '3. Spoke with every local station connected to this donor'],
            ['jointCreditLogged', '4. Agreed on how both teams will thank and work with the donor together']
          ].map(([k, lbl]) => `
            <label class="check-row"><input type="checkbox" data-consent-key="${k}" ${activeCase.consentChecks[k] ? 'checked' : ''}><span style="font-size:0.86rem;">${esc(lbl)}</span></label>
          `).join('')}
          <hr style="border:none; border-top:1px solid var(--border); margin:1rem 0;">
          <h4>Edit Notes (Updates the 1-Page Summary Live)</h4>
          <div class="field-group"><label for="caseHistoryIn">Verified Giving Facts</label><textarea id="caseHistoryIn" class="textarea" style="min-height:68px;">${esc(activeCase.givingHistory)}</textarea></div>
          <div class="field-group"><label for="caseStationPosIn">The Station’s Side of the Story</label><textarea id="caseStationPosIn" class="textarea" style="min-height:76px;">${esc(activeCase.stationPosition)}</textarea></div>
          <div class="field-group"><label for="caseSignalIn">What the Donor Shared</label><textarea id="caseSignalIn" class="textarea" style="min-height:64px;">${esc(activeCase.donorSignal)}</textarea></div>
        </div>
        <div class="card card-accent" style="--card-accent:var(--npr-blue);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.55rem;">
            <div><span class="eyebrow-pill eyebrow-blue">Internal Only · For Director Review</span><h3 style="margin-top:0.35rem;">1-Page Disagreement Summary</h3></div>
            <div class="mob-btn-pair" style="display:flex; gap:0.45rem;">
              <button type="button" class="btn btn-npr-blue btn-sm" id="copyDirectorBriefBtn">Copy 1-Page Summary</button>
              <button type="button" class="btn btn-sm" id="printBriefBtn">Print</button>
            </div>
          </div>
          <div class="code-preview" style="max-height:420px;">${esc(briefText)}</div>
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-case-id]').forEach(btn => {
      btn.addEventListener('click', () => { state.selectedCaseId = btn.dataset.caseId; persist(); renderTeamConsentView(stage); });
    });
    stage.querySelectorAll('[data-consent-key]').forEach(cb => {
      cb.addEventListener('change', () => {
        const target = state.cases.find(c => c.id === activeCase.id);
        if (target) { target.consentChecks[cb.dataset.consentKey] = cb.checked; persist(); renderTeamConsentView(stage); }
      });
    });
    const bindField = (id, prop) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input', () => {
        const target = state.cases.find(c => c.id === activeCase.id);
        if (target) {
          target[prop] = el.value; persist();
          const pre = stage.querySelector('.code-preview');
          if (pre) pre.textContent = ENGINE.formatDirectorBrief({ ...target, gateStatus: ENGINE.evaluateConsentGate(target.consentChecks).statusLabel });
        }
      });
    };
    bindField('caseHistoryIn', 'givingHistory'); bindField('caseStationPosIn', 'stationPosition'); bindField('caseSignalIn', 'donorSignal');
    const copyBtn = document.getElementById('copyDirectorBriefBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(ENGINE.formatDirectorBrief({ ...activeCase, gateStatus: ENGINE.evaluateConsentGate(activeCase.consentChecks).statusLabel }), '1-page summary copied!'));
    const printBtn = document.getElementById('printBriefBtn');
    if (printBtn) printBtn.addEventListener('click', () => window.print());
  }

  // =========================================================================
  // TAB 07: SHARED INBOX & REPLIES (NPR TEAM ONLY: NO STATION VIEW)
  // =========================================================================
  function renderInboxModule(stage) {
    const activeMacro = DATA.inboxMacros.find(m => m.id === state.selectedMacroId) || DATA.inboxMacros[0];
    const rendered = ENGINE.renderMacro(activeMacro, state.macroStation, state.macroLead);
    const activeCount = state.macroCounts[activeMacro.id] || activeMacro.repeatCount;

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>Internal NPR Team Tool:</strong> Pick a common station question to grab a short reply linked to the Shared Resource Library, or flag it for a phone call.
      </div>

      <div class="grid-3" style="margin-bottom:1.15rem;">
        <div class="kpi-tile"><div class="kpi-label">Most Common Repeat Question</div><div class="kpi-value">${Math.max(...Object.values(state.macroCounts))}x</div><div class="kpi-sub">Flagged at 15+ to move into newsletter</div></div>
        <div class="kpi-tile"><div class="kpi-label">Saved Replies</div><div class="kpi-value">${DATA.inboxMacros.length}</div><div class="kpi-sub">All link to live FY27 guides</div></div>
        <div class="kpi-tile"><div class="kpi-label">New Station Questions Received</div><div class="kpi-value">${state.stationHelpMessages.length}</div><div class="kpi-sub">Submitted via Shared Resource Library</div></div>
      </div>

      <div class="split-layout">
        <div class="card card-accent" style="--card-accent:var(--npr-black);">
          <h3>Saved Reply Builder</h3>
          <div class="field-group">
            <label for="macroSelect">Common Station Question</label>
            <select id="macroSelect" class="select">
              ${DATA.inboxMacros.map(m => `<option value="${m.id}" ${m.id === activeMacro.id ? 'selected' : ''}>${esc(m.title)} (${state.macroCounts[m.id] || m.repeatCount}x)</option>`).join('')}
            </select>
          </div>
          <div class="grid-2">
            <div class="field-group"><label for="macroStationIn">Station Name</label><input id="macroStationIn" class="input" value="${esc(state.macroStation)}"></div>
            <div class="field-group"><label for="macroLeadIn">Person’s First Name</label><input id="macroLeadIn" class="input" value="${esc(state.macroLead)}"></div>
          </div>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; margin-bottom:0.75rem; flex-wrap:wrap;">
            ${routeBadgeHtml(activeMacro.route, activeMacro.routeLabel)}
            <span style="font-size:0.82rem; color:var(--ink-muted);">Asked <strong>${activeCount} times</strong> this quarter</span>
          </div>
          <div class="code-preview" style="max-height:280px;">Subject: ${esc(rendered.subject)}\n\n${esc(rendered.body)}</div>
          <div class="mob-btn-pair" style="display:flex; gap:0.5rem; margin-top:0.85rem; flex-wrap:wrap;">
            <button type="button" class="btn btn-npr-blue btn-sm" id="copyMacroBtn">Copy Reply</button>
            <button type="button" class="btn btn-sm" id="logMacroHitBtn">+ Count Another Email</button>
          </div>
          ${activeCount >= 15 ? `
            <div class="note-callout" style="margin-top:0.85rem;">
              <strong>Heads Up (Asked 15+ Times)</strong>
              Too many stations are emailing about this one question. Feature "${esc(activeMacro.docRef)}" at the top of next month’s newsletter and cover it on Week 2 Office Hours.
            </div>
          ` : ''}
        </div>

        <div class="card">
          <h3>Recent Incoming Station Messages</h3>
          ${state.stationHelpMessages.length ? state.stationHelpMessages.map(m => `
            <div style="border:1px solid var(--border); border-radius:7px; padding:0.7rem 0.85rem; margin-bottom:0.55rem; background:var(--surface-tint); font-size:0.86rem;">
              <strong>${esc(m.station)}</strong> &middot; ${esc(m.date)}<br>${esc(m.note)}
            </div>
          `).join('') : `<p style="font-size:0.88rem; color:var(--ink-muted);">No new questions yet during this demo. Switch to <strong>Local Station View &rarr; Shared Resource Library</strong> and send a quick question to watch it arrive here.</p>`}
        </div>
      </div>
    `;

    const mSel = document.getElementById('macroSelect');
    const mSt = document.getElementById('macroStationIn');
    const mLd = document.getElementById('macroLeadIn');
    if (mSel) mSel.addEventListener('change', () => { state.selectedMacroId = mSel.value; persist(); renderInboxModule(stage); });
    if (mSt) mSt.addEventListener('input', () => { state.macroStation = mSt.value; persist(); renderInboxModule(stage); const r = document.getElementById('macroStationIn'); if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); } });
    if (mLd) mLd.addEventListener('input', () => { state.macroLead = mLd.value; persist(); renderInboxModule(stage); const r = document.getElementById('macroLeadIn'); if (r) { r.focus(); r.setSelectionRange(r.value.length, r.value.length); } });
    const copyBtn = document.getElementById('copyMacroBtn');
    if (copyBtn) copyBtn.addEventListener('click', () => copyText(`Subject: ${rendered.subject}\n\n${rendered.body}`, 'Reply copied!'));
    const logBtn = document.getElementById('logMacroHitBtn');
    if (logBtn) logBtn.addEventListener('click', () => { state.macroCounts[activeMacro.id] = (state.macroCounts[activeMacro.id] || activeMacro.repeatCount) + 1; persist(); renderInboxModule(stage); showToast('Counted!'); });
  }

  // =========================================================================
  // TAB 08: COUNCIL & STATION NOTES (NPR TEAM ONLY: NO STATION VIEW)
  // =========================================================================
  function renderCouncilModule(stage) {
    const selectedThemes = state.councilThemes.filter(t => state.selectedThemeIds.includes(t.id));
    const agendaText = ENGINE.buildCouncilAgenda(selectedThemes, state.coChairNames, state.meetingDate);

    stage.innerHTML = `
      <div class="howto-strip">
        <strong>Internal NPR Team Tool:</strong> Check topics on the left to build a 60-minute Advisory Council agenda, or save a Salesforce-style station note below.
      </div>

      <div class="split-layout">
        <div class="card">
          <h3>Council Topics vs. Small-Station Emails</h3>
          ${state.councilThemes.map(t => {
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
            <div class="field-group"><label for="coChairsIn">Volunteer Co-Chairs</label><input id="coChairsIn" class="input" value="${esc(state.coChairNames)}"></div>
            <div class="field-group"><label for="meetDateIn">Meeting Date</label><input id="meetDateIn" class="input" value="${esc(state.meetingDate)}"></div>
          </div>
          <div class="code-preview" style="max-height:290px;">${esc(agendaText)}</div>
        </div>
      </div>

      <div class="card" style="margin-top:1.15rem;">
        <h3 style="margin:0 0 0.25rem;">Shared Station Call &amp; Email Notes (Salesforce Style)</h3>
        <p style="font-size:0.85rem; color:var(--ink-muted); margin:0 0 0.9rem;">Quick cross-team notes so other NPR staff know what happened before calling the same station.</p>
        <form id="crmLogForm" class="grid-4 crm-log-form" style="margin-bottom:0.95rem; align-items:end;">
          <div class="field-group" style="margin:0;"><label for="crmStationIn">Station</label><input id="crmStationIn" class="input" placeholder="Example: KSND-FM" required></div>
          <div class="field-group" style="margin:0;">
            <label for="crmTierIn">Tier &amp; Contact Type</label>
            <select id="crmTierIn" class="select">
              <option value="Collaboration|1-on-1 Call">Collaboration · 1-on-1 Call</option>
              <option value="Music|1-on-1 Call">Music · 1-on-1 Call</option>
              <option value="Membership|Group Training">Membership · Group Training</option>
              <option value="Collaboration|Director Summary">Collaboration · Director Summary</option>
            </select>
          </div>
          <div class="field-group" style="margin:0;"><label for="crmNoteIn">What Happened &amp; Next Step</label><input id="crmNoteIn" class="input" placeholder="Short, clear note..." required></div>
          <div><button type="submit" class="btn btn-npr-red" style="width:100%;">+ Save Station Note</button></div>
        </form>
        <div class="table-wrap is-desktop-table">
          <table>
            <thead><tr><th>Date</th><th>Station</th><th>Type</th><th>Note for NPR Teams</th><th>Owner</th></tr></thead>
            <tbody>
              ${state.crmLogs.map(log => `
                <tr>
                  <td style="font-family:var(--font-mono); font-size:0.8rem; white-space:nowrap;">${esc(log.date)}</td>
                  <td><strong>${esc(log.station)}</strong><br>${tierBadgeHtml(log.tier)}</td>
                  <td><span class="badge ${String(log.mode).includes('Call This Station') ? 'badge-red' : 'badge-neutral'}">${esc(log.mode)}</span></td>
                  <td style="font-size:0.86rem;">${esc(log.summary)}</td>
                  <td style="font-size:0.81rem; color:var(--ink-muted); white-space:nowrap;">${esc(log.owner)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <div class="mob-card-list" aria-label="Shared station notes">
          ${state.crmLogs.map(log => `
            <div class="mob-rec-card ${String(log.mode).includes('Call This Station') ? 'is-urgent' : ''}">
              <div class="mob-rec-head">
                <div class="mob-rec-title-row">
                  <strong>${esc(log.station)}</strong>
                  ${tierBadgeHtml(log.tier)}
                </div>
                <span style="font-family:var(--font-mono); font-size:0.75rem; color:var(--ink-soft); flex-shrink:0;">${esc(log.date)}</span>
              </div>
              <div class="mob-rec-body">${esc(log.summary)}</div>
              <div class="mob-rec-foot" style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                <span class="badge ${String(log.mode).includes('Call This Station') ? 'badge-red' : 'badge-neutral'}">${esc(log.mode)}</span>
                <span style="font-size:0.78rem; color:var(--ink-soft);">Owner: ${esc(log.owner)}</span>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;

    stage.querySelectorAll('[data-theme-id]').forEach(cb => {
      cb.addEventListener('change', () => {
        const id = cb.dataset.themeId;
        if (cb.checked && !state.selectedThemeIds.includes(id)) state.selectedThemeIds.push(id);
        if (!cb.checked) state.selectedThemeIds = state.selectedThemeIds.filter(x => x !== id);
        persist(); renderCouncilModule(stage);
      });
    });
    const coIn = document.getElementById('coChairsIn');
    const mdIn = document.getElementById('meetDateIn');
    const refreshAgenda = () => {
      const pre = stage.querySelector('.code-preview');
      if (pre) pre.textContent = ENGINE.buildCouncilAgenda(state.councilThemes.filter(t => state.selectedThemeIds.includes(t.id)), state.coChairNames, state.meetingDate);
    };
    if (coIn) coIn.addEventListener('input', () => { state.coChairNames = coIn.value; persist(); refreshAgenda(); });
    if (mdIn) mdIn.addEventListener('input', () => { state.meetingDate = mdIn.value; persist(); refreshAgenda(); });
    const copyAgBtn = document.getElementById('copyAgendaBtn');
    if (copyAgBtn) copyAgBtn.addEventListener('click', () => copyText(ENGINE.buildCouncilAgenda(state.councilThemes.filter(t => state.selectedThemeIds.includes(t.id)), state.coChairNames, state.meetingDate), 'Agenda copied!'));
    const form = document.getElementById('crmLogForm');
    if (form) form.addEventListener('submit', e => {
      e.preventDefault();
      const st = document.getElementById('crmStationIn').value.trim();
      const [tier, mode] = document.getElementById('crmTierIn').value.split('|');
      const note = document.getElementById('crmNoteIn').value.trim();
      if (!st || !note) return;
      state.crmLogs.unshift({ date: new Date().toISOString().slice(0, 10), station: st, tier, channel: 'Saved in Portal', mode, summary: note, owner: 'Sr. Manager' });
      persist(); renderCouncilModule(stage); showToast(`Saved note for ${st}`);
    });
  }

  // ---------- 3-Step Intro Modal ----------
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
      body.innerHTML = s.bullets
        ? `<ul style="padding-left:1.15rem; margin:0.45rem 0; font-size:0.92rem; display:grid; gap:0.45rem;">${s.bullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>`
        : `<p style="margin:0.45rem 0 0; font-size:0.95rem; color:var(--ink-muted);">${esc(s.body)}</p>`;
    }
    if (nextBtn) nextBtn.textContent = tourSlideIndex === TOUR_SLIDES.length - 1 ? 'Start Exploring' : 'Next';
  }

  // ---------- Boot ----------
  function init() {
    const params = new URLSearchParams(window.location.search);
    const urlView = params.get('view');
    if (urlView === 'station' || urlView === 'team') state.preferredView = urlView;
    const urlStation = params.get('station');
    if (urlStation && state.stations.some(s => s.id === urlStation)) {
      state.activeStationViewId = urlStation;
      state.benefitsTierPreview = getActiveStation().tier;
    }
    const urlMod = params.get('module');
    if (urlMod && DATA.modules.some(m => m.id === urlMod)) {
      activeModuleId = (state.preferredView === 'station' && getMod(urlMod).viewScope === 'team-only') ? 'resources' : urlMod;
    } else {
      activeModuleId = state.preferredView === 'station' ? 'benefits' : 'readiness';
    }

    const fromParam = params.get('from');
    if (fromParam === 'newsletter') {
      const st = getActiveStation();
      markStationRepoAccessed(st, 'Monthly newsletter link');
    }

    const stepPrev = () => {
      const vis = getVisibleModules();
      const idx = vis.findIndex(m => m.id === activeModuleId);
      if (idx > 0) setActiveModule(vis[idx - 1].id, true);
    };
    const stepNext = () => {
      const vis = getVisibleModules();
      const idx = vis.findIndex(m => m.id === activeModuleId);
      if (idx < vis.length - 1) setActiveModule(vis[idx + 1].id, true);
    };
    document.getElementById('mobPrevToolBtn')?.addEventListener('click', stepPrev);
    document.getElementById('mobNextToolBtn')?.addEventListener('click', stepNext);
    document.getElementById('mobOpenSheetBtn')?.addEventListener('click', openMobileToolSheet);
    document.getElementById('closeMobSheetBtn')?.addEventListener('click', closeMobileToolSheet);
    document.getElementById('mobToolSheet')?.addEventListener('click', e => { if (e.target.id === 'mobToolSheet') closeMobileToolSheet(); });

    const mobMoreBtn = document.getElementById('mobMoreMenuBtn');
    const mobMoreDrop = document.getElementById('mobMoreDropdown');
    if (mobMoreBtn && mobMoreDrop) {
      mobMoreBtn.addEventListener('click', e => {
        e.stopPropagation();
        const open = mobMoreDrop.hidden;
        mobMoreDrop.hidden = !open;
        mobMoreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      document.addEventListener('click', e => {
        if (!mobMoreDrop.hidden && !mobMoreDrop.contains(e.target) && e.target !== mobMoreBtn) {
          mobMoreDrop.hidden = true;
          mobMoreBtn.setAttribute('aria-expanded', 'false');
        }
      });
    }
    document.getElementById('mobCopyLinkBtn')?.addEventListener('click', () => {
      if (mobMoreDrop) mobMoreDrop.hidden = true;
      copyText(window.location.href, 'Direct link copied!');
    });
    document.getElementById('mobResetDemoBtn')?.addEventListener('click', () => {
      if (mobMoreDrop) mobMoreDrop.hidden = true;
      ENGINE.resetState();
      state = ENGINE.loadState(DEFAULT_STATE);
      renderAll();
      showToast('All example data reset');
    });

    document.getElementById('prevModuleBtn')?.addEventListener('click', () => {
      const vis = getVisibleModules();
      const idx = vis.findIndex(m => m.id === activeModuleId);
      if (idx > 0) setActiveModule(vis[idx - 1].id, true);
    });
    document.getElementById('nextModuleBtn')?.addEventListener('click', () => {
      const vis = getVisibleModules();
      const idx = vis.findIndex(m => m.id === activeModuleId);
      if (idx < vis.length - 1) setActiveModule(vis[idx + 1].id, true);
    });
    document.getElementById('copyDeepLinkBtn')?.addEventListener('click', () => copyText(window.location.href, 'Direct link copied!'));
    document.getElementById('resetDemoBtn')?.addEventListener('click', () => {
      ENGINE.resetState();
      state = ENGINE.loadState(DEFAULT_STATE);
      renderAll();
      showToast('All example data reset');
    });
    document.getElementById('openTourBtn')?.addEventListener('click', () => openTour(0));
    document.getElementById('closeTourBtn')?.addEventListener('click', closeTour);
    document.getElementById('skipTourBtn')?.addEventListener('click', closeTour);
    document.getElementById('tourNextBtn')?.addEventListener('click', () => {
      if (tourSlideIndex < TOUR_SLIDES.length - 1) { tourSlideIndex += 1; renderTourSlide(); } else closeTour();
    });
    document.getElementById('tourModal')?.addEventListener('click', e => { if (e.target.id === 'tourModal') closeTour(); });
    document.getElementById('closeGuideModalBtn')?.addEventListener('click', closeGuideModal);
    document.getElementById('doneGuideModalBtn')?.addEventListener('click', closeGuideModal);
    document.getElementById('guideModal')?.addEventListener('click', e => { if (e.target.id === 'guideModal') closeGuideModal(); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        const ms = document.getElementById('mobToolSheet'); if (ms && !ms.hidden) { closeMobileToolSheet(); return; }
        const tm = document.getElementById('tourModal');
        const gm = document.getElementById('guideModal');
        if (gm && !gm.hidden) closeGuideModal();
        else if (tm && !tm.hidden) closeTour();
      }
    });

    renderAll();

    if (fromParam === 'newsletter') {
      const g = DATA.repositoryItems.find(d => d.isGuidelines);
      if (g) openGuideModal(g, 'Opened directly from the Monthly Station Update email (no login required).');
    }

    const forceTour = params.get('tour') === '1';
    let seen = false;
    try { seen = localStorage.getItem(TOUR_KEY) === '1'; } catch (e) { seen = false; }
    if (forceTour || (!seen && fromParam !== 'newsletter')) {
      openTour(0);
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
