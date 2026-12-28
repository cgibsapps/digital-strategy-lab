/**
 * Module 04: 15-Minute Neighborhood Trade-Off Sandbox
 * Direct-manipulation 6x6 clickable/paintable urban grid + live urban physics gauges.
 */

import {
  GRID_SIZE,
  HOME_INDEX,
  TILE_TYPES,
  PAINTABLE_KEYS,
  SANDBOX_PRESETS,
  getPresetGrid,
  evaluateSandboxGrid
} from "../utils/sandboxMath.js";
import { fmtMoney, escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

function tileSvgIcon(id) {
  switch (id) {
    case "home":
      return `<svg viewBox="0 0 24 24" class="pl-tile-svg"><path d="M3 11.5L12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-8.5z" fill="currentColor"/></svg>`;
    case "sfh":
      return `<svg viewBox="0 0 24 24" class="pl-tile-svg"><path d="M5 12l7-5.5L19 12v7H5v-7z" fill="none" stroke="currentColor" stroke-width="1.8"/><circle cx="18.5" cy="7.5" r="2.2" fill="currentColor" opacity="0.55"/></svg>`;
    case "rowhouse":
      return `<svg viewBox="0 0 24 24" class="pl-tile-svg"><rect x="3" y="8" width="5.5" height="12" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="9.2" y="6" width="5.6" height="14" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="1.7"/><rect x="15.5" y="8" width="5.5" height="12" fill="none" stroke="currentColor" stroke-width="1.7"/></svg>`;
    case "midrise":
      return `<svg viewBox="0 0 24 24" class="pl-tile-svg"><rect x="4" y="4" width="16" height="16" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="4" y1="15" x2="20" y2="15" stroke="currentColor" stroke-width="1.5"/><rect x="7" y="7" width="3" height="2.5" fill="currentColor"/><rect x="14" y="7" width="3" height="2.5" fill="currentColor"/><rect x="7" y="11" width="3" height="2.5" fill="currentColor"/><rect x="14" y="11" width="3" height="2.5" fill="currentColor"/></svg>`;
    case "cafe":
      return `<svg viewBox="0 0 24 24" class="pl-tile-svg"><path d="M4 9h16l-1.5-4h-13L4 9z" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="1.6"/><path d="M5 9v10h14V9" fill="none" stroke="currentColor" stroke-width="1.7"/><rect x="9.5" y="13" width="5" height="6" fill="currentColor"/></svg>`;
    case "transit":
      return `<svg viewBox="0 0 24 24" class="pl-tile-svg"><rect x="6" y="4" width="12" height="13" rx="3" fill="none" stroke="currentColor" stroke-width="1.8"/><line x1="6" y1="11" x2="18" y2="11" stroke="currentColor" stroke-width="1.5"/><circle cx="9.2" cy="14.2" r="1.1" fill="currentColor"/><circle cx="14.8" cy="14.2" r="1.1" fill="currentColor"/><line x1="8" y1="20" x2="16" y2="20" stroke="currentColor" stroke-width="1.8"/></svg>`;
    case "park":
      return `<svg viewBox="0 0 24 24" class="pl-tile-svg"><circle cx="12" cy="10" r="5.5" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="1.7"/><line x1="12" y1="13" x2="12" y2="20" stroke="currentColor" stroke-width="1.9"/><line x1="9" y1="20" x2="15" y2="20" stroke="currentColor" stroke-width="1.6"/></svg>`;
    case "parking":
      return `<svg viewBox="0 0 24 24" class="pl-tile-svg"><rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 2"/><text x="12" y="16.2" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">P</text></svg>`;
    case "strip":
      return `<svg viewBox="0 0 24 24" class="pl-tile-svg"><rect x="3" y="7" width="18" height="9" fill="none" stroke="currentColor" stroke-width="1.7"/><line x1="3" y1="19" x2="21" y2="19" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2"/><line x1="9" y1="7" x2="9" y2="16" stroke="currentColor" stroke-width="1.3"/><line x1="15" y1="7" x2="15" y2="16" stroke="currentColor" stroke-width="1.3"/></svg>`;
    default:
      return "";
  }
}

export function mountSpatialSandbox(container, getState, updateState) {
  // Ensure grid is hydrated
  const initState = getState();
  if (!Array.isArray(initState.sandbox.grid) || initState.sandbox.grid.length !== 36) {
    updateState(s => { s.sandbox.grid = getPresetGrid(s.sandbox.presetId || "streetcar-suburb"); });
  }

  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 04 &bull; Direct-Manipulation Urban Physics</span>
        <h2>The ${jargonTag("15-Minute City", "15-Minute Neighborhood")} Trade-Off Sandbox</h2>
        <p class="pl-lead">
          Every neighborhood choice carries a physical price tag. Pick a tile below and click or drag across the 6&times;6 block around your front door, watch walkability, private space, quiet, parking ease, and ${jargonTag("Tax Productivity", "tax productivity")} shift in real time.
        </p>
      </div>
      <div class="pl-chip-row" role="group" aria-label="Neighborhood block presets">
        ${Object.entries(SANDBOX_PRESETS).map(([id, p]) => `
          <button type="button" class="pl-chip-btn" data-sb-preset="${id}" title="${escapeHtml(p.desc)}">
            ${escapeHtml(p.label)}
          </button>
        `).join("")}
      </div>
    </div>

    <div class="pl-sandbox-layout">
      <!-- Left: Palette + Interactive 6x6 Grid -->
      <section class="pl-card pl-sandbox-board-card">
        <div class="pl-card-head">
          <div>
            <h3>Click or Drag to Redesign Your 15-Min Radius</h3>
            <p class="pl-micro-note">Select a tile brush below, then paint any square around <strong>Your Front Door</strong>.</p>
          </div>
          <span class="pl-pill-muted" id="sbArchetypePill">Neighborhood Type</span>
        </div>

        <!-- Tile Brush Palette -->
        <div class="pl-palette" id="sbPalette" role="radiogroup" aria-label="Neighborhood tile brush">
          ${PAINTABLE_KEYS.map(key => {
            const t = TILE_TYPES[key];
            return `
              <button type="button" class="pl-brush-btn" data-brush="${key}" style="--tile-color:${t.color};--tile-bg:${t.bg}">
                <span class="pl-brush-icon">${tileSvgIcon(key)}</span>
                <span class="pl-brush-name">${escapeHtml(t.label)}</span>
              </button>
            `;
          }).join("")}
        </div>

        <!-- 6x6 Interactive Grid -->
        <div class="pl-grid-stage">
          <div class="pl-grid-axis-top">~15-Minute Walk Radius (~0.75 mi across)</div>
          <div id="sbGrid" class="pl-hex-grid" role="grid" aria-label="6 by 6 interactive neighborhood block grid"></div>
        </div>

        <!-- Tile Inspector -->
        <div id="sbInspector" class="pl-inspector-bar"></div>
      </section>

      <!-- Right: Live Urban Physics Gauges & Warnings -->
      <section class="pl-stack-col">
        <div class="pl-card" id="sbMetricsCard" aria-live="polite"></div>
        <div class="pl-card" id="sbPhysicsCard"></div>
      </section>
    </div>
  `;

  const q = sel => container.querySelector(sel);
  let isPointerDown = false;

  const paintCell = idx => {
    const s = getState();
    updateState(st => { st.sandbox.selectedIndex = idx; });
    if (idx === HOME_INDEX) {
      renderAll();
      return;
    }
    const brush = s.sandbox.activeBrush || "rowhouse";
    if (s.sandbox.grid[idx] !== brush) {
      updateState(st => {
        const next = [...st.sandbox.grid];
        next[idx] = brush;
        st.sandbox.grid = next;
        st.sandbox.presetId = "custom";
      });
    }
    renderAll();
  };

  window.addEventListener("pointerup", () => { isPointerDown = false; });

  // Brush clicks
  container.querySelectorAll("[data-brush]").forEach(btn => {
    btn.addEventListener("click", () => {
      updateState(s => { s.sandbox.activeBrush = btn.dataset.brush; });
      renderBrushState();
      renderInspector(btn.dataset.brush, false);
    });
  });

  // Preset clicks
  container.querySelectorAll("[data-sb-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.sbPreset;
      updateState(s => {
        s.sandbox.presetId = id;
        s.sandbox.grid = getPresetGrid(id);
      });
      renderAll();
    });
  });

  // Build 36 cells once for buttery painting without DOM thrash
  const gridEl = q("#sbGrid");
  for (let i = 0; i < GRID_SIZE * GRID_SIZE; i++) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "pl-grid-cell";
    btn.dataset.idx = String(i);
    btn.addEventListener("pointerdown", e => {
      e.preventDefault();
      isPointerDown = true;
      paintCell(i);
    });
    btn.addEventListener("pointerenter", () => {
      if (isPointerDown) paintCell(i);
    });
    btn.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        paintCell(i);
      }
    });
    gridEl.appendChild(btn);
  }

  function renderBrushState() {
    const active = getState().sandbox.activeBrush;
    container.querySelectorAll("[data-brush]").forEach(btn => {
      const isAct = btn.dataset.brush === active;
      btn.classList.toggle("is-active", isAct);
      btn.setAttribute("aria-checked", String(isAct));
    });
  }

  function renderInspector(tileId, isHome = false) {
    const t = TILE_TYPES[tileId] || TILE_TYPES.rowhouse;
    q("#sbInspector").innerHTML = `
      <div class="pl-insp-icon" style="color:${t.color};background:${t.bg}">${tileSvgIcon(t.id)}</div>
      <div>
        <strong>${escapeHtml(t.label)} ${isHome ? "(Fixed Anchor)" : "(Active Brush)"}</strong>
        <p>${escapeHtml(t.tradeoffNote)}</p>
      </div>
    `;
  }

  function renderAll() {
    const s = getState();
    const grid = s.sandbox.grid;
    const ev = evaluateSandboxGrid(grid);

    // Preset highlight
    container.querySelectorAll("[data-sb-preset]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.sbPreset === s.sandbox.presetId);
    });
    renderBrushState();

    // Update 36 grid tiles in-place
    const cells = gridEl.children;
    for (let i = 0; i < 36; i++) {
      const tileId = grid[i] || "sfh";
      const t = TILE_TYPES[tileId] || TILE_TYPES.sfh;
      const cell = cells[i];
      cell.style.setProperty("--tile-color", t.color);
      cell.style.setProperty("--tile-bg", t.bg);
      cell.classList.toggle("is-home", i === HOME_INDEX);
      cell.setAttribute("aria-label", `Block ${i + 1}: ${t.label}`);
      cell.innerHTML = `
        <span class="pl-cell-icon">${tileSvgIcon(t.id)}</span>
        <span class="pl-cell-lbl">${escapeHtml(t.short)}</span>
      `;
    }

    q("#sbArchetypePill").textContent = ev.archetypeLabel;
    renderInspector(s.sandbox.activeBrush, false);

    const meter = (label, val, suffix, color, caption) => `
      <div class="pl-meter-row">
        <div class="pl-meter-labels">
          <span>${label}</span>
          <strong class="pl-mono">${val}${suffix}</strong>
        </div>
        <div class="pl-meter-track">
          <div class="pl-meter-fill" style="width:${Math.min(100, Math.max(4, val))}%;background:${color}"></div>
        </div>
        ${caption ? `<small class="pl-meter-cap">${caption}</small>` : ""}
      </div>
    `;

    q("#sbMetricsCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>Live Urban Physics Meters</h3>
          <p class="pl-micro-note">~<strong>${ev.totalUnits}</strong> homes in this 36-tile radius &bull; Avg daily errand: <strong>${ev.avgErrandMins} min</strong></p>
        </div>
        <button type="button" id="sbCopyBtn" class="pl-btn pl-btn-ghost">Copy Snapshot</button>
      </div>

      <div class="pl-sb-kpi-pair">
        <div class="pl-mini-kpi">
          <span>Walkable Errands</span>
          <strong class="pl-mono" style="color:#236B59">${ev.walkablePct}%</strong>
        </div>
        <div class="pl-mini-kpi">
          <span>Est. Transport Cost</span>
          <strong class="pl-mono" style="color:#C24E32">${fmtMoney(ev.estTransportMonthly)}/mo</strong>
        </div>
        <div class="pl-mini-kpi">
          <span>Summer Heat Shift</span>
          <strong class="pl-mono">${ev.heatDeltaDegF >= 0 ? `+${ev.heatDeltaDegF}` : ev.heatDeltaDegF}&deg;F</strong>
        </div>
      </div>

      ${meter("Errands Reachable on Foot", ev.walkablePct, "%", "#236B59", "Groceries, coffee, parks & transit without starting a car")}
      ${meter("Private Indoor & Yard Space", ev.privateSpaceScore, "/100", "#52734D", "Larger private yards raise this, and stretch walk distances")}
      ${meter(`Street Vitality &amp; ${jargonTag("Weak Ties", "Weak Ties")}`, ev.vitalityScore, "/100", "#C24E32", "Accidental neighbor run-ins and active third places")}
      ${meter("Peace, Quiet &amp; Low Street Noise", ev.quietScore, "/100", "#334E68", "Trades off directly against bustling ground-floor shops")}
      ${meter("Easy Street / Lot Parking", ev.parkingEaseScore, "/100", "#6B7280", "High parking ease comes at the expense of walkability")}
      ${meter(`City ${jargonTag("Tax Productivity", "Tax Productivity")}`, ev.taxProductivityScore, "/100", "#B87A1E", "Funds local parks, sidewalks, libraries & schools")}
    `;

    q("#sbCopyBtn").addEventListener("click", () => {
      const txt = [
        `THE PLACE LEDGER, 15-Minute Neighborhood Sandbox`,
        `Block Archetype: ${ev.archetypeLabel} (~${ev.totalUnits} homes)`,
        `Walkable Errands: ${ev.walkablePct}% (Avg Errand: ${ev.avgErrandMins} min)`,
        `Private Space: ${ev.privateSpaceScore}/100 | Quiet: ${ev.quietScore}/100 | Vitality: ${ev.vitalityScore}/100`,
        `Parking Ease: ${ev.parkingEaseScore}/100 | Tax Productivity: ${ev.taxProductivityScore}/100`,
        `Est. Household Transport Cost: ${fmtMoney(ev.estTransportMonthly)}/mo`
      ].join("\n");
      copyToClipboard(txt, "Copied Neighborhood Snapshot");
    });

    q("#sbPhysicsCard").innerHTML = `
      <div class="pl-card-head">
        <h3>Trade-Offs &amp; Physical Reality Checks</h3>
      </div>
      ${ev.warnings.length > 0 ? ev.warnings.map(w => `
        <div class="pl-physics-alert is-${w.type}">
          <strong>${escapeHtml(w.title)}</strong>
          <p>${escapeHtml(w.text)}</p>
        </div>
      `).join("") : `
        <div class="pl-physics-alert is-balanced">
          <strong>Balanced Urban Geometry</strong>
          <p>Your mix of housing, shops, green space, and mobility avoids major physical bottlenecks, enough foot traffic to keep local businesses alive without drowning the block in asphalt or noise.</p>
        </div>
      `}
      <p class="pl-micro-note" style="margin-top:0.7rem">
        <strong>Try This Experiment:</strong> Load <em>Auto-Centric Sunbelt Suburb</em>, then swap just 6 surface parking lots into ${jargonTag("Missing Middle", "Rowhouses")}, 2 Corner Cafés, and 1 Transit Stop. Watch your monthly transport burden drop by hundreds of dollars while street parking tightens, showing why you can't get everything for free.
      </p>
    `;
  }

  renderAll();

  return {
    syncFromState() {
      renderAll();
    }
  };
}
