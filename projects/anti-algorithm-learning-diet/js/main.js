import { initLabShell, escapeHtml, copyText, downloadFile, showToast } from './utils/labShell.js';
import { CATEGORIES } from './data/learningDietData.js';

const KEY = 'humanos_learning_diet_v1';
let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return {
    pickedIds: [1, 7, 14, 16, 27, 33],
    shortRatio: 40,
    longFormOnly: true,
    notes: [
      { id: 'n1', title: 'Dan Siegel — Hand Model of the Brain', category: 'Early Child Development & Brain Integration', thesis: 'When emotions flood the brain, the prefrontal cortex goes offline; connection must precede logic.', date: 'Starter Example' }
    ]
  };
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

function ytUrl(query, isDeep) {
  const base = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  return (isDeep && state.longFormOnly) ? `${base}&sp=EgIYAg%253D%253D` : base;
}

function renderPlate() {
  const picked = CATEGORIES.filter((c) => state.pickedIds.includes(c.id));
  const deepCount = picked.filter((c) => c.type === 'deep').length;
  const restCount = picked.filter((c) => c.type === 'rest').length;
  const total = Math.max(1, picked.length);

  const deepPct = Math.round((deepCount / total) * (100 - state.shortRatio));
  const restPct = Math.round((restCount / total) * (100 - state.shortRatio));
  const fluffPct = Math.max(0, 100 - deepPct - restPct);

  // Donut SVG
  const r = 68, circ = 2 * Math.PI * r;
  const dLen = (deepPct / 100) * circ;
  const rLen = (restPct / 100) * circ;
  const fLen = (fluffPct / 100) * circ;

  document.getElementById('plateSvg').innerHTML = `
    <svg viewBox="0 0 200 200" width="210" height="210" role="img" aria-label="Intellectual Nutrition Plate: ${deepPct}% deep growth, ${restPct}% active rest, ${fluffPct}% short fluff">
      <circle cx="100" cy="100" r="${r}" fill="none" stroke="#e4dbd0" stroke-width="24" />
      <circle cx="100" cy="100" r="${r}" fill="none" stroke="#2b674d" stroke-width="24"
        stroke-dasharray="${dLen.toFixed(1)} ${circ.toFixed(1)}" transform="rotate(-90 100 100)" />
      <circle cx="100" cy="100" r="${r}" fill="none" stroke="#e2a43b" stroke-width="24"
        stroke-dasharray="${rLen.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-dLen).toFixed(1)}" transform="rotate(-90 100 100)" />
      <circle cx="100" cy="100" r="${r}" fill="none" stroke="#c85535" stroke-width="24"
        stroke-dasharray="${fLen.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${(-(dLen + rLen)).toFixed(1)}" transform="rotate(-90 100 100)" />
      <text x="100" y="96" text-anchor="middle" font-size="18" font-weight="700" fill="#1d2420">${picked.length}</text>
      <text x="100" y="114" text-anchor="middle" font-size="10" font-family="monospace" fill="#55605a">PLAYLISTS</text>
    </svg>
    <div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;font-size:0.8rem;margin-top:6px;">
      <span><strong style="color:#2b674d;">●</strong> Deep (${deepPct}%)</span>
      <span><strong style="color:#b7791f;">●</strong> Active Rest (${restPct}%)</span>
      <span><strong style="color:#c85535;">●</strong> Short Fluff (${fluffPct}%)</span>
    </div>
  `;

  const diag = document.getElementById('plateDiagnosis');
  if (state.shortRatio >= 55) {
    diag.className = 'callout danger';
    diag.innerHTML = `<strong>High Algorithmic Drift (${state.shortRatio}% short-form):</strong> You're feeding passive dopamine loops. Cut shorts in half this week by bookmarking 2 long-form playlists below.`;
  } else if (deepCount > 0 && restCount === 0) {
    diag.className = 'callout ochre';
    diag.innerHTML = `<strong>High Theory / Zero Play — Burnout Risk:</strong> Every heavy study diet needs a pressure valve. Add 1–2 <em>Active Rest</em> categories (Domains 7–9) so learning stays joyful.`;
  } else if (deepCount > 7) {
    diag.className = 'callout ochre';
    diag.innerHTML = `<strong>Playlist Overload (${deepCount} deep topics):</strong> Trim down to 3–5 focus categories for this 90-day season so you actually finish videos.`;
  } else if (picked.length === 0) {
    diag.className = 'callout';
    diag.innerHTML = `<strong>Empty Plate:</strong> Head to Tab 2 and pick 3–5 Deep Growth topics plus 1–2 Active Rest topics.`;
  } else {
    diag.className = 'callout sage';
    diag.innerHTML = `<strong>Balanced Intellectual Diet:</strong> ${deepCount} Deep Growth playlists paired with ${restCount} Active Rest pressure valves. Launch directly into zero-clickbait YouTube searches on the right.`;
  }

  document.getElementById('pickedCount').textContent = String(picked.length);
  document.getElementById('selectedLauncherList').innerHTML = picked.map((c) => `
    <div style="padding:10px 12px;border:1px solid var(--border);border-radius:10px;margin-bottom:8px;background:var(--bg);">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
        <strong style="font-size:0.9rem;">${escapeHtml(c.name)}</strong>
        <span class="badge ${c.type === 'deep' ? 'sage' : 'ochre'}">${c.type === 'deep' ? 'Deep Growth' : 'Active Rest'}</span>
      </div>
      <div>
        ${c.q.map((query) => `<a class="yt-link" href="${ytUrl(query, c.type === 'deep')}" target="_blank" rel="noopener">▶ ${escapeHtml(query)}</a>`).join('')}
      </div>
    </div>
  `).join('') || '<p style="font-size:0.88rem;color:var(--ink-muted);">Select categories in Tab 2 to populate your launchers.</p>';
}

