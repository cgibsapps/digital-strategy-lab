/**
 * Module 01: Big City Worth-It Grader
 * Split-screen "Sticker Price vs. True Life Ledger" + Access & Serendipity Multiplier + SVG Worth-It Quadrant.
 */

import { WALKABLE_CITIES, CAR_PRESETS, CAR_DEPENDENT_CITIES } from "../../data/placeBenchmarks.js";
import {
  URBAN_PRIORITY_KEYS,
  SPACE_PRIORITY_KEYS,
  computeWorthItAnalysis
} from "../utils/worthItMath.js";
import { fmtMoney, clamp, escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

export function mountWorthItGrader(container, getState, updateState, onProfileCityChange) {
  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 01 &bull; H+T &amp; Experiential ROI</span>
        <h2>The Big City Worth-It Grader</h2>
        <p class="pl-lead">
          Is a "high cost of living" city actually expensive, or is a "cheap" car-dependent town hiding a second rent check in cars, gas, and unpaid highway hours? Compare both wallets alongside what actually makes your week feel alive.
        </p>
      </div>
      <div class="pl-hero-switch-wrap">
        <div class="pl-segmented" role="group" aria-label="Cost comparison view mode">
          <button type="button" class="pl-seg-btn" data-reveal-mode="sticker" aria-pressed="false">
            Sticker Rent Only
          </button>
          <button type="button" class="pl-seg-btn is-active" data-reveal-mode="true" aria-pressed="true">
            Reveal Hidden Costs (${jargonTag("H+T Index", "H+T")} + Time)
          </button>
        </div>
        <span class="pl-micro-hint">Flip back and forth to watch the "cheap move" illusion appear and vanish.</span>
      </div>
    </div>

    <!-- Live Headline Banner & Quadrant Stage -->
    <div id="wiHeroStage" class="pl-wi-hero-stage" aria-live="polite"></div>

    <!-- Two-Column Interactive Workspace -->
    <div class="pl-two-col">
      <!-- Column A: Wallet & Commute Inputs -->
      <section class="pl-card" aria-labelledby="wiColAHeading">
        <div class="pl-card-head">
          <div>
            <span class="pl-step-tag">Column A</span>
            <h3 id="wiColAHeading">The True Wallet &amp; Time Audit</h3>
          </div>
          <span class="pl-pill-muted">Auto-synced with top Profile</span>
        </div>

        <div class="pl-compare-inputs">
          <div class="pl-place-box is-city">
            <div class="pl-place-box-label">Place A &bull; Walkable City</div>
            <label class="pl-field">
              <span>City Benchmark</span>
              <select id="wiCityASelect" class="pl-select">
                ${WALKABLE_CITIES.map(c => `<option value="${c.id}">${escapeHtml(c.name)} (${escapeHtml(c.tier)})</option>`).join("")}
              </select>
            </label>
            <label class="pl-field">
              <span>Monthly Housing <strong data-readout="cityAHousing"></strong></span>
              <input id="wiCityAHousing" type="range" min="1100" max="5500" step="50">
            </label>
            <label class="pl-field">
              <span>Cars Owned in City</span>
              <select id="wiCityCars" class="pl-select">
                ${Object.entries(CAR_PRESETS).map(([k, v]) => `<option value="${k}">${escapeHtml(v.label)}</option>`).join("")}
              </select>
            </label>
            <label class="pl-field">
              <span>Transit + Rideshare/mo <strong data-readout="cityATransit"></strong></span>
              <input id="wiCityATransit" type="range" min="0" max="700" step="10">
            </label>
            <label class="pl-field">
              <span>Weekly Commute &amp; Errands <strong data-readout="cityACommuteHrs"></strong></span>
              <input id="wiCityACommuteHrs" type="range" min="0" max="15" step="0.5">
            </label>
          </div>

          <div class="pl-place-box is-suburb">
            <div class="pl-place-box-label">Place B &bull; Car-Dependent / Lower-COL</div>
            <label class="pl-field">
              <span>Benchmark Area</span>
              <select id="wiCityBSelect" class="pl-select">
                ${CAR_DEPENDENT_CITIES.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("")}
              </select>
            </label>
            <label class="pl-field">
              <span>Monthly Housing <strong data-readout="cityBHousing"></strong></span>
              <input id="wiCityBHousing" type="range" min="900" max="4200" step="50">
            </label>
            <label class="pl-field">
              <span>Cars Needed Here</span>
              <select id="wiSuburbCars" class="pl-select">
                ${Object.entries(CAR_PRESETS).map(([k, v]) => `<option value="${k}">${escapeHtml(v.label)}</option>`).join("")}
              </select>
            </label>
            <label class="pl-field">
              <span>Weekly Driving &amp; Errands <strong data-readout="cityBCommuteHrs"></strong></span>
              <input id="wiCityBCommuteHrs" type="range" min="1" max="22" step="0.5">
            </label>
            <label class="pl-field">
              <span>Airport / Event Drive Friction <strong data-readout="cityBFrictionMonthly"></strong></span>
              <input id="wiCityBFriction" type="range" min="0" max="350" step="10">
            </label>
          </div>
        </div>

        <div class="pl-sub-control-bar">
          <label class="pl-field pl-field-inline">
            <span>
              How much do you value unpaid commute hours?
              <small>(% of your ${jargonTag("Effective Hourly Rate", "after-tax wage")})</small>
              <strong data-readout="timeValuePct"></strong>
            </span>
            <input id="wiTimeValuePct" type="range" min="0" max="100" step="5">
          </label>
          <p class="pl-micro-note">Set to 0% if you only want pure cash-out-the-door H+T math with zero time valuation.</p>
        </div>

        <div id="wiBreakdownBars" class="pl-breakdown-wrap"></div>
      </section>

      <!-- Column B: Experiential & Space Priorities -->
      <section class="pl-card" aria-labelledby="wiColBHeading">
        <div class="pl-card-head">
          <div>
            <span class="pl-step-tag">Column B</span>
            <h3 id="wiColBHeading">What Actually Energizes Your Week?</h3>
          </div>
          <span class="pl-pill-muted">1 = Meh &bull; 5 = Essential</span>
        </div>

        <p class="pl-micro-note">
          Be ruthlessly honest. If you love quiet evenings, a big garage, and rarely go to concerts, dial down the urban sliders, the engine will reward the lower-COL town cleanly.
        </p>

        <div class="pl-priority-group">
          <h4 class="pl-group-title is-city">Urban Access &amp; ${jargonTag("Serendipity Dividend", "Serendipity")}</h4>
          <div class="pl-priority-list">
            ${URBAN_PRIORITY_KEYS.map(item => `
              <label class="pl-prio-row" title="${escapeHtml(item.hint)}">
                <div class="pl-prio-text">
                  <span>${escapeHtml(item.label)}</span>
                  <small>${escapeHtml(item.hint)}</small>
                </div>
                <div class="pl-prio-ctrl">
                  <input type="range" min="1" max="5" step="1" data-priority-key="${item.key}">
                  <strong class="pl-prio-val" data-prio-val="${item.key}">3</strong>
                </div>
              </label>
            `).join("")}
          </div>
        </div>

        <div class="pl-priority-group">
          <h4 class="pl-group-title is-suburb">Space, Quiet &amp; Lower Overhead</h4>
          <div class="pl-priority-list">
            ${SPACE_PRIORITY_KEYS.map(item => `
              <label class="pl-prio-row" title="${escapeHtml(item.hint)}">
                <div class="pl-prio-text">
                  <span>${escapeHtml(item.label)}</span>
                  <small>${escapeHtml(item.hint)}</small>
                </div>
                <div class="pl-prio-ctrl">
                  <input type="range" min="1" max="5" step="1" data-priority-key="${item.key}">
                  <strong class="pl-prio-val" data-prio-val="${item.key}">3</strong>
                </div>
              </label>
            `).join("")}
          </div>
        </div>

        <div class="pl-card-footer-actions">
          <button type="button" id="wiCopyVerdictBtn" class="pl-btn pl-btn-primary">Copy My Place Verdict</button>
        </div>
      </section>
    </div>
  `;

  // Wire controls
  const q = sel => container.querySelector(sel);

  container.querySelectorAll("[data-reveal-mode]").forEach(btn => {
    btn.addEventListener("click", () => {
      const reveal = btn.dataset.revealMode === "true";
      updateState(s => { s.worthIt.revealHiddenCosts = reveal; });
      renderOutputs();
    });
  });

  q("#wiCityASelect").addEventListener("change", e => {
    updateState(s => { s.profile.walkableCityId = e.target.value; });
    onProfileCityChange();
  });

  q("#wiCityBSelect").addEventListener("change", e => {
    updateState(s => { s.profile.carDependentCityId = e.target.value; });
    onProfileCityChange();
  });

  q("#wiCityCars").addEventListener("change", e => {
    updateState(s => { s.profile.cityCars = e.target.value; });
    renderOutputs();
  });

  q("#wiSuburbCars").addEventListener("change", e => {
    updateState(s => { s.profile.suburbCars = e.target.value; });
    renderOutputs();
  });

  const bindRange = (id, key) => {
    q(id).addEventListener("input", e => {
      const val = Number(e.target.value);
      updateState(s => { s.worthIt[key] = val; });
      renderOutputs();
    });
  };
  bindRange("#wiCityAHousing", "cityAHousing");
  bindRange("#wiCityATransit", "cityATransit");
  bindRange("#wiCityACommuteHrs", "cityACommuteHrs");
  bindRange("#wiCityBHousing", "cityBHousing");
  bindRange("#wiCityBCommuteHrs", "cityBCommuteHrs");
  bindRange("#wiCityBFriction", "cityBFrictionMonthly");
  bindRange("#wiTimeValuePct", "timeValuePct");

  container.querySelectorAll("[data-priority-key]").forEach(input => {
    input.addEventListener("input", e => {
      const key = input.dataset.priorityKey;
      const val = Number(e.target.value);
      updateState(s => { s.worthIt.priorities[key] = val; });
      const badge = container.querySelector(`[data-prio-val="${key}"]`);
      if (badge) badge.textContent = String(val);
      renderOutputs();
    });
  });

  q("#wiCopyVerdictBtn").addEventListener("click", () => {
    const res = computeWorthItAnalysis(getState());
    const text = [
      `THE PLACE LEDGER, Big City Worth-It Verdict`,
      `${res.cityA.name} vs. ${res.cityB.name}`,
      `Grade: ${res.grade} (${res.quadrant}), Winner: ${res.winner}`,
      `Sticker Rent Gap: ${fmtMoney(res.stickerRentDelta, { signed: true })}/mo`,
      `Pure Cash H+T Gap (Housing + Cars + Transit): ${fmtMoney(res.cashHTDelta, { signed: true })}/mo`,
      `True Adjusted Ledger Gap (incl. Commute Time): ${fmtMoney(res.trueNetDelta, { signed: true })}/mo`,
      `Lifestyle Fit: ${res.cityA.name} ${res.cityAFitScore}/100 vs. ${res.cityB.name} ${res.cityBFitScore}/100`,
      `Takeaway: ${res.summary}`
    ].join("\n");
    copyToClipboard(text, "Copied Place Verdict to clipboard");
  });

  function syncInputsFromState() {
    const s = getState();
    q("#wiCityASelect").value = s.profile.walkableCityId;
    q("#wiCityBSelect").value = s.profile.carDependentCityId;
    q("#wiCityCars").value = s.profile.cityCars;
    q("#wiSuburbCars").value = s.profile.suburbCars;

    q("#wiCityAHousing").value = s.worthIt.cityAHousing;
    q("#wiCityATransit").value = s.worthIt.cityATransit;
    q("#wiCityACommuteHrs").value = s.worthIt.cityACommuteHrs;
    q("#wiCityBHousing").value = s.worthIt.cityBHousing;
    q("#wiCityBCommuteHrs").value = s.worthIt.cityBCommuteHrs;
    q("#wiCityBFriction").value = s.worthIt.cityBFrictionMonthly;
    q("#wiTimeValuePct").value = s.worthIt.timeValuePct;

    Object.entries(s.worthIt.priorities).forEach(([k, v]) => {
      const inp = container.querySelector(`[data-priority-key="${k}"]`);
      const badge = container.querySelector(`[data-prio-val="${k}"]`);
      if (inp) inp.value = v;
      if (badge) badge.textContent = String(v);
    });
  }

  function buildQuadrantSvg(res) {
    // Map trueNetDelta (-900 .. +1400) -> X (44 .. 336)
    // Map fitAdvantageCity (-40 .. +40) -> Y (216 .. 28) (higher = city fits better)
    const xNorm = clamp((res.trueNetDelta - (-900)) / (1400 - (-900)), 0, 1);
    const yNorm = clamp((res.fitAdvantageCity - (-40)) / (40 - (-40)), 0, 1);
    const px = 44 + xNorm * 292;
    const py = 216 - yNorm * 188;

    // Reference lines: X = $150/mo neutral threshold, Y = 0 fit tie
    const xZero = 44 + ((150 - (-900)) / 2300) * 292;
    const yZero = 216 - ((0 - (-40)) / 80) * 188;

    const pinColor = res.tone === "city" ? "#236B59" : res.tone === "suburb" ? "#334E68" : "#C24E32";

    return `
      <svg viewBox="0 0 380 250" class="pl-quad-svg" role="img" aria-label="Worth-It Quadrant plotting true net cost difference against personal lifestyle fit">
        <!-- Quadrant Tints -->
        <rect x="44" y="24" width="${(xZero - 44).toFixed(1)}" height="${(yZero - 24).toFixed(1)}" fill="#E3F2EC" opacity="0.85" />
        <rect x="${xZero.toFixed(1)}" y="24" width="${(336 - xZero).toFixed(1)}" height="${(yZero - 24).toFixed(1)}" fill="#FDF6E7" opacity="0.85" />
        <rect x="44" y="${yZero.toFixed(1)}" width="${(xZero - 44).toFixed(1)}" height="${(220 - yZero).toFixed(1)}" fill="#EDF1F5" opacity="0.85" />
        <rect x="${xZero.toFixed(1)}" y="${yZero.toFixed(1)}" width="${(336 - xZero).toFixed(1)}" height="${(220 - yZero).toFixed(1)}" fill="#FCECE8" opacity="0.85" />

        <!-- Outer Frame -->
        <rect x="44" y="24" width="292" height="196" fill="none" stroke="#D5CEC0" stroke-width="1.2" rx="4" />

        <!-- Crosshairs -->
        <line x1="${xZero.toFixed(1)}" y1="24" x2="${xZero.toFixed(1)}" y2="220" stroke="#9E9689" stroke-dasharray="4 3" stroke-width="1" />
        <line x1="44" y1="${yZero.toFixed(1)}" x2="336" y2="${yZero.toFixed(1)}" stroke="#9E9689" stroke-dasharray="4 3" stroke-width="1" />

        <!-- Quadrant Labels -->
        <text x="52" y="40" class="pl-svg-qlabel" fill="#1D594A">URBAN BARGAIN</text>
        <text x="328" y="40" text-anchor="end" class="pl-svg-qlabel" fill="#8A5A12">EARNED PREMIUM</text>
        <text x="52" y="210" class="pl-svg-qlabel" fill="#334E68">QUIET SPACE WIN</text>
        <text x="328" y="210" text-anchor="end" class="pl-svg-qlabel" fill="#A03A22">SUBURB / MISMATCH</text>

        <!-- Axis Captions -->
        <text x="190" y="240" text-anchor="middle" class="pl-svg-axis">
          &larr; City Cheaper After Cars &nbsp;&bull;&nbsp; True Net Cost &nbsp;&bull;&nbsp; City Pricier &rarr;
        </text>
        <text x="15" y="122" text-anchor="middle" transform="rotate(-90 15 122)" class="pl-svg-axis">
          Suburb Fits &larr; Life Fit &rarr; City Fits
        </text>

        <!-- User Pin -->
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="15" fill="${pinColor}" opacity="0.18" />
        <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="7" fill="${pinColor}" stroke="#FFFDF9" stroke-width="2.5" />
        <text x="${px.toFixed(1)}" y="${(py - 12).toFixed(1)}" text-anchor="middle" class="pl-svg-pinlabel" fill="#1A2430">YOU (${res.grade})</text>
      </svg>
    `;
  }

  function renderOutputs() {
    const s = getState();
    const res = computeWorthItAnalysis(s);
    const reveal = s.worthIt.revealHiddenCosts;

    // Update segmented button active state
    container.querySelectorAll("[data-reveal-mode]").forEach(btn => {
      const isActive = (btn.dataset.revealMode === "true") === reveal;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    // Update numeric readouts
    const setR = (name, text) => {
      const el = container.querySelector(`[data-readout="${name}"]`);
      if (el) el.textContent = text;
    };
    setR("cityAHousing", `${fmtMoney(res.cityAHousing)}/mo`);
    setR("cityATransit", `${fmtMoney(res.cityATransit)}/mo`);
    setR("cityACommuteHrs", `${s.worthIt.cityACommuteHrs} hrs/wk`);
    setR("cityBHousing", `${fmtMoney(res.cityBHousing)}/mo`);
    setR("cityBCommuteHrs", `${s.worthIt.cityBCommuteHrs} hrs/wk`);
    setR("cityBFrictionMonthly", `${fmtMoney(res.cityBFriction)}/mo`);
    setR("timeValuePct", `${s.worthIt.timeValuePct}% (~${fmtMoney(res.afterTaxHourly * (s.worthIt.timeValuePct / 100), { decimals: 0 })}/hr)`);

    // Active displayed delta based on Sticker vs Reveal Hidden Costs toggle
    const shownCityTotal = reveal ? res.cityATrueTotal : res.cityAHousing;
    const shownSuburbTotal = reveal ? res.cityBTrueTotal : res.cityBHousing;
    const shownDelta = shownCityTotal - shownSuburbTotal;
    const deltaLabel = reveal ? "True Adjusted Gap (H+T + Time)" : "Sticker Housing Mirage";
    const deltaExplainer = reveal
      ? (res.hiddenOffset > 0
          ? `Cars & driving erased ${fmtMoney(res.hiddenOffset)}/mo of ${res.cityB.name}'s sticker advantage.`
          : `City car & housing costs add ${fmtMoney(Math.abs(res.hiddenOffset))}/mo beyond base rent.`)
      : `Ignoring cars & drive time makes ${res.cityB.name} look ${fmtMoney(Math.abs(res.stickerRentDelta))}/mo ${res.stickerRentDelta >= 0 ? "cheaper" : "pricier"}. Click "Reveal Hidden Costs" above.`;

    q("#wiHeroStage").innerHTML = `
      <div class="pl-verdict-banner is-${res.tone}">
        <div class="pl-verdict-left">
          <div class="pl-grade-badge is-${res.tone}">
            <span class="pl-grade-letter">${escapeHtml(res.grade)}</span>
            <span class="pl-grade-sub">${escapeHtml(res.quadrant)}</span>
          </div>
          <div>
            <div class="pl-verdict-kicker">
              ${escapeHtml(res.cityA.name)} vs. ${escapeHtml(res.cityB.name)} &bull; Verdict: <strong>${escapeHtml(res.winner)}</strong>
            </div>
            <h3 class="pl-verdict-headline">${escapeHtml(res.headline)}</h3>
            <p class="pl-verdict-copy">${escapeHtml(res.summary)}</p>
          </div>
        </div>

        <div class="pl-quad-box">
          ${buildQuadrantSvg(res)}
        </div>
      </div>

      <div class="pl-kpi-strip">
        <div class="pl-kpi-card ${reveal ? "" : "is-illusion"}">
          <span class="pl-kpi-label">${deltaLabel}</span>
          <strong class="pl-kpi-num ${shownDelta <= 0 ? "is-good" : ""}">${fmtMoney(shownDelta, { signed: true })}<small>/mo</small></strong>
          <span class="pl-kpi-sub">${escapeHtml(deltaExplainer)}</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Pure Cash ${jargonTag("H+T Index", "H+T")} Gap</span>
          <strong class="pl-kpi-num ${res.cashHTDelta <= 0 ? "is-good" : ""}">${fmtMoney(res.cashHTDelta, { signed: true })}<small>/mo</small></strong>
          <span class="pl-kpi-sub">${fmtMoney(res.cityACashHT)} vs. ${fmtMoney(res.cityBCashHT)} (zero time valuation)</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Personal Life-Fit Score</span>
          <strong class="pl-kpi-num">${res.cityAFitScore} <small>vs.</small> ${res.cityBFitScore}</strong>
          <span class="pl-kpi-sub">${escapeHtml(res.cityA.name)} vs. ${escapeHtml(res.cityB.name)} (out of 100)</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Access &amp; Time Dividend</span>
          <strong class="pl-kpi-num">+${res.extraUrbanExperiencesYr}<small> outings/yr</small></strong>
          <span class="pl-kpi-sub">
            ${res.effectiveCostPerExtraExp > 0 ? `~${fmtMoney(res.effectiveCostPerExtraExp)}/extra walkable outing` : "$0 net extra cost per outing"}
            &bull; ${res.extraDrivingHoursYr >= 0 ? `${res.extraDrivingHoursYr} fewer drive hrs/yr` : `${Math.abs(res.extraDrivingHoursYr)} more city transit hrs/yr`}
          </span>
        </div>
      </div>
    `;

    // Stacked comparison bar chart (Housing vs Cars/Transit vs Commute Time vs Friction)
    const maxTotal = Math.max(res.cityATrueTotal, res.cityBTrueTotal, 1);
    const barRow = (name, housing, cars, transit, time, friction, total, isCity) => {
      const segs = reveal
        ? [
            { label: "Housing", val: housing, color: isCity ? "#334E68" : "#5A6B7C" },
            { label: "Cars", val: cars, color: "#C24E32" },
            { label: "Transit/Uber", val: transit, color: "#236B59" },
            { label: "Time Cost", val: time, color: "#C27D28" },
            { label: "Drive Friction", val: friction, color: "#8B5E3C" }
          ]
        : [{ label: "Sticker Housing Only", val: housing, color: isCity ? "#334E68" : "#5A6B7C" }];
      const shownTotal = reveal ? total : housing;
      return `
        <div class="pl-stack-row">
          <div class="pl-stack-meta">
            <strong>${escapeHtml(name)}</strong>
            <span class="pl-mono">${fmtMoney(shownTotal)}/mo</span>
          </div>
          <div class="pl-stack-track">
            ${segs.filter(sg => sg.val > 0).map(sg => `
              <div class="pl-stack-seg" style="width:${((sg.val / maxTotal) * 100).toFixed(2)}%;background:${sg.color}" title="${sg.label}: ${fmtMoney(sg.val)}/mo">
                ${(sg.val / maxTotal) > 0.12 ? `<span>${fmtMoney(sg.val)}</span>` : ""}
              </div>
            `).join("")}
          </div>
        </div>
      `;
    };

    q("#wiBreakdownBars").innerHTML = `
      <div class="pl-stack-head">
        <h4>${reveal ? "Monthly Cost Stack (Housing + Cars + Transit + Commute Time)" : "Sticker Rent Comparison (Hidden Costs Masked)"}</h4>
        <div class="pl-legend-inline">
          <span><i style="background:#334E68"></i>Housing</span>
          ${reveal ? `
            <span><i style="background:#C24E32"></i>Cars</span>
            <span><i style="background:#236B59"></i>Transit/Uber</span>
            <span><i style="background:#C27D28"></i>Time</span>
            <span><i style="background:#8B5E3C"></i>Friction</span>
          ` : ""}
        </div>
      </div>
      ${barRow(res.cityA.name, res.cityAHousing, res.cityACarCash, res.cityATransit, res.cityATimeCostMonthly, res.cityAFriction, res.cityATrueTotal, true)}
      ${barRow(res.cityB.name, res.cityBHousing, res.cityBCarCash, res.cityBTransit, res.cityBTimeCostMonthly, res.cityBFriction, res.cityBTrueTotal, false)}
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
