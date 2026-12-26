/**
 * Shared Workbench State & Persistence (v3.0 — Complete 3-Wing, 10-Module Suite)
 * Backwards-compatible with Sprint 1 & Sprint 2 localStorage key: cgibsonlab_suite_ctx_place-ledger_v1
 */

import { HOUSEHOLD_PRESETS, getWalkableCity, getCarDependentCity } from "../data/placeBenchmarks.js";

export const STORAGE_KEY = "cgibsonlab_suite_ctx_place-ledger_v1";

export const WINGS = [
  {
    id: "wing-1",
    num: "Wing 01",
    label: "Money, Cars & City Math",
    subtitle: "3 Modules · True H+T cash, Rent vs. Buy & AAA car costs"
  },
  {
    id: "wing-2",
    num: "Wing 02",
    label: "Space, Blocks & Belonging",
    subtitle: "5 Modules · 15-min grid, friends, living room, orbit & parking tax"
  },
  {
    id: "wing-3",
    num: "Wing 03",
    label: "Time & Relocation Capstones",
    subtitle: "2 Modules · Commute time thief & 5-year Stay vs. Move brief"
  }
];

export const MODULE_LIST = [
  // Wing 01 — Money, Cars & City Math (01–03)
  {
    id: "worth-it-grader",
    wing: "wing-1",
    num: "01",
    shortLabel: "Big City Worth-It Grader",
    tabLabel: "Worth-It Grader",
    tagline: "Big city vs. low-COL ROI"
  },
  {
    id: "rent-buy-invest",
    wing: "wing-1",
    num: "02",
    shortLabel: "Rent vs. Buy vs. Invest",
    tabLabel: "Rent vs. Buy",
    tagline: "Phantom costs & discipline"
  },
  {
    id: "car-vs-transit",
    wing: "wing-1",
    num: "03",
    shortLabel: "Car vs. Transit Decoder",
    tabLabel: "Car vs. Transit",
    tagline: "AAA 2026 & mobility wallet"
  },
  // Wing 02 — Space, Blocks & Belonging (04–08)
  {
    id: "spatial-sandbox",
    wing: "wing-2",
    num: "04",
    shortLabel: "15-Minute Block Sandbox",
    tabLabel: "15-Min Sandbox",
    tagline: "Build a 6×6 city block"
  },
  {
    id: "screens-vs-sidewalks",
    wing: "wing-2",
    num: "05",
    shortLabel: "Screens vs. Sidewalks",
    tabLabel: "Screens vs. Sidewalks",
    tagline: "Virtual vs. urban belonging"
  },
  {
    id: "city-living-room",
    wing: "wing-2",
    num: "06",
    shortLabel: "City as Your Living Room",
    tabLabel: "City Living Room",
    tagline: "Cost per actually-used sq ft"
  },
  {
    id: "orbit-diagnostic",
    wing: "wing-2",
    num: "07",
    shortLabel: "Third-Place Orbit Diagnostic",
    tabLabel: "Orbit Diagnostic",
    tagline: "7-day routine & 3 swaps"
  },
  {
    id: "parking-tax-xray",
    wing: "wing-2",
    num: "08",
    shortLabel: "Hidden Parking Tax X-Ray",
    tabLabel: "Parking Tax X-Ray",
    tagline: "How 'free' parking eats blocks"
  },
  // Wing 03 — Time & Decision Capstones (09–10)
  {
    id: "commute-time-thief",
    wing: "wing-3",
    num: "09",
    shortLabel: "Commute & Errand Time Thief",
    tabLabel: "Commute Time Thief",
    tagline: "Waking days lost & true wage"
  },
  {
    id: "relocation-simulator",
    wing: "wing-3",
    num: "10",
    shortLabel: "Relocation Reality Simulator",
    tabLabel: "Relocation Simulator",
    tagline: "5-yr Stay vs. Move capstone"
  }
];

