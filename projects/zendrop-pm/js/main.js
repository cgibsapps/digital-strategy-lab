import {
  ONBOARDING_BLOCKERS,
  FEATURE_BETS,
  GADGETS,
  ROAST_FIXES
} from '/projects/zendrop-pm/js/data.js';

const STORAGE_KEY = 'cgibsonlab_zendrop_pm_v1';

const defaultState = () => ({
  activeTab: 'funnel',
  solvedBlockers: ['sync'],
  deliveryDays: 14,
  weightAct: 50,
  weightRet: 50,
  selectedFeatureId: 'f1',
  gadgetId: 'g1',
  adCpa: 14,
  refundPct: 8,
  fastShip: true,
  fixedRoastIds: []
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

function computeFunnel() {
  let storeConnect = 54;
  let firstImport = 38;
  let firstOrder = 16;
  let retention30 = 26;

  state.solvedBlockers.forEach(id => {
    const b = ONBOARDING_BLOCKERS.find(x => x.id === id);
    if (!b) return;
    storeConnect += b.storeLift;
    firstImport += b.importLift;
    firstOrder += b.firstSaleLift;
    retention30 += b.retentionLift;
  });

  // Honest Fulfillment Reality Check: long shipping crushes 30 day retention even with slick onboarding
  const shipPenalty = Math.max(0, (state.deliveryDays - 6) * 1.9);
  retention30 = Math.max(11, Math.round(retention30 - shipPenalty));
  firstOrder = Math.min(68, Math.round(firstOrder - Math.max(0, (state.deliveryDays - 10) * 0.6)));
  storeConnect = Math.min(88, storeConnect);
  firstImport = Math.min(storeConnect - 4, firstImport);

  return { signup: 100, storeConnect, firstImport, firstOrder, retention30 };
}

function scoreFeatures() {
  const wA = state.weightAct / 100;
  const wR = state.weightRet / 100;
  return FEATURE_BETS.map(f => {
    const raw = (f.activation * wA + f.retention * wR) * 12 - f.effort * 7;
    const score = Math.max(15, Math.min(99, Math.round(raw)));
    const verdict = score >= 68 ? 'Ship in v1' : score >= 48 ? 'Park for v2' : 'Cut';
    return { ...f, score, verdict };
  }).sort((a, b) => b.score - a.score);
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

  const f = computeFunnel();
  const ranked = scoreFeatures();
  document.getElementById('statAct').textContent = f.firstOrder + '%';
  document.getElementById('statRet').textContent = f.retention30 + '%';
  document.getElementById('statSla').textContent = state.deliveryDays + ' days';
  document.getElementById('statWinner').textContent = ranked[0].short;
}

function renderFunnel() {
  const el = document.getElementById('panel-funnel');
  const f = computeFunnel();
  const stages = [
    { label: '1. Merchant Signup', pct: f.signup, color: '#1e293b' },
    { label: '2. Store Connected', pct: f.storeConnect, color: '#2563eb' },
    { label: '3. First Product Imported', pct: f.firstImport, color: '#3b82f6' },
    { label: '4. Day 7 First Order', pct: f.firstOrder, color: '#059669' },
    { label: '5. Day 30 Repeat Retention', pct: f.retention30, color: f.retention30 < 30 ? '#dc2626' : '#059669' }
  ];
  const shipSlow = state.deliveryDays >= 12;

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>01. Merchant Activation &amp; First Sale Funnel Simulator</h2>
        <p>Toggle onboarding fixes below, then drag Average Supplier Delivery Days to watch where UI improvements help and where physical shipping reality overrides copy polish.</p>
      </div>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>Toggle Onboarding Fixes</h3>
        <div class="stack-list" style="margin:12px 0 18px;">
          ${ONBOARDING_BLOCKERS.map(b => `
            <label class="check-row">
              <input type="checkbox" data-blk="${b.id}" ${state.solvedBlockers.includes(b.id) ? 'checked' : ''}>
              <span>${b.label}</span>
            </label>
          `).join('')}
        </div>
        <div class="item-box">
          <div class="item-top">
            <strong>Average Supplier Delivery Time</strong>
            <span class="badge ${shipSlow ? 'badge-red' : 'badge-green'}">${state.deliveryDays} Days Door to Door</span>
          </div>
          <input type="range" id="slaSlider" min="4" max="22" value="${state.deliveryDays}">
          <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:var(--muted);">
            <span>4 days (US Warehouse)</span>
            <span>19+ days (Overseas Bottleneck)</span>
          </div>
        </div>
      </div>

      <div class="card">
        <h3>Projected Merchant Lifecycle Funnel</h3>
        <svg viewBox="0 0 540 220" width="100%" role="img" aria-label="Merchant onboarding and retention funnel chart">
          ${stages.map((s, i) => {
            const y = 14 + i * 42;
            const w = Math.round(s.pct * 3.1);
            return `
              <text x="4" y="${y + 16}" font-size="11.5" font-weight="700" fill="#0f172a" font-family="Plus Jakarta Sans, sans-serif">${s.label}</text>
              <rect x="190" y="${y}" width="${w}" height="22" rx="6" fill="${s.color}"></rect>
              <text x="${198 + w}" y="${y + 15}" font-size="12" font-weight="700" fill="${s.color}" font-family="IBM Plex Mono, monospace">${s.pct}%</text>
            `;
          }).join('')}
        </svg>
        <div class="reality-box ${shipSlow ? '' : 'is-healthy'}">
          <strong>Fulfillment Reality Check:</strong>
          ${shipSlow
            ? `Even with slick onboarding, a ${state.deliveryDays} day shipping window drives refunds and chargebacks, dragging 30 day merchant retention down to ${f.retention30}%. Better UI copy cannot fix slow fulfillment.`
            : `Fast ${state.deliveryDays} day US warehouse delivery protects buyer trust, allowing onboarding wins to compound into ${f.retention30}% 30 day retention.`}
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-blk]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.blk;
      if (cb.checked) {
        if (!state.solvedBlockers.includes(id)) state.solvedBlockers.push(id);
      } else {
        state.solvedBlockers = state.solvedBlockers.filter(x => x !== id);
      }
      saveState();
      renderAll();
    });
  });

  el.querySelector('#slaSlider').addEventListener('input', e => {
    state.deliveryDays = Number(e.target.value);
    saveState();
    renderAll();
  });
}

