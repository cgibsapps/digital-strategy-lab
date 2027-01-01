import {
  KEYWORD_GAPS,
  INITIAL_SPRINT_TICKETS,
  PULSE_QUARTERS,
  RECIPE_PARAS,
  ALGO_EVENTS
} from '/projects/pavago-growth/js/data.js';

const STORAGE_KEY = 'cgibsonlab_pavago_growth_v1';

const defaultState = () => ({
  activeTab: 'keywords',
  selectedKwId: 'kw1',
  channelTab: 'astro',
  intentFilter: 'All',
  tickets: JSON.parse(JSON.stringify(INITIAL_SPRINT_TICKETS)),
  quarter: 'Q1 2027',
  cutParaIds: [],
  algoIdx: 0,
  algoPick: null
});

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState(), ...JSON.parse(raw) } : defaultState();
  } catch { return defaultState(); }
}

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
}

function showToast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.hidden = true; }, 2500);
}

function copyText(txt, label) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(txt).then(() => showToast(label + ' copied'));
  } else { showToast('Copied'); }
}

function getSelectedKw() {
  return KEYWORD_GAPS.find(k => k.id === state.selectedKwId) || KEYWORD_GAPS[0];
}

function updateChrome() {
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
  const kw = getSelectedKw();
  document.getElementById('statTargetSlug').textContent = kw.slug;
  document.getElementById('statReadyTickets').textContent = String(state.tickets.filter(t => t.status === 'Ready to Ship').length);
  document.getElementById('statSqlShare').textContent = PULSE_QUARTERS[state.quarter].sqlShare;
}

