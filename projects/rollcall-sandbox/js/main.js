/**
 * Rollcall v1 Lab Sandbox — Main Interactive Controller
 */

import { DEST_BENCHMARKS, ROOM_WEIGHTS } from './data/tripPresets.js';
import {
  formatMoney,
  formatMoneyExact,
  computeRoomShares,
  simplifyDebts,
  buildArrivalPods,
  computeOutingPricing
} from './utils/tripMath.js';
import { tripStore } from './services/tripStore.js';

const MODULE_META = {
  overview: 'Roster & Rooms',
  payback: 'Payments & Payback',
  groceries: 'Groceries & Supplies',
  outings: 'Outing Voting',
  destinations: 'Destination Benchmarks',
  arrivals: 'Arrivals & Carpool'
};

let allTrips = tripStore.loadAll();
let activeModeId = 'beach';
let activeTab = 'overview';
let cancelOutBuffer = 0;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(msg) {
  const el = document.getElementById('rcToast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2600);
}

function getTrip() {
  return allTrips[activeModeId];
}

function saveAndRender() {
  tripStore.saveAll(allTrips);
  renderAll();
}

function renderModeBar() {
  const bar = document.getElementById('modeBar');
  bar.innerHTML = Object.values(allTrips).map(t => `
    <button type="button" class="rc-mode-btn ${t.id === activeModeId ? 'active' : ''}" data-mode="${escapeHtml(t.id)}">
      <span>${escapeHtml(t.label)}</span>
      <span class="rc-mode-tag">${escapeHtml(t.badge)}</span>
    </button>
  `).join('');
}

function renderBannerAndKpis() {
  const trip = getTrip();
  const adults = trip.roster.filter(p => !p.isKid).length;
  const kids = trip.roster.filter(p => p.isKid).length;
  const totalBodies = adults + kids;
  const shareCalc = computeRoomShares(trip, cancelOutBuffer);
  const depositTotal = shareCalc.adjustedHouseTotal * ((trip.depositPct || 50) / 100);
  const paidPeople = trip.roster.filter(p => !p.isKid && (p.paidStatus === 'Deposit Paid' || p.paidStatus === 'Balance Paid')).length;

  document.getElementById('tripBanner').innerHTML = `
    <div class="rc-trip-meta">
      <span class="rc-badge amber">${escapeHtml(trip.badge)} &bull; Anonymized Sandbox</span>
      <h2>${escapeHtml(trip.title)}</h2>
      <p class="rc-trip-sub">${escapeHtml(trip.location)} &bull; ${escapeHtml(trip.dates)} &bull; Deposit Holder: <strong>${escapeHtml(trip.depositHolder)}</strong></p>
    </div>
    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;align-items:center;">
      <button type="button" class="rc-btn primary" id="copyRsvpNudgeBtn">Copy Group RSVP Nudge</button>
    </div>
  `;

  const capWarn = trip.legalOccupancyCap > 0 && totalBodies > trip.legalOccupancyCap;
  const parkWarn = trip.drivewayCarCap > 0 && trip.carsPlanned > trip.drivewayCarCap;

  document.getElementById('kpiGrid').innerHTML = `
    <div class="rc-kpi ${capWarn ? 'warn' : ''}">
      <div class="rc-kpi-label">Headcount vs. Legal Cap</div>
      <div class="rc-kpi-val">${adults}A${kids ? ` + ${kids}K` : ''} (${totalBodies})</div>
      <div class="rc-kpi-note">${trip.legalOccupancyCap ? `House cap: ${trip.legalOccupancyCap} guests` : 'No lodging cap'}</div>
    </div>
    <div class="rc-kpi good">
      <div class="rc-kpi-label">Avg Lodging / Paying Adult</div>
      <div class="rc-kpi-val">${formatMoney(shareCalc.avgPerAdult, trip.currency)}</div>
      <div class="rc-kpi-note">${trip.weightedRooms ? 'Weighted Room Equity ON' : 'Equal flat split'}${cancelOutBuffer ? ` (+${cancelOutBuffer} drop-out sim)` : ''}</div>
    </div>
    <div class="rc-kpi">
      <div class="rc-kpi-label">Solo-Fronted Deposit (${trip.depositPct}%)</div>
      <div class="rc-kpi-val">${formatMoney(depositTotal, trip.currency)}</div>
      <div class="rc-kpi-note">${paidPeople} of ${adults} adults paid deposit/full</div>
    </div>
    <div class="rc-kpi ${parkWarn ? 'warn' : ''}">
      <div class="rc-kpi-label">Parking / Arrival Fit</div>
      <div class="rc-kpi-val">${trip.drivewayCarCap ? `${trip.carsPlanned} / ${trip.drivewayCarCap} cars` : 'Transit / Local'}</div>
      <div class="rc-kpi-note">${trip.honoreeFree ? 'Honoree Pays $0 active' : (trip.fxBufferPct ? `+${trip.fxBufferPct}% FX buffer active` : 'Kids under 5 stay free')}</div>
    </div>
  `;
}

function renderTabs() {
  const trip = getTrip();
  if (!trip.modules.includes(activeTab)) activeTab = trip.modules[0];
  document.getElementById('tabBar').innerHTML = trip.modules.map(m => `
    <button type="button" class="rc-tab ${m === activeTab ? 'active' : ''}" data-tab="${escapeHtml(m)}">
      ${escapeHtml(MODULE_META[m] || m)}
    </button>
  `).join('');
}

function renderOverviewPanel(trip) {
  const shareCalc = computeRoomShares(trip, cancelOutBuffer);
  return `
    <div class="rc-panel-head">
      <h3>Anonymized Roster &amp; Weighted Room Equity</h3>
      <span class="rc-badge teal">Click any Paid Status or Room Tier to test live math</span>
    </div>
    <div class="rc-controls-row">
      <label class="rc-toggle-label">
        <input type="checkbox" id="toggleWeightedRooms" ${trip.weightedRooms ? 'checked' : ''}>
        Enable Weighted Room Equity (Primary 1.25x &bull; Queen 1.0x &bull; Hall Bath 0.9x &bull; Bunk 0.72x)
      </label>
      <label class="rc-toggle-label">
        <input type="checkbox" id="toggleHonoreeFree" ${trip.honoreeFree ? 'checked' : ''}>
        Honoree Pays $0 (Redistribute Share)
      </label>
    </div>
    <div class="rc-table-wrap">
      <table class="rc-table">
        <thead>
          <tr>
            <th>Guest</th>
            <th>Group</th>
            <th>Origin</th>
            <th>Room Tier</th>
            <th>Lodging Share</th>
            <th>RSVP</th>
            <th>Payment Status</th>
          </tr>
        </thead>
        <tbody>
          ${trip.roster.map(p => {
            const share = shareCalc.sharesById.get(p.id) || 0;
            const statusClass = p.paidStatus === 'Balance Paid' ? 'green' : (p.paidStatus === 'Deposit Paid' ? 'teal' : (p.paidStatus === 'Waived' ? '' : 'amber'));
            return `
              <tr>
                <td><strong>${escapeHtml(p.name)}</strong> ${p.isKid ? '<span class="rc-badge">Kid</span>' : ''}</td>
                <td>${escapeHtml(p.group)}</td>
                <td>${escapeHtml(p.origin)}</td>
                <td>
                  ${p.isKid ? '<span class="rc-badge">With Parents</span>' : `
                    <select class="rc-select room-tier-select" data-pid="${escapeHtml(p.id)}">
                      ${Object.keys(ROOM_WEIGHTS).map(tier => `<option value="${escapeHtml(tier)}" ${p.roomTier === tier ? 'selected' : ''}>${escapeHtml(tier)}</option>`).join('')}
                    </select>
                  `}
                </td>
                <td><strong>${p.isKid ? 'Free' : formatMoney(share, trip.currency)}</strong></td>
                <td><span class="rc-badge ${p.rsvp === 'Confirmed' ? 'green' : 'amber'}">${escapeHtml(p.rsvp)}</span></td>
                <td>
                  ${p.isKid ? '<span class="rc-badge">Waived</span>' : `
                    <button type="button" class="rc-btn sm cycle-paid-btn" data-pid="${escapeHtml(p.id)}">
                      <span class="rc-badge ${statusClass}">${escapeHtml(p.paidStatus)}</span>
                    </button>
                  `}
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderPaybackPanel(trip) {
  const shareCalc = computeRoomShares(trip, cancelOutBuffer);
  const { transfers } = simplifyDebts(trip);
  const totalExpenses = (trip.expenses || []).reduce((s, e) => s + (Number(e.amount) || 0), 0);

  return `
    <div class="rc-panel-head">
      <h3>Solo-Fronted Payback &amp; Greedy Debt Simplification</h3>
      <span class="rc-badge green">Logged Ledger Total: ${formatMoneyExact(totalExpenses, trip.currency)}</span>
    </div>
    <div class="rc-controls-row">
      <div style="flex:1;min-width:240px;">
        <label for="cancelOutSlider" style="font-size:0.86rem;font-weight:700;display:block;margin-bottom:0.25rem;">
          Cancel-Out Risk Buffer: Simulate <strong>${cancelOutBuffer}</strong> adult drop-out${cancelOutBuffer === 1 ? '' : 's'}
        </label>
        <input type="range" id="cancelOutSlider" min="0" max="6" value="${cancelOutBuffer}" style="width:100%;max-width:320px;">
      </div>
      <div>
        <div style="font-size:0.82rem;color:#57534e;">Adjusted Avg Share / Adult</div>
        <strong style="font-size:1.15rem;">${formatMoney(shareCalc.avgPerAdult, trip.currency)}</strong>
      </div>
    </div>

    <div class="rc-grid-2">
      <div class="rc-card">
        <h4>Who Paid What (Shared Ledger)</h4>
        <div class="rc-table-wrap">
          <table class="rc-table">
            <thead><tr><th>Expense</th><th>Payer</th><th>Split</th><th>Amount</th></tr></thead>
            <tbody>
              ${trip.expenses.map(e => `
                <tr>
                  <td>${escapeHtml(e.desc)}</td>
                  <td><strong>${escapeHtml(e.payer)}</strong></td>
                  <td><span class="rc-badge">${escapeHtml(e.splitType)}</span></td>
                  <td><strong>${formatMoneyExact(e.amount, trip.currency)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        <form id="addExpenseForm" class="rc-form-inline">
          <input class="rc-input" name="desc" placeholder="New expense (e.g. Boat fuel)" required style="flex:2;min-width:140px;">
          <select class="rc-select" name="payer">
            ${trip.roster.filter(p => !p.isKid).slice(0, 12).map(p => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)}</option>`).join('')}
          </select>
          <input class="rc-input" name="amount" type="number" min="1" step="1" placeholder="Amount" required style="width:95px;">
          <button type="submit" class="rc-btn primary">Add</button>
        </form>
      </div>

      <div class="rc-card">
        <h4>Minimum-Transfer Settle-Up Plan (${transfers.length} Transfers)</h4>
        <p style="font-size:0.83rem;color:#57534e;margin-top:0;">Instead of dozens of back-and-forth payments, Greedy Debt Simplification settles every shared expense in ${transfers.length} clean transfers:</p>
        ${transfers.length ? `
          <ul style="padding-left:1.1rem;margin:0.5rem 0;display:grid;gap:0.45rem;font-size:0.88rem;">
            ${transfers.slice(0, 12).map(tr => `
              <li><strong>${escapeHtml(tr.from)}</strong> pays <strong>${escapeHtml(tr.to)}</strong> &rarr; <span class="rc-badge green">${formatMoneyExact(tr.amount, trip.currency)}</span></li>
            `).join('')}
            ${transfers.length > 12 ? `<li style="color:#78716c;">+ ${transfers.length - 12} more transfers for remaining group members.</li>` : ''}
          </ul>
        ` : '<p style="font-size:0.86rem;color:#16593d;">Everyone is settled up!</p>'}
        <button type="button" class="rc-btn" id="copyVenmoNudgeBtn" style="margin-top:0.65rem;">Copy Friendly Venmo / Zelle Reminder</button>
      </div>
    </div>
  `;
}

function renderGroceriesPanel(trip) {
  const adults = trip.roster.filter(p => !p.isKid).length;
  return `
    <div class="rc-panel-head">
      <h3>Group Groceries &amp; Shared Supplies (Auto-Scaled for ${adults} Adults)</h3>
      <span class="rc-badge teal">Claim items so nobody buys 3 sets of paper plates</span>
    </div>
    <div class="rc-table-wrap">
      <table class="rc-table">
        <thead>
          <tr><th>Item</th><th>Category</th><th>Scaled Qty</th><th>Dietary / Note</th><th>Claimed By</th><th>Status</th></tr>
        </thead>
        <tbody>
          ${trip.groceries.map(g => {
            const qty = Math.max(1, Math.ceil((g.qtyPerAdult || 0.25) * adults));
            return `
              <tr>
                <td><strong>${escapeHtml(g.item)}</strong></td>
                <td><span class="rc-badge">${escapeHtml(g.category)}</span></td>
                <td>${qty} ${escapeHtml(g.unit)}</td>
                <td>${escapeHtml(g.diet || '—')}</td>
                <td>${g.claimedBy ? `<strong>${escapeHtml(g.claimedBy)}</strong>` : '<span class="rc-badge amber">Unclaimed</span>'}</td>
                <td>
                  <button type="button" class="rc-btn sm toggle-grocery-btn" data-gid="${escapeHtml(g.id)}">
                    ${g.bought ? 'Bought ✓' : (g.claimedBy ? 'Mark Bought' : 'Claim as Person 1')}
                  </button>
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    </div>
    <form id="addGroceryForm" class="rc-form-inline">
      <input class="rc-input" name="item" placeholder="Add grocery or gear item..." required style="flex:2;min-width:180px;">
      <input class="rc-input" name="category" placeholder="Category (e.g. Drinks)" value="Shared" style="width:130px;">
      <input class="rc-input" name="diet" placeholder="Allergy / note" value="Standard" style="width:140px;">
      <button type="submit" class="rc-btn primary">Add Item</button>
    </form>
  `;
}

function renderOutingsPanel(trip) {
  return `
    <div class="rc-panel-head">
      <h3>Crowd-Sourced Outing Voting (Opt-Out Budget Protection)</h3>
      <span class="rc-badge green">Per-person cost splits strictly across Must Do + Down voters</span>
    </div>
    <div class="rc-grid-2">
      ${trip.outings.map(o => {
        const calc = computeOutingPricing(o, trip.honoreeFree);
        return `
          <article class="rc-card">
            <div style="display:flex;justify-content:space-between;gap:0.5rem;align-items:flex-start;">
              <h4>${escapeHtml(o.title)}</h4>
              <span class="rc-badge ${calc.meetsMin ? 'green' : 'amber'}">${calc.optedIn} Opted In (Min ${o.minGuests})</span>
            </div>
            <p style="font-size:0.85rem;color:#57534e;margin:0.3rem 0 0.6rem;">${escapeHtml(o.notes)}</p>
            <div style="font-size:0.86rem;display:flex;gap:0.8rem;flex-wrap:wrap;">
              <span>Est: <strong>${formatMoney(o.costPerPerson, trip.currency)}/ea</strong></span>
              <span>Live Opt-In Cost: <strong>${formatMoney(calc.livePerPerson, trip.currency)}/ea</strong></span>
              <span>Duration: ${escapeHtml(o.duration)}</span>
            </div>
            <div class="rc-vote-bar">
              <button type="button" class="rc-btn sm vote-outing-btn" data-oid="${escapeHtml(o.id)}" data-vote="must">Must Do (${o.votes.must})</button>
              <button type="button" class="rc-btn sm vote-outing-btn" data-oid="${escapeHtml(o.id)}" data-vote="down">Down (${o.votes.down})</button>
              <button type="button" class="rc-btn sm vote-outing-btn" data-oid="${escapeHtml(o.id)}" data-vote="pass">Pass (${o.votes.pass})</button>
              <button type="button" class="rc-btn sm vote-outing-btn" data-oid="${escapeHtml(o.id)}" data-vote="veto">Hard Veto (${o.votes.veto})</button>
            </div>
          </article>
        `;
      }).join('')}
    </div>
  `;
}

function renderDestinationsPanel(trip) {
  const adults = trip.roster.filter(p => !p.isKid).length;
  const tierKey = adults >= 18 ? '11-14BR' : (adults >= 13 ? '8-10BR' : (adults >= 8 ? '5-7BR' : '3-4BR'));
  return `
    <div class="rc-panel-head">
      <h3>Undecided Destination Voting &amp; Group House Benchmarks</h3>
      <span class="rc-badge amber">Auto-matched to ${tierKey} houses for ${adults} adults</span>
    </div>
    <p style="font-size:0.86rem;color:#57534e;margin-top:0;">Curated nightly market ranges (before cleaning fees/taxes) matched to your group's size so everyone votes with honest price visibility.</p>
    <div class="rc-grid-2">
      ${DEST_BENCHMARKS.map(d => {
        const [lo, hi] = d.tiers[tierKey];
        const perAdultLo = Math.round(lo / Math.max(1, adults));
        const perAdultHi = Math.round(hi / Math.max(1, adults));
        const votes = trip.destVotes?.[d.id] || 0;
        return `
          <article class="rc-card">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
              <h4>${escapeHtml(d.name)}</h4>
              <span class="rc-badge teal">${votes} votes</span>
            </div>
            <p style="font-size:0.82rem;color:#57534e;margin:0.2rem 0;">${escapeHtml(d.region)} &bull; Airport: ${escapeHtml(d.airport)}</p>
            <div style="margin:0.55rem 0;font-size:0.88rem;">
              <strong>${tierKey} Est:</strong> $${lo.toLocaleString()}–$${hi.toLocaleString()}/night
              <span style="color:#16593d;font-weight:700;"> (~$${perAdultLo}–$${perAdultHi}/adult/nt)</span>
            </div>
            <p style="font-size:0.8rem;color:#57534e;margin:0 0 0.65rem;">${escapeHtml(d.note)}</p>
            <button type="button" class="rc-btn sm vote-dest-btn" data-did="${escapeHtml(d.id)}">+1 Ranked Vote</button>
          </article>
        `;
      }).join('')}
    </div>
  `;
}

function renderArrivalsPanel(trip) {
  const pods = buildArrivalPods(trip.roster);
  return `
    <div class="rc-panel-head">
      <h3>Arrival Radar &amp; Stranger-Friendly Carpool Overlap Pods</h3>
      <span class="rc-badge teal">${pods.length} active airport pod${pods.length === 1 ? '' : 's'} detected</span>
    </div>
    ${pods.length ? `
      <div class="rc-grid-2" style="margin-bottom:1.1rem;">
        ${pods.map(pod => `
          <div class="rc-card">
            <h4>Airport Overlap Pod: ${escapeHtml(pod.airport)} (${pod.count} Flyers)</h4>
            <p style="font-size:0.84rem;color:#57534e;margin:0.25rem 0 0.5rem;">${escapeHtml(pod.matchHint)}</p>
            <ul style="margin:0;padding-left:1.1rem;font-size:0.84rem;display:grid;gap:0.25rem;">
              ${pod.people.map(p => `<li><strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.origin)}) — ${escapeHtml(p.arrivalTime)} &bull; ${escapeHtml(p.mode)}</li>`).join('')}
            </ul>
          </div>
        `).join('')}
      </div>
    ` : ''}
    <div class="rc-table-wrap">
      <table class="rc-table">
        <thead><tr><th>Guest</th><th>Origin</th><th>Mode</th><th>Airport</th><th>Arrival Window</th><th>Open Seats</th><th>Contact Opt-In</th></tr></thead>
        <tbody>
          ${trip.roster.filter(p => !p.isKid).map(p => `
            <tr>
              <td><strong>${escapeHtml(p.name)}</strong></td>
              <td>${escapeHtml(p.origin)}</td>
              <td>${escapeHtml(p.mode)}</td>
              <td>${escapeHtml(p.airport)}</td>
              <td>${escapeHtml(p.arrivalTime)}</td>
              <td>${p.openSeats > 0 ? `<span class="rc-badge green">${p.openSeats} open</span>` : '0'}</td>
              <td style="font-size:0.8rem;color:#57534e;">${escapeHtml(p.contact || 'Opt-in hidden')}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;
}

function renderActiveModule() {
  const trip = getTrip();
  const container = document.getElementById('moduleContainer');
  if (activeTab === 'overview') container.innerHTML = renderOverviewPanel(trip);
  else if (activeTab === 'payback') container.innerHTML = renderPaybackPanel(trip);
  else if (activeTab === 'groceries') container.innerHTML = renderGroceriesPanel(trip);
  else if (activeTab === 'outings') container.innerHTML = renderOutingsPanel(trip);
  else if (activeTab === 'destinations') container.innerHTML = renderDestinationsPanel(trip);
  else if (activeTab === 'arrivals') container.innerHTML = renderArrivalsPanel(trip);
}

function renderAll() {
  renderModeBar();
  renderBannerAndKpis();
  renderTabs();
  renderActiveModule();
}

function bindEvents() {
  document.getElementById('modeBar').addEventListener('click', (e) => {
    const btn = e.target.closest('.rc-mode-btn');
    if (!btn) return;
    activeModeId = btn.dataset.mode;
    cancelOutBuffer = 0;
    activeTab = getTrip().modules[0];
    renderAll();
  });

  document.getElementById('tabBar').addEventListener('click', (e) => {
    const btn = e.target.closest('.rc-tab');
    if (!btn) return;
    activeTab = btn.dataset.tab;
    renderAll();
  });

  document.getElementById('tripBanner').addEventListener('click', async (e) => {
    if (e.target.id === 'copyRsvpNudgeBtn') {
      const trip = getTrip();
      const pending = trip.roster.filter(p => !p.isKid && p.rsvp !== 'Confirmed').map(p => p.name);
      const msg = pending.length
        ? `Hey crew! Quick check-in for ${trip.title} (${trip.dates}): still waiting on final RSVP & arrival windows from ${pending.join(', ')}. Drop your flight/carpool details so we can lock rooms!`
        : `All adults are confirmed for ${trip.title} (${trip.dates})! Next step: claim a grocery item and double-check your arrival window.`;
      try { await navigator.clipboard.writeText(msg); } catch { /* ignore */ }
      showToast('Copied RSVP group-chat nudge!');
    }
  });

  const mod = document.getElementById('moduleContainer');
  mod.addEventListener('change', (e) => {
    const trip = getTrip();
    if (e.target.id === 'toggleWeightedRooms') {
      trip.weightedRooms = e.target.checked;
      saveAndRender();
    } else if (e.target.id === 'toggleHonoreeFree') {
      trip.honoreeFree = e.target.checked;
      saveAndRender();
    } else if (e.target.classList.contains('room-tier-select')) {
      const person = trip.roster.find(p => p.id === e.target.dataset.pid);
      if (person) {
        person.roomTier = e.target.value;
        saveAndRender();
      }
    }
  });

  mod.addEventListener('input', (e) => {
    if (e.target.id === 'cancelOutSlider') {
      cancelOutBuffer = Number(e.target.value) || 0;
      renderBannerAndKpis();
      renderActiveModule();
    }
  });

  mod.addEventListener('click', async (e) => {
    const trip = getTrip();
    const cycleBtn = e.target.closest('.cycle-paid-btn');
    if (cycleBtn) {
      const person = trip.roster.find(p => p.id === cycleBtn.dataset.pid);
      if (person) {
        const order = ['Committed', 'Deposit Paid', 'Balance Paid', 'Waived'];
        person.paidStatus = order[(order.indexOf(person.paidStatus) + 1) % order.length];
        saveAndRender();
      }
      return;
    }

    const grocBtn = e.target.closest('.toggle-grocery-btn');
    if (grocBtn) {
      const g = trip.groceries.find(x => x.id === grocBtn.dataset.gid);
      if (g) {
        if (!g.claimedBy) { g.claimedBy = 'Person 1'; }
        else { g.bought = !g.bought; }
        saveAndRender();
      }
      return;
    }

    const voteBtn = e.target.closest('.vote-outing-btn');
    if (voteBtn) {
      const o = trip.outings.find(x => x.id === voteBtn.dataset.oid);
      if (o) {
        o.votes[voteBtn.dataset.vote] = (o.votes[voteBtn.dataset.vote] || 0) + 1;
        saveAndRender();
        showToast(`Logged "${voteBtn.dataset.vote}" vote on ${o.title}`);
      }
      return;
    }

    const destBtn = e.target.closest('.vote-dest-btn');
    if (destBtn) {
      trip.destVotes = trip.destVotes || {};
      trip.destVotes[destBtn.dataset.did] = (trip.destVotes[destBtn.dataset.did] || 0) + 1;
      saveAndRender();
      showToast('Added ranked vote!');
      return;
    }

    if (e.target.id === 'copyVenmoNudgeBtn') {
      const shareCalc = computeRoomShares(trip, cancelOutBuffer);
      const depositAmt = Math.round(shareCalc.avgPerAdult * ((trip.depositPct || 50) / 100));
      const msg = `Hey! House deposit for ${trip.title} is live. Your ${trip.depositPct}% deposit share is ~${formatMoney(depositAmt, trip.currency)} to ${trip.depositHolder} via Venmo/Zelle whenever you have a minute. Thanks!`;
      try { await navigator.clipboard.writeText(msg); } catch { /* ignore */ }
      showToast('Copied Venmo/Zelle deposit nudge!');
    }
  });

  mod.addEventListener('submit', (e) => {
    const trip = getTrip();
    if (e.target.id === 'addExpenseForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      trip.expenses.push({
        id: `e_${Date.now()}`,
        desc: String(fd.get('desc') || '').trim(),
        payer: String(fd.get('payer') || 'Person 1'),
        amount: Number(fd.get('amount')) || 0,
        splitType: 'Adults Only',
        category: 'Custom'
      });
      saveAndRender();
      showToast('Expense added to ledger!');
    } else if (e.target.id === 'addGroceryForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      trip.groceries.push({
        id: `g_${Date.now()}`,
        item: String(fd.get('item') || '').trim(),
        category: String(fd.get('category') || 'Shared').trim(),
        qtyPerAdult: 0.25,
        unit: 'units',
        claimedBy: '',
        bought: false,
        diet: String(fd.get('diet') || 'Standard').trim()
      });
      saveAndRender();
      showToast('Added to grocery list!');
    }
  });

  const modal = document.getElementById('adapterModal');
  document.getElementById('openAdapterModalBtn').addEventListener('click', () => {
    document.getElementById('adapterJsonPreview').textContent = JSON.stringify(getTrip(), null, 2);
    modal.classList.add('open');
  });
  document.getElementById('closeAdapterModalBtn').addEventListener('click', () => modal.classList.remove('open'));
  modal.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

  document.getElementById('copyJsonBtn').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(JSON.stringify(getTrip(), null, 2)); } catch { /* ignore */ }
    showToast('Copied active trip JSON!');
  });
  document.getElementById('downloadJsonBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(getTrip(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `rollcall-sandbox-${activeModeId}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  document.getElementById('resetSandboxBtn').addEventListener('click', () => {
    allTrips = tripStore.resetAll();
    cancelOutBuffer = 0;
    renderAll();
    showToast('Sandbox reset to clean anonymized defaults!');
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (new URLSearchParams(window.location.search).get('embed') === 'true') {
    document.body.classList.add('is-embedded');
  }
  bindEvents();
  renderAll();
});
