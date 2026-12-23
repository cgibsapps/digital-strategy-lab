import { initLabShell, escapeHtml, copyText, showToast } from './utils/labShell.js';
import { SCENARIOS, DEFAULT_SCRIPTS } from './data/scenariosData.js';

const STORAGE_SCRIPTS = 'humanos_consultant_scripts_v1';
let mode = 'all';
let activeId = SCENARIOS[0].id;
let pickedIdx = null;
let stats = { attempted: new Set(), mastered: new Set() };
let scripts = loadScripts();

function loadScripts() {
  try {
    const raw = localStorage.getItem(STORAGE_SCRIPTS);
    if (raw) return JSON.parse(raw);
  } catch {}
  return [...DEFAULT_SCRIPTS];
}

function saveScripts() {
  try { localStorage.setItem(STORAGE_SCRIPTS, JSON.stringify(scripts)); } catch {}
}

function getFiltered() {
  if (mode === 'parenting') return SCENARIOS.filter((s) => s.category === 'parenting');
  if (mode === 'couples') return SCENARIOS.filter((s) => s.category === 'couples');
  return SCENARIOS;
}

function renderHandModel(heat) {
  const flipped = heat >= 60;
  const rot = flipped ? -48 : -6;
  const thumbColor = heat >= 65 ? '#e05a47' : heat >= 45 ? '#e2a43b' : '#4fb286';
  const fingersColor = flipped ? '#6f7c75' : '#4fb286';
  return `
    <svg viewBox="0 0 240 145" width="210" height="126" role="img" aria-label="${flipped ? 'Hand model showing flipped lid with downstairs brain exposed' : 'Hand model showing closed hand with upstairs brain integrated'}">
      <rect x="96" y="96" width="48" height="40" rx="12" fill="#46524b" />
      <text x="120" y="121" text-anchor="middle" fill="#cbd5ce" font-size="9" font-family="monospace">BRAINSTEM</text>
      <circle cx="120" cy="76" r="22" fill="${thumbColor}" />
      <text x="120" y="79" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700" font-family="monospace">ALARM</text>
      <g transform="rotate(${rot}, 96, 76)">
        <rect x="88" y="30" width="66" height="32" rx="13" fill="${fingersColor}" stroke="#faf7f2" stroke-width="2" />
        <text x="121" y="50" text-anchor="middle" fill="#fff" font-size="8.5" font-weight="700" font-family="monospace">UPSTAIRS</text>
      </g>
    </svg>
  `;
}

function updateGauge(heat, explainText) {
  const clamped = Math.max(12, Math.min(100, heat));
  const badge = document.getElementById('brainBadge');
  const heading = document.getElementById('brainHeading');
  const fill = document.getElementById('stressFill');
  const label = document.getElementById('stressLabel');
  const explain = document.getElementById('brainExplain');

  document.getElementById('handModelSvg').innerHTML = renderHandModel(clamped);
  fill.style.width = `${clamped}%`;
  label.textContent = `Heat: ${clamped}%`;

  if (clamped >= 65) {
    badge.className = 'badge danger';
    badge.textContent = 'Downstairs Brain Driving';
    heading.textContent = 'Lid Flipped — Logic Offline';
    fill.style.background = '#d95d39';
  } else if (clamped >= 45) {
    badge.className = 'badge ochre';
    badge.textContent = 'Fragile Truce';
    heading.textContent = 'Short-Term Quiet, Unresolved';
    fill.style.background = '#e2a43b';
  } else {
    badge.className = 'badge sage';
    badge.textContent = 'Whole-Brain Integrated';
    heading.textContent = 'Upstairs Brain Back Online';
    fill.style.background = '#4fb286';
  }

  explain.textContent = explainText;
  document.getElementById('scoreBoard').textContent = `Progress: ${stats.mastered.size} / ${SCENARIOS.length} scenarios mastered in green`;
}

function renderScenarioList() {
  const list = getFiltered();
  if (!list.some((s) => s.id === activeId)) {
    activeId = list[0].id;
    pickedIdx = null;
  }
  const el = document.getElementById('scenarioList');
  el.innerHTML = list.map((s) => `
    <button type="button" class="scenario-btn ${s.id === activeId ? 'is-active' : ''}" data-sid="${s.id}">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <strong>${escapeHtml(s.title)}</strong>
        <span class="badge ${stats.mastered.has(s.id) ? 'sage' : ''}">${stats.mastered.has(s.id) ? 'Mastered' : escapeHtml(s.age)}</span>
      </div>
    </button>
  `).join('');

  el.querySelectorAll('.scenario-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeId = btn.dataset.sid;
      pickedIdx = null;
      renderScenarioList();
      renderStage();
    });
  });
}