export function getModuleMeta(id) {
  return MODULE_LIST.find(m => m.id === id) || MODULE_LIST[0];
}

export function buildDefaultState() {
  const defaultPreset = HOUSEHOLD_PRESETS[0];
  const cityA = getWalkableCity(defaultPreset.profile.walkableCityId);
  const cityB = getCarDependentCity(defaultPreset.profile.carDependentCityId);

  return {
    activeWing: "wing-1",
    activeModule: "worth-it-grader",
    activePresetId: defaultPreset.id,
    tourSeen: false,
    profile: {
      ...defaultPreset.profile
    },
    worthIt: {
      revealHiddenCosts: true,
      timeValuePct: 50,
      cityAHousing: cityA.rent1BR,
      cityBHousing: cityB.rent2BR,
      cityATransit: cityA.transitPassMonthly + cityA.rideshareBaselineMonthly,
      cityBTransit: cityB.rideshareBaselineMonthly,
      cityACommuteHrs: cityA.avgWeeklyCommuteHrs,
      cityBCommuteHrs: cityB.avgWeeklyCommuteHrs,
      cityBFrictionMonthly: cityB.eventTravelFrictionMonthly,
      priorities: { ...defaultPreset.priorities }
    },
    rentBuy: {
      cityId: cityA.id,
      homePrice: cityA.medianHome,
      downPaymentPct: 20,
      mortgageRate: 7.15,
      propertyTaxRate: cityA.propertyTaxRate,
      hoaMonthly: cityA.hoaMonthly,
      insuranceAnnual: cityA.insuranceAnnual,
      maintenancePct: 1.25,
      closingBuyPct: 3.0,
      sellingCostPct: 7.0,
      homeAppreciationPct: 3.5,
      monthlyRent: cityA.rent1BR,
      rentGrowthPct: 3.2,
      indexReturnPct: 7.5,
      renterDisciplinePct: 75
    },
    carTransit: {
      archetype: "new-crossover",
      carCount: 1,
      depreciationAndLoan: 535,
      insuranceMonthly: 185,
      weeklyMiles: 190,
      mpg: 28,
      gasPrice: 3.65,
      maintenanceMonthly: 130,
      parkingMonthly: 120,
      regTollsMonthly: 75,
      transitPassMonthly: cityA.transitPassMonthly,
      ridesharePerMonth: 16,
      rideshareAvgCost: 19,
      rentalDaysPerYear: 12,
      rentalDayCost: 85,
      amtrakTripsPerYear: 4,
      amtrakTripCost: 110,
      ebikeMonthly: 45
    },
    sandbox: {
      activeBrush: "rowhouse",
      presetId: "streetcar-suburb",
      selectedIndex: 14,
      grid: null
    },
    screensSidewalks: {
      archetypeId: "hybrid-bridge",
      thirdPlaceVisitsWk: 4,
      driveMinToFriend: 12,
      onlineCommunityHrsWk: 7,
      spontaneityRate: 68,
      workMode: "hybrid",
      localNicheMatch: 75
    },
    livingRoom: {
      presetId: "urban-solo",
      suburbMonthlyCost: 2750,
      suburbUpkeepHrsWk: 3.5,
      suburbUsedIds: ["kitchen", "living", "primary", "office"],
      aptSqft: 760,
      aptMonthlyCost: cityA.rent1BR,
      aptUsedPct: 92,
      aptUpkeepHrsWk: 0.75,
      sharedIds: ["park", "cafe", "library", "patio"]
    },
    orbit: {
      presetId: "closed-windshield",
      days: ["windshield-office", "windshield-office", "windshield-office", "windshield-office", "windshield-office", "car-errands", "remote-hermit"],
      activeSwaps: []
    },
    parkingXray: {
      policyId: "traditional-sunbelt",
      spacesPerUnit: 2.0,
      retailSpacesPer1k: 4.5,
      structureType: "surface",
      unbundled: false,
      baseRent: cityA.rent1BR
    },
    commuteThief: {
      presetId: "suburban-driver",
      oneWayMins: 42,
      officeDaysWk: 5,
      mode: "drive",
      errandHrsWk: 4.0,
      monthlyTransportCost: 820,
      reclaimablePct: 10
    },
    relocation: {
      scenarioId: "dc-to-dallas",
      originId: cityA.id,
      targetId: cityB.id,
      years: 5,
      salaryChangePct: -5,
      workPortability: "hybrid",
      moveType: "renter",
      needBuyCarOnMove: true,
      originRootsScore: 75,
      targetRootsScore: 15,
      socialWeight: 4
    }
  };
}

