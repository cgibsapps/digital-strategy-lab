import {
  MODULES_CATALOG,
  BASE_TICKET_CLUSTERS,
  SAP_SPIKE_EVENT,
  INITIAL_CONTEXT_BLOCKS,
  INITIAL_HANDOFFS,
  SME_QUEUE,
  BATCH_GAME_JOBS,
  HALLUCINATION_SNIPPETS
} from '/projects/redwood-learning/js/data.js';

const STORAGE_KEY = 'cgibsonlab_redwood_studio_v1';

const defaultState = () => ({
  activeTab: 'radar',
  viewMode: 'architect',
  spikeSimulated: false,
  spikePushedToHandoff: false,
  selectedRole: 'SAP Finance Lead',
  completedSteps: {},
  contextBlocks: JSON.parse(JSON.stringify(INITIAL_CONTEXT_BLOCKS)),
  handoffs: JSON.parse(JSON.stringify(INITIAL_HANDOFFS)),
  scoreFilter: 'All',
  smeQueue: JSON.parse(JSON.stringify(SME_QUEUE)),
  selectedSmeId: 'SME-01',
  gameOrder: [BATCH_GAME_JOBS[2], BATCH_GAME_JOBS[4], BATCH_GAME_JOBS[0], BATCH_GAME_JOBS[3], BATCH_GAME_JOBS[1]].map(j => j.id),
  gameChecked: false,
  gameSeconds: 60,
  gameTimerActive: false,
  hallucinationPicks: {}
});

let state = loadState();
let batchTimerHandle = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw), gameTimerActive: false };
  } catch {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, gameTimerActive: false }));
  } catch {}
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2800);
}

function copyText(text, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(label + ' copied to clipboard'));
  } else {
    showToast('Ready to copy from the preview box');
  }
}

function getLiveModules() {
  return MODULES_CATALOG.map(m => {
    if (state.spikeSimulated && SAP_SPIKE_EVENT.flaggedModuleIds.includes(m.id)) {
      return { ...m, status: 'Outdated (SAP R2R Spike)' };
    }
    return m;
  });
}

function updateTopBar() {
  const dualTabs = ['radar', 'paths'];
  const isDual = dualTabs.includes(state.activeTab);
  const dualWrap = document.getElementById('dualViewWrap');
  const badge = document.getElementById('architectOnlyBadge');

  dualWrap.hidden = !isDual;
  badge.hidden = isDual || state.activeTab === 'games';
  if (state.activeTab === 'games') {
    badge.hidden = false;
    badge.textContent = 'Desk Break Mini Games';
  } else {
    badge.textContent = 'Learning Architect Workspace';
  }

  document.querySelectorAll('.view-btn').forEach(btn => {
    const active = btn.dataset.view === state.viewMode;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-pressed', String(active));
  });

  document.querySelectorAll('.tab-btn').forEach(btn => {
    const active = btn.dataset.tab === state.activeTab;
    btn.classList.toggle('is-active', active);
    btn.setAttribute('aria-selected', String(active));
  });

  document.querySelectorAll('.tool-panel').forEach(panel => {
    const active = panel.id === 'panel-' + state.activeTab;
    panel.hidden = !active;
    panel.classList.toggle('is-active', active);
  });

  const liveMods = getLiveModules();
  const flaggedCount = liveMods.filter(m => m.status !== 'Current').length;
  const avgFtr = Math.round(liveMods.reduce((s, m) => s + m.firstTimeRight, 0) / liveMods.length);
  document.getElementById('statModules').textContent = String(liveMods.length);
  document.getElementById('statFlagged').textContent = String(flaggedCount);
  document.getElementById('statHandoff').textContent = String(state.handoffs.length);
  document.getElementById('statFtr').textContent = avgFtr + '%';
  document.getElementById('handoffTabBadge').textContent = String(state.handoffs.length);
}

