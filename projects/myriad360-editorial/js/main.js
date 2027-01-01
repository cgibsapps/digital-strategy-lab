import {
  SCENARIOS,
  SME_INTERVIEW_KITS,
  INITIAL_QUEUE,
  REDPEN_SAMPLES,
  REDPEN_RULES,
  BINGO_QUESTIONS,
  WHITEBOARD_BLOCKS
} from '/projects/myriad360-editorial/js/data.js';

const STORAGE_KEY = 'cgibsonlab_myriad360_desk_v1';

const defaultState = () => ({
  activeTab: 'prism',
  viewMode: 'editorial',
  scenarioId: 'enterprise-ai',
  translated: false,
  audienceTab: 'ciso',
  claimChecks: {},
  interviewPractice: 'Enterprise AI',
  interviewNotes: {
    0: 'Fourteen finance analysts were pasting vendor contracts into public chat sites to summarize renewal dates.',
    1: 'SharePoint Online with Entra ID groups already manages every folder clearance.',
    2: 'Initial pilot averaged 6.4s latency until we pinned private GPU nodes inside US east.',
    3: 'Median response time dropped to 1.8s with 92% analyst adoption in month one.',
    4: 'Buyers assume private AI requires rebuilding their whole permission tree from scratch.'
  },
  queueFilter: 'All',
  queueItems: JSON.parse(JSON.stringify(INITIAL_QUEUE)),
  redpenText: REDPEN_SAMPLES[0].text,
  bingoIdx: 0,
  bingoScore: 0,
  bingoDone: false,
  bingoSeconds: 45,
  bingoRunning: false,
  wbPlaced: [],
  wbChecked: false
});

let state = loadState();
let bingoInterval = null;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState();
    return { ...defaultState(), ...JSON.parse(raw), bingoRunning: false };
  } catch {
    return defaultState();
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, bingoRunning: false }));
  } catch {}
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2600);
}

function copyText(text, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => showToast(label + ' copied'));
  } else {
    showToast('Ready to copy');
  }
}

function getScenario() {
  return SCENARIOS.find(s => s.id === state.scenarioId) || SCENARIOS[0];
}

function isAccuracyUnlocked(sc) {
  return sc.accuracyClaims.every((_, idx) => Boolean(state.claimChecks[sc.id + '_' + idx]));
}

function updateChrome() {
  const isDual = ['prism', 'interview'].includes(state.activeTab);
  document.getElementById('dualViewWrap').hidden = !isDual;
  const badge = document.getElementById('editorialOnlyBadge');
  badge.hidden = isDual;
  badge.textContent = state.activeTab === 'games' ? 'Desk Break Mini Games' : 'Editorial Desk Workspace';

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

  const sc = getScenario();
  document.getElementById('statLockState').textContent = isAccuracyUnlocked(sc) ? 'Verified' : 'Locked';
  document.getElementById('statQueueCount').textContent = String(state.queueItems.length);
  const totalFluff = SCENARIOS.reduce((sum, s) => sum + s.fluffStripped, 0);
  document.getElementById('statFluffCut').textContent = String(totalFluff);
}