function renderCatalog() {
  const dom = document.getElementById('domainFilter').value;
  const search = document.getElementById('catSearch').value.trim().toLowerCase();
  const list = CATEGORIES.filter((c) => {
    if (dom !== 'all' && c.domain !== dom) return false;
    if (search && !c.name.toLowerCase().includes(search) && !c.q.join(' ').toLowerCase().includes(search)) return false;
    return true;
  });

  const grid = document.getElementById('catGrid');
  grid.innerHTML = list.map((c) => {
    const picked = state.pickedIds.includes(c.id);
    return `
      <div class="cat-card ${picked ? 'is-picked' : ''} ${c.type === 'rest' ? 'is-rest' : ''}">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-bottom:5px;">
            <span class="badge">${escapeHtml(c.domain)}</span>
            <span class="badge ${c.type === 'deep' ? 'sage' : 'ochre'}">${c.type === 'deep' ? 'Deep' : 'Rest'}</span>
          </div>
          <strong style="font-size:0.96rem;display:block;margin-bottom:6px;">#${c.id} ${escapeHtml(c.name)}</strong>
          <div>
            ${c.q.map((query) => `<a class="yt-link" href="${ytUrl(query, c.type === 'deep')}" target="_blank" rel="noopener">▶ ${escapeHtml(query)}</a>`).join('')}
          </div>
        </div>
        <button type="button" class="btn ${picked ? 'btn-sage' : 'btn-secondary'} btn-sm pick-cat" data-cid="${c.id}">
          ${picked ? 'On My Plate ✓' : '+ Add to Plate'}
        </button>
      </div>
    `;
  }).join('');

  grid.querySelectorAll('.pick-cat').forEach((b) => {
    b.addEventListener('click', () => {
      const id = Number(b.dataset.cid);
      if (state.pickedIds.includes(id)) state.pickedIds = state.pickedIds.filter((x) => x !== id);
      else state.pickedIds.push(id);
      save(); renderCatalog(); renderPlate();
    });
  });
}