function renderRadar() {
  const el = document.getElementById('panel-radar');
  const isLearner = state.viewMode === 'learner';

  if (isLearner) {
    const spikeBanner = state.spikeSimulated ? `
      <div class="alert-banner">
        <div class="tag-row"><span class="badge badge-red">Fresh Fix Published Notice</span><span class="badge badge-neutral">RunMyJobs 2027.1</span></div>
        <h3>Heads up for SAP R2R Admins: OAuth Scope Update Active</h3>
        <p>Our education team spotted a jump in SAP iFlow auth errors after the 2027.1 connector update. Modules RMJ-101 and RMJ-204 are being updated with verified steps right now. Use the verified workaround checklist below while we publish the refreshed guide.</p>
      </div>` : '';

    el.innerHTML = `
      <div class="panel-head">
        <div>
          <h2>Known Issues &amp; Fast Fixes (Customer Learner View)</h2>
          <p>Skip digging through release PDFs. Here are the top snags hitting Redwood admins this week and the exact 10 minute module that solves each one.</p>
        </div>
        <button type="button" class="primary-btn" id="simSpikeBtn">${state.spikeSimulated ? 'SAP R2R Spike Active' : 'Simulate SAP R2R Feature Drop + Support Ticket Spike'}</button>
      </div>
      ${spikeBanner}
      <div class="grid-3">
        ${BASE_TICKET_CLUSTERS.map(c => `
          <article class="card">
            <div class="tag-row">
              <span class="badge badge-blue">${c.product}</span>
              <span class="badge badge-green">Lesson ${c.linkedModule}</span>
            </div>
            <h3>${c.title}</h3>
            <p>${c.learnerFix}</p>
            <button type="button" class="secondary-btn jump-path-btn">Open 10 Min Fix in Tool 02</button>
          </article>
        `).join('')}
      </div>
    `;
  } else {
    const spikeBlock = state.spikeSimulated ? `
      <div class="alert-banner">
        <div class="tag-row">
          <span class="badge badge-red">Ticket Spike: ${SAP_SPIKE_EVENT.ticketSpikeCount} Tickets in 48h</span>
          <span class="badge badge-red">2 Lessons Flagged Outdated</span>
          <span class="badge badge-amber">SME Validation Brief Auto Drafted</span>
        </div>
        <h3>${SAP_SPIKE_EVENT.releaseName}</h3>
        <p>${SAP_SPIKE_EVENT.summary}</p>
        <div class="stack-list" style="margin:14px 0;">
          ${SAP_SPIKE_EVENT.smeBrief.flags.map(f => `
            <div class="ticket-item is-flagged">
              <span class="badge badge-red" style="margin-bottom:6px;">Human Verification Required</span>
              <p style="margin:0;font-size:0.9rem;">${f.replace('Human Verification Required: ', '')}</p>
            </div>
          `).join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <button type="button" class="primary-btn" id="pushHandoffBtn" ${state.spikePushedToHandoff ? 'disabled' : ''}>
            ${state.spikePushedToHandoff ? 'Spec Pushed to Tool 04 Queue' : 'Push Handoff Spec to Senior Learning Content Developer (Tool 04)'}
          </button>
          ${state.spikePushedToHandoff ? '<button type="button" class="secondary-btn" id="goHandoffBtn">Open Tool 04 Queue</button>' : ''}
          <span style="font-size:0.84rem;color:var(--muted);">Assigned Reviewer: ${SAP_SPIKE_EVENT.smeBrief.reviewer}</span>
        </div>
      </div>` : '';

    const clusters = state.spikeSimulated
      ? [{
          id: 'CL-SPIKE',
          product: 'RunMyJobs',
          title: 'SAP R2R OAuth scope mismatch after 2027.1 connector update',
          tickets30d: 89,
          severity: 'Critical',
          linkedModule: 'RMJ-101, RMJ-204',
          rootMistake: 'Customers follow older screenshots using legacy sap_oauth_scope instead of sap_btp_scope_v2.',
          learnerFix: 'Flagged for immediate SME syntax check and Rise 360 screenshot swap.'
        }, ...BASE_TICKET_CLUSTERS]
      : BASE_TICKET_CLUSTERS;

    el.innerHTML = `
      <div class="panel-head">
        <div>
          <h2>01. Support Signal &amp; Release Intake Radar</h2>
          <p>Prioritize education work from real learner errors and upcoming releases instead of whoever pings Slack loudest.</p>
        </div>
        <button type="button" class="primary-btn" id="simSpikeBtn">
          ${state.spikeSimulated ? 'Reset SAP R2R Spike Simulation' : 'Simulate SAP R2R Feature Drop + Support Ticket Spike'}
        </button>
      </div>
      ${spikeBlock}
      <div class="grid-2">
        <div class="card">
          <h3>Active Support Ticket Clusters (Last 30 Days)</h3>
          <div class="ticket-list">
            ${clusters.map(c => `
              <div class="ticket-item ${c.severity === 'Critical' ? 'is-flagged' : ''}">
                <div class="ticket-top">
                  <strong>${c.title}</strong>
                  <span class="badge ${c.severity === 'Critical' ? 'badge-red' : c.severity === 'High' ? 'badge-amber' : 'badge-neutral'}">${c.tickets30d} tickets</span>
                </div>
                <div class="tag-row">
                  <span class="badge badge-blue">${c.product}</span>
                  <span class="badge badge-neutral">Impacts ${c.linkedModule}</span>
                </div>
                <p style="font-size:0.88rem;color:var(--muted);margin:0;">${c.rootMistake}</p>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <h3>Catalog Drift Status</h3>
          <p style="font-size:0.9rem;color:var(--muted);">Live scan across synthetic RunMyJobs, ActiveBatch, and Tidal lessons.</p>
          <div class="stack-list">
            ${getLiveModules().map(m => `
              <div class="ticket-item ${m.status !== 'Current' ? 'is-flagged' : ''}">
                <div class="ticket-top">
                  <strong>${m.id}: ${m.title}</strong>
                  <span class="badge ${m.status === 'Current' ? 'badge-green' : 'badge-red'}">${m.status}</span>
                </div>
                <span style="font-size:0.82rem;color:var(--muted);">${m.product} | ${m.role} | ${m.durationMins} min</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;
  }

  const simBtn = el.querySelector('#simSpikeBtn');
  if (simBtn) {
    simBtn.addEventListener('click', () => {
      state.spikeSimulated = !state.spikeSimulated;
      if (!state.spikeSimulated) {
        state.spikePushedToHandoff = false;
        state.handoffs = state.handoffs.filter(h => h.id !== 'HO-104');
        showToast('SAP R2R spike reset to baseline');
      } else {
        showToast('SAP R2R spike triggered: 2 RunMyJobs modules flagged');
      }
      saveState();
      renderAll();
    });
  }

  const pushBtn = el.querySelector('#pushHandoffBtn');
  if (pushBtn) {
    pushBtn.addEventListener('click', () => {
      if (!state.handoffs.some(h => h.id === 'HO-104')) {
        state.handoffs.unshift(JSON.parse(JSON.stringify(SAP_SPIKE_EVENT.smeBrief.handoffDraft)));
      }
      state.spikePushedToHandoff = true;
      saveState();
      showToast('Pushed SAP R2R handoff spec to Tool 04');
      renderAll();
    });
  }

  const goBtn = el.querySelector('#goHandoffBtn');
  if (goBtn) {
    goBtn.addEventListener('click', () => {
      state.activeTab = 'handoff';
      saveState();
      renderAll();
    });
  }

  el.querySelectorAll('.jump-path-btn').forEach(b => {
    b.addEventListener('click', () => {
      state.activeTab = 'paths';
      saveState();
      renderAll();
    });
  });
}

function renderPaths() {
  const el = document.getElementById('panel-paths');
  const roles = ['SAP Finance Lead', 'IT Ops Admin', 'DevOps Engineer'];
  const liveMods = getLiveModules();
  const roleMods = liveMods.filter(m => m.role === state.selectedRole);
  const isLearner = state.viewMode === 'learner';

  if (isLearner) {
    const totalSteps = roleMods.reduce((sum, m) => sum + m.steps.length, 0);
    const doneSteps = roleMods.reduce((sum, m) => sum + m.steps.filter((_, i) => state.completedSteps[m.id + '_' + i]).length, 0);
    const pct = totalSteps ? Math.round((doneSteps / totalSteps) * 100) : 0;

    el.innerHTML = `
      <div class="panel-head">
        <div>
          <h2>02. Role Based Task Path (Customer Learner View)</h2>
          <p>Pick your job role to open focused 10 minute workflows. Check off each step as you test it in your staging tenant.</p>
        </div>
      </div>
      <div class="role-pills">
        ${roles.map(r => `<button type="button" class="pill-btn ${state.selectedRole === r ? 'is-active' : ''}" data-role="${r}">${r}</button>`).join('')}
      </div>
      <div class="card" style="margin-bottom:18px;">
        <div class="ticket-top">
          <strong>${state.selectedRole} Path Progress</strong>
          <span class="badge badge-blue">${doneSteps} of ${totalSteps} hands on steps done (${pct}%)</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%;"></div></div>
      </div>
      <div class="grid-2">
        ${roleMods.map(m => `
          <article class="card">
            <div class="tag-row">
              <span class="badge badge-blue">${m.product}</span>
              <span class="badge badge-neutral">${m.durationMins} min task</span>
              <span class="badge ${m.status === 'Current' ? 'badge-green' : 'badge-red'}">${m.status}</span>
            </div>
            <h3>${m.id}: ${m.title}</h3>
            <p style="font-size:0.9rem;color:var(--muted);">${m.summary}</p>
            <div class="stack-list">
              ${m.steps.map((s, idx) => {
                const key = m.id + '_' + idx;
                const checked = Boolean(state.completedSteps[key]);
                return `<label class="check-row"><input type="checkbox" data-step="${key}" ${checked ? 'checked' : ''}><span>${s}</span></label>`;
              }).join('')}
            </div>
          </article>
        `).join('')}
      </div>
    `;

    el.querySelectorAll('input[data-step]').forEach(cb => {
      cb.addEventListener('change', () => {
        state.completedSteps[cb.dataset.step] = cb.checked;
        saveState();
        renderPaths();
      });
    });
  } else {
    el.innerHTML = `
      <div class="panel-head">
        <div>
          <h2>02. Role Path &amp; 12 Month Certification Mapper (Architect View)</h2>
          <p>Spot prerequisite gaps across customer personas and track exam readiness toward Redwood's 12 month certification milestone.</p>
        </div>
      </div>
      <div class="role-pills">
        ${roles.map(r => `<button type="button" class="pill-btn ${state.selectedRole === r ? 'is-active' : ''}" data-role="${r}">${r}</button>`).join('')}
      </div>
      <div class="grid-2">
        <div class="card">
          <h3>Prerequisite Gap Map: ${state.selectedRole}</h3>
          <div class="stack-list">
            ${roleMods.map(m => `
              <div class="ticket-item ${m.firstTimeRight < 75 ? 'is-flagged' : ''}">
                <div class="ticket-top">
                  <strong>${m.id}: ${m.title}</strong>
                  <span class="badge ${m.firstTimeRight < 75 ? 'badge-red' : 'badge-green'}">${m.firstTimeRight}% first time right</span>
                </div>
                <p style="font-size:0.86rem;color:var(--muted);margin:0;">Cert Track: ${m.certTrack}. ${m.firstTimeRight < 75 ? 'Gap alert: learners pass the quiz but stumble on live API pagination syntax.' : 'Aligned with practical lab rubric.'}</p>
              </div>
            `).join('')}
          </div>
        </div>
        <div class="card">
          <h3>12 Month Certification Milestone Readiness</h3>
          <p style="font-size:0.9rem;color:var(--muted);">Progress across three practical certification tracks instead of passive video watches.</p>
          <div class="stack-list">
            <div class="ticket-item">
              <div class="ticket-top"><strong>RunMyJobs Automation Specialist</strong><span class="badge badge-amber">72% Ready</span></div>
              <div class="progress-track"><div class="progress-fill" style="width:72%;"></div></div>
              <p style="font-size:0.83rem;color:var(--muted);margin:8px 0 0;">Needs updated SAP R2R OAuth lab rubric after 2027.1 release.</p>
            </div>
            <div class="ticket-item">
              <div class="ticket-top"><strong>ActiveBatch Workload Architect</strong><span class="badge badge-red">58% Ready</span></div>
              <div class="progress-track"><div class="progress-fill" style="width:58%;"></div></div>
              <p style="font-size:0.83rem;color:var(--muted);margin:8px 0 0;">AB-108 REST pagination lab needs practical sandbox grading check.</p>
            </div>
            <div class="ticket-item">
              <div class="ticket-top"><strong>Tidal Operations Practitioner</strong><span class="badge badge-green">88% Ready</span></div>
              <div class="progress-track"><div class="progress-fill" style="width:88%;"></div></div>
              <p style="font-size:0.83rem;color:var(--muted);margin:8px 0 0;">Ready for pilot cohort with Regalata Themall Inc. and Savlanta Bananas admins.</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  el.querySelectorAll('.pill-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      state.selectedRole = btn.dataset.role;
      saveState();
      renderPaths();
    });
  });
}