function renderPrism() {
  const el = document.getElementById('panel-prism');
  const sc = getScenario();
  const unlocked = isAccuracyUnlocked(sc);
  const aud = sc.audiences[state.audienceTab];
  const isBuyer = state.viewMode === 'buyer';

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>01. Multi Audience Technical Story Prism</h2>
        <p>${isBuyer ? 'Finished, fluff free reader views ready for CISOs, technical evaluators, and sales discovery calls.' : 'Take one 15 minute architect brain dump and split the exact same verified facts across four Myriad360 readers while locking technical claims for SME sign off.'}</p>
      </div>
      <button type="button" class="primary-btn" id="runPrismBtn">${state.translated ? 'Translator Active (Switch Readers Below)' : 'Run the 4 Audience Translator'}</button>
    </div>

    <div class="pill-row">
      ${SCENARIOS.map(s => `<button type="button" class="pill-btn ${s.id === sc.id ? 'is-active' : ''}" data-sc="${s.id}">${s.practice}: ${s.title.split(' ').slice(0, 4).join(' ')}...</button>`).join('')}
    </div>

    <div class="${isBuyer ? '' : 'grid-2'}">
      ${isBuyer ? '' : `
      <div class="stack-list">
        <div class="card">
          <div class="tag-row">
            <span class="badge badge-blue">${sc.practice}</span>
            <span class="badge badge-neutral">15 Min Architect Notes</span>
          </div>
          <h3>Raw Brain Dump: ${sc.architect}</h3>
          <p style="font-size:0.92rem;color:var(--muted);margin:0;">"${sc.rawDump}"</p>
        </div>

        <div class="card">
          <div class="item-top">
            <h3>Technical Accuracy Lock</h3>
            <span class="badge ${unlocked ? 'badge-green' : 'badge-red'}">${unlocked ? 'SME Verified: Export Unlocked' : 'Locked Pending SME Sign Off'}</span>
          </div>
          <p style="font-size:0.86rem;color:var(--muted);margin:0 0 12px;">Every technical number or security claim stays locked from external publishing until the solutions architect confirms accuracy.</p>
          <div class="stack-list">
            ${sc.accuracyClaims.map((claim, idx) => {
              const k = sc.id + '_' + idx;
              const ck = Boolean(state.claimChecks[k]);
              return `<label class="check-row"><input type="checkbox" data-claim="${k}" ${ck ? 'checked' : ''}><span>${claim}</span></label>`;
            }).join('')}
          </div>
        </div>
      </div>`}

      <div class="card">
        <div class="item-top">
          <h3>${sc.title}</h3>
          <span class="badge badge-green">${sc.fluffStripped} Vendor Clichés Stripped</span>
        </div>
        <div class="pill-row" style="margin-top:12px;">
          ${Object.entries(sc.audiences).map(([key, obj]) => `
            <button type="button" class="pill-btn ${state.audienceTab === key ? 'is-active' : ''}" data-aud="${key}">${obj.label}</button>
          `).join('')}
        </div>
        ${state.translated || isBuyer ? `
          <div class="item-box" style="background:var(--surface-alt);">
            <div class="tag-row">
              <span class="badge badge-blue">${aud.label}</span>
              <span class="badge ${unlocked ? 'badge-green' : 'badge-amber'}">${unlocked ? 'SME Sign Off Complete' : 'Internal Draft Only'}</span>
            </div>
            <h3 style="font-family:var(--font-display);font-size:1.28rem;margin:0 0 8px;">${aud.headline}</h3>
            <p style="margin:0 0 10px;font-size:0.95rem;">${aud.body}</p>
            <p style="margin:0;font-size:0.86rem;color:var(--accent-dark);font-weight:600;">Proof Anchor: ${aud.proof}</p>
          </div>
          <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center;">
            <button type="button" class="primary-btn" id="copyAudBtn" ${!unlocked && !isBuyer ? 'disabled' : ''}>${unlocked || isBuyer ? 'Copy ' + aud.label : 'Unlock All 3 SME Checks to Export'}</button>
            <button type="button" class="secondary-btn" id="sendDesignBtn">Open Visual Spec in Tool 03</button>
          </div>
        ` : `
          <div class="item-box" style="text-align:center;padding:34px 20px;">
            <p style="margin:0 0 12px;color:var(--muted);">Click <strong>Run the 4 Audience Translator</strong> above to split this architect dump across CISO, IT Architect, Sales, and Client Story views.</p>
            <button type="button" class="primary-btn" id="inlineRunPrism">Run the 4 Audience Translator</button>
          </div>
        `}
      </div>
    </div>
  `;

  const triggerRun = () => {
    state.translated = true;
    saveState();
    showToast('Translated across all 4 Myriad360 audiences');
    renderAll();
  };
  el.querySelector('#runPrismBtn')?.addEventListener('click', triggerRun);
  el.querySelector('#inlineRunPrism')?.addEventListener('click', triggerRun);

  el.querySelectorAll('[data-sc]').forEach(b => {
    b.addEventListener('click', () => {
      state.scenarioId = b.dataset.sc;
      saveState();
      renderAll();
    });
  });

  el.querySelectorAll('[data-aud]').forEach(b => {
    b.addEventListener('click', () => {
      state.audienceTab = b.dataset.aud;
      state.translated = true;
      saveState();
      renderPrism();
    });
  });

  el.querySelectorAll('[data-claim]').forEach(cb => {
    cb.addEventListener('change', () => {
      state.claimChecks[cb.dataset.claim] = cb.checked;
      saveState();
      renderAll();
    });
  });

  el.querySelector('#copyAudBtn')?.addEventListener('click', () => {
    copyText(`${aud.headline}\n\n${aud.body}\n\nProof: ${aud.proof}`, aud.label);
  });

  el.querySelector('#sendDesignBtn')?.addEventListener('click', () => {
    state.activeTab = 'handoff';
    saveState();
    renderAll();
  });
}

function renderInterview() {
  const el = document.getElementById('panel-interview');
  const practices = Object.keys(SME_INTERVIEW_KITS);
  const qs = SME_INTERVIEW_KITS[state.interviewPractice];
  const isBuyer = state.viewMode === 'buyer';

  if (isBuyer) {
    el.innerHTML = `
      <div class="panel-head">
        <div>
          <h2>02. Captured Client Proof Points (Buyer &amp; Sales View)</h2>
          <p>Clean takeaways extracted from our 15 minute architect briefing, ready to drop into discovery emails and decks.</p>
        </div>
      </div>
      <div class="card">
        <div class="tag-row"><span class="badge badge-blue">${state.interviewPractice}</span><span class="badge badge-green">15 Min Extraction Summary</span></div>
        <h3>Verified Proof Points</h3>
        <div class="stack-list">
          ${qs.map((q, i) => `
            <div class="item-box">
              <strong style="font-size:0.84rem;color:var(--muted);">${q}</strong>
              <p style="margin:6px 0 0;">${state.interviewNotes[i] || 'Capture note in Editorial Desk View.'}</p>
            </div>
          `).join('')}
        </div>
      </div>
    `;
    return;
  }

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>02. 15 Minute SME Interview Prep &amp; Extraction Builder</h2>
        <p>Solutions architects dread hour long meetings and blank docs. Pick a Myriad360 practice to pull five sharp questions that get real client proof out of an engineer in 15 minutes.</p>
      </div>
      <button type="button" class="primary-btn" id="copyInterviewBtn">Copy 15 Min Brief</button>
    </div>
    <div class="pill-row">
      ${practices.map(p => `<button type="button" class="pill-btn ${state.interviewPractice === p ? 'is-active' : ''}" data-prac="${p}">${p}</button>`).join('')}
    </div>
    <div class="stack-list">
      ${qs.map((q, idx) => `
        <div class="card">
          <div class="item-top">
            <strong>Question ${idx + 1} (3 Min Slot)</strong>
            <span class="badge badge-neutral">Proof Extraction</span>
          </div>
          <p style="margin:0 0 10px;font-weight:600;">${q}</p>
          <input type="text" class="text-input" data-note-idx="${idx}" value="${(state.interviewNotes[idx] || '').replace(/"/g, '&quot;')}" placeholder="Type quick bullet notes from the architect call...">
        </div>
      `).join('')}
    </div>
  `;

  el.querySelectorAll('[data-prac]').forEach(b => {
    b.addEventListener('click', () => {
      state.interviewPractice = b.dataset.prac;
      saveState();
      renderInterview();
    });
  });

  el.querySelectorAll('[data-note-idx]').forEach(inp => {
    inp.addEventListener('input', () => {
      state.interviewNotes[inp.dataset.noteIdx] = inp.value;
      saveState();
    });
  });

  el.querySelector('#copyInterviewBtn').addEventListener('click', () => {
    const out = qs.map((q, i) => `Q${i + 1}: ${q}\nNote: ${state.interviewNotes[i] || 'Pending'}`).join('\n\n');
    copyText(out, '15 min SME brief');
  });
}

