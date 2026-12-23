import { initLabShell, escapeHtml, copyText, showToast } from './utils/labShell.js';
import { DIAGNOSTIC_QS, ARCHETYPES } from './data/diagnosticData.js';

const KEY = 'humanos_gardener_v1';
let state = loadState();
let qIdx = 0;

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    answers: {},
    surrenders: [
      { control: 'Expecting my child to mirror my exact career or hobbies', soil: 'Keep varied books, tools, and curiosity visible with zero pressure.' }
    ],
    stewardships: [
      { habit: 'Monthly neighborhood park cleanup & native tree learning walk', rhythm: 'First Saturday of each month' }
    ]
  };
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

function computeScores() {
  let soil = 0, commons = 0;
  let soilMax = 0, commonsMax = 0;
  DIAGNOSTIC_QS.forEach((q) => {
    const ans = state.answers[q.id];
    const isA = q.a.dA !== 0;
    if (isA) soilMax += 1; else commonsMax += 1;
    if (ans === 'a') { soil += q.a.dA; commons += q.a.dB; }
    if (ans === 'b') { soil += q.b.dA; commons += q.b.dB; }
  });
  return { soil, commons, soilMax, commonsMax, answered: Object.keys(state.answers).length };
}

function getArchetype(soil, commons) {
  if (soil >= 0 && commons >= 0) return ARCHETYPES.steward;
  if (soil >= 0 && commons < 0) return ARCHETYPES.sanctuary;
  if (soil < 0 && commons >= 0) return ARCHETYPES.civicArchitect;
  return ARCHETYPES.anxiousArchitect;
}

function renderQuestion() {
  const q = DIAGNOSTIC_QS[qIdx];
  const picked = state.answers[q.id];
  document.getElementById('qProgress').textContent = `Question ${qIdx + 1} of ${DIAGNOSTIC_QS.length} (${Object.keys(state.answers).length} answered)`;

  // Deterministic visual swap on odd indices so no side feels "always Option A"
  const opts = qIdx % 2 === 1
    ? [{ key: 'b', text: q.b.text }, { key: 'a', text: q.a.text }]
    : [{ key: 'a', text: q.a.text }, { key: 'b', text: q.b.text }];

  document.getElementById('questionStage').innerHTML = `
    <h3 style="margin-bottom:14px;">${escapeHtml(q.prompt)}</h3>
    ${opts.map((o) => `
      <button type="button" class="opt-btn ${picked === o.key ? 'is-picked' : ''}" data-key="${o.key}">
        ${escapeHtml(o.text)}
      </button>
    `).join('')}
  `;

  document.querySelectorAll('.opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.answers[q.id] = btn.dataset.key;
      save();
      if (qIdx < DIAGNOSTIC_QS.length - 1) {
        qIdx += 1;
        renderQuestion();
      } else {
        renderQuestion();
        switchTab('results');
        showToast('Diagnostic complete — check your Archetype Matrix!');
      }
      renderMatrix();
    });
  });

  document.getElementById('prevQBtn').disabled = qIdx === 0;
  document.getElementById('nextQBtn').textContent = qIdx === DIAGNOSTIC_QS.length - 1 ? 'View Matrix →' : 'Next →';
}