export function loadState() {
  const fallback = buildDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    const merged = {
      ...fallback,
      ...parsed,
      profile: { ...fallback.profile, ...(parsed.profile || {}) },
      worthIt: {
        ...fallback.worthIt,
        ...(parsed.worthIt || {}),
        priorities: {
          ...fallback.worthIt.priorities,
          ...((parsed.worthIt && parsed.worthIt.priorities) || {})
        }
      },
      rentBuy: { ...fallback.rentBuy, ...(parsed.rentBuy || {}) },
      carTransit: { ...fallback.carTransit, ...(parsed.carTransit || {}) },
      sandbox: { ...fallback.sandbox, ...(parsed.sandbox || {}) },
      screensSidewalks: { ...fallback.screensSidewalks, ...(parsed.screensSidewalks || {}) },
      livingRoom: { ...fallback.livingRoom, ...(parsed.livingRoom || {}) },
      orbit: { ...fallback.orbit, ...(parsed.orbit || {}) },
      parkingXray: { ...fallback.parkingXray, ...(parsed.parkingXray || {}) },
      commuteThief: { ...fallback.commuteThief, ...(parsed.commuteThief || {}) },
      relocation: { ...fallback.relocation, ...(parsed.relocation || {}) }
    };
    const modMeta = getModuleMeta(merged.activeModule);
    merged.activeModule = modMeta.id;
    merged.activeWing = modMeta.wing;
    return merged;
  } catch (err) {
    return fallback;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    // Ignore private-browsing quota errors
  }
}