function renderHandoff() {
  const el = document.getElementById('panel-handoff');
  const sc = getScenario();
  const spec = sc.diagramSpec;

  const svgNodes = spec.nodes.map((n, i) => {
    const x = 16 + i * 168;
    const arrow = i < spec.nodes.length - 1 ? `<line x1="${x + 146}" y1="48" x2="${x + 166}" y2="48" stroke="#0284c7" stroke-width="2.5"></line><polygon points="${x + 166},48 ${x + 158},43 ${x + 158},53" fill="#0284c7"></polygon>` : '';
    return `
      <rect x="${x}" y="14" width="146" height="68" rx="10" fill="#ffffff" stroke="#0284c7" stroke-width="1.8"></rect>
      <text x="${x + 10}" y="38" font-size="11.5" font-weight="700" fill="#0b1f3a" font-family="Plus Jakarta Sans, sans-serif">${n.title}</text>
      <text x="${x + 10}" y="58" font-size="10" fill="#475569" font-family="IBM Plex Mono, monospace">${n.note}</text>
      ${arrow}
    `;
  }).join('');

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>03. Source to Design Clean Handoff Pack</h2>
        <p>Designers should never receive a 9 page wall of prose and be told to "make it visual." Pair word capped copy blocks with a clear 5 node architecture flow before layout starts.</p>
      </div>
      <button type="button" class="primary-btn" id="copyDesignerBtn">Copy Designer Pack</button>
    </div>
    <div class="pill-row">
      ${SCENARIOS.map(s => `<button type="button" class="pill-btn ${s.id === sc.id ? 'is-active' : ''}" data-sc="${s.id}">${s.practice}</button>`).join('')}
    </div>
    <div class="card" style="margin-bottom:18px;">
      <div class="item-top">
        <h3>Visual Architecture Spec: ${sc.title}</h3>
        <span class="badge badge-blue">Diagram Rule: ${spec.wordCap}</span>
      </div>
      <div class="diagram-frame">
        <svg viewBox="0 0 860 98" width="100%" role="img" aria-label="Five node visual architecture diagram spec">${svgNodes}</svg>
      </div>
    </div>
    <div class="grid-3">
      ${spec.copyBlocks.map(cb => `
        <div class="card">
          <div class="tag-row"><span class="badge badge-amber">Cap: ${cb.cap}</span></div>
          <h3>${cb.zone}</h3>
          <p style="margin:0;font-size:0.92rem;">${cb.text}</p>
        </div>
      `).join('')}
    </div>
  `;

  el.querySelectorAll('[data-sc]').forEach(b => {
    b.addEventListener('click', () => {
      state.scenarioId = b.dataset.sc;
      saveState();
      renderHandoff();
    });
  });

  el.querySelector('#copyDesignerBtn').addEventListener('click', () => {
    const txt = `Design Pack: ${sc.title}\nNodes: ${spec.nodes.map(n => n.title + ' (' + n.note + ')').join(' -> ')}\nCopy Blocks: ${spec.copyBlocks.map(c => c.zone + ': ' + c.text).join(' | ')}`;
    copyText(txt, 'Designer handoff pack');
  });
}

function renderQueue() {
  const el = document.getElementById('panel-queue');
  const buckets = ['All', 'Core Narrative Assets', 'Sales Enablement One Pagers', 'Quick Refreshes'];
  const stages = ['Intake Triage', 'Editorial Draft', 'SME Accuracy Lock', 'Design Handoff', 'Ready to Publish'];
  const items = state.queueItems.filter(q => state.queueFilter === 'All' || q.bucket === state.queueFilter);

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>04. Editorial Queue &amp; Sales Request Triage</h2>
        <p>Mirrors Monday, SharePoint, and Highspot workflows so incoming sales requests get sorted cleanly into realistic production lanes instead of chaotic ad hoc fire drills.</p>
      </div>
    </div>
    <div class="pill-row">
      ${buckets.map(b => `<button type="button" class="pill-btn ${state.queueFilter === b ? 'is-active' : ''}" data-b="${b}">${b}</button>`).join('')}
    </div>
    <div class="grid-2">
      <div class="stack-list">
        ${items.map(item => `
          <div class="card">
            <div class="item-top">
              <strong>${item.id}: ${item.title}</strong>
              <span class="badge ${item.stage === 'Ready to Publish' ? 'badge-green' : 'badge-blue'}">${item.stage}</span>
            </div>
            <div class="tag-row">
              <span class="badge badge-neutral">${item.bucket}</span>
              <span class="badge badge-amber">Target: ${item.target}</span>
            </div>
            <p style="font-size:0.86rem;color:var(--muted);margin:0 0 10px;">Requested by ${item.requester}</p>
            <button type="button" class="secondary-btn advance-stage-btn" data-qid="${item.id}">Advance Review Stage</button>
          </div>
        `).join('')}
      </div>
      <div class="card">
        <h3>Log New Sales or Practice Ask</h3>
        <div class="stack-list">
          <input type="text" id="newReqTitle" class="text-input" placeholder="Asset title (e.g., Hybrid Cloud DR Battlecard)">
          <select id="newReqBucket" class="select-input">
            <option>Core Narrative Assets</option>
            <option>Sales Enablement One Pagers</option>
            <option>Quick Refreshes</option>
          </select>
          <input type="text" id="newReqOwner" class="text-input" placeholder="Requester name (e.g., Denise Alvarez)">
          <button type="button" class="primary-btn" id="addQueueBtn">Add to Editorial Queue</button>
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-b]').forEach(b => {
    b.addEventListener('click', () => {
      state.queueFilter = b.dataset.b;
      saveState();
      renderQueue();
    });
  });

  el.querySelectorAll('.advance-stage-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = state.queueItems.find(q => q.id === btn.dataset.qid);
      const idx = stages.indexOf(target.stage);
      target.stage = stages[(idx + 1) % stages.length];
      saveState();
      showToast(target.id + ' moved to ' + target.stage);
      renderAll();
    });
  });

  el.querySelector('#addQueueBtn').addEventListener('click', () => {
    const title = document.getElementById('newReqTitle').value.trim();
    if (!title) return showToast('Enter an asset title first');
    const bucket = document.getElementById('newReqBucket').value;
    const requester = document.getElementById('newReqOwner').value.trim() || 'Sales Desk';
    state.queueItems.unshift({
      id: 'MQ-' + (206 + state.queueItems.length),
      title,
      bucket,
      requester,
      stage: 'Intake Triage',
      target: 'Highspot'
    });
    saveState();
    showToast('Added to editorial queue');
    renderAll();
  });
}

function renderRedpen() {
  const el = document.getElementById('panel-redpen');
  const raw = state.redpenText;
  const hits = [];
  let highlighted = raw.replace(/</g, '&lt;');

  REDPEN_RULES.forEach(rule => {
    const rx = new RegExp('\\b' + rule.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
    if (rx.test(raw)) {
      hits.push(rule);
      highlighted = highlighted.replace(rx, m => `<span class="mark-red">${m}</span>`);
    }
  });

  const hasNumber = /\d+/.test(raw);
  const score = Math.max(12, 100 - hits.length * 11 - (hasNumber ? 0 : 18));

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>05. Buzzword &amp; Proof Point Red Pen Auditor</h2>
        <p>Paste any IT marketing paragraph or test the presets below. Flags unbacked vendor clichés, classic meeting filler, and missing customer outcomes immediately.</p>
      </div>
      <div class="tag-row">
        <span class="badge ${score >= 80 ? 'badge-green' : score >= 55 ? 'badge-amber' : 'badge-red'}">Editorial Honesty Score: ${score}/100</span>
      </div>
    </div>
    <div class="pill-row">
      ${REDPEN_SAMPLES.map((s, idx) => `<button type="button" class="pill-btn sample-rp" data-sidx="${idx}">${s.name}</button>`).join('')}
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>Draft Copy Input</h3>
        <textarea class="edit-area" id="redpenInput">${raw}</textarea>
        <div style="margin-top:12px;display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="primary-btn" id="autoCleanBtn">Apply Suggested Human Fixes</button>
        </div>
      </div>
      <div class="card">
        <h3>Live Red Pen Markup</h3>
        <div class="item-box" style="margin-bottom:14px;line-height:1.7;">${highlighted}</div>
        ${!hasNumber ? '<div class="item-box is-warn" style="margin-bottom:10px;"><strong>Missing Concrete Proof:</strong> No numbers, latency figures, cost savings, or timelines detected. Add one verifiable client outcome.</div>' : '<div class="item-box" style="border-color:#86efac;background:#f0fdf4;margin-bottom:10px;"><strong>Proof Check Passed:</strong> Contains verifiable numeric evidence.</div>'}
        <div class="stack-list">
          ${hits.length ? hits.map(h => `
            <div class="item-box">
              <strong>"${h.phrase}"</strong> <span class="badge badge-blue">Swap to: ${h.fix}</span>
              <p style="margin:6px 0 0;font-size:0.84rem;color:var(--muted);">${h.reason}</p>
            </div>
          `).join('') : '<p style="color:var(--green);font-weight:600;margin:0;">Clean draft! No flagged corporate clichés found.</p>'}
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('.sample-rp').forEach(b => {
    b.addEventListener('click', () => {
      state.redpenText = REDPEN_SAMPLES[Number(b.dataset.sidx)].text;
      saveState();
      renderRedpen();
    });
  });

  el.querySelector('#redpenInput').addEventListener('input', e => {
    state.redpenText = e.target.value;
    saveState();
    renderRedpen();
  });

  el.querySelector('#autoCleanBtn').addEventListener('click', () => {
    let cleaned = state.redpenText;
    REDPEN_RULES.forEach(rule => {
      const rx = new RegExp('\\b' + rule.phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'gi');
      cleaned = cleaned.replace(rx, rule.fix);
    });
    state.redpenText = cleaned;
    saveState();
    showToast('Swapped flagged clichés for direct language');
    renderRedpen();
  });
}

function renderGames() {
  const el = document.getElementById('panel-games');
  const q = BINGO_QUESTIONS[state.bingoIdx] || BINGO_QUESTIONS[0];
  const remainingBlocks = WHITEBOARD_BLOCKS.filter(b => !state.wbPlaced.includes(b.id));
  const wbCorrect = state.wbPlaced.length === 5 && state.wbPlaced.every((id, idx) => id === WHITEBOARD_BLOCKS[idx].id);

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>Desk Break Lab: Two Quick Editorial Games</h2>
        <p>Stretch your red pen muscles under a clock, then turn a solutions architect ramble into a clean 5 block whiteboard diagram.</p>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <div class="item-top">
          <h3>Game 1: IT Buzzword Bingo vs. Human Writing</h3>
          <span class="badge ${state.bingoSeconds <= 10 ? 'badge-red' : 'badge-amber'}" id="bingoTimer">00:${String(state.bingoSeconds).padStart(2, '0')}</span>
        </div>
        <p style="font-size:0.86rem;color:var(--muted);">Pick the sharpest human translation for six classic IT marketing sentences before 45 seconds expire.</p>
        ${state.bingoDone ? `
          <div class="item-box" style="background:var(--accent-soft);margin-top:12px;">
            <h3>Actual Human Writer Score: ${state.bingoScore} / ${BINGO_QUESTIONS.length}</h3>
            <p style="margin:0 0 12px;">${state.bingoScore >= 5 ? 'CISOs would actually finish reading your emails.' : 'Watch out for phrases like synergy and around the bend.'}</p>
            <button type="button" class="primary-btn" id="restartBingoBtn">Play Again</button>
          </div>
        ` : `
          <div class="item-box" style="margin:12px 0;">
            <span class="badge badge-neutral" style="margin-bottom:8px;">Card ${state.bingoIdx + 1} of ${BINGO_QUESTIONS.length}</span>
            <p style="font-weight:700;margin:0;">${q.fluff}</p>
          </div>
          <div class="stack-list">
            ${q.options.map((opt, idx) => `<button type="button" class="secondary-btn bingo-opt" style="text-align:left;" data-opt="${idx}">${opt}</button>`).join('')}
          </div>
          <div style="margin-top:12px;">
            <button type="button" class="primary-btn" id="startBingoClock">${state.bingoRunning ? 'Timer Active' : 'Start 45s Sprint Timer'}</button>
          </div>
        `}
      </section>

      <section class="card">
        <div class="item-top">
          <h3>Game 2: Diagram That Architecture</h3>
          <span class="badge badge-blue">${state.wbPlaced.length} / 5 Placed</span>
        </div>
        <p style="font-size:0.86rem;color:var(--muted);">Architect ramble: "Branch users sign in through SSO, hit our firewall with DLP inspection, query the private RBAC vector index, generate answers on isolated US GPUs, and archive everything to the SIEM."</p>
        <div class="slot-grid">
          ${[0, 1, 2, 3, 4].map(i => {
            const bid = state.wbPlaced[i];
            const obj = WHITEBOARD_BLOCKS.find(b => b.id === bid);
            return `<div class="arch-slot ${obj ? 'is-filled' : ''}"><strong>Slot ${i + 1}</strong><span>${obj ? obj.label.replace(/^\d+\.\s*/, '') : 'Click a block below'}</span></div>`;
          }).join('')}
        </div>
        <div class="pill-row">
          ${remainingBlocks.map(b => `<button type="button" class="secondary-btn wb-pick" data-wid="${b.id}">${b.label.replace(/^\d+\.\s*/, '')}</button>`).join('')}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="primary-btn" id="checkWbBtn" ${state.wbPlaced.length < 5 ? 'disabled' : ''}>Check Diagram</button>
          <button type="button" class="secondary-btn" id="resetWbBtn">Clear Board</button>
        </div>
        ${state.wbChecked ? `<p style="margin:12px 0 0;font-weight:700;color:${wbCorrect ? 'var(--green)' : 'var(--red)'};">${wbCorrect ? 'Spot on! Ready to hand off to your graphic designer before the client call.' : 'Order is off. Follow the packet path from employee login on the left to SIEM logging on the right.'}</p>` : ''}
      </section>
    </div>
  `;

  el.querySelectorAll('.bingo-opt').forEach(btn => {
    btn.addEventListener('click', () => {
      if (Number(btn.dataset.opt) === q.correct) state.bingoScore += 1;
      if (state.bingoIdx + 1 >= BINGO_QUESTIONS.length) {
        state.bingoDone = true;
        clearInterval(bingoInterval);
        state.bingoRunning = false;
      } else {
        state.bingoIdx += 1;
      }
      saveState();
      renderGames();
    });
  });

  el.querySelector('#startBingoClock')?.addEventListener('click', () => {
    if (state.bingoRunning) return;
    state.bingoRunning = true;
    state.bingoSeconds = 45;
    clearInterval(bingoInterval);
    bingoInterval = setInterval(() => {
      state.bingoSeconds -= 1;
      const t = document.getElementById('bingoTimer');
      if (t) t.textContent = '00:' + String(Math.max(0, state.bingoSeconds)).padStart(2, '0');
      if (state.bingoSeconds <= 0) {
        clearInterval(bingoInterval);
        state.bingoRunning = false;
        state.bingoDone = true;
        renderGames();
      }
    }, 1000);
    renderGames();
  });

  el.querySelector('#restartBingoBtn')?.addEventListener('click', () => {
    clearInterval(bingoInterval);
    state.bingoIdx = 0;
    state.bingoScore = 0;
    state.bingoDone = false;
    state.bingoSeconds = 45;
    state.bingoRunning = false;
    saveState();
    renderGames();
  });

  el.querySelectorAll('.wb-pick').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.wbPlaced.length < 5) {
        state.wbPlaced.push(btn.dataset.wid);
        state.wbChecked = false;
        saveState();
        renderGames();
      }
    });
  });

  el.querySelector('#checkWbBtn')?.addEventListener('click', () => {
    state.wbChecked = true;
    saveState();
    renderGames();
  });

  el.querySelector('#resetWbBtn')?.addEventListener('click', () => {
    state.wbPlaced = [];
    state.wbChecked = false;
    saveState();
    renderGames();
  });
}

function renderAll() {
  updateChrome();
  renderPrism();
  renderInterview();
  renderHandoff();
  renderQueue();
  renderRedpen();
  renderGames();
}

document.querySelectorAll('.tab-btn').forEach(b => {
  b.addEventListener('click', () => {
    state.activeTab = b.dataset.tab;
    saveState();
    renderAll();
  });
});

document.querySelectorAll('.view-btn').forEach(b => {
  b.addEventListener('click', () => {
    state.viewMode = b.dataset.view;
    saveState();
    renderAll();
  });
});

document.getElementById('resetDemoBtn').addEventListener('click', () => {
  clearInterval(bingoInterval);
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  showToast('Editorial desk reset');
  renderAll();
});

const noteModal = document.getElementById('noteModal');
document.getElementById('personalNoteBtn').addEventListener('click', () => { noteModal.hidden = false; });
document.getElementById('closeNoteModal').addEventListener('click', () => { noteModal.hidden = true; });
noteModal.addEventListener('click', e => { if (e.target === noteModal) noteModal.hidden = true; });

renderAll();