function renderMatrix() {
  const { soil, commons, soilMax, commonsMax, answered } = computeScores();
  const arch = getArchetype(soil, commons);

  // Map [-max, +max] to SVG coords (cx=195, cy=180, span=125)
  const px = 195 + (soil / Math.max(1, soilMax)) * 120;
  const py = 180 - (commons / Math.max(1, commonsMax)) * 120;

  document.getElementById('matrixSvg').innerHTML = `
    <svg viewBox="0 0 390 360" role="img" aria-label="2 by 2 Gardener vs Carpenter and Gift Economy matrix">
      <rect x="45" y="35" width="150" height="145" fill="#fbf2e1" stroke="#e4dbd0" />
      <rect x="195" y="35" width="150" height="145" fill="#e6f2ec" stroke="#e4dbd0" />
      <rect x="45" y="180" width="150" height="145" fill="#faeae4" stroke="#e4dbd0" />
      <rect x="195" y="180" width="150" height="145" fill="#e9f1f7" stroke="#e4dbd0" />
      <line x1="195" y1="30" x2="195" y2="330" stroke="#55605a" stroke-width="1.5" />
      <line x1="40" y1="180" x2="350" y2="180" stroke="#55605a" stroke-width="1.5" />
      <text x="195" y="20" text-anchor="middle" font-size="11" font-weight="700" fill="#2b674d">GIFT ECONOMY / VILLAGE (+)</text>
      <text x="195" y="348" text-anchor="middle" font-size="11" font-weight="700" fill="#355c7d">NUCLEAR SANCTUARY (-)</text>
      <text x="16" y="180" text-anchor="middle" font-size="10.5" font-weight="700" fill="#c85535" transform="rotate(-90 16 180)">CARPENTER (MOLDING)</text>
      <text x="374" y="180" text-anchor="middle" font-size="10.5" font-weight="700" fill="#2b674d" transform="rotate(90 374 180)">GARDENER (SOIL)</text>
      <text x="120" y="60" text-anchor="middle" font-size="10" fill="#8c5a11">Civic Carpenter</text>
      <text x="270" y="60" text-anchor="middle" font-size="10" fill="#2b674d">Reciprocal Gardener</text>
      <text x="120" y="310" text-anchor="middle" font-size="10" fill="#9e3d22">High-Craft Carpenter</text>
      <text x="270" y="310" text-anchor="middle" font-size="10" fill="#355c7d">Sanctuary Gardener</text>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="10" fill="#c85535" stroke="#fff" stroke-width="3" />
    </svg>
  `;

  document.getElementById('axisTable').innerHTML = `
    <thead><tr><th>Axis</th><th>Score</th><th>Tilt</th></tr></thead>
    <tbody>
      <tr><td>Gardener (+) vs. Carpenter (&minus;)</td><td>${soil > 0 ? '+' : ''}${soil} / &plusmn;${soilMax}</td><td>${soil >= 0 ? 'Soil &amp; Surprise' : 'Structure &amp; Molding'}</td></tr>
      <tr><td>Gift Economy (+) vs. Nuclear (&minus;)</td><td>${commons > 0 ? '+' : ''}${commons} / &plusmn;${commonsMax}</td><td>${commons >= 0 ? 'Community Commons' : 'Private Sanctuary'}</td></tr>
    </tbody>
  `;

  document.getElementById('archetypeCard').innerHTML = `
    <span class="badge accent">${escapeHtml(arch.badge)}</span>
    <h2 style="margin:8px 0 6px;">${escapeHtml(arch.name)}</h2>
    <p style="font-size:0.95rem;">${escapeHtml(arch.summary)}</p>
    <div class="callout sage">
      <strong>Answered:</strong> ${answered} of ${DIAGNOSTIC_QS.length} trade-offs.<br>
      Next step: head to <strong>Tab 3</strong> to lock in 2–3 items for your <em>Surrender List</em> and <em>Stewardship Ledger</em>.
    </div>
    <button type="button" id="goSurrenderBtn" class="btn btn-primary">Build My Surrender &amp; Stewardship Lists &rarr;</button>
  `;

  document.getElementById('goSurrenderBtn').addEventListener('click', () => switchTab('surrender'));
}

