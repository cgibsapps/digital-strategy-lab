/**
 * Rollcall Live (v2) — Main Application Controller
 */

import {
  MODULE_CATALOG,
  DEST_BENCHMARKS,
  ROOM_WEIGHTS,
  TRIP_SUGGESTIONS,
  instantiateTripFromSuggestion
} from './data/presets.js';
import {
  escapeHtml,
  formatMoney,
  formatMoneyExact,
  computeActualTotals,
  computeRoomShares,
  simplifyDebts,
  buildArrivalPods,
  computeOutingPricing,
  parseRosterPaste
} from './utils/tripMath.js';
import { storageService } from './services/storageAdapter.js';

const TUTORIAL_KEY = 'cgibsonlab_rollcall_live_tutorial_seen_v2';

const TUTORIAL_STEPS = [
  {
    title: 'Welcome to Rollcall Live — Zero-Login Group Trip Planning',
    body: 'Stop chasing RSVPs, grocery lists, airport pickups, and house deposits across 4 different apps. Pick from 10 ready-made trip templates—or build a custom trip—and your dashboard adapts automatically.'
  },
  {
    title: 'Unguessable Link + Two Simple PINs (No Accounts Ever)',
    body: 'Creating a trip automatically generates a random unguessable URL (you never need to pick or risk a guessable slug). Set a 6-digit Host PIN once for full admin powers, plus a 4-digit Guest PIN you can text to friends—and change anytime.'
  },
  {
    title: 'Replace "Person 1" in Seconds with Bulk Roster Paste',
    body: 'Every starter blueprint uses clean anonymized placeholders (Person 1, Kid 1). Click any name inline to edit—or use Paste Your Roster with our exact template format to load your entire real group in one paste.'
  },
  {
    title: 'Log Actual Costs & Protect Opt-Out Budgets',
    body: 'Enter real lodging prices, cleaning fees, taxes, deposits, and itemized trip costs in Trip Details & Actual Costs. Outing voting splits activity prices strictly across people who opt in, and Weighted Room Equity keeps big-house shares fair.'
  },
  {
    title: 'Private Host Notes vs. Shared Group Notes + Addable Modules',
    body: 'Need to track something custom? Add or remove modules anytime, or drop anything into General Notes marked 🔒 Private Host Only (hidden from Guest PIN sessions) or 🌍 Shared with Guests.'
  }
];

const state = {
  view: 'launcher', // 'launcher' | 'pin_gate' | 'dashboard'
  tripId: null,
  tripData: null,
  role: 'host', // 'host' | 'guest'
  guestName: 'Host',
  activeTab: 'details',
  cancelOutBuffer: 0,
  pendingTripDraft: null,
  tutorialStep: 0
};

