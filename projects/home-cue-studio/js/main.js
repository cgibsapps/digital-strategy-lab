import { initLabShell, escapeHtml, copyText, showToast } from './utils/labShell.js';
import { HOME_ZONES, DEFAULT_HOME_STATE } from './data/homeCueData.js';

const KEY = 'humanos_home_cue_v1';
let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return { ...structuredClone(DEFAULT_HOME_STATE), ...JSON.parse(raw) };
  } catch {}
  return structuredClone(DEFAULT_HOME_STATE);
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

function renderZones() {
  const grid = document.getElementById('zoneGrid');
  grid.innerHTML = HOME_ZONES.map((z) => {
    const activeCount = z.laws.filter((l) => state.toggles[`${z.id}:${l.key}`]).length;
    return `
      <button type="button" class="zone-card ${state.activeZone === z.id ? 'is-active' : ''}" data-zid="${z.id}">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
          <span class="badge">${escapeHtml(z.eyebrow)}</span>
          <span class="badge ${activeCount >= 2 ? 'sage' : 'ochre'}">${activeCount}/4 Laws On</span>
        </div>
        <strong style="font-size:1.02rem;display:block;margin-bottom:4px;">${escapeHtml(z.name)}</strong>
        <span style="font-size:0.82rem;color:var(--ink-muted);">Default drift: ${escapeHtml(z.defaultVote)}</span>
      </button>
    `;
  }).join('');

  grid.querySelectorAll('.zone-card').forEach((c) => {
    c.addEventListener('click', () => { state.activeZone = c.dataset.zid; save(); renderZones(); });
  });

  const z = HOME_ZONES.find((x) => x.id === state.activeZone) || HOME_ZONES[0];
  const det = document.getElementById('zoneDetail');
  det.innerHTML = `
    <div style="border-top:1px solid var(--border);padding-top:16px;">
      <h3 style="margin-bottom:4px;">Redesigning: ${escapeHtml(z.name)}</h3>
      <p style="font-size:0.88rem;color:var(--ink-muted);margin-top:0;">Toggle on the Four Laws switches you want to activate in your Family Identity Checklist:</p>
      ${z.laws.map((l) => {
        const k = `${z.id}:${l.key}`;
        const on = Boolean(state.toggles[k]);
        return `
          <div class="law-toggle ${on ? 'is-on' : ''}">
            <div>
              <strong>${escapeHtml(l.name)}</strong>
              <div style="font-size:0.88rem;color:var(--ink-muted);">${escapeHtml(l.action)}</div>
            </div>
            <button type="button" class="btn ${on ? 'btn-sage' : 'btn-secondary'} btn-sm toggle-law" data-k="${k}" aria-pressed="${on}">
              ${on ? 'Active ✓' : 'Turn On'}
            </button>
          </div>
        `;
      }).join('')}
    </div>
  `;

  det.querySelectorAll('.toggle-law').forEach((b) => {
    b.addEventListener('click', () => {
      const k = b.dataset.k;
      state.toggles[k] = !state.toggles[k];
      save(); renderZones(); renderManifestoPreview();
    });
  });
}

function renderStacksAndTrads() {
  document.getElementById('stackList').innerHTML = state.stacks.map((s, idx) => `
    <div class="law-toggle is-on">
      <span style="font-size:0.88rem;"><strong>${escapeHtml(s.anchor)}</strong> &rarr; ${escapeHtml(s.habit)}</span>
      <button type="button" class="btn btn-ghost btn-sm del-stack" data-idx="${idx}">&times;</button>
    </div>
  `).join('');
  document.querySelectorAll('.del-stack').forEach((b) => {
    b.addEventListener('click', () => { state.stacks.splice(Number(b.dataset.idx), 1); save(); renderStacksAndTrads(); renderManifestoPreview(); });
  });

  document.getElementById('tradList').innerHTML = state.traditions.map((t, idx) => `
    <div class="law-toggle">
      <span style="font-size:0.88rem;"><span class="badge ochre">${escapeHtml(t.when)}</span> ${escapeHtml(t.what)}</span>
      <button type="button" class="btn btn-ghost btn-sm del-trad" data-idx="${idx}">&times;</button>
    </div>
  `).join('');
  document.querySelectorAll('.del-trad').forEach((b) => {
    b.addEventListener('click', () => { state.traditions.splice(Number(b.dataset.idx), 1); save(); renderStacksAndTrads(); renderManifestoPreview(); });
  });
}

