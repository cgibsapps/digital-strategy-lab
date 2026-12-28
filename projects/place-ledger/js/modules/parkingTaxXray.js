/**
 * Module 08: The Hidden Parking Tax & Sprawl X-Ray
 * Visual 2D 4-Acre Commercial District Inspector + Donald Shoup & 2026 Reform Economics.
 */

import {
  PARKING_POLICIES,
  STRUCTURE_COSTS,
  computeParkingTaxXray
} from "../utils/parkingTaxMath.js";
import { fmtMoney, escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

export function mountParkingTaxXray(container, getState, updateState) {
  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 08 &bull; Wing 02: Space, Blocks &amp; Belonging</span>
        <h2>The Hidden Parking Tax &amp; Sprawl X-Ray</h2>
        <p class="pl-lead">
          "Free" parking isn't free, cities hide its cost inside your apartment rent, grocery bill, walking distance, and summer pavement heat. Drag the ${jargonTag("Parking Minimums", "Parking Minimums")} slider to watch a 4-acre district physically morph between walkable storefronts and an asphalt sea.
        </p>
      </div>
      <div class="pl-chip-row" role="group" aria-label="Parking zoning presets">
        ${PARKING_POLICIES.map(p => `
          <button type="button" class="pl-chip-btn" data-pk-policy="${p.id}" title="${escapeHtml(p.cities)}">
            ${escapeHtml(p.label)}
          </button>
        `).join("")}
      </div>
    </div>

    <div id="pkHeroStage" aria-live="polite"></div>

    <div class="pl-two-col pl-two-col-wide-right">
      <!-- Left: Policy Controls -->
      <section class="pl-card" aria-labelledby="pkCtrlHead">
        <div class="pl-card-head">
          <div>
            <span class="pl-step-tag">Zoning Controls</span>
            <h3 id="pkCtrlHead">Test Parking Mandates &amp; Pricing</h3>
          </div>
          <button type="button" id="pkReformBtn" class="pl-btn pl-btn-secondary">Apply 2026 Reform</button>
        </div>

        <div class="pl-ctrl-grid">
          <label class="pl-field">
            <span>Required Spaces / Apt <strong data-pk-out="spacesPerUnit"></strong></span>
            <input id="pkUnitSpaces" type="range" min="0" max="2.5" step="0.25">
          </label>
          <label class="pl-field">
            <span>Required Retail / 1k SF <strong data-pk-out="retailSpacesPer1k"></strong></span>
            <input id="pkRetailSpaces" type="range" min="0" max="6.5" step="0.5">
          </label>
          <label class="pl-field">
            <span>Base Car-Free Rent <strong data-pk-out="baseRent"></strong></span>
            <input id="pkBaseRent" type="range" min="1300" max="3800" step="50">
          </label>
          <label class="pl-field">
            <span>Parking Construction Type</span>
            <select id="pkStruct" class="pl-select">
              ${Object.entries(STRUCTURE_COSTS).map(([k, v]) => `<option value="${k}">${escapeHtml(v.label)}</option>`).join("")}
            </select>
          </label>
        </div>

        <div class="pl-sub-control-bar">
          <label class="pl-check-row">
            <input id="pkUnbundled" type="checkbox">
            <span>
              <strong>${jargonTag("Unbundled Parking", "Unbundle Parking from Rent")}</strong>
              <small>Only car owners pay for a spot, car-free tenants stop subsidizing concrete garages.</small>
            </span>
          </label>
        </div>

        <div id="pkLandBars" class="pl-bucket-bars"></div>

        <div class="pl-card-footer-actions">
          <button type="button" id="pkCopyBtn" class="pl-btn pl-btn-primary">Copy Parking X-Ray</button>
        </div>
      </section>

      <!-- Right: Live 2D 4-Acre Overhead District Visual -->
      <section class="pl-card" id="pkDistrictCard"></section>
    </div>
  `;

  const q = sel => container.querySelector(sel);

  container.querySelectorAll("[data-pk-policy]").forEach(btn => {
    btn.addEventListener("click", () => {
      const pol = PARKING_POLICIES.find(p => p.id === btn.dataset.pkPolicy);
      if (!pol) return;
      updateState(s => {
        s.parkingXray.policyId = pol.id;
        s.parkingXray.spacesPerUnit = pol.spacesPerUnit;
        s.parkingXray.retailSpacesPer1k = pol.retailSpacesPer1k;
        s.parkingXray.structureType = pol.structureType;
        s.parkingXray.unbundled = pol.unbundled;
      });
      syncInputs();
      renderOutputs();
    });
  });

  q("#pkReformBtn").addEventListener("click", () => {
    const reform = PARKING_POLICIES[0];
    updateState(s => {
      s.parkingXray.policyId = reform.id;
      s.parkingXray.spacesPerUnit = reform.spacesPerUnit;
      s.parkingXray.retailSpacesPer1k = reform.retailSpacesPer1k;
      s.parkingXray.structureType = reform.structureType;
      s.parkingXray.unbundled = true;
    });
    syncInputs();
    renderOutputs();
  });

  const bindNum = (id, key) => {
    q(id).addEventListener("input", e => {
      const v = Number(e.target.value);
      updateState(s => {
        s.parkingXray[key] = v;
        s.parkingXray.policyId = "custom";
      });
      renderOutputs();
    });
  };
  bindNum("#pkUnitSpaces", "spacesPerUnit");
  bindNum("#pkRetailSpaces", "retailSpacesPer1k");
  bindNum("#pkBaseRent", "baseRent");

  q("#pkStruct").addEventListener("change", e => {
    updateState(s => {
      s.parkingXray.structureType = e.target.value;
      s.parkingXray.policyId = "custom";
    });
    renderOutputs();
  });

  q("#pkUnbundled").addEventListener("change", e => {
    updateState(s => {
      s.parkingXray.unbundled = e.target.checked;
      s.parkingXray.policyId = "custom";
    });
    renderOutputs();
  });

  q("#pkCopyBtn").addEventListener("click", () => {
    const pk = getState().parkingXray;
    const res = computeParkingTaxXray(pk);
    const txt = [
      `THE PLACE LEDGER, Hidden Parking Tax & Sprawl X-Ray (4-Acre District)`,
      `Mandate: ${pk.spacesPerUnit} spaces/unit + ${pk.retailSpacesPer1k} spaces/1k SF retail (${pk.structureType}, ${pk.unbundled ? "Unbundled" : "Bundled into Rent"})`,
      `District Land Split: ${res.parkingLandPct}% Parking | ${res.buildingLandPct}% Homes & Shops | ${res.streetGreenPct}% Sidewalks & Trees`,
      `Hidden Rent Surcharge Paid by Car-Free Tenants: +${fmtMoney(res.hiddenRentTaxCarFree)}/mo (True spot cost: ${fmtMoney(res.rawParkingCostPerApt)}/mo)`,
      `Walk Gap Between Storefronts: ${res.walkGapFeet} ft | Homes Lost to Parking: ${res.homesLostToParking} | Tax Yield: $${res.taxPerAcreK}k/acre | Summer Heat Spike: +${res.heatSpikeDegF}°F`
    ].join("\n");
    copyToClipboard(txt, "Copied Parking Tax X-Ray");
  });

  function syncInputs() {
    const pk = getState().parkingXray;
    q("#pkUnitSpaces").value = pk.spacesPerUnit;
    q("#pkRetailSpaces").value = pk.retailSpacesPer1k;
    q("#pkBaseRent").value = pk.baseRent;
    q("#pkStruct").value = pk.structureType;
    q("#pkUnbundled").checked = Boolean(pk.unbundled);
  }

  function buildDistrictSvg(res, pk) {
    // 4-acre overhead parcel visual: 480x270 canvas divided cleanly into Buildings (left/top) vs Parking Asphalt (right/center) + Sidewalk & Tree Avenue
    const W = 480, H = 270;
    const usableW = 440;
    const parkFrac = res.parkingLandPct / Math.max(1, res.parkingLandPct + res.buildingLandPct);
    const parkW = Math.round(usableW * parkFrac);
    const bldgW = usableW - parkW;

    // Generate building footprints (storefronts + apartments) inside bldgW
    const cols = Math.max(1, Math.min(5, Math.round(bldgW / 66)));
    const bldgs = [];
    const colW = (bldgW - 12 - (cols - 1) * 8) / cols;
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < cols; c++) {
        const bx = 26 + c * (colW + 8);
        const by = r === 0 ? 28 : 138;
        const bh = r === 0 ? 86 : 74;
        const isShop = r === 1;
        bldgs.push(`
          <rect x="${bx.toFixed(1)}" y="${by}" width="${Math.max(24, colW).toFixed(1)}" height="${bh}" rx="4"
            fill="${isShop ? "#FCEAE4" : "#E4ECF3"}"
            stroke="${isShop ? "#C24E32" : "#334E68"}" stroke-width="1.6" />
          <text x="${(bx + colW / 2).toFixed(1)}" y="${by + bh / 2 + 3}" text-anchor="middle" font-size="8.5" font-weight="700" fill="${isShop ? "#8F311A" : "#223A52"}" font-family="IBM Plex Mono, monospace">
            ${isShop ? "SHOP" : "HOMES"}
          </text>
        `);
      }
    }

    // Generate asphalt parking stall stripes inside parkW
    const parkX = 20 + bldgW + 8;
    const stripes = [];
    if (parkW > 22) {
      const stallCols = Math.max(1, Math.floor((parkW - 12) / 18));
      for (let sc = 0; sc < stallCols; sc++) {
        const sx = parkX + 8 + sc * 18;
        stripes.push(`<line x1="${sx}" y1="36" x2="${sx}" y2="108" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="4 3" />`);
        stripes.push(`<line x1="${sx}" y1="142" x2="${sx}" y2="206" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="4 3" />`);
      }
    }

    // Sidewalk trees along bottom boulevard
    const treeCount = Math.max(2, Math.round((100 - res.parkingLandPct) / 10));
    const trees = [];
    for (let t = 0; t < treeCount; t++) {
      const tx = 36 + (t / Math.max(1, treeCount - 1)) * 408;
      trees.push(`<circle cx="${tx.toFixed(1)}" cy="238" r="8" fill="#236B59" opacity="0.82" />`);
    }

    return `
      <svg viewBox="0 0 ${W} ${H}" class="pl-quad-svg" role="img" aria-label="2D overhead map of a 4-acre commercial and apartment district showing building footprint versus parking asphalt">
        <!-- Parcel Background -->
        <rect x="14" y="14" width="452" height="242" rx="10" fill="#F8F5EE" stroke="#1A2430" stroke-width="1.6" />

        <!-- Walkable Building Zone -->
        <rect x="20" y="20" width="${bldgW}" height="200" rx="6" fill="#F3EEE3" stroke="#DDD6C7" />
        ${bldgs.join("")}

        <!-- Parking Zone -->
        ${parkW > 14 ? `
          <rect x="${parkX}" y="20" width="${Math.max(10, parkW - 8)}" height="200" rx="6"
            fill="${pk.structureType === "surface" ? "#4B5563" : "#64748B"}" />
          ${stripes.join("")}
          ${parkW > 64 ? `
            <rect x="${(parkX + (parkW - 8) / 2 - 48).toFixed(1)}" y="110" width="96" height="22" rx="4" fill="#1A2430" opacity="0.86" />
            <text x="${(parkX + (parkW - 8) / 2).toFixed(1)}" y="124" text-anchor="middle" font-size="9" font-weight="700" fill="#FFFDF9" font-family="IBM Plex Mono, monospace">
              ${res.parkingLandPct}% PARKING
            </text>
          ` : ""}
        ` : ""}

        <!-- Front Sidewalk & Trees -->
        <rect x="20" y="224" width="440" height="26" rx="4" fill="#E3F2EC" />
        ${trees.join("")}
        <text x="240" y="241" text-anchor="middle" font-size="8.5" font-weight="600" fill="#14493C" font-family="IBM Plex Mono, monospace">
          WALK GAP BETWEEN STOREFRONTS: ${res.walkGapFeet} FT (${res.walkMinAcrossDistrict} MIN)
        </text>
      </svg>
      <div class="pl-chart-legend">
        <span><i style="background:#334E68"></i>${res.homesFit} Homes Fit</span>
        <span><i style="background:#C24E32"></i>${res.storefrontsFit} Storefronts (${res.retailKFit}k SF)</span>
        <span><i style="background:#4B5563"></i>${res.totalParkingSpaces} Required Car Spaces</span>
      </div>
    `;
  }

  function renderOutputs() {
    const pk = getState().parkingXray;
    const res = computeParkingTaxXray(pk);

    container.querySelectorAll("[data-pk-policy]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.pkPolicy === pk.policyId);
    });

    const setO = (k, t) => {
      const el = container.querySelector(`[data-pk-out="${k}"]`);
      if (el) el.textContent = t;
    };
    setO("spacesPerUnit", `${Number(pk.spacesPerUnit).toFixed(2)} / unit`);
    setO("retailSpacesPer1k", `${Number(pk.retailSpacesPer1k).toFixed(1)} / 1k SF`);
    setO("baseRent", `${fmtMoney(pk.baseRent)}/mo`);

    q("#pkHeroStage").innerHTML = `
      <div class="pl-verdict-banner pl-verdict-banner-single is-${res.tone}">
        <div class="pl-verdict-left">
          <div class="pl-grade-badge is-${res.tone}">
            <span class="pl-grade-letter">+${fmtMoney(res.hiddenRentTaxCarFree)}</span>
            <span class="pl-grade-sub">Hidden Rent/mo</span>
          </div>
          <div>
            <div class="pl-verdict-kicker">4-Acre District Audit &bull; ${res.totalParkingSpaces} Mandatory Parking Stalls</div>
            <h3 class="pl-verdict-headline">${escapeHtml(res.verdictTitle)}</h3>
            <p class="pl-verdict-copy">${escapeHtml(res.verdictCopy)}</p>
          </div>
        </div>
      </div>

      <div class="pl-kpi-strip pl-kpi-strip-4">
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">${jargonTag("Surface Parking Tax", "Car-Free Renter Tax")}</span>
          <strong class="pl-kpi-num ${res.hiddenRentTaxCarFree > 0 ? "is-warn" : "is-good"}">+${fmtMoney(res.hiddenRentTaxCarFree)}<small>/mo</small></strong>
          <span class="pl-kpi-sub">${pk.unbundled ? `Unbundled! Drivers pay ${fmtMoney(res.rawParkingCostPerApt)}/mo voluntarily` : `Bundled into rent -> ${fmtMoney(res.nonDriverRentWithTax)}/mo total`}</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Land Eaten by Parking</span>
          <strong class="pl-kpi-num">${res.parkingLandPct}%</strong>
          <span class="pl-kpi-sub">${res.homesLostToParking} apartments crowded out by car storage</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Storefront Walk Gap</span>
          <strong class="pl-kpi-num">${res.walkGapFeet}<small> ft</small></strong>
          <span class="pl-kpi-sub">+${res.retailOverheadPct}% hidden overhead in local food/retail prices</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">City Tax &amp; Summer Heat</span>
          <strong class="pl-kpi-num">$${res.taxPerAcreK}k<small>/acre</small></strong>
          <span class="pl-kpi-sub">+${res.heatSpikeDegF}&deg;F urban heat-island spike over shaded street</span>
        </div>
      </div>
    `;

    q("#pkLandBars").innerHTML = `
      <h4 class="pl-mini-head">4-Acre Land-Use Split</h4>
      <div class="pl-stack-track" style="margin-top:0.45rem">
        <div class="pl-stack-seg" style="width:${res.buildingLandPct}%;background:#334E68" title="Homes & Shops: ${res.buildingLandPct}%">
          ${res.buildingLandPct >= 18 ? `<span>${res.buildingLandPct}% Bldgs</span>` : ""}
        </div>
        <div class="pl-stack-seg" style="width:${res.parkingLandPct}%;background:#4B5563" title="Parking: ${res.parkingLandPct}%">
          ${res.parkingLandPct >= 15 ? `<span>${res.parkingLandPct}% Parking</span>` : ""}
        </div>
        <div class="pl-stack-seg" style="width:${res.streetGreenPct}%;background:#236B59" title="Sidewalks & Trees: ${res.streetGreenPct}%">
          ${res.streetGreenPct >= 14 ? `<span>${res.streetGreenPct}%</span>` : ""}
        </div>
      </div>
      <div class="pl-legend-inline" style="margin-top:0.5rem">
        <span><i style="background:#334E68"></i>Homes &amp; Shops (${res.buildingLandPct}%)</span>
        <span><i style="background:#4B5563"></i>Car Storage (${res.parkingLandPct}%)</span>
        <span><i style="background:#236B59"></i>Sidewalks &amp; Trees (${res.streetGreenPct}%)</span>
      </div>
    `;

    q("#pkDistrictCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>2D Overhead 4-Acre District X-Ray</h3>
          <p class="pl-micro-note">Notice how eliminating minimums (like Dallas &amp; Denver did in 2025, or DC/Philly/NYC in urban cores) lets shops cluster close enough to walk comfortably.</p>
        </div>
      </div>
      ${buildDistrictSvg(res, pk)}
      <div class="pl-callout-note">
        <strong>The Donald Shoup Principle:</strong> Parking was never free, we just hid the invoice inside apartment leases, restaurant tabs, and wider streets. Let drivers who want a space pay for it transparently, and let everyone else keep the land and lower rent.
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