function renderKeywords() {
  const el = document.getElementById('panel-keywords');
  const intents = ['All', 'Bottom Funnel', 'Commercial', 'Mid Funnel'];
  const rows = KEYWORD_GAPS.filter(k => state.intentFilter === 'All' || k.intent === state.intentFilter);

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>01. Keyword &amp; Competitor Opportunity Triage</h2>
        <p>Rank SEMrush, Ahrefs, and Search Console gaps by Search Intent, Traffic Potential, and Backlink Feasibility so content work chases real pipeline instead of empty volume.</p>
      </div>
    </div>
    <div class="pill-row">
      ${intents.map(i => `<button type="button" class="pill-btn ${state.intentFilter === i ? 'is-active' : ''}" data-int="${i}">${i}</button>`).join('')}
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Keyword Gap</th>
              <th>Intent</th>
              <th>Monthly Vol</th>
              <th>Difficulty</th>
              <th>Feasibility</th>
              <th>Priority Score</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${rows.map(k => `
              <tr>
                <td><strong>${k.keyword}</strong><div style="font-size:0.78rem;color:var(--muted);">Slug: /blog/${k.slug}/</div></td>
                <td><span class="badge badge-green">${k.intent}</span></td>
                <td style="font-family:var(--font-mono);">${k.monthlyVol.toLocaleString()}</td>
                <td style="font-family:var(--font-mono);">${k.kd}</td>
                <td><span class="badge ${k.feasibility === 'High' ? 'badge-green' : 'badge-amber'}">${k.feasibility}</span></td>
                <td><strong style="font-family:var(--font-mono);">${k.score}/100</strong></td>
                <td><button type="button" class="primary-btn mult-btn" style="padding:7px 12px;font-size:0.8rem;" data-kw="${k.id}">Multiply Across Channels</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-int]').forEach(b => {
    b.addEventListener('click', () => { state.intentFilter = b.dataset.int; saveState(); renderKeywords(); });
  });
  el.querySelectorAll('.mult-btn').forEach(b => {
    b.addEventListener('click', () => {
      state.selectedKwId = b.dataset.kw;
      state.activeTab = 'multiply';
      saveState();
      showToast('Loaded keyword into 1 to 5 Channel Multiplier');
      renderAll();
    });
  });
}

function renderMultiply() {
  const el = document.getElementById('panel-multiply');
  const kw = getSelectedKw();
  const astroSpec = `---
title: "${kw.seoTitle}"
description: "${kw.metaDesc}"
slug: "${kw.slug}"
pubDate: "2027-01-12"
canonical: "https://pavago.co/blog/${kw.slug}/"
schemaType: "${kw.schemaType}"
internalLinks:
${kw.internalLinks.map(l => '  - "' + l + '"').join('\n')}
---`;

  let channelOutput = '';
  let copyPayload = astroSpec;
  if (state.channelTab === 'astro') {
    channelOutput = `<div class="code-box">${astroSpec}</div>`;
  } else if (state.channelTab === 'linkedin') {
    copyPayload = kw.linkedinCarousel.join('\n');
    channelOutput = `<div class="stack-list">${kw.linkedinCarousel.map(s => `<div class="item-box">${s}</div>`).join('')}</div>`;
  } else if (state.channelTab === 'x') {
    copyPayload = kw.xThread.join('\n\n');
    channelOutput = `<div class="stack-list">${kw.xThread.map(s => `<div class="item-box">${s}</div>`).join('')}</div>`;
  } else {
    copyPayload = kw.canvaBrief;
    channelOutput = `<div class="item-box"><strong>Canva Design Spec</strong><p style="margin:8px 0 0;">${kw.canvaBrief}</p></div>`;
  }

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>02. 1 to 5 Content Repurposing &amp; Astro Frontmatter Builder</h2>
        <p>Turn one bottom funnel pillar guide into clean Astro Markdown metadata plus native LinkedIn, X, and Canva briefs with clear boundaries on where AI stops and human taste takes over.</p>
      </div>
      <button type="button" class="primary-btn" id="copyChanBtn">Copy Active Output</button>
    </div>
    <div class="pill-row">
      ${KEYWORD_GAPS.map(k => `<button type="button" class="pill-btn ${k.id === kw.id ? 'is-active' : ''}" data-kw-pick="${k.id}">${k.slug}</button>`).join('')}
    </div>
    <div class="grid-2">
      <div class="card">
        <span class="badge badge-green" style="margin-bottom:8px;">Active Pillar Asset</span>
        <h3>${kw.pillarTitle}</h3>
        <div class="pill-row" style="margin-top:14px;">
          <button type="button" class="pill-btn ${state.channelTab === 'astro' ? 'is-active' : ''}" data-ch="astro">Astro Frontmatter</button>
          <button type="button" class="pill-btn ${state.channelTab === 'linkedin' ? 'is-active' : ''}" data-ch="linkedin">LinkedIn Carousel</button>
          <button type="button" class="pill-btn ${state.channelTab === 'x' ? 'is-active' : ''}" data-ch="x">X Thread</button>
          <button type="button" class="pill-btn ${state.channelTab === 'canva' ? 'is-active' : ''}" data-ch="canva">Canva Brief</button>
        </div>
        ${channelOutput}
      </div>

      <div class="card">
        <h3>Human Edit Flags (Where AI Stops)</h3>
        <p style="font-size:0.88rem;color:var(--muted);">AI handles the structured scaffolding quickly. Before anything ships, a human editor resolves these exact flags.</p>
        <div class="stack-list">
          ${kw.humanFlags.map(f => `
            <div class="item-box is-flag">
              <span class="badge badge-amber" style="margin-bottom:6px;">Human Taste Required</span>
              <p style="margin:0;font-size:0.9rem;">${f.replace('Human Taste Check: ', '')}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-kw-pick]').forEach(b => {
    b.addEventListener('click', () => { state.selectedKwId = b.dataset.kwPick; saveState(); renderAll(); });
  });
  el.querySelectorAll('[data-ch]').forEach(b => {
    b.addEventListener('click', () => { state.channelTab = b.dataset.ch; saveState(); renderMultiply(); });
  });
  el.querySelector('#copyChanBtn').addEventListener('click', () => copyText(copyPayload, 'Channel output'));
}

