/**
 * The Analog Button — Application Controller (Traffic Cop)
 * Coordinates 1,290+ curated activities + community pool, 21-axis filters,
 * Fisher-Yates zero-repeat deck, exact-now calendar stamping, and 3-step submissions.
 */
import { BUILTIN_ACTIVITIES_TUPLES } from "../data/activities-catalog.js";
import {
  unpackTupleCatalog,
  loadSeenIds,
  saveSeenIds,
  clearSeenIds,
  analyzePool,
  dealNextActivity
} from "./matchEngine.js";
import {
  downloadIcsEvent,
  buildGoogleCalendarUrl,
  loadMemoryLog,
  recordMemoryStamp,
  updateMemoryNote,
  deleteMemoryEntry,
  exportMemoryJournalMarkdown
} from "./calendarExport.js";
import { validateSubmission } from "./moderation.js";
import {
  ActivityPoolAdapter,
  encodeCardShareHash,
  decodeCardShareHash
} from "./poolAdapter.js";
import {
  renderCore5Qualifiers,
  renderExtra16Qualifiers,
  renderPoolSummary,
  renderActiveCard,
  renderMemoryShelf,
  renderSubmissionMarkers,
  populateCategorySelect
} from "./ui.js";

const TOUR_SEEN_KEY = "cgibsonlab_analog_tour_seen_v1";

const state = {
  curated: unpackTupleCatalog(BUILTIN_ACTIVITIES_TUPLES),
  community: [],
  seenIds: loadSeenIds(),
  activeFilters: {}, // { [qualifierIndex]: "0" | "1" | "2" }
  currentDeal: null,
  selectedDurationMins: null,
  memoryLog: loadMemoryLog(),
  extraDrawerOpen: false,
  memoryDrawerOpen: false,
  // Submission studio wizard state
  submitStep: 0, // 0 = Idea details, 1 = Markers 1-7, 2 = Markers 8-14, 3 = Markers 15-21
  draft: {
    title: "",
    prompt: "",
    durationMins: 30,
    category: "Neighborhood",
    author: "",
    markers: {} // { 0..20: "0"|"1"|"2" }
  },
  tourSlide: 0
};

const poolAdapter = new ActivityPoolAdapter();

const els = {
  body: document.body,
  bigBtn: document.getElementById("bigAnalogBtn"),
  bigBtnSub: document.getElementById("bigBtnSub"),
  activeCardSlot: document.getElementById("activeCardSlot"),
  poolSummaryBar: document.getElementById("poolSummaryBar"),
  core5Grid: document.getElementById("core5Grid"),
  extra16Drawer: document.getElementById("extra16Drawer"),
  extra16Grid: document.getElementById("extra16Grid"),
  toggle16Btn: document.getElementById("toggle16Btn"),
  clearFiltersBtn: document.getElementById("clearFiltersBtn"),
  resetSeenBtn: document.getElementById("resetSeenBtn"),
  openSubmitBtn: document.getElementById("openSubmitBtn"),
  openMemoryBtn: document.getElementById("openMemoryBtn"),
  memoryCountBadge: document.getElementById("memoryCountBadge"),
  memoryDrawer: document.getElementById("memoryDrawer"),
  memoryList: document.getElementById("memoryList"),
  closeMemoryBtn: document.getElementById("closeMemoryBtn"),
  exportJournalBtn: document.getElementById("exportJournalBtn"),
  // Submit Modal
  submitModal: document.getElementById("submitModal"),
  closeSubmitBtn: document.getElementById("closeSubmitBtn"),
  submitTitle: document.getElementById("submitTitle"),
  submitPrompt: document.getElementById("submitPrompt"),
  submitDuration: document.getElementById("submitDuration"),
  submitDurationVal: document.getElementById("submitDurationVal"),
  submitCategory: document.getElementById("submitCategory"),
  submitAuthor: document.getElementById("submitAuthor"),
  submitStep0: document.getElementById("submitStep0"),
  submitMarkersHost: document.getElementById("submitMarkersHost"),
  submitProgressFill: document.getElementById("submitProgressFill"),
  submitProgressText: document.getElementById("submitProgressText"),
  submitErrorBox: document.getElementById("submitErrorBox"),
  submitPrevBtn: document.getElementById("submitPrevBtn"),
  submitNextBtn: document.getElementById("submitNextBtn"),
  submitPublishBtn: document.getElementById("submitPublishBtn"),
  // Tour Modal
  openTourBtn: document.getElementById("openTourBtn"),
  tourModal: document.getElementById("tourModal"),
  closeTourBtn: document.getElementById("closeTourBtn"),
  tourPrevBtn: document.getElementById("tourPrevBtn"),
  tourNextBtn: document.getElementById("tourNextBtn"),
  tourSlides: document.querySelectorAll(".tour-slide"),
  tourDots: document.getElementById("tourDots"),
  toastHost: document.getElementById("toastHost")
};

