import { initLabShell, escapeHtml, copyText, downloadFile, showToast } from './utils/labShell.js';
import { AUDIT_DOMAINS, DEFAULT_STATE, SAMPLE_STATE } from './data/blueprintData.js';

const STORAGE_KEY = 'humanos_ordinary_tuesday_v1';
let state = loadState();
let chaosMode = false;

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...structuredClone(DEFAULT_STATE), ...JSON.parse(raw) };
  } catch {}
  return structuredClone(DEFAULT_STATE);
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function detectLeadDomino() {
  // Lowest score weighted by cross-domain ripple leverage
  let best = AUDIT_DOMAINS[0];
  let bestPriority = -1;
  for (const d of AUDIT_DOMAINS) {
    const score = Number(state.scores[d.id] ?? 5);
    const gap = 11 - score;
    const priority = gap * d.rippleWeight;
    if (priority > bestPriority) {
      bestPriority = priority;
      best = d;
    }
  }
  return { domain: best, score: Number(state.scores[best.id] ?? 5) };
}

function renderAudit() {
  const { domain: domino } = detectLeadDomino();
  const container = document.getElementById('auditSliders');
  container.innerHTML = AUDIT_DOMAINS.map((d) => {
    const val = Number(state.scores[d.id] ?? 5);
    const isDom = d.id === domino.id;
    return `
      <div class="audit-row ${isDom ? 'is-domino' : ''}">
        <div class="audit-header">
          <label for="slider-${d.id}" style="font-weight:700;font-size:0.93rem;">
            ${escapeHtml(d.name)} ${isDom ? '<span class="badge accent">Lead Domino</span>' : ''}
          </label>
          <span class="audit-score-pill" id="val-${d.id}">${val} / 10</span>
        </div>
        <p class="audit-prompt">${escapeHtml(d.prompt)}</p>
        <input type="range" id="slider-${d.id}" min="1" max="10" step="1" value="${val}" data-domain="${d.id}" aria-label="${escapeHtml(d.name)} score from 1 to 10">
      </div>
    `;
  }).join('');

  container.querySelectorAll('input[type="range"]').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      const id = e.target.dataset.domain;
      state.scores[id] = Number(e.target.value);
      saveState();
      renderAudit();
      renderRadarAndDomino();
      renderPreview();
    });
  });

  renderRadarAndDomino();
}

