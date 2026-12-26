/**
 * Module 07: Third-Place & Orbit Diagnostic
 * Interactive 7-day Monday–Sunday routine mapper + SVG Concentric Orbit Radar + 3 Click-to-Simulate Swaps.
 */

import {
  DAYS,
  DAY_PATTERNS,
  ORBIT_PRESETS,
  ROUTINE_SWAPS,
  evaluateOrbit
} from "../utils/orbitMath.js";
import { escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

const PATTERN_LIST = Object.values(DAY_PATTERNS);

export function mountOrbitDiagnostic(container, getState, updateState) {
  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 07 &bull; Wing 02: Space, Blocks &amp; Belonging</span>
        <h2>Third-Place &amp; Orbit Diagnostic</h2>
        <p class="pl-lead">
          You can live in a vibrant metro and still trap yourself inside a "Closed Windshield Loop" (garage &rarr; highway &rarr; desk &rarr; couch). Map your real Monday&ndash;Sunday rhythm to measure your ${jargonTag("Orbit Porosity", "Orbit Porosity")}, then test 3 low-friction weekly routine swaps.
        </p>
      </div>
      <div class="pl-chip-row" role="group" aria-label="Weekly orbit presets">
        ${ORBIT_PRESETS.map(p => `
          <button type="button" class="pl-chip-btn" data-orb-preset="${p.id}" title="${escapeHtml(p.desc)}">
            ${escapeHtml(p.label)}
          </button>
        `).join("")}
      </div>
    </div>

    <div id="orbHeroStage" aria-live="polite"></div>

    <div class="pl-two-col">
      <!-- Left: 7-Day Interactive Routine Builder + Swaps -->
      <section class="pl-stack-col">
        <div class="pl-card">
          <div class="pl-card-head">
            <div>
              <span class="pl-step-tag">Step 1</span>
              <h3>Map Your Typical 7-Day Loop</h3>
            </div>
            <span class="pl-pill-muted">Pick each day's real shape</span>
          </div>
          <div id="orbDayList" class="pl-day-grid"></div>
        </div>

        <div class="pl-card">
          <div class="pl-card-head">
            <div>
              <span class="pl-step-tag">Step 2</span>
              <h3>Simulate 3 Low-Friction Routine Swaps</h3>
            </div>
            <span class="pl-pill-muted">Click to preview live</span>
          </div>
          <p class="pl-micro-note">You don't have to move across the country to open your week. Flip one or more switches to see how tiny recurring habits expand your orbit:</p>
          <div id="orbSwapsList" class="pl-toggle-card-list" style="margin-top:0.65rem"></div>
          <div class="pl-card-footer-actions">
            <button type="button" id="orbCopyBtn" class="pl-btn pl-btn-primary">Copy Orbit Plan</button>
          </div>
        </div>
      </section>

      <!-- Right: Live Concentric Orbit Radar SVG -->
      <section class="pl-card" id="orbRadarCard"></section>
    </div>
  `;

  const q = sel => container.querySelector(sel);

  container.querySelectorAll("[data-orb-preset]").forEach(btn => {
    btn.addEventListener("click", () => {
      const preset = ORBIT_PRESETS.find(p => p.id === btn.dataset.orbPreset);
      if (!preset) return;
      updateState(s => {
        s.orbit.presetId = preset.id;
        s.orbit.days = [...preset.days];
        s.orbit.activeSwaps = [];
      });
      renderOutputs();
    });
  });

  q("#orbCopyBtn").addEventListener("click", () => {
    const o = getState().orbit;
    const res = evaluateOrbit(o.days, o.activeSwaps);
    const activeSwapTitles = ROUTINE_SWAPS.filter(sw => (o.activeSwaps || []).includes(sw.id)).map(sw => `- ${sw.title}`);
    const txt = [
      `THE PLACE LEDGER — Third-Place & Orbit Diagnostic`,
      `Diagnosis: ${res.diagnosis} (Porosity Score: ${res.porosityScore}/100)`,
      `Weekly Snapshot: ${res.windshieldHrsWk} hrs windshield | ${res.thirdPlaceVisitsWk} third-place stops | ${res.walkMinWk} walk min | ~${res.weakTouchpointsWk} casual neighborhood touchpoints`,
      activeSwapTitles.length ? `Active Routine Swaps:\n${activeSwapTitles.join("\n")}` : `Active Routine Swaps: None toggled yet`,
      `Takeaway: ${res.summary}`
    ].join("\n");
    copyToClipboard(txt, "Copied Orbit Diagnostic Plan");
  });

  function buildOrbitRadarSvg(res) {
    const cx = 190, cy = 160, maxR = 118;
    const rings = [
      { r: 0.25, label: "Home Capsule" },
      { r: 0.55, label: "Errand / Car Ring" },
      { r: 0.92, label: "Porous 3rd-Place Orbit" }
    ];

    const coords = res.dayNodes.map((node, i) => {
      const angle = (i / 7) * Math.PI * 2 - Math.PI / 2;
      const dist = node.pattern.orbitRadius * maxR;
      return {
        ...node,
        angle,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist,
        lx: cx + Math.cos(angle) * (maxR + 22),
        ly: cy + Math.sin(angle) * (maxR + 22)
      };
    });

    const polyPoints = coords.map(c => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    const fillCol = res.tone === "city" ? "#236B59" : res.tone === "suburb" ? "#334E68" : "#C24E32";

    return `
      <svg viewBox="0 0 380 320" class="pl-quad-svg" role="img" aria-label="7-day concentric orbit radar showing how open your Monday through Sunday routine is to neighborhood life">
        ${rings.map(rg => `
          <circle cx="${cx}" cy="${cy}" r="${(rg.r * maxR).toFixed(1)}" fill="none" stroke="#DDD6C7" stroke-dasharray="${rg.r === 0.92 ? "4 3" : "none"}" stroke-width="1.2" />
          <text x="${cx}" y="${(cy - rg.r * maxR - 4).toFixed(1)}" text-anchor="middle" class="pl-svg-tick" font-size="8.5">${rg.label}</text>
        `).join("")}

        ${coords.map(c => `
          <line x1="${cx}" y1="${cy}" x2="${(cx + Math.cos(c.angle) * maxR).toFixed(1)}" y2="${(cy + Math.sin(c.angle) * maxR).toFixed(1)}" stroke="#E6E0D4" stroke-width="1" />
          <text x="${c.lx.toFixed(1)}" y="${(c.ly + 4).toFixed(1)}" text-anchor="middle" class="pl-svg-pinlabel" fill="#1A2430">${c.day}</text>
        `).join("")}

        <polygon points="${polyPoints}" fill="${fillCol}" fill-opacity="0.22" stroke="${fillCol}" stroke-width="2.5" stroke-linejoin="round" />

        ${coords.map(c => `
          <circle cx="${c.x.toFixed(1)}" cy="${c.y.toFixed(1)}" r="${c.swapped ? 7.5 : 5.5}" fill="${c.pattern.color}" stroke="#FFFDF9" stroke-width="2" />
        `).join("")}

        <circle cx="${cx}" cy="${cy}" r="14" fill="#1A2430" />
        <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="8" font-weight="700" fill="#FFFDF9" font-family="IBM Plex Mono, monospace">${res.porosityScore}</text>
      </svg>
      <div class="pl-chart-legend">
        ${PATTERN_LIST.map(p => `<span><i style="background:${p.color}"></i>${escapeHtml(p.short)}</span>`).join("")}
      </div>
    `;
  }

  function renderOutputs() {
    const o = getState().orbit;
    const res = evaluateOrbit(o.days, o.activeSwaps);
    const activeSwaps = new Set(o.activeSwaps || []);

    container.querySelectorAll("[data-orb-preset]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.orbPreset === o.presetId);
    });

    q("#orbHeroStage").innerHTML = `
      <div class="pl-verdict-banner pl-verdict-banner-single is-${res.tone}">
        <div class="pl-verdict-left">
          <div class="pl-grade-badge is-${res.tone}">
            <span class="pl-grade-letter">${res.porosityScore}</span>
            <span class="pl-grade-sub">Porosity / 100</span>
          </div>
          <div>
            <div class="pl-verdict-kicker">Weekly Orbit Diagnosis &bull; <strong>${escapeHtml(res.diagnosis)}</strong></div>
            <h3 class="pl-verdict-headline">${escapeHtml(res.headline)}</h3>
            <p class="pl-verdict-copy">${escapeHtml(res.summary)}</p>
          </div>
        </div>
      </div>

      <div class="pl-kpi-strip pl-kpi-strip-4">
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">${jargonTag("Orbit Porosity", "Orbit Porosity")}</span>
          <strong class="pl-kpi-num ${res.porosityScore >= 68 ? "is-good" : "is-warn"}">${res.porosityScore}<small>/100</small></strong>
          <span class="pl-kpi-sub">How open your week is to unplanned neighborhood life</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Windshield Time</span>
          <strong class="pl-kpi-num">${res.windshieldHrsWk}<small> hrs/wk</small></strong>
          <span class="pl-kpi-sub">Hours moving inside an isolated car cabin</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">${jargonTag("Third Place", "Third-Place")} Stops</span>
          <strong class="pl-kpi-num is-good">${res.thirdPlaceVisitsWk}<small> /wk</small></strong>
          <span class="pl-kpi-sub">${res.walkMinWk} walking mins/wk woven into errands</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Casual Human Touchpoints</span>
          <strong class="pl-kpi-num">~${res.weakTouchpointsWk}<small> /wk</small></strong>
          <span class="pl-kpi-sub">Baristas, neighbors &amp; spontaneous run-ins</span>
        </div>
      </div>
    `;

    // 7-day dropdown rows
    q("#orbDayList").innerHTML = res.dayNodes.map(node => `
      <div class="pl-day-row ${node.swapped ? "is-swapped" : ""}">
        <span class="pl-day-badge" style="background:${node.pattern.bg};color:${node.pattern.color}">${node.day}</span>
        <select class="pl-select" data-day-idx="${node.idx}" aria-label="${node.day} routine pattern">
          ${PATTERN_LIST.map(p => `<option value="${p.id}" ${node.pattern.id === p.id ? "selected" : ""}>${escapeHtml(p.label)}</option>`).join("")}
        </select>
        ${node.swapped ? `<span class="pl-swap-pill">Swap Active</span>` : ""}
      </div>
    `).join("");

    q("#orbDayList").querySelectorAll("[data-day-idx]").forEach(sel => {
      sel.addEventListener("change", e => {
        const idx = Number(sel.dataset.dayIdx);
        const val = e.target.value;
        updateState(s => {
          const next = [...s.orbit.days];
          next[idx] = val;
          s.orbit.days = next;
          s.orbit.presetId = "custom";
          // Clear any swap targeting this day if user manually edited it
          s.orbit.activeSwaps = (s.orbit.activeSwaps || []).filter(swId => {
            const meta = ROUTINE_SWAPS.find(x => x.id === swId);
            return !meta || meta.targetDayIdx !== idx;
          });
        });
        renderOutputs();
      });
    });

    // 3 Clickable Low-Friction Swap Cards
    q("#orbSwapsList").innerHTML = ROUTINE_SWAPS.map(sw => {
      const on = activeSwaps.has(sw.id);
      return `
        <button type="button" class="pl-toggle-card ${on ? "is-on" : ""}" data-swap-id="${sw.id}" aria-pressed="${on}">
          <div class="pl-tc-top">
            <strong>${escapeHtml(sw.title)}</strong>
            <span class="pl-mono pl-tc-badge">${on ? "Active on Radar" : "Simulate Swap"}</span>
          </div>
          <small>${escapeHtml(sw.detail)}</small>
        </button>
      `;
    }).join("");

    q("#orbSwapsList").querySelectorAll("[data-swap-id]").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.swapId;
        updateState(s => {
          const set = new Set(s.orbit.activeSwaps || []);
          if (set.has(id)) set.delete(id);
          else set.add(id);
          s.orbit.activeSwaps = Array.from(set);
        });
        renderOutputs();
      });
    });

    q("#orbRadarCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>Your 7-Day Concentric Orbit Radar</h3>
          <p class="pl-micro-note">Points pulled toward the center mean sealed indoor/car loops. Points reaching the outer green ring mean open, porous neighborhood life.</p>
        </div>
      </div>
      ${buildOrbitRadarSvg(res)}
      <div class="pl-callout-note">
        <strong>Why Repetition Beats Heroic Planning:</strong> Sociologists call it <em>propinquity</em>—showing up at the same coffee counter or park at roughly the same hour once a week turns awkward strangers into familiar friends without a single networking event.
      </div>
    `;
  }

  renderOutputs();

  return {
    syncFromState() {
      renderOutputs();
    }
  };
}