function getAllActivities() {
  return [...state.community, ...state.curated];
}

function showToast(message, tone = "info") {
  const toast = document.createElement("div");
  toast.className = `toast-pill is-${tone}`;
  toast.textContent = message;
  els.toastHost.appendChild(toast);
  setTimeout(() => toast.classList.add("is-visible"), 10);
  setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => toast.remove(), 300);
  }, 3400);
}

function applyUrlModeFlags() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("embed") === "true") els.body.classList.add("is-embed");
  if (params.get("app") === "true") els.body.classList.add("is-app");
}

function updateFilterChrome() {
  const all = getAllActivities();
  const analysis = analyzePool(all, state.activeFilters, state.seenIds);

  renderCore5Qualifiers(els.core5Grid, state.activeFilters);
  renderExtra16Qualifiers(els.extra16Grid, state.activeFilters);
  renderPoolSummary(els.poolSummaryBar, analysis, poolAdapter.mode, state.community.length);

  const extraActiveCount = Object.keys(state.activeFilters).filter(k => Number(k) >= 5).length;
  els.toggle16Btn.innerHTML = state.extraDrawerOpen
    ? `Hide Extra 16 Qualifiers ${extraActiveCount ? `<span class="pill-count">${extraActiveCount} on</span>` : ""}`
    : `Tune 16 More Qualifiers ${extraActiveCount ? `<span class="pill-count">${extraActiveCount} on</span>` : ""}`;
  els.toggle16Btn.setAttribute("aria-expanded", String(state.extraDrawerOpen));

  const totalActive = Object.keys(state.activeFilters).length;
  els.clearFiltersBtn.disabled = totalActive === 0;
  els.clearFiltersBtn.textContent = totalActive > 0 ? `Clear Filters (${totalActive})` : "Clear Filters";

  if (analysis.activeFilterCount === 0) {
    els.bigBtnSub.textContent = `${analysis.totalUnseen.toLocaleString()} unseen phone-free missions in the deck`;
  } else if (analysis.exactUnseenCount > 0) {
    els.bigBtnSub.textContent = `${analysis.exactUnseenCount.toLocaleString()} exact unseen matches ready`;
  } else {
    els.bigBtnSub.textContent = `Strict filter — will serve your closest nearest-match`;
  }
}

function updateMemoryBadgeAndShelf() {
  els.memoryCountBadge.textContent = String(state.memoryLog.length);
  renderMemoryShelf(els.memoryList, state.memoryLog);
}

function dealCard() {
  const all = getAllActivities();
  const result = dealNextActivity(all, state.activeFilters, state.seenIds);
  state.currentDeal = result;

  if (result.activity) {
    state.selectedDurationMins = result.activity.durationMins;
    state.seenIds.add(result.activity.id);
    saveSeenIds(state.seenIds);
  } else {
    state.selectedDurationMins = null;
  }

  renderActiveCard(els.activeCardSlot, state.currentDeal, state.selectedDurationMins);
  updateFilterChrome();

  // Tactile button feedback
  els.bigBtn.classList.remove("is-pulsing");
  void els.bigBtn.offsetWidth;
  els.bigBtn.classList.add("is-pulsing");
}

function handleFilterClick(e) {
  const btn = e.target.closest(".q-pill");
  if (!btn) return;
  const idx = Number(btn.dataset.qIdx);
  const val = btn.dataset.qVal;
  if (val === "any" || state.activeFilters[idx] === val) {
    delete state.activeFilters[idx];
  } else {
    state.activeFilters[idx] = val;
  }
  updateFilterChrome();
}