function renderSprint() {
  const el = document.getElementById('panel-sprint');
  const order = ['Backlog', 'In Review', 'Ready to Ship'];
  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>03. Dev &amp; Design Sprint Handoff Board</h2>
        <p>Asana style sprint queue keeping SEO specs, Canva creatives, and Astro or headless WordPress fixes cleanly separated with tight acceptance checks.</p>
      </div>
    </div>
    <div class="grid-3">
      ${['Marketing SEO Spec', 'Canva Design Asset', 'Astro / WP Dev'].map(lane => `
        <div class="card">
          <h3>${lane}</h3>
          <div class="stack-list" style="margin-top:12px;">
            ${state.tickets.filter(t => t.lane === lane).map(t => `
              <div class="item-box">
                <div class="item-top">
                  <strong>${t.id}</strong>
                  <span class="badge ${t.status === 'Ready to Ship' ? 'badge-green' : t.status === 'In Review' ? 'badge-amber' : 'badge-neutral'}">${t.status}</span>
                </div>
                <p style="margin:0 0 6px;font-weight:600;font-size:0.9rem;">${t.title}</p>
                <p style="margin:0 0 10px;font-size:0.82rem;color:var(--muted);">Done check: ${t.criteria}</p>
                <button type="button" class="secondary-btn adv-tkt" data-tid="${t.id}">Move Status</button>
              </div>
            `).join('')}
          </div>
        </div>
      `).join('')}
    </div>
  `;

  el.querySelectorAll('.adv-tkt').forEach(b => {
    b.addEventListener('click', () => {
      const t = state.tickets.find(x => x.id === b.dataset.tid);
      t.status = order[(order.indexOf(t.status) + 1) % order.length];
      saveState();
      showToast(t.id + ' moved to ' + t.status);
      renderAll();
    });
  });
}

function renderPulse() {
  const el = document.getElementById('panel-pulse');
  const qData = PULSE_QUARTERS[state.quarter];
  const maxVal = Math.max(...qData.bars.map(b => b.sqls));

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>04. Shareholder &amp; Executive Organic Pulse</h2>
        <p>Strips GA4, Search Console, and HubSpot noise down to four honest numbers showing what organic content actually drove into sales pipeline.</p>
      </div>
      <div class="pill-row" style="margin-bottom:0;">
        ${Object.keys(PULSE_QUARTERS).map(q => `<button type="button" class="pill-btn ${state.quarter === q ? 'is-active' : ''}" data-q="${q}">${q}</button>`).join('')}
      </div>
    </div>
    <div class="grid-3" style="margin-bottom:18px;">
      <div class="card"><span class="stat-label">Non Brand Search Visits</span><h3 style="font-family:var(--font-mono);font-size:1.6rem;margin:6px 0 0;">${qData.nonBrandVisits}</h3></div>
      <div class="card"><span class="stat-label">Organic Qualified Pipeline (SQLs)</span><h3 style="font-family:var(--font-mono);font-size:1.6rem;margin:6px 0 0;">${qData.organicSqls} (${qData.sqlShare})</h3></div>
      <div class="card"><span class="stat-label">Landing Page Conversion Rate</span><h3 style="font-family:var(--font-mono);font-size:1.6rem;margin:6px 0 0;">${qData.convRate}</h3></div>
    </div>
    <div class="card">
      <h3>Organic SQL Pipeline by Content Pillar (${state.quarter})</h3>
      <svg viewBox="0 0 640 190" width="100%" role="img" aria-label="Organic qualified pipeline broken down by content pillar">
        ${qData.bars.map((b, i) => {
          const y = 20 + i * 42;
          const w = Math.round((b.sqls / maxVal) * 380);
          return `
            <text x="6" y="${y + 16}" font-size="12" font-weight="600" fill="#0f172a" font-family="Plus Jakarta Sans, sans-serif">${b.label}</text>
            <rect x="175" y="${y}" width="${w}" height="22" rx="6" fill="#065f46"></rect>
            <text x="${184 + w}" y="${y + 15}" font-size="12" font-weight="700" fill="#065f46" font-family="IBM Plex Mono, monospace">${b.sqls} SQLs</text>
          `;
        }).join('')}
      </svg>
    </div>
  `;

  el.querySelectorAll('[data-q]').forEach(b => {
    b.addEventListener('click', () => { state.quarter = b.dataset.q; saveState(); renderAll(); });
  });
}