function renderLists() {
  const sWrap = document.getElementById('surrenderList');
  sWrap.innerHTML = state.surrenders.map((s, idx) => `
    <div class="ledger-item">
      <span><strong style="color:var(--danger);">Release:</strong> ${escapeHtml(s.control)}</span>
      <span><strong style="color:var(--sage);">Garden:</strong> ${escapeHtml(s.soil)}</span>
      <button type="button" class="btn btn-ghost btn-sm del-s" data-idx="${idx}">&times;</button>
    </div>
  `).join('') || '<p style="font-size:0.86rem;color:var(--ink-muted);">Add your first expectation to release above.</p>';

  sWrap.querySelectorAll('.del-s').forEach((b) => {
    b.addEventListener('click', () => { state.surrenders.splice(Number(b.dataset.idx), 1); save(); renderLists(); });
  });

  const lWrap = document.getElementById('stewList');
  lWrap.innerHTML = state.stewardships.map((st, idx) => `
    <div class="ledger-item">
      <span><strong>${escapeHtml(st.habit)}</strong></span>
      <span class="badge sage">${escapeHtml(st.rhythm)}</span>
      <button type="button" class="btn btn-ghost btn-sm del-st" data-idx="${idx}">&times;</button>
    </div>
  `).join('') || '<p style="font-size:0.86rem;color:var(--ink-muted);">Add your first reciprocity habit above.</p>';

  lWrap.querySelectorAll('.del-st').forEach((b) => {
    b.addEventListener('click', () => { state.stewardships.splice(Number(b.dataset.idx), 1); save(); renderLists(); });
  });
}

function switchTab(id) {
  document.querySelectorAll('.pill-tab').forEach((t) => {
    const on = t.dataset.tab === id;
    t.classList.toggle('is-active', on);
    t.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `tab-${id}`; });
}

initLabShell('gardener-carpenter-diagnostic');
renderQuestion();
renderMatrix();
renderLists();

document.querySelectorAll('.pill-tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));
document.getElementById('prevQBtn').addEventListener('click', () => { if (qIdx > 0) { qIdx -= 1; renderQuestion(); } });
document.getElementById('nextQBtn').addEventListener('click', () => {
  if (qIdx < DIAGNOSTIC_QS.length - 1) { qIdx += 1; renderQuestion(); } else switchTab('results');
});
document.getElementById('demoQuizBtn').addEventListener('click', () => {
  DIAGNOSTIC_QS.forEach((q, i) => { state.answers[q.id] = i % 3 === 0 ? 'b' : 'a'; });
  save(); renderQuestion(); renderMatrix(); switchTab('results');
  showToast('Loaded sample diagnostic responses');
});

document.getElementById('addSurrenderBtn').addEventListener('click', () => {
  const c = document.getElementById('surrControl').value.trim();
  const s = document.getElementById('surrSoil').value.trim();
  if (!c || !s) return;
  state.surrenders.unshift({ control: c, soil: s });
  document.getElementById('surrControl').value = '';
  document.getElementById('surrSoil').value = '';
  save(); renderLists();
});

document.getElementById('addStewBtn').addEventListener('click', () => {
  const h = document.getElementById('stewHabit').value.trim();
  const r = document.getElementById('stewRhythm').value.trim() || 'Monthly';
  if (!h) return;
  state.stewardships.unshift({ habit: h, rhythm: r });
  document.getElementById('stewHabit').value = '';
  document.getElementById('stewRhythm').value = '';
  save(); renderLists();
});

document.getElementById('copyGardenBtn').addEventListener('click', () => {
  const { soil, commons } = computeScores();
  const arch = getArchetype(soil, commons);
  const md = [
    `# Gardener vs. Carpenter Diagnostic — ${arch.name}`,
    `> ${arch.summary}`,
    '',
    '## The Surrender List (Letting Go of Outcomes)',
    ...state.surrenders.map((s) => `- **Release:** ${s.control} -> **Garden Instead:** ${s.soil}`),
    '',
    '## Stewardship & Reciprocity Ledger',
    ...state.stewardships.map((st) => `- **${st.habit}** (${st.rhythm})`)
  ].join('\n');
  copyText(md, 'Copied Diagnostic, Surrender List & Ledger');
});

document.getElementById('printGardenBtn').addEventListener('click', () => window.print());