function handleFilterSelectChange(e) {
  const sel = e.target.closest(".q-mobile-select");
  if (!sel) return;
  const idx = Number(sel.dataset.qIdx);
  const val = sel.value;
  if (val === "any") {
    delete state.activeFilters[idx];
  } else {
    state.activeFilters[idx] = val;
  }
  updateFilterChrome();
}

function handleCardAction(e) {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const action = btn.dataset.action;

  if (action === "reset-seen") {
    state.seenIds = clearSeenIds();
    showToast("Seen history cleared — full deck restored.", "success");
    dealCard();
    return;
  }

  const activity = state.currentDeal?.activity;
  if (!activity) return;

  if (action === "set-duration") {
    state.selectedDurationMins = Number(btn.dataset.mins);
    renderActiveCard(els.activeCardSlot, state.currentDeal, state.selectedDurationMins);
    return;
  }

  if (action === "download-ics") {
    const dur = state.selectedDurationMins || activity.durationMins;
    downloadIcsEvent(activity, dur);
    state.memoryLog = recordMemoryStamp(activity, dur, "ics");
    updateMemoryBadgeAndShelf();
    showToast(`Calendar file downloaded (${dur}m stamped right now) & added to your Memory Log.`, "success");
    return;
  }

  if (action === "open-gcal") {
    const dur = state.selectedDurationMins || activity.durationMins;
    const url = buildGoogleCalendarUrl(activity, dur);
    window.open(url, "_blank", "noopener,noreferrer");
    state.memoryLog = recordMemoryStamp(activity, dur, "gcal");
    updateMemoryBadgeAndShelf();
    showToast(`Opened Google Calendar (${dur}m stamped right now) & logged to your Memory Shelf.`, "success");
    return;
  }

  if (action === "deal-next") {
    dealCard();
    return;
  }

  if (action === "copy-share") {
    const hash = encodeCardShareHash(activity);
    const shareUrl = `${window.location.origin}${window.location.pathname}${hash}`;
    navigator.clipboard?.writeText(shareUrl).then(
      () => showToast("Shareable card link copied! Anyone who opens it gets this mission.", "success"),
      () => showToast(`Share link ready: ${shareUrl}`, "info")
    );
  }
}

/* --------------------------------------------------------------------------
 * 3-Step Community Submission Studio (All 21 Markers Mandatory)
 * -------------------------------------------------------------------------- */
function openSubmitModal() {
  state.submitStep = 0;
  state.draft = {
    title: "",
    prompt: "",
    durationMins: 30,
    category: "Neighborhood",
    author: "",
    markers: {}
  };
  els.submitTitle.value = "";
  els.submitPrompt.value = "";
  els.submitDuration.value = "30";
  els.submitDurationVal.textContent = "30 min";
  els.submitCategory.value = "Neighborhood";
  els.submitAuthor.value = "";
  els.submitErrorBox.hidden = true;
  els.submitErrorBox.innerHTML = "";
  renderSubmitWizard();
  els.submitModal.hidden = false;
  els.submitTitle.focus();
}

function closeSubmitModal() {
  els.submitModal.hidden = true;
}

function renderSubmitWizard() {
  const taggedCount = Object.keys(state.draft.markers).length;
  const pct = Math.round((taggedCount / 21) * 100);
  els.submitProgressFill.style.width = `${pct}%`;
  els.submitProgressText.textContent = `${taggedCount} / 21 markers tagged`;

  if (state.submitStep === 0) {
    els.submitStep0.hidden = false;
    els.submitMarkersHost.hidden = true;
  } else {
    els.submitStep0.hidden = true;
    els.submitMarkersHost.hidden = false;
    renderSubmissionMarkers(els.submitMarkersHost, state.submitStep - 1, state.draft.markers);
  }

  els.submitPrevBtn.hidden = state.submitStep === 0;
  els.submitNextBtn.hidden = state.submitStep === 3;
  els.submitPublishBtn.hidden = state.submitStep !== 3;
  els.submitPublishBtn.disabled = taggedCount < 21;
  els.submitNextBtn.textContent = state.submitStep === 0 ? "Next: Tag 21 Qualifiers →" : "Next 7 Qualifiers →";
}

