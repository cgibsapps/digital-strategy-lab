/**
 * Module 06: The "City as Your Living Room" Space Audit
 * Clickable Architectural Floor Plan (2,455 sq ft NAHB 2026 House vs. Urban Apt + Shared City Rooms).
 */

import {
  SUBURB_ROOMS,
  SHARED_CITY_ROOMS,
  LIVING_ROOM_PRESETS,
  computeLivingRoomAudit
} from "../utils/livingRoomMath.js";
import { fmtMoney, escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

export function mountCityLivingRoom(container, getState, updateState) {
  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 06 &bull; Wing 02: Space, Blocks &amp; Belonging</span>
        <h2>The "City as Your Living Room" Space Audit</h2>
        <p class="pl-lead">
          The #1 knock on cities is tiny apartments. Click individual rooms inside a late-2026 average suburban house (2,455 sq ft) to mark what you <em>actually</em> use daily, then toggle the walkable ${jargonTag("Shared Living Room", "shared neighborhood rooms")} outside a city front door to see your true ${jargonTag("Cost per Used Sq Ft", "Cost per Actually Used Sq Ft")}.
        </p>
      </div>
      <div class="pl-chip-row" role="group" aria-label="Space audit presets">
        ${LIVING_ROOM_PRESETS.map(p => `
          <button type="button" class="pl-chip-btn" data-lr-preset="${p.id}" title="${escapeHtml(p.tagline)}">
            ${escapeHtml(p.label)}
          </button>
        `).join("")}
      </div>
    </div>

    <div id="lrHeroStage" aria-live="polite"></div>

    <div class="pl-two-col">
      <!-- Left: Suburban Home Clickable Blueprint -->
      <section class="pl-card" aria-labelledby="lrSubHead">
        <div class="pl-card-head">
          <div>
            <span class="pl-step-tag">Option A &bull; 2,455 sq ft Suburban House</span>
            <h3 id="lrSubHead">Click Rooms You Actually Use Every Day</h3>
          </div>
          <span class="pl-pill-muted" id="lrUtilPill">53% Used Daily</span>
        </div>

        <p class="pl-micro-note">Teal rooms = daily lived-in space. Muted hatched rooms = idle overhead you still heat, cool, insure, and pay property tax on.</p>

        <div id="lrFloorplanWrap" class="pl-blueprint-wrap"></div>

        <div class="pl-ctrl-grid" style="margin-top:0.85rem">
          <label class="pl-field">
            <span>Suburban Monthly Cost <strong data-lr-out="suburbMonthlyCost"></strong></span>
            <input id="lrSubCost" type="range" min="1500" max="5500" step="50">
          </label>
          <label class="pl-field">
            <span>Yard &amp; Home Upkeep / Wk <strong data-lr-out="suburbUpkeepHrsWk"></strong></span>
            <input id="lrSubUpkeep" type="range" min="0.5" max="10" step="0.5">
          </label>
        </div>
      </section>

      <!-- Right: Urban Apartment + Shared City Rooms -->
      <section class="pl-card" aria-labelledby="lrAptHead">
        <div class="pl-card-head">
          <div>
            <span class="pl-step-tag">Option B &bull; Urban Apartment + Walkable Radius</span>
            <h3 id="lrAptHead">Your Private Core + ${jargonTag("Shared Living Room", "Shared City Rooms")}</h3>
          </div>
          <span class="pl-pill-muted" id="lrFuncSqftPill">2,169 Functional sq ft</span>
        </div>

        <div class="pl-ctrl-grid">
          <label class="pl-field">
            <span>Apartment Size <strong data-lr-out="aptSqft"></strong></span>
            <input id="lrAptSqft" type="range" min="420" max="1500" step="20">
          </label>
          <label class="pl-field">
            <span>City Monthly Housing <strong data-lr-out="aptMonthlyCost"></strong></span>
            <input id="lrAptCost" type="range" min="1400" max="5200" step="50">
          </label>
          <label class="pl-field">
            <span>Private Space Used Daily <strong data-lr-out="aptUsedPct"></strong></span>
            <input id="lrAptUsed" type="range" min="70" max="98" step="2">
          </label>
          <label class="pl-field">
            <span>Apartment Upkeep / Wk <strong data-lr-out="aptUpkeepHrsWk"></strong></span>
            <input id="lrAptUpkeep" type="range" min="0.25" max="3" step="0.25">
          </label>
        </div>

        <div class="pl-shared-rooms-wrap">
          <h4 class="pl-mini-head" style="margin-bottom:0.5rem">Toggle Walkable Shared Neighborhood Spaces (&le;10 min on foot)</h4>
          <div id="lrSharedList" class="pl-toggle-card-list"></div>
        </div>

        <div class="pl-card-footer-actions">
          <button type="button" id="lrCopyBtn" class="pl-btn pl-btn-primary">Copy Space Audit</button>
        </div>
      </section>
    </div>
  `;

  const q = sel => container.querySelector(sel);

  container.querySelectorAll("[data-lr-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = LIVING_ROOM_PRESETS.find(p => p.id === btn.dataset.lrPreset);
      if (!preset) return;
      updateState(s => {
        s.livingRoom = {
          presetId: preset.id,
          ...preset.cfg,
          suburbUsedIds: [...preset.cfg.suburbUsedIds],
          sharedIds: [...preset.cfg.sharedIds]
        };
      });
      syncInputs();
      renderOutputs();
    });
  });

  const bind = (id, key) => {
    q(id).addEventListener("input", e => {
      const v = Number(e.target.value);
      updateState(s => {
        s.livingRoom[key] = v;
        s.livingRoom.presetId = "custom";
      });
      renderOutputs();
    });
  };
  bind("#lrSubCost", "suburbMonthlyCost");
  bind("#lrSubUpkeep", "suburbUpkeepHrsWk");
  bind("#lrAptSqft", "aptSqft");
  bind("#lrAptCost", "aptMonthlyCost");
  bind("#lrAptUsed", "aptUsedPct");
  bind("#lrAptUpkeep", "aptUpkeepHrsWk");

  q("#lrCopyBtn").addEventListener("click", () => {
    const res = computeLivingRoomAudit(getState().livingRoom);
    const txt = [
      `THE PLACE LEDGER, City as Your Living Room Space Audit`,
      `Suburban House (${res.suburbTotalSqft} sq ft): ${res.suburbUtilPct}% used daily (${res.suburbUsedSqft} sq ft) -> $${res.suburbUsedPerSqft.toFixed(2)}/used sq ft (Idle room overhead: ~${fmtMoney(res.suburbUnusedMonthlyCost)}/mo)`,
      `Urban Apt (${res.aptSqft} sq ft) + ${res.activeSharedCount} Shared City Rooms (+${res.sharedEquivSqft} equiv sq ft) -> ${res.aptFunctionalSqft} functional sq ft @ $${res.aptFunctionalPerSqft.toFixed(2)}/functional sq ft`,
      `Annual Upkeep Saved in City: ${Math.max(0, res.suburbUpkeepHrsYr - res.aptUpkeepHrsYr)} hrs/yr (~${Math.max(0, res.upkeepDaysSavedYr)} full waking days)`,
      `Verdict: ${res.headline}`
    ].join("\n");
    copyToClipboard(txt, "Copied Space Audit");
  });

  function syncInputs() {
    const lr = getState().livingRoom;
    q("#lrSubCost").value = lr.suburbMonthlyCost;
    q("#lrSubUpkeep").value = lr.suburbUpkeepHrsWk;
    q("#lrAptSqft").value = lr.aptSqft;
    q("#lrAptCost").value = lr.aptMonthlyCost;
    q("#lrAptUsed").value = lr.aptUsedPct;
    q("#lrAptUpkeep").value = lr.aptUpkeepHrsWk;
  }

  function renderOutputs() {
    const lr = getState().livingRoom;
    const res = computeLivingRoomAudit(lr);
    const usedSet = new Set(lr.suburbUsedIds || []);
    const sharedSet = new Set(lr.sharedIds || []);

    container.querySelectorAll("[data-lr-preset]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.lrPreset === lr.presetId);
    });

    const setO = (k, t) => {
      const el = container.querySelector(`[data-lr-out="${k}"]`);
      if (el) el.textContent = t;
    };
    setO("suburbMonthlyCost", `${fmtMoney(lr.suburbMonthlyCost)}/mo`);
    setO("suburbUpkeepHrsWk", `${lr.suburbUpkeepHrsWk} hrs/wk (${res.suburbUpkeepHrsYr} hrs/yr)`);
    setO("aptSqft", `${lr.aptSqft} sq ft`);
    setO("aptMonthlyCost", `${fmtMoney(lr.aptMonthlyCost)}/mo`);
    setO("aptUsedPct", `${lr.aptUsedPct}% (${res.aptUsedSqft} sq ft)`);
    setO("aptUpkeepHrsWk", `${lr.aptUpkeepHrsWk} hrs/wk (${res.aptUpkeepHrsYr} hrs/yr)`);

    q("#lrUtilPill").textContent = `${res.suburbUtilPct}% Used Daily (${res.suburbUsedSqft.toLocaleString()} sq ft)`;
    q("#lrFuncSqftPill").textContent = `${res.aptFunctionalSqft.toLocaleString()} Functional sq ft`;

    q("#lrHeroStage").innerHTML = `
      <div class="pl-verdict-banner pl-verdict-banner-single is-${res.verdictTone}">
        <div class="pl-verdict-left">
          <div class="pl-grade-badge is-${res.verdictTone}">
            <span class="pl-grade-letter">$${res.aptFunctionalPerSqft.toFixed(2)}</span>
            <span class="pl-grade-sub">City / Func. SF</span>
          </div>
          <div>
            <div class="pl-verdict-kicker">Space Reality Check &bull; NAHB Late-2026 2,455 sq ft House vs. ${res.aptSqft} sq ft City Apt</div>
            <h3 class="pl-verdict-headline">${escapeHtml(res.headline)}</h3>
            <p class="pl-verdict-copy">${escapeHtml(res.summary)}</p>
          </div>
        </div>
      </div>

      <div class="pl-kpi-strip pl-kpi-strip-4">
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">House Sticker vs. Used $/SF</span>
          <strong class="pl-kpi-num">$${res.suburbStickerPerSqft.toFixed(2)} &rarr; $${res.suburbUsedPerSqft.toFixed(2)}</strong>
          <span class="pl-kpi-sub">Paying ~${fmtMoney(res.suburbUnusedMonthlyCost)}/mo for ${res.suburbUnusedSqft.toLocaleString()} idle sq ft</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">City Sticker vs. Functional $/SF</span>
          <strong class="pl-kpi-num is-good">$${res.aptStickerPerSqft.toFixed(2)} &rarr; $${res.aptFunctionalPerSqft.toFixed(2)}</strong>
          <span class="pl-kpi-sub">${res.aptUsedSqft} private + ${res.sharedEquivSqft.toLocaleString()} walkable shared sq ft</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Monthly Shared-Space Spend</span>
          <strong class="pl-kpi-num">+${fmtMoney(res.sharedMonthlySpend)}<small>/mo</small></strong>
          <span class="pl-kpi-sub">Coffee, patio dinners &amp; gym (parks &amp; library = $0)</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Annual Chore / Lawn Time Saved</span>
          <strong class="pl-kpi-num ${res.upkeepDaysSavedYr > 0 ? "is-good" : ""}">${Math.max(0, res.suburbUpkeepHrsYr - res.aptUpkeepHrsYr)}<small> hrs/yr</small></strong>
          <span class="pl-kpi-sub">= ~${Math.max(0, res.upkeepDaysSavedYr)} full 16-hour waking days back per year</span>
        </div>
      </div>
    `;

    // Interactive SVG Architectural Floor Plan
    q("#lrFloorplanWrap").innerHTML = `
      <svg viewBox="0 0 280 262" class="pl-blueprint-svg" role="group" aria-label="Interactive suburban home floor plan; click any room to toggle daily use">
        <defs>
          <pattern id="plIdleHatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <line x1="0" y1="0" x2="0" y2="6" stroke="#C5BCA9" stroke-width="1.5" />
          </pattern>
        </defs>
        <rect x="4" y="4" width="272" height="254" rx="8" fill="#F8F5EE" stroke="#1A2430" stroke-width="2" />
        ${SUBURB_ROOMS.map(room => {
          const isUsed = usedSet.has(room.id);
          return `
            <g class="pl-room-node ${isUsed ? "is-used" : "is-idle"}" data-room-id="${room.id}" role="button" tabindex="0" aria-pressed="${isUsed}">
              <rect x="${room.x}" y="${room.y}" width="${room.w}" height="${room.h}" rx="4"
                fill="${isUsed ? "#E3F2EC" : "url(#plIdleHatch)"}"
                stroke="${isUsed ? "#236B59" : "#9E9689"}"
                stroke-width="${isUsed ? "2" : "1.2"}" />
              <text x="${room.x + room.w / 2}" y="${room.y + room.h / 2 - 4}" text-anchor="middle" class="pl-room-lbl" fill="${isUsed ? "#14493C" : "#525E6B"}">
                ${escapeHtml(room.label.split(" /")[0])}
              </text>
              <text x="${room.x + room.w / 2}" y="${room.y + room.h / 2 + 10}" text-anchor="middle" class="pl-room-sf" fill="${isUsed ? "#236B59" : "#6B7280"}">
                ${room.sqft} sf &bull; ${isUsed ? "USED" : "IDLE"}
              </text>
            </g>
          `;
        }).join("")}
      </svg>
    `;

    // Bind SVG room clicks
    q("#lrFloorplanWrap").querySelectorAll("[data-room-id]").forEach(node => {
      const toggle = () => {
        const rid = node.dataset.roomId;
        updateState(s => {
          const set = new Set(s.livingRoom.suburbUsedIds || []);
          if (set.has(rid)) {
            if (set.size > 1) set.delete(rid);
          } else {
            set.add(rid);
          }
          s.livingRoom.suburbUsedIds = Array.from(set);
          s.livingRoom.presetId = "custom";
        });
        renderOutputs();
      };
      node.addEventListener("click", toggle);
      node.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });

    // Shared city room toggle cards
    q("#lrSharedList").innerHTML = SHARED_CITY_ROOMS.map(item => {
      const on = sharedSet.has(item.id);
      return `
        <button type="button" class="pl-toggle-card ${on ? "is-on" : ""}" data-shared-id="${item.id}" aria-pressed="${on}">
          <div class="pl-tc-top">
            <strong>${escapeHtml(item.label)}</strong>
            <span class="pl-mono pl-tc-badge">+${item.equivSqft} sq ft &bull; ${item.monthlySpend === 0 ? "$0" : fmtMoney(item.monthlySpend) + "/mo"}</span>
          </div>
          <small>${item.walkMin}-min walk &bull; ${escapeHtml(item.note)}</small>
        </button>
      `;
    }).join("");

    q("#lrSharedList").querySelectorAll("[data-shared-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.sharedId;
        updateState(s => {
          const set = new Set(s.livingRoom.sharedIds || []);
          if (set.has(sid)) set.delete(sid);
          else set.add(sid);
          s.livingRoom.sharedIds = Array.from(set);
          s.livingRoom.presetId = "custom";
        });
        renderOutputs();
      });
    });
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