function renderRadarAndDomino() {
  const cx = 190, cy = 185, maxR = 122;
  const n = AUDIT_DOMAINS.length;
  const { domain: domino, score: domScore } = detectLeadDomino();

  const rings = [2, 4, 6, 8, 10].map((level) => {
    const r = (level / 10) * maxR;
    const pts = AUDIT_DOMAINS.map((_, i) => {
      const a = (Math.PI * 2 * i) / n - Math.PI / 2;
      return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
    }).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="#ded4c7" stroke-width="1" />`;
  }).join('');

  const axes = AUDIT_DOMAINS.map((d, i) => {
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    const x2 = cx + maxR * Math.cos(a);
    const y2 = cy + maxR * Math.sin(a);
    const lx = cx + (maxR + 28) * Math.cos(a);
    const ly = cy + (maxR + 22) * Math.sin(a);
    const isDom = d.id === domino.id;
    return `
      <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#e3dad0" stroke-width="1" />
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" dominant-baseline="middle"
        font-size="11" font-weight="${isDom ? '700' : '600'}" fill="${isDom ? '#c85535' : '#434d47'}">${escapeHtml(d.short)}</text>
    `;
  }).join('');

  const dataPts = AUDIT_DOMAINS.map((d, i) => {
    const val = Number(state.scores[d.id] ?? 5);
    const r = (val / 10) * maxR;
    const a = (Math.PI * 2 * i) / n - Math.PI / 2;
    return { x: cx + r * Math.cos(a), y: cy + r * Math.sin(a), isDom: d.id === domino.id };
  });

  const polyStr = dataPts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const dots = dataPts.map((p) =>
    `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${p.isDom ? 6.5 : 4.2}" fill="${p.isDom ? '#c85535' : '#2b674d'}" stroke="#fff" stroke-width="1.8" />`
  ).join('');

  document.getElementById('radarContainer').innerHTML = `
    <svg viewBox="0 0 380 370" role="img" aria-label="8-domain life audit radar chart">
      ${rings}
      ${axes}
      <polygon points="${polyStr}" fill="rgba(43, 103, 77, 0.22)" stroke="#2b674d" stroke-width="2.4" />
      ${dots}
    </svg>
  `;

  const avg = (AUDIT_DOMAINS.reduce((s, d) => s + Number(state.scores[d.id] ?? 5), 0) / n).toFixed(1);
  document.getElementById('dominoCard').innerHTML = `
    <span class="badge accent" style="margin-bottom:8px;">Detected Lead Domino &bull; Overall Avg: ${avg}/10</span>
    <h3>Focus 80% of Next 90 Days on: ${escapeHtml(domino.name)} (${domScore}/10)</h3>
    <p>Fixing <strong>${escapeHtml(domino.name)}</strong> creates the strongest natural lift across <strong>${escapeHtml(domino.ripple.join(', '))}</strong>. Resist fixing all 8 domains at once.</p>
    <p style="font-size:0.85rem;color:#c9d6cf;margin-bottom:0;"><strong>Built-in Micro-Pivot:</strong> ${escapeHtml(domino.microPivot)}</p>
  `;

  const inlineName = document.getElementById('dominoInlineName');
  if (inlineName) inlineName.textContent = domino.name;

  const tbody = document.querySelector('#radarTable tbody');
  tbody.innerHTML = AUDIT_DOMAINS.map((d) => `
    <tr>
      <td><strong>${escapeHtml(d.name)}</strong> ${d.id === domino.id ? '(Lead Domino)' : ''}</td>
      <td>${state.scores[d.id] ?? 5} / 10</td>
      <td>${escapeHtml(d.ripple.join(', '))}</td>
    </tr>
  `).join('');
}

function renderVisionAndRoadmap() {
  const bindInput = (id, key) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.value = state[key] || '';
    el.oninput = (e) => {
      state[key] = e.target.value;
      saveState();
      renderPreview();
    };
  };
  ['deepWhy', 'tueMorning', 'tueMidday', 'tueEvening', 'legacyNote', 'milestone3Yr', 'yearTheme', 'notToDo'].forEach((k) => bindInput(k, k));

  const seasonsGrid = document.getElementById('seasonsGrid');
  seasonsGrid.innerHTML = state.seasons.map((s, idx) => `
    <div class="season-box">
      <strong style="font-size:0.88rem;display:block;margin-bottom:6px;">${escapeHtml(s.q)}</strong>
      <div class="field" style="margin-bottom:8px;">
        <label for="s-theme-${idx}" style="font-size:0.78rem;">Operational Theme</label>
        <input type="text" id="s-theme-${idx}" value="${escapeHtml(s.theme)}" data-sidx="${idx}" data-sfield="theme">
      </div>
      <div class="field" style="margin-bottom:0;">
        <label for="s-metric-${idx}" style="font-size:0.78rem;">Primary Success Metric</label>
        <input type="text" id="s-metric-${idx}" value="${escapeHtml(s.metric)}" placeholder="e.g., 3 focus blocks/wk" data-sidx="${idx}" data-sfield="metric">
      </div>
    </div>
  `).join('');

  seasonsGrid.querySelectorAll('input').forEach((inp) => {
    inp.addEventListener('input', (e) => {
      state.seasons[Number(e.target.dataset.sidx)][e.target.dataset.sfield] = e.target.value;
      saveState();
      renderPreview();
    });
  });

  const goalsContainer = document.getElementById('goalsContainer');
  goalsContainer.innerHTML = state.goals.map((g, idx) => `
    <div class="goal-card">
      <div class="grid-2" style="gap:10px;">
        <div class="field" style="margin-bottom:6px;">
          <label for="g-area-${idx}">Goal #${idx + 1} Focus Area</label>
          <select id="g-area-${idx}" data-gidx="${idx}" data-gfield="area">
            ${AUDIT_DOMAINS.map((d) => `<option value="${escapeHtml(d.name)}" ${g.area === d.name ? 'selected' : ''}>${escapeHtml(d.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field" style="margin-bottom:6px;">
          <label for="g-title-${idx}">90-Day Outcome</label>
          <input type="text" id="g-title-${idx}" value="${escapeHtml(g.title)}" placeholder="Clear, concrete 90-day win" data-gidx="${idx}" data-gfield="title">
        </div>
      </div>
      <div class="field" style="margin-bottom:0;">
        <label for="g-action-${idx}">Weekly Calendar Action Step</label>
        <input type="text" id="g-action-${idx}" value="${escapeHtml(g.action)}" placeholder="Exact weekly time block that makes this real" data-gidx="${idx}" data-gfield="action">
      </div>
    </div>
  `).join('');

  goalsContainer.querySelectorAll('input, select').forEach((el) => {
    el.addEventListener('input', (e) => {
      state.goals[Number(e.target.dataset.gidx)][e.target.dataset.gfield] = e.target.value;
      saveState();
      renderPreview();
      if (chaosMode) renderChaos();
    });
  });
}

function renderChaos() {
  const box = document.getElementById('chaosOutput');
  const { domain: domino } = detectLeadDomino();
  const activeGoals = state.goals.filter((g) => g.title.trim());
  const goalList = activeGoals.length
    ? activeGoals.map((g, i) => `
        <li><strong>Goal #${i + 1} (${escapeHtml(g.area)}):</strong> If your week explodes, drop to the <strong>50% Minimum Version</strong>: do half the reps or a 5-minute check-in, log it as data, and carry the rest into next week with zero guilt.</li>
      `).join('')
    : `<li><strong>Lead Domino Fallback (${escapeHtml(domino.name)}):</strong> ${escapeHtml(domino.microPivot)}</li>`;

  box.hidden = !chaosMode;
  box.innerHTML = `
    <span class="badge ochre">Chaos Week Protocol Active &bull; 50% Rule + If-Then Friction Map</span>
    <h3 style="margin:8px 0 6px;">When Stress Hijacks Your Schedule, Run This Automatic Fallback</h3>
    <p style="font-size:0.9rem;margin-top:0;">Perfectionism turns one bad Tuesday into a 3-month abandonment. Your pre-wired fallback keeps momentum alive at 15% energy:</p>
    <ul style="margin:8px 0 10px 18px;font-size:0.9rem;">
      ${goalList}
      <li><strong>Lead Domino Micro-Habit:</strong> ${escapeHtml(domino.microPivot)}</li>
      <li><strong>Automatic Guardrail:</strong> Protect your Not-To-Do list first, cancel low-value commitments before canceling recovery.</li>
    </ul>
  `;
}

function buildMarkdown() {
  const { domain: domino, score: domScore } = detectLeadDomino();
  const lines = [
    `# The Horizon Blueprint (Ordinary Tuesday Architect)`,
    ``,
    `## 1. 360° Life Audit & Lead Domino`,
    `- **Lead Domino:** ${domino.name} (${domScore}/10), ripples into ${domino.ripple.join(', ')}`,
    ...AUDIT_DOMAINS.map((d) => `- ${d.name}: ${state.scores[d.id] ?? 5}/10`),
    ``,
    `## 2. 2036 Ordinary Tuesday Vision`,
    `- **Deep Why:** ${state.deepWhy || '(Draft in progress)'}`,
    `- **Morning:** ${state.tueMorning || '(Draft in progress)'}`,
    `- **Mid-Day:** ${state.tueMidday || '(Draft in progress)'}`,
    `- **Evening:** ${state.tueEvening || '(Draft in progress)'}`,
    `- **Legacy:** ${state.legacyNote || '(Draft in progress)'}`,
    ``,
    `## 3. Macro-to-Micro Roadmap`,
    `- **3-Year Milestone (2029):** ${state.milestone3Yr || '(Draft in progress)'}`,
    `- **Current Year Theme:** ${state.yearTheme || '(Draft in progress)'}`,
    `### Four Seasons`,
    ...state.seasons.map((s) => `- **${s.q}:** ${s.theme} — Metric: ${s.metric || 'TBD'}`),
    `### Next 90 Days (3 Mini-Goals)`,
    ...state.goals.map((g, i) => `${i + 1}. **${g.area}:** ${g.title || '(Set goal)'} — *Action:* ${g.action || '(Add calendar block)'}`),
    ``,
    `## 4. Guardrails & Anti-Fragility`,
    `- **Not-To-Do List:** ${state.notToDo || '(List 2-3 current eliminations)'}`,
    `- **If-Then Chaos Fallback:** ${domino.microPivot}`,
    `- **50% Rule:** Half-completed goals are data points, not failures, carry the remaining 50% forward without guilt.`
  ];
  return lines.join('\n');
}

function renderPreview() {
  const { domain: domino, score: domScore } = detectLeadDomino();
  document.getElementById('blueprintPreview').innerHTML = `
    <h3 style="margin-bottom:4px;">${escapeHtml(state.yearTheme || 'Your Year Theme (Set in Tab 3)')}</h3>
    <p style="font-size:0.88rem;color:var(--ink-muted);margin-top:0;"><strong>Lead Domino:</strong> ${escapeHtml(domino.name)} (${domScore}/10) &bull; <strong>2036 Why:</strong> ${escapeHtml(state.deepWhy || 'Add your Deep Why in Tab 2.')}</p>
    <div class="grid-3" style="margin-top:10px;">
      ${state.goals.map((g, i) => `
        <div style="background:#fff;border:1px solid var(--border);border-radius:9px;padding:10px;font-size:0.86rem;">
          <span class="badge">${escapeHtml(g.area)}</span>
          <div style="font-weight:700;margin-top:5px;">${escapeHtml(g.title || `Goal #${i + 1} (Draft in Tab 3)`)}</div>
          <div style="color:var(--ink-muted);margin-top:3px;">${escapeHtml(g.action || 'Add a weekly calendar block')}</div>
        </div>
      `).join('')}
    </div>
  `;
}

function buildSundayPivotIcs() {
  const now = new Date();
  const daysToSun = (7 - now.getDay()) % 7 || 7;
  const sun = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysToSun, 18, 30, 0);
  const pad = (n) => String(n).padStart(2, '0');
  const fmt = (d) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}T${pad(d.getHours())}${pad(d.getMinutes())}00`;
  const end = new Date(sun.getTime() + 20 * 60000);
  const goalsText = state.goals.map((g, i) => `${i + 1}. ${g.title || g.area}`).join(' | ');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//cgibsonlab//Ordinary Tuesday Architect//EN',
    'BEGIN:VEVENT',
    `UID:sunday-pivot-${Date.now()}@cgibsonlab.com`,
    `DTSTAMP:${fmt(now)}`,
    `DTSTART:${fmt(sun)}`,
    `DTEND:${fmt(end)}`,
    'RRULE:FREQ=WEEKLY;BYDAY=SU',
    `SUMMARY:The Sunday Pivot, ${state.yearTheme || 'Horizon Blueprint Check-In'}`,
    `DESCRIPTION:Review your 3 quarterly goals before work fills the week: ${goalsText}. If a goal has no calendar block, schedule it now.`,
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');
}

function wireTabs() {
  const tabs = document.querySelectorAll('.pill-tab');
  const panels = document.querySelectorAll('.tab-panel');
  tabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabs.forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-selected', 'false'); });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');
      panels.forEach((p) => { p.hidden = p.id !== `tab-${btn.dataset.tab}`; });
    });
  });
}

initLabShell('ordinary-tuesday-architect');
wireTabs();
renderAudit();
renderVisionAndRoadmap();
renderPreview();

document.getElementById('loadSampleBtn').addEventListener('click', () => {
  state = structuredClone(SAMPLE_STATE);
  saveState();
  renderAudit();
  renderVisionAndRoadmap();
  renderPreview();
  if (chaosMode) renderChaos();
  showToast('Loaded sample Horizon Blueprint');
});

document.getElementById('resetAuditBtn').addEventListener('click', () => {
  state = structuredClone(DEFAULT_STATE);
  saveState();
  renderAudit();
  renderVisionAndRoadmap();
  renderPreview();
  showToast('Blueprint reset to defaults');
});

document.querySelectorAll('.theme-chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    state.yearTheme = chip.dataset.theme;
    document.getElementById('yearTheme').value = state.yearTheme;
    saveState();
    renderPreview();
  });
});

document.getElementById('toggleChaosBtn').addEventListener('click', (e) => {
  chaosMode = !chaosMode;
  e.target.setAttribute('aria-pressed', String(chaosMode));
  e.target.textContent = chaosMode ? 'Hide Chaos Week Stress Test' : 'Simulate a Chaos Week (Run Stress Test)';
  renderChaos();
});

document.getElementById('downloadIcsBtn').addEventListener('click', () => {
  downloadFile('sunday-pivot-weekly.ics', buildSundayPivotIcs(), 'text/calendar;charset=utf-8');
});

document.getElementById('copyBlueprintBtn').addEventListener('click', () => {
  copyText(buildMarkdown(), 'Copied Markdown Horizon Blueprint');
});

document.getElementById('printBlueprintBtn').addEventListener('click', () => window.print());