function handleSubmitMarkerClick(e) {
  const btn = e.target.closest(".q-pill");
  if (!btn) return;
  const idx = Number(btn.dataset.qIdx);
  const val = btn.dataset.qVal;
  state.draft.markers[idx] = val;
  renderSubmitWizard();
}

async function handlePublishSubmission() {
  els.submitErrorBox.hidden = true;
  let markersStr = "";
  for (let i = 0; i < 21; i++) {
    markersStr += state.draft.markers[i] ?? "";
  }

  const payload = {
    title: els.submitTitle.value,
    prompt: els.submitPrompt.value,
    durationMins: Number(els.submitDuration.value),
    category: els.submitCategory.value,
    author: els.submitAuthor.value || "Community Builder",
    markers: markersStr
  };

  const check = validateSubmission(payload, getAllActivities());
  if (!check.ok) {
    els.submitErrorBox.hidden = false;
    els.submitErrorBox.innerHTML = `<strong>Hold up — quick fix needed:</strong><ul>${check.errors.map(err => `<li>${err}</li>`).join("")}</ul>`;
    return;
  }

  els.submitPublishBtn.disabled = true;
  els.submitPublishBtn.textContent = "Publishing...";

  const res = await poolAdapter.submitCommunityActivity(payload);
  els.submitPublishBtn.textContent = "Add to the Pool";

  if (!res.ok) {
    els.submitPublishBtn.disabled = false;
    els.submitErrorBox.hidden = false;
    els.submitErrorBox.innerHTML = `<strong>Couldn't publish:</strong> ${res.error}`;
    return;
  }

  state.community = [res.item, ...state.community];
  state.currentDeal = {
    status: "exact",
    activity: res.item,
    score: { exact: true, matchedCount: 0, totalActive: 0, flexed: [] },
    remainingInSlice: 0
  };
  state.selectedDurationMins = res.item.durationMins;
  renderActiveCard(els.activeCardSlot, state.currentDeal, state.selectedDurationMins);
  updateFilterChrome();
  closeSubmitModal();

  showToast(
    res.persistedTo === "d1"
      ? "Published to the global User-Created pool!"
      : "Added to your pool as User-Created! Use 'Copy Shareable Card Link' to send it to friends.",
    "success"
  );
}

/* --------------------------------------------------------------------------
 * 3-Slide Skippable Tour
 * -------------------------------------------------------------------------- */
function renderTour() {
  els.tourSlides.forEach((s, i) => {
    s.hidden = i !== state.tourSlide;
  });
  els.tourDots.innerHTML = [0, 1, 2]
    .map(i => `<span class="tour-dot ${i === state.tourSlide ? "is-active" : ""}"></span>`)
    .join("");
  els.tourPrevBtn.disabled = state.tourSlide === 0;
  els.tourNextBtn.textContent = state.tourSlide === 2 ? "Start Exploring Offline" : "Next →";
}

function openTour() {
  state.tourSlide = 0;
  renderTour();
  els.tourModal.hidden = false;
}

function closeTour() {
  els.tourModal.hidden = true;
  try {
    localStorage.setItem(TOUR_SEEN_KEY, "1");
  } catch {
    // Ignore
  }
}

/* --------------------------------------------------------------------------
 * Initialization & Event Wiring
 * -------------------------------------------------------------------------- */