function renderContext() {
  const el = document.getElementById('panel-context');
  const activePayload = {
    schemaVersion: '1.2',
    owner: 'Customer Education Architecture',
    products: ['RunMyJobs', 'ActiveBatch', 'Tidal'],
    humanVerificationPolicy: 'Required on all job syntax, SAP transaction codes, and API payloads',
    activeContextBlocks: state.contextBlocks.filter(b => b.enabled).map(b => ({ id: b.id, rule: b.content }))
  };
  const jsonString = JSON.stringify(activePayload, null, 2);

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>03. Agentic Context Layer Builder</h2>
        <p>Assemble reusable context rules that any writer, engineer, or AI assistant loads before drafting a lesson so RunMyJobs and ActiveBatch facts never bleed together.</p>
      </div>
      <button type="button" class="primary-btn" id="copyContextBtn">Copy Context JSON</button>
    </div>
    <div class="grid-2">
      <div class="stack-list">
        ${state.contextBlocks.map((b, idx) => `
          <div class="card">
            <div class="ticket-top">
              <label style="display:flex;align-items:center;gap:8px;font-weight:700;cursor:pointer;">
                <input type="checkbox" data-ctx-toggle="${idx}" ${b.enabled ? 'checked' : ''} style="accent-color:var(--accent);">
                <span>${b.label}</span>
              </label>
              <span class="badge ${b.enabled ? 'badge-green' : 'badge-neutral'}">${b.enabled ? 'Included' : 'Muted'}</span>
            </div>
            <textarea class="code-edit" data-ctx-text="${idx}" aria-label="${b.label}">${b.content}</textarea>
          </div>
        `).join('')}
      </div>
      <div class="card">
        <h3>Live Context Layer JSON Preview</h3>
        <p style="font-size:0.88rem;color:var(--muted);">Toggle or edit any block on the left to watch the structured agent prompt contract update immediately.</p>
        <div class="code-box" id="contextJsonPreview">${jsonString.replace(/</g, '&lt;')}</div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-ctx-toggle]').forEach(cb => {
    cb.addEventListener('change', () => {
      state.contextBlocks[Number(cb.dataset.ctxToggle)].enabled = cb.checked;
      saveState();
      renderContext();
    });
  });

  el.querySelectorAll('[data-ctx-text]').forEach(ta => {
    ta.addEventListener('input', () => {
      state.contextBlocks[Number(ta.dataset.ctxText)].content = ta.value;
      saveState();
      const updated = {
        schemaVersion: '1.2',
        owner: 'Customer Education Architecture',
        products: ['RunMyJobs', 'ActiveBatch', 'Tidal'],
        humanVerificationPolicy: 'Required on all job syntax, SAP transaction codes, and API payloads',
        activeContextBlocks: state.contextBlocks.filter(b => b.enabled).map(b => ({ id: b.id, rule: b.content }))
      };
      document.getElementById('contextJsonPreview').textContent = JSON.stringify(updated, null, 2);
    });
  });

  el.querySelector('#copyContextBtn').addEventListener('click', () => copyText(jsonString, 'Context layer JSON'));
}