function renderGames() {
  const el = document.getElementById('panel-games');
  const fluffTotal = RECIPE_PARAS.filter(p => p.isFluff).length;
  const fluffCut = state.cutParaIds.length;
  const respectPct = Math.min(100, 20 + fluffCut * 20);
  const algo = ALGO_EVENTS[state.algoIdx];

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>Desk Break Lab: Organic Growth Sanity Games</h2>
        <p>Hack a bloated SEO recipe style blog down to the 4 line answer readers came for, then pivot smoothly through three classic algorithm shifts.</p>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <div class="item-top">
          <h3>Game 1: SEO Recipe Page Stripper</h3>
          <span class="badge ${respectPct === 100 ? 'badge-green' : 'badge-amber'}">Reader Respect: ${respectPct}%</span>
        </div>
        <p style="font-size:0.86rem;color:var(--muted);">Click every padded fluff paragraph below to slash it out until only the actual answer survives.</p>
        <div class="stack-list" style="margin:12px 0;">
          ${RECIPE_PARAS.map(p => {
            const isCut = state.cutParaIds.includes(p.id);
            return `<div class="fluff-para ${p.isFluff ? (isCut ? 'is-cut' : '') : 'is-core'}" data-pid="${p.id}">${p.text}</div>`;
          }).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <strong>${fluffCut === fluffTotal ? 'All bloat gone! Visitors actually get their answer in 5 seconds.' : (fluffTotal - fluffCut) + ' fluff paragraphs left to slash.'}</strong>
          <button type="button" class="secondary-btn" id="resetFluffBtn">Restore Bloat</button>
        </div>
      </section>

      <section class="card">
        <div class="item-top">
          <h3>Game 2: Algorithm Weather Forecast</h3>
          <span class="badge badge-green">Channel ${state.algoIdx + 1} of ${ALGO_EVENTS.length}</span>
        </div>
        <div class="item-box is-flag" style="margin:12px 0;">
          <strong>Forecast Alert:</strong> ${algo.event}
        </div>
        <div class="stack-list">
          ${algo.options.map((opt, idx) => `
            <button type="button" class="secondary-btn algo-opt" style="text-align:left;" data-aidx="${idx}">${opt.label}</button>
          `).join('')}
        </div>
        ${state.algoPick !== null ? `
          <div class="item-box" style="margin-top:12px;border-color:${algo.options[state.algoPick].ok ? '#10b981' : '#f87171'};">
            <strong>${algo.options[state.algoPick].ok ? 'Steady Pipeline!' : 'Ouch, Traffic Dropped.'}</strong>
            <p style="margin:4px 0 0;font-size:0.86rem;">${algo.options[state.algoPick].note}</p>
          </div>
        ` : ''}
        <button type="button" class="primary-btn" id="spinAlgoBtn" style="margin-top:12px;">Spin Next Algorithm Shift</button>
      </section>
    </div>
  `;

  el.querySelectorAll('[data-pid]').forEach(div => {
    div.addEventListener('click', () => {
      const p = RECIPE_PARAS.find(x => x.id === div.dataset.pid);
      if (!p.isFluff) return showToast('Keep that block! That is the actual answer people searched for.');
      if (!state.cutParaIds.includes(p.id)) {
        state.cutParaIds.push(p.id);
        saveState();
        renderGames();
      }
    });
  });

  el.querySelector('#resetFluffBtn').addEventListener('click', () => {
    state.cutParaIds = []; saveState(); renderGames();
  });

  el.querySelectorAll('.algo-opt').forEach(b => {
    b.addEventListener('click', () => { state.algoPick = Number(b.dataset.aidx); saveState(); renderGames(); });
  });

  el.querySelector('#spinAlgoBtn').addEventListener('click', () => {
    state.algoIdx = (state.algoIdx + 1) % ALGO_EVENTS.length;
    state.algoPick = null;
    saveState();
    renderGames();
  });
}

function renderAll() {
  updateChrome();
  renderKeywords();
  renderMultiply();
  renderSprint();
  renderPulse();
  renderGames();
}

document.querySelectorAll('.tab-btn').forEach(b => {
  b.addEventListener('click', () => { state.activeTab = b.dataset.tab; saveState(); renderAll(); });
});

document.getElementById('resetDemoBtn').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  showToast('Pavago desk reset');
  renderAll();
});

const noteModal = document.getElementById('noteModal');
document.getElementById('personalNoteBtn').addEventListener('click', () => { noteModal.hidden = false; });
document.getElementById('closeNoteModal').addEventListener('click', () => { noteModal.hidden = true; });
noteModal.addEventListener('click', e => { if (e.target === noteModal) noteModal.hidden = true; });

renderAll();
