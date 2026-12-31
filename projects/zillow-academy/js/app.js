(function () {
  'use strict';
  const DATA = window.ZILLOW_ACADEMY_DATA; if (!DATA) return;
  const STORAGE_KEY = 'cgibsonlab_zillow_academy_v2';
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const clone = o => JSON.parse(JSON.stringify(o));

  function defaultState() {
    return {
      activeModule: 'drift-radar', viewMode: 'ops', selectedReleaseId: 'fub-homes-v24',
      simulatedReleases: [], selectedQaCourseId: 'FUB-204', qaPublishedBatch: false,
      selectedLedgerCourseId: 'FUB-204', healthFilter: 'all', pmBriefGenerated: false,
      agentTimeFilter: '5 min', agentProductFilter: 'All',
      courses: clone(DATA.courses), deadEndSearches: clone(DATA.deadEndSearches), tickets: clone(DATA.intakeTickets)
    };
  }
  let state = loadState();
  function loadState() {
    try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return Object.assign(defaultState(), JSON.parse(raw)); } catch { /* ignore */ }
    return defaultState();
  }
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ } }

  function computeFreshnessMetrics() {
    const courses = state.courses;
    let totalPoints = 0, maxPoints = courses.length * 100, needsUpdate = 0, staleCount = 0, qaBlocked = 0, totalMau = 0;
    courses.forEach(c => {
      totalMau += Number(c.mau || 0);
      const qaPass = Object.values(c.qa).every(Boolean);
      if (!qaPass) qaBlocked++;
      if (c.status === 'needs-update') needsUpdate++;
      if (c.daysSinceVerified > 90) staleCount++;
      let pts = 100;
      if (c.status === 'needs-update') pts -= 36;
      else if (c.status === 'qa-blocked') pts -= 58;
      else if (c.status === 'stale') pts -= 58;
      if (c.status !== 'qa-blocked' && !qaPass) pts -= 16;
      totalPoints += Math.max(0, pts);
    });
    return { freshnessPct: Math.round((totalPoints / maxPoints) * 100), totalCourses: courses.length, needsUpdate, staleCount, qaBlocked, totalMau, openTickets: state.tickets.filter(t => t.status !== 'Published').length };
  }

  function showToast(msg) {
    const t = document.getElementById('portalToast'); if (!t) return;
    t.textContent = msg; t.classList.add('is-visible');
    clearTimeout(showToast._timer); showToast._timer = setTimeout(() => t.classList.remove('is-visible'), 2800);
  }
  function copyText(text, label) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(label + ' copied to clipboard')).catch(() => showToast('Copy ready'));
    } else showToast('Copy ready');
  }
  function getActiveModObj() { return DATA.modules.find(m => m.id === state.activeModule) || DATA.modules[0]; }
  function syncUrl() {
    try {
      const u = new URL(window.location.href), mod = getActiveModObj();
      u.searchParams.set('module', state.activeModule);
      u.searchParams.set('view', mod.viewScope === 'both' ? state.viewMode : 'ops');
      window.history.replaceState({}, '', u.toString());
    } catch { /* ignore */ }
  }

  function renderPulseStrip() {
    const el = document.getElementById('livePulseStrip'); if (!el) return;
    const m = computeFreshnessMetrics();
    const freshCls = m.freshnessPct >= 90 ? 'is-good' : (m.freshnessPct <= 72 ? 'is-alert' : 'is-warn');
    el.innerHTML = `
      <div class="pulse-pill ${freshCls}"><div class="pulse-pill-lbl">Catalog Freshness</div><div class="pulse-pill-val">${m.freshnessPct}%</div><div class="pulse-pill-sub">${m.freshnessPct >= 90 ? 'Target 90%+ met' : 'Goal: 90%+ verified'}</div></div>
      <div class="pulse-pill ${m.needsUpdate > 0 ? 'is-alert' : 'is-good'}"><div class="pulse-pill-lbl">Needs Screenshot or Copy</div><div class="pulse-pill-val">${m.needsUpdate}</div><div class="pulse-pill-sub">${m.needsUpdate > 0 ? 'Product drift flagged' : 'No active drift'}</div></div>
      <div class="pulse-pill ${m.qaBlocked > 0 ? 'is-warn' : 'is-good'}"><div class="pulse-pill-lbl">QA Gate Blockers</div><div class="pulse-pill-val">${m.qaBlocked}</div><div class="pulse-pill-sub">${m.qaBlocked > 0 ? 'Caption or SCORM locked' : 'All checks passing'}</div></div>
      <div class="pulse-pill"><div class="pulse-pill-lbl">Active Agent MAU</div><div class="pulse-pill-val">${m.totalMau.toLocaleString()}</div><div class="pulse-pill-sub">${m.openTickets} open ops tickets</div></div>
    `;
  }

  function renderViewSwitcher() {
    const bar = document.getElementById('viewSwitcherBar'); if (!bar) return;
    const mod = getActiveModObj();
    if (mod.viewScope === 'both') {
      const isAgent = state.viewMode === 'agent';
      bar.className = 'view-switcher-bar ' + (isAgent ? 'is-station-mode' : '');
      bar.innerHTML = `
        <div class="view-toggle-group" role="group" aria-label="Switch audience view">
          <button type="button" class="view-toggle-btn ${!isAgent ? 'is-active' : ''}" data-view="team" id="switchOpsBtn">Learning Ops View</button>
          <button type="button" class="view-toggle-btn ${isAgent ? 'is-active' : ''}" data-view="station" id="switchAgentBtn">Agent View</button>
        </div>
        <div class="view-context-note">${isAgent ? '<strong>Agent View:</strong> Short 5 minute guides and product change notes without SCORM logs or internal queues.' : '<strong>Learning Ops View:</strong> Full view of product drift, failed searches, and SME review briefs.'}</div>
      `;
      document.getElementById('switchOpsBtn')?.addEventListener('click', () => { state.viewMode = 'ops'; saveState(); renderAll(); });
      document.getElementById('switchAgentBtn')?.addEventListener('click', () => { state.viewMode = 'agent'; saveState(); renderAll(); });
    } else {
      bar.className = 'view-switcher-bar is-team-only';
      bar.innerHTML = `<span class="badge badge-black">Learning Ops Only</span><div class="view-context-note">Tool ${esc(mod.number)} stays hidden from agents so they never wade through ticket queues, QA gates, MAU tables, or Rise 360 source ledgers.</div>`;
    }
  }

  function renderTabs() {
    const list = document.getElementById('moduleTabList'), sheetList = document.getElementById('mobSheetList');
    const mod = getActiveModObj(), effectiveView = mod.viewScope === 'both' ? state.viewMode : 'ops';
    const idx = DATA.modules.findIndex(m => m.id === mod.id);
    document.getElementById('tabRailCounter').textContent = `${effectiveView === 'agent' ? 'AGENT VIEW' : 'LEARNING OPS VIEW'} · ${idx + 1} OF ${DATA.modules.length} TOOLS`;
    document.getElementById('stageTitle').textContent = `${mod.number} · ${effectiveView === 'agent' ? mod.agentTitle : mod.opsTitle}`;
    document.getElementById('stageTechRule').textContent = effectiveView === 'agent' ? mod.agentSummary : mod.opsSummary;
    document.getElementById('mobPickerPos').textContent = `${mod.number}/0${DATA.modules.length}`;
    document.getElementById('mobPickerName').textContent = effectiveView === 'agent' ? mod.agentTitle : mod.opsTitle;
    [document.getElementById('prevModuleBtn'), document.getElementById('mobPrevToolBtn')].forEach(b => { if (b) b.disabled = idx <= 0; });
    [document.getElementById('nextModuleBtn'), document.getElementById('mobNextToolBtn')].forEach(b => { if (b) b.disabled = idx >= DATA.modules.length - 1; });

    if (list) {
      list.innerHTML = DATA.modules.map(m => {
        const lbl = (m.viewScope === 'both' && state.viewMode === 'agent') ? m.agentTitle : m.opsTitle;
        const dot = m.viewScope === 'both' ? '<span class="tab-scope-dot tab-scope-station">Dual</span>' : '<span class="tab-scope-dot tab-scope-team">Ops</span>';
        return `<button type="button" class="tab-btn" role="tab" aria-selected="${m.id === mod.id}" style="--tab-accent:${esc(m.accent)};" data-mod-id="${esc(m.id)}"><span class="tab-num">${esc(m.number)}</span><span>${esc(lbl)}</span>${dot}</button>`;
      }).join('');
      list.querySelectorAll('[data-mod-id]').forEach(b => b.addEventListener('click', () => switchModule(b.dataset.modId)));
    }
    if (sheetList) {
      sheetList.innerHTML = `<div class="mob-sheet-group-label">Tabs 01 &amp; 02 · Dual View</div>${DATA.modules.slice(0, 2).map(m => sheetItemHtml(m, mod.id)).join('')}<div class="mob-sheet-group-label">Tabs 03 to 06 · Learning Ops Only</div>${DATA.modules.slice(2).map(m => sheetItemHtml(m, mod.id)).join('')}`;
      sheetList.querySelectorAll('[data-mod-id]').forEach(b => b.addEventListener('click', () => { switchModule(b.dataset.modId); closeMobSheet(); }));
    }
  }
  function sheetItemHtml(m, activeId) {
    return `<button type="button" class="mob-sheet-item ${m.id === activeId ? 'is-active' : ''}" data-mod-id="${esc(m.id)}"><span class="mob-sheet-num">${esc(m.number)}</span><span class="mob-sheet-item-text"><strong>${esc(m.opsTitle)}</strong><span>${esc(m.tag)}</span></span></button>`;
  }
  function switchModule(id, forceView) { state.activeModule = id; if (forceView) state.viewMode = forceView; saveState(); syncUrl(); renderAll(); }
  function courseStatusBadge(c) {
    if (c.status === 'needs-update') return '<span class="badge badge-crimson">Needs Screenshot or Copy Update</span>';
    if (c.status === 'qa-blocked') return '<span class="badge badge-amber">QA Gate Locked (Missing Caption)</span>';
    if (c.status === 'stale') return '<span class="badge badge-amber">Stale (Over 90 Days)</span>';
    return '<span class="badge badge-green">Verified &amp; Current</span>';
  }
  function displayId(id) { return String(id).replace(/-/g, ' '); }

  function renderDriftRadar(stage) {
    const rel = DATA.releases.find(r => r.id === state.selectedReleaseId) || DATA.releases[0];
    const isSimulated = state.simulatedReleases.includes(rel.id);
    const affectedCourses = state.courses.filter(c => rel.affectedCourseIds.includes(c.id));

    if (state.viewMode === 'agent') {
      stage.innerHTML = `
        <div class="empathy-banner"><strong>What Changed Before Your Next Showing</strong>Short product updates so a moved button never surprises you mid tour.</div>
        <div class="filter-bar">${DATA.releases.map(r => `<button type="button" class="pill-toggle ${r.id === rel.id ? 'is-active' : ''}" data-rel-id="${esc(r.id)}">${esc(r.product)} &middot; ${esc(r.date.split('·')[0].trim())}</button>`).join('')}</div>
        <div class="card card-accent" style="--card-accent:var(--z-blue);">
          <span class="badge badge-blue">${esc(rel.product)} Update</span>
          <h3 style="margin-top:0.55rem; font-size:1.2rem;">${esc(rel.name)}</h3>
          <p style="color:var(--ink-muted); margin-top:0;">${esc(rel.summary)}</p>
          <ul style="padding-left:1.2rem; display:grid; gap:0.55rem; margin:0.9rem 0;">${rel.agentBullets.map(b => `<li>${esc(b)}</li>`).join('')}</ul>
          <div style="display:flex; gap:0.5rem; flex-wrap:wrap; margin-top:1rem;">
            <button type="button" class="btn btn-z-blue btn-sm" id="agentJumpFinderBtn">Open 5 Minute Guide Finder</button>
            <button type="button" class="btn btn-sm" id="agentFlagShotBtn">Flag an Outdated Screenshot</button>
          </div>
        </div>`;
      stage.querySelectorAll('[data-rel-id]').forEach(b => b.addEventListener('click', () => { state.selectedReleaseId = b.dataset.relId; saveState(); renderAll(); }));
      document.getElementById('agentJumpFinderBtn')?.addEventListener('click', () => switchModule('guide-finder', 'agent'));
      document.getElementById('agentFlagShotBtn')?.addEventListener('click', () => {
        state.tickets.unshift({ id: 'ZA ' + (422 + state.tickets.length), title: `Agent reported screenshot mismatch in ${rel.product} guide`, requester: 'Agent Feedback Button (Zillow Academy)', category: 'Product Change', priority: 'P2', slaDays: 3, ageDays: 0, status: 'New', courseId: rel.affectedCourseIds[0] });
        saveState(); renderPulseStrip(); showToast('Logged directly to Learning Ops Tool 03 Queue');
      });
      return;
    }

    const briefText = [
      `ZILLOW ACADEMY: SME PRODUCT DRIFT REVIEW BRIEF`,
      `Release: ${rel.name} (${rel.date})`,
      `Assigned SME: ${rel.smeOwner}`,
      `Impacted Modules (${affectedCourses.length}):`,
      ...affectedCourses.map(c => `* [${displayId(c.id)}] ${c.title} | Rise: ${c.riseId} | Vimeo: ${c.vimeoId} | Captions: ${c.captionFile}`),
      ``,
      `Action Needed (48 Hour Turnaround):`,
      `1. Confirm updated UI screenshots for the ${rel.product} flow.`,
      `2. Verify Vimeo .vtt captions and SCORM completion inside Tool 04 QA Gate before Docebo republish.`,
      `3. Keep the live module running until QA Gate unlocks so agents never hit a dead page.`
    ].join('\n');

    stage.innerHTML = `
      <div class="howto-strip"><strong>Try it:</strong> Click <strong>Simulate FUB Product Release</strong> below. Three courses flip to <em>Needs Screenshot or Copy Update</em> and draft an SME brief, then you can clear the caption blocker in Tool 04 to bring Freshness to 92%.</div>
      <div class="split-layout">
        <div>
          <div class="card" style="margin-bottom:1rem;">
            <h3>1. Pick an Incoming Product Release</h3>
            <div style="display:flex; flex-direction:column; gap:0.5rem; margin-top:0.65rem;">
              ${DATA.releases.map(r => {
                const simDone = state.simulatedReleases.includes(r.id);
                return `<button type="button" class="gate-option-btn ${r.id === rel.id ? 'is-active' : ''}" data-rel-id="${esc(r.id)}"><div class="gate-opt-head"><span class="gate-opt-cat">${esc(r.product)} &middot; ${esc(r.date)}</span><span class="badge ${simDone ? 'badge-crimson' : 'badge-neutral'}">${simDone ? 'Drift Flagged' : r.affectedCourseIds.length + ' Courses Mapped'}</span></div><div class="gate-opt-title">${esc(r.name)}</div></button>`;
              }).join('')}
            </div>
            <div style="display:flex; gap:0.55rem; flex-wrap:wrap; margin-top:0.95rem;">
              <button type="button" class="btn btn-z-blue" id="simulateReleaseBtn">${isSimulated ? 'Re Run Release Drift Check' : 'Simulate ' + esc(rel.product === 'Follow Up Boss' ? 'FUB' : rel.product) + ' Product Release'}</button>
              <button type="button" class="btn btn-z-deep" id="goToQaGateBtn">Fix Blocker in Tool 04 QA Gate</button>
            </div>
          </div>
          <div class="card">
            <h3>2. Impacted Zillow Academy Modules (${affectedCourses.length})</h3>
            <p style="font-size:0.86rem; color:var(--ink-muted); margin:0 0 0.75rem;">Every Rise 360 lesson, Vimeo clip, and screenshot tied to <strong>${esc(rel.name)}</strong>:</p>
            <div style="display:flex; flex-direction:column; gap:0.6rem;">
              ${affectedCourses.map(c => `<div class="mob-rec-card ${c.status === 'needs-update' ? 'is-urgent' : c.status === 'qa-blocked' ? 'is-warn' : 'is-ok'}"><div class="mob-rec-head"><strong>${esc(displayId(c.id))} &middot; ${esc(c.title)}</strong>${courseStatusBadge(c)}</div><div class="mob-rec-sub">Rise 360: <code>${esc(c.riseId)}</code> &middot; Vimeo: <code>${esc(c.vimeoId)}</code> &middot; Captions: <strong>${esc(c.captionFile)}</strong></div><div style="display:flex; gap:0.45rem; flex-wrap:wrap;"><button type="button" class="btn btn-sm btn-z-blue" data-open-qa="${esc(c.id)}">Open in Tool 04 QA Gate</button><button type="button" class="btn btn-sm" data-open-ledger="${esc(c.id)}">Inspect Source Ledger</button></div></div>`).join('')}
            </div>
          </div>
        </div>
        <div>
          <div class="card card-accent" style="--card-accent:var(--z-deep);">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.5rem;"><h3 style="margin:0;">SME Review Brief</h3><button type="button" class="btn btn-sm btn-dark" id="copySmeBriefBtn">Copy Brief</button></div>
            <p style="font-size:0.84rem; color:var(--ink-muted); margin:0 0 0.65rem;">Ready to drop into Slack or Asana so the SME only checks the screens that moved:</p>
            <pre class="code-preview" id="smeBriefBox">${esc(briefText)}</pre>
            ${isSimulated ? `<div class="alert-crimson" style="margin-bottom:0;"><strong>3 Modules Flipped to Needs Screenshot or Copy Update.</strong><br>Next: open <strong>Tool 04 (QA Gate)</strong>, clear the missing Vimeo caption blocker on <code>FUB 204</code>, and hit Publish to watch Catalog Freshness jump to <strong>92%</strong>.</div>` : `<div class="note-callout" style="margin-bottom:0;"><strong>Why Catch Drift Early</strong>Most teams only hear a course is stale weeks later when an agent leaves a frustrated comment. Linking release notes directly to Rise 360 IDs stops bad training on Day 1.</div>`}
          </div>
        </div>
      </div>`;

    stage.querySelectorAll('[data-rel-id]').forEach(b => b.addEventListener('click', () => { state.selectedReleaseId = b.dataset.relId; saveState(); renderAll(); }));
    document.getElementById('simulateReleaseBtn')?.addEventListener('click', () => {
      if (!state.simulatedReleases.includes(rel.id)) state.simulatedReleases.push(rel.id);
      state.courses.forEach(c => { if (rel.affectedCourseIds.includes(c.id)) { c.status = 'needs-update'; c.qa.screenshots = false; } });
      state.selectedQaCourseId = rel.affectedCourseIds.includes('FUB-204') ? 'FUB-204' : rel.affectedCourseIds[0];
      saveState(); renderAll();
      showToast(`Simulated ${rel.name}: ${rel.affectedCourseIds.length} modules flipped to Needs Update.`);
    });
    document.getElementById('goToQaGateBtn')?.addEventListener('click', () => { state.selectedQaCourseId = 'FUB-204'; switchModule('qa-gate', 'ops'); });
    document.getElementById('copySmeBriefBtn')?.addEventListener('click', () => copyText(briefText, 'SME Review Brief'));
    stage.querySelectorAll('[data-open-qa]').forEach(b => b.addEventListener('click', () => { state.selectedQaCourseId = b.dataset.openQa; switchModule('qa-gate', 'ops'); }));
    stage.querySelectorAll('[data-open-ledger]').forEach(b => b.addEventListener('click', () => { state.selectedLedgerCourseId = b.dataset.openLedger; switchModule('source-ledger', 'ops'); }));
  }

  function renderGuideFinder(stage) {
    if (state.viewMode === 'agent') {
      const products = ['All', 'Follow Up Boss', 'Zillow Pro', 'Listing Marketing', 'Zillow Preferred'], times = ['All', '3 min', '5 min', '10 min'];
      const filtered = state.courses.filter(c => {
        if (c.duplicateRisk) return false;
        const prodOk = state.agentProductFilter === 'All' || c.product === state.agentProductFilter;
        const mins = parseInt(c.duration, 10) || 5;
        const timeOk = state.agentTimeFilter === 'All' || (state.agentTimeFilter === '3 min' && mins <= 4) || (state.agentTimeFilter === '5 min' && mins <= 6) || (state.agentTimeFilter === '10 min');
        return prodOk && timeOk;
      });
      stage.innerHTML = `
        <div class="empathy-banner"><strong>&ldquo;I have 5 minutes between showings. Just show me the steps.&rdquo;</strong>Pick your tool and how much time you have. Every guide is captioned for mute viewing.</div>
        <div class="card" style="margin-bottom:1rem;"><div class="grid-2">
          <div><div class="field-group" style="margin-bottom:0.4rem;"><label>How much time do you have?</label></div><div class="filter-bar" style="margin-bottom:0;">${times.map(t => `<button type="button" class="pill-toggle ${state.agentTimeFilter === t ? 'is-active' : ''}" data-time="${esc(t)}">${esc(t === 'All' ? 'Any Length' : t)}</button>`).join('')}</div></div>
          <div><div class="field-group" style="margin-bottom:0.4rem;"><label>Which Zillow tool are you using?</label></div><div class="filter-bar" style="margin-bottom:0;">${products.map(p => `<button type="button" class="pill-toggle ${state.agentProductFilter === p ? 'is-active' : ''}" data-prod="${esc(p)}">${esc(p)}</button>`).join('')}</div></div>
        </div></div>
        <div class="grid-2" style="margin-bottom:1.15rem;">
          ${filtered.map(c => `<div class="card card-accent" style="--card-accent:var(--z-blue); display:flex; flex-direction:column; justify-content:space-between;"><div><div style="display:flex; justify-content:space-between; gap:0.5rem; margin-bottom:0.45rem; flex-wrap:wrap;"><span class="badge badge-blue">${esc(c.product)}</span><span class="badge badge-green">${esc(c.duration)}</span></div><h3>${esc(c.title)}</h3><p style="font-size:0.88rem; color:var(--ink-muted); margin:0 0 0.75rem;">${esc(c.agentSummary)}</p></div><div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;"><span style="font-size:0.78rem; color:var(--ink-soft);">Captions: ${c.qa.captions ? 'Ready for mute viewing' : 'Updating captions now'}</span><button type="button" class="btn btn-sm btn-z-blue" data-start-guide="${esc(c.title)}">Start Guide</button></div></div>`).join('')}
        </div>
        <div class="card card-muted"><h4>Missing what you looked for?</h4><p style="font-size:0.86rem; color:var(--ink-muted); margin:0 0 0.65rem;">Type it here. It lands straight in the Search Dead End Map inside Learning Ops View so the team can fix search tags fast.</p><form id="agentMissingForm" style="display:flex; gap:0.5rem; flex-wrap:wrap;"><input type="text" class="input" id="agentMissingInput" style="flex:1; min-width:220px;" placeholder="e.g. add second buyer email in Follow Up Boss"><button type="submit" class="btn btn-dark btn-sm">Send to Learning Ops</button></form></div>`;
      stage.querySelectorAll('[data-time]').forEach(b => b.addEventListener('click', () => { state.agentTimeFilter = b.dataset.time; saveState(); renderAll(); }));
      stage.querySelectorAll('[data-prod]').forEach(b => b.addEventListener('click', () => { state.agentProductFilter = b.dataset.prod; saveState(); renderAll(); }));
      stage.querySelectorAll('[data-start-guide]').forEach(b => b.addEventListener('click', () => showToast(`Opened quick guide: ${b.dataset.startGuide}`)));
      document.getElementById('agentMissingForm')?.addEventListener('submit', (e) => {
        e.preventDefault(); const inp = document.getElementById('agentMissingInput'); const q = (inp?.value || '').trim(); if (!q) return;
        state.deadEndSearches.unshift({ id: 'ds-' + Date.now(), query: q, searchesPerMonth: 1, zeroResultRate: 100, dropOffPoint: 'Submitted live from Agent 5 Minute Guide Finder', recommendedFix: 'Map everyday synonym tag in Docebo or publish a 2 minute card.', ticketCreated: false });
        saveState(); inp.value = ''; showToast('Logged. Switch to Learning Ops View to see your search at the top.');
      });
      return;
    }

    const totalDead = state.deadEndSearches.reduce((s, d) => s + d.searchesPerMonth, 0);
    stage.innerHTML = `
      <div class="howto-strip"><strong>Fix Findability First:</strong> Patch the exact phrases agents type that hit empty results. Switch to <strong>Agent View</strong> above to submit a missing search live.</div>
      <div class="grid-3" style="margin-bottom:1.1rem;">
        <div class="kpi-tile"><div class="kpi-label">Failed Agent Searches / Mo</div><div class="kpi-value">${totalDead.toLocaleString()}</div><div class="kpi-sub">Across top ${state.deadEndSearches.length} dead end queries</div></div>
        <div class="kpi-tile"><div class="kpi-label">Avg Empty Result Rate</div><div class="kpi-value">${Math.round(state.deadEndSearches.reduce((s, d) => s + d.zeroResultRate, 0) / state.deadEndSearches.length)}%</div><div class="kpi-sub">Fastest findability wins</div></div>
        <div class="kpi-tile"><div class="kpi-label">Fix Tickets Queued</div><div class="kpi-value">${state.deadEndSearches.filter(d => d.ticketCreated).length} / ${state.deadEndSearches.length}</div><div class="kpi-sub">Synced directly to Tool 03</div></div>
      </div>
      <div style="display:flex; flex-direction:column; gap:0.75rem;">
        ${state.deadEndSearches.map(d => `<div class="card"><div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap;"><div><span class="badge badge-crimson">${d.zeroResultRate}% Bounce Rate</span> <span class="badge badge-neutral">${d.searchesPerMonth.toLocaleString()} searches/mo</span><h3 style="margin:0.45rem 0 0.25rem;">&ldquo;${esc(d.query)}&rdquo;</h3><p style="font-size:0.86rem; color:var(--ink-muted); margin:0 0 0.35rem;"><strong>Where agents bounce:</strong> ${esc(d.dropOffPoint)}</p><p style="font-size:0.87rem; color:var(--z-deep); margin:0;"><strong>15 Minute Fix:</strong> ${esc(d.recommendedFix)}</p></div><div>${d.ticketCreated ? '<span class="badge badge-green">Queued in Tool 03</span>' : `<button type="button" class="btn btn-sm btn-z-blue" data-make-ticket="${esc(d.id)}">Create Fix Ticket</button>`}</div></div></div>`).join('')}
      </div>`;
    stage.querySelectorAll('[data-make-ticket]').forEach(btn => btn.addEventListener('click', () => {
      const item = state.deadEndSearches.find(d => d.id === btn.dataset.makeTicket); if (!item || item.ticketCreated) return;
      item.ticketCreated = true;
      state.tickets.unshift({ id: 'ZA ' + (422 + state.tickets.length), title: `Findability fix for "${item.query}" (${item.searchesPerMonth}/mo)`, requester: 'Search Dead End Map (Tool 02)', category: 'Product Change', priority: item.zeroResultRate >= 60 ? 'P1' : 'P2', slaDays: item.zeroResultRate >= 60 ? 2 : 5, ageDays: 0, status: 'Queued', courseId: 'FUB-204' });
      saveState(); renderAll(); showToast('Fix ticket added straight to Tool 03 Queue');
    }));
  }

  function renderIntakeQueue(stage) {
    const open = state.tickets.filter(t => t.status !== 'Published');
    const p1Count = open.filter(t => t.priority === 'P1').length;
    const avgSla = open.length ? (open.reduce((s, t) => s + t.slaDays, 0) / open.length).toFixed(1) : '0';
    stage.innerHTML = `
      <div class="grid-3" style="margin-bottom:1.1rem;">
        <div class="kpi-tile"><div class="kpi-label">Open Intake Queue</div><div class="kpi-value">${open.length}</div><div class="kpi-sub">${p1Count} P1 compliance or broken flow</div></div>
        <div class="kpi-tile"><div class="kpi-label">Target Avg Turnaround</div><div class="kpi-value">${avgSla} days</div><div class="kpi-sub">P1: 2d &middot; P2: 5d &middot; P3: 10d</div></div>
        <div class="kpi-tile"><div class="kpi-label">Queue Risk</div><div class="kpi-value">${p1Count >= 3 ? 'Elevated' : 'Healthy'}</div><div class="kpi-sub">Scored automatically by severity</div></div>
      </div>
      <div class="split-layout">
        <div class="card">
          <h3>Active Scored Queue</h3>
          <p style="font-size:0.85rem; color:var(--ink-muted); margin:0 0 0.85rem;">Click to move tickets from Queued to In QA to Published.</p>
          <div style="display:flex; flex-direction:column; gap:0.6rem;">
            ${state.tickets.map(t => `<div class="mob-rec-card ${t.priority === 'P1' ? 'is-urgent' : 'is-ok'}"><div class="mob-rec-head"><div class="mob-rec-title-row"><span class="badge ${t.priority === 'P1' ? 'badge-crimson' : t.priority === 'P2' ? 'badge-blue' : 'badge-neutral'}">${esc(t.priority)}</span><strong>${esc(t.id)}</strong><span class="mob-rec-pill-meta">${esc(t.category)}</span></div><span class="badge ${t.status === 'Published' ? 'badge-green' : 'badge-amber'}">${esc(t.status)}</span></div><div class="mob-rec-body">${esc(t.title)}</div><div class="mob-rec-sub">Requester: ${esc(t.requester)} &middot; SLA: ${t.slaDays}d &middot; Age: ${t.ageDays}d</div><div>${t.status !== 'Published' ? `<button type="button" class="btn btn-sm btn-z-blue" data-advance-ticket="${esc(t.id)}">Advance Status</button>` : '<span style="font-size:0.78rem; color:var(--green); font-weight:700;">Published</span>'}</div></div>`).join('')}
          </div>
        </div>
        <div class="card card-accent" style="--card-accent:var(--z-blue);">
          <h3>Log &amp; Score a New SME Request</h3>
          <p style="font-size:0.85rem; color:var(--ink-muted); margin:0 0 0.85rem;">Replaces random Friday Slack DMs with clear severity scoring and honest turnaround dates.</p>
          <form id="newTicketForm">
            <div class="field-group"><label for="tkTitle">What needs updating?</label><input type="text" id="tkTitle" class="input" required placeholder="e.g. Update Zillow Preferred handoff screenshot"></div>
            <div class="field-group"><label for="tkRequester">SME / Stakeholder Name</label><input type="text" id="tkRequester" class="input" required placeholder="e.g. Denise Alvarez (Agent Ops)"></div>
            <div class="field-group"><label for="tkCat">Impact Category (Sets SLA)</label><select id="tkCat" class="select"><option value="Compliance or Broken Flow">Compliance or Broken Flow (P1 · 2 Day SLA)</option><option value="Product Change" selected>Product Change / Stale Screenshot (P2 · 5 Day SLA)</option><option value="Copy Polish">Copy Polish / Minor Wording (P3 · 10 Day SLA)</option></select></div>
            <button type="submit" class="btn btn-z-blue" style="width:100%;">Score &amp; Add to Queue</button>
          </form>
        </div>
      </div>`;
    stage.querySelectorAll('[data-advance-ticket]').forEach(btn => btn.addEventListener('click', () => {
      const tk = state.tickets.find(x => x.id === btn.dataset.advanceTicket); if (!tk) return;
      tk.status = (tk.status === 'New' || tk.status === 'Queued') ? 'In QA' : 'Published';
      saveState(); renderAll(); showToast(`${tk.id} moved to ${tk.status}`);
    }));
    document.getElementById('newTicketForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const title = document.getElementById('tkTitle').value.trim(), requester = document.getElementById('tkRequester').value.trim(), category = document.getElementById('tkCat').value;
      if (!title) return;
      const priority = category.startsWith('Compliance') ? 'P1' : category.startsWith('Product') ? 'P2' : 'P3';
      const slaDays = priority === 'P1' ? 2 : priority === 'P2' ? 5 : 10;
      state.tickets.unshift({ id: 'ZA ' + (422 + state.tickets.length), title, requester, category, priority, slaDays, ageDays: 0, status: 'Queued', courseId: 'ZPO-102' });
      saveState(); renderAll(); showToast(`Scored as ${priority} (${slaDays} day SLA) and added to queue`);
    });
  }

  function renderQaGate(stage) {
    const course = state.courses.find(c => c.id === state.selectedQaCourseId) || state.courses[1];
    const checks = [
      { key: 'wcag', label: 'WCAG 2.1 AA Contrast & Alt Text Checked', desc: 'Readable contrast (4.5:1+), tidy heading outline, and real image alt text.' },
      { key: 'captions', label: 'Vimeo Closed Captions (.vtt) & Transcript Attached', desc: 'Required so agents watching on mute between showings catch every step.' },
      { key: 'scorm', label: 'Articulate Rise 360 SCORM Completion Trigger Tested', desc: 'Tested in Docebo sandbox so finishing the last block marks Completed on desktop and iOS.' },
      { key: 'links', label: 'All External & Help Center Links Return HTTP 200', desc: 'No broken Follow Up Boss, Zillow Pro, or policy URLs.' },
      { key: 'docebo', label: 'Docebo Audience & Branch Permissions Checked', desc: 'Visible to the right agent group without leaking internal ops drafts.' },
      { key: 'screenshots', label: 'Product Screenshots Match Latest Shipped UI', desc: 'Checked against current release notes including Homes Tab & Reporting v2.4.' }
    ];
    const passedCount = checks.filter(ch => course.qa[ch.key]).length, allPassed = passedCount === checks.length;
    const hasDrift = state.courses.some(c => c.status === 'needs-update');

    stage.innerHTML = `
      <div class="howto-strip"><strong>Locked Publish Gate:</strong> The <strong>Publish to Zillow Academy</strong> button stays locked until captions, SCORM completion, accessibility, and screenshots all pass. Clear the unchecked blockers on <code>${esc(displayId(course.id))}</code> below to unlock it.</div>
      <div class="filter-bar"><label for="qaCourseSelect" style="font-size:0.84rem; font-weight:800;">Inspect Module:</label><select id="qaCourseSelect" class="select" style="width:auto; min-width:300px;">${state.courses.map(c => `<option value="${esc(c.id)}" ${c.id === course.id ? 'selected' : ''}>${esc(displayId(c.id))}: ${esc(c.title)} (${c.status.replace('-', ' ')})</option>`).join('')}</select></div>
      <div class="gate-banner ${allPassed ? 'gate-unlocked' : 'gate-locked'}"><span>${allPassed ? `QA GATE UNLOCKED (${passedCount}/${checks.length} PASSED): READY TO PUBLISH TO ZILLOW ACADEMY` : `PUBLISH LOCKED (${passedCount}/${checks.length} PASSED): CLEAR MISSING CHECKS TO UNLOCK`}</span><span class="badge ${allPassed ? 'badge-green' : 'badge-crimson'}">${allPassed ? 'PASS' : 'BLOCKED'}</span></div>
      <div class="split-layout">
        <div class="card">
          <h3>Pre Publish QA Checklist for ${esc(displayId(course.id))}</h3>
          <p style="font-size:0.85rem; color:var(--ink-muted); margin:0 0 0.85rem;">Rise 360 Source: <code>${esc(course.riseId)}</code> &middot; Vimeo: <code>${esc(course.vimeoId)}</code></p>
          ${checks.map(ch => `<label class="check-row"><input type="checkbox" data-qa-key="${esc(ch.key)}" ${course.qa[ch.key] ? 'checked' : ''}><div><strong style="font-size:0.9rem; display:block;">${esc(ch.label)}</strong><span style="font-size:0.81rem; color:var(--ink-muted);">${esc(ch.desc)}</span></div></label>`).join('')}
          <div style="margin-top:1rem; display:flex; gap:0.55rem; flex-wrap:wrap; align-items:center;">
            <button type="button" class="btn btn-z-blue" id="publishCourseBtn" ${allPassed ? '' : 'disabled'}>${allPassed ? 'Publish Verified Update to Zillow Academy' : 'Locked: Clear Blockers Above'}</button>
            ${!allPassed ? `<button type="button" class="btn btn-sm" id="attachCaptionBtn">Attach Verified .vtt &amp; Updated Screenshots</button>` : ''}
          </div>
        </div>
        <div class="card card-muted">
          <h3>Live Publish Impact</h3>
          <p style="font-size:0.88rem; color:var(--ink-muted); margin:0 0 0.8rem;">Publishing <strong>${esc(displayId(course.id))}</strong> updates the Source Ledger, closes linked P1 QA tickets, and clears any active FUB release drift across the catalog.</p>
          <div class="kpi-tile" style="margin-bottom:0.75rem;"><div class="kpi-label">Current Catalog Freshness</div><div class="kpi-value">${computeFreshnessMetrics().freshnessPct}%</div><div class="kpi-sub">${hasDrift ? 'Active FUB drift batch waiting on QA sign off' : 'Target threshold: 90%+'}</div></div>
          <div class="note-callout" style="margin:0;"><strong>Why Lock the Button?</strong>Checklists in a Google Doc get skipped at 4:45 PM on a Friday. A locked publish gate protects both agents and Docebo reporting data.</div>
        </div>
      </div>`;

    document.getElementById('qaCourseSelect')?.addEventListener('change', (e) => { state.selectedQaCourseId = e.target.value; saveState(); renderAll(); });
    stage.querySelectorAll('[data-qa-key]').forEach(cb => cb.addEventListener('change', () => {
      course.qa[cb.dataset.qaKey] = cb.checked;
      if (cb.dataset.qaKey === 'captions' && cb.checked && course.captionFile.startsWith('MISSING')) course.captionFile = `${course.id.replace('-', '')}_en_US_verified.vtt`;
      saveState(); renderAll();
    }));
    document.getElementById('attachCaptionBtn')?.addEventListener('click', () => {
      Object.keys(course.qa).forEach(k => { course.qa[k] = true; });
      course.captionFile = `${course.id.replace('-', '')}_en_US_verified.vtt`;
      saveState(); renderAll(); showToast('Attached verified .vtt captions & screenshots. QA Gate UNLOCKED.');
    });
    document.getElementById('publishCourseBtn')?.addEventListener('click', () => {
      if (!allPassed) return;
      course.status = 'healthy'; course.daysSinceVerified = 0; course.captionFile = `${course.id.replace('-', '')}_en_US_verified.vtt`;
      course.revisions.unshift({ date: '2026.12.31', note: 'Passed 6 point WCAG, caption, and SCORM QA Gate and published to Docebo.' });
      if (course.id === 'FUB-204') {
        state.courses.forEach(c => { if (c.status === 'needs-update' || c.id === 'ZPR-109') { c.status = 'healthy'; c.daysSinceVerified = 0; Object.keys(c.qa).forEach(k => { c.qa[k] = true; }); } });
        state.tickets.forEach(t => { if (t.courseId === 'FUB-204' || t.courseId === 'ZPR-109') t.status = 'Published'; });
      }
      state.qaPublishedBatch = true; saveState(); renderAll();
      showToast(`Published to Zillow Academy. Catalog Freshness jumped to ${computeFreshnessMetrics().freshnessPct}%.`);
    });
  }

  function renderHealthPulse(stage) {
    const m = computeFreshnessMetrics();
    const list = state.courses.filter(c => {
      if (state.healthFilter === 'stale') return c.daysSinceVerified > 90 || c.duplicateRisk;
      if (state.healthFilter === 'needs-update') return c.status === 'needs-update' || c.status === 'qa-blocked';
      if (state.healthFilter === 'healthy') return c.status === 'healthy';
      return true;
    });
    const pmBrief = [
      `ZILLOW ACADEMY: PROGRAM MANAGER PRIORITIZATION BRIEF`,
      `Catalog Freshness: ${m.freshnessPct}% | Active MAU: ${m.totalMau.toLocaleString()} | Stale (Over 90d): ${m.staleCount}`,
      ``,
      `1. RETIRE OR MERGE DUPLICATE ASSET:`,
      `   * [LMK 205] Listing Marketing Legacy Video (2025): Only 340 MAU, 41% completion, 146 days stale, broken SCORM.`,
      `   * Recommendation: Redirect straight into LMK 110 (2,890 MAU) to clean up search results.`,
      ``,
      `2. HIGH TRAFFIC FRESHNESS PRIORITY:`,
      ...state.courses.filter(c => c.status !== 'healthy').map(c => `   * [${displayId(c.id)}] ${c.title} (${c.mau.toLocaleString()} MAU · Status: ${c.status.replace('-', ' ')})`),
      ``,
      `3. NEXT QUARTER TARGET: Hold 90%+ Catalog Freshness with under 48 hour release drift turnaround.`
    ].join('\n');

    stage.innerHTML = `
      <div class="filter-bar" style="justify-content:space-between;">
        <div class="filter-bar" style="margin:0;">${[['all', 'All Courses (8)'], ['needs-update', 'Needs Action'], ['stale', 'Stale (90d+) / Duplicate'], ['healthy', 'Verified Healthy']].map(([k, lbl]) => `<button type="button" class="pill-toggle ${state.healthFilter === k ? 'is-active' : ''}" data-hf="${k}">${lbl}</button>`).join('')}</div>
        <button type="button" class="btn btn-z-blue btn-sm" id="flagPmBriefBtn">Flag for Program Manager Prioritization</button>
      </div>
      <div class="table-wrap is-desktop-table" style="margin-bottom:1.1rem;"><table><thead><tr><th>Course</th><th>Product</th><th>Monthly Active Users</th><th>Completion</th><th>Last Verified</th><th>Health Status</th></tr></thead><tbody>
        ${list.map(c => `<tr><td><strong>${esc(displayId(c.id))}</strong> &middot; ${esc(c.title)}${c.duplicateRisk ? ' <span class="badge badge-crimson">Duplicate Asset</span>' : ''}</td><td>${esc(c.product)}</td><td style="font-family:var(--font-mono); font-weight:700;">${c.mau.toLocaleString()}</td><td>${c.completionRate}%</td><td>${c.daysSinceVerified === 0 ? 'Today' : c.daysSinceVerified + ' days ago'}</td><td>${courseStatusBadge(c)}</td></tr>`).join('')}
      </tbody></table></div>
      <div class="mob-card-list" style="margin-bottom:1.1rem;">
        ${list.map(c => `<div class="mob-rec-card ${c.status === 'healthy' ? 'is-ok' : 'is-warn'}"><div class="mob-rec-head"><strong>${esc(displayId(c.id))} &middot; ${esc(c.product)}</strong>${courseStatusBadge(c)}</div><div class="mob-rec-body">${esc(c.title)}</div><div class="mob-rec-sub">MAU: <strong>${c.mau.toLocaleString()}</strong> &middot; Completion: ${c.completionRate}% &middot; Verified: ${c.daysSinceVerified === 0 ? 'Today' : c.daysSinceVerified + 'd ago'}</div></div>`).join('')}
      </div>
      ${state.pmBriefGenerated ? `<div class="card card-accent" style="--card-accent:var(--z-deep);"><div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.5rem;"><h3 style="margin:0;">Program Manager Prioritization Brief</h3><button type="button" class="btn btn-sm btn-dark" id="copyPmBriefBtn">Copy Brief</button></div><pre class="code-preview">${esc(pmBrief)}</pre></div>` : ''}`;
    stage.querySelectorAll('[data-hf]').forEach(b => b.addEventListener('click', () => { state.healthFilter = b.dataset.hf; saveState(); renderAll(); }));
    document.getElementById('flagPmBriefBtn')?.addEventListener('click', () => { state.pmBriefGenerated = true; saveState(); renderAll(); showToast('Program Manager Prioritization Brief generated below'); });
    document.getElementById('copyPmBriefBtn')?.addEventListener('click', () => copyText(pmBrief, 'Program Manager Brief'));
  }

  function renderSourceLedger(stage) {
    const course = state.courses.find(c => c.id === state.selectedLedgerCourseId) || state.courses[0];
    const handoverText = [
      `ZILLOW ACADEMY: SME ROTATION & ASSET HANDOVER PACKET`,
      `Module: ${displayId(course.id)} (${course.title})`,
      `Current SME: ${course.sme}`,
      `Articulate Rise 360 Master: ${course.riseId}`,
      `Vimeo Video Asset: ${course.vimeoId}`,
      `Canva Thumbnail File: ${course.canvaThumb}`,
      `Closed Caption Track: ${course.captionFile}`,
      `Latest Revision: ${course.revisions[0] ? course.revisions[0].date + ': ' + course.revisions[0].note : 'None logged'}`,
      `Rule: Always edit the master Rise 360 ID above. Never duplicate it to a personal folder.`
    ].join('\n');

    stage.innerHTML = `
      <div class="howto-strip"><strong>SME Turnover Insurance:</strong> Every live Zillow Academy course links to its Articulate Rise 360 master, Vimeo clip, Canva thumbnail, and caption file so nobody plays detective when an SME changes roles.</div>
      <div class="split-layout">
        <div class="card"><h3>Published Asset Lineage (Click a Row)</h3><div style="display:flex; flex-direction:column; gap:0.5rem; margin-top:0.65rem;">${state.courses.map(c => `<button type="button" class="gate-option-btn ${c.id === course.id ? 'is-active' : ''}" data-ledger-id="${esc(c.id)}"><div class="gate-opt-head"><span class="gate-opt-cat">${esc(displayId(c.id))} &middot; ${esc(c.product)}</span><span class="badge ${c.sme.includes('Unassigned') ? 'badge-crimson' : 'badge-neutral'}">${esc(c.sme)}</span></div><div class="gate-opt-title">${esc(c.title)}</div></button>`).join('')}</div></div>
        <div class="card card-accent" style="--card-accent:var(--z-charcoal);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.55rem;"><h3 style="margin:0;">${esc(displayId(course.id))} Source Map</h3><button type="button" class="btn btn-sm btn-z-blue" id="copyHandoverBtn">Copy SME Handover Packet</button></div>
          <div style="display:grid; gap:0.45rem; font-size:0.88rem; margin-bottom:0.9rem;">
            <div><strong>Articulate Rise 360:</strong> <code>${esc(course.riseId)}</code></div>
            <div><strong>Vimeo Asset:</strong> <code>${esc(course.vimeoId)}</code></div>
            <div><strong>Canva Thumbnail:</strong> <code>${esc(course.canvaThumb)}</code></div>
            <div><strong>Caption File (.vtt):</strong> <code>${esc(course.captionFile)}</code></div>
            <div><strong>Assigned SME:</strong> ${esc(course.sme)}</div>
          </div>
          <h4>Revision Log</h4>
          <ul style="padding-left:1.15rem; margin:0.35rem 0 1rem; font-size:0.85rem; color:var(--ink-muted); display:grid; gap:0.35rem;">${course.revisions.map(r => `<li><strong>${esc(r.date)}:</strong> ${esc(r.note)}</li>`).join('')}</ul>
          <pre class="code-preview" style="max-height:200px;">${esc(handoverText)}</pre>
        </div>
      </div>`;
    stage.querySelectorAll('[data-ledger-id]').forEach(b => b.addEventListener('click', () => { state.selectedLedgerCourseId = b.dataset.ledgerId; saveState(); renderAll(); }));
    document.getElementById('copyHandoverBtn')?.addEventListener('click', () => copyText(handoverText, 'SME Handover Packet'));
  }

  function renderStage() {
    const stage = document.getElementById('portalStage'); if (!stage) return;
    if (state.activeModule === 'drift-radar') renderDriftRadar(stage);
    else if (state.activeModule === 'guide-finder') renderGuideFinder(stage);
    else if (state.activeModule === 'intake-queue') renderIntakeQueue(stage);
    else if (state.activeModule === 'qa-gate') renderQaGate(stage);
    else if (state.activeModule === 'health-pulse') renderHealthPulse(stage);
    else renderSourceLedger(stage);
  }
  function renderAll() { renderPulseStrip(); renderViewSwitcher(); renderTabs(); renderStage(); }

  const TOUR_STEPS = [
    { title: 'Step 1: Simulate a Follow Up Boss Release', html: '<p style="font-size:0.93rem;">In <strong>Tool 01</strong>, click <strong>Simulate FUB Product Release</strong>. Three Zillow Academy modules flip to <em>Needs Screenshot or Copy Update</em> and draft an SME review brief.</p>' },
    { title: 'Step 2: Unlock the QA Gate', html: '<p style="font-size:0.93rem;">Open <strong>Tool 04</strong>. The Publish button stays locked until the missing Vimeo caption file and screenshots are attached. Clear them, hit Publish, and watch <strong>Catalog Freshness jump from 78% to 92%</strong>.</p>' },
    { title: 'Step 3: Switch Views on Tabs 01 and 02', html: '<p style="font-size:0.93rem;">Agents only see short 5 minute guides and change notes. Tabs 03 to 06 keep intake queues, MAU tracking, and source ledgers strictly on the Learning Ops desk.</p>' }
  ];
  let tourIdx = 0;
  function openTour() { tourIdx = 0; renderTour(); document.getElementById('tourModal').hidden = false; }
  function closeTour() { document.getElementById('tourModal').hidden = true; }
  function renderTour() {
    const s = TOUR_STEPS[tourIdx];
    document.getElementById('tourKicker').textContent = `Step ${tourIdx + 1} of ${TOUR_STEPS.length}`;
    document.getElementById('tourTitle').textContent = s.title;
    document.getElementById('tourBody').innerHTML = s.html;
    document.getElementById('tourNextBtn').textContent = tourIdx === TOUR_STEPS.length - 1 ? 'Start Exploring' : 'Next';
  }
  function openMobSheet() { document.getElementById('mobToolSheet').hidden = false; document.getElementById('mobOpenSheetBtn')?.setAttribute('aria-expanded', 'true'); }
  function closeMobSheet() { document.getElementById('mobToolSheet').hidden = true; document.getElementById('mobOpenSheetBtn')?.setAttribute('aria-expanded', 'false'); }
  function stepModule(delta) { const idx = DATA.modules.findIndex(m => m.id === state.activeModule), next = idx + delta; if (next >= 0 && next < DATA.modules.length) switchModule(DATA.modules[next].id); }
  function resetDemo() { localStorage.removeItem(STORAGE_KEY); state = defaultState(); syncUrl(); renderAll(); showToast('Reset to baseline (78% Catalog Freshness)'); }

  function bindChrome() {
    document.getElementById('prevModuleBtn')?.addEventListener('click', () => stepModule(-1));
    document.getElementById('nextModuleBtn')?.addEventListener('click', () => stepModule(1));
    document.getElementById('mobPrevToolBtn')?.addEventListener('click', () => stepModule(-1));
    document.getElementById('mobNextToolBtn')?.addEventListener('click', () => stepModule(1));
    document.getElementById('mobOpenSheetBtn')?.addEventListener('click', openMobSheet);
    document.getElementById('closeMobSheetBtn')?.addEventListener('click', closeMobSheet);
    document.getElementById('mobToolSheet')?.addEventListener('click', (e) => { if (e.target.id === 'mobToolSheet') closeMobSheet(); });
    document.getElementById('openTourBtn')?.addEventListener('click', openTour);
    document.getElementById('closeTourBtn')?.addEventListener('click', closeTour);
    document.getElementById('skipTourBtn')?.addEventListener('click', closeTour);
    document.getElementById('tourNextBtn')?.addEventListener('click', () => { if (tourIdx < TOUR_STEPS.length - 1) { tourIdx++; renderTour(); } else closeTour(); });
    const doCopy = () => copyText(window.location.href, 'Direct Tool Link');
    document.getElementById('copyDeepLinkBtn')?.addEventListener('click', doCopy);
    document.getElementById('mobCopyLinkBtn')?.addEventListener('click', () => { doCopy(); document.getElementById('mobMoreDropdown').hidden = true; });
    document.getElementById('resetDemoBtn')?.addEventListener('click', resetDemo);
    document.getElementById('mobResetDemoBtn')?.addEventListener('click', () => { resetDemo(); document.getElementById('mobMoreDropdown').hidden = true; });
    const moreBtn = document.getElementById('mobMoreMenuBtn'), moreDrop = document.getElementById('mobMoreDropdown');
    moreBtn?.addEventListener('click', (e) => { e.stopPropagation(); const willOpen = moreDrop.hidden; moreDrop.hidden = !willOpen; moreBtn.setAttribute('aria-expanded', String(willOpen)); });
    document.addEventListener('click', () => { if (moreDrop && !moreDrop.hidden) { moreDrop.hidden = true; moreBtn?.setAttribute('aria-expanded', 'false'); } });
  }
  (function boot() {
    const params = new URLSearchParams(window.location.search);
    const modParam = params.get('module'), viewParam = params.get('view');
    if (modParam && DATA.modules.some(m => m.id === modParam)) state.activeModule = modParam;
    if (viewParam === 'agent' || viewParam === 'ops') state.viewMode = viewParam;
    bindChrome(); renderAll();
    if (params.get('tour') === '1') openTour();
  })();
})();