function renderHandoff() {
  const el = document.getElementById('panel-handoff');
  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>04. IC to Developer Production Handoff Spec</h2>
        <p>Built for smooth collaboration with Redwood's Senior Learning Content Developer. Separates learning goals, technical verification, and interactive checks from final Rise 360 and media assembly.</p>
      </div>
    </div>
    <div class="stack-list">
      ${state.handoffs.map((h, idx) => `
        <article class="card">
          <div class="ticket-top">
            <div>
              <div class="tag-row">
                <span class="badge badge-blue">${h.product}</span>
                <span class="badge badge-amber">${h.priority}</span>
                <span class="badge ${h.smeApproved ? 'badge-green' : 'badge-red'}">${h.smeApproved ? 'SME Syntax Signed Off' : 'Human Verification Pending'}</span>
              </div>
              <h3>${h.id}: ${h.title}</h3>
              <p style="font-size:0.86rem;color:var(--muted);">Handoff Partner: ${h.developer}</p>
            </div>
            <button type="button" class="secondary-btn copy-spec-btn" data-idx="${idx}">Copy Spec</button>
          </div>
          <div class="grid-3" style="margin-top:12px;">
            <div class="ticket-item">
              <strong>Learning Objectives</strong>
              <ul style="padding-left:18px;margin:8px 0 0;font-size:0.86rem;">
                ${h.objectives.map(o => `<li>${o}</li>`).join('')}
              </ul>
            </div>
            <div class="ticket-item">
              <strong>Interactive Checks</strong>
              <ul style="padding-left:18px;margin:8px 0 0;font-size:0.86rem;">
                ${h.interactiveChecks.map(c => `<li>${c}</li>`).join('')}
              </ul>
            </div>
            <div class="ticket-item">
              <strong>Rise 360 &amp; Media Notes</strong>
              <p style="margin:8px 0 0;font-size:0.86rem;color:var(--muted);">${h.riseNotes}</p>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:14px;margin-top:14px;">
            <label class="check-row" style="flex:1;">
              <input type="checkbox" data-ho-sme="${idx}" ${h.smeApproved ? 'checked' : ''}>
              <span>SME verified all job syntax and API keys</span>
            </label>
            <label class="check-row" style="flex:1;">
              <input type="checkbox" data-ho-dev="${idx}" ${h.devReady ? 'checked' : ''}>
              <span>Ready for Senior Learning Content Developer build</span>
            </label>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  el.querySelectorAll('[data-ho-sme]').forEach(cb => {
    cb.addEventListener('change', () => {
      state.handoffs[Number(cb.dataset.hoSme)].smeApproved = cb.checked;
      saveState();
      renderHandoff();
    });
  });

  el.querySelectorAll('[data-ho-dev]').forEach(cb => {
    cb.addEventListener('change', () => {
      state.handoffs[Number(cb.dataset.hoDev)].devReady = cb.checked;
      saveState();
      renderHandoff();
    });
  });

  el.querySelectorAll('.copy-spec-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const h = state.handoffs[Number(btn.dataset.idx)];
      const txt = `${h.id} | ${h.title}\nProduct: ${h.product}\nObjectives: ${h.objectives.join(' / ')}\nChecks: ${h.interactiveChecks.join(' / ')}\nRise 360 Notes: ${h.riseNotes}`;
      copyText(txt, h.id + ' handoff spec');
    });
  });
}

function renderScorecard() {
  const el = document.getElementById('panel-scorecard');
  const products = ['All', 'RunMyJobs', 'ActiveBatch', 'Tidal'];
  const mods = getLiveModules().filter(m => state.scoreFilter === 'All' || m.product === state.scoreFilter);

  const chartHeight = mods.length * 58 + 36;
  const barsSvg = `
    <svg viewBox="0 0 680 ${chartHeight}" width="100%" role="img" aria-label="Course completion rate versus first time right job runs">
      <text x="190" y="18" font-size="11" fill="#57534e" font-family="IBM Plex Mono, monospace">Completion % (Grey) vs First Time Right Job Runs % (Redwood Red)</text>
      ${mods.map((m, i) => {
        const y = 34 + i * 58;
        const wComp = Math.round(m.completionRate * 4.2);
        const wFtr = Math.round(m.firstTimeRight * 4.2);
        return `
          <text x="8" y="${y + 16}" font-size="12" font-weight="600" fill="#1c1917" font-family="Plus Jakarta Sans, sans-serif">${m.id} (${m.product})</text>
          <rect x="190" y="${y}" width="${wComp}" height="14" rx="4" fill="#d6cfc7"></rect>
          <text x="${198 + wComp}" y="${y + 11}" font-size="11" fill="#57534e" font-family="IBM Plex Mono, monospace">${m.completionRate}%</text>
          <rect x="190" y="${y + 18}" width="${wFtr}" height="14" rx="4" fill="${m.firstTimeRight < 75 ? '#b91c1c' : '#15803d'}"></rect>
          <text x="${198 + wFtr}" y="${y + 29}" font-size="11" font-weight="600" fill="#1c1917" font-family="IBM Plex Mono, monospace">${m.firstTimeRight}% FTR | Ticket drop ${m.ticketDropPct}%</text>
        `;
      }).join('')}
    </svg>
  `;

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>05. Behavior Change vs. Completion Scorecard</h2>
        <p>Checking a course completion box tells you very little. Compare completion rates against first time right job executions and post training support ticket drops.</p>
      </div>
    </div>
    <div class="role-pills">
      ${products.map(p => `<button type="button" class="pill-btn ${state.scoreFilter === p ? 'is-active' : ''}" data-prod="${p}">${p}</button>`).join('')}
    </div>
    <div class="card" style="margin-bottom:18px;">
      <div class="chart-wrap">${barsSvg}</div>
    </div>
    <div class="grid-3">
      ${mods.map(m => {
        const gap = m.completionRate - m.firstTimeRight;
        return `
          <article class="card">
            <div class="tag-row">
              <span class="badge badge-blue">${m.product}</span>
              <span class="badge ${gap > 10 ? 'badge-red' : 'badge-green'}">Gap: ${gap} pts</span>
            </div>
            <h3>${m.id}: ${m.title}</h3>
            <p style="font-size:0.88rem;color:var(--muted);">Completion: <strong>${m.completionRate}%</strong> | First Time Right: <strong>${m.firstTimeRight}%</strong> | Ticket Drop: <strong>${m.ticketDropPct}%</strong></p>
            <p style="font-size:0.85rem;margin:0;">${gap > 10 ? 'Action needed: high completion with weak execution means the lesson needs a hands on troubleshooting drill.' : 'Healthy transfer: learners run jobs cleanly on their first production attempt.'}</p>
          </article>
        `;
      }).join('')}
    </div>
  `;

  el.querySelectorAll('[data-prod]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.scoreFilter = btn.dataset.prod;
      saveState();
      renderScorecard();
    });
  });
}

