import {
  SHOPPER_STEPS,
  SELLER_STEPS,
  EDGE_CASES,
  CRITIQUE_COMPARISONS,
  BLOCK_TILES,
  REGULARS_SPOTS
} from '/projects/block-neighborhoods/js/data.js';

const STORAGE_KEY = 'cgibsonlab_block_neighborhoods_v1';

const defaultState = () => ({
  activeTab: 'flow',
  canvasRole: 'shopper',
  shopperIdx: 0,
  sellerIdx: 0,
  edgeCase: 'none',
  visitedTileIds: ['t0', 't2', 't8'],
  punchShop: 'Cedar & Steam Roasters',
  punchPaper: 'kraft',
  punchIcon: 'coffee',
  punchReward: '10th cup free + pick the shop vinyl record',
  punchesDone: 6,
  gameVisited: []
});

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? { ...defaultState(), ...JSON.parse(raw) } : defaultState();
  } catch {
    return defaultState();
  }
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

function openCritiqueDrawer(title, critique) {
  document.getElementById('drawerTitle').textContent = title;
  document.getElementById('drawerBody').innerHTML = `
    <div style="display:flex;flex-direction:column;gap:14px;">
      <div class="compare-frame is-bad">
        <span class="mono-tag is-red" style="margin-bottom:6px;">What the AI Draft Got Wrong</span>
        <p style="margin:0;font-size:0.9rem;">${critique.aiDraftMistake}</p>
      </div>
      <div class="compare-frame">
        <span class="mono-tag" style="margin-bottom:6px;">What I Kept From AI</span>
        <p style="margin:0;font-size:0.9rem;">${critique.keptFromAi}</p>
      </div>
      <div class="compare-frame is-good">
        <span class="mono-tag is-green" style="margin-bottom:6px;">What I Changed by Hand</span>
        <p style="margin:0;font-size:0.9rem;">${critique.humanFix}</p>
      </div>
      <div class="card" style="padding:14px;">
        <span class="mono-tag is-blue" style="margin-bottom:6px;">Real World Street Edge Case</span>
        <p style="margin:0;font-size:0.88rem;color:var(--muted);">${critique.edgeRisk}</p>
      </div>
    </div>
  `;
  document.getElementById('critiqueDrawer').hidden = false;
}

function updateNav() {
  document.querySelectorAll('.mode-tab').forEach(b => {
    const on = b.dataset.tab === state.activeTab;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-selected', String(on));
  });
  document.querySelectorAll('.lab-panel').forEach(p => {
    const on = p.id === 'panel-' + state.activeTab;
    p.hidden = !on;
    p.classList.toggle('is-active', on);
  });
}