function renderStage() {
  const sc = SCENARIOS.find((s) => s.id === activeId) || SCENARIOS[0];
  const stage = document.getElementById('scenarioStage');
  const picked = pickedIdx !== null ? sc.choices[pickedIdx] : null;
  const currentHeat = picked ? sc.initialHeat + picked.heatDelta : sc.initialHeat;

  stage.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
      <span class="badge accent">${escapeHtml(sc.category.toUpperCase())} &bull; ${escapeHtml(sc.age)}</span>
      <span class="badge">Starting Heat: ${sc.initialHeat}%</span>
    </div>
    <h2 style="margin-bottom:8px;">${escapeHtml(sc.title)}</h2>
    <p style="font-size:0.98rem;background:var(--surface-alt);padding:13px 15px;border-radius:10px;margin:0 0 16px;">${escapeHtml(sc.setup)}</p>
    <div style="font-weight:700;font-size:0.86rem;margin-bottom:8px;color:var(--ink-muted);">How do you respond first?</div>
    ${sc.choices.map((c, idx) => {
      let cls = '';
      if (pickedIdx === idx) cls = c.quality === 'good' ? 'is-picked-good' : 'is-picked-bad';
      return `
        <button type="button" class="choice-card ${cls}" data-cidx="${idx}">
          <div style="font-size:0.94rem;">${escapeHtml(c.line)}</div>
          ${pickedIdx === idx ? `<div style="margin-top:8px;"><span class="badge ${c.quality === 'good' ? 'sage' : c.quality === 'mid' ? 'ochre' : 'danger'}">${escapeHtml(c.label)}</span></div>` : ''}
        </button>
      `;
    }).join('')}
    ${picked ? `
      <div class="callout ${picked.quality === 'good' ? 'sage' : picked.quality === 'mid' ? 'ochre' : 'danger'}">
        <strong>Neuroscience Debrief (${escapeHtml(picked.label)}):</strong> ${escapeHtml(picked.verdict)}
        ${picked.unlock ? `<div style="margin-top:8px;padding-top:8px;border-top:1px solid rgba(0,0,0,0.1);"><strong>Unlocked Teachable Moment:</strong> ${escapeHtml(picked.unlock)}</div>` : ''}
      </div>
      <div class="btn-row">
        ${picked.quality === 'good' ? `<button type="button" id="savePhraseBtn" class="btn btn-sage btn-sm">Save This Line to Pocket Card</button>` : `<button type="button" id="retryBtn" class="btn btn-secondary btn-sm">Try Another Response</button>`}
        <button type="button" id="nextScenarioBtn" class="btn btn-primary btn-sm">Next Scenario &rarr;</button>
      </div>
    ` : ''}
  `;

  updateGauge(
    currentHeat,
    picked
      ? picked.verdict
      : 'Right now the emotional alarm (thumb) is exposed and the logical upstairs brain (fingers) is lifted away. Pick a response to test what happens.'
  );

  stage.querySelectorAll('.choice-card').forEach((btn) => {
    btn.addEventListener('click', () => {
      pickedIdx = Number(btn.dataset.cidx);
      stats.attempted.add(sc.id);
      if (sc.choices[pickedIdx].quality === 'good') stats.mastered.add(sc.id);
      renderStage();
      renderScenarioList();
    });
  });

  const retry = document.getElementById('retryBtn');
  if (retry) retry.addEventListener('click', () => { pickedIdx = null; renderStage(); });

  const saveBtn = document.getElementById('savePhraseBtn');
  if (saveBtn && picked) {
    saveBtn.addEventListener('click', () => {
      const clean = picked.line.replace(/^"|"$/g, '');
      if (!scripts.includes(clean)) {
        scripts.unshift(clean);
        saveScripts();
        renderScripts();
      }
      showToast('Saved to your Consultant Pocket Card');
    });
  }

  const nextBtn = document.getElementById('nextScenarioBtn');
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const list = getFiltered();
      const idx = list.findIndex((s) => s.id === sc.id);
      activeId = list[(idx + 1) % list.length].id;
      pickedIdx = null;
      renderScenarioList();
      renderStage();
    });
  }
}

function renderScripts() {
  const list = document.getElementById('scriptList');
  list.innerHTML = scripts.map((s, idx) => `
    <div class="script-chip">
      <span>&ldquo;${escapeHtml(s)}&rdquo;</span>
      <button type="button" class="btn btn-ghost btn-sm" data-del="${idx}" aria-label="Remove script">&times;</button>
    </div>
  `).join('');
  list.querySelectorAll('[data-del]').forEach((b) => {
    b.addEventListener('click', () => {
      scripts.splice(Number(b.dataset.del), 1);
      saveScripts();
      renderScripts();
    });
  });
}

initLabShell('upstairs-downstairs-sim');
renderScenarioList();
renderStage();
renderScripts();

document.querySelectorAll('.pill-tab').forEach((tab) => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.pill-tab').forEach((t) => { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
    tab.classList.add('is-active');
    tab.setAttribute('aria-selected', 'true');
    mode = tab.dataset.mode;
    const isScripts = mode === 'scripts';
    document.getElementById('simWorkspace').hidden = isScripts;
    document.getElementById('scriptsPanel').hidden = !isScripts;
    if (!isScripts) {
      pickedIdx = null;
      renderScenarioList();
      renderStage();
    }
  });
});

document.getElementById('addScriptBtn').addEventListener('click', () => {
  const inp = document.getElementById('newScriptInput');
  const val = inp.value.trim();
  if (!val) return;
  scripts.unshift(val);
  inp.value = '';
  saveScripts();
  renderScripts();
  showToast('Added phrase to Pocket Card');
});

document.getElementById('copyScriptsBtn').addEventListener('click', () => {
  copyText('# Consultant & Co-Regulation Pocket Card\n\n' + scripts.map((s) => `- "${s}"`).join('\n'), 'Copied Pocket Card');
});

document.getElementById('printScriptsBtn').addEventListener('click', () => window.print());