function bindManifesto() {
  const map = { mHonesty: 'honesty', mSafety: 'safety', mPride: 'pride', mJoy: 'joy' };
  Object.entries(map).forEach(([elId, key]) => {
    const el = document.getElementById(elId);
    el.value = state.manifesto[key] || '';
    el.oninput = (e) => { state.manifesto[key] = e.target.value; save(); renderManifestoPreview(); };
  });
  renderManifestoPreview();
}

function getActiveCues() {
  const out = [];
  HOME_ZONES.forEach((z) => {
    z.laws.forEach((l) => {
      if (state.toggles[`${z.id}:${l.key}`]) out.push(`[${z.name} • ${l.name}] ${l.action}`);
    });
  });
  return out;
}

function renderManifestoPreview() {
  const cues = getActiveCues();
  document.getElementById('manifestoPreview').innerHTML = `
    <span class="badge accent">Our Family North Star</span>
    <h3 style="margin:8px 0 10px;font-size:1.3rem;">The Truth Foundation Manifesto</h3>
    <ol style="padding-left:18px;font-size:0.9rem;margin:0 0 14px;">
      <li style="margin-bottom:6px;"><strong>Honesty:</strong> ${escapeHtml(state.manifesto.honesty)}</li>
      <li style="margin-bottom:6px;"><strong>Sanctuary:</strong> ${escapeHtml(state.manifesto.safety)}</li>
      <li style="margin-bottom:6px;"><strong>Pride:</strong> ${escapeHtml(state.manifesto.pride)}</li>
      <li><strong>Joy &amp; Ambition:</strong> ${escapeHtml(state.manifesto.joy)}</li>
    </ol>
    <div style="border-top:1px solid var(--border);padding-top:10px;font-size:0.84rem;color:var(--ink-muted);">
      <strong>Active Home Identity Systems:</strong> ${cues.length} room cues &bull; ${state.stacks.length} habit stacks &bull; ${state.traditions.length} traditions locked in.
    </div>
  `;
}

function buildMd() {
  const cues = getActiveCues();
  return [
    '# Family Identity Checklist & Truth Foundation Manifesto',
    '',
    '## Active Home Environment Cues (Four Laws)',
    ...(cues.length ? cues.map((c) => `- ${c}`) : ['- (Toggle cues in Tab 1)']),
    '',
    '## Habit Stacks',
    ...state.stacks.map((s) => `- **${s.anchor}** -> ${s.habit}`),
    '',
    '## Engineered Traditions',
    ...state.traditions.map((t) => `- **${t.when}:** ${t.what}`),
    '',
    '## The Truth Foundation Manifesto',
    `1. **Honesty:** ${state.manifesto.honesty}`,
    `2. **Sanctuary:** ${state.manifesto.safety}`,
    `3. **Heritage Pride:** ${state.manifesto.pride}`,
    `4. **Warmth, Joy & Ambition:** ${state.manifesto.joy}`
  ].join('\n');
}

initLabShell('home-cue-studio');
renderZones();
renderStacksAndTrads();
bindManifesto();

document.querySelectorAll('.pill-tab').forEach((t) => {
  t.addEventListener('click', () => {
    document.querySelectorAll('.pill-tab').forEach((x) => { x.classList.remove('is-active'); x.setAttribute('aria-selected', 'false'); });
    t.classList.add('is-active');
    t.setAttribute('aria-selected', 'true');
    document.querySelectorAll('.tab-panel').forEach((p) => { p.hidden = p.id !== `tab-${t.dataset.tab}`; });
  });
});

document.getElementById('addStackBtn').addEventListener('click', () => {
  const a = document.getElementById('stackAnchor').value.trim();
  const h = document.getElementById('stackHabit').value.trim();
  if (!a || !h) return;
  state.stacks.unshift({ anchor: a, habit: h });
  document.getElementById('stackAnchor').value = '';
  document.getElementById('stackHabit').value = '';
  save(); renderStacksAndTrads(); renderManifestoPreview();
  showToast('Locked new Habit Stack');
});

document.getElementById('addTradBtn').addEventListener('click', () => {
  const w = document.getElementById('tradWhen').value.trim();
  const wh = document.getElementById('tradWhat').value.trim();
  if (!w || !wh) return;
  state.traditions.unshift({ when: w, what: wh });
  document.getElementById('tradWhen').value = '';
  document.getElementById('tradWhat').value = '';
  save(); renderStacksAndTrads(); renderManifestoPreview();
  showToast('Added Family Tradition');
});

document.getElementById('copyHomeBtn').addEventListener('click', () => copyText(buildMd(), 'Copied Family Identity Checklist & Manifesto'));
document.getElementById('printHomeBtn').addEventListener('click', () => window.print());