function renderFlow() {
  const el = document.getElementById('panel-flow');
  const isShopper = state.canvasRole === 'shopper';
  const step = isShopper ? SHOPPER_STEPS[state.shopperIdx] : SELLER_STEPS[state.sellerIdx];
  const activeEdge = EDGE_CASES.find(e => e.id === state.edgeCase) || EDGE_CASES[0];

  const deviceHtml = isShopper ? `
    <div class="device-shell">
      <div class="device-screen">
        <div>
          <div class="screen-top"><span>Cash App Neighborhoods</span><span>9:41 AM</span></div>
          ${activeEdge.banner ? `<div class="compare-frame is-bad" style="margin-bottom:12px;font-size:0.8rem;">${activeEdge.banner}</div>` : ''}
          <div class="shop-hero">
            <span class="local-cash-pill">Local Cash Ready</span>
            <h3 style="margin:0 0 4px;font-size:1.25rem;">${step.shopName}</h3>
            <p style="margin:0;font-size:0.84rem;color:#d4d4d4;">${step.distance}</p>
          </div>
          <div class="card" style="background:var(--bg);padding:14px;margin-bottom:14px;">
            <strong style="display:block;font-size:0.84rem;margin-bottom:4px;">${step.screenTitle}</strong>
            <p style="margin:0;font-size:0.88rem;color:var(--muted);">${step.balanceNote}</p>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;">
          <button type="button" class="cash-btn" id="devicePrimaryCta">${step.cta}</button>
          <button type="button" class="outline-btn" id="openCritiqueBtn">Inspect AI Critique Drawer for This Screen</button>
        </div>
      </div>
    </div>
  ` : `
    <div class="device-shell is-pos">
      <div class="device-screen">
        <div>
          <div class="screen-top"><span>Square POS Counter Tablet</span><span>Cedar &amp; Steam</span></div>
          ${activeEdge.banner ? `<div class="compare-frame is-bad" style="margin-bottom:12px;font-size:0.8rem;">${activeEdge.banner}</div>` : ''}
          <span class="mono-tag is-blue" style="margin-bottom:8px;">Neighborhoods Seller Drawer</span>
          <h3 style="margin:0 0 6px;font-size:1.2rem;">${step.headline}</h3>
          <p style="margin:0 0 12px;font-size:0.88rem;color:var(--muted);">${step.sub}</p>
          <div class="card" style="background:#fff;padding:14px;margin-bottom:14px;">
            <span class="mono-tag" style="margin-bottom:6px;">Message Preview</span>
            <p style="margin:0;font-size:0.9rem;">"${step.draftMsg}"</p>
          </div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          <button type="button" class="square-btn" id="devicePrimaryCta">${step.cta}</button>
          <button type="button" class="outline-btn" id="openCritiqueBtn">AI Critique Drawer</button>
        </div>
      </div>
    </div>
  `;

  el.innerHTML = `
    <div class="sec-head">
      <div>
        <h2>01. Two Sided Neighborhoods Flow Prototype</h2>
        <p>Toggle directly between the Cash App local shopper phone and the Square corner shop tablet, then test real street friction.</p>
      </div>
      <button type="button" class="ink-btn" id="walkBlockBtn">Walk the Block (Step Forward)</button>
    </div>

    <div class="canvas-layout">
      <div>
        <div class="ecosystem-toggle" role="group" aria-label="Switch device side">
          <button type="button" class="eco-btn ${isShopper ? 'is-cash' : ''}" data-role="shopper">Local Shopper (Cash App)</button>
          <button type="button" class="eco-btn ${!isShopper ? 'is-square' : ''}" data-role="seller">Corner Shop Owner (Square)</button>
        </div>
        ${deviceHtml}
      </div>

      <div style="display:flex;flex-direction:column;gap:16px;">
        <div class="card">
          <h3 style="margin:0 0 10px;">Jump to Screen State</h3>
          <div class="chip-row">
            ${(isShopper ? SHOPPER_STEPS : SELLER_STEPS).map((s, idx) => `
              <button type="button" class="chip-btn ${(isShopper ? state.shopperIdx : state.sellerIdx) === idx ? 'is-active' : ''}" data-step-idx="${idx}">${s.label}</button>
            `).join('')}
          </div>
          <h3 style="margin:14px 0 10px;">Real World Edge Case Stress Toggles</h3>
          <div class="chip-row">
            ${EDGE_CASES.map(ec => `
              <button type="button" class="chip-btn ${state.edgeCase === ec.id ? 'is-active' : ''}" data-edge="${ec.id}">${ec.label}</button>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <span class="mono-tag is-green" style="margin-bottom:8px;">Active Screen Design Note</span>
          <h3 style="margin:0 0 8px;">Why This Screen Is Restrained</h3>
          <p style="margin:0 0 12px;font-size:0.9rem;color:var(--muted);">${step.critique.humanFix}</p>
          <button type="button" class="outline-btn" id="sideCritiqueBtn">Open Full AI vs Human Critique Drawer</button>
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-role]').forEach(b => {
    b.addEventListener('click', () => {
      state.canvasRole = b.dataset.role;
      saveState();
      renderFlow();
    });
  });

  el.querySelectorAll('[data-step-idx]').forEach(b => {
    b.addEventListener('click', () => {
      if (isShopper) state.shopperIdx = Number(b.dataset.stepIdx);
      else state.sellerIdx = Number(b.dataset.stepIdx);
      saveState();
      renderFlow();
    });
  });

  el.querySelectorAll('[data-edge]').forEach(b => {
    b.addEventListener('click', () => {
      state.edgeCase = b.dataset.edge;
      saveState();
      renderFlow();
    });
  });

  const advance = () => {
    if (isShopper) {
      if (state.shopperIdx < SHOPPER_STEPS.length - 1) {
        state.shopperIdx += 1;
      } else {
        state.canvasRole = 'seller';
        state.sellerIdx = 0;
        showToast('Flipped to Square Seller View');
      }
    } else {
      if (state.sellerIdx < SELLER_STEPS.length - 1) {
        state.sellerIdx += 1;
      } else {
        state.canvasRole = 'shopper';
        state.shopperIdx = 0;
        showToast('Looped back to Cash App Shopper View');
      }
    }
    saveState();
    renderFlow();
  };

  el.querySelector('#devicePrimaryCta').addEventListener('click', advance);
  el.querySelector('#walkBlockBtn').addEventListener('click', advance);

  const openCr = () => openCritiqueDrawer(step.label, step.critique);
  el.querySelector('#openCritiqueBtn').addEventListener('click', openCr);
  el.querySelector('#sideCritiqueBtn').addEventListener('click', openCr);
}

