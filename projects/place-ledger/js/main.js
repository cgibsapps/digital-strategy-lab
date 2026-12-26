/**
 * The Place Ledger — 3-Wing, 10-Module Workbench Shell Controller
 * Handles ?wing=1|2|3, ?module=<slug>, ?embed=true, Shared Place Profile drawer, ? Tour, and keep-alive modules.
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
  getModuleMeta,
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
import { mountScreensVsSidewalks } from "./modules/screensVsSidewalks.js";
import { mountCityLivingRoom } from "./modules/cityLivingRoom.js";
import { mountOrbitDiagnostic } from "./modules/orbitDiagnostic.js";
import { mountParkingTaxXray } from "./modules/parkingTaxXray.js";
import { mountCommuteTimeThief } from "./modules/commuteTimeThief.js";
import { mountRelocationSimulator } from "./modules/relocationSimulator.js";
import { initTooltipFallback } from "./components/tooltipFallback.js";

const TOUR_SLIDES = [
  {
    step: "1 of 3",
    title: "Three Wings, Ten Honest Urbanism & Life-Math Tools",
    body: "Wing 01 audits housing & car cash (01–03). Wing 02 explores 15-minute blocks, virtual vs. urban friends, functional living-room space, 7-day orbits & parking taxes (04–08). Wing 03 finishes with the Commute Time Thief (09) and 5-Year Relocation Reality Simulator (10)."
  },
  {
    step: "2 of 3",
    title: "One Shared Profile Drives All 10 Tools",
    body: "Expand the Place Profile bar at the top to pick a preset (like DC Urban Pro, Growing Family, or Quiet Remote Homebody) or enter your own income and cities. Every module syncs instantly—and stays 100% private in your browser."
  },
  {
    step: "3 of 3",
    title: "Honest Trade-Offs, Zero Urbanist Preaching",
    body: "Every tool includes built-in counter-cases where suburbs, larger houses, paid-off cars, remote towns, or online communities genuinely win—so you can stress-test your real life."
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

  switch (modId) {
    case "worth-it-grader":
      mountedModules[modId] = mountWorthItGrader(panel, getState, updateState, onProfileCityChange);
      break;
    case "rent-buy-invest":
      mountedModules[modId] = mountRentBuyInvest(panel, getState, updateState);
      break;
    case "car-vs-transit":
      mountedModules[modId] = mountCarVsTransit(panel, getState, updateState);
      break;
    case "spatial-sandbox":
      mountedModules[modId] = mountSpatialSandbox(panel, getState, updateState);
      break;
    case "screens-vs-sidewalks":
      mountedModules[modId] = mountScreensVsSidewalks(panel, getState, updateState);
      break;
    case "city-living-room":
      mountedModules[modId] = mountCityLivingRoom(panel, getState, updateState);
      break;
    case "orbit-diagnostic":
      mountedModules[modId] = mountOrbitDiagnostic(panel, getState, updateState);
      break;
    case "parking-tax-xray":
      mountedModules[modId] = mountParkingTaxXray(panel, getState, updateState);
      break;
    case "commute-time-thief":
      mountedModules[modId] = mountCommuteTimeThief(panel, getState, updateState);
      break;
    case "relocation-simulator":
      mountedModules[modId] = mountRelocationSimulator(panel, getState, updateState);
      break;
    default:
      break;
  }
}

function renderWingTabs(wingId, activeModId) {
  const rail = document.getElementById("plTabRail");
  if (!rail) return;
  const mods = MODULE_LIST.filter(m => m.wing === wingId);
  rail.classList.toggle("is-2-col", mods.length === 2);
  rail.classList.toggle("is-3-col", mods.length === 3);
  rail.classList.toggle("is-5-col", mods.length === 5);

  rail.innerHTML = mods.map(m => {
    const isAct = m.id === activeModId;
    return `
      <button type="button" role="tab" class="pl-tab ${isAct ? "is-active" : ""}" data-module-tab="${m.id}" aria-selected="${isAct}" aria-controls="panel-${m.id}">
        <span class="pl-tab-num">${m.num}</span>
        <span class="pl-tab-text">
          <strong>${escapeHtml(m.tabLabel)}</strong>
          <small>${escapeHtml(m.tagline)}</small>
        </span>
      </button>
    `;
  }).join("");

  rail.querySelectorAll("[data-module-tab]").forEach(btn => {
    btn.addEventListener("click", () => setActiveModule(btn.dataset.moduleTab));
  });
}

function setActiveModule(modId, { updateUrl = true } = {}) {
  const meta = getModuleMeta(modId);
  state.activeModule = meta.id;
  state.activeWing = meta.wing;
  saveState(state);

  mountIfNeeded(meta.id);

  document.querySelectorAll("[data-wing-btn]").forEach(btn => {
    const isAct = btn.dataset.wingBtn === meta.wing;
    btn.classList.toggle("is-active", isAct);
    btn.setAttribute("aria-pressed", String(isAct));
  });

  renderWingTabs(meta.wing, meta.id);

  MODULE_LIST.forEach(m => {
    const panel = document.getElementById(`panel-${m.id}`);
    if (panel) panel.hidden = m.id !== meta.id;
  });

  const idx = MODULE_LIST.findIndex(m => m.id === meta.id);
  const prevBtn = document.getElementById("prevModuleBtn");
  const nextBtn = document.getElementById("nextModuleBtn");
  if (prevBtn) {
    prevBtn.disabled = idx <= 0;
    prevBtn.textContent = idx > 0 ? `← ${MODULE_LIST[idx - 1].num} ${MODULE_LIST[idx - 1].tabLabel}` : "← Start";
  }
  if (nextBtn) {
    nextBtn.disabled = idx >= MODULE_LIST.length - 1;
    nextBtn.textContent = idx < MODULE_LIST.length - 1 ? `${MODULE_LIST[idx + 1].num} ${MODULE_LIST[idx + 1].tabLabel} →` : "All 10 Complete";
  }

  if (updateUrl) {
    const url = new URL(window.location.href);
    url.searchParams.set("module", meta.id);
    url.searchParams.delete("wing");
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

  // Wing Switcher clicks
  document.querySelectorAll("[data-wing-btn]").forEach(btn => {
    btn.addEventListener("click", () => {
      const targetWing = btn.dataset.wingBtn;
      if (state.activeWing === targetWing) return;
      const firstMod = MODULE_LIST.find(m => m.wing === targetWing);
      if (firstMod) setActiveModule(firstMod.id);
    });
  });

  // Profile Drawer Presets & Inputs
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

  // Prev / Next buttons across all 10 modules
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
    showToast("Reset all 10 modules to default 2026 baselines");
  });

  initTour();
  initTooltipFallback();
  renderProfileSummaryPill();
  hydrateProfileDrawerControls();

  const urlMod = params.get("module");
  const urlWing = params.get("wing");
  let startMod = state.activeModule;
  if (urlMod && MODULE_LIST.some(m => m.id === urlMod)) {
    startMod = urlMod;
  } else if (urlWing === "1" || urlWing === "wing-1") {
    startMod = "worth-it-grader";
  } else if (urlWing === "2" || urlWing === "wing-2") {
    startMod = "spatial-sandbox";
  } else if (urlWing === "3" || urlWing === "wing-3") {
    startMod = "commute-time-thief";
  }
  setActiveModule(startMod, { updateUrl: Boolean(urlMod || urlWing) });
}

document.addEventListener("DOMContentLoaded", bootstrap);