function showToast(msg) {
  const el = document.getElementById('rc2Toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.remove('show'), 2800);
}

function updateBackendBadge() {
  const el = document.getElementById('backendStatusBadge');
  if (!el) return;
  if (storageService.backendMode === 'checking') {
    el.className = 'rc2-badge';
    el.textContent = 'Checking Cloud Sync…';
    el.title = 'Checking Cloudflare D1 connection...';
  } else if (storageService.backendMode === 'cloud_d1') {
    el.className = 'rc2-badge green';
    el.textContent = 'Live Cloud Sync (Cloudflare D1)';
    el.title = storageService.backendReason || 'Connected to Cloudflare D1';
  } else if (storageService.backendMode === 'schema_missing') {
    el.className = 'rc2-badge amber';
    el.textContent = 'D1 Bound — Run Schema SQL';
    el.title = storageService.backendReason || 'Run docs/rollcall-d1-schema.sql in Cloudflare D1 Console';
  } else {
    el.className = 'rc2-badge teal';
    el.textContent = 'Local Mode (D1-Ready)';
    el.title = storageService.backendReason || 'Using browser localStorage';
  }
}

function getShareUrl(pureApp = true) {
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('trip', state.tripId);
  if (pureApp) url.searchParams.set('app', 'true');
  return url.toString();
}

async function persistTrip() {
  if (!state.tripId || !state.tripData) return;
  await storageService.saveTrip(state.tripId, state.tripData, state.role);
  updateBackendBadge();
}

// ============================================================================
// TUTORIAL MODAL
// ============================================================================
function renderTutorial() {
  const step = TUTORIAL_STEPS[state.tutorialStep];
  document.getElementById('tutorialStepTag').textContent = `Step ${state.tutorialStep + 1} of ${TUTORIAL_STEPS.length}`;
  document.getElementById('tutorialTitle').textContent = step.title;
  document.getElementById('tutorialBody').textContent = step.body;
  document.getElementById('tutorialDots').innerHTML = TUTORIAL_STEPS.map((_, i) =>
    `<span class="rc2-step-dot ${i <= state.tutorialStep ? 'active' : ''}"></span>`
  ).join('');
  document.getElementById('prevTutorialBtn').style.visibility = state.tutorialStep === 0 ? 'hidden' : 'visible';
  document.getElementById('nextTutorialBtn').textContent = state.tutorialStep === TUTORIAL_STEPS.length - 1 ? 'Start Planning' : 'Next';
}

function openTutorial() {
  state.tutorialStep = 0;
  renderTutorial();
  document.getElementById('tutorialModal').classList.add('open');
}

function closeTutorial() {
  document.getElementById('tutorialModal').classList.remove('open');
  try { localStorage.setItem(TUTORIAL_KEY, '1'); } catch { /* ignore */ }
}

// ============================================================================
// LAUNCHER VIEW (10 Suggestions + Custom Trip Builder + Saved Trips)
// ============================================================================
function renderLauncher() {
  const savedTrips = storageService.listLocalTrips();
  const root = document.getElementById('appRoot');

  root.innerHTML = `
    ${savedTrips.length ? `
      <section class="rc2-card" style="margin-bottom:1.15rem;">
        <div class="rc2-head-row" style="margin-bottom:0.65rem;">
          <h3>Your Trips on This Device</h3>
          <span class="rc2-badge teal">${savedTrips.length} saved</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.55rem;">
          ${savedTrips.map(t => `
            <button type="button" class="rc2-btn open-saved-trip-btn" data-tid="${escapeHtml(t.tripId)}">
              <strong>${escapeHtml(t.title)}</strong> <span style="color:#78716c;font-weight:500;">(${escapeHtml(t.location || t.tripId.slice(0, 10))})</span>
            </button>
          `).join('')}
        </div>
      </section>
    ` : ''}

    <div class="rc2-sandbox-callout">
      <div>
        <strong>Aren&rsquo;t ready to make a trip yet? Want to test things out first?</strong>
        <p>Play with 6 pre-filled sample trips (beach house, flights, international, bach weekend) in the zero-setup sandbox before creating a real trip.</p>
      </div>
      <a href="/projects/rollcall-sandbox/" class="rc2-sandbox-link">Open v1 Lab Sandbox &rarr;</a>
    </div>

    <section class="rc2-card" style="margin-bottom:1.15rem;">
      <div class="rc2-head-row">
        <div>
          <span class="rc2-badge amber">Step 1 &bull; Pick a Blueprint</span>
          <h2 style="margin-top:0.25rem;">10 Trip &amp; Hosting Suggestions</h2>
        </div>
        <a href="#customTripCard" class="rc2-btn primary">Or Build Custom Trip &darr;</a>
      </div>
      <p style="font-size:0.9rem;color:#57534e;margin-top:0;">
        Select any scenario below to launch a pre-configured Host Dashboard with anonymized starter spots (<code>Person 1</code>, <code>Kid 1</code>) and the right modules switched on. You can add or remove modules and paste your real names right after.
      </p>
      <div class="rc2-grid-suggestions">
        ${TRIP_SUGGESTIONS.map(s => `
          <button type="button" class="rc2-preset-card pick-suggestion-btn" data-sid="${escapeHtml(s.id)}">
            <div>
              <span class="rc2-badge">${escapeHtml(s.tag)}</span>
              <h4>${escapeHtml(s.title)}</h4>
              <p>${escapeHtml(s.subtitle)}</p>
            </div>
            <div style="display:flex;justify-content:space-between;align-items:center;font-size:0.78rem;color:#78716c;margin-top:0.4rem;">
              <span>${s.adults}A${s.kids ? ` + ${s.kids}K` : ''} &bull; ${s.modules.length} modules</span>
              <strong style="color:#b45309;">Use Blueprint &rarr;</strong>
            </div>
          </button>
        `).join('')}
      </div>
    </section>

    <section class="rc2-card" id="customTripCard">
      <div class="rc2-head-row">
        <div>
          <span class="rc2-badge teal">Custom Trip Builder</span>
          <h2 style="margin-top:0.25rem;">Build Your Own Trip From Scratch</h2>
        </div>
      </div>
      <p style="font-size:0.88rem;color:#57534e;margin-top:0;">
        Describe your event and check what applies—Rollcall will automatically wire the right modules and math rules into your dashboard.
      </p>
      <form id="customTripForm">
        <div class="rc2-form-grid">
          <div class="rc2-field">
            <label for="ctTitle">Trip or Event Name</label>
            <input id="ctTitle" name="title" class="rc2-input" placeholder="e.g. Labor Day Lake House" required>
          </div>
          <div class="rc2-field">
            <label for="ctLocation">Destination (or "Undecided")</label>
            <input id="ctLocation" name="location" class="rc2-input" placeholder="e.g. Outer Banks, NC" value="Undecided">
          </div>
          <div class="rc2-field">
            <label for="ctDates">Dates</label>
            <input id="ctDates" name="dates" class="rc2-input" placeholder="e.g. Sep 4–7, 2026" required>
          </div>
          <div class="rc2-field">
            <label for="ctAdults">Adults Count</label>
            <input id="ctAdults" name="adults" type="number" min="2" max="60" value="12" class="rc2-input">
          </div>
          <div class="rc2-field">
            <label for="ctKids">Kids Count</label>
            <input id="ctKids" name="kids" type="number" min="0" max="30" value="0" class="rc2-input">
          </div>
          <div class="rc2-field">
            <label for="ctLodging">Estimated Lodging Total ($ / €)</label>
            <input id="ctLodging" name="lodgingBase" type="number" min="0" step="50" value="3600" class="rc2-input">
          </div>
        </div>

        <div class="rc2-checks">
          <label class="rc2-check-item"><input type="checkbox" name="optFlying" checked> <span><strong>Flying / Carpool Needed</strong><br><small>Adds Arrival Radar &amp; Overlap Pods</small></span></label>
          <label class="rc2-check-item"><input type="checkbox" name="optUndecided" checked> <span><strong>Location Not Final Yet</strong><br><small>Adds Destination Benchmarks &amp; Voting</small></span></label>
          <label class="rc2-check-item"><input type="checkbox" name="optGroceries" checked> <span><strong>Shared Groceries &amp; Gear</strong><br><small>Adds Auto-Scaled Claimable Grocery List</small></span></label>
          <label class="rc2-check-item"><input type="checkbox" name="optOutings" checked> <span><strong>Group Outings &amp; Voting</strong><br><small>Adds Opt-Out Safe Event Poll</small></span></label>
          <label class="rc2-check-item"><input type="checkbox" name="optWeighted" checked> <span><strong>Weighted Room Equity</strong><br><small>Prices en-suite kings above bunk rooms</small></span></label>
          <label class="rc2-check-item"><input type="checkbox" name="optHonoree"> <span><strong>Honoree Pays $0</strong><br><small>Auto-splits honoree share (Bach/Bday)</small></span></label>
          <label class="rc2-check-item"><input type="checkbox" name="optIntl"> <span><strong>International Trip (EUR + 3% FX)</strong><br><small>Switches currency &amp; adds FX buffer</small></span></label>
          <label class="rc2-check-item"><input type="checkbox" name="optOps" checked> <span><strong>House Ops &amp; Printable Sheet</strong><br><small>Wi-Fi, door code, checkout chores</small></span></label>
        </div>

        <div class="rc2-field" style="margin-bottom:0.9rem;">
          <label for="ctNotes">Initial Trip Context or Host Notes (Optional)</label>
          <textarea id="ctNotes" name="initNotes" class="rc2-textarea" placeholder="Paste rough goals, budget ceiling, house links, or dietary notes here..."></textarea>
        </div>

        <button type="submit" class="rc2-btn primary">Continue to PIN Setup &amp; Build Dashboard &rarr;</button>
      </form>
    </section>
  `;
}

// ============================================================================
// PIN GATE VIEW (When opening a shared ?trip=rc_... URL without an active session)
// ============================================================================
function renderPinGate() {
  const root = document.getElementById('appRoot');
  const title = state.tripData?.title || 'Protected Group Trip';
  const loc = state.tripData?.location || '';
  const dates = state.tripData?.dates || '';
  const rosterNames = (state.tripData?.roster || []).filter(p => !p.isKid).map(p => p.name);

  root.innerHTML = `
    <section class="rc2-card" style="max-width:540px;margin:1rem auto;">
      <span class="rc2-badge ink">Zero-Login PIN Access</span>
      <h2 style="font-family:'Fraunces',Georgia,serif;margin:0.45rem 0 0.2rem;">${escapeHtml(title)}</h2>
      <p style="margin:0 0 1rem;color:#57534e;font-size:0.9rem;">${escapeHtml(loc)}${dates ? ` &bull; ${escapeHtml(dates)}` : ''}</p>
      <p style="font-size:0.86rem;color:#44403c;background:#faf8f5;padding:0.75rem 0.9rem;border-radius:10px;border:1px solid #e7e1d6;">
        Enter the <strong>4-digit Guest PIN</strong> your host shared to vote on outings, claim groceries, log your arrival, and view shared notes—or enter the <strong>6-digit Host PIN</strong> for full host controls.
      </p>
      <form id="pinGateForm" style="display:grid;gap:0.85rem;margin-top:1rem;">
        <div class="rc2-field">
          <label for="gateGuestName">Your Name (for claiming groceries / logging rides)</label>
          <input id="gateGuestName" name="guestName" list="rosterDatalist" class="rc2-input" placeholder="Pick or type your name">
          <datalist id="rosterDatalist">
            ${rosterNames.map(n => `<option value="${escapeHtml(n)}"></option>`).join('')}
          </datalist>
        </div>
        <div class="rc2-field">
          <label for="gatePinInput">4-Digit Guest PIN or 6-Digit Host PIN</label>
          <input id="gatePinInput" name="pin" class="rc2-input" type="password" inputmode="numeric" maxlength="6" placeholder="•••• or ••••••" required>
        </div>
        <div id="gateError" style="color:#991b1b;font-size:0.84rem;font-weight:600;display:none;"></div>
        <button type="submit" class="rc2-btn primary">Unlock Trip Dashboard</button>
      </form>
    </section>
  `;
}

// ============================================================================
// DASHBOARD VIEW (All 9 Adaptive Modules)
// ============================================================================
function renderDashboard() {
  const t = state.tripData;
  const isHost = state.role === 'host';
  const adults = (t.roster || []).filter(p => !p.isKid).length;
  const kids = (t.roster || []).filter(p => p.isKid).length;
  const totals = computeActualTotals(t);
  const shares = computeRoomShares(t, state.cancelOutBuffer);

  if (!t.activeModules.includes(state.activeTab)) {
    state.activeTab = t.activeModules[0] || 'details';
  }

  const root = document.getElementById('appRoot');
  root.innerHTML = `
    <section class="rc2-card">
      <div class="rc2-head-row" style="margin-bottom:0.5rem;">
        <div>
          <div style="display:flex;gap:0.4rem;flex-wrap:wrap;align-items:center;margin-bottom:0.25rem;">
            <span class="rc2-badge ${isHost ? 'ink' : 'green'}">${isHost ? 'Host Mode (6-Digit PIN)' : `Guest Mode (${escapeHtml(state.guestName)})`}</span>
            <span class="rc2-badge">Trip ID: ${escapeHtml(state.tripId)}</span>
          </div>
          <h2 style="font-size:1.55rem;">${escapeHtml(t.title)}</h2>
          <p style="margin:0.15rem 0 0;color:#57534e;font-size:0.9rem;">${escapeHtml(t.location)} &bull; ${escapeHtml(t.dates)}</p>
        </div>
        <div class="rc2-no-print" style="display:flex;gap:0.45rem;flex-wrap:wrap;">
          ${isHost ? `<button type="button" id="openModulesBtn" class="rc2-btn">+ / &minus; Modules (${t.activeModules.length}/9)</button>` : ''}
          <button type="button" id="openSharePinBtn" class="rc2-btn primary">Share Link &amp; PIN Gate</button>
          <button type="button" id="lockSessionBtn" class="rc2-btn sm">Switch Role / Lock</button>
        </div>
      </div>
    </section>

    <section class="rc2-kpi-grid">
      <div class="rc2-kpi">
        <div class="rc2-kpi-label">Actual Total Trip Cost</div>
        <div class="rc2-kpi-val">${formatMoney(totals.grandTotal, t.currency)}</div>
        <div class="rc2-kpi-note">Lodging ${formatMoney(totals.lodgingTotal, t.currency)} + Extras ${formatMoney(totals.extraCostsTotal, t.currency)}</div>
      </div>
      <div class="rc2-kpi">
        <div class="rc2-kpi-label">Avg Lodging / Paying Adult</div>
        <div class="rc2-kpi-val" style="color:#16593d;">${formatMoney(shares.avgPerAdult, t.currency)}</div>
        <div class="rc2-kpi-note">${t.weightedRooms ? 'Weighted Room Equity ON' : 'Equal split'}${t.honoreeFree ? ' • Honoree $0' : ''}</div>
      </div>
      <div class="rc2-kpi">
        <div class="rc2-kpi-label">Headcount vs. Legal Cap</div>
        <div class="rc2-kpi-val">${adults}A${kids ? ` + ${kids}K` : ''} (${adults + kids})</div>
        <div class="rc2-kpi-note">Max occupancy: ${t.legalOccupancyCap} &bull; Cars: ${t.carsPlanned}/${t.drivewayCarCap || '∞'}</div>
      </div>
      <div class="rc2-kpi">
        <div class="rc2-kpi-label">Deposit Due (${t.depositPct}%)</div>
        <div class="rc2-kpi-val">${formatMoney(totals.depositTotal, t.currency)}</div>
        <div class="rc2-kpi-note">Holder: ${escapeHtml(t.depositHolder)} &bull; Due ${escapeHtml(t.depositDueDate || 'TBD')}</div>
      </div>
    </section>

    <nav class="rc2-tabs rc2-no-print" id="dashTabs">
      ${t.activeModules.map(mid => {
        const meta = MODULE_CATALOG.find(m => m.id === mid);
        return `<button type="button" class="rc2-tab ${mid === state.activeTab ? 'active' : ''}" data-tab="${escapeHtml(mid)}">${escapeHtml(meta ? meta.short : mid)}</button>`;
      }).join('')}
    </nav>

    <section class="rc2-panel" id="dashPanel"></section>
  `;

  renderActiveDashModule();
}

function renderActiveDashModule() {
  const t = state.tripData;
  const isHost = state.role === 'host';
  const panel = document.getElementById('dashPanel');
  if (!panel) return;

  if (state.activeTab === 'details') {
    const totals = computeActualTotals(t);
    const adults = Math.max(1, (t.roster || []).filter(p => !p.isKid).length);
    panel.innerHTML = `
      <div class="rc2-head-row">
        <h3>Trip Details &amp; Actual Costs</h3>
        <span class="rc2-badge ${isHost ? 'amber' : 'teal'}">${isHost ? 'Host Editable — Auto-Saves' : 'Read-Only Guest Summary'}</span>
      </div>

      <form id="tripDetailsForm" class="rc2-subcard" style="margin-bottom:1.1rem;">
        <div class="rc2-form-grid">
          <div class="rc2-field"><label>Trip Title</label><input name="title" class="rc2-input" value="${escapeHtml(t.title)}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Location</label><input name="location" class="rc2-input" value="${escapeHtml(t.location)}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Dates</label><input name="dates" class="rc2-input" value="${escapeHtml(t.dates)}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Base Lodging Cost (${t.currency})</label><input name="lodgingBase" type="number" min="0" step="10" class="rc2-input" value="${t.lodgingBase || 0}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Cleaning / Service Fees</label><input name="cleaningFee" type="number" min="0" step="10" class="rc2-input" value="${t.cleaningFee || 0}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Taxes &amp; Resort Fees</label><input name="taxesFees" type="number" min="0" step="10" class="rc2-input" value="${t.taxesFees || 0}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Deposit %</label><input name="depositPct" type="number" min="0" max="100" class="rc2-input" value="${t.depositPct || 50}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Deposit Due Date</label><input name="depositDueDate" type="date" class="rc2-input" value="${escapeHtml(t.depositDueDate || '')}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Deposit Holder</label><input name="depositHolder" class="rc2-input" value="${escapeHtml(t.depositHolder || '')}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Legal Occupancy Cap</label><input name="legalOccupancyCap" type="number" min="1" class="rc2-input" value="${t.legalOccupancyCap || 12}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Driveway Car Cap</label><input name="drivewayCarCap" type="number" min="0" class="rc2-input" value="${t.drivewayCarCap || 0}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Planned Cars</label><input name="carsPlanned" type="number" min="0" class="rc2-input" value="${t.carsPlanned || 0}" ${isHost ? '' : 'disabled'}></div>
        </div>
        ${isHost ? `<div style="margin-top:0.85rem;"><button type="submit" class="rc2-btn primary">Save Trip Details &amp; Recalculate</button></div>` : ''}
      </form>

      <div class="rc2-head-row" style="margin-bottom:0.65rem;">
        <h3>Itemized Additional Actual Costs</h3>
        <span class="rc2-badge green">Grand Total / Adult: ~${formatMoney(totals.grandTotal / adults, t.currency)}</span>
      </div>
      <div class="rc2-table-wrap">
        <table class="rc2-table">
          <thead><tr><th>Cost Item</th><th>Category</th><th>Paid By</th><th>Split Rule</th><th>Amount</th>${isHost ? '<th></th>' : ''}</tr></thead>
          <tbody>
            ${(t.extraCosts || []).map(c => `
              <tr>
                <td><strong>${escapeHtml(c.label)}</strong></td>
                <td><span class="rc2-badge">${escapeHtml(c.category)}</span></td>
                <td>${escapeHtml(c.payer)}</td>
                <td>${escapeHtml(c.splitType)}</td>
                <td><strong>${formatMoneyExact(c.amount, t.currency)}</strong></td>
                ${isHost ? `<td><button type="button" class="rc2-btn sm danger del-cost-btn" data-cid="${escapeHtml(c.id)}">Remove</button></td>` : ''}
              </tr>
            `).join('') || '<tr><td colspan="6" style="color:#78716c;">No additional costs logged yet.</td></tr>'}
          </tbody>
        </table>
      </div>
      ${isHost ? `
        <form id="addActualCostForm" style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.85rem;">
          <input name="label" class="rc2-input" placeholder="Cost item (e.g. Boat rental, Van, Groceries)" required style="flex:2;min-width:190px;">
          <input name="category" class="rc2-input" placeholder="Category" value="Logistics" style="width:125px;">
          <input name="payer" class="rc2-input" placeholder="Paid by" value="${escapeHtml(t.depositHolder || 'Person 1')}" style="width:125px;">
          <select name="splitType" class="rc2-select" style="width:140px;">
            <option>Adults Only</option><option>Parents Only</option><option>Travelers Only</option>
          </select>
          <input name="amount" type="number" min="1" step="0.01" class="rc2-input" placeholder="Amount" required style="width:110px;">
          <button type="submit" class="rc2-btn primary">Add Actual Cost</button>
        </form>
      ` : ''}
    `;
  } else if (state.activeTab === 'roster') {
    const shares = computeRoomShares(t, state.cancelOutBuffer);
    panel.innerHTML = `
      <div class="rc2-head-row">
        <h3>Roster &amp; Weighted Room Equity</h3>
        ${isHost ? `
          <div style="display:flex;gap:0.45rem;flex-wrap:wrap;">
            <button type="button" id="openPasteRosterBtn" class="rc2-btn primary">Paste Your Roster (Bulk Import)</button>
            <button type="button" id="addSinglePersonBtn" class="rc2-btn">+ Add Person</button>
          </div>
        ` : '<span class="rc2-badge teal">Click RSVP to confirm your spot</span>'}
      </div>

      ${isHost ? `
        <div class="rc2-subcard" style="display:flex;flex-wrap:wrap;gap:1rem;margin-bottom:0.9rem;">
          <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.85rem;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="v2WeightedToggle" ${t.weightedRooms ? 'checked' : ''}> Weighted Room Equity (Primary 1.25x &bull; Queen 1.0x &bull; Hall 0.9x &bull; Bunk 0.72x)
          </label>
          <label style="display:inline-flex;align-items:center;gap:0.4rem;font-size:0.85rem;font-weight:700;cursor:pointer;">
            <input type="checkbox" id="v2HonoreeToggle" ${t.honoreeFree ? 'checked' : ''}> Honoree Pays $0
          </label>
        </div>
      ` : ''}

      <div class="rc2-table-wrap">
        <table class="rc2-table">
          <thead><tr><th>Name (Editable)</th><th>Group</th><th>Origin</th><th>Room Tier</th><th>Lodging Share</th><th>RSVP</th><th>Pay Status</th></tr></thead>
          <tbody>
            ${(t.roster || []).map(p => {
              const share = shares.sharesById.get(p.id) || 0;
              return `
                <tr>
                  <td>
                    ${isHost
                      ? `<input class="rc2-input inline-name-input" data-pid="${escapeHtml(p.id)}" value="${escapeHtml(p.name)}" style="min-width:130px;padding:0.32rem 0.5rem;">`
                      : `<strong>${escapeHtml(p.name)}</strong>`}
                    ${p.isKid ? '<span class="rc2-badge">Kid</span>' : ''}
                  </td>
                  <td>
                    ${isHost
                      ? `<input class="rc2-input inline-group-input" data-pid="${escapeHtml(p.id)}" value="${escapeHtml(p.group)}" style="min-width:95px;padding:0.32rem 0.5rem;">`
                      : escapeHtml(p.group)}
                  </td>
                  <td>${escapeHtml(p.origin)}</td>
                  <td>
                    ${p.isKid ? '<span class="rc2-badge">With Parents</span>' : (isHost ? `
                      <select class="rc2-select v2-room-select" data-pid="${escapeHtml(p.id)}" style="min-width:135px;padding:0.32rem 0.45rem;">
                        ${Object.keys(ROOM_WEIGHTS).map(tier => `<option value="${escapeHtml(tier)}" ${p.roomTier === tier ? 'selected' : ''}>${escapeHtml(tier)}</option>`).join('')}
                      </select>
                    ` : escapeHtml(p.roomTier))}
                  </td>
                  <td><strong>${p.isKid ? 'Free' : formatMoney(share, t.currency)}</strong></td>
                  <td>
                    <button type="button" class="rc2-btn sm cycle-rsvp-btn" data-pid="${escapeHtml(p.id)}">${escapeHtml(p.rsvp)}</button>
                  </td>
                  <td>
                    ${p.isKid ? '<span class="rc2-badge">Waived</span>' : (isHost
                      ? `<button type="button" class="rc2-btn sm cycle-paid-btn" data-pid="${escapeHtml(p.id)}">${escapeHtml(p.paidStatus)}</button>`
                      : `<span class="rc2-badge">${escapeHtml(p.paidStatus)}</span>`)}
                  </td>
                </tr>
              `;
            }).join('')}
          </tbody>
        </table>
      </div>
    `;
  } else if (state.activeTab === 'payments') {
    const shares = computeRoomShares(t, state.cancelOutBuffer);
    const { transfers } = simplifyDebts(t);
    panel.innerHTML = `
      <div class="rc2-head-row">
        <h3>Solo-Fronted Payback &amp; Debt Simplifier</h3>
        <button type="button" id="copyVenmoBtn" class="rc2-btn primary">Copy Venmo / Zelle Reminder</button>
      </div>

      <div class="rc2-subcard" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;margin-bottom:1rem;">
        <div style="flex:1;min-width:220px;">
          <label for="v2CancelSlider" style="font-size:0.85rem;font-weight:700;display:block;margin-bottom:0.25rem;">
            Cancel-Out Risk Buffer: Simulate <strong>${state.cancelOutBuffer}</strong> adult drop-out${state.cancelOutBuffer === 1 ? '' : 's'}
          </label>
          <input type="range" id="v2CancelSlider" min="0" max="6" value="${state.cancelOutBuffer}" style="width:100%;max-width:300px;">
        </div>
        <div>
          <span style="font-size:0.78rem;color:#57534e;display:block;">Adjusted Avg Lodging Share</span>
          <strong style="font-size:1.2rem;">${formatMoney(shares.avgPerAdult, t.currency)} / adult</strong>
        </div>
      </div>

      <div class="rc2-grid-2">
        <div class="rc2-subcard">
          <h4 style="margin-top:0;">Shared Expense Ledger</h4>
          <div class="rc2-table-wrap">
            <table class="rc2-table">
              <thead><tr><th>Item</th><th>Payer</th><th>Split</th><th>Amount</th></tr></thead>
              <tbody>
                ${(t.expenses || []).map(e => `
                  <tr>
                    <td>${escapeHtml(e.desc)}</td>
                    <td><strong>${escapeHtml(e.payer)}</strong></td>
                    <td><span class="rc2-badge">${escapeHtml(e.splitType)}</span></td>
                    <td><strong>${formatMoneyExact(e.amount, t.currency)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
          ${isHost ? `
            <form id="v2AddExpenseForm" style="display:flex;flex-wrap:wrap;gap:0.45rem;margin-top:0.85rem;">
              <input name="desc" class="rc2-input" placeholder="Expense description" required style="flex:2;min-width:140px;">
              <input name="payer" class="rc2-input" placeholder="Who paid?" value="${escapeHtml(t.depositHolder || 'Person 1')}" style="width:115px;">
              <input name="amount" type="number" min="1" step="0.01" class="rc2-input" placeholder="Amount" required style="width:95px;">
              <button type="submit" class="rc2-btn primary">Log</button>
            </form>
          ` : ''}
        </div>

        <div class="rc2-subcard">
          <h4 style="margin-top:0;">Greedy Debt Simplification (${transfers.length} Transfers)</h4>
          ${transfers.length ? `
            <ul style="padding-left:1.1rem;margin:0;display:grid;gap:0.4rem;font-size:0.87rem;">
              ${transfers.slice(0, 14).map(tr => `<li><strong>${escapeHtml(tr.from)}</strong> &rarr; <strong>${escapeHtml(tr.to)}</strong>: <span class="rc2-badge green">${formatMoneyExact(tr.amount, t.currency)}</span></li>`).join('')}
              ${transfers.length > 14 ? `<li style="color:#78716c;">+ ${transfers.length - 14} more transfers.</li>` : ''}
            </ul>
          ` : '<p style="font-size:0.86rem;color:#16593d;">Everyone is settled up!</p>'}
        </div>
      </div>
    `;
  } else if (state.activeTab === 'groceries') {
    const adults = Math.max(1, (t.roster || []).filter(p => !p.isKid).length);
    panel.innerHTML = `
      <div class="rc2-head-row">
        <h3>Groceries &amp; Shared Gear (Scaled for ${adults} Adults)</h3>
        <span class="rc2-badge green">Guests with 4-digit PIN can claim &amp; check off items</span>
      </div>
      <div class="rc2-table-wrap">
        <table class="rc2-table">
          <thead><tr><th>Item</th><th>Category</th><th>Est Qty</th><th>Dietary / Note</th><th>Claimed By</th><th>Action</th></tr></thead>
          <tbody>
            ${(t.groceries || []).map(g => `
              <tr>
                <td><strong>${escapeHtml(g.item)}</strong></td>
                <td><span class="rc2-badge">${escapeHtml(g.category)}</span></td>
                <td>${Math.max(1, Math.ceil((g.qtyPerAdult || 0.25) * adults))} ${escapeHtml(g.unit || 'units')}</td>
                <td>${escapeHtml(g.diet || '—')}</td>
                <td>${g.claimedBy ? `<strong>${escapeHtml(g.claimedBy)}</strong>` : '<span class="rc2-badge amber">Unclaimed</span>'}</td>
                <td>
                  <button type="button" class="rc2-btn sm v2-grocery-btn" data-gid="${escapeHtml(g.id)}">
                    ${g.bought ? 'Bought ✓' : (g.claimedBy ? 'Mark Bought' : `Claim (${escapeHtml(state.guestName)})`)}
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
      <form id="v2AddGroceryForm" style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.9rem;">
        <input name="item" class="rc2-input" placeholder="Add grocery, drink, or gear item..." required style="flex:2;min-width:190px;">
        <input name="category" class="rc2-input" placeholder="Category" value="Groceries" style="width:130px;">
        <input name="diet" class="rc2-input" placeholder="Dietary / allergy note" value="Standard" style="width:150px;">
        <button type="submit" class="rc2-btn primary">Add Item</button>
      </form>
    `;
  } else if (state.activeTab === 'outings') {
    panel.innerHTML = `
      <div class="rc2-head-row">
        <h3>Crowd-Sourced Event &amp; Outing Voting</h3>
        <span class="rc2-badge green">Opt-out safe: live price splits strictly across Must Do + Down</span>
      </div>
      <div class="rc2-grid-2">
        ${(t.outings || []).map(o => {
          const calc = computeOutingPricing(o, t.honoreeFree);
          return `
            <article class="rc2-subcard">
              <div style="display:flex;justify-content:space-between;gap:0.5rem;">
                <h4 style="margin:0;">${escapeHtml(o.title)}</h4>
                <span class="rc2-badge ${calc.meetsMin ? 'green' : 'amber'}">${calc.optedIn} Opt-In (Min ${o.minGuests})</span>
              </div>
              <p style="font-size:0.84rem;color:#57534e;margin:0.35rem 0 0.55rem;">${escapeHtml(o.notes)}</p>
              <div style="font-size:0.85rem;margin-bottom:0.65rem;">
                Listed: <strong>${formatMoney(o.costPerPerson, t.currency)}</strong> &bull;
                Live Opt-In Cost: <strong>${formatMoney(calc.livePerPerson, t.currency)}/ea</strong> &bull;
                ${escapeHtml(o.duration)}
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                <button type="button" class="rc2-btn sm v2-vote-outing" data-oid="${escapeHtml(o.id)}" data-vote="must">Must Do (${o.votes.must})</button>
                <button type="button" class="rc2-btn sm v2-vote-outing" data-oid="${escapeHtml(o.id)}" data-vote="down">Down (${o.votes.down})</button>
                <button type="button" class="rc2-btn sm v2-vote-outing" data-oid="${escapeHtml(o.id)}" data-vote="pass">Pass (${o.votes.pass})</button>
                <button type="button" class="rc2-btn sm v2-vote-outing" data-oid="${escapeHtml(o.id)}" data-vote="veto">Hard Veto (${o.votes.veto})</button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
      <form id="v2AddOutingForm" class="rc2-subcard" style="margin-top:1rem;">
        <h4 style="margin:0 0 0.65rem;">Suggest a New Outing or Group Activity</h4>
        <div class="rc2-form-grid">
          <div class="rc2-field"><label>Activity Name</label><input name="title" class="rc2-input" placeholder="e.g. Kayak Tour" required></div>
          <div class="rc2-field"><label>Est Cost / Person</label><input name="costPerPerson" type="number" min="0" value="45" class="rc2-input"></div>
          <div class="rc2-field"><label>Duration</label><input name="duration" class="rc2-input" value="2.5 hrs"></div>
          <div class="rc2-field"><label>Min People Needed</label><input name="minGuests" type="number" min="1" value="4" class="rc2-input"></div>
        </div>
        <div class="rc2-field" style="margin:0.65rem 0;">
          <label>Details / Link / Vibe</label>
          <input name="notes" class="rc2-input" placeholder="Kid-friendly? Deposit required? Drive time?">
        </div>
        <button type="submit" class="rc2-btn primary">Post Outing Suggestion</button>
      </form>
    `;
  } else if (state.activeTab === 'destinations') {
    const adults = Math.max(1, (t.roster || []).filter(p => !p.isKid).length);
    const tierKey = adults >= 18 ? '11-14BR' : (adults >= 13 ? '8-10BR' : (adults >= 8 ? '5-7BR' : '3-4BR'));
    panel.innerHTML = `
      <div class="rc2-head-row">
        <h3>Destination Voting &amp; Group House Benchmarks</h3>
        <span class="rc2-badge amber">Sized for ${tierKey} (${adults} adults)</span>
      </div>
      <div class="rc2-grid-2">
        ${DEST_BENCHMARKS.map(d => {
          const [lo, hi] = d.tiers[tierKey];
          const votes = t.destVotes?.[d.id] || 0;
          return `
            <article class="rc2-subcard">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <h4 style="margin:0;">${escapeHtml(d.name)}</h4>
                <span class="rc2-badge teal">${votes} votes</span>
              </div>
              <p style="font-size:0.8rem;color:#57534e;margin:0.2rem 0;">${escapeHtml(d.region)} &bull; ${escapeHtml(d.airport)}</p>
              <div style="font-size:0.87rem;margin:0.45rem 0;">
                <strong>$${lo.toLocaleString()}–$${hi.toLocaleString()}/night</strong>
                <span style="color:#16593d;font-weight:700;"> (~$${Math.round(lo / adults)}–$${Math.round(hi / adults)}/adult)</span>
              </div>
              <p style="font-size:0.79rem;color:#57534e;margin:0 0 0.6rem;">${escapeHtml(d.note)}</p>
              <button type="button" class="rc2-btn sm v2-vote-dest" data-did="${escapeHtml(d.id)}">+1 Vote</button>
            </article>
          `;
        }).join('')}
      </div>
    `;
  } else if (state.activeTab === 'arrivals') {
    const pods = buildArrivalPods(t.roster);
    panel.innerHTML = `
      <div class="rc2-head-row">
        <h3>Arrivals &amp; Carpool Matcher (Overlap Pods)</h3>
        <span class="rc2-badge teal">${pods.length} airport cluster${pods.length === 1 ? '' : 's'} found</span>
      </div>
      ${pods.length ? `
        <div class="rc2-grid-2" style="margin-bottom:1rem;">
          ${pods.map(pod => `
            <div class="rc2-subcard">
              <h4 style="margin:0 0 0.35rem;">Airport Pod: ${escapeHtml(pod.airport)} (${pod.count} Travelers &bull; ${pod.openSeats} Open Seats)</h4>
              <ul style="margin:0;padding-left:1.1rem;font-size:0.84rem;display:grid;gap:0.25rem;">
                ${pod.people.map(p => `<li><strong>${escapeHtml(p.name)}</strong> (${escapeHtml(p.arrivalTime)}) — ${escapeHtml(p.mode)}${p.contact ? ` &bull; <em>${escapeHtml(p.contact)}</em>` : ''}</li>`).join('')}
              </ul>
            </div>
          `).join('')}
        </div>
      ` : ''}
      <div class="rc2-table-wrap">
        <table class="rc2-table">
          <thead><tr><th>Guest</th><th>Mode</th><th>Airport</th><th>Arrival Window</th><th>Open Seats</th><th>Opt-In Contact</th></tr></thead>
          <tbody>
            ${(t.roster || []).filter(p => !p.isKid).map(p => `
              <tr>
                <td><strong>${escapeHtml(p.name)}</strong></td>
                <td><input class="rc2-input arr-field" data-pid="${escapeHtml(p.id)}" data-field="mode" value="${escapeHtml(p.mode)}" style="min-width:125px;padding:0.3rem 0.45rem;"></td>
                <td><input class="rc2-input arr-field" data-pid="${escapeHtml(p.id)}" data-field="airport" value="${escapeHtml(p.airport)}" style="width:72px;padding:0.3rem 0.45rem;"></td>
                <td><input class="rc2-input arr-field" data-pid="${escapeHtml(p.id)}" data-field="arrivalTime" value="${escapeHtml(p.arrivalTime)}" style="min-width:110px;padding:0.3rem 0.45rem;"></td>
                <td><input type="number" min="0" max="8" class="rc2-input arr-field" data-pid="${escapeHtml(p.id)}" data-field="openSeats" value="${p.openSeats || 0}" style="width:65px;padding:0.3rem 0.45rem;"></td>
                <td><input class="rc2-input arr-field" data-pid="${escapeHtml(p.id)}" data-field="contact" value="${escapeHtml(p.contact || '')}" placeholder="Phone / IG (opt-in)" style="min-width:135px;padding:0.3rem 0.45rem;"></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  } else if (state.activeTab === 'notes') {
    const visibleNotes = (t.notes || []).filter(n => isHost || n.visibility === 'shared');
    panel.innerHTML = `
      <div class="rc2-head-row">
        <h3>General Notes Board (${isHost ? 'Private Host + Shared Guest' : 'Shared Trip Notes'})</h3>
        <span class="rc2-badge ${isHost ? 'ink' : 'green'}">${isHost ? '🔒 Private notes are hidden from Guests' : '🌍 Visible to all trip guests'}</span>
      </div>
      <div class="rc2-grid-2" style="margin-bottom:1.1rem;">
        ${visibleNotes.map(n => `
          <article class="rc2-subcard" style="border-left:4px solid ${n.visibility === 'private' ? '#181715' : '#16593d'};">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.35rem;">
              <span class="rc2-badge ${n.visibility === 'private' ? 'ink' : 'green'}">${n.visibility === 'private' ? '🔒 Private Host Only' : '🌍 Shared with Guests'}</span>
              <span class="rc2-badge">${escapeHtml(n.category || 'General')}</span>
            </div>
            <h4 style="margin:0.25rem 0 0.35rem;">${escapeHtml(n.title)}</h4>
            <p style="margin:0 0 0.7rem;font-size:0.86rem;color:#44403c;white-space:pre-wrap;">${escapeHtml(n.body)}</p>
            ${isHost ? `
              <div style="display:flex;gap:0.4rem;">
                <button type="button" class="rc2-btn sm toggle-note-vis-btn" data-nid="${escapeHtml(n.id)}">
                  Make ${n.visibility === 'private' ? 'Shared 🌍' : 'Private 🔒'}
                </button>
                <button type="button" class="rc2-btn sm danger del-note-btn" data-nid="${escapeHtml(n.id)}">Delete</button>
              </div>
            ` : ''}
          </article>
        `).join('') || '<p style="color:#78716c;">No notes posted yet.</p>'}
      </div>
      ${isHost ? `
        <form id="v2AddNoteForm" class="rc2-subcard">
          <h4 style="margin:0 0 0.65rem;">Add a General Note</h4>
          <div class="rc2-form-grid" style="margin-bottom:0.65rem;">
            <div class="rc2-field"><label>Title</label><input name="title" class="rc2-input" placeholder="e.g. House Links, Packing, Flight Deals" required></div>
            <div class="rc2-field"><label>Category</label><input name="category" class="rc2-input" value="Logistics"></div>
            <div class="rc2-field">
              <label>Visibility</label>
              <select name="visibility" class="rc2-select">
                <option value="shared">🌍 Shared with Guests</option>
                <option value="private">🔒 Private Host Only</option>
              </select>
            </div>
          </div>
          <div class="rc2-field" style="margin-bottom:0.7rem;">
            <label>Note Content</label>
            <textarea name="body" class="rc2-textarea" placeholder="Write anything your dashboard doesn't have a separate module for..." required></textarea>
          </div>
          <button type="submit" class="rc2-btn primary">Save Note</button>
        </form>
      ` : ''}
    `;
  } else if (state.activeTab === 'ops') {
    const ops = t.ops || {};
    panel.innerHTML = `
      <div class="rc2-head-row">
        <h3>House Ops &amp; Printable Emergency Sheet</h3>
        <button type="button" id="printOpsBtn" class="rc2-btn primary rc2-no-print">Print / Save One-Page PDF</button>
      </div>
      <form id="v2OpsForm" class="rc2-subcard">
        <div class="rc2-form-grid">
          <div class="rc2-field"><label>Property Address</label><input name="address" class="rc2-input" value="${escapeHtml(ops.address || '')}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Wi-Fi Network</label><input name="wifiName" class="rc2-input" value="${escapeHtml(ops.wifiName || '')}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Wi-Fi Password</label><input name="wifiPass" class="rc2-input" value="${escapeHtml(ops.wifiPass || '')}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Door / Lockbox Code</label><input name="doorCode" class="rc2-input" value="${escapeHtml(ops.doorCode || '')}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Quiet Hours &amp; House Norms</label><input name="quietHours" class="rc2-input" value="${escapeHtml(ops.quietHours || '')}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Checkout Time &amp; Chores</label><input name="checkoutTime" class="rc2-input" value="${escapeHtml(ops.checkoutTime || '')}" ${isHost ? '' : 'disabled'}></div>
          <div class="rc2-field"><label>Nearest Urgent Care &amp; Grocery</label><input name="urgentCare" class="rc2-input" value="${escapeHtml(ops.urgentCare || '')}" ${isHost ? '' : 'disabled'}></div>
        </div>
        ${isHost ? `<div style="margin-top:0.85rem;" class="rc2-no-print"><button type="submit" class="rc2-btn primary">Save House Ops</button></div>` : ''}
      </form>
    `;
  }
}

// ============================================================================
// UTILITY MODALS: Modules Drawer, Bulk Paste Roster, Share & PIN Manager
// ============================================================================
function openUtilityModal(html) {
  document.getElementById('utilityModalBody').innerHTML = html;
  document.getElementById('utilityModal').classList.add('open');
}

function closeUtilityModal() {
  document.getElementById('utilityModal').classList.remove('open');
}

function openModulesDrawer() {
  const active = new Set(state.tripData.activeModules || []);
  openUtilityModal(`
    <div class="rc2-head-row">
      <h3>Add or Remove Dashboard Modules</h3>
      <button type="button" class="rc2-btn sm close-util-modal">Done</button>
    </div>
    <p style="font-size:0.86rem;color:#57534e;margin-top:0;">Toggle any module on or off for this trip. Turning a module off hides its tab without deleting your data.</p>
    <div style="display:grid;gap:0.65rem;">
      ${MODULE_CATALOG.map(m => `
        <label class="rc2-check-item" style="justify-content:space-between;align-items:center;">
          <div style="display:flex;gap:0.6rem;align-items:flex-start;">
            <input type="checkbox" class="mod-toggle-cb" value="${escapeHtml(m.id)}" ${active.has(m.id) ? 'checked' : ''} ${m.id === 'details' ? 'disabled' : ''}>
            <div>
              <strong>${escapeHtml(m.name)}</strong> <span class="rc2-badge">${escapeHtml(m.badge)}</span>
              <div style="font-size:0.8rem;color:#57534e;margin-top:0.15rem;">${escapeHtml(m.useCase)}</div>
            </div>
          </div>
        </label>
      `).join('')}
    </div>
  `);
}

function openPasteRosterModal() {
  const templateSample = [
    'Name | Group | Adult/Kid | Origin | Travel Mode | Airport | Room Tier',
    'Alex Rivera | Couple A | Adult | NC | Driving (Own Car) | — | Primary En-Suite',
    'Sam Rivera | Couple A | Adult | NC | Driving (Own Car) | — | Primary En-Suite',
    'Leo Rivera (4y) | Couple A | Kid | NC | With Parents | — | Host / Free',
    'Jordan Kim | Single | Adult | CA | Flying | ORF | Twin / Bunk'
  ].join('\n');

  openUtilityModal(`
    <div class="rc2-head-row">
      <h3>Paste Your Real Roster</h3>
      <button type="button" class="rc2-btn sm close-util-modal">Close</button>
    </div>
    <p style="font-size:0.86rem;color:#57534e;margin-top:0;">
      Use this format (one person per line, separated by <code>|</code> or commas) so names, kids, airports, and room tiers automatically wire into every module:
    </p>
    <pre style="background:#181715;color:#f5f2eb;padding:0.75rem;border-radius:10px;font-size:0.76rem;overflow-x:auto;">${escapeHtml(templateSample)}</pre>
    <div style="margin-bottom:0.65rem;">
      <button type="button" id="copyRosterTplBtn" class="rc2-btn sm">Copy Format Template</button>
    </div>
    <textarea id="rosterPasteInput" class="rc2-textarea" placeholder="Paste your guest lines here..." style="min-height:140px;"></textarea>
    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:0.85rem;gap:0.5rem;flex-wrap:wrap;">
      <label style="font-size:0.83rem;display:inline-flex;align-items:center;gap:0.4rem;">
        <input type="checkbox" id="replaceRosterCb" checked> Replace placeholder Person 1..N list (uncheck to append)
      </label>
      <button type="button" id="applyRosterPasteBtn" class="rc2-btn primary">Import Roster Now</button>
    </div>
  `);
}

function openShareAndPinModal() {
  const isHost = state.role === 'host';
  const shareUrl = getShareUrl(true);
  openUtilityModal(`
    <div class="rc2-head-row">
      <h3>Share Link &amp; Zero-Login PIN Gate</h3>
      <button type="button" class="rc2-btn sm close-util-modal">Close</button>
    </div>
    <p style="font-size:0.86rem;color:#57534e;margin-top:0;">
      Your unguessable trip URL is permanently locked by Rollcall so nobody can guess it. Text this link + your <strong>4-digit Guest PIN</strong> to friends—they open straight into clean Pure App Mode with zero sign-up.
    </p>
    <div class="rc2-url-box">${escapeHtml(shareUrl)}</div>
    <div style="display:flex;gap:0.5rem;flex-wrap:wrap;margin:0.75rem 0 1.1rem;">
      <button type="button" id="copyPureShareUrlBtn" class="rc2-btn primary">Copy Pure App Share Link</button>
      <button type="button" id="copyInviteTextBtn" class="rc2-btn">Copy Ready-to-Text Invite</button>
      <button type="button" id="downloadBackupJsonBtn" class="rc2-btn">Download JSON Backup</button>
    </div>

    ${isHost ? `
      <div class="rc2-subcard" style="margin-bottom:0.9rem;">
        <h4 style="margin:0 0 0.35rem;">PIN Controls (Host Only)</h4>
        <p style="font-size:0.82rem;color:#57534e;margin:0 0 0.65rem;">
          <strong>6-Digit Host PIN:</strong> Locked (set once at trip creation).<br>
          <strong>4-Digit Guest PIN:</strong> Changeable anytime below if you ever want to rotate guest access.
        </p>
        <form id="rotateGuestPinForm" style="display:flex;gap:0.5rem;flex-wrap:wrap;">
          <input name="newGuestPin" class="rc2-input" inputmode="numeric" pattern="\\d{4}" maxlength="4" placeholder="New 4-digit Guest PIN" required style="width:190px;">
          <button type="submit" class="rc2-btn primary">Update Guest PIN</button>
        </form>
      </div>
    ` : ''}

    <div class="rc2-subcard">
      <h4 style="margin:0 0 0.35rem;">Test Guest Experience</h4>
      <p style="font-size:0.82rem;color:#57534e;margin:0 0 0.6rem;">Lock this session to preview the exact PIN Gate your friends see when they tap your link.</p>
      <button type="button" id="previewPinGateBtn" class="rc2-btn dark">Lock &amp; Preview PIN Gate</button>
    </div>
  `);
}

// ============================================================================
// APP RENDER & GLOBAL EVENT BINDING
// ============================================================================
function renderApp() {
  updateBackendBadge();
  if (state.view === 'launcher') renderLauncher();
  else if (state.view === 'pin_gate') renderPinGate();
  else renderDashboard();
}

function openPinSetupForDraft(tripData) {
  state.pendingTripDraft = tripData;
  document.getElementById('pinSetupForm').reset();
  document.getElementById('pinSetupModal').classList.add('open');
}

function bindEvents() {
  // Tutorial controls
  document.getElementById('replayTutorialBtn').addEventListener('click', openTutorial);
  document.getElementById('skipTutorialBtn').addEventListener('click', closeTutorial);
  document.getElementById('prevTutorialBtn').addEventListener('click', () => {
    if (state.tutorialStep > 0) { state.tutorialStep--; renderTutorial(); }
  });
  document.getElementById('nextTutorialBtn').addEventListener('click', () => {
    if (state.tutorialStep < TUTORIAL_STEPS.length - 1) { state.tutorialStep++; renderTutorial(); }
    else closeTutorial();
  });

  document.getElementById('goLauncherBtn').addEventListener('click', () => {
    state.view = 'launcher';
    const url = new URL(window.location.href);
    url.searchParams.delete('trip');
    window.history.replaceState({}, '', url.toString());
    renderApp();
  });

  document.getElementById('closePinSetupBtn').addEventListener('click', () => {
    document.getElementById('pinSetupModal').classList.remove('open');
  });

  document.getElementById('pinSetupForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const created = await storageService.createTrip({
        tripData: state.pendingTripDraft,
        hostPin: String(fd.get('hostPin') || '').trim(),
        guestPin: String(fd.get('guestPin') || '').trim()
      });
      document.getElementById('pinSetupModal').classList.remove('open');
      state.tripId = created.tripId;
      state.tripData = created.tripData;
      state.role = 'host';
      state.guestName = state.tripData.depositHolder || 'Host';
      state.activeTab = state.tripData.activeModules[0] || 'details';
      state.view = 'dashboard';

      const url = new URL(window.location.href);
      url.searchParams.set('trip', state.tripId);
      window.history.replaceState({}, '', url.toString());
      renderApp();
      showToast('Unguessable trip URL created & Host PIN locked!');
    } catch (err) {
      showToast(err.message || 'Could not create trip.');
    }
  });

  // Delegated events inside #appRoot
  const root = document.getElementById('appRoot');

  root.addEventListener('click', async (e) => {
    // Launcher: pick 1 of 10 suggestions
    const sugBtn = e.target.closest('.pick-suggestion-btn');
    if (sugBtn) {
      const sug = TRIP_SUGGESTIONS.find(s => s.id === sugBtn.dataset.sid);
      if (sug) openPinSetupForDraft(instantiateTripFromSuggestion(sug));
      return;
    }

    // Launcher: reopen saved trip
    const savedBtn = e.target.closest('.open-saved-trip-btn');
    if (savedBtn) {
      await openTripById(savedBtn.dataset.tid);
      return;
    }

    // Dashboard tabs & buttons
    const tabBtn = e.target.closest('.rc2-tab');
    if (tabBtn) {
      state.activeTab = tabBtn.dataset.tab;
      renderDashboard();
      return;
    }

    if (e.target.id === 'openModulesBtn') { openModulesDrawer(); return; }
    if (e.target.id === 'openSharePinBtn') { openShareAndPinModal(); return; }
    if (e.target.id === 'openPasteRosterBtn') { openPasteRosterModal(); return; }
    if (e.target.id === 'printOpsBtn') { window.print(); return; }

    if (e.target.id === 'lockSessionBtn') {
      storageService.clearStoredSession(state.tripId);
      await openTripById(state.tripId);
      return;
    }

    if (e.target.id === 'addSinglePersonBtn') {
      const nextNum = (state.tripData.roster || []).filter(p => !p.isKid).length + 1;
      state.tripData.roster.push({
        id: `p_${Date.now()}`,
        name: `Person ${nextNum}`,
        isKid: false,
        group: 'Single',
        origin: '—',
        mode: 'Driving',
        airport: '—',
        arrivalTime: 'TBD',
        openSeats: 0,
        roomTier: 'Standard Queen',
        rsvp: 'Confirmed',
        paidStatus: 'Committed',
        contact: ''
      });
      await persistTrip();
      renderDashboard();
      return;
    }

    const delCost = e.target.closest('.del-cost-btn');
    if (delCost) {
      state.tripData.extraCosts = (state.tripData.extraCosts || []).filter(c => c.id !== delCost.dataset.cid);
      await persistTrip();
      renderDashboard();
      return;
    }

    const rsvpBtn = e.target.closest('.cycle-rsvp-btn');
    if (rsvpBtn) {
      const p = state.tripData.roster.find(x => x.id === rsvpBtn.dataset.pid);
      if (p) {
        const order = ['Confirmed', 'Likely', 'Pending'];
        p.rsvp = order[(order.indexOf(p.rsvp) + 1) % order.length];
        await persistTrip();
        renderDashboard();
      }
      return;
    }

    const paidBtn = e.target.closest('.cycle-paid-btn');
    if (paidBtn && state.role === 'host') {
      const p = state.tripData.roster.find(x => x.id === paidBtn.dataset.pid);
      if (p) {
        const order = ['Committed', 'Deposit Paid', 'Balance Paid', 'Waived'];
        p.paidStatus = order[(order.indexOf(p.paidStatus) + 1) % order.length];
        await persistTrip();
        renderDashboard();
      }
      return;
    }

    const grocBtn = e.target.closest('.v2-grocery-btn');
    if (grocBtn) {
      const g = state.tripData.groceries.find(x => x.id === grocBtn.dataset.gid);
      if (g) {
        if (!g.claimedBy) g.claimedBy = state.guestName || 'Guest';
        else g.bought = !g.bought;
        await persistTrip();
        renderActiveDashModule();
      }
      return;
    }

    const outBtn = e.target.closest('.v2-vote-outing');
    if (outBtn) {
      const o = state.tripData.outings.find(x => x.id === outBtn.dataset.oid);
      if (o) {
        o.votes[outBtn.dataset.vote] = (o.votes[outBtn.dataset.vote] || 0) + 1;
        await persistTrip();
        renderActiveDashModule();
        showToast('Vote saved!');
      }
      return;
    }

    const destBtn = e.target.closest('.v2-vote-dest');
    if (destBtn) {
      state.tripData.destVotes = state.tripData.destVotes || {};
      state.tripData.destVotes[destBtn.dataset.did] = (state.tripData.destVotes[destBtn.dataset.did] || 0) + 1;
      await persistTrip();
      renderActiveDashModule();
      showToast('Destination vote saved!');
      return;
    }

    const toggleNote = e.target.closest('.toggle-note-vis-btn');
    if (toggleNote && state.role === 'host') {
      const n = state.tripData.notes.find(x => x.id === toggleNote.dataset.nid);
      if (n) {
        n.visibility = n.visibility === 'private' ? 'shared' : 'private';
        await persistTrip();
        renderActiveDashModule();
      }
      return;
    }

    const delNote = e.target.closest('.del-note-btn');
    if (delNote && state.role === 'host') {
      state.tripData.notes = state.tripData.notes.filter(x => x.id !== delNote.dataset.nid);
      await persistTrip();
      renderActiveDashModule();
      return;
    }

    if (e.target.id === 'copyVenmoBtn') {
      const t = state.tripData;
      const shares = computeRoomShares(t, state.cancelOutBuffer);
      const depPer = Math.round(shares.avgPerAdult * ((t.depositPct || 50) / 100));
      const msg = `Hey everyone! Deposit for ${t.title} (${t.dates}) is ${t.depositPct}% (~${formatMoney(depPer, t.currency)} per adult) due ${t.depositDueDate || 'soon'} to ${t.depositHolder}. Full trip dashboard: ${getShareUrl(true)}`;
      try { await navigator.clipboard.writeText(msg); } catch { /* ignore */ }
      showToast('Copied Venmo/Zelle reminder!');
    }
  });

  root.addEventListener('change', async (e) => {
    const t = state.tripData;
    if (!t) return;
    if (e.target.id === 'v2WeightedToggle') {
      t.weightedRooms = e.target.checked;
      await persistTrip();
      renderDashboard();
    } else if (e.target.id === 'v2HonoreeToggle') {
      t.honoreeFree = e.target.checked;
      await persistTrip();
      renderDashboard();
    } else if (e.target.classList.contains('v2-room-select')) {
      const p = t.roster.find(x => x.id === e.target.dataset.pid);
      if (p) { p.roomTier = e.target.value; await persistTrip(); renderDashboard(); }
    } else if (e.target.classList.contains('inline-name-input')) {
      const p = t.roster.find(x => x.id === e.target.dataset.pid);
      if (p) { p.name = e.target.value.trim() || p.name; await persistTrip(); }
    } else if (e.target.classList.contains('inline-group-input')) {
      const p = t.roster.find(x => x.id === e.target.dataset.pid);
      if (p) { p.group = e.target.value.trim() || p.group; await persistTrip(); }
    } else if (e.target.classList.contains('arr-field')) {
      const p = t.roster.find(x => x.id === e.target.dataset.pid);
      if (p) {
        const f = e.target.dataset.field;
        p[f] = f === 'openSeats' ? Number(e.target.value) || 0 : e.target.value;
        await persistTrip();
        if (f === 'airport' || f === 'openSeats') renderActiveDashModule();
      }
    }
  });

  root.addEventListener('input', (e) => {
    if (e.target.id === 'v2CancelSlider') {
      state.cancelOutBuffer = Number(e.target.value) || 0;
      renderDashboard();
    }
  });

  root.addEventListener('submit', async (e) => {
    // Custom Trip Builder
    if (e.target.id === 'customTripForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const modules = ['details', 'roster', 'payments'];
      if (fd.get('optGroceries')) modules.push('groceries');
      if (fd.get('optOutings')) modules.push('outings');
      if (fd.get('optUndecided')) modules.push('destinations');
      if (fd.get('optFlying')) modules.push('arrivals');
      modules.push('notes');
      if (fd.get('optOps')) modules.push('ops');

      const customDraft = instantiateTripFromSuggestion({
        title: String(fd.get('title') || 'Custom Group Trip').trim(),
        location: String(fd.get('location') || 'Undecided').trim(),
        dates: String(fd.get('dates') || 'TBD').trim(),
        adults: Math.max(2, Number(fd.get('adults')) || 10),
        kids: Math.max(0, Number(fd.get('kids')) || 0),
        currency: fd.get('optIntl') ? 'EUR' : 'USD',
        fxBufferPct: fd.get('optIntl') ? 3 : 0,
        honoreeFree: Boolean(fd.get('optHonoree')),
        kidsFree: true,
        weightedRooms: Boolean(fd.get('optWeighted')),
        lodgingBase: Number(fd.get('lodgingBase')) || 0,
        cleaningFee: 0,
        taxesFees: 0,
        depositPct: 50,
        depositHolder: 'Person 1',
        modules,
        rosterConfig: { airport: fd.get('optFlying') ? 'TBD' : '—', mode: fd.get('optFlying') ? 'Flying' : 'Driving' }
      });

      const initNotes = String(fd.get('initNotes') || '').trim();
      if (initNotes) {
        customDraft.notes.unshift({ id: `n_${Date.now()}`, title: 'Host Trip Kickoff Notes', category: 'Overview', visibility: 'shared', body: initNotes });
      }
      openPinSetupForDraft(customDraft);
      return;
    }

    // PIN Gate unlock
    if (e.target.id === 'pinGateForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const errEl = document.getElementById('gateError');
      try {
        const res = await storageService.verifyPin(state.tripId, fd.get('pin'), String(fd.get('guestName') || '').trim());
        state.role = res.role;
        state.guestName = String(fd.get('guestName') || '').trim() || (res.role === 'host' ? 'Host' : 'Guest');
        const reloaded = await storageService.loadTrip(state.tripId);
        state.tripData = reloaded.tripData;
        state.view = 'dashboard';
        renderApp();
        showToast(res.role === 'host' ? 'Host controls unlocked!' : 'Welcome! Guest Mode unlocked.');
      } catch (err) {
        errEl.textContent = err.message || 'Invalid PIN.';
        errEl.style.display = 'block';
      }
      return;
    }

    // Trip Details Save
    if (e.target.id === 'tripDetailsForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const t = state.tripData;
      t.title = String(fd.get('title') || t.title).trim();
      t.location = String(fd.get('location') || '').trim();
      t.dates = String(fd.get('dates') || '').trim();
      t.lodgingBase = Number(fd.get('lodgingBase')) || 0;
      t.cleaningFee = Number(fd.get('cleaningFee')) || 0;
      t.taxesFees = Number(fd.get('taxesFees')) || 0;
      t.depositPct = Number(fd.get('depositPct')) || 50;
      t.depositDueDate = String(fd.get('depositDueDate') || '');
      t.depositHolder = String(fd.get('depositHolder') || 'Person 1').trim();
      t.legalOccupancyCap = Number(fd.get('legalOccupancyCap')) || 12;
      t.drivewayCarCap = Number(fd.get('drivewayCarCap')) || 0;
      t.carsPlanned = Number(fd.get('carsPlanned')) || 0;
      await persistTrip();
      renderDashboard();
      showToast('Trip details & actual costs saved!');
      return;
    }

    if (e.target.id === 'addActualCostForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      const item = {
        id: `c_${Date.now()}`,
        label: String(fd.get('label') || '').trim(),
        category: String(fd.get('category') || 'Shared').trim(),
        payer: String(fd.get('payer') || 'Person 1').trim(),
        splitType: String(fd.get('splitType') || 'Adults Only'),
        amount: Number(fd.get('amount')) || 0
      };
      state.tripData.extraCosts.push(item);
      state.tripData.expenses.push({ id: `e_${Date.now()}`, desc: item.label, payer: item.payer, amount: item.amount, splitType: item.splitType, category: item.category });
      await persistTrip();
      renderDashboard();
      showToast('Actual cost added & synced to payment ledger!');
      return;
    }

    if (e.target.id === 'v2AddExpenseForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.tripData.expenses.push({
        id: `e_${Date.now()}`,
        desc: String(fd.get('desc') || '').trim(),
        payer: String(fd.get('payer') || 'Person 1').trim(),
        amount: Number(fd.get('amount')) || 0,
        splitType: 'Adults Only',
        category: 'Shared'
      });
      await persistTrip();
      renderActiveDashModule();
      showToast('Expense logged!');
      return;
    }

    if (e.target.id === 'v2AddGroceryForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.tripData.groceries.push({
        id: `g_${Date.now()}`,
        item: String(fd.get('item') || '').trim(),
        category: String(fd.get('category') || 'Groceries').trim(),
        qtyPerAdult: 0.25,
        unit: 'units',
        claimedBy: '',
        bought: false,
        diet: String(fd.get('diet') || 'Standard').trim()
      });
      await persistTrip();
      renderActiveDashModule();
      showToast('Grocery item added!');
      return;
    }

    if (e.target.id === 'v2AddOutingForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.tripData.outings.push({
        id: `o_${Date.now()}`,
        title: String(fd.get('title') || '').trim(),
        costPerPerson: Number(fd.get('costPerPerson')) || 0,
        duration: String(fd.get('duration') || '2 hrs').trim(),
        minGuests: Number(fd.get('minGuests')) || 4,
        notes: String(fd.get('notes') || '').trim(),
        votes: { must: 1, down: 0, pass: 0, veto: 0 }
      });
      await persistTrip();
      renderActiveDashModule();
      showToast('Outing added for group voting!');
      return;
    }

    if (e.target.id === 'v2AddNoteForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.tripData.notes.unshift({
        id: `n_${Date.now()}`,
        title: String(fd.get('title') || '').trim(),
        category: String(fd.get('category') || 'General').trim(),
        visibility: String(fd.get('visibility') || 'shared'),
        body: String(fd.get('body') || '').trim()
      });
      await persistTrip();
      renderActiveDashModule();
      showToast('Note saved!');
      return;
    }

    if (e.target.id === 'v2OpsForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.tripData.ops = {
        address: String(fd.get('address') || ''),
        wifiName: String(fd.get('wifiName') || ''),
        wifiPass: String(fd.get('wifiPass') || ''),
        doorCode: String(fd.get('doorCode') || ''),
        quietHours: String(fd.get('quietHours') || ''),
        checkoutTime: String(fd.get('checkoutTime') || ''),
        urgentCare: String(fd.get('urgentCare') || '')
      };
      await persistTrip();
      showToast('House Ops sheet updated!');
    }
  });

  // Utility modal delegated handlers
  const uModal = document.getElementById('utilityModal');
  uModal.addEventListener('click', async (e) => {
    if (e.target === uModal || e.target.closest('.close-util-modal')) {
      closeUtilityModal();
      return;
    }

    if (e.target.id === 'copyRosterTplBtn') {
      const tpl = 'Name | Group | Adult/Kid | Origin | Travel Mode | Airport | Room Tier\nAlex Rivera | Couple A | Adult | NC | Driving | — | Primary En-Suite\nLeo Rivera (4y) | Couple A | Kid | NC | With Parents | — | Host / Free';
      try { await navigator.clipboard.writeText(tpl); } catch { /* ignore */ }
      showToast('Copied roster paste format!');
      return;
    }

    if (e.target.id === 'applyRosterPasteBtn') {
      const raw = document.getElementById('rosterPasteInput').value;
      const parsed = parseRosterPaste(raw);
      if (!parsed.length) {
        showToast('Paste at least one valid line first.');
        return;
      }
      const replace = document.getElementById('replaceRosterCb').checked;
      state.tripData.roster = replace ? parsed : [...state.tripData.roster, ...parsed];
      await persistTrip();
      closeUtilityModal();
      renderDashboard();
      showToast(`Imported ${parsed.length} guest${parsed.length === 1 ? '' : 's'}!`);
      return;
    }

    if (e.target.id === 'copyPureShareUrlBtn') {
      try { await navigator.clipboard.writeText(getShareUrl(true)); } catch { /* ignore */ }
      showToast('Copied Pure App share URL!');
      return;
    }

    if (e.target.id === 'copyInviteTextBtn') {
      const text = `You're invited to ${state.tripData.title} (${state.tripData.dates})! Open our trip hub here: ${getShareUrl(true)} — no account needed, just enter our 4-digit Guest PIN to vote on outings, claim groceries, and drop your arrival info.`;
      try { await navigator.clipboard.writeText(text); } catch { /* ignore */ }
      showToast('Copied friend invite text!');
      return;
    }

    if (e.target.id === 'downloadBackupJsonBtn') {
      const blob = new Blob([JSON.stringify({ tripId: state.tripId, tripData: state.tripData }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `rollcall-${state.tripId}.json`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }

    if (e.target.id === 'previewPinGateBtn') {
      closeUtilityModal();
      storageService.clearStoredSession(state.tripId);
      await openTripById(state.tripId);
    }
  });

  uModal.addEventListener('change', async (e) => {
    if (e.target.classList.contains('mod-toggle-cb')) {
      const checked = Array.from(uModal.querySelectorAll('.mod-toggle-cb:checked')).map(cb => cb.value);
      state.tripData.activeModules = checked.length ? checked : ['details'];
      await persistTrip();
      renderDashboard();
    }
  });

  uModal.addEventListener('submit', async (e) => {
    if (e.target.id === 'rotateGuestPinForm') {
      e.preventDefault();
      const fd = new FormData(e.target);
      try {
        await storageService.rotateGuestPin(state.tripId, fd.get('newGuestPin'));
        e.target.reset();
        showToast('4-digit Guest PIN updated! Share the new PIN with guests.');
      } catch (err) {
        showToast(err.message || 'Could not update Guest PIN.');
      }
    }
  });
}

async function openTripById(tripId) {
  const res = await storageService.loadTrip(tripId);
  if (!res.found) {
    state.view = 'launcher';
    renderApp();
    showToast('Trip not found — start a new trip or check your link.');
    return;
  }
  state.tripId = tripId;
  state.tripData = res.tripData;
  const sess = storageService.getStoredSession(tripId);
  state.guestName = sess?.guestName || (res.role === 'host' ? 'Host' : 'Guest');
  if (res.requiresPin) {
    state.view = 'pin_gate';
  } else {
    state.role = res.role;
    state.view = 'dashboard';
  }
  const url = new URL(window.location.href);
  url.searchParams.set('trip', tripId);
  window.history.replaceState({}, '', url.toString());
  renderApp();
}

document.addEventListener('DOMContentLoaded', async () => {
  const params = new URLSearchParams(window.location.search);
  if (params.get('embed') === 'true') document.body.classList.add('embed-mode');
  if (params.get('app') === 'true') document.body.classList.add('is-pure-app');

  bindEvents();
  updateBackendBadge();

  // Immediately verify live Cloudflare D1 health on load (no need to create a trip first)
  const healthPromise = storageService.checkHealth().then(() => updateBackendBadge());

  const tripParam = params.get('trip');
  if (tripParam) {
    await openTripById(tripParam);
    await healthPromise;
  } else {
    renderApp();
    try {
      if (!localStorage.getItem(TUTORIAL_KEY)) openTutorial();
    } catch { openTutorial(); }
    await healthPromise;
  }
});
