/**
 * Module 10: The Relocation Reality Simulator ("Should I Actually Move?")
 * Synthesis Capstone: 5-Yr Cumulative Cash & Life-Adjusted Curve + 4-Pillar Executive Scorecard + Brief Export.
 */

import { getAllPlaces } from "../../data/placeBenchmarks.js";
import { RELOCATION_SCENARIOS, computeRelocationSimulation } from "../utils/relocationMath.js";
import { fmtMoney, fmtCompactMoney, escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

export function mountRelocationSimulator(container, getState, updateState) {
  const allPlaces = getAllPlaces();

  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 10 &bull; Final Synthesis Capstone</span>
        <h2>Relocation Reality Simulator ("Should I Actually Move?")</h2>
        <p class="pl-lead">
          Pulls your shared profile and city math into one executive <strong>Stay vs. Move</strong> decision brief—layering real ${jargonTag("State Tax Mirage", "state &amp; local tax shifts")}, upfront ${jargonTag("Moving Friction", "moving &amp; car-buying friction")}, ${jargonTag("Career Optionality", "career-switching optionality")}, and the 12&ndash;24 month ${jargonTag("Social Rebuild Lag", "Social Rebuild Lag")}.
        </p>
      </div>
      <div class="pl-chip-row" role="group" aria-label="Relocation test scenarios">
        ${RELOCATION_SCENARIOS.map(sc => `
          <button type="button" class="pl-chip-btn" data-rel-scen="${sc.id}" title="${escapeHtml(sc.tagline)}">
            ${escapeHtml(sc.label)}
          </button>
        `).join("")}
      </div>
    </div>

    <div id="relHeroStage" aria-live="polite"></div>

    <div class="pl-two-col pl-two-col-wide-right">
      <!-- Left: Move Parameters -->
      <section class="pl-card" aria-labelledby="relCtrlHead">
        <div class="pl-card-head">
          <div>
            <span class="pl-step-tag">Relocation Assumptions</span>
            <h3 id="relCtrlHead">Compare Stay vs. Move Over Time</h3>
          </div>
          <button type="button" id="relSyncProfileBtn" class="pl-btn pl-btn-ghost">Sync Top Profile</button>
        </div>

        <div class="pl-ctrl-grid">
          <label class="pl-field">
            <span>Current City (Stay)</span>
            <select id="relOrigin" class="pl-select">
              ${allPlaces.map(p => `<option value="${p.id}">${escapeHtml(p.name)} (${p.effectiveIncomeTaxPct}% inc tax)</option>`).join("")}
            </select>
          </label>
          <label class="pl-field">
            <span>Target City (Move)</span>
            <select id="relTarget" class="pl-select">
              ${allPlaces.map(p => `<option value="${p.id}">${escapeHtml(p.name)} (${p.effectiveIncomeTaxPct}% inc tax)</option>`).join("")}
            </select>
          </label>
          <label class="pl-field">
            <span>Expected Salary Change <strong data-rel-out="salaryChangePct"></strong></span>
            <input id="relSalaryPct" type="range" min="-20" max="30" step="1">
          </label>
          <label class="pl-field">
            <span>Horizon to Measure <strong data-rel-out="years"></strong></span>
            <input id="relYears" type="range" min="2" max="10" step="1">
          </label>
          <label class="pl-field">
            <span>Job Remote Portability</span>
            <select id="relPortability" class="pl-select">
              <option value="local">Local Office Dependent (Need Local Market)</option>
              <option value="hybrid">Hybrid / Partial Remote</option>
              <option value="remote">100% Portable Remote Job</option>
            </select>
          </label>
          <label class="pl-field">
            <span>Current Housing Transition</span>
            <select id="relMoveType" class="pl-select">
              <option value="renter">Renter Move (~$7k–$10k movers + overlap)</option>
              <option value="homeowner">Selling a Home (~7.5% closing + movers)</option>
            </select>
          </label>
          <label class="pl-field">
            <span>Existing Roots in Current City <strong data-rel-out="originRootsScore"></strong></span>
            <input id="relOriginRoots" type="range" min="0" max="100" step="5">
          </label>
          <label class="pl-field">
            <span>Existing Roots in Target City <strong data-rel-out="targetRootsScore"></strong></span>
            <input id="relTargetRoots" type="range" min="0" max="100" step="5">
          </label>
        </div>

        <div class="pl-sub-control-bar">
          <label class="pl-check-row">
            <input id="relBuyCar" type="checkbox">
            <span>
              <strong>Need to Buy a Car Upon Relocating</strong>
              <small>Adds ~$6,500 upfront down-payment/tax friction when leaving a car-free city for a car-dependent area.</small>
            </span>
          </label>
          <label class="pl-field" style="margin-top:0.75rem">
            <span>How heavily do you weight local social roots? <strong data-rel-out="socialWeight"></strong></span>
            <input id="relSocialWeight" type="range" min="1" max="5" step="1">
          </label>
        </div>

        <div class="pl-card-footer-actions">
          <button type="button" id="relCopyBriefBtn" class="pl-btn pl-btn-primary">Copy Executive Stay-vs-Move Brief</button>
        </div>
      </section>

      <!-- Right: 5-Year Break-Even SVG + 4-Pillar Scorecard -->
      <section class="pl-stack-col">
        <div class="pl-card" id="relChartCard"></div>
        <div class="pl-card" id="relPillarsCard"></div>
      </section>
    </div>
  `;

  const q = sel => container.querySelector(sel);

  container.querySelectorAll("[data-rel-scen]").forEach(btn => {
    btn.addEventListener("click", () => {
      const sc = RELOCATION_SCENARIOS.find(x => x.id === btn.dataset.relScen);
      if (!sc) return;
      updateState(s => {
        s.relocation = { scenarioId: sc.id, ...sc.cfg };
      });
      syncInputs();
      renderOutputs();
    });
  });

  q("#relSyncProfileBtn").addEventListener("click", () => {
    updateState(s => {
      s.relocation.originId = s.profile.walkableCityId;
      s.relocation.targetId = s.profile.carDependentCityId;
      s.relocation.scenarioId = "custom";
    });
    syncInputs();
    renderOutputs();
  });

  const bindNum = (id, key) => {
    q(id).addEventListener("input", e => {
      const v = Number(e.target.value);
      updateState(s => {
        s.relocation[key] = v;
        s.relocation.scenarioId = "custom";
      });
      renderOutputs();
    });
  };
  bindNum("#relSalaryPct", "salaryChangePct");
  bindNum("#relYears", "years");
  bindNum("#relOriginRoots", "originRootsScore");
  bindNum("#relTargetRoots", "targetRootsScore");
  bindNum("#relSocialWeight", "socialWeight");

  const bindSel = (id, key) => {
    q(id).addEventListener("change", e => {
      updateState(s => {
        s.relocation[key] = e.target.value;
        s.relocation.scenarioId = "custom";
      });
      renderOutputs();
    });
  };
  bindSel("#relOrigin", "originId");
  bindSel("#relTarget", "targetId");
  bindSel("#relPortability", "workPortability");
  bindSel("#relMoveType", "moveType");

  q("#relBuyCar").addEventListener("change", e => {
    updateState(s => {
      s.relocation.needBuyCarOnMove = e.target.checked;
      s.relocation.scenarioId = "custom";
    });
    renderOutputs();
  });

  q("#relCopyBriefBtn").addEventListener("click", () => {
    const res = computeRelocationSimulation(getState());
    const lines = [
      `THE PLACE LEDGER — Executive Stay vs. Move Brief (${res.years}-Year Horizon)`,
      `Route: ${res.origin.name} -> ${res.target.name}`,
      `Decision: ${res.decision} (Composite Move Score: ${res.compositeMoveScore}/100)`,
      `Upfront Moving & Switching Friction: -${fmtMoney(res.totalUpfrontFriction)}`,
      `Annual Recurring Cash Advantage (Income + Taxes + H+T): ${fmtMoney(res.annualRecurringCashAdvantage, { signed: true })}/yr`,
      `  • State/Local Income Tax Shift: ${fmtMoney(res.annualTaxDelta, { signed: true })}/yr`,
      `  • Housing + Transport (H+T) Shift: ${fmtMoney(res.annualHTSavings, { signed: true })}/yr`,
      `Year-${res.years} Cumulative Pure Cash Delta: ${fmtMoney(res.endCashDelta, { signed: true })} (${res.cashBreakEvenMonths ? `Breaks even at Month ${res.cashBreakEvenMonths}` : `Does not break even in ${res.years} yrs`})`,
      `Year-${res.years} Full Life-Adjusted Delta (incl. Commute, Career & Social Lag): ${fmtMoney(res.endLifeDelta, { signed: true })}`,
      `Social Rebuild Lag: ~${res.rebuildLagMonths} months`,
      `Bottom Line: ${res.summary}`
    ];
    copyToClipboard(lines.join("\n"), "Copied Executive Stay-vs-Move Brief");
  });

  function syncInputs() {
    const rel = getState().relocation;
    q("#relOrigin").value = rel.originId;
    q("#relTarget").value = rel.targetId;
    q("#relSalaryPct").value = rel.salaryChangePct;
    q("#relYears").value = rel.years;
    q("#relPortability").value = rel.workPortability;
    q("#relMoveType").value = rel.moveType;
    q("#relOriginRoots").value = rel.originRootsScore;
    q("#relTargetRoots").value = rel.targetRootsScore;
    q("#relSocialWeight").value = rel.socialWeight;
    q("#relBuyCar").checked = Boolean(rel.needBuyCarOnMove);
  }

  function buildBreakEvenSvg(res) {
    const pts = res.series;
    const allVals = pts.flatMap(p => [p.cumCashDelta, p.cumLifeDelta, 0]);
    const minV = Math.min(-15000, ...allVals) * 1.12;
    const maxV = Math.max(15000, ...allVals) * 1.12;
    const spanV = Math.max(1, maxV - minV);

    const W = 540, H = 235, padL = 62, padR = 22, padT = 22, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xFor = yr => padL + (yr / Math.max(1, res.years)) * plotW;
    const yFor = val => padT + plotH - ((val - minV) / spanV) * plotH;
    const zeroY = yFor(0);

    const pathFor = key =>
      pts.map((p, i) => `${i === 0 ? "M" : "L"}${xFor(p.year).toFixed(1)},${yFor(p[key]).toFixed(1)}`).join(" ");

    const endP = pts[pts.length - 1];
    const ticks = [0, 0.33, 0.66, 1].map(f => minV + f * spanV);

    return `
      <svg viewBox="0 0 ${W} ${H}" class="pl-line-svg" role="img" aria-label="Cumulative pure cash and full life-adjusted net advantage of moving versus staying over ${res.years} years">
        <!-- Shaded Positive (Move Ahead) vs Negative (Stay Ahead) bands -->
        <rect x="${padL}" y="${padT}" width="${plotW}" height="${Math.max(0, zeroY - padT).toFixed(1)}" fill="#E3F2EC" opacity="0.35" />
        <rect x="${padL}" y="${zeroY.toFixed(1)}" width="${plotW}" height="${Math.max(0, (padT + plotH) - zeroY).toFixed(1)}" fill="#FCECE7" opacity="0.35" />

        ${ticks.map(t => {
          const y = yFor(t);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E6E0D4" stroke-width="1" />
            <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="pl-svg-tick">${fmtCompactMoney(t)}</text>
          `;
        }).join("")}

        <!-- Break-Even $0 Line -->
        <line x1="${padL}" y1="${zeroY.toFixed(1)}" x2="${W - padR}" y2="${zeroY.toFixed(1)}" stroke="#1A2430" stroke-width="1.3" stroke-dasharray="4 3" />
        <text x="${W - padR - 4}" y="${(zeroY - 5).toFixed(1)}" text-anchor="end" class="pl-svg-pinlabel" fill="#1A2430">BREAK-EVEN ($0)</text>

        ${pts.map(p => `
          <text x="${xFor(p.year).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="pl-svg-tick">Yr ${p.year}</text>
        `).join("")}

        <path d="${pathFor("cumCashDelta")}" fill="none" stroke="#334E68" stroke-width="2.6" stroke-dasharray="6 4" />
        <path d="${pathFor("cumLifeDelta")}" fill="none" stroke="#236B59" stroke-width="3.2" stroke-linecap="round" />

        <circle cx="${xFor(endP.year).toFixed(1)}" cy="${yFor(endP.cumCashDelta).toFixed(1)}" r="4.5" fill="#334E68" />
        <circle cx="${xFor(endP.year).toFixed(1)}" cy="${yFor(endP.cumLifeDelta).toFixed(1)}" r="4.5" fill="#236B59" />
      </svg>
      <div class="pl-chart-legend">
        <span><i style="background:#334E68"></i>Pure Cash &amp; Tax Delta: <strong>${fmtMoney(endP.cumCashDelta, { signed: true })}</strong></span>
        <span><i style="background:#236B59"></i>Full Life-Adjusted Delta (incl. Time, Career &amp; Social Lag): <strong>${fmtMoney(endP.cumLifeDelta, { signed: true })}</strong></span>
      </div>
    `;
  }

  function renderOutputs() {
    const s = getState();
    const rel = s.relocation;
    const res = computeRelocationSimulation(s);

    container.querySelectorAll("[data-rel-scen]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.relScen === rel.scenarioId);
    });

    const setO = (k, t) => {
      const el = container.querySelector(`[data-rel-out="${k}"]`);
      if (el) el.textContent = t;
    };
    setO("salaryChangePct", `${rel.salaryChangePct >= 0 ? "+" : ""}${rel.salaryChangePct}% (${fmtCompactMoney(res.targetIncome)})`);
    setO("years", `${rel.years} years`);
    setO("originRootsScore", `${rel.originRootsScore}/100`);
    setO("targetRootsScore", `${rel.targetRootsScore}/100`);
    setO("socialWeight", `${rel.socialWeight}/5`);

    q("#relHeroStage").innerHTML = `
      <div class="pl-verdict-banner pl-verdict-banner-single is-${res.tone}">
        <div class="pl-verdict-left">
          <div class="pl-grade-badge is-${res.tone}">
            <span class="pl-grade-letter">${res.compositeMoveScore}</span>
            <span class="pl-grade-sub">${escapeHtml(res.decision)}</span>
          </div>
          <div>
            <div class="pl-verdict-kicker">
              Executive Stay vs. Move Brief &bull; ${escapeHtml(res.origin.name)} &rarr; ${escapeHtml(res.target.name)} (${res.years} Years)
            </div>
            <h3 class="pl-verdict-headline">${escapeHtml(res.headline)}</h3>
            <p class="pl-verdict-copy">${escapeHtml(res.summary)}</p>
          </div>
        </div>
      </div>

      <div class="pl-kpi-strip pl-kpi-strip-4">
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">${jargonTag("Moving Friction", "Upfront Moving Hit")}</span>
          <strong class="pl-kpi-num is-warn">-${fmtMoney(res.totalUpfrontFriction)}</strong>
          <span class="pl-kpi-sub">Movers/closing (${fmtMoney(res.baseMovingCosts)}) ${res.carBuyFriction !== 0 ? `+ car shift (${fmtMoney(res.carBuyFriction, { signed: true })})` : ""}</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Cash Break-Even Month</span>
          <strong class="pl-kpi-num ${res.cashBreakEvenMonths && res.cashBreakEvenMonths <= 24 ? "is-good" : "is-warn"}">${res.cashBreakEvenMonths ? `Month ${res.cashBreakEvenMonths}` : `>${res.years} Yrs`}</strong>
          <span class="pl-kpi-sub">Annual cash/tax shift: ${fmtMoney(res.annualRecurringCashAdvantage, { signed: true })}/yr</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">${jargonTag("State Tax Mirage", "State Tax")} vs. H+T</span>
          <strong class="pl-kpi-num">${fmtMoney(res.annualTaxDelta, { signed: true })}<small>/yr tax</small></strong>
          <span class="pl-kpi-sub">H+T housing+car delta: ${fmtMoney(res.annualHTSavings, { signed: true })}/yr</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">${jargonTag("Social Rebuild Lag", "Social Rebuild Lag")}</span>
          <strong class="pl-kpi-num">${res.rebuildLagMonths === 0 ? "0 mos" : `~${res.rebuildLagMonths} mos`}</strong>
          <span class="pl-kpi-sub">${res.rebuildLagMonths > 0 ? "Time to rebuild an airport-pickup local circle" : "Target city already matches your local roots"}</span>
        </div>
      </div>
    `;

    q("#relChartCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>${res.years}-Year Stay vs. Move Break-Even Trajectory</h3>
          <p class="pl-micro-note">Above $0 = Moving pulls ahead. Below $0 = Staying in <strong>${escapeHtml(res.origin.name)}</strong> wins after upfront friction and life trade-offs.</p>
        </div>
      </div>
      ${buildBreakEvenSvg(res)}
    `;

    q("#relPillarsCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>4-Pillar Executive Relocation Scorecard</h3>
          <p class="pl-micro-note">Scores above 55 favor moving to <strong>${escapeHtml(res.target.name)}</strong>; scores below 45 favor staying put.</p>
        </div>
      </div>
      ${res.pillars.map(p => {
        const col = p.score >= 60 ? "#236B59" : p.score >= 45 ? "#B87A1E" : "#C24E32";
        return `
          <div class="pl-meter-row">
            <div class="pl-meter-labels">
              <span><strong>${escapeHtml(p.label)}</strong></span>
              <strong class="pl-mono">${p.score}/100</strong>
            </div>
            <div class="pl-meter-track">
              <div class="pl-meter-fill" style="width:${p.score}%;background:${col}"></div>
            </div>
            <small class="pl-meter-cap">${escapeHtml(p.detail)}</small>
          </div>
        `;
      }).join("")}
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
