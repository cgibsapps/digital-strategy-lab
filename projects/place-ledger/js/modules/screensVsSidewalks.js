/**
 * Module 05: Screens vs. Sidewalks — Virtual Friends vs. Urban Presence
 * 1-Year Friendship & Serendipity Simulator with SVG 12-Month Trajectory + Resilience Radar.
 */

import { SOCIAL_ARCHETYPES, computeSocialSimulation } from "../utils/screensSidewalksMath.js";
import { escapeHtml, copyToClipboard, jargonTag } from "../utils/formatters.js";

export function mountScreensVsSidewalks(container, getState, updateState) {
  container.innerHTML = `
    <div class="pl-mod-intro">
      <div>
        <span class="pl-kicker">Module 05 &bull; Wing 02: Space, Blocks &amp; Belonging</span>
        <h2>Screens vs. Sidewalks</h2>
        <p class="pl-lead">
          Online communities win on ${jargonTag("Filter Precision", "Filter Precision")} (finding 50 people worldwide who share your exact niche in five minutes), while walkable cities compound through ${jargonTag("Weak Ties", "Weak Ties")} and ${jargonTag("Ambient Presence", "Ambient Presence")}. Test 12 months of both—and check your ${jargonTag("Unplug Fragility", "Unplug Fragility")}.
        </p>
      </div>
      <div class="pl-chip-row" role="group" aria-label="Social life presets">
        ${SOCIAL_ARCHETYPES.map(a => `
          <button type="button" class="pl-chip-btn" data-soc-arch="${a.id}" title="${escapeHtml(a.tagline)}">
            ${escapeHtml(a.label)}
          </button>
        `).join("")}
      </div>
    </div>

    <div id="ssHeroStage" aria-live="polite"></div>

    <div class="pl-two-col">
      <!-- Left: Controls -->
      <section class="pl-card" aria-labelledby="ssCtrlHead">
        <div class="pl-card-head">
          <div>
            <span class="pl-step-tag">Your Weekly Social Physics</span>
            <h3 id="ssCtrlHead">Tune Your Screens &amp; Sidewalks Mix</h3>
          </div>
          <span class="pl-pill-muted">12-Month Horizon</span>
        </div>

        <div class="pl-ctrl-grid">
          <label class="pl-field">
            <span>Weekly ${jargonTag("Third Place", "Third-Place")} Visits <strong data-ss-out="thirdPlaceVisitsWk"></strong></span>
            <input id="ssVisits" type="range" min="0" max="10" step="0.5">
          </label>
          <label class="pl-field">
            <span>Travel Time to Nearest Friend <strong data-ss-out="driveMinToFriend"></strong></span>
            <input id="ssTravel" type="range" min="3" max="55" step="1">
          </label>
          <label class="pl-field">
            <span>Online Community Hours / Wk <strong data-ss-out="onlineCommunityHrsWk"></strong></span>
            <input id="ssOnline" type="range" min="0" max="25" step="1">
          </label>
          <label class="pl-field">
            <span>Spontaneity ("I'm 6 Min Away") <strong data-ss-out="spontaneityRate"></strong></span>
            <input id="ssSpont" type="range" min="5" max="95" step="5">
          </label>
          <label class="pl-field">
            <span>Local Niche Peer Density <strong data-ss-out="localNicheMatch"></strong></span>
            <input id="ssNiche" type="range" min="10" max="100" step="5">
          </label>
          <label class="pl-field">
            <span>Work Presence Mode</span>
            <select id="ssWorkMode" class="pl-select">
              <option value="remote">100% Remote (Home Desk)</option>
              <option value="hybrid">Hybrid (2–3 Days Out)</option>
              <option value="in-person">In-Person / Walkable Office</option>
            </select>
          </label>
        </div>

        <div id="ssMeters" class="pl-bucket-bars"></div>

        <div class="pl-card-footer-actions">
          <button type="button" id="ssCopyBtn" class="pl-btn pl-btn-primary">Copy Social Simulation</button>
        </div>
      </section>

      <!-- Right: Dual Visuals (12-Month Curve + Side-by-Side Constellation) -->
      <section class="pl-stack-col">
        <div class="pl-card" id="ssTrajectoryCard"></div>
        <div class="pl-card" id="ssConstellationCard"></div>
      </section>
    </div>
  `;

  const q = sel => container.querySelector(sel);

  container.querySelectorAll("[data-soc-arch]").forEach(btn => {
    btn.addEventListener("click", () => {
      const arch = SOCIAL_ARCHETYPES.find(a => a.id === btn.dataset.socArch);
      if (!arch) return;
      updateState(s => {
        s.screensSidewalks = { archetypeId: arch.id, ...arch.inputs };
      });
      syncInputs();
      renderOutputs();
    });
  });

  const bindNum = (id, key) => {
    q(id).addEventListener("input", e => {
      const v = Number(e.target.value);
      updateState(s => {
        s.screensSidewalks[key] = v;
        s.screensSidewalks.archetypeId = "custom";
      });
      renderOutputs();
    });
  };
  bindNum("#ssVisits", "thirdPlaceVisitsWk");
  bindNum("#ssTravel", "driveMinToFriend");
  bindNum("#ssOnline", "onlineCommunityHrsWk");
  bindNum("#ssSpont", "spontaneityRate");
  bindNum("#ssNiche", "localNicheMatch");

  q("#ssWorkMode").addEventListener("change", e => {
    updateState(s => {
      s.screensSidewalks.workMode = e.target.value;
      s.screensSidewalks.archetypeId = "custom";
    });
    renderOutputs();
  });

  q("#ssCopyBtn").addEventListener("click", () => {
    const s = getState().screensSidewalks;
    const res = computeSocialSimulation(s);
    const txt = [
      `THE PLACE LEDGER — Screens vs. Sidewalks (12-Month Simulation)`,
      `Diagnosis: ${res.diagnosis}`,
      `Year-End Active Weak Ties: ${res.end.weakTies} | Close 'Airport-Pickup' Circle: ${res.end.airportCircle}`,
      `12-Month Hours: ${res.end.inPersonHrsCumulative} hrs in-person vs. ${res.end.onlineHrsCumulative} hrs online`,
      `Filter Precision: ${res.filterPrecision}/100 | Ambient Presence: ${res.ambientPresence}/100 | Unplug Fragility: ${res.unplugFragility}/100`,
      `Spontaneous Tuesday-Night Hang Odds: ${res.tuesdayHangOdds}%`,
      `Verdict: ${res.summary}`
    ].join("\n");
    copyToClipboard(txt, "Copied Screens vs. Sidewalks brief");
  });

  function syncInputs() {
    const ss = getState().screensSidewalks;
    q("#ssVisits").value = ss.thirdPlaceVisitsWk;
    q("#ssTravel").value = ss.driveMinToFriend;
    q("#ssOnline").value = ss.onlineCommunityHrsWk;
    q("#ssSpont").value = ss.spontaneityRate;
    q("#ssNiche").value = ss.localNicheMatch;
    q("#ssWorkMode").value = ss.workMode;
  }

  function buildTrajectorySvg(res) {
    const pts = res.months;
    const W = 520, H = 220, padL = 44, padR = 22, padT = 20, padB = 34;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const maxTies = Math.max(40, ...pts.map(p => p.weakTies)) * 1.1;
    const maxHrs = Math.max(250, ...pts.map(p => p.inPersonHrsCumulative)) * 1.1;

    const xFor = m => padL + ((m - 1) / 11) * plotW;
    const yTies = v => padT + plotH - (v / maxTies) * plotH;
    const yHrs = v => padT + plotH - (v / maxHrs) * plotH;
    const yInner = v => padT + plotH - (v / 12) * plotH;

    const pTies = pts.map((p, i) => `${i === 0 ? "M" : "L"}${xFor(p.month).toFixed(1)},${yTies(p.weakTies).toFixed(1)}`).join(" ");
    const pHrs = pts.map((p, i) => `${i === 0 ? "M" : "L"}${xFor(p.month).toFixed(1)},${yHrs(p.inPersonHrsCumulative).toFixed(1)}`).join(" ");
    const pInner = pts.map((p, i) => `${i === 0 ? "M" : "L"}${xFor(p.month).toFixed(1)},${yInner(p.airportCircle).toFixed(1)}`).join(" ");

    return `
      <svg viewBox="0 0 ${W} ${H}" class="pl-line-svg" role="img" aria-label="12-month growth of active weak ties, cumulative in-person hours, and inner-circle airport-pickup friends">
        ${[0, 0.33, 0.66, 1].map(f => {
          const y = padT + plotH - f * plotH;
          return `<line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(1)}" stroke="#E6E0D4" stroke-width="1" />`;
        }).join("")}
        ${[1, 3, 6, 9, 12].map(m => `
          <text x="${xFor(m).toFixed(1)}" y="${H - 10}" text-anchor="middle" class="pl-svg-tick">Mo ${m}</text>
        `).join("")}

        <path d="${pHrs}" fill="none" stroke="#334E68" stroke-width="2.2" stroke-dasharray="5 4" />
        <path d="${pTies}" fill="none" stroke="#236B59" stroke-width="3" stroke-linecap="round" />
        <path d="${pInner}" fill="none" stroke="#C24E32" stroke-width="2.8" stroke-linecap="round" />

        <circle cx="${xFor(12).toFixed(1)}" cy="${yTies(res.end.weakTies).toFixed(1)}" r="4.5" fill="#236B59" />
        <circle cx="${xFor(12).toFixed(1)}" cy="${yInner(res.end.airportCircle).toFixed(1)}" r="4.5" fill="#C24E32" />
      </svg>
      <div class="pl-chart-legend">
        <span><i style="background:#236B59"></i>Active Weak Ties: <strong>${res.end.weakTies}</strong></span>
        <span><i style="background:#C24E32"></i>Airport-Pickup Circle: <strong>${res.end.airportCircle}</strong></span>
        <span><i style="background:#334E68"></i>In-Person Hours: <strong>${res.end.inPersonHrsCumulative} hrs</strong></span>
      </div>
    `;
  }

  function buildConstellationSvg(res) {
    // Visualizes online nodes (outer ring) vs real-world proximity nodes (inner ring around You)
    const cx = 190, cy = 100;
    const weakCount = Math.min(24, Math.max(4, Math.round(res.end.weakTies / 2.2)));
    const innerCount = Math.min(10, Math.max(1, Math.round(res.end.airportCircle)));
    const onlineCount = Math.min(18, Math.max(2, Math.round(res.filterPrecision / 6)));

    const dots = [];
    // Online niche ring (dashed connections, vanish if unplugged)
    for (let i = 0; i < onlineCount; i++) {
      const ang = (i / onlineCount) * Math.PI * 2 + 0.2;
      const x = cx + Math.cos(ang) * 86;
      const y = cy + Math.sin(ang) * 76;
      dots.push(`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#334E68" stroke-dasharray="2 3" opacity="0.32" />`);
      dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#334E68" opacity="0.72" />`);
    }
    // Walkable weak-tie ring
    for (let i = 0; i < weakCount; i++) {
      const ang = (i / weakCount) * Math.PI * 2;
      const x = cx + Math.cos(ang) * 56;
      const y = cy + Math.sin(ang) * 50;
      dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.8" fill="#236B59" opacity="0.85" />`);
    }
    // Inner airport-pickup circle
    for (let i = 0; i < innerCount; i++) {
      const ang = (i / innerCount) * Math.PI * 2 + 0.5;
      const x = cx + Math.cos(ang) * 28;
      const y = cy + Math.sin(ang) * 26;
      dots.push(`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#C24E32" stroke-width="1.4" opacity="0.65" />`);
      dots.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="#C24E32" stroke="#FFFDF9" stroke-width="1.5" />`);
    }

    return `
      <svg viewBox="0 0 380 200" class="pl-quad-svg" role="img" aria-label="Network constellation showing close inner circle, walkable weak ties, and outer online niche ring">
        <ellipse cx="${cx}" cy="${cy}" rx="86" ry="76" fill="none" stroke="#D5CEC0" stroke-dasharray="4 4" />
        <ellipse cx="${cx}" cy="${cy}" rx="56" ry="50" fill="#E3F2EC" opacity="0.4" stroke="#A7D4C5" />
        <ellipse cx="${cx}" cy="${cy}" rx="28" ry="26" fill="#FCECE7" opacity="0.65" stroke="#E4A899" />
        ${dots.join("")}
        <circle cx="${cx}" cy="${cy}" r="11" fill="#1A2430" />
        <text x="${cx}" y="${cy + 3.5}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#FFFDF9" font-family="IBM Plex Mono, monospace">YOU</text>
      </svg>
      <div class="pl-chart-legend">
        <span><i style="background:#C24E32"></i>Inner Circle (IRL Help)</span>
        <span><i style="background:#236B59"></i>Walkable Weak Ties</span>
        <span><i style="background:#334E68"></i>Online Niche Ring</span>
      </div>
    `;
  }

  function renderOutputs() {
    const ss = getState().screensSidewalks;
    const res = computeSocialSimulation(ss);

    container.querySelectorAll("[data-soc-arch]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.socArch === ss.archetypeId);
    });

    const setO = (k, t) => {
      const el = container.querySelector(`[data-ss-out="${k}"]`);
      if (el) el.textContent = t;
    };
    setO("thirdPlaceVisitsWk", `${ss.thirdPlaceVisitsWk}/wk`);
    setO("driveMinToFriend", `${ss.driveMinToFriend} min`);
    setO("onlineCommunityHrsWk", `${ss.onlineCommunityHrsWk} hrs/wk`);
    setO("spontaneityRate", `${ss.spontaneityRate}%`);
    setO("localNicheMatch", `${ss.localNicheMatch}/100`);

    q("#ssHeroStage").innerHTML = `
      <div class="pl-verdict-banner pl-verdict-banner-single is-${res.tone}">
        <div class="pl-verdict-left">
          <div class="pl-grade-badge is-${res.tone}">
            <span class="pl-grade-letter">${res.tuesdayHangOdds}%</span>
            <span class="pl-grade-sub">Tue-Night Odds</span>
          </div>
          <div>
            <div class="pl-verdict-kicker">Social Architecture &bull; <strong>${escapeHtml(res.diagnosis)}</strong></div>
            <h3 class="pl-verdict-headline">${escapeHtml(res.headline)}</h3>
            <p class="pl-verdict-copy">${escapeHtml(res.summary)}</p>
          </div>
        </div>
      </div>

      <div class="pl-kpi-strip pl-kpi-strip-4">
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">Active ${jargonTag("Weak Ties", "Weak Ties")} (Yr End)</span>
          <strong class="pl-kpi-num is-good">${res.end.weakTies}</strong>
          <span class="pl-kpi-sub">Familiar neighborhood nods &amp; casual regulars</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">"Airport-Pickup" Depth</span>
          <strong class="pl-kpi-num">${res.end.airportCircle} <small>close friends</small></strong>
          <span class="pl-kpi-sub">People physically near enough to help move a couch</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">12-Mo Real-World Hours</span>
          <strong class="pl-kpi-num">${res.end.inPersonHrsCumulative}<small> hrs</small></strong>
          <span class="pl-kpi-sub">vs. ${res.end.onlineHrsCumulative} hrs logged on online communities</span>
        </div>
        <div class="pl-kpi-card">
          <span class="pl-kpi-label">${jargonTag("Unplug Fragility", "Unplug Fragility")}</span>
          <strong class="pl-kpi-num ${res.unplugFragility >= 60 ? "is-warn" : "is-good"}">${res.unplugFragility}<small>/100</small></strong>
          <span class="pl-kpi-sub">${res.unplugFragility >= 60 ? "High risk if you close apps for 30 days" : "Resilient even if you delete every social app"}</span>
        </div>
      </div>
    `;

    const meter = (label, val, color, hint) => `
      <div class="pl-meter-row">
        <div class="pl-meter-labels">
          <span>${label}</span>
          <strong class="pl-mono">${val}/100</strong>
        </div>
        <div class="pl-meter-track">
          <div class="pl-meter-fill" style="width:${val}%;background:${color}"></div>
        </div>
        <small class="pl-meter-cap">${hint}</small>
      </div>
    `;

    q("#ssMeters").innerHTML = `
      <h4 class="pl-mini-head">The Two Distinct Social Mechanics</h4>
      ${meter(`${jargonTag("Filter Precision", "Filter Precision")} (Online Strength)`, res.filterPrecision, "#334E68", "Speed of finding exact niche peers regardless of geography")}
      ${meter(`${jargonTag("Ambient Presence", "Ambient Presence")} (Urban Strength)`, res.ambientPresence, "#236B59", "Effortless belonging from recurring neighborhood spaces")}
      ${meter(`${jargonTag("Unplug Fragility", "Unplug Fragility")} (Lower is Stronger)`, res.unplugFragility, "#C24E32", "How fast connection drops if you log off screens for a month")}
    `;

    q("#ssTrajectoryCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>12-Month Friendship &amp; Weak-Tie Compounding</h3>
          <p class="pl-micro-note">In late-2026 U.S. surveys, 44% say virtual chats don't substitute for in-person presence—distance &amp; effort are the #1 silent killers.</p>
        </div>
      </div>
      ${buildTrajectorySvg(res)}
    `;

    q("#ssConstellationCard").innerHTML = `
      <div class="pl-card-head">
        <div>
          <h3>Your Social Constellation (Rings of Belonging)</h3>
          <p class="pl-micro-note">Notice how the <strong>Hybrid Bridge</strong> uses online communities to discover people, then pulls them inside a 15-minute physical radius.</p>
        </div>
      </div>
      ${buildConstellationSvg(res)}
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