function renderCritique() {
  const el = document.getElementById('panel-critique');
  el.innerHTML = `
    <div class="sec-head">
      <div>
        <h2>02. AI to Human Design Critique Log</h2>
        <p>Direct answer to how I prototype with AI: use it to get layout scaffolding on the wall quickly, then ruthlessly cut generic coupon patterns that hurt local shop dignity.</p>
      </div>
    </div>
    <div style="display:flex;flex-direction:column;gap:20px;">
      ${CRITIQUE_COMPARISONS.map(c => `
        <article class="card">
          <h3 style="margin:0 0 14px;font-family:var(--font-display);font-size:1.55rem;">${c.title}</h3>
          <div class="grid-2" style="margin-bottom:14px;">
            <div class="compare-frame is-bad">
              <span class="mono-tag is-red" style="margin-bottom:8px;">Early AI Exploration (Rejected)</span>
              <div style="background:#fff;border:1px solid #fecaca;border-radius:10px;padding:12px;margin-bottom:10px;">
                <strong style="display:block;font-size:0.9rem;color:#b91c1c;">${c.aiMockTitle}</strong>
                <span style="font-size:0.78rem;color:var(--muted);">${c.aiMockMeta}</span>
              </div>
              <p style="margin:0;font-size:0.86rem;"><strong>What I Cut:</strong> ${c.cut}</p>
            </div>
            <div class="compare-frame is-good">
              <span class="mono-tag is-green" style="margin-bottom:8px;">Refined Human UI (Shipped)</span>
              <div style="background:#fff;border:1px solid #bbf7d0;border-radius:10px;padding:12px;margin-bottom:10px;">
                <strong style="display:block;font-size:0.9rem;color:#111111;">${c.humanMockTitle}</strong>
                <span style="font-size:0.78rem;color:var(--cash-ink);font-weight:700;">${c.humanMockMeta}</span>
              </div>
              <p style="margin:0;font-size:0.86rem;"><strong>What I Kept:</strong> ${c.kept}</p>
            </div>
          </div>
          <p style="margin:0;font-size:0.9rem;color:var(--muted);"><strong>Why It Matters:</strong> ${c.why}</p>
        </article>
      `).join('')}
    </div>
  `;
}