function renderScorer() {
  const el = document.getElementById('panel-scorer');
  const ranked = scoreFeatures();

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>02. Rapid Experiment &amp; v1 Cutline Scorer</h2>
        <p>Weigh candidate AI merchant bets across Activation Lift, Retention Impact, and Build Effort so engineering ships high impact v1 winners instead of shiny demos.</p>
      </div>
    </div>
    <div class="card" style="margin-bottom:18px;">
      <div class="grid-2">
        <div>
          <div class="item-top"><strong>Activation Weight</strong><span class="badge badge-blue">${state.weightAct}%</span></div>
          <input type="range" id="wActSlider" min="10" max="90" value="${state.weightAct}">
        </div>
        <div>
          <div class="item-top"><strong>30 Day Retention Weight</strong><span class="badge badge-green">${state.weightRet}%</span></div>
          <input type="range" id="wRetSlider" min="10" max="90" value="${state.weightRet}">
        </div>
      </div>
    </div>
    <div class="stack-list">
      ${ranked.map(f => `
        <article class="card">
          <div class="item-top">
            <div>
              <strong>${f.name}</strong>
              <div style="font-size:0.84rem;color:var(--muted);margin-top:4px;">Activation: ${f.activation}/10 | Retention: ${f.retention}/10 | Effort: ${f.effort}/10</div>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <span class="badge ${f.verdict === 'Ship in v1' ? 'badge-green' : f.verdict === 'Park for v2' ? 'badge-amber' : 'badge-red'}">${f.verdict} (${f.score})</span>
              <button type="button" class="primary-btn open-spec-btn" style="padding:7px 12px;font-size:0.8rem;" data-fid="${f.id}">Build 1 Week Spec</button>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  `;

  el.querySelector('#wActSlider').addEventListener('input', e => {
    state.weightAct = Number(e.target.value);
    state.weightRet = 100 - state.weightAct;
    saveState();
    renderAll();
  });
  el.querySelector('#wRetSlider').addEventListener('input', e => {
    state.weightRet = Number(e.target.value);
    state.weightAct = 100 - state.weightRet;
    saveState();
    renderAll();
  });
  el.querySelectorAll('.open-spec-btn').forEach(b => {
    b.addEventListener('click', () => {
      state.selectedFeatureId = b.dataset.fid;
      state.activeTab = 'spec';
      saveState();
      showToast('Loaded feature into 1 week Ship It Spec');
      renderAll();
    });
  });
}

function renderSpec() {
  const el = document.getElementById('panel-spec');
  const f = FEATURE_BETS.find(x => x.id === state.selectedFeatureId) || FEATURE_BETS[0];
  const mdSpec = `# 1 Week Experiment Spec: ${f.name}

## Hypothesis
${f.hypothesis}

## Primary Metric
${f.primaryMetric}

## Guardrail Metrics
${f.guardrail}

## Explicit Kill Criteria
${f.killCriteria}`;

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>03. Ship It Experiment Spec Card</h2>
        <p>Turns a prioritized funnel bet into a 1 week rapid prototype spec with explicit A/B guardrails and honest kill criteria.</p>
      </div>
      <button type="button" class="primary-btn" id="copySpecMdBtn">Copy Markdown Spec</button>
    </div>
    <div class="pill-row">
      ${FEATURE_BETS.map(b => `<button type="button" class="pill-btn ${b.id === f.id ? 'is-active' : ''}" data-pick-f="${b.id}">${b.short}</button>`).join('')}
    </div>
    <div class="grid-2">
      <div class="card">
        <span class="badge badge-blue" style="margin-bottom:8px;">1 Week Rapid Build Scope</span>
        <h3>${f.name}</h3>
        <div class="stack-list" style="margin-top:12px;">
          <div class="item-box"><strong>Hypothesis</strong><p style="margin:4px 0 0;font-size:0.9rem;">${f.hypothesis}</p></div>
          <div class="item-box"><strong>Primary Metric</strong><p style="margin:4px 0 0;font-size:0.9rem;">${f.primaryMetric}</p></div>
        </div>
      </div>
      <div class="card">
        <span class="badge badge-amber" style="margin-bottom:8px;">Discipline &amp; Cut Controls</span>
        <h3>A/B Guardrails &amp; Kill Switch</h3>
        <div class="stack-list" style="margin-top:12px;">
          <div class="item-box"><strong>Guardrail Metrics</strong><p style="margin:4px 0 0;font-size:0.9rem;">${f.guardrail}</p></div>
          <div class="item-box" style="border-color:#fca5a5;background:#fff8f8;"><strong>Kill Criteria</strong><p style="margin:4px 0 0;font-size:0.9rem;">${f.killCriteria}</p></div>
        </div>
      </div>
    </div>
  `;

  el.querySelectorAll('[data-pick-f]').forEach(b => {
    b.addEventListener('click', () => { state.selectedFeatureId = b.dataset.pickF; saveState(); renderSpec(); });
  });
  el.querySelector('#copySpecMdBtn').addEventListener('click', () => copyText(mdSpec, 'Experiment spec'));
}

function renderGames() {
  const el = document.getElementById('panel-games');
  const g = GADGETS.find(x => x.id === state.gadgetId) || GADGETS[0];
  const ship = state.fastShip ? g.shipFast : g.shipSlow;
  const stripeFee = +(g.retail * 0.029 + 0.30).toFixed(2);
  const refundDrag = +((g.retail * (state.refundPct / 100))).toFixed(2);
  const net = +(g.retail - g.cogs - ship - state.adCpa - stripeFee - refundDrag).toFixed(2);
  const marginPct = Math.round((net / g.retail) * 100);

  const trust = Math.min(92, 18 + state.fixedRoastIds.reduce((s, id) => {
    const r = ROAST_FIXES.find(x => x.id === id);
    return s + (r ? r.trustBoost : 0);
  }, 0));

  const slices = [
    { label: 'COGS', val: g.cogs, color: '#1e293b' },
    { label: 'Shipping', val: ship, color: '#2563eb' },
    { label: 'Ad CPA', val: state.adCpa, color: '#d97706' },
    { label: 'Fees + Refunds', val: +(stripeFee + refundDrag).toFixed(2), color: '#dc2626' }
  ];

  el.innerHTML = `
    <div class="panel-head">
      <div>
        <h2>Desk Break Lab: Honest Ecommerce Mini Games</h2>
        <p>X ray a viral TikTok gadget to see if it prints profit or bleeds cash, then rescue a rookie storefront from 5 classic trust killers.</p>
      </div>
    </div>
    <div class="grid-2">
      <section class="card">
        <div class="item-top">
          <h3>Game 1: True Dropship Margin X Ray</h3>
          <span class="badge ${net > 4 ? 'badge-green' : net > 0 ? 'badge-amber' : 'badge-red'}">Net: $${net.toFixed(2)} (${marginPct}%)</span>
        </div>
        <div class="pill-row" style="margin-top:10px;">
          ${GADGETS.map(item => `<button type="button" class="pill-btn ${item.id === g.id ? 'is-active' : ''}" data-gid="${item.id}">${item.name} ($${item.retail})</button>`).join('')}
        </div>
        <div class="stack-list">
          <div><div class="item-top"><span>Ad CPA per Order</span><strong>$${state.adCpa}</strong></div><input type="range" id="cpaSlider" min="5" max="26" value="${state.adCpa}"></div>
          <div><div class="item-top"><span>Refund Rate</span><strong>${state.refundPct}%</strong></div><input type="range" id="refSlider" min="2" max="18" value="${state.refundPct}"></div>
          <label class="check-row"><input type="checkbox" id="fastShipCheck" ${state.fastShip ? 'checked' : ''}><span>Use Fast US Warehouse ($${g.shipFast.toFixed(2)} vs $${g.shipSlow.toFixed(2)} slow overseas)</span></label>
        </div>
        <svg viewBox="0 0 460 120" width="100%" style="margin-top:14px;" role="img" aria-label="Unit economics cost breakdown">
          ${slices.map((s, i) => {
            const y = 8 + i * 27;
            const w = Math.min(280, Math.round((s.val / g.retail) * 280));
            return `
              <text x="2" y="${y + 14}" font-size="11" font-weight="700" fill="#0f172a" font-family="Plus Jakarta Sans, sans-serif">${s.label}</text>
              <rect x="115" y="${y}" width="${w}" height="18" rx="4" fill="${s.color}"></rect>
              <text x="${122 + w}" y="${y + 13}" font-size="11" font-family="IBM Plex Mono, monospace" fill="#0f172a">$${s.val.toFixed(2)}</text>
            `;
          }).join('')}
        </svg>
        <p style="margin:8px 0 0;font-weight:700;color:${net > 4 ? 'var(--green)' : 'var(--red)'};">
          ${net > 4 ? 'Real business! Healthy margin covers scaling swings.' : net > 0 ? 'Razor thin mirage: one bad ad week puts this store underwater.' : 'Losing money on every order! Lower CPA or raise AOV with a bundle.'}
        </p>
      </section>

      <section class="card">
        <div class="item-top">
          <h3>Game 2: 20 Second Storefront Roast</h3>
          <span class="badge ${trust >= 75 ? 'badge-green' : trust >= 45 ? 'badge-amber' : 'badge-red'}">Shopper Trust: ${trust}%</span>
        </div>
        <div class="storefront-mock" style="margin:12px 0;">
          ${!state.fixedRoastIds.includes('r1') ? '<div style="background:#dc2626;color:#fff;padding:6px 10px;border-radius:6px;font-size:0.76rem;font-weight:700;margin-bottom:8px;">HURRY!! ONLY 2 LEFT IN STOCK! OFFER EXPIRES IN 00:47!!</div>' : ''}
          <strong>${state.fixedRoastIds.includes('r4') ? 'Sunset Posture Desk Lamp' : 'BEST VIRAL 2027 LED MAGIC POSTURE LAMP GADGET SALE'}</strong>
          <p style="margin:6px 0;font-size:0.84rem;color:var(--muted);">
            ${state.fixedRoastIds.includes('r2') ? 'Clean studio product photo loaded (sharp lighting, real scale).' : 'Blurry 400px factory JPEG with cropped watermark.'}
          </p>
          <p style="margin:0;font-size:0.82rem;color:${state.fixedRoastIds.includes('r3') ? 'var(--green)' : 'var(--red)'};font-weight:600;">
            ${state.fixedRoastIds.includes('r3') ? 'Ships from US warehouse in 4 to 6 business days.' : 'Shipping policy hidden in tiny footer link (18 to 28 days).'}
          </p>
        </div>
        <div class="stack-list">
          ${ROAST_FIXES.map(r => `
            <label class="check-row">
              <input type="checkbox" data-roast="${r.id}" ${state.fixedRoastIds.includes(r.id) ? 'checked' : ''}>
              <span>${r.mistake} (+${r.trustBoost}% trust)</span>
            </label>
          `).join('')}
        </div>
      </section>
    </div>
  `;

  el.querySelectorAll('[data-gid]').forEach(b => {
    b.addEventListener('click', () => { state.gadgetId = b.dataset.gid; saveState(); renderGames(); });
  });
  el.querySelector('#cpaSlider').addEventListener('input', e => { state.adCpa = Number(e.target.value); saveState(); renderGames(); });
  el.querySelector('#refSlider').addEventListener('input', e => { state.refundPct = Number(e.target.value); saveState(); renderGames(); });
  el.querySelector('#fastShipCheck').addEventListener('change', e => { state.fastShip = e.target.checked; saveState(); renderGames(); });

  el.querySelectorAll('[data-roast]').forEach(cb => {
    cb.addEventListener('change', () => {
      const id = cb.dataset.roast;
      if (cb.checked) {
        if (!state.fixedRoastIds.includes(id)) state.fixedRoastIds.push(id);
      } else {
        state.fixedRoastIds = state.fixedRoastIds.filter(x => x !== id);
      }
      saveState();
      renderGames();
    });
  });
}

function renderAll() {
  updateChrome();
  renderFunnel();
  renderScorer();
  renderSpec();
  renderGames();
}

document.querySelectorAll('.tab-btn').forEach(b => {
  b.addEventListener('click', () => { state.activeTab = b.dataset.tab; saveState(); renderAll(); });
});
document.getElementById('resetDemoBtn').addEventListener('click', () => {
  localStorage.removeItem(STORAGE_KEY);
  state = defaultState();
  showToast('Zendrop sandbox reset');
  renderAll();
});

const noteModal = document.getElementById('noteModal');
document.getElementById('personalNoteBtn').addEventListener('click', () => { noteModal.hidden = false; });
document.getElementById('closeNoteModal').addEventListener('click', () => { noteModal.hidden = true; });
noteModal.addEventListener('click', e => { if (e.target === noteModal) noteModal.hidden = true; });

renderAll();
