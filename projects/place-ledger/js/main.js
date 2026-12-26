/**
 * The Place Ledger — Workbench Shell Controller
 * Handles ?module= routing, ?embed=true, Shared Place Profile drawer, 3-slide ? Tour, and keep-alive modules.
 */

import {
  HOUSEHOLD_PRESETS,
  WALKABLE_CITIES,
  CAR_DEPENDENT_CITIES,
  getWalkableCity,
  getCarDependentCity
} from "../data/placeBenchmarks.js";
import {
  MODULE_LIST,
  buildDefaultState,
  loadState,
  saveState,
  applyHouseholdPreset,
  syncCitiesFromProfile
} from "./state.js";
import { fmtCompactMoney, copyToClipboard, showToast, escapeHtml } from "./utils/formatters.js";
import { mountWorthItGrader } from "./modules/worthItGrader.js";
import { mountRentBuyInvest } from "./modules/rentBuyInvest.js";
import { mountCarVsTransit } from "./modules/carVsTransit.js";
import { mountSpatialSandbox } from "./modules/spatialSandbox.js";
import { initTooltipFallback } from "./components/tooltipFallback.js";

const TOUR_SLIDES = [
  {
    step: "1 of 3",
    title: "Strip Away the Sticker-Price Illusion",
    body: "Start in Module 01 (Worth-It Grader). Toggle between 'Sticker Rent Only' and 'Reveal Hidden Costs' to see how AAA's $1,072/mo average car cost and unpaid driving hours reshape a 'cheaper' move."
  },
  {
    step: "2 of 3",
    title: "One Shared Profile Drives All 4 Tools",
    body: "Expand the Place Profile bar at the top to pick a preset (like DC Urban Pro or Growing Family) or enter your own income and cities. Every module recalculates instantly—and stays 100% private in your browser."
  },
  {
    step: "3 of 3",
    title: "Honest Math, Zero Urbanist Preaching",
    body: "Try the 'Growing Family' or 'Quiet Remote Homebody' presets to see when a lower-COL town genuinely wins—or paint blocks in the 15-Minute Sandbox to see why every urban choice has a real physical trade-off."
  }
];

let state = loadState();
const mountedModules = {};
let tourIndex = 0;

function getState() {
  return state;
}

function updateState(mutator) {
  mutator(state);
  saveState(state);
  renderProfileSummaryPill();
}

function syncAllMountedModules() {
  Object.values(mountedModules).forEach(api => {
    if (api && typeof api.syncFromState === "function") {
      api.syncFromState();
    }
  });
}

function renderProfileSummaryPill() {
  const pill = document.getElementById("profileSummaryText");
  if (!pill) return;
  const cityA = getWalkableCity(state.profile.walkableCityId);
  const cityB = getCarDependentCity(state.profile.carDependentCityId);
  pill.textContent = `${fmtCompactMoney(state.profile.grossIncome)} Income · ${cityA.name.split(" /")[0]} vs. ${cityB.name.split(" /")[0]} · ${state.profile.horizonYears}-Yr Horizon`;
}

function hydrateProfileDrawerControls() {
  const inc = document.getElementById("profIncome");
  const incVal = document.getElementById("profIncomeVal");
  const adults = document.getElementById("profAdults");
  const horizon = document.getElementById("profHorizon");
  const horizonVal = document.getElementById("profHorizonVal");
  const cityASel = document.getElementById("profCityA");
  const cityBSel = document.getElementById("profCityB");

  if (inc) inc.value = state.profile.grossIncome;
  if (incVal) incVal.textContent = fmtCompactMoney(state.profile.grossIncome);
  if (adults) adults.value = String(state.profile.householdAdults);
  if (horizon) horizon.value = state.profile.horizonYears;
  if (horizonVal) horizonVal.textContent = `${state.profile.horizonYears} yrs`;
  if (cityASel) cityASel.value = state.profile.walkableCityId;
  if (cityBSel) cityBSel.value = state.profile.carDependentCityId;

  document.querySelectorAll("[data-hh-preset]").forEach(btn => {
    btn.classList.toggle("is-active", btn.dataset.hhPreset === state.activePresetId);
  });
}

