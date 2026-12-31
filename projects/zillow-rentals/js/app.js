(function () {
  'use strict';
  const DATA = window.ZILLOW_RENTALS_DATA; if (!DATA) return;
  const STORAGE_KEY = 'cgibsonlab_zillow_rentals_v1';
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const clone = o => JSON.parse(JSON.stringify(o));

  function defaultState() {
    return {
      activeModule: 'dropoff-sim',
      monthlySearchers: 100000,
      frictions: { hiddenFees: true, petRules: true, slowReplies: true, dupApps: false },
      weights: { renter: 35, pm: 30, rev: 25, effortPenalty: 25 },
      features: clone(DATA.roadmapFeatures),
      prdPresetId: 'prd-fees',
      prdDraft: clone(DATA.prdPresets[0])
    };
  }
  let state = loadState();
  function loadState() { try { const raw = localStorage.getItem(STORAGE_KEY); if (raw) return Object.assign(defaultState(), JSON.parse(raw)); } catch { /* ignore */ } return defaultState(); }
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ } }
  function showToast(msg) { const t = document.getElementById('portalToast'); if (!t) return; t.textContent = msg; t.classList.add('is-visible'); clearTimeout(showToast._timer); showToast._timer = setTimeout(() => t.classList.remove('is-visible'), 2600); }
  function copyText(text, label) { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => showToast(label + ' copied to clipboard ✓')).catch(() => showToast('Copy ready')); else showToast('Copy ready'); }
  function getMod() { return DATA.modules.find(m => m.id === state.activeModule) || DATA.modules[0]; }
  function syncUrl() { try { const u = new URL(window.location.href); u.searchParams.set('module', state.activeModule); window.history.replaceState({}, '', u.toString()); } catch { /* ignore */ } }
  function switchModule(id) { state.activeModule = id; saveState(); syncUrl(); renderAll(); }

  function renderTabs() {
    const mod = getMod(), idx = DATA.modules.findIndex(m => m.id === mod.id);
    document.getElementById('tabRailCounter').textContent = `SENIOR PM PROTOTYPE · ${idx + 1} OF ${DATA.modules.length} MODULES`;
    document.getElementById('stageTitle').textContent = `${mod.number} · ${mod.title}`;
    document.getElementById('stageTechRule').textContent = mod.summary;
    document.getElementById('mobPickerPos').textContent = `${mod.number}/0${DATA.modules.length}`;
    document.getElementById('mobPickerName').textContent = mod.title;
    [document.getElementById('prevModuleBtn'), document.getElementById('mobPrevToolBtn')].forEach(b => { if (b) b.disabled = idx <= 0; });
    [document.getElementById('nextModuleBtn'), document.getElementById('mobNextToolBtn')].forEach(b => { if (b) b.disabled = idx >= DATA.modules.length - 1; });
    const list = document.getElementById('moduleTabList');
    if (list) {
      list.innerHTML = DATA.modules.map(m => `<button type="button" class="tab-btn" role="tab" aria-selected="${m.id === mod.id}" style="--tab-accent:${esc(m.accent)};" data-mod-id="${esc(m.id)}"><span class="tab-num">${esc(m.number)}</span><span>${esc(m.title)}</span></button>`).join('');
      list.querySelectorAll('[data-mod-id]').forEach(b => b.addEventListener('click', () => switchModule(b.dataset.modId)));
    }
    const sl = document.getElementById('mobSheetList');
    if (sl) {
      sl.innerHTML = DATA.modules.map(m => `<button type="button" class="mob-sheet-item ${m.id === mod.id ? 'is-active' : ''}" data-mod-id="${esc(m.id)}"><span class="mob-sheet-num">${esc(m.number)}</span><span class="mob-sheet-item-text"><strong>${esc(m.title)}</strong><span>${esc(m.tag)}</span></span></button>`).join('');
      sl.querySelectorAll('[data-mod-id]').forEach(b => b.addEventListener('click', () => { switchModule(b.dataset.modId); document.getElementById('mobToolSheet').hidden = true; }));
    }
  }

  // MODULE 01: AI RENTAL DROP-OFF SIMULATOR
  function renderDropoffSim(stage) {
    const N = state.monthlySearchers;
    let tradDropPenalty = 0, aiDropPenalty = 0;
    DATA.frictions.forEach(f => {
      if (state.frictions[f.id]) {
        tradDropPenalty += f.tradDrop;
        aiDropPenalty += Math.max(3, f.tradDrop - f.aiMitigation);
      }
    });
    const tradShortlist = Math.round(N * Math.max(0.18, 0.56 - tradDropPenalty * 0.0032));
    const aiShortlist = Math.round(N * Math.max(0.28, 0.64 - aiDropPenalty * 0.0022));
    const tradTours = Math.round(tradShortlist * Math.max(0.12, 0.34 - tradDropPenalty * 0.0022));
    const aiTours = Math.round(aiShortlist * Math.max(0.20, 0.42 - aiDropPenalty * 0.0014));
    const tradApps = Math.round(tradTours * Math.max(0.18, 0.48 - tradDropPenalty * 0.0025));
    const aiApps = Math.round(aiTours * Math.max(0.28, 0.56 - aiDropPenalty * 0.0012));

    const tourLift = tradTours ? Math.round(((aiTours - tradTours) / tradTours) * 100) : 0;
    const appLift = tradApps ? Math.round(((aiApps - tradApps) / tradApps) * 100) : 0;

    stage.innerHTML = `
      <div class="howto-strip"><strong>Two-Funnel Comparison:</strong> Toggle real renter friction points below to compare how <strong>Traditional Search Filters</strong> bleed high-intent renters vs. <strong>Conversational AI Mode</strong> clarifying fees, pet caps, and tour slots upfront.</div>
      <div class="grid-4" style="margin-bottom:1.1rem;">
        <div class="kpi-tile"><div class="kpi-label">Traditional Tours</div><div class="kpi-value">${tradTours.toLocaleString()}</div><div class="kpi-sub">${(tradTours / N * 100).toFixed(1)}% of searchers</div></div>
        <div class="kpi-tile" style="border-left:4px solid var(--z-blue);"><div class="kpi-label">AI Mode Tours</div><div class="kpi-value">${aiTours.toLocaleString()}</div><div class="kpi-sub"><strong>+${tourLift}%</strong> tour request lift</div></div>
        <div class="kpi-tile"><div class="kpi-label">Traditional Apps</div><div class="kpi-value">${tradApps.toLocaleString()}</div><div class="kpi-sub">${(tradApps / N * 100).toFixed(1)}% of searchers</div></div>
        <div class="kpi-tile" style="border-left:4px solid var(--green);"><div class="kpi-label">AI Mode Applications</div><div class="kpi-value">${aiApps.toLocaleString()}</div><div class="kpi-sub"><strong>+${appLift}%</strong> rental application lift</div></div>
      </div>

      <div class="split-layout">
        <div class="card">
          <h3>1. Toggle Active Market Frictions</h3>
          <p style="font-size:0.84rem; color:var(--ink-muted); margin:0 0 0.75rem;">Turn real apartment-hunting bottlenecks on/off to see where AI Mode creates genuine lift vs. where landlord ops still bottleneck conversion:</p>
          ${DATA.frictions.map(f => `
            <label class="check-row">
              <input type="checkbox" data-fr="${esc(f.id)}" ${state.frictions[f.id] ? 'checked' : ''}>
              <div>
                <strong style="font-size:0.9rem; display:block;">${esc(f.label)}</strong>
                <span style="font-size:0.81rem; color:var(--ink-muted);">${esc(f.desc)}</span>
              </div>
            </label>`).join('')}
          <div class="range-row" style="margin-top:0.85rem; margin-bottom:0;">
            <div class="range-head"><span>Monthly Metro Renters Simulated</span><span class="range-val">${N.toLocaleString()}</span></div>
            <input type="range" class="z-range" id="searchersSlider" min="25000" max="500000" step="25000" value="${N}">
          </div>
        </div>

        <div class="card card-accent" style="--card-accent:var(--z-blue);">
          <h3>2. Side-by-Side Funnel Drop-Off</h3>
          ${[
            ['Qualified Shortlist', tradShortlist, aiShortlist],
            ['Tour Requests Confirmed', tradTours, aiTours],
            ['Submitted Rental Applications', tradApps, aiApps]
          ].map(([lbl, tr, ai]) => `
            <div style="margin-bottom:1rem;">
              <div style="font-weight:800; font-size:0.88rem; margin-bottom:0.35rem;">${lbl}</div>
              <div class="bar-row" style="margin-bottom:0.35rem;">
                <div class="bar-row-head"><span style="color:var(--ink-muted);">Traditional Filters</span><span>${tr.toLocaleString()} (${(tr / N * 100).toFixed(1)}%)</span></div>
                <div class="bar-track"><div class="bar-fill bar-fill-slate" style="width:${Math.min(100, (tr / N) * 100)}%"></div></div>
              </div>
              <div class="bar-row" style="margin-bottom:0;">
                <div class="bar-row-head"><span style="color:var(--z-deep);">AI Mode Search</span><span>${ai.toLocaleString()} (${(ai / N * 100).toFixed(1)}%)</span></div>
                <div class="bar-track"><div class="bar-fill bar-fill-blue" style="width:${Math.min(100, (ai / N) * 100)}%"></div></div>
              </div>
            </div>`).join('')}
          <div class="note-callout" style="margin-bottom:0;"><strong>Honest PM Guardrail</strong>AI Mode cannot magically fix a landlord who ignores messages for 48 hours—paired with synced tour calendars, the two-sided lift compounds.</div>
        </div>
      </div>`;

    stage.querySelectorAll('[data-fr]').forEach(cb => cb.addEventListener('change', () => { state.frictions[cb.dataset.fr] = cb.checked; saveState(); renderAll(); }));
    document.getElementById('searchersSlider')?.addEventListener('input', (e) => { state.monthlySearchers = Number(e.target.value); saveState(); renderAll(); });
  }

  // MODULE 02: TWO-SIDED ROADMAP TRADE-OFF SCORER
  function scoreFeature(f) {
    const w = state.weights, posSum = (w.renter + w.pm + w.rev) || 100;
    const valueScore = (f.renterConv * (w.renter / posSum)) + (f.pmAdopt * (w.pm / posSum)) + (f.revenue * (w.rev / posSum));
    const netScore = Math.max(1, Math.min(99, Math.round(valueScore - (f.engEffort * (w.effortPenalty / 100) * 0.45))));
    const tier = netScore >= 68 ? ['Ship Now (Q1)', 'badge-green'] : netScore >= 52 ? ['Next Wave (Q2)', 'badge-blue'] : ['Defer / Validate', 'badge-amber'];
    return { valueScore: Math.round(valueScore), netScore, tierLabel: tier[0], tierCls: tier[1] };
  }

  function renderRoadmapScorer(stage) {
    const ranked = state.features.map(f => ({ ...f, ...scoreFeature(f) })).sort((a, b) => b.netScore - a.netScore);
    const svgDots = ranked.map((f, i) => {
      const cx = Math.round(45 + (100 - f.engEffort) * 3.1); // right = lower effort (easier)
      const cy = Math.round(215 - (f.valueScore * 1.85));     // top = higher two-sided value
      const fill = i === 0 ? '#147A4F' : i <= 2 ? '#006AFF' : '#64748B';
      return `<g><circle cx="${cx}" cy="${cy}" r="11" fill="${fill}" opacity="0.9"/><text x="${cx}" y="${cy + 4}" text-anchor="middle" fill="#FFFFFF" font-size="10" font-weight="800">${i + 1}</text></g>`;
    }).join('');

    stage.innerHTML = `
      <div class="card" style="margin-bottom:1.1rem;">
        <h3>Adjust Two-Sided Marketplace Weights</h3>
        <div class="grid-4" style="margin-top:0.65rem;">
          <div class="range-row"><div class="range-head"><span>Renter Conversion</span><span class="range-val">${state.weights.renter}%</span></div><input type="range" class="z-range" id="rwRenter" min="0" max="70" value="${state.weights.renter}"></div>
          <div class="range-row"><div class="range-head"><span>PM Adoption</span><span class="range-val">${state.weights.pm}%</span></div><input type="range" class="z-range" id="rwPm" min="0" max="70" value="${state.weights.pm}"></div>
          <div class="range-row"><div class="range-head"><span>Revenue Impact</span><span class="range-val">${state.weights.rev}%</span></div><input type="range" class="z-range" id="rwRev" min="0" max="70" value="${state.weights.rev}"></div>
          <div class="range-row"><div class="range-head"><span>Eng Effort Penalty</span><span class="range-val">${state.weights.effortPenalty}%</span></div><input type="range" class="z-range" id="rwEff" min="0" max="70" value="${state.weights.effortPenalty}"></div>
        </div>
      </div>

      <div class="split-layout">
        <div style="display:flex; flex-direction:column; gap:0.65rem;">
          ${ranked.map((f, i) => `
            <div class="card" style="border-left:5px solid ${i === 0 ? 'var(--green)' : i <= 2 ? 'var(--z-blue)' : 'var(--ink-soft)'};">
              <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:0.6rem; flex-wrap:wrap;">
                <div>
                  <span class="badge ${f.tierCls}">#${i + 1} &middot; ${f.tierLabel}</span>
                  <h4 style="margin:0.35rem 0 0.2rem;">${esc(f.name)}</h4>
                  <p style="font-size:0.84rem; color:var(--ink-muted); margin:0 0 0.35rem;">${esc(f.note)}</p>
                  <div style="font-size:0.78rem; color:var(--ink-soft);">Renter: <strong>${f.renterConv}</strong> &middot; PM Adopt: <strong>${f.pmAdopt}</strong> &middot; Revenue: <strong>${f.revenue}</strong> &middot; Eng Effort: <strong>${f.engEffort}</strong></div>
                </div>
                <div style="text-align:right;"><div style="font-size:0.68rem; font-weight:800; color:var(--ink-soft);">SCORE</div><div style="font-family:var(--font-mono); font-size:1.5rem; font-weight:800;">${f.netScore}</div></div>
              </div>
            </div>`).join('')}
        </div>

        <div>
          <div class="card" style="margin-bottom:1rem;">
            <h3>Value vs. Build Ease Matrix</h3>
            <div class="matrix-wrap">
              <svg viewBox="0 0 400 250" role="img" aria-label="2x2 Roadmap Priority Matrix">
                <rect x="40" y="20" width="330" height="200" fill="#FFFFFF" stroke="#C2CEE0"/>
                <line x1="205" y1="20" x2="205" y2="220" stroke="#D9E1EC" stroke-dasharray="4 4"/>
                <line x1="40" y1="120" x2="370" y2="120" stroke="#D9E1EC" stroke-dasharray="4 4"/>
                <text x="290" y="36" text-anchor="middle" fill="#147A4F" font-size="10" font-weight="700">HIGH VALUE · FAST SHIP</text>
                <text x="122" y="36" text-anchor="middle" fill="#0D4599" font-size="10" font-weight="700">BIG STRATEGIC BETS</text>
                <text x="205" y="242" text-anchor="middle" fill="#4A5160" font-size="10" font-weight="700">Harder Build ← Eng Ease → Faster Build</text>
                <text x="15" y="120" text-anchor="middle" fill="#4A5160" font-size="10" font-weight="700" transform="rotate(-90 15 120)">Two-Sided Value ↑</text>
                ${svgDots}
              </svg>
            </div>
          </div>

          <div class="card card-accent" style="--card-accent:var(--z-deep);">
            <h3>Test Another Roadmap Bet</h3>
            <form id="addFeatForm" style="margin-top:0.5rem;">
              <div class="field-group"><label for="ftName">Feature Name</label><input type="text" id="ftName" class="input" required placeholder="e.g., 1-Click Lease Renewal Nudge"></div>
              <div class="grid-2">
                <div class="field-group"><label for="ftRenter">Renter Conv (0-100)</label><input type="number" id="ftRenter" class="input" min="0" max="100" value="75"></div>
                <div class="field-group"><label for="ftPm">PM Adoption (0-100)</label><input type="number" id="ftPm" class="input" min="0" max="100" value="70"></div>
                <div class="field-group"><label for="ftRev">Revenue (0-100)</label><input type="number" id="ftRev" class="input" min="0" max="100" value="65"></div>
                <div class="field-group"><label for="ftEff">Eng Effort (0-100)</label><input type="number" id="ftEff" class="input" min="0" max="100" value="50"></div>
              </div>
              <button type="submit" class="btn btn-z-blue btn-sm" style="width:100%;">Score &amp; Plot Feature</button>
            </form>
          </div>
        </div>
      </div>`;

    ['rwRenter', 'rwPm', 'rwRev', 'rwEff'].forEach(id => document.getElementById(id)?.addEventListener('input', (e) => {
      const v = Number(e.target.value);
      if (id === 'rwRenter') state.weights.renter = v; if (id === 'rwPm') state.weights.pm = v; if (id === 'rwRev') state.weights.rev = v; if (id === 'rwEff') state.weights.effortPenalty = v;
      saveState(); renderAll();
    }));
    document.getElementById('addFeatForm')?.addEventListener('submit', (e) => {
      e.preventDefault(); const name = document.getElementById('ftName').value.trim(); if (!name) return;
      state.features.push({ id: 'ft-' + Date.now(), name, renterConv: Number(document.getElementById('ftRenter').value), pmAdopt: Number(document.getElementById('ftPm').value), revenue: Number(document.getElementById('ftRev').value), engEffort: Number(document.getElementById('ftEff').value), note: 'Added live in Roadmap Trade-Off Scorer.' });
      saveState(); renderAll(); showToast('Feature scored and plotted ✓');
    });
  }

  // MODULE 03: PROBLEM-TO-PRD BRIEF BUILDER
  function renderPrdBuilder(stage) {
    const d = state.prdDraft;
    const prdMd = [
      `# ZILLOW RENTALS — PRODUCT BRIEF (v1)`,
      `## ${d.name}`,
      ``,
      `### 1. Customer Problem (Renter + Marketplace Reality)`,
      d.painPoint,
      ``,
      `### 2. Hypothesis`,
      d.hypothesis,
      ``,
      `### 3. Success Metrics & Guardrails`,
      d.metrics,
      ``,
      `### 4. Engineering, UX, Policy & Fair Housing Dependencies`,
      d.dependencies,
      ``,
      `### 5. Explicit v1 Cutline (In vs. Out)`,
      d.cutline
    ].join('\n');

    stage.innerHTML = `
      <div class="filter-bar">${DATA.prdPresets.map(p => `<button type="button" class="pill-toggle ${state.prdPresetId === p.id ? 'is-active' : ''}" data-prd-p="${esc(p.id)}">${esc(p.name)}</button>`).join('')}</div>
      <div class="split-layout">
        <div class="card">
          <h3>Edit Raw Problem &amp; Scope Inputs</h3>
          <div class="field-group"><label for="prdName">Initiative Title</label><input type="text" id="prdName" class="input" value="${esc(d.name)}"></div>
          <div class="field-group"><label for="prdPain">Customer Problem</label><textarea id="prdPain" class="textarea">${esc(d.painPoint)}</textarea></div>
          <div class="field-group"><label for="prdHyp">Hypothesis</label><textarea id="prdHyp" class="textarea">${esc(d.hypothesis)}</textarea></div>
          <div class="field-group"><label for="prdMet">Success Metrics &amp; Fair Housing Guardrails</label><textarea id="prdMet" class="textarea">${esc(d.metrics)}</textarea></div>
          <div class="field-group"><label for="prdDep">Eng / UX / Policy Dependencies</label><textarea id="prdDep" class="textarea">${esc(d.dependencies)}</textarea></div>
          <div class="field-group" style="margin-bottom:0;"><label for="prdCut">v1 Cutline (In vs. Out)</label><textarea id="prdCut" class="textarea">${esc(d.cutline)}</textarea></div>
        </div>
        <div class="card card-accent" style="--card-accent:var(--z-charcoal);">
          <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap; margin-bottom:0.55rem;"><h3 style="margin:0;">Zillow-Ready PRD Markdown</h3><button type="button" class="btn btn-sm btn-z-blue" id="copyPrdBtn">Copy PRD Brief</button></div>
          <pre class="code-preview" id="prdOut" style="max-height:520px;">${esc(prdMd)}</pre>
        </div>
      </div>`;

    stage.querySelectorAll('[data-prd-p]').forEach(b => b.addEventListener('click', () => {
      const p = DATA.prdPresets.find(x => x.id === b.dataset.prdP); if (!p) return;
      state.prdPresetId = p.id; state.prdDraft = clone(p); saveState(); renderAll();
    }));
    const bindField = (id, key) => document.getElementById(id)?.addEventListener('input', (e) => {
      state.prdDraft[key] = e.target.value; saveState();
      const out = document.getElementById('prdOut');
      if (out) out.textContent = [`# ZILLOW RENTALS — PRODUCT BRIEF (v1)`, `## ${state.prdDraft.name}`, ``, `### 1. Customer Problem (Renter + Marketplace Reality)`, state.prdDraft.painPoint, ``, `### 2. Hypothesis`, state.prdDraft.hypothesis, ``, `### 3. Success Metrics & Guardrails`, state.prdDraft.metrics, ``, `### 4. Engineering, UX, Policy & Fair Housing Dependencies`, state.prdDraft.dependencies, ``, `### 5. Explicit v1 Cutline (In vs. Out)`, state.prdDraft.cutline].join('\n');
    });
    bindField('prdName', 'name'); bindField('prdPain', 'painPoint'); bindField('prdHyp', 'hypothesis'); bindField('prdMet', 'metrics'); bindField('prdDep', 'dependencies'); bindField('prdCut', 'cutline');
    document.getElementById('copyPrdBtn')?.addEventListener('click', () => copyText(document.getElementById('prdOut')?.textContent || prdMd, 'Zillow PRD Brief'));
  }

  function renderStage() {
    const stage = document.getElementById('portalStage'); if (!stage) return;
    if (state.activeModule === 'dropoff-sim') renderDropoffSim(stage);
    else if (state.activeModule === 'roadmap-scorer') renderRoadmapScorer(stage);
    else renderPrdBuilder(stage);
  }
  function renderAll() { renderTabs(); renderStage(); }

  function stepModule(delta) { const idx = DATA.modules.findIndex(m => m.id === state.activeModule), next = idx + delta; if (next >= 0 && next < DATA.modules.length) switchModule(DATA.modules[next].id); }
  function bindChrome() {
    document.getElementById('prevModuleBtn')?.addEventListener('click', () => stepModule(-1));
    document.getElementById('nextModuleBtn')?.addEventListener('click', () => stepModule(1));
    document.getElementById('mobPrevToolBtn')?.addEventListener('click', () => stepModule(-1));
    document.getElementById('mobNextToolBtn')?.addEventListener('click', () => stepModule(1));
    document.getElementById('mobOpenSheetBtn')?.addEventListener('click', () => { document.getElementById('mobToolSheet').hidden = false; });
    document.getElementById('closeMobSheetBtn')?.addEventListener('click', () => { document.getElementById('mobToolSheet').hidden = true; });
    document.getElementById('copyDeepLinkBtn')?.addEventListener('click', () => copyText(window.location.href, 'Direct Module Link'));
    document.getElementById('resetDemoBtn')?.addEventListener('click', () => { localStorage.removeItem(STORAGE_KEY); state = defaultState(); syncUrl(); renderAll(); showToast('Reset demo state ✓'); });
  }
  (function boot() {
    const params = new URLSearchParams(window.location.search), modParam = params.get('module');
    if (modParam && DATA.modules.some(m => m.id === modParam)) state.activeModule = modParam;
    bindChrome(); renderAll();
  })();
})();