export function applyHouseholdPreset(state, presetId) {
  const preset = HOUSEHOLD_PRESETS.find(p => p.id === presetId);
  if (!preset) return state;

  const cityA = getWalkableCity(preset.profile.walkableCityId);
  const cityB = getCarDependentCity(preset.profile.carDependentCityId);
  const use2BR = preset.profile.householdAdults >= 2;

  state.activePresetId = preset.id;
  state.profile = { ...preset.profile };

  // Sync Wing 01
  state.worthIt.cityAHousing = use2BR ? cityA.rent2BR : cityA.rent1BR;
  state.worthIt.cityBHousing = cityB.rent2BR;
  state.worthIt.cityATransit = (cityA.transitPassMonthly + cityA.rideshareBaselineMonthly) * preset.profile.householdAdults;
  state.worthIt.cityBTransit = cityB.rideshareBaselineMonthly * preset.profile.householdAdults;
  state.worthIt.cityACommuteHrs = cityA.avgWeeklyCommuteHrs;
  state.worthIt.cityBCommuteHrs = cityB.avgWeeklyCommuteHrs;
  state.worthIt.cityBFrictionMonthly = cityB.eventTravelFrictionMonthly;
  state.worthIt.priorities = { ...preset.priorities };

  state.rentBuy.cityId = cityA.id;
  state.rentBuy.homePrice = cityA.medianHome;
  state.rentBuy.propertyTaxRate = cityA.propertyTaxRate;
  state.rentBuy.hoaMonthly = cityA.hoaMonthly;
  state.rentBuy.insuranceAnnual = cityA.insuranceAnnual;
  state.rentBuy.monthlyRent = use2BR ? cityA.rent2BR : cityA.rent1BR;

  state.carTransit.transitPassMonthly = cityA.transitPassMonthly * preset.profile.householdAdults;
  state.carTransit.parkingMonthly = cityA.parkingMonthly;
  state.carTransit.carCount = preset.profile.suburbCars.startsWith("two") ? 2 : 1;

  // Sync Wing 02
  state.livingRoom.aptMonthlyCost = use2BR ? cityA.rent2BR : cityA.rent1BR;
  state.livingRoom.aptSqft = use2BR ? 1080 : 760;
  state.livingRoom.suburbMonthlyCost = Math.round(cityB.rent2BR * 1.25);
  state.parkingXray.baseRent = use2BR ? cityA.rent2BR : cityA.rent1BR;

  // Sync Wing 03 (Capstones)
  state.relocation.originId = cityA.id;
  state.relocation.targetId = cityB.id;
  state.relocation.scenarioId = "custom";
  state.relocation.needBuyCarOnMove = preset.profile.cityCars === "none" && preset.profile.suburbCars !== "none";

  if (preset.id === "midcol-family") {
    state.livingRoom.suburbUsedIds = ["kitchen", "living", "primary", "office", "formal", "guest", "garage"];
    state.relocation.targetRootsScore = 70;
    state.relocation.workPortability = "remote";
  } else if (preset.id === "quiet-remote") {
    state.screensSidewalks.workMode = "remote";
    state.screensSidewalks.thirdPlaceVisitsWk = 1.5;
    state.screensSidewalks.driveMinToFriend = 26;
    state.screensSidewalks.onlineCommunityHrsWk = 10;
    state.commuteThief.officeDaysWk = 0;
    state.commuteThief.oneWayMins = 0;
    state.relocation.workPortability = "remote";
  } else {
    state.livingRoom.suburbUsedIds = ["kitchen", "living", "primary", "office"];
  }

  return state;
}

export function syncCitiesFromProfile(state) {
  const cityA = getWalkableCity(state.profile.walkableCityId);
  const cityB = getCarDependentCity(state.profile.carDependentCityId);
  const use2BR = Number(state.profile.householdAdults) >= 2;

  state.worthIt.cityAHousing = use2BR ? cityA.rent2BR : cityA.rent1BR;
  state.worthIt.cityBHousing = cityB.rent2BR;
  state.worthIt.cityATransit = (cityA.transitPassMonthly + cityA.rideshareBaselineMonthly) * state.profile.householdAdults;
  state.worthIt.cityBTransit = cityB.rideshareBaselineMonthly * state.profile.householdAdults;
  state.worthIt.cityACommuteHrs = cityA.avgWeeklyCommuteHrs;
  state.worthIt.cityBCommuteHrs = cityB.avgWeeklyCommuteHrs;
  state.worthIt.cityBFrictionMonthly = cityB.eventTravelFrictionMonthly;

  state.rentBuy.cityId = cityA.id;
  state.rentBuy.homePrice = cityA.medianHome;
  state.rentBuy.propertyTaxRate = cityA.propertyTaxRate;
  state.rentBuy.hoaMonthly = cityA.hoaMonthly;
  state.rentBuy.insuranceAnnual = cityA.insuranceAnnual;
  state.rentBuy.monthlyRent = use2BR ? cityA.rent2BR : cityA.rent1BR;

  state.carTransit.transitPassMonthly = cityA.transitPassMonthly * state.profile.householdAdults;
  state.carTransit.parkingMonthly = cityA.parkingMonthly;

  state.livingRoom.aptMonthlyCost = use2BR ? cityA.rent2BR : cityA.rent1BR;
  state.livingRoom.aptSqft = use2BR ? 1080 : 760;
  state.parkingXray.baseRent = use2BR ? cityA.rent2BR : cityA.rent1BR;

  state.relocation.originId = cityA.id;
  state.relocation.targetId = cityB.id;
}