function mountIfNeeded(modId) {
  if (mountedModules[modId]) return;
  const panel = document.getElementById(`panel-${modId}`);
  if (!panel) return;

  const onProfileCityChange = () => {
    syncCitiesFromProfile(state);
    saveState(state);
    renderProfileSummaryPill();
    hydrateProfileDrawerControls();
    syncAllMountedModules();
  };

  if (modId === "worth-it-grader") {
    mountedModules[modId] = mountWorthItGrader(panel, getState, updateState, onProfileCityChange);
  } else if (modId === "rent-buy-invest") {
    mountedModules[modId] = mountRentBuyInvest(panel, getState, updateState);
  } else if (modId === "car-vs-transit") {
    mountedModules[modId] = mountCarVsTransit(panel, getState, updateState);
  } else if (modId === "spatial-sandbox") {
    mountedModules[modId] = mountSpatialSandbox(panel, getState, updateState);
  }
}

function setActiveModule(modId, { updateUrl = true } = {}) {
  const valid = MODULE_LIST.some(m => m.id === modId) ? modId : MODULE_LIST[0].id;
  state.activeModule = valid;
  saveState(state);

  mountIfNeeded(valid);

  document.querySelectorAll("[data-module-tab]").forEach(btn => {
    const isAct = btn.dataset.moduleTab === valid;
    btn.classList.toggle("is-active", isAct);
    btn.setAttribute("aria-selected", String(isAct));
  });

  MODULE_LIST.forEach(m => {
    const panel = document.getElementById(`panel-${m.id}`);
    if (panel) panel.hidden = m.id !== valid;
  });

  // Update Prev / Next workflow footer buttons
  const idx = MODULE_LIST.findIndex(m => m.id === valid);
  const prevBtn = document.getElementById("prevModuleBtn");
  const nextBtn = document.getElementById("nextModuleBtn");
  if (prevBtn) {
    prevBtn.disabled = idx <= 0;
    prevBtn.textContent = idx > 0 ? `← ${MODULE_LIST[idx - 1].num} ${MODULE_LIST[idx - 1].tabLabel}` : "← Start";
  }
  if (nextBtn) {
    nextBtn.disabled = idx >= MODULE_LIST.length - 1;
    nextBtn.textContent = idx < MODULE_LIST.length - 1 ? `${MODULE_LIST[idx + 1].num} ${MODULE_LIST[idx + 1].tabLabel} →` : "Wing 01 Complete";
  }

  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set("module", valid);
    window.history.replaceState({}, "", url.toString());
  }
}

function initTour() {
  const modal = document.getElementById("plTourModal");
  const stepEl = document.getElementById("tourStep");
  const titleEl = document.getElementById("tourTitle");
  const bodyEl = document.getElementById("tourBody");
  const nextBtn = document.getElementById("tourNextBtn");
  const skipBtn = document.getElementById("tourSkipBtn");
  const openBtn = document.getElementById("openTourBtn");

  if (!modal) return;

  const renderSlide = () => {
    const slide = TOUR_SLIDES[tourIndex];
    stepEl.textContent = `Quick Tour · ${slide.step}`;
    titleEl.textContent = slide.title;
    bodyEl.textContent = slide.body;
    nextBtn.textContent = tourIndex === TOUR_SLIDES.length - 1 ? "Start Exploring" : "Next →";
  };

  const closeTour = () => {
    modal.hidden = true;
    updateState(s => { s.tourSeen = true; });
  };

  openBtn?.addEventListener("click", () => {
    tourIndex = 0;
    renderSlide();
    modal.hidden = false;
  });

  skipBtn?.addEventListener("click", closeTour);
  modal.addEventListener("click", e => {
    if (e.target === modal) closeTour();
  });
  nextBtn?.addEventListener("click", () => {
    if (tourIndex < TOUR_SLIDES.length - 1) {
      tourIndex += 1;
      renderSlide();
    } else {
      closeTour();
    }
  });
}