function renderGrid() {
  const el = document.getElementById('panel-grid');
  const visitedShops = state.visitedTileIds
    .map(id => BLOCK_TILES.find(t => t.id === id))
    .filter(Boolean);
  const totalSpend = visitedShops.reduce((s, t) => s + (t.spend || 0), 0);
  const localSpend = visitedShops.filter(t => t.kind === 'shop').reduce((s, t) => s + t.spend, 0);
  const chainSpend = visitedShops.filter(t => t.kind === 'chain').reduce((s, t) => s + t.spend, 0);

  const localKeptNeighborhoods = Math.round(localSpend * 0.97);
  const pooledLocalCash = +(localSpend * 0.08).toFixed(2);
  const deliveryAppKept = Math.round(localSpend * 0.70);
  const deliveryDrain = Math.round(localSpend * 0.30) + chainSpend;

  el.innerHTML = `
    <div class="sec-head">
      <div>
        <h2>03. Neighborhood Anti Marketplace Stress Test</h2>
        <p>Click shops on this walkable 5 by 3 street block to simulate a Saturday loop. Compare how pooled Local Cash circulates dollars across neighbors versus a 30% commission delivery app.</p>
      </div>
      <button type="button" class="outline-btn" id="clearBlockBtn">Clear Loop</button>
    </div>

    <div class="canvas-layout">
      <div class="card">
        <div class="block-grid">
          ${BLOCK_TILES.map(t => {
            const visited = state.visitedTileIds.includes(t.id);
            const cls = t.kind === 'park' ? 'is-park' : t.kind === 'chain' ? (visited ? 'is-chain' : 'is-shop') : (visited ? 'is-visited' : 'is-shop');
            return `
              <button type="button" class="block-cell ${cls}" data-tile="${t.id}" ${t.kind === 'park' ? 'disabled' : ''}>
                <span style="font-family:var(--font-mono);font-size:0.68rem;opacity:0.75;">${t.cat}</span>
                <strong>${t.name}</strong>
                <span>${t.spend ? '$' + t.spend : 'Public'}</span>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div class="card">
        <span class="mono-tag is-green" style="margin-bottom:8px;">Live Block Money Ledger</span>
        <h3 style="margin:0 0 12px;">Total Walk Spend: $${totalSpend}</h3>
        <svg viewBox="0 0 420 118" width="100%" role="img" aria-label="Local dollars kept on the block versus delivery app drain">
          <text x="0" y="16" font-size="11" font-weight="700" fill="#111">Neighborhoods Local Cash Loop (Kept on Block)</text>
          <rect x="0" y="24" width="${Math.min(340, Math.max(20, localKeptNeighborhoods * 3.2))}" height="20" rx="6" fill="#00d632"></rect>
          <text x="8" y="38" font-size="11" font-weight="700" fill="#06280d">$${localKeptNeighborhoods} kept + $${pooledLocalCash} pooled</text>

          <text x="0" y="72" font-size="11" font-weight="700" fill="#111">30% Delivery App + Chain Drain (Leaves Block)</text>
          <rect x="0" y="80" width="${Math.min(340, Math.max(20, deliveryDrain * 3.2))}" height="20" rx="6" fill="#c81e1e"></rect>
          <text x="${Math.min(346, Math.max(26, deliveryDrain * 3.2 + 8))}" y="94" font-size="11" font-weight="700" fill="#c81e1e">$${deliveryDrain} drained away</text>
        </svg>
        <p style="font-size:0.88rem;color:var(--muted);margin:14px 0 0;">
          Spending $${localSpend} across local Square neighbors generates <strong>$${pooledLocalCash}</strong> in shared Local Cash that nudges your next stop two doors down, whereas routing those same orders through a 30% commission app keeps only $${deliveryAppKept} with the owners.
        </p>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-tile]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.tile;
      if (state.visitedTileIds.includes(id)) {
        state.visitedTileIds = state.visitedTileIds.filter(x => x !== id);
      } else {
        state.visitedTileIds.push(id);
      }
      saveState();
      renderGrid();
    });
  });

  el.querySelector('#clearBlockBtn').addEventListener('click', () => {
    state.visitedTileIds = [];
    saveState();
    renderGrid();
  });
}

