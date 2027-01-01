import {
  GTM_TRACKS,
  LEGACY_LIBRARY_DOCS,
  CAPABILITY_SKILLS,
  AI_PLAYBOOK_DRAFTS,
  FILE_RESCUE_CARDS,
  ASYNC_SCENARIOS
} from '/projects/dropbox-enablement/js/data.js';

const STORAGE_KEY = 'cgibsonlab_dropbox_enablement_v1';

const defaultState = () => ({
  activeTab: 'onboarding',
  viewMode: 'ops',
  selectedTrack: 'Acquisition',
  auditRun: false,
  selectedSkillId: 'sk2',
  playbookIdx: 0,
  gateChecks: {},
  publishedIds: [],
  rescueIdx: 0,
  rescueScore: 0,
  rescueDone: false,
  rescueSeconds: 45,
  rescueRunning: false,
  asyncIdx: 0,
  asyncScore: 0,
  asyncDone: false,
  asyncSeconds: 8,
  asyncRunning: false,
  asyncLastFeedback: ''
});

let state = loadState();
let rescueTimer = null;
let asyncTimer = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState(), ...JSON.parse(raw), rescueRunning: false, asyncRunning: false } : defaultState();
  } catch {
    return defaultState();
  }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, rescueRunning: false, asyncRunning: false })); } catch {}
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2500);
}

