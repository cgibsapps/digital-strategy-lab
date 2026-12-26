/**
 * Module 04: 15-Minute Neighborhood Trade-Off Sandbox — Pure Spatial Physics Engine
 * 6x6 buildable grid (36 tiles) centered on "Your Home Block" (row 2, col 2 -> index 14).
 */

import { clamp } from "./formatters.js";

export const GRID_SIZE = 6;
export const HOME_INDEX = 14; // Row 2, Col 2 (near center)

export const TILE_TYPES = {
  home: {
    id: "home",
    label: "Your Front Door",
    short: "HOME",
    locked: true,
    color: "#1A2430",
    bg: "#E9DFC8",
    units: 2,
    errandPower: 0,
    privateSpace: 5,
    quiet: 4,
    vitality: 3,
    taxYield: 4,
    parkingSupply: 1,
    heatImpact: 0,
    tradeoffNote: "Center of your 15-minute walk radius. Everything radiates outward from this front door."
  },
  sfh: {
    id: "sfh",
    label: "Single-Family Yard",
    short: "Yard",
    color: "#52734D",
    bg: "#EAF2E5",
    units: 1,
    errandPower: 0,
    privateSpace: 10,
    quiet: 9,
    vitality: 1,
    taxYield: 2,
    parkingSupply: 3,
    heatImpact: 0,
    tradeoffNote: "Maximum yard, quiet & private space—but spreads neighbors far apart, forcing car trips for groceries."
  },
  rowhouse: {
    id: "rowhouse",
    label: "Rowhouse / Missing Middle",
    short: "Row",
    color: "#A8573B",
    bg: "#F8EAE3",
    units: 4,
    errandPower: 1,
    privateSpace: 6,
    quiet: 6,
    vitality: 6,
    taxYield: 7,
    parkingSupply: 1,
    heatImpact: 1,
    tradeoffNote: "The sweet spot of human-scale cities: real stoops & privacy while supplying enough neighbors to keep corner shops alive."
  },
  midrise: {
    id: "midrise",
    label: "4-Over-1 Mid-Rise + Shops",
    short: "Mid",
    color: "#334E68",
    bg: "#E4ECF3",
    units: 10,
    errandPower: 5,
    privateSpace: 3,
    quiet: 3,
    vitality: 9,
    taxYield: 10,
    parkingSupply: 0,
    heatImpact: 2,
    tradeoffNote: "Major boost to housing supply, walkable storefronts & tax revenue—trades off private yards and adds street energy."
  },
  cafe: {
    id: "cafe",
    label: "Corner Café / Local Grocer",
    short: "Shop",
    color: "#C24E32",
    bg: "#FCEAE4",
    units: 0,
    errandPower: 9,
    privateSpace: 1,
    quiet: 4,
    vitality: 10,
    taxYield: 8,
    parkingSupply: -2,
    heatImpact: 1,
    tradeoffNote: "Supercharges walkable errands and spontaneous weak-tie run-ins—needs nearby foot traffic to stay in business."
  },
  transit: {
    id: "transit",
    label: "Transit Stop + Bike Lane",
    short: "Rail",
    color: "#236B59",
    bg: "#E2F2EC",
    units: 0,
    errandPower: 6,
    privateSpace: 2,
    quiet: 4,
    vitality: 8,
    taxYield: 7,
    parkingSupply: -1,
    heatImpact: 0,
    tradeoffNote: "Slashes household car dependence and connects your block to the wider city—reduces easy street parking."
  },
  park: {
    id: "park",
    label: "Pocket Park & Trees",
    short: "Park",
    color: "#2E7D32",
    bg: "#E1F3E4",
    units: 0,
    errandPower: 3,
    privateSpace: 5,
    quiet: 8,
    vitality: 7,
    taxYield: 3,
    parkingSupply: 0,
    heatImpact: -4,
    tradeoffNote: "Acts as the neighborhood's shared living room: cools summer asphalt, lowers stress & anchors casual hangs."
  },
  parking: {
    id: "parking",
    label: "Surface Parking Lot",
    short: "Lot",
    color: "#6B7280",
    bg: "#ECEEF0",
    units: 0,
    errandPower: -2,
    privateSpace: 0,
    quiet: 5,
    vitality: -4,
    taxYield: 1,
    parkingSupply: 8,
    heatImpact: 5,
    tradeoffNote: "Makes driving & parking effortless—but eats valuable land, widens walking gaps, raises heat & pays tiny city taxes."
  },
  strip: {
    id: "strip",
    label: "Big-Box Strip & Drive-Thru",
    short: "Box",
    color: "#8B5E3C",
    bg: "#F3ECE4",
    units: 0,
    errandPower: 2,
    privateSpace: 1,
    quiet: 2,
    vitality: -2,
    taxYield: 3,
    parkingSupply: 5,
    heatImpact: 4,
    tradeoffNote: "Convenient bulk shopping by car, but hostile to pedestrians, noisy with arterial traffic & low social serendipity."
  }
};

