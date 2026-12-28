import { initLabShell, escapeHtml, copyText, downloadFile, showToast } from './utils/labShell.js';
import { STRESS_PRESETS, MEANING_PATHS } from './data/stressData.js';

const KEY = 'humanos_stimulus_gap_v1';
let state = loadState();
let pauseTimer = null;

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    factors: STRESS_PRESETS.work.map((x, i) => ({ id: `f-${i}`, ...x })),
    meaningPath: 'courage',
    meaningSentence: '',
    ifThenLine: ''
  };
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

function renderTrays() {
  const buckets = { unsorted: [], external: [], agency: [] };
  state.factors.forEach((f) => (buckets[f.bucket] || buckets.unsorted).push(f));

  const renderList = (id, items, bucket) => {
    const el = document.getElementById(id);
    if (!items.length) {
      el.innerHTML = `<p style="font-size:0.82rem;color:var(--ink-muted);font-style:italic;">Empty right now.</p>`;
      return;
    }
    el.innerHTML = items.map((f) => `
      <div class="chip-item">
        <span>${escapeHtml(f.text)}</span>
        <div style="display:flex;gap:4px;flex-shrink:0;">
          ${bucket !== 'external' ? `<button type="button" class="btn btn-ghost btn-sm move-btn" data-id="${f.id}" data-to="external" title="Outside control">Release</button>` : ''}
          ${bucket !== 'agency' ? `<button type="button" class="btn btn-sage btn-sm move-btn" data-id="${f.id}" data-to="agency" title="Inside agency">Own</button>` : ''}
          <button type="button" class="btn btn-ghost btn-sm del-btn" data-id="${f.id}" aria-label="Remove">&times;</button>
        </div>
      </div>
    `).join('');
  };

  renderList('listUnsorted', buckets.unsorted, 'unsorted');
  renderList('listExternal', buckets.external, 'external');
  renderList('listAgency', buckets.agency, 'agency');

  document.querySelectorAll('.move-btn').forEach((b) => {
    b.addEventListener('click', () => {
      const f = state.factors.find((x) => x.id === b.dataset.id);
      if (f) { f.bucket = b.dataset.to; save(); renderTrays(); renderGauge(); }
    });
  });
  document.querySelectorAll('.del-btn').forEach((b) => {
    b.addEventListener('click', () => {
      state.factors = state.factors.filter((x) => x.id !== b.dataset.id);
      save(); renderTrays(); renderGauge();
    });
  });

  renderGauge();
}

function renderGauge() {
  const total = state.factors.length || 1;
  const unsorted = state.factors.filter((f) => f.bucket === 'unsorted').length;
  const external = state.factors.filter((f) => f.bucket === 'external').length;
  const agency = state.factors.filter((f) => f.bucket === 'agency').length;

  // Clarity score rises as items leave unsorted and agency items are claimed
  const sortedRatio = (external + agency) / total;
  const agencyRatio = agency / Math.max(1, external + agency);
  const clarity = Math.round(sortedRatio * 70 + (agency > 0 ? 30 * Math.min(1, agencyRatio * 1.4) : 0));
  const angle = -90 + (clarity / 100) * 180;
  const color = clarity >= 70 ? '#2b674d' : clarity >= 40 ? '#b7791f' : '#b83227';

  document.getElementById('stressGaugeSvg').innerHTML = `
    <svg viewBox="0 0 260 150" width="250" height="145" role="img" aria-label="Stress clarity gauge at ${clarity} percent">
      <path d="M 30 130 A 100 100 0 0 1 230 130" fill="none" stroke="#e4dbd0" stroke-width="18" stroke-linecap="round" />
      <path d="M 30 130 A 100 100 0 0 1 95 36" fill="none" stroke="#e05a47" stroke-width="18" stroke-linecap="round" opacity="0.55" />
      <path d="M 95 36 A 100 100 0 0 1 165 36" fill="none" stroke="#e2a43b" stroke-width="18" opacity="0.55" />
      <path d="M 165 36 A 100 100 0 0 1 230 130" fill="none" stroke="#2b674d" stroke-width="18" stroke-linecap="round" opacity="0.7" />
      <g transform="rotate(${angle.toFixed(1)}, 130, 130)">
        <line x1="130" y1="130" x2="130" y2="48" stroke="#1d2420" stroke-width="4" stroke-linecap="round" />
        <circle cx="130" cy="130" r="8" fill="#1d2420" />
      </g>
      <text x="130" y="114" text-anchor="middle" font-family="monospace" font-size="16" font-weight="700" fill="${color}">${clarity}% Agency Clarity</text>
      <text x="34" y="146" font-size="10" fill="#b83227" font-family="monospace">TOXIC FOG</text>
      <text x="176" y="146" font-size="10" fill="#2b674d" font-family="monospace">HEALTHY AGENCY</text>
    </svg>
  `;

  const v = document.getElementById('gaugeVerdict');
  if (unsorted > 0) {
    v.className = 'callout ochre';
    v.innerHTML = `<strong>${unsorted} piece(s) still swirling in fog.</strong> Sort them into <em>Release</em> or <em>Own</em> so your nervous system stops burning energy on what you can't control.`;
  } else if (agency === 0) {
    v.className = 'callout danger';
    v.innerHTML = `<strong>Everything feels outside your control right now.</strong> Add at least one tiny action you <em>do</em> own, even "take a 10-minute walk" or "protect bedtime", to reclaim your Internal Locus of Control.`;
  } else {
    v.className = 'callout sage';
    v.innerHTML = `<strong>Healthy Challenge Mode Unlocked:</strong> You released ${external} external factor(s) and claimed ${agency} concrete lever(s) inside your agency.`;
  }
}

