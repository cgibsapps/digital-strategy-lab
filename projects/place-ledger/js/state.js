/**
 * Shared Workbench State & Persistence
 * Key matches cgibsonlab.com Workbench v2.0 convention: cgibsonlab_suite_ctx_place-ledger_v1
 */

import { HOUSEHOLD_PRESETS, getWalkableCity, getCarDependentCity } from "../data/placeBenchmarks.js";

export const STORAGE_KEY = "cgibsonlab_suite_ctx_place-ledger_v1";

export const MODULE_LIST = [
  {
    id: "worth-it-grader",
    num: "01",
    shortLabel: "Big City Worth-It Grader",
    tabLabel: "Worth-It Grader",
    tagline: "Sticker price vs. true H+T cash, commute hours & access dividend"
  },
  {
    id: "rent-buy-invest",
    num: "02",
    shortLabel: "Rent vs. Buy vs. Invest",
    tabLabel: "Rent vs. Buy",
    tagline: "Phantom ownership costs, 10-yr net worth & renter discipline reality check"
  },
  {
    id: "car-vs-transit",
    num: "03",
    shortLabel: "Car vs. Transit Decoder",
    tabLabel: "Car vs. Transit",
    tagline: "AAA 2026 true ownership cost, mobility wallet & break-even miles"
  },
  {
    id: "spatial-sandbox",
    num: "04",
    shortLabel: "15-Minute Block Sandbox",
    tabLabel: "15-Min Sandbox",
    tagline: "Click-to-build 6×6 neighborhood grid exposing real urban physics"
  }
];

export function buildDefaultState() {
  const defaultPreset = HOUSEHOLD_PRESETS[0];
  const cityA = getWalkableCity(defaultPreset.profile.walkableCityId);
  const cityB = getCarDependentCity(defaultPreset.profile.carDependentCityId);

  return {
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
      // Mobility Allowance Wallet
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
      grid: null // hydrated by sandboxMath default
    }
  };
}

export function loadState() {
  const fallback = buildDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return {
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
      sandbox: { ...fallback.sandbox, ...(parsed.sandbox || {}) }
    };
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

  // Sync Module 01 (Worth-It Grader)
  state.worthIt.cityAHousing = use2BR ? cityA.rent2BR : cityA.rent1BR;
  state.worthIt.cityBHousing = cityB.rent2BR;
  state.worthIt.cityATransit = (cityA.transitPassMonthly + cityA.rideshareBaselineMonthly) * preset.profile.householdAdults;
  state.worthIt.cityBTransit = cityB.rideshareBaselineMonthly * preset.profile.householdAdults;
  state.worthIt.cityACommuteHrs = cityA.avgWeeklyCommuteHrs;
  state.worthIt.cityBCommuteHrs = cityB.avgWeeklyCommuteHrs;
  state.worthIt.cityBFrictionMonthly = cityB.eventTravelFrictionMonthly;
  state.worthIt.priorities = { ...preset.priorities };

  // Sync Module 02 (Rent vs Buy)
  state.rentBuy.cityId = cityA.id;
  state.rentBuy.homePrice = cityA.medianHome;
  state.rentBuy.propertyTaxRate = cityA.propertyTaxRate;
  state.rentBuy.hoaMonthly = cityA.hoaMonthly;
  state.rentBuy.insuranceAnnual = cityA.insuranceAnnual;
  state.rentBuy.monthlyRent = use2BR ? cityA.rent2BR : cityA.rent1BR;

  // Sync Module 03 (Car vs Transit)
  state.carTransit.transitPassMonthly = cityA.transitPassMonthly * preset.profile.householdAdults;
  state.carTransit.parkingMonthly = cityA.parkingMonthly;
  state.carTransit.carCount = preset.profile.suburbCars.startsWith("two") ? 2 : 1;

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
}
