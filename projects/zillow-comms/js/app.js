(function () {
  'use strict';
  const DATA = window.ZILLOW_COMMS_DATA; if (!DATA) return;
  const STORAGE_KEY = 'cgibsonlab_zillow_comms_v1';
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const clone = o => JSON.parse(JSON.stringify(o));

  function defaultState() {
    return {
      activeModule: 'decision-matrix', viewMode: 'desk', selectedCampaignId: 'ai-mode-launch',
      selectedKpis: ['pullThrough', 'aeoShare', 'reputationShift'], vanityWarning: '', vanityTrapActive: false,
      weights: { pullThrough: 45, tier1Aeo: 40, rawReach: 15 }, clips: clone(DATA.mediaClips), clipChannelFilter: 'All',
      selectedAeoId: 'q-2', reactive: { presetId: 'rx-ftc-policy', velocity: 88, exposure: 94, relevance: 90 },
      pulseToggles: { clips: true, search: true, social: true }
    };
  }
  let state = loadState();
  function loadState() { try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return Object.assign(defaultState(), JSON.parse(raw)); } catch { /* ignore */ } return defaultState(); }
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ } }
  function showToast(msg) { const t = document.getElementById('portalToast'); if (!t) return; t.textContent = msg; t.classList.add('is-visible'); clearTimeout(showToast._timer); showToast._timer = setTimeout(() => t.classList.remove('is-visible'), 2800); }
  function copyText(text, label) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => showToast(label + ' copied to clipboard ✓')).catch(() => showToast('Copy ready')); else showToast('Copy ready'); }
  function getActiveModObj() { return DATA.modules.find(m => m.id === state.activeModule) || DATA.modules[0]; }
  function syncUrl() { try { const u = new URL(window.location.href), mod = getActiveModObj(); u.searchParams.set('module', state.activeModule); u.searchParams.set('view', mod.viewScope === 'both' ? state.viewMode : 'desk'); window.history.replaceState({}, '', u.toString()); } catch { /* ignore */ } }

  function renderViewSwitcher() {
    const bar = document.getElementById('viewSwitcherBar'); if (!bar) return;
    const mod = getActiveModObj();
    if (mod.viewScope === 'both') {
      const isExec = state.viewMode === 'exec';
      bar.className = 'view-switcher-bar ' + (isExec ? 'is-station-mode' : '');
      bar.innerHTML = `<div class="view-toggle-group" role="group"><button type="button" class="view-toggle-btn ${!isExec ? 'is-active' : ''}" data-view="team" id="switchDeskBtn">Insights Desk View</button><button type="button" class="view-toggle-btn ${isExec ? 'is-active' : ''}" data-view="station" id="switchExecBtn">Executive / Channel Lead View</button></div><div class="view-context-note">${isExec ? '<strong>Executive View Active:</strong> Clean 1-page briefs and Scale / Adjust / Stop verdicts without raw scoring sliders or clip feeds.' : '<strong>Insights Desk View Active:</strong> Full control over KPI guardrails, vanity-metric locks, weighting sliders, and raw signal feeds.'}</div>`;
      document.getElementById('switchDeskBtn')?.addEventListener('click', () => { state.viewMode = 'desk'; saveState(); renderAll(); });
      document.getElementById('switchExecBtn')?.addEventListener('click', () => { state.viewMode = 'exec'; saveState(); renderAll(); });
    } else {
      bar.className = 'view-switcher-bar is-team-only';
      bar.innerHTML = `<span class="badge badge-black">Insights Desk Only &middot; Internal Analytics Layer</span><div class="view-context-note">Tool ${esc(mod.number)} stays on the Insights Desk so leadership receives synthesized decisions instead of raw clip dumps and triage math.</div>`;
    }
  }

  function renderTabs() {
    const list = document.getElementById('moduleTabList'), sheetList = document.getElementById('mobSheetList');
    const mod = getActiveModObj(), effectiveView = mod.viewScope === 'both' ? state.viewMode : 'desk';
    const idx = DATA.modules.findIndex(m => m.id === mod.id);
    document.getElementById('tabRailCounter').textContent = `${effectiveView === 'exec' ? 'EXECUTIVE VIEW' : 'INSIGHTS DESK VIEW'} · ${idx + 1} OF ${DATA.modules.length} TOOLS`;
    document.getElementById('stageTitle').textContent = `${mod.number} · ${effectiveView === 'exec' ? mod.execTitle : mod.opsTitle}`;
    document.getElementById('stageTechRule').textContent = effectiveView === 'exec' ? mod.execSummary : mod.opsSummary;
    document.getElementById('mobPickerPos').textContent = `${mod.number}/0${DATA.modules.length}`;
    document.getElementById('mobPickerName').textContent = effectiveView === 'exec' ? mod.execTitle : mod.opsTitle;
    [document.getElementById('prevModuleBtn'), document.getElementById('mobPrevToolBtn')].forEach(b => { if (b) b.disabled = idx <= 0; });
    [document.getElementById('nextModuleBtn'), document.getElementById('mobNextToolBtn')].forEach(b => { if (b) b.disabled = idx >= DATA.modules.length - 1; });

    if (list) {
      list.innerHTML = DATA.modules.map(m => {
        const lbl = (m.viewScope === 'both' && state.viewMode === 'exec') ? m.execTitle : m.opsTitle;
        const dot = m.viewScope === 'both' ? '<span class="tab-scope-dot tab-scope-station">Dual</span>' : '<span class="tab-scope-dot tab-scope-team">Desk</span>';
        return `<button type="button" class="tab-btn" role="tab" aria-selected="${m.id === mod.id}" style="--tab-accent:${esc(m.accent)};" data-mod-id="${esc(m.id)}"><span class="tab-num">${esc(m.number)}</span><span>${esc(lbl)}</span>${dot}</button>`;
      }).join('');
      list.querySelectorAll('[data-mod-id]').forEach(b => b.addEventListener('click', () => switchModule(b.dataset.modId)));
    }
    if (sheetList) {
      sheetList.innerHTML = `<div class="mob-sheet-group-label">Tabs 01–02 · Dual View</div>${DATA.modules.slice(0, 2).map(m => sheetItemHtml(m, mod.id)).join('')}<div class="mob-sheet-group-label">Tabs 03–06 · Insights Desk Only</div>${DATA.modules.slice(2).map(m => sheetItemHtml(m, mod.id)).join('')}`;
      sheetList.querySelectorAll('[data-mod-id]').forEach(b => b.addEventListener('click', () => { switchModule(b.dataset.modId); closeMobSheet(); }));
    }
  }
  function sheetItemHtml(m, activeId) { return `<button type="button" class="mob-sheet-item ${m.id === activeId ? 'is-active' : ''}" data-mod-id="${esc(m.id)}"><span class="mob-sheet-num">${esc(m.number)}</span><span class="mob-sheet-item-text"><strong>${esc(m.opsTitle)}</strong><span>${esc(m.tag)}</span></span></button>`; }
  function switchModule(id, forceView) { state.activeModule = id; if (forceView) state.viewMode = forceView; saveState(); syncUrl(); renderAll(); }

  function renderMeasurementPlan(stage) {
    const camp = DATA.campaigns.find(c => c.id === state.selectedCampaignId) || DATA.campaigns[0];
    const pickedObjs = state.selectedKpis.map(id => DATA.kpiCatalog.find(k => k.id === id)).filter(Boolean);
    const briefText = [`ZILLOW CORPORATE AFFAIRS — PRE-LAUNCH MEASUREMENT BRIEF`, `Campaign: ${camp.name}`, `Lead Team: ${camp.owner}`, `Business Goal: ${camp.goal}`, ``, `APPROVED OUTCOME KPIs (${pickedObjs.length}/3 — Vanity Metrics Explicitly Excluded):`, ...pickedObjs.map((k, i) => `${i + 1}. ${k.label} | Target: ${k.target}\n   Why it matters: ${k.why}`), ``, `EXPLICIT NON-GOALS (BLOCKED):`, `- Raw social impressions and total likes will NOT be reported as primary campaign success.`, `- Decision Cadence: 14-day post-launch Scale / Adjust / Stop review.`].join('\n');

    if (state.viewMode === 'exec') {
      stage.innerHTML = `<div class="empathy-banner"><strong>Executive View: 1-Page Launch Sign-Off Brief</strong>Clean alignment before launch day—no spreadsheets, just the business goal, 3 outcome KPIs, and explicit vanity-metric exclusions.</div><div class="filter-bar">${DATA.campaigns.map(c => `<button type="button" class="pill-toggle ${c.id === camp.id ? 'is-active' : ''}" data-camp="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div><div class="card card-accent" style="--card-accent:var(--z-blue);"><div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap;"><div><span class="badge badge-blue">Pre-Launch Sign-Off Ready</span><h3 style="margin:0.45rem 0 0.25rem; font-size:1.25rem;">${esc(camp.name)}</h3><p style="font-size:0.9rem; color:var(--ink-muted); margin:0 0 0.85rem;"><strong>Business Goal:</strong> ${esc(camp.goal)}</p></div><button type="button" class="btn btn-z-blue btn-sm" id="copyPlanBtn">Copy 1-Page Brief</button></div><div class="grid-3" style="margin-bottom:0.85rem;">${pickedObjs.map((k, i) => `<div class="kpi-tile"><div class="kpi-label">Outcome KPI 0${i + 1}</div><div style="font-weight:800; font-size:0.95rem; margin:0.25rem 0;">${esc(k.label)}</div><div class="kpi-sub"><strong>Target:</strong> ${esc(k.target)}</div></div>`).join('')}</div><div class="alert-green" style="margin-bottom:0;"><strong>Vanity-Metric Guardrail Active:</strong> Raw impressions and likes are excluded from executive scorecard weighting.</div></div>`;
      stage.querySelectorAll('[data-camp]').forEach(b => b.addEventListener('click', () => { const nextC = DATA.campaigns.find(c => c.id === b.dataset.camp); state.selectedCampaignId = nextC.id; state.selectedKpis = [...nextC.defaultKpis]; state.vanityWarning = ''; saveState(); renderAll(); }));
      document.getElementById('copyPlanBtn')?.addEventListener('click', () => copyText(briefText, 'Measurement Plan Brief'));
      return;
    }

    stage.innerHTML = `<div class="howto-strip"><strong>Force Clarity Before Launch:</strong> Pick a Zillow campaign and assign up to <strong>3 Outcome KPIs</strong>. Try clicking a blocked vanity metric below (like <em>Raw Social Impressions</em>) to see the built-in measurement guardrail fire.</div><div class="split-layout"><div class="card"><h3>1. Campaign &amp; Business Goal</h3><div class="filter-bar" style="margin-top:0.55rem;">${DATA.campaigns.map(c => `<button type="button" class="pill-toggle ${c.id === camp.id ? 'is-active' : ''}" data-camp="${esc(c.id)}">${esc(c.name)}</button>`).join('')}</div><p style="font-size:0.89rem; color:var(--ink-muted); margin:0 0 1rem;"><strong>Goal:</strong> ${esc(camp.goal)}</p><h3>2. Select 3 Outcome KPIs (${state.selectedKpis.length}/3 Selected)</h3>${state.vanityWarning ? `<div class="alert-crimson"><strong>Vanity Metric Blocked:</strong> ${esc(state.vanityWarning)}</div>` : ''}<div style="display:flex; flex-direction:column; gap:0.45rem; margin-top:0.5rem;">${DATA.kpiCatalog.map(k => { const checked = state.selectedKpis.includes(k.id), isVanity = k.type === 'vanity'; return `<button type="button" class="gate-option-btn ${checked ? 'is-active' : ''}" data-kpi-id="${esc(k.id)}" style="${isVanity ? 'border-style:dashed;' : ''}"><div class="gate-opt-head"><span class="gate-opt-cat">${isVanity ? 'Vanity Metric (Guardrail Blocked)' : 'Outcome Metric'}</span><span class="badge ${isVanity ? 'badge-crimson' : (checked ? 'badge-green' : 'badge-neutral')}">${isVanity ? 'Blocked' : (checked ? 'Selected ✓' : 'Select')}</span></div><div class="gate-opt-title">${esc(k.label)}</div><div style="font-size:0.81rem; color:var(--ink-muted);">${esc(k.why)}</div></button>`; }).join('')}</div></div><div class="card card-accent" style="--card-accent:var(--z-deep);"><div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.55rem;"><h3 style="margin:0;">1-Page Pre-Launch Brief</h3><button type="button" class="btn btn-sm btn-z-blue" id="copyPlanBtn">Copy Brief</button></div><pre class="code-preview">${esc(briefText)}</pre><div class="note-callout" style="margin-bottom:0;"><strong>Switch to Executive View Above</strong>Show channel leads the clean 1-page sign-off card while keeping KPI rules here on the Insights Desk.</div></div></div>`;
    stage.querySelectorAll('[data-camp]').forEach(b => b.addEventListener('click', () => { const nextC = DATA.campaigns.find(c => c.id === b.dataset.camp); state.selectedCampaignId = nextC.id; state.selectedKpis = [...nextC.defaultKpis]; state.vanityWarning = ''; saveState(); renderAll(); }));
    stage.querySelectorAll('[data-kpi-id]').forEach(b => b.addEventListener('click', () => {
      const k = DATA.kpiCatalog.find(x => x.id === b.dataset.kpiId); if (!k) return;
      if (k.type === 'vanity') { state.vanityWarning = k.why; saveState(); renderAll(); showToast('Blocked pure vanity metric — choose an outcome KPI instead!'); return; }
      state.vanityWarning = '';
      if (state.selectedKpis.includes(k.id)) { if (state.selectedKpis.length > 1) state.selectedKpis = state.selectedKpis.filter(x => x !== k.id); }
      else { if (state.selectedKpis.length >= 3) state.selectedKpis.shift(); state.selectedKpis.push(k.id); }
      saveState(); renderAll();
    }));
    document.getElementById('copyPlanBtn')?.addEventListener('click', () => copyText(briefText, 'Measurement Brief'));
  }

  function scoreInitiative(item) {
    const w = state.weights, sum = (w.pullThrough + w.tier1Aeo + w.rawReach) || 100;
    const tierAeoComposite = Math.min(100, item.tier1Pickup * 0.7 + item.aeoDelta * 2.2);
    const impact = Math.round((item.pullThrough * (w.pullThrough / sum)) + (tierAeoComposite * (w.tier1Aeo / sum)) + (item.rawReachScore * (w.rawReach / sum)));
    let call = 'STOP', callLabel = 'STOP / Reallocate', badgeCls = 'badge-crimson';
    if (impact >= 62) { call = 'SCALE'; callLabel = 'SCALE Investment'; badgeCls = 'badge-green'; }
    else if (impact >= 28 || item.rawReachScore >= 75) { call = 'ADJUST'; callLabel = item.id === 'init-viral-social' ? 'ADJUST (Reframe Social Hook)' : 'ADJUST & Test'; badgeCls = 'badge-amber'; }
    return { impact, call, callLabel, badgeCls };
  }

  function renderDecisionMatrix(stage) {
    const scored = DATA.matrixInitiatives.map(it => ({ ...it, ...scoreInitiative(it) })).sort((a, b) => b.impact - a.impact);
    const isExec = state.viewMode === 'exec';
    const researchItem = scored.find(x => x.id === 'init-research'), viralItem = scored.find(x => x.id === 'init-viral-social');

    stage.innerHTML = `
      <div class="card card-accent" style="--card-accent:var(--z-blue); margin-bottom:1.1rem; background:var(--z-ice);">
        <div style="display:flex; justify-content:space-between; align-items:center; gap:0.85rem; flex-wrap:wrap;">
          <div style="max-width:66ch;"><span class="eyebrow-pill">30-Second &ldquo;Aha&rdquo; Interaction</span><h3 style="margin:0.35rem 0 0.2rem;">Run the Vanity Trap Demo</h3><p style="font-size:0.88rem; color:var(--ink-muted); margin:0;">Compare a <strong>1.4M-impression</strong> viral social thread (4% pull-through) side-by-side against a <strong>42K-read</strong> housing-research release (76% Tier-1 pickup, +15% AEO share).</p></div>
          <button type="button" class="btn btn-z-blue" id="runVanityTrapBtn">${state.vanityTrapActive ? 'Vanity Trap Active ✓ (Reset Weights)' : 'Run the Vanity Trap Demo →'}</button>
        </div>
        ${state.vanityTrapActive ? `<div class="grid-2" style="margin-top:0.95rem;"><div class="card" style="border-left:5px solid var(--green);"><div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.35rem;"><strong>Housing-Research Release</strong><span class="badge badge-green">SCALE THE RESEARCH (Score ${researchItem.impact})</span></div><div style="font-size:0.86rem; color:var(--ink-muted);"><strong>42K reads</strong> &middot; <strong>76% Tier-1 journalist pickup</strong> &middot; <strong>+15% AEO citation share</strong>.<br>Verdict: Reallocate agency &amp; research hours here—compounds trust and AI visibility for months.</div></div><div class="card" style="border-left:5px solid var(--amber);"><div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.35rem;"><strong>Viral Social Thread</strong><span class="badge badge-amber">REFRAME THE SOCIAL HOOK (Score ${viralItem.impact})</span></div><div style="font-size:0.86rem; color:var(--ink-muted);"><strong>1.4M impressions</strong> &middot; Only <strong>4% message pull-through</strong> &middot; <strong>0% AEO lift</strong>.<br>Verdict: Classic Vanity Trap. Keep it lightweight, or anchor the hook to a real Zillow affordability insight.</div></div></div>` : ''}
      </div>
      ${!isExec ? `<div class="card" style="margin-bottom:1.1rem;"><h3>Insights Desk Scoring Weights (Live Recalculation)</h3><p style="font-size:0.84rem; color:var(--ink-muted); margin:0 0 0.8rem;">Notice how raising <em>Raw Impressions Weight</em> lets vanity campaigns look artificially strong—while weighting <em>Message Pull-Through + Tier-1/AEO</em> surfaces real impact.</p><div class="grid-3"><div class="range-row"><div class="range-head"><span>Message Pull-Through</span><span class="range-val">${state.weights.pullThrough}%</span></div><input type="range" class="z-range" id="wPull" min="0" max="80" value="${state.weights.pullThrough}"></div><div class="range-row"><div class="range-head"><span>Tier-1 Pickup + AEO Share</span><span class="range-val">${state.weights.tier1Aeo}%</span></div><input type="range" class="z-range" id="wAeo" min="0" max="80" value="${state.weights.tier1Aeo}"></div><div class="range-row"><div class="range-head"><span>Raw Impressions / Reach</span><span class="range-val">${state.weights.rawReach}%</span></div><input type="range" class="z-range" id="wReach" min="0" max="80" value="${state.weights.rawReach}"></div></div></div>` : ''}
      <div style="display:flex; flex-direction:column; gap:0.7rem;">
        ${scored.map(it => `<div class="card" style="border-left:5px solid ${it.call === 'SCALE' ? 'var(--green)' : it.call === 'ADJUST' ? 'var(--amber)' : 'var(--crimson)'};"><div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.75rem; flex-wrap:wrap;"><div><div style="display:flex; align-items:center; gap:0.45rem; flex-wrap:wrap; margin-bottom:0.3rem;"><span class="badge ${it.badgeCls}">${esc(it.callLabel)}</span><span class="badge badge-neutral">${esc(it.channel)}</span><span style="font-family:var(--font-mono); font-size:0.78rem; color:var(--ink-soft);">Volume: ${esc(it.volumeLabel)}</span></div><h3 style="margin:0 0 0.25rem;">${esc(it.name)}</h3><p style="font-size:0.86rem; color:var(--ink-muted); margin:0;">${esc(it.note)}</p></div><div style="text-align:right; min-width:110px;"><div style="font-size:0.7rem; text-transform:uppercase; font-weight:800; color:var(--ink-soft);">Impact Score</div><div style="font-family:var(--font-mono); font-size:1.55rem; font-weight:800; color:var(--z-charcoal);">${it.impact}/100</div><div style="font-size:0.76rem; color:var(--ink-muted);">Pull-Through: ${it.pullThrough}%</div></div></div></div>`).join('')}
      </div>`;

    document.getElementById('runVanityTrapBtn')?.addEventListener('click', () => { state.vanityTrapActive = true; state.weights = { pullThrough: 50, tier1Aeo: 45, rawReach: 5 }; saveState(); renderAll(); showToast('Vanity Trap exposed: Scale Research (42K reads) · Reframe Viral Social (1.4M impressions) ✓'); });
    ['wPull', 'wAeo', 'wReach'].forEach(id => document.getElementById(id)?.addEventListener('input', (e) => {
      const val = Number(e.target.value);
      if (id === 'wPull') state.weights.pullThrough = val; if (id === 'wAeo') state.weights.tier1Aeo = val; if (id === 'wReach') state.weights.rawReach = val;
      saveState(); renderAll();
    }));
  }

  function renderSignalScorer(stage) {
    const channels = ['All', 'Earned Media', 'Social', 'Trade / Policy', 'Events + Trade'];
    const list = state.clips.filter(c => state.clipChannelFilter === 'All' || c.channel === state.clipChannelFilter);
    const computeClipScore = c => Math.max(0, Math.round(c.tierScore * 0.4 + c.pullThrough * 0.6 - c.riskPenalty));
    const avgComposite = list.length ? Math.round(list.reduce((s, c) => s + computeClipScore(c), 0) / list.length) : 0;

    stage.innerHTML = `
      <div class="grid-3" style="margin-bottom:1.1rem;">
        <div class="kpi-tile"><div class="kpi-label">Composite Signal Score</div><div class="kpi-value">${avgComposite}/100</div><div class="kpi-sub">Weighted by Tier + Pull-Through − Risk</div></div>
        <div class="kpi-tile"><div class="kpi-label">Avg Narrative Pull-Through</div><div class="kpi-value">${list.length ? Math.round(list.reduce((s, c) => s + c.pullThrough, 0) / list.length) : 0}%</div><div class="kpi-sub">Core themes repeated accurately</div></div>
        <div class="kpi-tile"><div class="kpi-label">Reputation Risk Flags</div><div class="kpi-value">${list.filter(c => c.risk !== 'Low').length}</div><div class="kpi-sub">Items needing Policy/PR review</div></div>
      </div>
      <div class="filter-bar">${channels.map(ch => `<button type="button" class="pill-toggle ${state.clipChannelFilter === ch ? 'is-active' : ''}" data-ch="${esc(ch)}">${esc(ch)}</button>`).join('')}</div>
      <div class="split-layout">
        <div style="display:flex; flex-direction:column; gap:0.65rem;">
          ${list.map(c => { const sc = computeClipScore(c); return `<div class="card"><div style="display:flex; justify-content:space-between; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.35rem;"><div style="display:flex; gap:0.4rem; flex-wrap:wrap;"><span class="badge badge-blue">${esc(c.tier)}</span><span class="badge badge-neutral">${esc(c.narrative)}</span><span class="badge ${c.risk === 'Low' ? 'badge-green' : 'badge-crimson'}">Risk: ${esc(c.risk)}</span></div><strong style="font-family:var(--font-mono);">Score: ${sc}/100</strong></div><h4 style="margin:0.2rem 0 0.25rem;">${esc(c.title)}</h4><p style="font-size:0.85rem; color:var(--ink-muted); margin:0 0 0.45rem;">${esc(c.summary)}</p><div class="bar-row" style="margin:0;"><div class="bar-row-head"><span>Message Pull-Through</span><span>${c.pullThrough}%</span></div><div class="bar-track"><div class="bar-fill ${c.pullThrough >= 60 ? 'bar-fill-green' : c.pullThrough >= 25 ? 'bar-fill-amber' : 'bar-fill-crimson'}" style="width:${c.pullThrough}%"></div></div></div></div>`; }).join('')}
        </div>
        <div class="card card-accent" style="--card-accent:var(--z-blue);">
          <h3>Score a New Coverage Clip</h3>
          <form id="newClipForm" style="margin-top:0.65rem;">
            <div class="field-group"><label for="clTitle">Headline / Thread Summary</label><input type="text" id="clTitle" class="input" required placeholder="e.g., Bloomberg cites Zillow Q3 rental affordability data"></div>
            <div class="field-group"><label for="clTier">Outlet Tier</label><select id="clTier" class="select"><option value="Tier 1|95">Tier 1 National / Major Broadcast (95)</option><option value="Tier 1 Trade|88">Tier 1 Housing / Tech Trade (88)</option><option value="Tier 2 Local|74">Local Metro Press / Substack (74)</option><option value="Viral Social|45">Viral Social Creator (45)</option></select></div>
            <div class="range-row"><div class="range-head"><span>Narrative Pull-Through</span><span class="range-val" id="clPullVal">70%</span></div><input type="range" class="z-range" id="clPull" min="0" max="100" value="70"></div>
            <div class="field-group"><label for="clRisk">Reputation Risk</label><select id="clRisk" class="select"><option value="Low|0">Low (0 penalty)</option><option value="Elevated|25">Elevated (−25 pts)</option><option value="High|45">High (−45 pts)</option></select></div>
            <button type="submit" class="btn btn-z-blue" style="width:100%;">Add &amp; Score Clip</button>
          </form>
        </div>
      </div>`;
    stage.querySelectorAll('[data-ch]').forEach(b => b.addEventListener('click', () => { state.clipChannelFilter = b.dataset.ch; saveState(); renderAll(); }));
    document.getElementById('clPull')?.addEventListener('input', (e) => { document.getElementById('clPullVal').textContent = e.target.value + '%'; });
    document.getElementById('newClipForm')?.addEventListener('submit', (e) => {
      e.preventDefault(); const title = document.getElementById('clTitle').value.trim(); if (!title) return;
      const [tier, tierScore] = document.getElementById('clTier').value.split('|'), pullThrough = Number(document.getElementById('clPull').value), [risk, riskPenalty] = document.getElementById('clRisk').value.split('|');
      state.clips.unshift({ id: 'cl-' + Date.now(), title, source: 'Manual Desk Entry', channel: tier.includes('Social') ? 'Social' : 'Earned Media', tier, tierScore: Number(tierScore), narrative: 'Housing Access / AI Search', pullThrough, risk, riskPenalty: Number(riskPenalty), summary: 'Scored live in Insights Desk Signal Scorer.' });
      saveState(); renderAll(); showToast('Clip scored and added to live signal stream ✓');
    });
  }

  function renderAeoTracker(stage) {
    const cur = DATA.aeoQueries.find(q => q.id === state.selectedAeoId) || DATA.aeoQueries[1];
    const brief = [`ZILLOW CORPORATE AFFAIRS — SEO / AEO / GEO NARRATIVE ACTION BRIEF`, `Core Query: "${cur.query}"`, `Google Search (SEO): ${cur.seoRank}`, `AI Answer Engine Citation Share (AEO/GEO): ${cur.aeoShare}% (${cur.status})`, `Currently Dominating AI Answers: ${cur.dominantVoice}`, ``, `DIAGNOSIS: ${cur.gapNote}`, `RECOMMENDED FIX: ${cur.actionBrief}`].join('\n');
    stage.innerHTML = `<div class="howto-strip"><strong>Modern Search Visibility:</strong> Ranking #2 in Google doesn&rsquo;t protect the narrative if ChatGPT, Perplexity, and Google AI Overviews quote an outdated 2024 Reddit thread. Click any core housing query to inspect the SEO vs. AEO/GEO gap.</div><div class="split-layout"><div style="display:flex; flex-direction:column; gap:0.6rem;">${DATA.aeoQueries.map(q => `<button type="button" class="gate-option-btn ${q.id === cur.id ? 'is-active' : ''}" data-aeo-id="${esc(q.id)}"><div class="gate-opt-head"><span class="gate-opt-cat">SEO: ${esc(q.seoRank)}</span><span class="badge ${q.status === 'Leading' ? 'badge-green' : q.status === 'At Risk' ? 'badge-crimson' : 'badge-amber'}">AEO Share: ${q.aeoShare}% &middot; ${esc(q.status)}</span></div><div class="gate-opt-title">&ldquo;${esc(q.query)}&rdquo;</div><div class="bar-track" style="height:8px; margin-top:0.25rem;"><div class="bar-fill ${q.aeoShare >= 60 ? 'bar-fill-green' : q.aeoShare >= 40 ? 'bar-fill-amber' : 'bar-fill-crimson'}" style="width:${q.aeoShare}%"></div></div></button>`).join('')}</div><div class="card card-accent" style="--card-accent:var(--z-blue);"><div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.5rem;"><span class="badge ${cur.status === 'Leading' ? 'badge-green' : cur.status === 'At Risk' ? 'badge-crimson' : 'badge-amber'}">${esc(cur.status)}</span><button type="button" class="btn btn-sm btn-z-blue" id="copyAeoBriefBtn">Copy Action Brief</button></div><h3 style="margin-bottom:0.35rem;">&ldquo;${esc(cur.query)}&rdquo;</h3><div class="grid-2" style="margin:0.75rem 0;"><div class="kpi-tile"><div class="kpi-label">Google Search (SEO)</div><div style="font-weight:800; font-size:0.98rem; margin-top:0.2rem;">${esc(cur.seoRank)}</div></div><div class="kpi-tile"><div class="kpi-label">AI Answer Share (AEO/GEO)</div><div class="kpi-value" style="font-size:1.35rem;">${cur.aeoShare}%</div></div></div><p style="font-size:0.88rem; margin:0 0 0.55rem;"><strong>Who Dominates AI Answers Today:</strong> ${esc(cur.dominantVoice)}</p><p style="font-size:0.88rem; color:var(--ink-muted); margin:0 0 0.85rem;">${esc(cur.gapNote)}</p><pre class="code-preview">${esc(brief)}</pre></div></div>`;
    stage.querySelectorAll('[data-aeo-id]').forEach(b => b.addEventListener('click', () => { state.selectedAeoId = b.dataset.aeoId; saveState(); renderAll(); }));
    document.getElementById('copyAeoBriefBtn')?.addEventListener('click', () => copyText(brief, 'AEO/GEO Action Brief'));
  }

  function renderReactiveTriage(stage) {
    const rx = state.reactive, score = Math.round(rx.velocity * 0.3 + rx.exposure * 0.45 + rx.relevance * 0.25);
    let call = 'MONITOR', callTitle = 'Monitor Only (Do Not Amplify)', callCls = 'alert-green', callSteps = 'Track mentions for 24 hours. Replying publicly would give a low-exposure chatter thread unnecessary oxygen.';
    if (rx.exposure >= 75 || score >= 76) { call = 'ALIGN'; callTitle = 'Cross-Functional Alignment (PR + Policy + Social)'; callCls = 'alert-crimson'; callSteps = 'Convene 15-minute alignment across Corporate Affairs, Public Policy, Legal, and Social. Pause scheduled brand posts until holding statement clears.'; }
    else if (score >= 52 || rx.exposure >= 48) { call = 'STATEMENT'; callTitle = 'Targeted Statement / Fact-Check Explainer'; callCls = 'alert-amber'; callSteps = 'Issue a calm, plain-English spokesperson note or link to verified Zillow Research / Zestimate FAQ—avoid defensive tone.'; }
    const activePreset = DATA.reactivePresets.find(p => p.id === rx.presetId);
    const alertText = [`CORPORATE AFFAIRS — REACTIVE TRIAGE ALERT`, `Moment: ${activePreset ? activePreset.name : 'Custom Breaking Signal'}`, `Triage Score: ${score}/100 (Velocity ${rx.velocity} · Reputation Exposure ${rx.exposure} · Relevance ${rx.relevance})`, `RECOMMENDATION: ${callTitle.toUpperCase()}`, `Next Step: ${callSteps}`].join('\n');

    stage.innerHTML = `<div class="filter-bar">${DATA.reactivePresets.map(p => `<button type="button" class="pill-toggle ${rx.presetId === p.id ? 'is-active' : ''}" data-rx-preset="${esc(p.id)}">${esc(p.name.slice(0, 38))}...</button>`).join('')}</div><div class="split-layout"><div class="card"><h3>Score the Breaking Signal</h3>${activePreset ? `<p style="font-size:0.86rem; color:var(--ink-muted); margin:0 0 0.85rem;">${esc(activePreset.context)}</p>` : ''}<div class="range-row"><div class="range-head"><span>1. Spread Velocity (Press + Social Speed)</span><span class="range-val">${rx.velocity}/100</span></div><input type="range" class="z-range" id="rxVel" min="0" max="100" value="${rx.velocity}"></div><div class="range-row"><div class="range-head"><span>2. Reputation / Policy Exposure</span><span class="range-val">${rx.exposure}/100</span></div><input type="range" class="z-range" id="rxExp" min="0" max="100" value="${rx.exposure}"></div><div class="range-row"><div class="range-head"><span>3. Core Audience Relevance (Buyers, Agents, Lawmakers)</span><span class="range-val">${rx.relevance}/100</span></div><input type="range" class="z-range" id="rxRel" min="0" max="100" value="${rx.relevance}"></div></div><div class="card card-accent" style="--card-accent:${call === 'ALIGN' ? 'var(--crimson)' : call === 'STATEMENT' ? 'var(--amber)' : 'var(--green)'};"><div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.5rem;"><span class="badge ${call === 'ALIGN' ? 'badge-crimson' : call === 'STATEMENT' ? 'badge-amber' : 'badge-green'}">Score: ${score}/100</span><button type="button" class="btn btn-sm btn-dark" id="copyRxBtn">Copy Escalation Note</button></div><div class="${callCls}" style="margin-top:0.25rem;"><strong>Recommendation: ${esc(callTitle)}</strong><br>${esc(callSteps)}</div><pre class="code-preview">${esc(alertText)}</pre></div></div>`;
    stage.querySelectorAll('[data-rx-preset]').forEach(b => b.addEventListener('click', () => { const p = DATA.reactivePresets.find(x => x.id === b.dataset.rxPreset); if (!p) return; state.reactive = { presetId: p.id, velocity: p.velocity, exposure: p.exposure, relevance: p.relevance }; saveState(); renderAll(); }));
    ['rxVel', 'rxExp', 'rxRel'].forEach(id => document.getElementById(id)?.addEventListener('input', (e) => { const v = Number(e.target.value); if (id === 'rxVel') state.reactive.velocity = v; if (id === 'rxExp') state.reactive.exposure = v; if (id === 'rxRel') state.reactive.relevance = v; saveState(); renderAll(); }));
    document.getElementById('copyRxBtn')?.addEventListener('click', () => copyText(alertText, 'Reactive Escalation Note'));
  }

  function renderPulseSynthesizer(stage) {
    const t = state.pulseToggles, activeSources = Object.keys(DATA.pulseSources).filter(k => t[k]);
    const memoLines = [`MONDAY LEADERSHIP PULSE — ZILLOW CORPORATE AFFAIRS`, `Sources Included: ${activeSources.length ? activeSources.map(k => DATA.pulseSources[k].label).join(' | ') : 'None selected'}`, ``, `TOP SIGNALS & DECISIONS:`];
    activeSources.forEach(k => DATA.pulseSources[k].bullets.forEach(b => memoLines.push(`• ${b}`)));
    if (activeSources.length) { memoLines.push(``, `HUMAN JUDGMENT REQUIRED (DO NOT AUTO-SEND WITHOUT REVIEW):`); activeSources.forEach(k => memoLines.push(`⚠ ${DATA.pulseSources[k].humanFlag}`)); }
    const memoText = memoLines.join('\n');

    stage.innerHTML = `<div class="howto-strip"><strong>Responsible AI-Enabled Reporting:</strong> Toggle which raw feeds roll into Monday&rsquo;s Leadership Memo. Every AI summary explicitly marks <strong>Human Judgment Required</strong> flags so sarcasm, legal nuance, and policy context never slip through unchecked.</div><div class="split-layout"><div class="card"><h3>1. Toggle Raw Weekly Input Feeds</h3><div style="margin-top:0.65rem;">${Object.entries(DATA.pulseSources).map(([k, src]) => `<label class="check-row"><input type="checkbox" data-pulse-k="${k}" ${t[k] ? 'checked' : ''}><div><strong style="font-size:0.9rem; display:block;">${esc(src.label)}</strong><span style="font-size:0.81rem; color:var(--ink-muted);">${esc(src.bullets[0])}</span></div></label>`).join('')}</div></div><div class="card card-accent" style="--card-accent:var(--z-charcoal);"><div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.55rem;"><h3 style="margin:0;">Synthesized Monday Leadership Memo</h3><button type="button" class="btn btn-sm btn-z-blue" id="copyMemoBtn">Copy Memo</button></div>${activeSources.length ? `<div style="display:flex; flex-direction:column; gap:0.55rem; margin-bottom:0.85rem;">${activeSources.map(k => `<div class="alert-amber" style="margin:0;"><span class="human-flag">⚠ Human Judgment Required</span><div style="margin-top:0.35rem; font-size:0.84rem;">${esc(DATA.pulseSources[k].humanFlag.replace('Human Judgment Required: ', ''))}</div></div>`).join('')}</div><pre class="code-preview">${esc(memoText)}</pre>` : '<p style="color:var(--ink-muted);">Select at least one input feed on the left to generate the Monday Leadership Memo.</p>'}</div></div>`;
    stage.querySelectorAll('[data-pulse-k]').forEach(cb => cb.addEventListener('change', () => { state.pulseToggles[cb.dataset.pulseK] = cb.checked; saveState(); renderAll(); }));
    document.getElementById('copyMemoBtn')?.addEventListener('click', () => copyText(memoText, 'Monday Leadership Memo'));
  }

  function renderStage() {
    const stage = document.getElementById('portalStage'); if (!stage) return;
    if (state.activeModule === 'measurement-plan') renderMeasurementPlan(stage);
    else if (state.activeModule === 'decision-matrix') renderDecisionMatrix(stage);
    else if (state.activeModule === 'signal-scorer') renderSignalScorer(stage);
    else if (state.activeModule === 'aeo-tracker') renderAeoTracker(stage);
    else if (state.activeModule === 'reactive-triage') renderReactiveTriage(stage);
    else renderPulseSynthesizer(stage);
  }
  function renderAll() { renderViewSwitcher(); renderTabs(); renderStage(); }

  const TOUR_STEPS = [
    { title: 'Step 1: Run the 30-Second Vanity Trap Demo', html: '<p style="font-size:0.93rem;">In <strong>Tool 02 (Decision Matrix)</strong>, click <strong>Run the Vanity Trap Demo</strong> to compare a 1.4M-impression viral thread (4% pull-through) against a 42K-read housing-research release (76% Tier-1 pickup, +15% AEO share).</p>' },
    { title: 'Step 2: Test the Pre-Launch Vanity Metric Blocker', html: '<p style="font-size:0.93rem;">Open <strong>Tool 01</strong> and try selecting <em>Raw Social Impressions</em>. The builder blocks pure vanity metrics and outputs a clean 1-page executive sign-off brief.</p>' },
    { title: 'Step 3: Inspect SEO/AEO/GEO & Responsible AI Memos', html: '<p style="font-size:0.93rem;">Check <strong>Tool 04</strong> for AI answer-engine narrative gaps, <strong>Tool 05</strong> for breaking-news triage, and <strong>Tool 06</strong> for Monday leadership memos with explicit <em>Human Judgment Required</em> flags.</p>' }
  ];
  let tourIdx = 0;
  function openTour() { tourIdx = 0; renderTour(); document.getElementById('tourModal').hidden = false; }
  function closeTour() { document.getElementById('tourModal').hidden = true; }
  function renderTour() { const s = TOUR_STEPS[tourIdx]; document.getElementById('tourKicker').textContent = `Step ${tourIdx + 1} of ${TOUR_STEPS.length}`; document.getElementById('tourTitle').textContent = s.title; document.getElementById('tourBody').innerHTML = s.html; document.getElementById('tourNextBtn').textContent = tourIdx === TOUR_STEPS.length - 1 ? 'Start Exploring' : 'Next →'; }
  function openMobSheet() { document.getElementById('mobToolSheet').hidden = false; document.getElementById('mobOpenSheetBtn')?.setAttribute('aria-expanded', 'true'); }
  function closeMobSheet() { document.getElementById('mobToolSheet').hidden = true; document.getElementById('mobOpenSheetBtn')?.setAttribute('aria-expanded', 'false'); }
  function stepModule(delta) { const idx = DATA.modules.findIndex(m => m.id === state.activeModule), next = idx + delta; if (next >= 0 && next < DATA.modules.length) switchModule(DATA.modules[next].id); }
  function resetDemo() { localStorage.removeItem(STORAGE_KEY); state = defaultState(); syncUrl(); renderAll(); showToast('Reset demo state ✓'); }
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
    if (viewParam === 'exec' || viewParam === 'desk') state.viewMode = viewParam;
    if (params.get('demo') === 'vanity') { state.activeModule = 'decision-matrix'; state.vanityTrapActive = true; state.weights = { pullThrough: 50, tier1Aeo: 45, rawReach: 5 }; }
    bindChrome(); renderAll();
    if (params.get('tour') === '1') openTour();
  })();
})();
