/**
 * The Analog Button — Screen Painters
 * Renders Core 5 pills, 16-More collapsible drawer, Active Mission Card,
 * Offline Memory Shelf, 3-Step Community Submission Studio, and 3-Slide Tour.
 */
import { QUALIFIERS, QUALIFIER_GROUPS, CATEGORIES } from "../data/qualifiers.js";
import { describeMarkers } from "./matchEngine.js";
import { formatLocalTimeRange, getExactNowRounded } from "./calendarExport.js";

const QUICK_DURATIONS = [15, 25, 30, 45, 60, 90, 120];

export function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/**
 * Renders one qualifier control row (Label + Any + Choice pills).
 */
function renderQualifierRow(q, activeValue, mode = "filter") {
  const isFilter = mode === "filter";
  const selected = activeValue !== undefined && activeValue !== null ? String(activeValue) : null;

  const anyBtn = isFilter
    ? `<button type="button" class="q-pill ${selected === null ? "is-active" : ""}" data-q-idx="${q.idx}" data-q-val="any" aria-pressed="${selected === null}">Any</button>`
    : "";

  const choiceBtns = q.choices
    .map((label, cIdx) => {
      const isAct = selected === String(cIdx);
      return `<button type="button" class="q-pill ${isAct ? "is-active" : ""}" data-q-idx="${q.idx}" data-q-val="${cIdx}" aria-pressed="${isAct}">${escapeHtml(label)}</button>`;
    })
    .join("");

  const mobileSelect = isFilter
    ? `<select class="q-mobile-select" data-q-idx="${q.idx}" aria-label="${escapeHtml(q.label)}">
        <option value="any" ${selected === null ? "selected" : ""}>Any</option>
        ${q.choices.map((label, cIdx) => `<option value="${cIdx}" ${selected === String(cIdx) ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}
      </select>`
    : "";

  return `
    <div class="qualifier-row ${selected !== null ? "has-selection" : ""}" data-qualifier-key="${q.key}">
      <div class="qualifier-label">
        <span class="q-num">${String(q.idx + 1).padStart(2, "0")}</span>
        <span>${escapeHtml(q.label)}</span>
      </div>
      <div class="qualifier-pills" data-no-mobile-picker="1" role="group" aria-label="${escapeHtml(q.label)}">
        ${anyBtn}
        ${choiceBtns}
      </div>
      ${mobileSelect}
    </div>
  `;
}

export function renderCore5Qualifiers(container, activeFilters) {
  const coreIndices = QUALIFIER_GROUPS[0].indices;
  container.innerHTML = coreIndices
    .map(idx => renderQualifierRow(QUALIFIERS[idx], activeFilters[idx], "filter"))
    .join("");
}

export function renderExtra16Qualifiers(container, activeFilters) {
  const extraGroups = QUALIFIER_GROUPS.slice(1);
  container.innerHTML = extraGroups
    .map(grp => {
      const activeInGroup = grp.indices.filter(i => activeFilters[i] !== undefined).length;
      const rows = grp.indices
        .map(idx => renderQualifierRow(QUALIFIERS[idx], activeFilters[idx], "filter"))
        .join("");
      return `
        <section class="extra-group" data-group-id="${grp.id}">
          <header class="extra-group-header">
            <div>
              <h3>${escapeHtml(grp.title)}</h3>
              <p>${escapeHtml(grp.subtitle)}</p>
            </div>
            ${activeInGroup > 0 ? `<span class="group-active-badge">${activeInGroup} active</span>` : ""}
          </header>
          <div class="extra-group-grid">${rows}</div>
        </section>
      `;
    })
    .join("");
}

export function renderPoolSummary(el, analysis, poolMode, userCount) {
  const { totalCatalog, totalUnseen, activeFilterCount, exactUnseenCount } = analysis;
  const seenCount = totalCatalog - totalUnseen;

  let matchText = "";
  if (activeFilterCount === 0) {
    matchText = `<strong>${totalUnseen.toLocaleString()}</strong> unseen offline missions ready (out of ${totalCatalog.toLocaleString()} total)`;
  } else if (exactUnseenCount > 0) {
    matchText = `<strong>${exactUnseenCount.toLocaleString()}</strong> unseen exact matches for your ${activeFilterCount} active ${activeFilterCount === 1 ? "filter" : "filters"}`;
  } else {
    matchText = `<strong>0 exact unseen</strong> — tapping the button will serve the <strong>closest nearest-match</strong> automatically`;
  }

  el.innerHTML = `
    <div class="pool-status-line">
      <span class="status-dot ${exactUnseenCount > 0 || activeFilterCount === 0 ? "is-live" : "is-flex"}"></span>
      <span>${matchText}</span>
    </div>
    <div class="pool-meta-chips">
      <span class="meta-chip" title="Tracked privately in localStorage so you never see repeats">${seenCount} seen · 0 repeats</span>
      <span class="meta-chip">${userCount} User-Created in pool</span>
      <span class="meta-chip meta-mode">${poolMode === "d1" ? "Global D1 Pool Live" : "Local Pool + Share Links"}</span>
    </div>
  `;
}

export function renderActiveCard(container, dealResult, selectedDurationMins) {
  if (!dealResult) {
    container.innerHTML = `
      <div class="mission-empty-state">
        <div class="empty-badge">READY WHEN YOU ARE</div>
        <h2>Put the phone down for the next 15–60 minutes.</h2>
        <p>Tap <strong>Give Me Something Offline</strong> above for a concrete, screen-free mission—or tune any of the 21 "This vs. That" dials below first.</p>
      </div>
    `;
    return;
  }

  if (dealResult.status === "exhausted") {
    container.innerHTML = `
      <div class="mission-empty-state is-exhausted">
        <div class="empty-badge">DECK COMPLETE</div>
        <h2>You cleared every unseen activity in the entire pool.</h2>
        <p>That is genuinely impressive offline living. Reset your seen history to deal fresh again, or add your own new mission to the pool.</p>
        <button type="button" class="btn-secondary" data-action="reset-seen">Reset Seen History</button>
      </div>
    `;
    return;
  }

  const { activity, score, status } = dealResult;
  const dur = selectedDurationMins || activity.durationMins;
  const now = getExactNowRounded();
  const timeRangeStr = formatLocalTimeRange(now, dur);
  const allMarkers = describeMarkers(activity.markers);
  const core5 = allMarkers.slice(0, 5);
  const extra16 = allMarkers.slice(5);

  const isUserCreated = activity.source === "user-created";
  const matchBanner = status === "nearest" && score && score.flexed.length
    ? `<div class="nearest-banner" role="status">
         <strong>Nearest Match (${score.matchedCount} of ${score.totalActive} filters):</strong>
         ${score.flexed.map(f => `<span>${escapeHtml(f.label)} is <em>${escapeHtml(f.actual)}</em> instead of ${escapeHtml(f.wanted)}</span>`).join(" · ")}
       </div>`
    : (score && score.totalActive > 0
      ? `<div class="exact-banner">Exact match across all ${score.totalActive} selected ${score.totalActive === 1 ? "qualifier" : "qualifiers"}</div>`
      : "");

  const durationPills = QUICK_DURATIONS.map(m => {
    const label = m >= 60 ? (m % 60 === 0 ? `${m / 60}h` : `${m}m`) : `${m}m`;
    return `<button type="button" class="dur-pill ${dur === m ? "is-active" : ""}" data-action="set-duration" data-mins="${m}">${label}</button>`;
  }).join("");

  container.innerHTML = `
    <article class="mission-card deal-animate" data-activity-id="${escapeHtml(activity.id)}">
      ${matchBanner}
      <div class="mission-card-top">
        <div class="mission-badges">
          <span class="cat-badge">${escapeHtml(activity.category)}</span>
          ${isUserCreated
            ? `<span class="user-badge" title="Added by a community member and verified across all 21 markers">User-Created · ${escapeHtml(activity.author || "Community")}</span>`
            : `<span class="curated-badge">Curated Catalog</span>`}
        </div>
        <span class="duration-readout">${dur} min</span>
      </div>

      <h2 class="mission-title">${escapeHtml(activity.title)}</h2>
      <p class="mission-prompt">${escapeHtml(activity.prompt)}</p>

      <div class="core-tag-strip" aria-label="Core 5 Qualifiers">
        ${core5.map(m => `<span class="tag-chip"><strong>${escapeHtml(m.label)}:</strong> ${escapeHtml(m.value)}</span>`).join("")}
      </div>

      <details class="all-21-details">
        <summary>Inspect all 21 "This vs. That" markers for this card</summary>
        <div class="extra-tags-grid">
          ${extra16.map(m => `<span class="mini-tag"><em>${escapeHtml(m.label)}:</em> ${escapeHtml(m.value)}</span>`).join("")}
        </div>
      </details>

      <section class="calendar-block-panel" id="calendarBlockerPanel">
        <div class="cal-header">
          <div>
            <h3>Block Off Right Now on Your Calendar</h3>
            <p class="cal-time-preview">Stamps <strong>${escapeHtml(timeRangeStr)}</strong> (local time) so you remember what you did when looking back later.</p>
          </div>
        </div>

        <div class="duration-adjust-row">
          <span class="dur-label">Adjust length:</span>
          <div class="dur-pills">${durationPills}</div>
        </div>

        <div class="cal-actions">
          <button type="button" class="btn-cal-primary" data-action="download-ics" id="downloadIcsBtn">
            Block Calendar Now (.ics)
            <span class="btn-sub">Apple Calendar · Outlook · Desktop</span>
          </button>
          <button type="button" class="btn-cal-secondary" data-action="open-gcal" id="openGcalBtn">
            Add to Google Calendar Now
            <span class="btn-sub">1-tap live event stamped to this minute</span>
          </button>
        </div>
      </section>

      <footer class="mission-card-footer">
        <button type="button" class="btn-ghost" data-action="deal-next">Deal Another Unseen Card</button>
        <button type="button" class="btn-ghost" data-action="copy-share">Copy Shareable Card Link</button>
      </footer>
    </article>
  `;
}

export function renderMemoryShelf(container, entries) {
  if (!entries.length) {
    container.innerHTML = `
      <div class="memory-empty">
        <p>No offline moments stamped yet. Whenever you tap <strong>Block Calendar Now</strong> on an activity, a receipt appears here so you can jot a 1-line memory afterward.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = entries
    .map(item => {
      const d = new Date(item.startedAt);
      const dateStr = d.toLocaleDateString([], { month: "short", day: "numeric" });
      const timeStr = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
      return `
        <div class="memory-item" data-log-id="${escapeHtml(item.logId)}">
          <div class="memory-item-head">
            <div>
              <strong>${escapeHtml(item.title)}</strong>
              <span class="memory-meta">${dateStr} · ${timeStr} · ${item.durationMins} min · ${escapeHtml(item.category)}</span>
            </div>
            <button type="button" class="btn-icon-del" data-action="delete-memory" data-log-id="${escapeHtml(item.logId)}" aria-label="Remove memory">×</button>
          </div>
          <label class="memory-note-label">
            <span>What actually happened?</span>
            <input type="text" class="memory-note-input" data-log-id="${escapeHtml(item.logId)}" value="${escapeHtml(item.note || "")}" placeholder="Jot one quick sentence to remember this afternoon..." maxlength="280" />
          </label>
        </div>
      `;
    })
    .join("");
}

/**
 * Renders the 3-step marker tagging screens inside the Community Submission Studio.
 */
export function renderSubmissionMarkers(container, stepIndex, draftMarkers) {
  // Split 21 markers into 3 clean packs of 7
  const packs = [
    { title: "Step 2A · Core 5 + Company & Time (1–7)", indices: [0, 1, 2, 3, 4, 5, 6] },
    { title: "Step 2B · Logistics & Body/Mind (8–14)", indices: [7, 8, 9, 10, 11, 12, 13] },
    { title: "Step 2C · Utility, Social & Texture (15–21)", indices: [14, 15, 16, 17, 18, 19, 20] }
  ];
  const pack = packs[stepIndex] || packs[0];

  container.innerHTML = `
    <div class="submit-pack-head">
      <h4>${pack.title}</h4>
      <p>Every marker is required so your idea slots cleanly into the 21-axis filter engine.</p>
    </div>
    <div class="submit-pack-rows">
      ${pack.indices.map(idx => renderQualifierRow(QUALIFIERS[idx], draftMarkers[idx], "submit")).join("")}
    </div>
  `;
}

export function populateCategorySelect(selectEl) {
  selectEl.innerHTML = CATEGORIES.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
}