function updateChrome() {
  const isDual = ['onboarding', 'library'].includes(state.activeTab);
  document.getElementById('dualViewWrap').hidden = !isDual;
  const badge = document.getElementById('opsOnlyBadge');
  badge.hidden = isDual;
  badge.textContent = state.activeTab === 'games' ? 'Desk Break Mini Games' : 'Enablement Ops Workspace';

  document.querySelectorAll('.view-btn').forEach(b => {
    const on = b.dataset.view === state.viewMode;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  document.querySelectorAll('.tab-btn').forEach(b => {
    const on = b.dataset.tab === state.activeTab;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('.tool-panel').forEach(p => {
    const on = p.id === 'panel-' + state.activeTab;
    p.hidden = !on;
    p.classList.toggle('is-active', on);
  });

  document.getElementById('statLibrary').textContent = state.auditRun ? '6' : '14';
  document.getElementById('statRetired').textContent = state.auditRun ? '8' : '0';
}

function renderOnboarding() {
  const el = document.getElementById('panel-onboarding');
  const tracks = Object.keys(GTM_TRACKS);
  const tr = GTM_TRACKS[state.selectedTrack];
  const isRep = state.viewMode === 'rep';

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>01. Role Tailored GTM Onboarding Paths</h2>
        <p>${isRep ? 'Shared Dropbox Business foundations branching into clear Day 15, Day 30, and Day 60 milestones with short manager check in guides.' : 'Monitor track ownership, Virtual First async pacing, and where course completions diverge from observed field execution.'}</p>
      </div>
    </div>
    <div class="pill-row">
      ${tracks.map(t => `<button type="button" class="pill-btn ${state.selectedTrack === t ? 'is-active' : ''}" data-track="${t}">${t}</button>`).join('')}
    </div>
    <div class="card" style="margin-bottom:18px;">
      <div class="item-top">
        <strong>Shared Foundation Layer (${state.selectedTrack} Track)</strong>
        ${isRep ? '<span class="badge badge-blue">Virtual First Pacing</span>' : `<span class="badge badge-amber">Owner: ${tr.opsOwner} | Completion ${tr.completionPct}% vs Observed ${tr.observedPct}%</span>`}
      </div>
      <p style="margin:0;color:var(--muted);font-size:0.92rem;">${tr.foundations}</p>
    </div>
    <div class="grid-3">
      ${tr.milestones.map(m => `
        <article class="card">
          <span class="badge badge-blue" style="margin-bottom:8px;">${m.day}</span>
          <h3>${m.focus}</h3>
          <div class="item-box" style="background:var(--bg);margin-top:12px;">
            <strong style="font-size:0.8rem;display:block;margin-bottom:4px;">${isRep ? 'Manager Check In Guide' : 'Observed Evidence Gate'}</strong>
            <p style="margin:0;font-size:0.85rem;color:var(--muted);">${m.managerCheck}</p>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  el.querySelectorAll('[data-track]').forEach(b => {
    b.addEventListener('click', () => { state.selectedTrack = b.dataset.track; saveState(); renderOnboarding(); });
  });
}

function renderLibrary() {
  const el = document.getElementById('panel-library');
  const isRep = state.viewMode === 'rep';
  const verified = LEGACY_LIBRARY_DOCS.filter(d => d.status === 'verified');
  const dupes = LEGACY_LIBRARY_DOCS.filter(d => d.status === 'duplicate');
  const stale = LEGACY_LIBRARY_DOCS.filter(d => d.status === 'stale');

  if (isRep) {
    el.innerHTML = `
      <div class="panel-head">
        <div>
          <h2>02. Verified Playbook Library (Rep &amp; Manager View)</h2>
          <p>Reps only ever see clean, owner verified playbooks so nobody accidentally pulls last year's pricing sheet before a call.</p>
        </div>
      </div>
      <div class="grid-2">
        ${verified.map(d => `
          <article class="card">
            <div class="item-top">
              <strong>${d.title}</strong>
              <span class="badge badge-green">Verified</span>
            </div>
            <p style="margin:0 0 8px;font-size:0.88rem;color:var(--muted);">${d.note}</p>
            <span class="badge badge-neutral">Owner: ${d.owner} | Next Review: ${d.reviewDate}</span>
          </article>
        `).join('')}
      </div>
    `;
    return;
  }

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>02. Content Library Transition &amp; Retirement Ledger</h2>
        <p>Audit gaps, duplicates, and expired decks across a Highspot and platform migration so AI search never quotes stale pricing or messaging.</p>
      </div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;">
        <button type="button" class="primary-btn" id="runAuditBtn">${state.auditRun ? 'Reset to 14 Messy Legacy Docs' : 'Run Library Transition Audit'}</button>
        ${state.auditRun ? '<button type="button" class="secondary-btn" id="jumpReadinessBtn">Inspect Readiness Gap in Tool 03</button>' : ''}
      </div>
    </div>

    ${state.auditRun ? `
      <div class="grid-3">
        <div class="card">
          <div class="item-top"><h3>Keep &amp; Migrate (6)</h3><span class="badge badge-green">Owner Assigned</span></div>
          <div class="stack-list">
            ${verified.map(d => `<div class="item-box is-clean"><strong>${d.title}</strong><div style="font-size:0.8rem;color:var(--muted);margin-top:4px;">Owner: ${d.owner} | Review: ${d.reviewDate}</div></div>`).join('')}
          </div>
        </div>
        <div class="card">
          <div class="item-top"><h3>Merge Duplicates (4)</h3><span class="badge badge-amber">De Index Copies</span></div>
          <div class="stack-list">
            ${dupes.map(d => `<div class="item-box is-dup"><strong>${d.title}</strong><div style="font-size:0.8rem;color:var(--muted);margin-top:4px;">${d.note}</div></div>`).join('')}
          </div>
        </div>
        <div class="card">
          <div class="item-top"><h3>Retire Stale Decks (4)</h3><span class="badge badge-red">Blocked From AI Search</span></div>
          <div class="stack-list">
            ${stale.map(d => `<div class="item-box is-stale"><strong>${d.title}</strong><div style="font-size:0.8rem;color:var(--muted);margin-top:4px;">${d.note}</div></div>`).join('')}
          </div>
        </div>
      </div>
    ` : `
      <div class="card">
        <div class="item-top">
          <h3>Pre Migration Unsorted Repository (14 Files)</h3>
          <span class="badge badge-red">AI Search Poisoning Risk Active</span>
        </div>
        <p style="font-size:0.88rem;color:var(--muted);margin-bottom:14px;">Click <strong>Run Library Transition Audit</strong> above to separate verified playbooks from duplicates and expired pricing decks.</p>
        <div class="grid-2">
          ${LEGACY_LIBRARY_DOCS.map(d => `
            <div class="item-box">
              <div class="item-top"><strong>${d.title}</strong><span class="badge badge-neutral">${d.owner}</span></div>
              <span style="font-size:0.8rem;color:var(--muted);">Review cycle: ${d.reviewDate}</span>
            </div>
          `).join('')}
        </div>
      </div>
    `}
  `;

  el.querySelector('#runAuditBtn').addEventListener('click', () => {
    state.auditRun = !state.auditRun;
    saveState();
    showToast(state.auditRun ? '14 legacy files collapsed into 6 verified playbooks' : 'Restored pre migration repository');
    renderAll();
  });

  el.querySelector('#jumpReadinessBtn')?.addEventListener('click', () => {
    state.activeTab = 'readiness';
    saveState();
    renderAll();
  });
}

function renderReadiness() {
  const el = document.getElementById('panel-readiness');
  const activeSkill = CAPABILITY_SKILLS.find(s => s.id === state.selectedSkillId) || CAPABILITY_SKILLS[0];

  const svgBars = CAPABILITY_SKILLS.map((s, i) => {
    const y = 32 + i * 56;
    const wComp = Math.round(s.completion * 3.8);
    const wObs = Math.round(s.observed * 3.8);
    return `
      <text x="4" y="${y + 15}" font-size="11.5" font-weight="700" fill="#1e1919" font-family="Plus Jakarta Sans, sans-serif">${s.name}</text>
      <rect x="210" y="${y}" width="${wComp}" height="13" rx="4" fill="#d6d0cb"></rect>
      <text x="${216 + wComp}" y="${y + 10}" font-size="10.5" fill="#5c5450" font-family="IBM Plex Mono, monospace">${s.completion}% completed</text>
      <rect x="210" y="${y + 17}" width="${wObs}" height="13" rx="4" fill="${s.observed < 55 ? '#c81e1e' : '#0061ff'}"></rect>
      <text x="${216 + wObs}" y="${y + 27}" font-size="10.5" font-weight="700" fill="#1e1919" font-family="IBM Plex Mono, monospace">${s.observed}% observed</text>
    `;
  }).join('');

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>03. Demonstrated Capability vs. Completion Tracker</h2>
        <p>Distinguish observed field capability from assumed business impact. A 94% course completion score hides a 58% observed readiness score until managers test live skills.</p>
      </div>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>Completion Rate (94% Avg) vs. Observed Readiness (58% Avg)</h3>
        <svg viewBox="0 0 670 264" width="100%" role="img" aria-label="Course completion compared to demonstrated field readiness">
          <text x="210" y="16" font-size="10.5" fill="#5c5450" font-family="IBM Plex Mono, monospace">Grey: Course Clicked Done | Blue/Red: Manager Observed Skill</text>
          ${svgBars}
        </svg>
        <div class="pill-row" style="margin-top:12px;margin-bottom:0;">
          ${CAPABILITY_SKILLS.map(s => `<button type="button" class="pill-btn ${s.id === activeSkill.id ? 'is-active' : ''}" data-sk="${s.id}">${s.name}</button>`).join('')}
        </div>
      </div>

      <div class="card">
        <div class="item-top">
          <h3>Coaching Prescription: ${activeSkill.name}</h3>
          <span class="badge ${activeSkill.observed < 55 ? 'badge-red' : 'badge-amber'}">Gap: ${activeSkill.completion - activeSkill.observed} pts</span>
        </div>
        <p style="font-size:0.88rem;color:var(--muted);">Course Completion: <strong>${activeSkill.completion}%</strong> | Observed Readiness: <strong>${activeSkill.observed}%</strong> | Field Usage: <strong>${activeSkill.fieldUsage}</strong></p>
        <div class="item-box is-clean" style="margin:14px 0;">
          <strong style="display:block;margin-bottom:6px;">5 Minute Manager Coaching Role Play</strong>
          <p style="margin:0;font-size:0.9rem;">${activeSkill.coachPrompt}</p>
        </div>
        <p style="margin:0;font-size:0.84rem;color:var(--muted);">Why this works: short targeted practice moves observed readiness faster than assigning another 45 minute video module.</p>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-sk]').forEach(b => {
    b.addEventListener('click', () => { state.selectedSkillId = b.dataset.sk; saveState(); renderReadiness(); });
  });
}

function renderGate() {
  const el = document.getElementById('panel-gate');
  const pb = AI_PLAYBOOK_DRAFTS[state.playbookIdx];
  const allPassed = pb.gates.every(g => Boolean(state.gateChecks[pb.id + '_' + g.id]));
  const isPublished = state.publishedIds.includes(pb.id);

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>04. AI Drafted Playbook Review Gate</h2>
        <p>AI drafts the first structured pass quickly, then publication stays locked until a human enablement owner verifies accuracy, commercial nuance, and instructional clarity.</p>
      </div>
    </div>
    <div class="pill-row">
      ${AI_PLAYBOOK_DRAFTS.map((p, idx) => `<button type="button" class="pill-btn ${idx === state.playbookIdx ? 'is-active' : ''}" data-pb="${idx}">Draft 0${idx + 1}: ${p.title.split(':')[0]}</button>`).join('')}
    </div>
    <div class="grid-2">
      <div class="card">
        <span class="badge badge-blue" style="margin-bottom:8px;">AI Assisted First Draft</span>
        <h3>${pb.title}</h3>
        <div class="item-box" style="background:var(--bg);margin-top:10px;">
          <p style="margin:0;font-size:0.92rem;">${pb.draft}</p>
        </div>
      </div>
      <div class="card">
        <div class="item-top">
          <h3>Mandatory Human Judgment Gate</h3>
          <span class="badge ${isPublished ? 'badge-green' : allPassed ? 'badge-blue' : 'badge-red'}">${isPublished ? 'Published to Verified Library' : allPassed ? 'Ready to Publish' : 'Publish Locked'}</span>
        </div>
        <div class="stack-list" style="margin:12px 0 16px;">
          ${pb.gates.map(g => {
            const key = pb.id + '_' + g.id;
            return `<label class="check-row"><input type="checkbox" data-gate="${key}" ${state.gateChecks[key] ? 'checked' : ''}><span>${g.label}</span></label>`;
          }).join('')}
        </div>
        <button type="button" class="primary-btn" id="publishPbBtn" ${!allPassed || isPublished ? 'disabled' : ''}>${isPublished ? 'Published & Indexed Safely' : 'Approve & Publish to GTM Hub'}</button>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-pb]').forEach(b => {
    b.addEventListener('click', () => { state.playbookIdx = Number(b.dataset.pb); saveState(); renderGate(); });
  });
  el.querySelectorAll('[data-gate]').forEach(cb => {
    cb.addEventListener('change', () => { state.gateChecks[cb.dataset.gate] = cb.checked; saveState(); renderGate(); });
  });
  el.querySelector('#publishPbBtn').addEventListener('click', () => {
    if (!state.publishedIds.includes(pb.id)) state.publishedIds.push(pb.id);
    saveState();
    showToast('Playbook passed human review and published');
    renderGate();
  });
}

