/**
 * Module 02: High-Cost City Rent vs. Buy vs. Invest Reality Engine
 * 3-Line SVG Net Worth Chart + Phantom Cost X-Ray + Renter Discipline Reality Slider.
 */

import { WALKABLE_CITIES } from "../../data/placeBenchmarks.js";
import { computeRentBuySimulation } from "../utils/rentBuyMath.js";
import { fmtMoney, fmtCompactMoney, escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

const RB_PRESET_IDS = ["dc", "nyc", "sf", "chicago", "austin_core", "philly", "pittsburgh"];

export function mountRentBuyInvest(container, getState, updateState) {
  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 02 &bull; Housing Wealth Reality Engine</span>
        <h2>Rent vs. Buy vs. Invest</h2>
        <p class="pl-lead">
          At late-2026 mortgage rates (~7.15%), buying in a high-cost city carries steep ${jargonTag("Phantom Costs", "unrecoverable phantom costs")}. Compare Buying against Renting + Investing the difference—and test honestly whether you'd actually invest the spread or spend it.
        </p>
      </div>
      <div class="pl-chip-row" id="rbCityChips" role="group" aria-label="City housing presets">
        ${RB_PRESET_IDS.map(id => {
          const c = WALKABLE_CITIES.find(x => x.id === id);
          return c ? `<button type="button" class="pl-chip-btn" data-rb-city="${c.id}">${escapeHtml(c.name.split(" /")[0])}</button>` : "";
        }).join("")}
      </div>
    </div>

    <div id="rbSummaryStage" aria-live="polite"></div>

    <div class="pl-two-col pl-two-col-wide-right">
      <!-- Left: Controls -->
      <section class="pl-card" aria-labelledby="rbCtrlHead">
        <div class="pl-card-head">
          <h3 id="rbCtrlHead">Assumptions &amp; Reality Check</h3>
          <span class="pl-pill-muted" id="rbHorizonPill">10-Year Horizon</span>
        </div>

        <div class="pl-discipline-spotlight">
          <label class="pl-field">
            <span>
              <strong>Behavioral Candor:</strong> ${jargonTag("Renter Discipline", "Renter Discipline Rate")}
              <strong class="pl-accent-num" data-rb-out="renterDisciplinePct">75%</strong>
            </span>
            <input id="rbDiscipline" type="range" min="0" max="100" step="5">
          </label>
          <p class="pl-micro-note">
            What share of the monthly cash saved by renting will you <em>actually</em> auto-invest into an index fund instead of spending on nicer travel/dinners? Slide down to 25% to see why buying acts as forced savings.
          </p>
        </div>

        <div class="pl-ctrl-grid">
          <label class="pl-field">
            <span>Home Purchase Price <strong data-rb-out="homePrice"></strong></span>
            <input id="rbHomePrice" type="range" min="220000" max="1500000" step="10000">
          </label>
          <label class="pl-field">
            <span>Comparable Monthly Rent <strong data-rb-out="monthlyRent"></strong></span>
            <input id="rbMonthlyRent" type="range" min="1100" max="6000" step="50">
          </label>
          <label class="pl-field">
            <span>Down Payment <strong data-rb-out="downPaymentPct"></strong></span>
            <input id="rbDownPct" type="range" min="5" max="40" step="1">
          </label>
          <label class="pl-field">
            <span>30-Yr Mortgage Rate <strong data-rb-out="mortgageRate"></strong></span>
            <input id="rbMortgageRate" type="range" min="4.0" max="9.5" step="0.05">
          </label>
          <label class="pl-field">
            <span>Property Tax Rate <strong data-rb-out="propertyTaxRate"></strong></span>
            <input id="rbPropTax" type="range" min="0.3" max="2.8" step="0.05">
          </label>
          <label class="pl-field">
            <span>HOA / Condo Fee <strong data-rb-out="hoaMonthly"></strong></span>
            <input id="rbHoa" type="range" min="0" max="1400" step="20">
          </label>
          <label class="pl-field">
            <span>Annual Maintenance <strong data-rb-out="maintenancePct"></strong></span>
            <input id="rbMaint" type="range" min="0.5" max="2.5" step="0.25">
          </label>
          <label class="pl-field">
            <span>Home Appreciation / yr <strong data-rb-out="homeAppreciationPct"></strong></span>
            <input id="rbApprec" type="range" min="1.0" max="7.0" step="0.25">
          </label>
          <label class="pl-field">
            <span>Annual Rent Growth <strong data-rb-out="rentGrowthPct"></strong></span>
            <input id="rbRentGrowth" type="range" min="1.0" max="6.5" step="0.25">
          </label>
          <label class="pl-field">
            <span>Index Fund Return / yr <strong data-rb-out="indexReturnPct"></strong></span>
            <input id="rbIndexReturn" type="range" min="4.0" max="11.0" step="0.25">
          </label>
        </div>

        <div class="pl-card-footer-actions">
          <button type="button" id="rbCopyBriefBtn" class="pl-btn pl-btn-primary">Copy Rent vs. Buy Brief</button>
        </div>
      </section>

      <!-- Right: Charts & Phantom X-Ray -->
      <section class="pl-stack-col">
        <div class="pl-card" id="rbChartCard"></div>
        <div class="pl-card" id="rbPhantomCard"></div>
      </section>
    </div>
  `;

  const q = sel => container.querySelector(sel);

  // Preset city chips
  container.querySelectorAll("[data-rb-city]").forEach(btn => {
    btn.addEventListener("click", () => {
      const city = WALKABLE_CITIES.find(c => c.id === btn.dataset.rbCity);
      if (!city) return;
      updateState(s => {
        s.rentBuy.cityId = city.id;
        s.rentBuy.homePrice = city.medianHome;
        s.rentBuy.monthlyRent = s.profile.householdAdults >= 2 ? city.rent2BR : city.rent1BR;
        s.rentBuy.propertyTaxRate = city.propertyTaxRate;
        s.rentBuy.hoaMonthly = city.hoaMonthly;
        s.rentBuy.insuranceAnnual = city.insuranceAnnual;
      });
      syncInputsFromState();
      renderOutputs();
    });
  });

  const bindRange = (id, key) => {
    q(id).addEventListener("input", e => {
      const val = Number(e.target.value);
      updateState(s => { s.rentBuy[key] = val; });
      renderOutputs();
    });
  };
  bindRange("#rbDiscipline", "renterDisciplinePct");
  bindRange("#rbHomePrice", "homePrice");
  bindRange("#rbMonthlyRent", "monthlyRent");
  bindRange("#rbDownPct", "downPaymentPct");
  bindRange("#rbMortgageRate", "mortgageRate");
  bindRange("#rbPropTax", "propertyTaxRate");
  bindRange("#rbHoa", "hoaMonthly");
  bindRange("#rbMaint", "maintenancePct");
  bindRange("#rbApprec", "homeAppreciationPct");
  bindRange("#rbRentGrowth", "rentGrowthPct");
  bindRange("#rbIndexReturn", "indexReturnPct");

  q("#rbCopyBriefBtn").addEventListener("click", () => {
    const s = getState();
    const res = computeRentBuySimulation(s.rentBuy, s.profile.horizonYears);
    const lines = [
      `THE PLACE LEDGER — Rent vs. Buy vs. Invest (${res.years}-Yr Horizon)`,
      `Home Price: ${fmtMoney(s.rentBuy.homePrice)} (${s.rentBuy.downPaymentPct}% down @ ${s.rentBuy.mortgageRate}%) vs. Rent: ${fmtMoney(s.rentBuy.monthlyRent)}/mo`,
      `Year-1 Monthly Outflow: Owner ${fmtMoney(res.yr1OwnerCashOutflow)} vs. Renter ${fmtMoney(res.yr1RenterOutflow)} (Spread: ${fmtMoney(res.yr1MonthlySpread, { signed: true })}/mo)`,
      `Year-1 Unrecoverable Phantom Costs: Owner ${fmtMoney(res.yr1OwnerPhantom)}/mo vs. Renter ${fmtMoney(res.yr1RenterOutflow)}/mo`,
      `Year-${res.years} Net Worth:`,
      `  • Buy Home (after 7% selling costs): ${fmtMoney(res.finalPoint.buyNetWorth)}`,
      `  • Rent + Invest 100% of Spread: ${fmtMoney(res.finalPoint.rentFullNetWorth)}`,
      `  • Rent + Realistic Discipline (${s.rentBuy.renterDisciplinePct}%): ${fmtMoney(res.finalPoint.rentRealisticNetWorth)}`,
      `Verdict: ${res.verdictHeadline}`
    ];
    copyToClipboard(lines.join("\n"), "Copied Rent vs. Buy brief");
  });

  function syncInputsFromState() {
    const rb = getState().rentBuy;
    q("#rbDiscipline").value = rb.renterDisciplinePct;
    q("#rbHomePrice").value = rb.homePrice;
    q("#rbMonthlyRent").value = rb.monthlyRent;
    q("#rbDownPct").value = rb.downPaymentPct;
    q("#rbMortgageRate").value = rb.mortgageRate;
    q("#rbPropTax").value = rb.propertyTaxRate;
    q("#rbHoa").value = rb.hoaMonthly;
    q("#rbMaint").value = rb.maintenancePct;
    q("#rbApprec").value = rb.homeAppreciationPct;
    q("#rbRentGrowth").value = rb.rentGrowthPct;
    q("#rbIndexReturn").value = rb.indexReturnPct;
  }

  function buildNetWorthSvg(res, disciplinePct) {
    const pts = res.yearlySeries;
    const allVals = pts.flatMap(p => [p.buyNetWorth, p.rentFullNetWorth, p.rentRealisticNetWorth]);
    const minV = Math.min(0, ...allVals);
    const maxV = Math.max(100000, ...allVals) * 1.08;
    const spanV = Math.max(1, maxV - minV);

    const W = 540, H = 245, padL = 62, padR = 24, padT = 22, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const xFor = yr => padL + (yr / Math.max(1, res.years)) * plotW;
    const yFor = val => padT + plotH - ((val - minV) / spanV) * plotH;

    const pathFor = key =>
      pts.map((p, i) => `${i === 0 ? "M" : "L"}${xFor(p.year).toFixed(1)},${yFor(p[key]).toFixed(1)}`).join(" ");

    // Horizontal grid lines (4 ticks)
    const ticks = [0, 0.33, 0.66, 1].map(frac => minV + frac * spanV);
    const finalP = pts[pts.length - 1];

    return `
      <svg viewBox="0 0 ${W} ${H}" class="pl-line-svg" role="img" aria-label="Net worth trajectory comparing Buying, Renting and Investing 100%, and Renting at your Discipline Rate">
        ${ticks.map(t => {
          const y = yFor(t);
          return `
            <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E6E0D4" stroke-width="1" />
            <text x="${padL - 8}" y="${(y + 4).toFixed(1)}" text-anchor="end" class="pl-svg-tick">${fmtCompactMoney(t)}</text>
          `;
        }).join("")}

        ${pts.filter((_, idx) => idx === 0 || idx === pts.length - 1 || idx % Math.ceil(res.years / 5) === 0).map(p => `
          <text x="${xFor(p.year).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="pl-svg-tick">Yr ${p.year}</text>
        `).join("")}

        <!-- Rent + 100% Invest -->
        <path d="${pathFor("rentFullNetWorth")}" fill="none" stroke="#236B59" stroke-width="3" stroke-linecap="round" />
        <!-- Rent + Realistic Discipline -->
        <path d="${pathFor("rentRealisticNetWorth")}" fill="none" stroke="#C27D28" stroke-width="2.6" stroke-dasharray="6 4" stroke-linecap="round" />
        <!-- Buy Home -->
        <path d="${pathFor("buyNetWorth")}" fill="none" stroke="#C24E32" stroke-width="3" stroke-linecap="round" />

        <!-- End Dots -->
        <circle cx="${xFor(finalP.year).toFixed(1)}" cy="${yFor(finalP.rentFullNetWorth).toFixed(1)}" r="4.5" fill="#236B59" />
        <circle cx="${xFor(finalP.year).toFixed(1)}" cy="${yFor(finalP.rentRealisticNetWorth).toFixed(1)}" r="4.5" fill="#C27D28" />
        <circle cx="${xFor(finalP.year).toFixed(1)}" cy="${yFor(finalP.buyNetWorth).toFixed(1)}" r="4.5" fill="#C24E32" />
      </svg>
      <div class="pl-chart-legend">
        <span><i style="background:#236B59"></i>Rent + Invest 100%: <strong>${fmtMoney(finalP.rentFullNetWorth)}</strong></span>
        <span><i style="background:#C27D28"></i>Rent + Invest ${disciplinePct}%: <strong>${fmtMoney(finalP.rentRealisticNetWorth)}</strong></span>
        <span><i style="background:#C24E32"></i>Buy Home (net of sale): <strong>${fmtMoney(finalP.buyNetWorth)}</strong></span>
      </div>
    `;
  }

  function renderOutputs() {
    const s = getState();
    const rb = s.rentBuy;
    const res = computeRentBuySimulation(rb, s.profile.horizonYears);

    // Highlight active city chip
    container.querySelectorAll("[data-rb-city]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.rbCity === rb.cityId);
    });

    q("#rbHorizonPill").textContent = `${res.years}-Year Horizon`;

    const setOut = (k, txt) => {
      const el = container.querySelector(`[data-rb-out="${k}"]`);
      if (el) el.textContent = txt;
    };
    setOut("renterDisciplinePct", `${rb.renterDisciplinePct}%`);
    setOut("homePrice", fmtMoney(rb.homePrice));
    setOut("monthlyRent", `${fmtMoney(rb.monthlyRent)}/mo`);
    setOut("downPaymentPct", `${rb.downPaymentPct}% (${fmtCompactMoney(res.downPayment)})`);
    setOut("mortgageRate", `${Number(rb.mortgageRate).toFixed(2)}%`);
    setOut("propertyTaxRate", `${Number(rb.propertyTaxRate).toFixed(2)}%`);
    setOut("hoaMonthly", `${fmtMoney(rb.hoaMonthly)}/mo`);
    setOut("maintenancePct", `${Number(rb.maintenancePct).toFixed(2)}%/yr`);
    setOut("homeAppreciationPct", `${Number(rb.homeAppreciationPct).toFixed(2)}%`);
    setOut("rentGrowthPct", `${Number(rb.rentGrowthPct).toFixed(2)}%`);
    setOut("indexReturnPct", `${Number(rb.indexReturnPct).toFixed(2)}%`);

    const tippingNote = res.disciplineTippingPct !== null
      ? `You only need to invest <strong>${res.disciplineTippingPct}%</strong> of the monthly rent savings to tie Buying at Year ${res.years}. Below ${res.disciplineTippingPct}%, buying's "forced savings" wins.`
      : `At these rates and prices, Buying beats even 100%-disciplined Renting by Year ${res.years}.`;

    q("#rbSummaryStage").innerHTML = `
      <div class="pl-kpi-strip pl-kpi-strip-4">
        <div class="pl-kpi-card is-highlight-${res.verdictTone}">
          <span class="pl-kpi-label">Year-${res.years} Verdict (${rb.renterDisciplinePct}% Discipline)</span>
          <strong class="pl-kpi-num">${res.advantageRealisticRent >= 0 ? "Rent + Invest" : "Buy Home"}</strong>
          <span class="pl-kpi-sub">${escapeHtml(res.verdictHeadline)}</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Year-1 Monthly Cash Outflow</span>
          <strong class="pl-kpi-num">${fmtMoney(res.yr1OwnerCashOutflow)} <small>vs.</small> ${fmtMoney(res.yr1RenterOutflow)}</strong>
          <span class="pl-kpi-sub">Owner spends ${fmtMoney(res.yr1MonthlySpread, { signed: true })}/mo vs. Renter in Yr 1</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Year-1 ${jargonTag("Phantom Costs", "Phantom Costs")}</span>
          <strong class="pl-kpi-num">${fmtMoney(res.yr1OwnerPhantom)} <small>vs.</small> ${fmtMoney(res.yr1RenterOutflow)}</strong>
          <span class="pl-kpi-sub">Unrecoverable burn/mo (incl. ${jargonTag("Opportunity Cost", "down-payment opp. cost")})</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Break-Even Horizon</span>
          <strong class="pl-kpi-num">${res.breakEvenRealisticYear ? `Year ${res.breakEvenRealisticYear}` : `>${res.years} Years`}</strong>
          <span class="pl-kpi-sub">Upfront buyer cash needed: ${fmtMoney(res.upfrontCash)}</span>
        </div>
      </div>
    `;

    q("#rbChartCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>${res.years}-Year Net Worth Comparison</h3>
          <p class="pl-micro-note">Accounts for ${jargonTag("Amortization", "mortgage amortization")}, ${jargonTag("Closing Friction", "3% buy + 7% sell friction")}, and compounding of upfront cash.</p>
        </div>
      </div>
      ${buildNetWorthSvg(res, rb.renterDisciplinePct)}
      <div class="pl-callout-note">
        <strong>Discipline Tipping Point:</strong> ${tippingNote}
      </div>
    `;

    const maxBar = Math.max(res.yr1OwnerPhantom, res.yr1RenterOutflow, 1);
    const phantomSegs = [
      { label: "Interest", val: res.yr1Interest, color: "#C24E32" },
      { label: "Prop Tax + Ins", val: res.yr1PropTax + res.yr1Ins + res.yr1Pmi, color: "#B87A1E" },
      { label: "HOA + Maint", val: res.yr1Hoa + res.yr1Maint, color: "#64748B" },
      { label: "Down-Pmt Opp. Cost", val: res.yr1OppCost, color: "#334E68" }
    ];

    q("#rbPhantomCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>Year-1 "Throwing Money Away" X-Ray</h3>
          <p class="pl-micro-note">Only <strong>${fmtMoney(res.yr1Principal)}/mo</strong> of your Year-1 mortgage actually builds equity. Everything below is unrecoverable.</p>
        </div>
      </div>
      <div class="pl-stack-row">
        <div class="pl-stack-meta">
          <strong>Owner Unrecoverable Burn</strong>
          <span class="pl-mono">${fmtMoney(res.yr1OwnerPhantom)}/mo</span>
        </div>
        <div class="pl-stack-track">
          ${phantomSegs.filter(x => x.val > 0).map(sg => `
            <div class="pl-stack-seg" style="width:${((sg.val / maxBar) * 100).toFixed(2)}%;background:${sg.color}" title="${sg.label}: ${fmtMoney(sg.val)}/mo">
              ${(sg.val / maxBar) > 0.14 ? `<span>${fmtMoney(sg.val)}</span>` : ""}
            </div>
          `).join("")}
        </div>
      </div>
      <div class="pl-stack-row">
        <div class="pl-stack-meta">
          <strong>Renter Unrecoverable Burn</strong>
          <span class="pl-mono">${fmtMoney(res.yr1RenterOutflow)}/mo</span>
        </div>
        <div class="pl-stack-track">
          <div class="pl-stack-seg" style="width:${((res.yr1RenterOutflow / maxBar) * 100).toFixed(2)}%;background:#236B59" title="Rent + Renter's Insurance">
            <span>${fmtMoney(res.yr1RenterOutflow)}</span>
          </div>
        </div>
      </div>
      <div class="pl-legend-inline" style="margin-top:0.65rem">
        ${phantomSegs.map(sg => `<span><i style="background:${sg.color}"></i>${sg.label}: ${fmtMoney(sg.val)}</span>`).join("")}
      </div>
      <p class="pl-micro-note" style="margin-top:0.75rem">
        <strong>Honest Non-Financial Caveat:</strong> Buying isn't purely a spreadsheet call. If you plan to stay 10+ years, want remodeling freedom, or value school-district stability and rent-spike immunity, paying an ownership premium can still be the right life choice.
      </p>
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
