/**
 * Module 03: True Car vs. Transit / Rideshare Ownership Decoder
 * AAA 2026 True Cost Breakdown + Tactile Mobility Allowance Wallet + SVG Break-Even Mileage Chart.
 */

import { VEHICLE_ARCHETYPES, computeCarVsTransit } from "../utils/carTransitMath.js";
import { fmtMoney, escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

export function mountCarVsTransit(container, getState, updateState) {
  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 03 &bull; AAA 2026 Mobility Reality</span>
        <h2>True Car vs. Transit / Rideshare Decoder</h2>
        <p class="pl-lead">
          Most drivers only feel the gas pump, missing the silent ${jargonTag("Depreciation", "depreciation")}, insurance, and garage fees draining ~$1,072/month on an average new car. See what going car-free (or dropping from 2 cars to 1) buys every month—and the exact weekly mileage where a used car actually wins.
        </p>
      </div>
      <div class="pl-chip-row" role="group" aria-label="Vehicle ownership presets">
        ${VEHICLE_ARCHETYPES.map(a => `
          <button type="button" class="pl-chip-btn" data-car-arch="${a.id}" title="${escapeHtml(a.note)}">
            ${escapeHtml(a.label)}
          </button>
        `).join("")}
      </div>
    </div>

    <div id="ctSummaryStage" aria-live="polite"></div>

    <div class="pl-two-col">
      <!-- Left: Your Car's True Cost -->
      <section class="pl-card" aria-labelledby="ctCarHead">
        <div class="pl-card-head">
          <div>
            <span class="pl-step-tag">Side A</span>
            <h3 id="ctCarHead">Your Real Monthly Car Drain</h3>
          </div>
          <span class="pl-pill-muted" id="ctParkedPill">Parked ~95% of the week</span>
        </div>

        <div class="pl-ctrl-grid">
          <label class="pl-field">
            <span>Loan / ${jargonTag("Depreciation", "Depreciation")} <strong data-ct-out="depreciationAndLoan"></strong></span>
            <input id="ctDeprec" type="range" min="0" max="1400" step="15">
          </label>
          <label class="pl-field">
            <span>Auto Insurance / mo <strong data-ct-out="insuranceMonthly"></strong></span>
            <input id="ctIns" type="range" min="40" max="550" step="10">
          </label>
          <label class="pl-field">
            <span>Weekly Miles Driven <strong data-ct-out="weeklyMiles"></strong></span>
            <input id="ctMiles" type="range" min="20" max="420" step="10">
          </label>
          <label class="pl-field">
            <span>Fuel Economy (MPG) <strong data-ct-out="mpg"></strong></span>
            <input id="ctMpg" type="range" min="14" max="55" step="1">
          </label>
          <label class="pl-field">
            <span>Maintenance &amp; Tires / mo <strong data-ct-out="maintenanceMonthly"></strong></span>
            <input id="ctMaint" type="range" min="30" max="450" step="10">
          </label>
          <label class="pl-field">
            <span>Parking (Home + Work/City) <strong data-ct-out="parkingMonthly"></strong></span>
            <input id="ctPark" type="range" min="0" max="600" step="10">
          </label>
          <label class="pl-field">
            <span>Registration, Taxes &amp; Tolls <strong data-ct-out="regTollsMonthly"></strong></span>
            <input id="ctReg" type="range" min="15" max="250" step="5">
          </label>
        </div>

        <div id="ctCarBuckets" class="pl-bucket-bars"></div>
      </section>

      <!-- Right: Mobility Allowance Wallet + Break-Even Curve -->
      <section class="pl-stack-col">
        <div class="pl-card" aria-labelledby="ctWalletHead">
          <div class="pl-card-head">
            <div>
              <span class="pl-step-tag">Side B</span>
              <h3 id="ctWalletHead">Your Car-Free "Mobility Allowance Wallet"</h3>
            </div>
            <span class="pl-pill-muted">Build your replacement mix</span>
          </div>

          <div class="pl-ctrl-grid">
            <label class="pl-field">
              <span>Unlimited Transit Pass <strong data-ct-out="transitPassMonthly"></strong></span>
              <input id="ctTransit" type="range" min="0" max="320" step="5">
            </label>
            <label class="pl-field">
              <span>Uber / Lyft Rides per Month <strong data-ct-out="ridesharePerMonth"></strong></span>
              <input id="ctRides" type="range" min="0" max="45" step="1">
            </label>
            <label class="pl-field">
              <span>Weekend Rental Car Days / Yr <strong data-ct-out="rentalDaysPerYear"></strong></span>
              <input id="ctRentals" type="range" min="0" max="36" step="1">
            </label>
            <label class="pl-field">
              <span>Regional Rail / Amtrak Trips / Yr <strong data-ct-out="amtrakTripsPerYear"></strong></span>
              <input id="ctAmtrak" type="range" min="0" max="16" step="1">
            </label>
            <label class="pl-field">
              <span>E-Bike / Bike Upkeep / mo <strong data-ct-out="ebikeMonthly"></strong></span>
              <input id="ctEbike" type="range" min="0" max="140" step="5">
            </label>
          </div>

          <div id="ctWalletVisual"></div>

          <div class="pl-card-footer-actions">
            <button type="button" id="ctCopyBtn" class="pl-btn pl-btn-primary">Copy Mobility Math</button>
          </div>
        </div>

        <div class="pl-card" id="ctBreakEvenCard"></div>
      </section>
    </div>
  `;

  const q = sel => container.querySelector(sel);

  container.querySelectorAll("[data-car-arch]").forEach(btn => {
    btn.addEventListener("click", () => {
      const arch = VEHICLE_ARCHETYPES.find(a => a.id === btn.dataset.carArch);
      if (!arch) return;
      updateState(s => {
        s.carTransit.archetype = arch.id;
        s.carTransit.carCount = arch.carCount;
        s.carTransit.depreciationAndLoan = arch.depreciationAndLoan;
        s.carTransit.insuranceMonthly = arch.insuranceMonthly;
        s.carTransit.weeklyMiles = arch.weeklyMiles;
        s.carTransit.mpg = arch.mpg;
        s.carTransit.maintenanceMonthly = arch.maintenanceMonthly;
        s.carTransit.parkingMonthly = arch.parkingMonthly;
        s.carTransit.regTollsMonthly = arch.regTollsMonthly;
      });
      syncInputsFromState();
      renderOutputs();
    });
  });

  const bind = (id, key) => {
    q(id).addEventListener("input", e => {
      const v = Number(e.target.value);
      updateState(s => { s.carTransit[key] = v; });
      renderOutputs();
    });
  };
  bind("#ctDeprec", "depreciationAndLoan");
  bind("#ctIns", "insuranceMonthly");
  bind("#ctMiles", "weeklyMiles");
  bind("#ctMpg", "mpg");
  bind("#ctMaint", "maintenanceMonthly");
  bind("#ctPark", "parkingMonthly");
  bind("#ctReg", "regTollsMonthly");
  bind("#ctTransit", "transitPassMonthly");
  bind("#ctRides", "ridesharePerMonth");
  bind("#ctRentals", "rentalDaysPerYear");
  bind("#ctAmtrak", "amtrakTripsPerYear");
  bind("#ctEbike", "ebikeMonthly");

  q("#ctCopyBtn").addEventListener("click", () => {
    const s = getState();
    const res = computeCarVsTransit(s.carTransit);
    const txt = [
      `THE PLACE LEDGER — Car vs. Transit / Rideshare Decoder`,
      `True Car Cost: ${fmtMoney(res.carTotalMonthly)}/mo (${fmtMoney(res.carTotalAnnual)}/yr • $${res.costPerMile.toFixed(2)}/mile)`,
      `Mobility Allowance Wallet: ${fmtMoney(res.walletTotalMonthly)}/mo (${fmtMoney(res.walletTotalAnnual)}/yr)`,
      `Net Monthly Difference: ${fmtMoney(res.monthlySavings, { signed: true })}/mo (${fmtMoney(res.annualSavings, { signed: true })}/yr)`,
      `10-Year Invested Car Savings (@ 7.5%): ${fmtMoney(res.tenYearCompounded)}`,
      `Paid-Off Used Car Break-Even Threshold: ~${res.breakEvenUsedWeeklyMi} miles/week`
    ].join("\n");
    copyToClipboard(txt, "Copied Car vs. Transit math");
  });

  function syncInputsFromState() {
    const ct = getState().carTransit;
    q("#ctDeprec").value = ct.depreciationAndLoan;
    q("#ctIns").value = ct.insuranceMonthly;
    q("#ctMiles").value = ct.weeklyMiles;
    q("#ctMpg").value = ct.mpg;
    q("#ctMaint").value = ct.maintenanceMonthly;
    q("#ctPark").value = ct.parkingMonthly;
    q("#ctReg").value = ct.regTollsMonthly;
    q("#ctTransit").value = ct.transitPassMonthly;
    q("#ctRides").value = ct.ridesharePerMonth;
    q("#ctRentals").value = ct.rentalDaysPerYear;
    q("#ctAmtrak").value = ct.amtrakTripsPerYear;
    q("#ctEbike").value = ct.ebikeMonthly;
  }

  function buildBreakEvenSvg(res, currentWeeklyMiles) {
    const pts = res.curvePoints;
    const maxY = Math.max(...pts.flatMap(p => [p.currentCar, p.usedCar, p.transitMix]), 1200) * 1.08;
    const W = 520, H = 225, padL = 56, padR = 20, padT = 20, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xFor = mi => padL + (mi / 360) * plotW;
    const yFor = val => padT + plotH - (val / maxY) * plotH;
    const pathFor = key =>
      pts.map((p, i) => `${i === 0 ? "M" : "L"}${xFor(p.weeklyMiles).toFixed(1)},${yFor(p[key]).toFixed(1)}`).join(" ");

    const userX = xFor(Math.min(360, currentWeeklyMiles));

    return `
      <svg viewBox="0 0 ${W} ${H}" class="pl-line-svg" role="img" aria-label="Monthly mobility cost by weekly miles driven comparing current car, paid-off used car, and transit plus rideshare">
        ${[0, 0.33, 0.66, 1].map(f => {
          const v = f * maxY;
          const y = yFor(v);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E6E0D4" stroke-width="1" />
            <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="pl-svg-tick">${fmtMoney(v)}</text>
          `;
        }).join("")}

        ${[0, 60, 120, 180, 240, 300, 360].map(mi => `
          <text x="${xFor(mi).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="pl-svg-tick">${mi} mi</text>
        `).join("")}

        <!-- User current weekly miles line -->
        <line x1="${userX.toFixed(1)}" y1="${padT}" x2="${userX.toFixed(1)}" y2="${H - padB}" stroke="#1A2430" stroke-dasharray="3 3" stroke-width="1.2" opacity="0.55" />
        <text x="${Math.min(W - 46, Math.max(padL + 36, userX)).toFixed(1)}" y="${padT + 10}" text-anchor="middle" class="pl-svg-pinlabel" fill="#1A2430">You (${currentWeeklyMiles} mi/wk)</text>

        <path d="${pathFor("currentCar")}" fill="none" stroke="#C24E32" stroke-width="2.8" />
        <path d="${pathFor("usedCar")}" fill="none" stroke="#B87A1E" stroke-width="2.4" stroke-dasharray="5 4" />
        <path d="${pathFor("transitMix")}" fill="none" stroke="#236B59" stroke-width="2.8" />
      </svg>
      <div class="pl-chart-legend">
        <span><i style="background:#C24E32"></i>Your Current Car</span>
        <span><i style="background:#B87A1E"></i>Paid-Off Used Car</span>
        <span><i style="background:#236B59"></i>Transit + Rideshare + Rentals</span>
      </div>
    `;
  }

  function renderOutputs() {
    const s = getState();
    const ct = s.carTransit;
    const res = computeCarVsTransit(ct);

    container.querySelectorAll("[data-car-arch]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.carArch === ct.archetype);
    });

    const setO = (k, t) => {
      const el = container.querySelector(`[data-ct-out="${k}"]`);
      if (el) el.textContent = t;
    };
    setO("depreciationAndLoan", `${fmtMoney(ct.depreciationAndLoan)}/mo`);
    setO("insuranceMonthly", `${fmtMoney(ct.insuranceMonthly)}/mo`);
    setO("weeklyMiles", `${ct.weeklyMiles} mi/wk (${fmtMoney(res.fuelMonthly)}/mo gas)`);
    setO("mpg", `${ct.mpg} MPG`);
    setO("maintenanceMonthly", `${fmtMoney(ct.maintenanceMonthly)}/mo`);
    setO("parkingMonthly", `${fmtMoney(ct.parkingMonthly)}/mo`);
    setO("regTollsMonthly", `${fmtMoney(ct.regTollsMonthly)}/mo`);
    setO("transitPassMonthly", `${fmtMoney(ct.transitPassMonthly)}/mo`);
    setO("ridesharePerMonth", `${ct.ridesharePerMonth}/mo (${fmtMoney(ct.ridesharePerMonth * ct.rideshareAvgCost)})`);
    setO("rentalDaysPerYear", `${ct.rentalDaysPerYear} days/yr`);
    setO("amtrakTripsPerYear", `${ct.amtrakTripsPerYear} trips/yr`);
    setO("ebikeMonthly", `${fmtMoney(ct.ebikeMonthly)}/mo`);

    q("#ctParkedPill").textContent = `Parked ~${res.parkedPct}% of the week`;

    q("#ctSummaryStage").innerHTML = `
      <div class="pl-kpi-strip pl-kpi-strip-4">
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">True Monthly Car Cost</span>
          <strong class="pl-kpi-num">${fmtMoney(res.carTotalMonthly)}<small>/mo</small></strong>
          <span class="pl-kpi-sub">${fmtMoney(res.carTotalAnnual)}/yr &bull; $${res.costPerMile.toFixed(2)} per mile driven</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Car-Free Mobility Wallet</span>
          <strong class="pl-kpi-num is-good">${fmtMoney(res.walletTotalMonthly)}<small>/mo</small></strong>
          <span class="pl-kpi-sub">${fmtMoney(res.walletTotalAnnual)}/yr (Transit + Ubers + Rentals + Rail)</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Unspent Cash Surplus</span>
          <strong class="pl-kpi-num ${res.monthlySavings >= 0 ? "is-good" : "is-warn"}">${fmtMoney(res.monthlySavings, { signed: true })}<small>/mo</small></strong>
          <span class="pl-kpi-sub">${res.monthlySavings >= 0 ? `= ${fmtMoney(res.tenYearCompounded)} invested over 10 yrs @ 7.5%` : "Your current wallet mix costs more than owning"}</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">${jargonTag("Break-Even Mileage", "Used-Car Break-Even")}</span>
          <strong class="pl-kpi-num">~${res.breakEvenUsedWeeklyMi}<small> mi/wk</small></strong>
          <span class="pl-kpi-sub">Above ~${res.breakEvenUsedWeeklyMi} mi/wk, a paid-off used car beats rideshare</span>
        </div>
      </div>
    `;

    const maxB = Math.max(res.carTotalMonthly, 1);
    q("#ctCarBuckets").innerHTML = `
      <h4 class="pl-mini-head">Where Every Dollar Actually Goes</h4>
      ${res.buckets.map(b => `
        <div class="pl-meter-row">
          <div class="pl-meter-labels">
            <span>${escapeHtml(b.label)}</span>
            <strong class="pl-mono">${fmtMoney(b.val)}/mo (${Math.round((b.val / maxB) * 100)}%)</strong>
          </div>
          <div class="pl-meter-track">
            <div class="pl-meter-fill" style="width:${((b.val / maxB) * 100).toFixed(1)}%;background:${b.color}"></div>
          </div>
        </div>
      `).join("")}
    `;

    const walletMax = Math.max(res.carTotalMonthly, res.walletTotalMonthly, 1);
    q("#ctWalletVisual").innerHTML = `
      <div class="pl-wallet-bar-wrap">
        <div class="pl-stack-meta">
          <strong>Your Car Budget vs. Mobility Wallet</strong>
          <span class="pl-mono">${fmtMoney(res.walletTotalMonthly)} used of ${fmtMoney(res.carTotalMonthly)}</span>
        </div>
        <div class="pl-stack-track">
          ${res.walletItems.filter(w => w.val > 0).map(w => `
            <div class="pl-stack-seg" style="width:${((w.val / walletMax) * 100).toFixed(2)}%;background:${w.color}" title="${w.label}: ${fmtMoney(w.val)}/mo">
              ${(w.val / walletMax) > 0.13 ? `<span>${fmtMoney(w.val)}</span>` : ""}
            </div>
          `).join("")}
          ${res.monthlySavings > 0 ? `
            <div class="pl-stack-seg is-surplus" style="width:${((res.monthlySavings / walletMax) * 100).toFixed(2)}%" title="Unspent Cash Kept: ${fmtMoney(res.monthlySavings)}/mo">
              <span>+${fmtMoney(res.monthlySavings)} KEPT</span>
            </div>
          ` : ""}
        </div>
        <div class="pl-legend-inline" style="margin-top:0.55rem">
          ${res.walletItems.map(w => `<span><i style="background:${w.color}"></i>${escapeHtml(w.label)}: ${fmtMoney(w.val)}</span>`).join("")}
        </div>
      </div>
    `;

    q("#ctBreakEvenCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>Honest ${jargonTag("Break-Even Mileage", "Break-Even Mileage")} Curve</h3>
          <p class="pl-micro-note">When does owning a car genuinely beat transit + rideshare? Right around <strong>${res.breakEvenUsedWeeklyMi} miles/week</strong> for a paid-off used sedan (or <strong>${res.breakEvenCurrentWeeklyMi} mi/wk</strong> for your current car).</p>
        </div>
      </div>
      ${buildBreakEvenSvg(res, ct.weeklyMiles)}
    `;
  }

  syncInputsFromState();
  renderOutputs();

  return {
    syncFromState() {
      syncInputsFromState();
      renderOutputs();
    }
  };
}