export const PAINTABLE_KEYS = [
  "rowhouse", "midrise", "cafe", "transit", "park", "sfh", "parking", "strip"
];

export const SANDBOX_PRESETS = {
  "streetcar-suburb": {
    label: "Adams Morgan / Streetcar Block",
    desc: "Rowhouses, corner cafés, pocket parks & a Metro stop—90%+ walkable errands",
    grid: [
      "rowhouse", "rowhouse", "park",     "rowhouse", "midrise",  "midrise",
      "rowhouse", "cafe",     "rowhouse", "rowhouse", "cafe",     "midrise",
      "park",     "rowhouse", "home",     "cafe",     "transit",  "midrise",
      "rowhouse", "rowhouse", "rowhouse", "park",     "rowhouse", "cafe",
      "sfh",      "rowhouse", "rowhouse", "rowhouse", "rowhouse", "parking",
      "sfh",      "sfh",      "park",     "rowhouse", "rowhouse", "rowhouse"
    ]
  },
  "sunbelt-sprawl": {
    label: "Auto-Centric Sunbelt Suburb",
    desc: "Big single-family yards, easy parking & strip-mall errands—requires 1–2 cars",
    grid: [
      "sfh",     "sfh",     "sfh",     "sfh",     "parking", "strip",
      "sfh",     "sfh",     "sfh",     "sfh",     "parking", "strip",
      "sfh",     "sfh",     "home",    "sfh",     "parking", "parking",
      "sfh",     "sfh",     "sfh",     "sfh",     "parking", "strip",
      "sfh",     "sfh",     "park",    "sfh",     "sfh",     "parking",
      "sfh",     "sfh",     "sfh",     "sfh",     "sfh",     "sfh"
    ]
  },
  "missing-middle": {
    label: "Balanced Missing-Middle",
    desc: "Gentle rowhouses, yards at the edge, corner grocer & park—quiet yet walkable",
    grid: [
      "sfh",      "sfh",      "park",     "rowhouse", "rowhouse", "sfh",
      "sfh",      "rowhouse", "rowhouse", "cafe",     "rowhouse", "sfh",
      "sfh",      "rowhouse", "home",     "rowhouse", "transit",  "rowhouse",
      "park",     "rowhouse", "cafe",     "rowhouse", "rowhouse", "parking",
      "sfh",      "sfh",      "rowhouse", "park",     "sfh",      "sfh",
      "sfh",      "sfh",      "sfh",      "sfh",      "sfh",      "sfh"
    ]
  },
  "blank-yards": {
    label: "Clean Slate (All Yards)",
    desc: "Start with 35 blank single-family lots and see what changes tile by tile",
    grid: Array.from({ length: 36 }, (_, i) => (i === HOME_INDEX ? "home" : "sfh"))
  }
};

export function getPresetGrid(presetId) {
  const preset = SANDBOX_PRESETS[presetId] || SANDBOX_PRESETS["streetcar-suburb"];
  const copy = [...preset.grid];
  copy[HOME_INDEX] = "home";
  return copy;
}