function buildPunchSvg() {
  const palettes = {
    kraft: { bg: '#e6d5b8', border: '#9c7a4c', ink: '#2d2113', accent: '#7c4a1d' },
    cream: { bg: '#fbf9f3', border: '#d8d0c0', ink: '#18181b', accent: '#007a1d' },
    mint: { bg: '#e6f9ed', border: '#86efac', ink: '#063315', accent: '#007a1d' },
    newsprint: { bg: '#ecebe6', border: '#a3a39b', ink: '#111111', accent: '#006aff' }
  };
  const icons = { coffee: 'C', vinyl: 'V', pastry: 'P', taco: 'T', cactus: 'K' };
  const pal = palettes[state.punchPaper] || palettes.kraft;
  const glyph = icons[state.punchIcon] || 'C';

  const circles = Array.from({ length: 10 }, (_, i) => {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const cx = 56 + col * 72;
    const cy = 96 + row * 54;
    const filled = i < state.punchesDone;
    return `
      <circle cx="${cx}" cy="${cy}" r="18" fill="${filled ? pal.accent : 'none'}" stroke="${pal.border}" stroke-width="2" ${filled ? '' : 'stroke-dasharray="4 3"'}></circle>
      <text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="13" font-weight="700" fill="${filled ? '#ffffff' : pal.border}" font-family="IBM Plex Mono, monospace">${filled ? glyph : i + 1}</text>
    `;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 220" width="100%" style="max-width:400px;">
    <rect x="4" y="4" width="392" height="212" rx="14" fill="${pal.bg}" stroke="${pal.border}" stroke-width="2"></rect>
    <text x="24" y="34" font-size="18" font-weight="700" fill="${pal.ink}" font-family="Georgia, serif">${state.punchShop.replace(/</g, '')}</text>
    <text x="24" y="54" font-size="10.5" fill="${pal.ink}" opacity="0.72" font-family="IBM Plex Mono, monospace">NEIGHBORHOOD PUNCH CARD | LOCAL CASH READY</text>
    ${circles}
    <text x="24" y="196" font-size="11" font-weight="700" fill="${pal.accent}" font-family="DM Sans, sans-serif">10th Visit: ${state.punchReward.replace(/</g, '')}</text>
  </svg>`;
}

function renderGames() {
  const el = document.getElementById('panel-games');
  const picked = state.gameVisited.map(id => REGULARS_SPOTS.find(s => s.id === id)).filter(Boolean);
  const spent = picked.reduce((s, p) => s + p.cost, 0);
  const bonus = picked.reduce((s, p) => s + p.bonus, 0);
  const minsLeft = 45 - picked.reduce((s, p) => s + p.mins, 0);
  const localKept = picked.filter(p => p.type === 'local').reduce((s, p) => s + Math.round(p.cost * 0.97) + p.bonus, 0);
  const hitTrap = picked.some(p => p.type === 'chain');
  const cashLeft = 25 + bonus - spent;

  el.innerHTML = `
    <div class="sec-head">
      <div>
        <h2>Desk Break Lab: Craft Toys for the Block</h2>
        <p>Design and export a vintage neighborhood loyalty punch card, then run a 45 minute Saturday morning loop with $25 in Local Cash.</p>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <span class="mono-tag is-green" style="margin-bottom:8px;">Game 1: Analog Craft Studio</span>
        <h3 style="margin:0 0 10px;">Punch Card Museum</h3>
        <div class="punch-preview" id="punchSvgHost">${buildPunchSvg()}</div>
        <div style="display:flex;flex-direction:column;gap:10px;margin-top:14px;">
          <input type="text" id="punchShopInput" value="${state.punchShop.replace(/"/g, '&quot;')}" style="padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-family:var(--font-sans);">
          <input type="text" id="punchRewardInput" value="${state.punchReward.replace(/"/g, '&quot;')}" style="padding:9px 12px;border:1px solid var(--border);border-radius:10px;font-family:var(--font-sans);">
          <div class="chip-row" style="margin-bottom:0;">
            ${['kraft', 'cream', 'mint', 'newsprint'].map(p => `<button type="button" class="chip-btn paper-pick ${state.punchPaper === p ? 'is-active' : ''}" data-paper="${p}">${p}</button>`).join('')}
          </div>
          <div class="chip-row" style="margin-bottom:0;">
            ${['coffee', 'vinyl', 'pastry', 'taco', 'cactus'].map(ic => `<button type="button" class="chip-btn icon-pick ${state.punchIcon === ic ? 'is-active' : ''}" data-ic="${ic}">${ic}</button>`).join('')}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="cash-btn" id="stampPunchBtn">Stamp Next Visit (${state.punchesDone}/10)</button>
            <button type="button" class="ink-btn" id="downloadPunchBtn">Export Card SVG</button>
          </div>
        </div>
      </section>

      <section class="card">
        <span class="mono-tag is-blue" style="margin-bottom:8px;">Game 2: Saturday Loop Challenge</span>
        <h3 style="margin:0 0 6px;">The 6 Block Regulars Game</h3>
        <p style="margin:0 0 12px;font-size:0.86rem;color:var(--muted);">Start with $25 Local Cash and 45 minutes. Visit 3 local Square spots, pick up neighbor bonuses, and dodge the chain traps.</p>
        <div class="chip-row">
          <span class="mono-tag is-green">Wallet: $${cashLeft}</span>
          <span class="mono-tag is-blue">Time Left: ${minsLeft} min</span>
          <span class="mono-tag">Local Dollars Kept: $${localKept}</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">
          ${REGULARS_SPOTS.map(sp => {
            const done = state.gameVisited.includes(sp.id);
            const cantAfford = !done && (sp.cost > cashLeft || sp.mins > minsLeft || state.gameVisited.length >= 3);
            return `
              <button type="button" class="block-cell ${done ? (sp.type === 'chain' ? 'is-chain' : 'is-visited') : 'is-shop'}" style="min-height:auto;padding:12px;" data-rspot="${sp.id}" ${cantAfford ? 'disabled' : ''}>
                <div style="display:flex;justify-content:space-between;width:100%;">
                  <strong>${sp.name}</strong>
                  <span style="font-family:var(--font-mono);">$${sp.cost} | ${sp.mins}m ${sp.bonus ? '| +$' + sp.bonus + ' bonus' : ''}</span>
                </div>
                <span style="color:var(--muted);margin-top:4px;">${done ? sp.note : 'Tap to visit this stop'}</span>
              </button>
            `;
          }).join('')}
        </div>
        ${state.gameVisited.length >= 3 ? `
          <div class="compare-frame ${hitTrap ? 'is-bad' : 'is-good'}" style="margin-bottom:10px;">
            <strong>${hitTrap ? 'Caught a Chain Trap!' : 'True Neighborhood Regular!'}</strong>
            <p style="margin:4px 0 0;font-size:0.86rem;">You kept $${localKept} circulating right on the block with ${minsLeft} minutes to spare.</p>
          </div>` : ''}
        <button type="button" class="outline-btn" id="resetRegularsBtn">Reset Saturday Morning</button>
      </section>
    </div>
  `;

  el.querySelector('#punchShopInput').addEventListener('input', e => {
    state.punchShop = e.target.value;
    saveState();
    document.getElementById('punchSvgHost').innerHTML = buildPunchSvg();
  });
  el.querySelector('#punchRewardInput').addEventListener('input', e => {
    state.punchReward = e.target.value;
    saveState();
    document.getElementById('punchSvgHost').innerHTML = buildPunchSvg();
  });
  el.querySelectorAll('.paper-pick').forEach(b => {
    b.addEventListener('click', () => { state.punchPaper = b.dataset.paper; saveState(); renderGames(); });
  });
  el.querySelectorAll('.icon-pick').forEach(b => {
    b.addEventListener('click', () => { state.punchIcon = b.dataset.ic; saveState(); renderGames(); });
  });
  el.querySelector('#stampPunchBtn').addEventListener('click', () => {
    state.punchesDone = state.punchesDone >= 10 ? 1 : state.punchesDone + 1;
    saveState();
    renderGames();
  });
  el.querySelector('#downloadPunchBtn').addEventListener('click', () => {
    const blob = new Blob([buildPunchSvg()], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'neighborhood-punch-card.svg';
    a.click();
    showToast('Punch card SVG downloaded');
  });

  el.querySelectorAll('[data-rspot]').forEach(b => {
    b.addEventListener('click', () => {
      const id = b.dataset.rspot;
      if (state.gameVisited.includes(id)) {
        state.gameVisited = state.gameVisited.filter(x => x !== id);
      } else if (state.gameVisited.length < 3) {
        state.gameVisited.push(id);
      }
      saveState();
      renderGames();
    });
  });

  el.querySelector('#resetRegularsBtn').addEventListener('click', () => {
    state.gameVisited = [];
    saveState();
    renderGames();
  });
}

function renderAll() {
  updateNav();
  renderFlow();
  renderCritique();
  renderGrid();
  renderGames();
}

document.querySelectorAll('.mode-tab').forEach(b => {
  b.addEventListener('click', () => {
    state.activeTab = b.dataset.tab;
    saveState();
    renderAll();
  });
});

document.getElementById('resetDemoBtn').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  showToast('Prototype lab reset');
  renderAll();
});

const drawer = document.getElementById('critiqueDrawer');
document.getElementById('closeDrawerBtn').addEventListener('click', () => { drawer.hidden = true; });
drawer.addEventListener('click', e => { if (e.target === drawer) drawer.hidden = true; });

const noteModal = document.getElementById('noteModal');
document.getElementById('personalNoteBtn').addEventListener('click', () => { noteModal.hidden = false; });
document.getElementById('closeNoteModal').addEventListener('click', () => { noteModal.hidden = true; });
noteModal.addEventListener('click', e => { if (e.target === noteModal) noteModal.hidden = true; });

renderAll();