async function init() {
  applyUrlModeFlags();
  populateCategorySelect(els.submitCategory);

  state.community = await poolAdapter.loadCommunityActivities();

  // Check if opened with a shared #card=... hash
  const shared = decodeCardShareHash(window.location.hash);
  if (shared) {
    poolAdapter.adoptSharedCard(shared);
    if (!state.community.some(x => x.id === shared.id)) {
      state.community = [shared, ...state.community];
    }
    state.currentDeal = {
      status: "exact",
      activity: shared,
      score: { exact: true, matchedCount: 0, totalActive: 0, flexed: [] }
    };
    state.selectedDurationMins = shared.durationMins;
    showToast(`Loaded shared User-Created mission: "${shared.title}"`, "info");
  }

  renderActiveCard(els.activeCardSlot, state.currentDeal, state.selectedDurationMins);
  updateFilterChrome();
  updateMemoryBadgeAndShelf();

  // Primary tactile button
  els.bigBtn.addEventListener("click", dealCard);

  // Filter controls
  els.core5Grid.addEventListener("click", handleFilterClick);
  els.core5Grid.addEventListener("change", handleFilterSelectChange);
  els.extra16Grid.addEventListener("click", handleFilterClick);
  els.extra16Grid.addEventListener("change", handleFilterSelectChange);

  els.toggle16Btn.addEventListener("click", () => {
    state.extraDrawerOpen = !state.extraDrawerOpen;
    els.extra16Drawer.hidden = !state.extraDrawerOpen;
    updateFilterChrome();
  });

  els.clearFiltersBtn.addEventListener("click", () => {
    state.activeFilters = {};
    updateFilterChrome();
    showToast("All 21 qualifiers reset to Any.", "info");
  });

  els.resetSeenBtn.addEventListener("click", () => {
    state.seenIds = clearSeenIds();
    updateFilterChrome();
    showToast("Zero-repeat seen deck reset to 0.", "success");
  });

  // Active mission card actions
  els.activeCardSlot.addEventListener("click", handleCardAction);

  // Offline Memory Shelf
  els.openMemoryBtn.addEventListener("click", () => {
    state.memoryDrawerOpen = !state.memoryDrawerOpen;
    els.memoryDrawer.hidden = !state.memoryDrawerOpen;
  });
  els.closeMemoryBtn.addEventListener("click", () => {
    state.memoryDrawerOpen = false;
    els.memoryDrawer.hidden = true;
  });
  els.exportJournalBtn.addEventListener("click", () => {
    if (!state.memoryLog.length) {
      showToast("Stamp at least one calendar activity before exporting.", "info");
      return;
    }
    exportMemoryJournalMarkdown();
    showToast("Exported offline-memory-journal.md", "success");
  });
  els.memoryList.addEventListener("input", e => {
    if (e.target.classList.contains("memory-note-input")) {
      state.memoryLog = updateMemoryNote(e.target.dataset.logId, e.target.value);
    }
  });
  els.memoryList.addEventListener("click", e => {
    const del = e.target.closest("[data-action='delete-memory']");
    if (!del) return;
    state.memoryLog = deleteMemoryEntry(del.dataset.logId);
    updateMemoryBadgeAndShelf();
  });

  // Community Submission Studio
  els.openSubmitBtn.addEventListener("click", openSubmitModal);
  els.closeSubmitBtn.addEventListener("click", closeSubmitModal);
  els.submitDuration.addEventListener("input", () => {
    els.submitDurationVal.textContent = `${els.submitDuration.value} min`;
  });
  els.submitMarkersHost.addEventListener("click", handleSubmitMarkerClick);
  els.submitPrevBtn.addEventListener("click", () => {
    state.submitStep = Math.max(0, state.submitStep - 1);
    renderSubmitWizard();
  });
  els.submitNextBtn.addEventListener("click", () => {
    if (state.submitStep === 0) {
      const t = els.submitTitle.value.trim();
      const p = els.submitPrompt.value.trim();
      if (t.length < 5 || p.length < 15) {
        els.submitErrorBox.hidden = false;
        els.submitErrorBox.innerHTML = "Add a title (5+ chars) and a concrete 1-sentence prompt (15+ chars) first.";
        return;
      }
      els.submitErrorBox.hidden = true;
    }
    state.submitStep = Math.min(3, state.submitStep + 1);
    renderSubmitWizard();
  });
  els.submitPublishBtn.addEventListener("click", handlePublishSubmission);

  // Tour Modal
  els.openTourBtn.addEventListener("click", openTour);
  els.closeTourBtn.addEventListener("click", closeTour);
  els.tourPrevBtn.addEventListener("click", () => {
    state.tourSlide = Math.max(0, state.tourSlide - 1);
    renderTour();
  });
  els.tourNextBtn.addEventListener("click", () => {
    if (state.tourSlide === 2) {
      closeTour();
    } else {
      state.tourSlide++;
      renderTour();
    }
  });

  // Close modals on Escape
  document.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      closeSubmitModal();
      closeTour();
    }
  });
}

init();