export function evaluateSandboxGrid(grid) {
  const safeGrid = Array.isArray(grid) && grid.length === 36 ? grid : getPresetGrid("streetcar-suburb");
  const homeRow = Math.floor(HOME_INDEX / GRID_SIZE);
  const homeCol = HOME_INDEX % GRID_SIZE;

  const counts = {};
  Object.keys(TILE_TYPES).forEach(k => { counts[k] = 0; });

  let totalUnits = 0;
  let errandWeighted = 0;
  let privateSum = 0;
  let quietSum = 0;
  let vitalitySum = 0;
  let taxSum = 0;
  let parkingBalance = 0;
  let heatSum = 0;

  safeGrid.forEach((tileId, idx) => {
    const t = TILE_TYPES[tileId] || TILE_TYPES.sfh;
    counts[t.id] = (counts[t.id] || 0) + 1;

    const r = Math.floor(idx / GRID_SIZE);
    const c = idx % GRID_SIZE;
    const dist = Math.abs(r - homeRow) + Math.abs(c - homeCol); // Manhattan walk blocks (0..6)
    const proximityWeight = Math.max(0.35, 1.3 - dist * 0.17);

    totalUnits += t.units;
    errandWeighted += t.errandPower * proximityWeight;
    privateSum += t.privateSpace;
    quietSum += t.quiet;
    vitalitySum += t.vitality * (t.vitality > 0 ? proximityWeight : 1);
    taxSum += t.taxYield;
    parkingBalance += t.parkingSupply;
    heatSum += t.heatImpact;
  });

  // Penalize dead asphalt barriers (surface parking & big-box strips) breaking walkability
  const deadAsphaltCount = (counts.parking || 0) + (counts.strip || 0);
  const walkablePct = clamp(
    Math.round(14 + errandWeighted * 1.42 + (counts.transit || 0) * 6 - deadAsphaltCount * 2.8),
    8,
    98
  );

  // Average daily errand time (walk/bike/transit minutes vs car round-trip)
  const avgErrandMins = clamp(Math.round(28 - walkablePct * 0.22), 5, 29);

  const privateSpaceScore = clamp(Math.round((privateSum / 360) * 100), 12, 98);
  const quietScore = clamp(Math.round((quietSum / 320) * 100), 15, 98);
  const vitalityScore = clamp(Math.round(18 + vitalitySum * 0.48), 8, 99);
  const taxProductivityScore = clamp(Math.round((taxSum / 260) * 100), 12, 99);

  // Parking ease (0 = tight city street parking, 100 = effortless driveway/surface lots)
  const parkingEaseScore = clamp(Math.round(45 + parkingBalance * 0.72), 10, 99);

  // Estimated household monthly transportation burden ($145 car-free up to $1,550 two-car sprawl)
  const estTransportMonthly = Math.round(
    clamp(1480 - walkablePct * 12.2 - (counts.transit || 0) * 45, 155, 1580)
  );

  // Honest Urban Physics Guardrails & Warnings
  const warnings = [];
  const shopCount = (counts.cafe || 0) + Math.round((counts.midrise || 0) * 0.4);
  if (shopCount >= 3 && totalUnits < shopCount * 14 && (counts.parking || 0) < 4) {
    warnings.push({
      type: "viability",
      title: "Foot-Traffic Deficit",
      text: `You placed ${counts.cafe} cafés/shops with only ~${totalUnits} nearby housing units. Without more rowhouses or mid-rises within walking distance (or giant parking lots), local shops struggle to stay open.`
    });
  }
  if (deadAsphaltCount >= 7) {
    warnings.push({
      type: "asphalt",
      title: "Asphalt & Heat-Island Tax",
      text: `${deadAsphaltCount} tiles (${Math.round((deadAsphaltCount / 36) * 100)}% of your block) are locked in surface parking or strip malls—widening walk gaps, spiking summer heat, and starving city tax revenue.`
    });
  }
  if ((counts.midrise || 0) >= 6 && (counts.park || 0) === 0) {
    warnings.push({
      type: "green",
      title: "Missing Shared Living Room",
      text: `High density with zero pocket parks drives up street stress. Drop 2–3 Pocket Park tiles so apartment residents have shade, calm, and casual gathering space.`
    });
  }
  if (walkablePct >= 78 && parkingEaseScore <= 38) {
    warnings.push({
      type: "tradeoff",
      title: "Honest Trade-Off: Tight Street Parking",
      text: `Your block is highly walkable (${walkablePct}%), which means guests who drive will circle for parking. That's the real physical trade-off of vibrant, human-scale streets.`
    });
  }

  let archetypeLabel = "Hybrid Transition Block";
  if (walkablePct >= 78 && taxProductivityScore >= 65) {
    archetypeLabel = "Thriving 15-Minute Neighborhood";
  } else if (walkablePct <= 35 && privateSpaceScore >= 72) {
    archetypeLabel = "Classic Car-Dependent Suburb";
  } else if (walkablePct >= 55 && quietScore >= 58) {
    archetypeLabel = "Balanced Missing-Middle District";
  } else if (deadAsphaltCount >= 8) {
    archetypeLabel = "Highway Arterial / Strip Corridor";
  }

  return {
    counts,
    totalUnits,
    walkablePct,
    avgErrandMins,
    privateSpaceScore,
    quietScore,
    vitalityScore,
    taxProductivityScore,
    parkingEaseScore,
    estTransportMonthly,
    heatDeltaDegF: Number((heatSum * 0.14).toFixed(1)),
    archetypeLabel,
    warnings
  };
}