function bootstrap() {
  const params = new URLSearchParams(window.location.search);
  if (params.get("embed") === "true" || params.get("app") === "true") {
    document.body.classList.add("is-embed");
  }

  // Populate Profile Drawer City Selects & Presets
  const presetWrap = document.getElementById("profPresets");
  if (presetWrap) {
    presetWrap.innerHTML = HOUSEHOLD_PRESETS.map(p => `
      <button type="button" class="pl-preset-card" data-hh-preset="${p.id}">
        <strong>${escapeHtml(p.label)}</strong>
        <span>${escapeHtml(p.tagline)}</span>
      </button>
    `).join("");

    presetWrap.querySelectorAll("[data-hh-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        applyHouseholdPreset(state, btn.dataset.hhPreset);
        saveState(state);
        renderProfileSummaryPill();
        hydrateProfileDrawerControls();
        syncAllMountedModules();
        showToast(`Loaded preset: ${btn.querySelector("strong").textContent}`);
      });
    });
  }

  const cityASel = document.getElementById("profCityA");
  const cityBSel = document.getElementById("profCityB");
  if (cityASel) {
    cityASel.innerHTML = WALKABLE_CITIES.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
    cityASel.addEventListener("change", e => {
      state.profile.walkableCityId = e.target.value;
      state.activePresetId = "custom";
      syncCitiesFromProfile(state);
      saveState(state);
      renderProfileSummaryPill();
      hydrateProfileDrawerControls();
      syncAllMountedModules();
    });
  }
  if (cityBSel) {
    cityBSel.innerHTML = CAR_DEPENDENT_CITIES.map(c => `<option value="${c.id}">${escapeHtml(c.name)}</option>`).join("");
    cityBSel.addEventListener("change", e => {
      state.profile.carDependentCityId = e.target.value;
      state.activePresetId = "custom";
      syncCitiesFromProfile(state);
      saveState(state);
      renderProfileSummaryPill();
      hydrateProfileDrawerControls();
      syncAllMountedModules();
    });
  }

  document.getElementById("profIncome")?.addEventListener("input", e => {
    state.profile.grossIncome = Number(e.target.value);
    state.activePresetId = "custom";
    document.getElementById("profIncomeVal").textContent = fmtCompactMoney(state.profile.grossIncome);
    saveState(state);
    renderProfileSummaryPill();
    syncAllMountedModules();
  });

  document.getElementById("profAdults")?.addEventListener("change", e => {
    state.profile.householdAdults = Number(e.target.value);
    state.activePresetId = "custom";
    syncCitiesFromProfile(state);
    saveState(state);
    renderProfileSummaryPill();
    syncAllMountedModules();
  });

  document.getElementById("profHorizon")?.addEventListener("input", e => {
    state.profile.horizonYears = Number(e.target.value);
    document.getElementById("profHorizonVal").textContent = `${state.profile.horizonYears} yrs`;
    saveState(state);
    renderProfileSummaryPill();
    syncAllMountedModules();
  });

  // Toggle Shared Profile Drawer
  const toggleProfBtn = document.getElementById("toggleProfileBtn");
  const profDrawer = document.getElementById("profileDrawer");
  toggleProfBtn?.addEventListener("click", () => {
    const isOpen = !profDrawer.hidden;
    profDrawer.hidden = isOpen;
    toggleProfBtn.setAttribute("aria-expanded", String(!isOpen));
  });

  // Module tabs
  document.querySelectorAll("[data-module-tab]").forEach(btn => {
    btn.addEventListener("click", () => setActiveModule(btn.dataset.moduleTab));
  });

  // Prev / Next buttons
  document.getElementById("prevModuleBtn")?.addEventListener("click", () => {
    const idx = MODULE_LIST.findIndex(m => m.id === state.activeModule);
    if (idx > 0) setActiveModule(MODULE_LIST[idx - 1].id);
  });
  document.getElementById("nextModuleBtn")?.addEventListener("click", () => {
    const idx = MODULE_LIST.findIndex(m => m.id === state.activeModule);
    if (idx < MODULE_LIST.length - 1) setActiveModule(MODULE_LIST[idx + 1].id);
  });

  // Copy Module Deep-Link
  document.getElementById("copyModuleLinkBtn")?.addEventListener("click", () => {
    const url = new URL(window.location.href);
    url.searchParams.set("module", state.activeModule);
    copyToClipboard(url.toString(), "Copied direct link to this module");
  });

  // Reset Defaults
  document.getElementById("resetAllBtn")?.addEventListener("click", () => {
    state = buildDefaultState();
    saveState(state);
    renderProfileSummaryPill();
    hydrateProfileDrawerControls();
    syncAllMountedModules();
    showToast("Reset all modules to default 2026 baselines");
  });

  initTour();
  initTooltipFallback();
  renderProfileSummaryPill();
  hydrateProfileDrawerControls();

  const urlMod = params.get("module");
  const startMod = urlMod && MODULE_LIST.some(m => m.id === urlMod) ? urlMod : state.activeModule;
  setActiveModule(startMod, { updateUrl: Boolean(urlMod) });
}

document.addEventListener("DOMContentLoaded", bootstrap);