function renderSme() {
  const el = document.getElementById('panel-sme');
  const active = state.smeQueue.find(s => s.id === state.selectedSmeId) || state.smeQueue[0];
  const draftMsg = `Hey ${active.engineer.split(' ')[0]}, quick 3 minute async check on ${active.topic} so I do not book a 60 minute meeting on your calendar:

1. ${active.questions[0]}
2. ${active.questions[1]}
3. ${active.questions[2]}

Short bullet replies or a 45 second voice note work great. Thanks!`;

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>06. SME Influence &amp; Review Nudge Queue</h2>
        <p>Busy engineers rarely have an hour for a curriculum sync. Send targeted 3 question async checks that earn fast technical sign off without needing direct reporting authority.</p>
      </div>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>Engineering Reviewers</h3>
        <div class="stack-list">
          ${state.smeQueue.map(s => `
            <div class="ticket-item ${s.id === active.id ? 'is-flagged' : ''}" style="cursor:pointer;" data-sme-pick="${s.id}">
              <div class="ticket-top">
                <strong>${s.engineer}</strong>
                <span class="badge ${s.status === 'Reviewed Today' ? 'badge-green' : 'badge-amber'}">${s.status}</span>
              </div>
              <p style="margin:0;font-size:0.86rem;color:var(--muted);">${s.team} | ${s.topic}</p>
            </div>
          `).join('')}
        </div>
      </div>
      <div class="card">
        <h3>Auto Drafted 3 Question Async Check</h3>
        <p style="font-size:0.88rem;color:var(--muted);">Ready to drop into Slack or Teams for ${active.engineer}.</p>
        <div class="code-box" style="margin-bottom:14px;">${draftMsg}</div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <button type="button" class="primary-btn" id="copyNudgeBtn">Copy Async Check</button>
          <button type="button" class="secondary-btn" id="markReviewedBtn">Mark Reviewed Today</button>
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-sme-pick]').forEach(row => {
    row.addEventListener('click', () => {
      state.selectedSmeId = row.dataset.smePick;
      saveState();
      renderSme();
    });
  });

  el.querySelector('#copyNudgeBtn').addEventListener('click', () => copyText(draftMsg, 'Async SME check'));
  el.querySelector('#markReviewedBtn').addEventListener('click', () => {
    active.status = 'Reviewed Today';
    saveState();
    showToast(active.engineer + ' marked reviewed');
    renderSme();
  });
}