function renderGames() {
  const el = document.getElementById('panel-games');
  const card = FILE_RESCUE_CARDS[state.rescueIdx] || FILE_RESCUE_CARDS[0];
  const sc = ASYNC_SCENARIOS[state.asyncIdx] || ASYNC_SCENARIOS[0];

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>Desk Break Lab: Virtual First Mini Games</h2>
        <p>Rescue a chaotic shared folder before an AI assistant quotes the wrong pricing deck, then defuse six unnecessary meetings in 8 seconds each.</p>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <div class="item-top">
          <h3>Game 1: Final_v7_ACTUAL_FINAL.pdf</h3>
          <span class="badge ${state.rescueSeconds <= 10 ? 'badge-red' : 'badge-amber'}" id="rescueClock">00:${String(state.rescueSeconds).padStart(2, '0')}</span>
        </div>
        <p style="font-size:0.86rem;color:var(--muted);">Sort six messy files into Archive, Merge, or Verify before 45 seconds expire.</p>
        ${state.rescueDone ? `
          <div class="item-box is-clean" style="margin-top:12px;">
            <h3>Folder Rescue Score: ${state.rescueScore} / ${FILE_RESCUE_CARDS.length}</h3>
            <p style="margin:0 0 10px;">${state.rescueScore >= 5 ? 'Clean library! AI search will only quote verified docs.' : 'A couple stale files almost slipped through.'}</p>
            <button type="button" class="primary-btn" id="resetRescueBtn">Sort Again</button>
          </div>
        ` : `
          <div class="item-box" style="margin:12px 0;background:var(--bg);">
            <span class="badge badge-neutral" style="margin-bottom:6px;">File ${state.rescueIdx + 1} of ${FILE_RESCUE_CARDS.length}</span>
            <strong style="display:block;font-family:var(--font-mono);font-size:0.95rem;">${card.file}</strong>
            <span style="font-size:0.82rem;color:var(--muted);">${card.meta}</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <button type="button" class="secondary-btn r-act" data-act="archive">Archive Stale</button>
            <button type="button" class="secondary-btn r-act" data-act="merge">Merge Duplicate</button>
            <button type="button" class="secondary-btn r-act" data-act="verify">Keep Verified</button>
          </div>
          <button type="button" class="primary-btn" id="startRescueBtn">${state.rescueRunning ? 'Sprint Running' : 'Start 45s Sprint'}</button>
        `}
      </section>

      <section class="card">
        <div class="item-top">
          <h3>Game 2: Async or Sync? (Meeting Defuser)</h3>
          <span class="badge ${state.asyncSeconds <= 3 ? 'badge-red' : 'badge-blue'}" id="asyncClock">00:0${state.asyncSeconds}</span>
        </div>
        <p style="font-size:0.86rem;color:var(--muted);">Six classic Virtual First calls. Decide within 8 seconds how to protect calendars.</p>
        ${state.asyncDone ? `
          <div class="item-box is-clean" style="margin-top:12px;">
            <h3>Virtual First Score: ${state.asyncScore} / ${ASYNC_SCENARIOS.length}</h3>
            <p style="margin:0 0 10px;">You saved the team hours of unnecessary calendar blocks this week.</p>
            <button type="button" class="primary-btn" id="resetAsyncBtn">Play Again</button>
          </div>
        ` : `
          <div class="item-box" style="margin:12px 0;background:var(--bg);">
            <span class="badge badge-neutral" style="margin-bottom:6px;">Scenario ${state.asyncIdx + 1} of ${ASYNC_SCENARIOS.length}</span>
            <p style="margin:0;font-weight:600;">${sc.prompt}</p>
          </div>
          <div class="stack-list" style="margin-bottom:12px;">
            <button type="button" class="secondary-btn a-act" data-a="loom">2 Minute Loom or Written Doc</button>
            <button type="button" class="secondary-btn a-act" data-a="thread">Structured Comment Thread</button>
            <button type="button" class="secondary-btn a-act" data-a="call">Focused Live Call</button>
          </div>
          ${state.asyncLastFeedback ? `<p style="font-size:0.84rem;color:var(--accent-dark);margin:0 0 10px;">${state.asyncLastFeedback}</p>` : ''}
          <button type="button" class="primary-btn" id="startAsyncBtn">${state.asyncRunning ? '8s Clock Active' : 'Start 8s Per Card Timer'}</button>
        `}
      </section>
    </div>
  `;

  el.querySelectorAll('.r-act').forEach(b => {
    b.addEventListener('click', () => {
      if (b.dataset.act === card.answer) state.rescueScore += 1;
      showToast(b.dataset.act === card.answer ? 'Correct: ' + card.why : card.why);
      if (state.rescueIdx + 1 >= FILE_RESCUE_CARDS.length) {
        state.rescueDone = true;
        clearInterval(rescueTimer);
        state.rescueRunning = false;
      } else {
        state.rescueIdx += 1;
      }
      saveState();
      renderGames();
    });
  });

  el.querySelector('#startRescueBtn')?.addEventListener('click', () => {
    if (state.rescueRunning) return;
    state.rescueRunning = true;
    state.rescueSeconds = 45;
    clearInterval(rescueTimer);
    rescueTimer = setInterval(() => {
      state.rescueSeconds -= 1;
      const c = document.getElementById('rescueClock');
      if (c) c.textContent = '00:' + String(Math.max(0, state.rescueSeconds)).padStart(2, '0');
      if (state.rescueSeconds <= 0) {
        clearInterval(rescueTimer);
        state.rescueRunning = false;
        state.rescueDone = true;
        renderGames();
      }
    }, 1000);
    renderGames();
  });

  el.querySelector('#resetRescueBtn')?.addEventListener('click', () => {
    clearInterval(rescueTimer);
    state.rescueIdx = 0; state.rescueScore = 0; state.rescueDone = false; state.rescueSeconds = 45; state.rescueRunning = false;
    saveState(); renderGames();
  });

  el.querySelectorAll('.a-act').forEach(b => {
    b.addEventListener('click', () => {
      const ok = b.dataset.a === sc.answer;
      if (ok) state.asyncScore += 1;
      state.asyncLastFeedback = (ok ? 'Nice call. ' : 'Better fit: ') + sc.why;
      state.asyncSeconds = 8;
      if (state.asyncIdx + 1 >= ASYNC_SCENARIOS.length) {
        state.asyncDone = true;
        clearInterval(asyncTimer);
        state.asyncRunning = false;
      } else {
        state.asyncIdx += 1;
      }
      saveState();
      renderGames();
    });
  });

  el.querySelector('#startAsyncBtn')?.addEventListener('click', () => {
    if (state.asyncRunning) return;
    state.asyncRunning = true;
    state.asyncSeconds = 8;
    clearInterval(asyncTimer);
    asyncTimer = setInterval(() => {
      state.asyncSeconds -= 1;
      const c = document.getElementById('asyncClock');
      if (c) c.textContent = '00:0' + Math.max(0, state.asyncSeconds);
      if (state.asyncSeconds <= 0) {
        state.asyncSeconds = 8;
        if (state.asyncIdx + 1 >= ASYNC_SCENARIOS.length) {
          clearInterval(asyncTimer);
          state.asyncRunning = false;
          state.asyncDone = true;
        } else {
          state.asyncIdx += 1;
        }
        renderGames();
      }
    }, 1000);
    renderGames();
  });

  el.querySelector('#resetAsyncBtn')?.addEventListener('click', () => {
    clearInterval(asyncTimer);
    state.asyncIdx = 0; state.asyncScore = 0; state.asyncDone = false; state.asyncSeconds = 8; state.asyncRunning = false; state.asyncLastFeedback = '';
    saveState(); renderGames();
  });
}

function renderAll() {
  updateChrome();
  renderOnboarding();
  renderLibrary();
  renderReadiness();
  renderGate();
  renderGames();
}

document.querySelectorAll('.tab-btn').forEach(b => {
  b.addEventListener('click', () => { state.activeTab = b.dataset.tab; saveState(); renderAll(); });
});
document.querySelectorAll('.view-btn').forEach(b => {
  b.addEventListener('click', () => { state.viewMode = b.dataset.view; saveState(); renderAll(); });
});
document.getElementById('resetDemoBtn').addEventListener('click', () => {
  clearInterval(rescueTimer); clearInterval(asyncTimer);
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  showToast('Dropbox enablement hub reset');
  renderAll();
});

const noteModal = document.getElementById('noteModal');
document.getElementById('personalNoteBtn').addEventListener('click', () => { noteModal.hidden = false; });
document.getElementById('closeNoteModal').addEventListener('click', () => { noteModal.hidden = true; });
noteModal.addEventListener('click', e => { if (e.target === noteModal) noteModal.hidden = true; });

renderAll();