function renderArchive() {
  document.getElementById('archiveCount').textContent = String(state.notes.length);
  const el = document.getElementById('archiveList');
  el.innerHTML = state.notes.map((n, idx) => `
    <div class="archive-entry">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <strong>${escapeHtml(n.title)}</strong>
        <button type="button" class="btn btn-ghost btn-sm del-note" data-idx="${idx}">&times;</button>
      </div>
      <span class="badge" style="margin:4px 0;">${escapeHtml(n.category)}</span>
      <p style="margin:4px 0 0;color:var(--ink-muted);font-size:0.88rem;">${escapeHtml(n.thesis)}</p>
    </div>
  `).join('') || '<p style="font-size:0.88rem;color:var(--ink-muted);">No notes saved yet.</p>';

  el.querySelectorAll('.del-note').forEach((b) => {
    b.addEventListener('click', () => { state.notes.splice(Number(b.dataset.idx), 1); save(); renderArchive(); });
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

initLabShell('anti-algorithm-learning-diet');

// Populate dropdowns
const domains = ['all', ...new Set(CATEGORIES.map((c) => c.domain))];
document.getElementById('domainFilter').innerHTML = domains.map((d) => `<option value="${escapeHtml(d)}">${d === 'all' ? 'All 9 Domains (35 Categories)' : escapeHtml(d)}</option>`).join('');
document.getElementById('noteCat').innerHTML = CATEGORIES.map((c) => `<option value="${escapeHtml(c.name)}">#${c.id} ${escapeHtml(c.name)}</option>`).join('');

const sr = document.getElementById('shortRatio');
sr.value = state.shortRatio;
document.getElementById('shortRatioVal').textContent = `${state.shortRatio}%`;
sr.addEventListener('input', (e) => {
  state.shortRatio = Number(e.target.value);
  document.getElementById('shortRatioVal').textContent = `${state.shortRatio}%`;
  save(); renderPlate();
});

const lf = document.getElementById('longFormOnly');
lf.checked = state.longFormOnly;
lf.addEventListener('change', (e) => { state.longFormOnly = e.target.checked; save(); renderPlate(); renderCatalog(); });

document.querySelectorAll('.pill-tab').forEach((t) => t.addEventListener('click', () => switchTab(t.dataset.tab)));
document.getElementById('goCatalogBtn').addEventListener('click', () => switchTab('catalog'));
document.getElementById('domainFilter').addEventListener('change', renderCatalog);
document.getElementById('catSearch').addEventListener('input', renderCatalog);

document.getElementById('addNoteBtn').addEventListener('click', () => {
  const title = document.getElementById('noteTitle').value.trim();
  const cat = document.getElementById('noteCat').value;
  const thesis = document.getElementById('noteThesis').value.trim();
  if (!title || !thesis) return;
  state.notes.unshift({ id: `n-${Date.now()}`, title, category: cat, thesis, date: new Date().toLocaleDateString() });
  document.getElementById('noteTitle').value = '';
  document.getElementById('noteThesis').value = '';
  save(); renderArchive();
  showToast('Saved thesis to Action Archive');
});

document.getElementById('copyPlanBtn').addEventListener('click', () => {
  const picked = CATEGORIES.filter((c) => state.pickedIds.includes(c.id));
  const md = '# My Anti-Algorithm Learning Diet\n\n' + picked.map((c) => `### ${c.name} (${c.type === 'deep' ? 'Deep Growth' : 'Active Rest'})\n` + c.q.map((q) => `- [${q}](${ytUrl(q, c.type === 'deep')})`).join('\n')).join('\n\n');
  copyText(md, 'Copied Learning Diet Playlist Plan');
});

document.getElementById('exportMdBtn').addEventListener('click', () => {
  const md = '# My Learning Action Archive\n\n' + state.notes.map((n) => `## ${n.title}\n*Category:* ${n.category}\n\n${n.thesis}`).join('\n\n---\n\n');
  downloadFile('learning-action-archive.md', md, 'text/markdown;charset=utf-8');
});

document.getElementById('exportJsonBtn').addEventListener('click', () => {
  downloadFile('learning-action-archive.json', JSON.stringify(state.notes, null, 2), 'application/json');
});

renderPlate();
renderCatalog();
renderArchive();