function renderMeaning() {
  const wrap = document.getElementById('meaningPaths');
  wrap.innerHTML = MEANING_PATHS.map((m) => `
    <button type="button" class="meaning-card ${state.meaningPath === m.id ? 'is-active' : ''}" data-mid="${m.id}">
      <strong style="display:block;margin-bottom:4px;">${escapeHtml(m.title)}</strong>
      <div style="font-size:0.84rem;color:var(--ink-muted);margin-bottom:6px;">${escapeHtml(m.sub)}</div>
      <div style="font-size:0.82rem;color:var(--accent-dark);font-style:italic;">${escapeHtml(m.prompt)}</div>
    </button>
  `).join('');
  wrap.querySelectorAll('.meaning-card').forEach((c) => {
    c.addEventListener('click', () => {
      state.meaningPath = c.dataset.mid;
      save();
      renderMeaning();
    });
  });

  const ms = document.getElementById('meaningSentence');
  const it = document.getElementById('ifThenLine');
  ms.value = state.meaningSentence || '';
  it.value = state.ifThenLine || '';
  ms.oninput = (e) => { state.meaningSentence = e.target.value; save(); };
  it.oninput = (e) => { state.ifThenLine = e.target.value; save(); };
}

function buildProtocolMd() {
  const ext = state.factors.filter((f) => f.bucket === 'external').map((f) => `- ${f.text}`);
  const ag = state.factors.filter((f) => f.bucket === 'agency').map((f) => `- ${f.text}`);
  const mp = MEANING_PATHS.find((m) => m.id === state.meaningPath) || MEANING_PATHS[2];
  return [
    '# Stimulus–Response Gap Protocol',
    '',
    '## Releasing (Outside My Control)',
    ...(ext.length ? ext : ['- (None listed yet)']),
    '',
    '## Owning (Inside My Agency)',
    ...(ag.length ? ag : ['- (None listed yet)']),
    '',
    `## Chosen Meaning Anchor (${mp.title})`,
    state.meaningSentence || '(Write your chosen response)',
    '',
    '## If-Then Friction Card',
    state.ifThenLine || '(Write your calm backup plan)'
  ].join('\n');
}

initLabShell('stimulus-response-lab');
renderTrays();
renderMeaning();

document.querySelectorAll('.preset-btn').forEach((b) => {
  b.addEventListener('click', () => {
    const key = b.dataset.preset;
    state.factors = STRESS_PRESETS[key].map((x, i) => ({ id: `f-${Date.now()}-${i}`, ...x }));
    save(); renderTrays();
    showToast('Loaded stress scenario, sort each card!');
  });
});

document.getElementById('clearSortBtn').addEventListener('click', () => {
  state.factors = [];
  save(); renderTrays();
});

document.getElementById('addFactorBtn').addEventListener('click', () => {
  const inp = document.getElementById('newFactorInput');
  const txt = inp.value.trim();
  if (!txt) return;
  state.factors.unshift({ id: `f-${Date.now()}`, text: txt, bucket: 'unsorted' });
  inp.value = '';
  save(); renderTrays();
});

document.getElementById('startPauseBtn').addEventListener('click', () => {
  clearInterval(pauseTimer);
  const circle = document.getElementById('breathCircle');
  const prompt = document.getElementById('breathPrompt');
  let sec = 5;
  circle.classList.add('is-expand');
  circle.textContent = `${sec}s`;
  prompt.textContent = 'Inhale slowly through your nose... feel your shoulders drop.';
  pauseTimer = setInterval(() => {
    sec -= 1;
    if (sec === 2) {
      circle.classList.remove('is-expand');
      prompt.textContent = 'Long, slow exhale... you own your next sentence.';
    }
    if (sec <= 0) {
      clearInterval(pauseTimer);
      circle.textContent = 'Ready';
      prompt.textContent = 'Gap opened. Respond from values, not reflex.';
    } else {
      circle.textContent = `${sec}s`;
    }
  }, 1000);
});

document.getElementById('copyProtocolBtn').addEventListener('click', () => copyText(buildProtocolMd(), 'Copied 1-Card Stress Protocol'));
document.getElementById('downloadProtocolBtn').addEventListener('click', () => downloadFile('stimulus-response-protocol.md', buildProtocolMd(), 'text/markdown;charset=utf-8'));
document.getElementById('printProtocolBtn').addEventListener('click', () => window.print());