function renderGames() {
  const el = document.getElementById('panel-games');
  const orderedJobs = state.gameOrder.map(id => BATCH_GAME_JOBS.find(j => j.id === id));
  const correctCount = orderedJobs.filter((j, idx) => j.correctPos === idx).length;
  const allCorrect = state.gameChecked && correctCount === BATCH_GAME_JOBS.length;

  const hAnswered = Object.keys(state.hallucinationPicks).length;
  const hScore = HALLUCINATION_SNIPPETS.filter(s => {
    const pick = state.hallucinationPicks[s.id];
    if (pick === undefined) return false;
    return (pick === 'blunder') === s.isBlunder;
  }).length;

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>Desk Break Lab: Two Quick Orchestration Games</h2>
        <p>Built just for fun between interviews. Test batch dependency ordering before the 08:00 standup, then catch two dangerous AI syntax mistakes before publishing.</p>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <div class="ticket-top">
          <h3>Game 1: 3:00 AM Batch Job Roulette</h3>
          <span class="badge ${state.gameSeconds <= 15 ? 'badge-red' : 'badge-amber'}" id="batchClock">00:${String(state.gameSeconds).padStart(2, '0')} left</span>
        </div>
        <p style="font-size:0.88rem;color:var(--muted);">Five overnight jobs at Regalata Themall Inc. dropped out of order. Move them into the exact upstream to downstream run sequence before standup hits 08:00.</p>
        <div class="stack-list" style="margin:14px 0;">
          ${orderedJobs.map((j, idx) => {
            const slotOk = state.gameChecked && j.correctPos === idx;
            const slotBad = state.gameChecked && j.correctPos !== idx;
            return `
              <div class="job-slot" style="${slotOk ? 'border-color:#15803d;background:#f0fdf4;' : slotBad ? 'border-color:#b91c1c;background:#fef2f2;' : ''}">
                <div>
                  <strong>Slot ${idx + 1}: ${j.name.replace(/^\d+\.\s*/, '')}</strong>
                  <div style="font-size:0.82rem;color:var(--muted);">${j.clue}</div>
                </div>
                <div class="job-order-controls">
                  <button type="button" class="mini-btn move-up" data-idx="${idx}" ${idx === 0 ? 'disabled' : ''}>Up</button>
                  <button type="button" class="mini-btn move-down" data-idx="${idx}" ${idx === orderedJobs.length - 1 ? 'disabled' : ''}>Down</button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
          <button type="button" class="primary-btn" id="startClockBtn">${state.gameTimerActive ? 'Clock Running' : 'Start 60s Clock'}</button>
          <button type="button" class="secondary-btn" id="checkOrderBtn">Validate Sequence</button>
          <button type="button" class="secondary-btn" id="shuffleJobsBtn">Shuffle</button>
        </div>
        ${state.gameChecked ? `<p style="margin:12px 0 0;font-weight:700;color:${allCorrect ? 'var(--green)' : 'var(--accent-dark)'};">${allCorrect ? 'Clean run! All 5 dependencies fired before 08:00 with nobody paged.' : correctCount + ' of 5 slots right. Check the upstream clues and adjust the red slots.'}</p>` : ''}
      </section>

      <section class="card">
        <div class="ticket-top">
          <h3>Game 2: Prompt vs. Hallucination</h3>
          <span class="badge badge-blue">Score: ${hScore} / ${HALLUCINATION_SNIPPETS.length}</span>
        </div>
        <p style="font-size:0.88rem;color:var(--muted);">Five AI drafted lesson snippets are sitting in your approval queue. Three are safe. Two hide serious automation blunders. Catch them before customers copy them.</p>
        <div class="stack-list" style="margin-top:14px;">
          ${HALLUCINATION_SNIPPETS.map(s => {
            const pick = state.hallucinationPicks[s.id];
            const answered = pick !== undefined;
            const right = answered && ((pick === 'blunder') === s.isBlunder);
            return `
              <div class="snippet-card">
                <div class="tag-row"><span class="badge badge-neutral">${s.product}</span></div>
                <p style="font-size:0.9rem;margin:0 0 10px;">"${s.snippet}"</p>
                <div style="display:flex;gap:8px;flex-wrap:wrap;">
                  <button type="button" class="secondary-btn h-pick" data-hid="${s.id}" data-choice="clean" ${answered ? 'disabled' : ''}>Approve Clean</button>
                  <button type="button" class="secondary-btn h-pick" data-hid="${s.id}" data-choice="blunder" ${answered ? 'disabled' : ''}>Flag Blunder</button>
                </div>
                ${answered ? `<p style="margin:10px 0 0;font-size:0.84rem;color:${right ? 'var(--green)' : 'var(--accent-dark)'};"><strong>${right ? 'Good catch.' : 'Missed that one.'}</strong> ${s.explanation}</p>` : ''}
              </div>
            `;
          }).join('')}
        </div>
        ${hAnswered === HALLUCINATION_SNIPPETS.length ? '<button type="button" class="secondary-btn" id="resetHallucinationBtn" style="margin-top:12px;">Play Again</button>' : ''}
      </section>
    </div>
  `;

  el.querySelectorAll('.move-up').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.idx);
      [state.gameOrder[i - 1], state.gameOrder[i]] = [state.gameOrder[i], state.gameOrder[i - 1]];
      state.gameChecked = false;
      saveState();
      renderGames();
    });
  });

  el.querySelectorAll('.move-down').forEach(btn => {
    btn.addEventListener('click', () => {
      const i = Number(btn.dataset.idx);
      [state.gameOrder[i + 1], state.gameOrder[i]] = [state.gameOrder[i], state.gameOrder[i + 1]];
      state.gameChecked = false;
      saveState();
      renderGames();
    });
  });

  el.querySelector('#checkOrderBtn').addEventListener('click', () => {
    state.gameChecked = true;
    clearInterval(batchTimerHandle);
    state.gameTimerActive = false;
    saveState();
    renderGames();
  });

  el.querySelector('#shuffleJobsBtn').addEventListener('click', () => {
    clearInterval(batchTimerHandle);
    state.gameTimerActive = false;
    state.gameSeconds = 60;
    state.gameChecked = false;
    state.gameOrder = ['J4', 'J2', 'J5', 'J1', 'J3'];
    saveState();
    renderGames();
  });

  el.querySelector('#startClockBtn').addEventListener('click', () => {
    if (state.gameTimerActive) return;
    state.gameSeconds = 60;
    state.gameTimerActive = true;
    state.gameChecked = false;
    clearInterval(batchTimerHandle);
    batchTimerHandle = setInterval(() => {
      state.gameSeconds -= 1;
      const clock = document.getElementById('batchClock');
      if (clock) clock.textContent = '00:' + String(Math.max(0, state.gameSeconds)).padStart(2, '0') + ' left';
      if (state.gameSeconds <= 0) {
        clearInterval(batchTimerHandle);
        state.gameTimerActive = false;
        state.gameChecked = true;
        renderGames();
      }
    }, 1000);
    renderGames();
  });

  el.querySelectorAll('.h-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      state.hallucinationPicks[btn.dataset.hid] = btn.dataset.choice;
      saveState();
      renderGames();
    });
  });

  const resetH = el.querySelector('#resetHallucinationBtn');
  if (resetH) {
    resetH.addEventListener('click', () => {
      state.hallucinationPicks = {};
      saveState();
      renderGames();
    });
  }
}

function renderAll() {
  updateTopBar();
  renderRadar();
  renderPaths();
  renderContext();
  renderHandoff();
  renderScorecard();
  renderSme();
  renderGames();
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.activeTab = btn.dataset.tab;
    saveState();
    renderAll();
  });
});

document.querySelectorAll('.view-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    state.viewMode = btn.dataset.view;
    saveState();
    renderAll();
  });
});

document.getElementById('resetDemoBtn').addEventListener('click', () => {
  clearInterval(batchTimerHandle);
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  showToast('Studio reset to default data');
  renderAll();
});

const noteModal = document.getElementById('noteModal');
document.getElementById('personalNoteBtn').addEventListener('click', () => { noteModal.hidden = false; });
document.getElementById('closeNoteModal').addEventListener('click', () => { noteModal.hidden = true; });
noteModal.addEventListener('click', e => { if (e.target === noteModal) noteModal.hidden = true; });

renderAll();
