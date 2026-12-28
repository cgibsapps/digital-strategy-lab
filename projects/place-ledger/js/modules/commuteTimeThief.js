/**
 * Module 09: The Commute & Errand Time Thief
 * 365-Day Waking-Calendar Grid SVG + True Effective Hourly Wage Waterfall + Rent/Salary Equivalence.
 */

import {
  COMMUTE_PRESETS,
  MODE_INFO,
  computeCommuteTimeThief
} from "../utils/commuteTimeMath.js";
import { fmtMoney, escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

export function mountCommuteTimeThief(container, getState, updateState) {
  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 09 &bull; Wing 03: Time &amp; Relocation Capstones</span>
        <h2>The Commute &amp; Errand Time Thief</h2>
        <p class="pl-lead">
          Translate weekly driving (work + groceries + gym + weekend errands) into <strong>full 16-hour waking days stolen per year</strong>: and see how unpaid windshield hours and car bills slash your ${jargonTag("True Effective Wage", "True Effective Hourly Wage")} versus readable transit or walking.
        </p>
      </div>
      <div class="pl-chip-row" role="group" aria-label="Commute presets">
        ${COMMUTE_PRESETS.map(p => `
          <button type="button" class="pl-chip-btn" data-cm-preset="${p.id}" title="${escapeHtml(p.tagline)}">
            ${escapeHtml(p.label)}
          </button>
        `).join("")}
      </div>
    </div>

    <div id="cmHeroStage" aria-live="polite"></div>

    <div class="pl-two-col">
      <!-- Left: Commute & Errand Inputs + Wage Waterfall -->
      <section class="pl-stack-col">
        <div class="pl-card">
          <div class="pl-card-head">
            <div>
              <span class="pl-step-tag">Your Weekly Travel Load</span>
              <h3>Audit Your Commute &amp; Errand Hours</h3>
            </div>
            <span class="pl-pill-muted">Uses Income from Top Profile</span>
          </div>

          <div class="pl-ctrl-grid">
            <label class="pl-field">
              <span>One-Way Work Commute <strong data-cm-out="oneWayMins"></strong></span>
              <input id="cmOneWay" type="range" min="0" max="95" step="5">
            </label>
            <label class="pl-field">
              <span>In-Office Days / Week <strong data-cm-out="officeDaysWk"></strong></span>
              <input id="cmDays" type="range" min="0" max="5" step="1">
            </label>
            <label class="pl-field">
              <span>Weekly Errands &amp; Weekend Drives <strong data-cm-out="errandHrsWk"></strong></span>
              <input id="cmErrands" type="range" min="0.5" max="12" step="0.5">
            </label>
            <label class="pl-field">
              <span>Monthly Transport / Car Spend <strong data-cm-out="monthlyTransportCost"></strong></span>
              <input id="cmSpend" type="range" min="0" max="1600" step="25">
            </label>
            <label class="pl-field">
              <span>Primary Travel Mode</span>
              <select id="cmMode" class="pl-select">
                ${Object.entries(MODE_INFO).map(([k, v]) => `<option value="${k}">${escapeHtml(v.label)}</option>`).join("")}
              </select>
            </label>
            <label class="pl-field">
              <span>Reclaimable (Read / Exercise) <strong data-cm-out="reclaimablePct"></strong></span>
              <input id="cmReclaim" type="range" min="0" max="80" step="5">
            </label>
          </div>
          <p id="cmModeNote" class="pl-micro-note"></p>
        </div>

        <div class="pl-card" id="cmWageCard"></div>
      </section>

      <!-- Right: 365-Day Waking Calendar Block Wall -->
      <section class="pl-card" id="cmCalendarCard"></section>
    </div>
  `;

  const q = sel => container.querySelector(sel);

  container.querySelectorAll("[data-cm-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = COMMUTE_PRESETS.find(p => p.id === btn.dataset.cmPreset);
      if (!preset) return;
      updateState(s => {
        s.commuteThief = { presetId: preset.id, ...preset.cfg };
      });
      syncInputs();
      renderOutputs();
    });
  });

  const bindNum = (id, key) => {
    q(id).addEventListener("input", e => {
      const v = Number(e.target.value);
      updateState(s => {
        s.commuteThief[key] = v;
        s.commuteThief.presetId = "custom";
      });
      renderOutputs();
    });
  };
  bindNum("#cmOneWay", "oneWayMins");
  bindNum("#cmDays", "officeDaysWk");
  bindNum("#cmErrands", "errandHrsWk");
  bindNum("#cmSpend", "monthlyTransportCost");
  bindNum("#cmReclaim", "reclaimablePct");

  q("#cmMode").addEventListener("change", e => {
    const mode = e.target.value;
    const defRec = MODE_INFO[mode] ? MODE_INFO[mode].defaultReclaim : 10;
    updateState(s => {
      s.commuteThief.mode = mode;
      s.commuteThief.reclaimablePct = defRec;
      s.commuteThief.presetId = "custom";
    });
    q("#cmReclaim").value = defRec;
    renderOutputs();
  });

  function syncInputs() {
    const cm = getState().commuteThief;
    q("#cmOneWay").value = cm.oneWayMins;
    q("#cmDays").value = cm.officeDaysWk;
    q("#cmErrands").value = cm.errandHrsWk;
    q("#cmSpend").value = cm.monthlyTransportCost;
    q("#cmMode").value = cm.mode;
    q("#cmReclaim").value = cm.reclaimablePct;
  }

  function buildYearCalendarSvg(res) {
    // 365 squares arranged cleanly in 25 cols x 15 rows (365 days of your waking year)
    const cols = 25;
    const size = 12;
    const gap = 3;
    const padX = 12;
    const padY = 14;
    const deadDays = Math.min(365, Math.round(res.deadWakingDaysYr));
    const reclaimedDays = Math.min(365 - deadDays, Math.round(res.reclaimedWakingDaysYr));

    const cells = [];
    for (let d = 0; d < 365; d++) {
      const r = Math.floor(d / cols);
      const c = d % cols;
      const x = padX + c * (size + gap);
      const y = padY + r * (size + gap);
      let fill = "#E8E2D6";
      let stroke = "#D5CEC0";
      if (d < deadDays) {
        fill = "#C24E32";
        stroke = "#A33B22";
      } else if (d < deadDays + reclaimedDays) {
        fill = "#236B59";
        stroke = "#1B5244";
      }
      cells.push(`<rect x="${x}" y="${y}" width="${size}" height="${size}" rx="2.5" fill="${fill}" stroke="${stroke}" stroke-width="0.6" />`);
    }

    const W = padX * 2 + cols * (size + gap) - gap;
    const rows = Math.ceil(365 / cols);
    const H = padY * 2 + rows * (size + gap) - gap;

    return `
      <svg viewBox="0 0 ${W} ${H}" class="pl-quad-svg" role="img" aria-label="365-day visual wall showing ${res.deadWakingDaysYr} full 16-hour waking days lost to dead travel time and ${res.reclaimedWakingDaysYr} reclaimed active or readable days">
        ${cells.join("")}
      </svg>
      <div class="pl-chart-legend">
        <span><i style="background:#C24E32"></i>Dead Travel Time: <strong>${res.deadWakingDaysYr} waking days</strong> (${res.deadTimeHrsYr} hrs)</span>
        <span><i style="background:#236B59"></i>Reclaimed Read/Exercise: <strong>${res.reclaimedWakingDaysYr} days</strong> (${res.reclaimedHrsYr} hrs)</span>
        <span><i style="background:#E8E2D6"></i>Rest of Your Year (1 square = 16 waking hrs)</span>
      </div>
    `;
  }

  function renderOutputs() {
    const s = getState();
    const cm = s.commuteThief;
    const res = computeCommuteTimeThief(s.profile, cm);

    container.querySelectorAll("[data-cm-preset]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.cmPreset === cm.presetId);
    });

    const setO = (k, t) => {
      const el = container.querySelector(`[data-cm-out="${k}"]`);
      if (el) el.textContent = t;
    };
    setO("oneWayMins", `${cm.oneWayMins} min`);
    setO("officeDaysWk", `${cm.officeDaysWk} days/wk`);
    setO("errandHrsWk", `${cm.errandHrsWk} hrs/wk`);
    setO("monthlyTransportCost", `${fmtMoney(cm.monthlyTransportCost)}/mo`);
    setO("reclaimablePct", `${cm.reclaimablePct}%`);
    q("#cmModeNote").textContent = res.modeMeta.note;

    q("#cmHeroStage").innerHTML = `
      <div class="pl-verdict-banner pl-verdict-banner-single is-${res.tone}">
        <div class="pl-verdict-left">
          <div class="pl-grade-badge is-${res.tone}">
            <span class="pl-grade-letter">${res.deadWakingDaysYr}</span>
            <span class="pl-grade-sub">Waking Days Lost</span>
          </div>
          <div>
            <div class="pl-verdict-kicker">Annual ${jargonTag("Dead-Time Tax", "Dead-Time Tax")} &bull; ${res.totalTravelHrsYr} Total Travel Hours / Year</div>
            <h3 class="pl-verdict-headline">${escapeHtml(res.headline)}</h3>
            <p class="pl-verdict-copy">${escapeHtml(res.summary)}</p>
          </div>
        </div>
      </div>

      <div class="pl-kpi-strip pl-kpi-strip-4">
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Full 16-Hr Days Stolen</span>
          <strong class="pl-kpi-num ${res.deadWakingDaysYr >= 18 ? "is-warn" : "is-good"}">${res.deadWakingDaysYr}<small> days/yr</small></strong>
          <span class="pl-kpi-sub">${res.workCommuteHrsYr} commute + ${res.errandHrsYr} errand hrs (${res.reclaimedHrsYr} reclaimed)</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">${jargonTag("True Effective Wage", "True Effective Wage")}</span>
          <strong class="pl-kpi-num">${fmtMoney(res.trueEffectiveWage, { decimals: 2 })}<small>/hr</small></strong>
          <span class="pl-kpi-sub">Down ${res.wageDropPct.toFixed(1)}% from ${fmtMoney(res.nominalNetHr, { decimals: 2 })}/hr nominal take-home</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Combined Annual Time+Cash Tax</span>
          <strong class="pl-kpi-num is-warn">${fmtMoney(res.combinedAnnualTax)}<small>/yr</small></strong>
          <span class="pl-kpi-sub">${fmtMoney(res.annualTransportPerWorker)} cash + ${fmtMoney(res.hiddenTimeValueYr)} unpaid time value</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Rent / Raise Equivalence</span>
          <strong class="pl-kpi-num">${fmtMoney(res.monthlyRentBreakEven)}<small>/mo</small></strong>
          <span class="pl-kpi-sub">Monthly rent premium you could pay to eliminate this drag</span>
        </div>
      </div>
    `;

    const maxW = Math.max(res.nominalNetHr, 1);
    const barRow = (lbl, val, color, note) => `
      <div class="pl-meter-row">
        <div class="pl-meter-labels">
          <span>${lbl}</span>
          <strong class="pl-mono">${fmtMoney(val, { decimals: 2 })}/hr</strong>
        </div>
        <div class="pl-meter-track">
          <div class="pl-meter-fill" style="width:${Math.min(100, Math.max(4, (val / maxW) * 100)).toFixed(1)}%;background:${color}"></div>
        </div>
        <small class="pl-meter-cap">${note}</small>
      </div>
    `;

    q("#cmWageCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>Your Effective Hourly Wage Waterfall</h3>
          <p class="pl-micro-note">Nominal take-home pay vs. what you actually clear once unpaid travel hours and car/transit bills hit.</p>
        </div>
        <button type="button" id="cmCopyBtn" class="pl-btn pl-btn-ghost">Copy Audit</button>
      </div>
      ${barRow("1. Nominal After-Tax Wage (40h/wk)", res.nominalNetHr, "#334E68", `Based on ${fmtMoney(res.nominalGrossHr, { decimals: 2 })}/hr gross (${s.profile.householdAdults > 1 ? "per adult" : "individual"})`)}
      ${barRow("2. After Unpaid Dead-Time Travel Hours", res.wageAfterTimeOnly, "#B87A1E", `Spreading pay across +${res.deadTimeHrsYr} unpaid hrs/yr`)}
      ${barRow("3. True Effective Wage (After Transport Cash)", res.trueEffectiveWage, "#C24E32", `Subtracting ${fmtMoney(res.annualTransportPerWorker)}/yr in car/transit bills (-${fmtMoney(res.wageDropDollars, { decimals: 2 })}/hr total)`)}
    `;

    q("#cmCopyBtn").addEventListener("click", () => {
      const txt = [
        `THE PLACE LEDGER, Commute & Errand Time Thief`,
        `Full 16-Hour Waking Days Lost (Dead Time): ${res.deadWakingDaysYr} days/yr (${res.deadTimeHrsYr} hrs)`,
        `Reclaimed Active/Readable Travel: ${res.reclaimedWakingDaysYr} days/yr (${res.reclaimedHrsYr} hrs)`,
        `Effective Hourly Wage: ${fmtMoney(res.nominalNetHr, { decimals: 2 })}/hr nominal -> ${fmtMoney(res.trueEffectiveWage, { decimals: 2 })}/hr true (-${res.wageDropPct.toFixed(1)}%)`,
        `Combined Annual Transport + Time Tax: ${fmtMoney(res.combinedAnnualTax)}/yr (~${fmtMoney(res.monthlyRentBreakEven)}/mo rent equivalence)`
      ].join("\n");
      copyToClipboard(txt, "Copied Commute Time Audit");
    });

    q("#cmCalendarCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>Your 365-Day Waking Year Wall</h3>
          <p class="pl-micro-note">Each terracotta square is an entire <strong>16-hour waking day</strong> you spend locked in traffic or car errands, zero hobbies, zero rest, zero friends.</p>
        </div>
      </div>
      ${buildYearCalendarSvg(res)}
      <div class="pl-callout-note">
        <strong>The "Drive 'Til You Qualify" Trap:</strong> Moving 25 minutes farther out to save $300/month in rent sounds clever on a listing page, until you realize you just traded <strong>~12 full waking days a year</strong> (nearly two whole unpaid work-weeks) plus $250/month in extra gas and depreciation.
      </div>
    `;
  }

  syncInputs();
  renderOutputs();

  return {
    syncFromState() {
      syncInputs();
      renderOutputs();
    }
  };
}
