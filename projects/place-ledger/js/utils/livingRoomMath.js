/**
 * Module 06: The "City as Your Living Room" Space Audit
 * Visual Floor-Plan Comparator: Cost per *Actually Used* Square Foot + Functional Footprint.
 * Anchored in Q3 2026 NAHB/Census avg new single-family home size (2,455 sq ft) vs. urban apartment.
 */

import { clamp } from "./formatters.js";

export const SUBURB_ROOMS = [
  { id: "kitchen", label: "Kitchen & Everyday Dining", sqft: 310, defaultUsed: true, x: 10, y: 10, w: 120, h: 78 },
  { id: "living", label: "Family / TV Room", sqft: 360, defaultUsed: true, x: 136, y: 10, w: 134, h: 78 },
  { id: "primary", label: "Primary Bed + Bath", sqft: 410, defaultUsed: true, x: 10, y: 94, w: 120, h: 86 },
  { id: "office", label: "Home Office / Kids Rm", sqft: 230, defaultUsed: true, x: 136, y: 94, w: 78, h: 86 },
  { id: "formal", label: "Formal Dining / Parlor", sqft: 225, defaultUsed: false, x: 220, y: 94, w: 50, h: 86 },
  { id: "guest", label: "Guest Bedroom (Rare)", sqft: 210, defaultUsed: false, x: 10, y: 186, w: 94, h: 66 },
  { id: "hallways", label: "Stairs, Foyer & Halls", sqft: 270, defaultUsed: false, x: 110, y: 186, w: 66, h: 66 },
  { id: "garage", label: "2-Car Garage / Storage", sqft: 440, defaultUsed: false, x: 182, y: 186, w: 88, h: 66 }
];

export const SHARED_CITY_ROOMS = [
  { id: "park", label: "Walkable Park & Green Lawn", equivSqft: 650, monthlySpend: 0, walkMin: 5, defaultOn: true, note: "Replaces backyard mowing with zero weekend upkeep" },
  { id: "cafe", label: "Corner Café / Reading Room", equivSqft: 240, monthlySpend: 65, walkMin: 4, defaultOn: true, note: "Acts as your second office & morning sunroom" },
  { id: "library", label: "Neighborhood Public Library", equivSqft: 320, monthlySpend: 0, walkMin: 8, defaultOn: true, note: "Quiet study, books & work tables for $0/mo" },
  { id: "patio", label: "Local Patio / Bistro (Hosting)", equivSqft: 260, monthlySpend: 110, walkMin: 6, defaultOn: true, note: "Replaces the rarely-used formal dining room" },
  { id: "studio", label: "Walkable Gym / Community Rec", equivSqft: 280, monthlySpend: 75, walkMin: 7, defaultOn: false, note: "Replaces a basement/garage home gym" }
];

export const LIVING_ROOM_PRESETS = [
  {
    id: "urban-solo",
    label: "Urban Solo / Couple (Default)",
    tagline: "760 sq ft city apt + parks & cafes vs. 2,455 sq ft suburban home",
    cfg: {
      suburbMonthlyCost: 2750,
      suburbUpkeepHrsWk: 3.5,
      suburbUsedIds: ["kitchen", "living", "primary", "office"],
      aptSqft: 760,
      aptMonthlyCost: 2550,
      aptUsedPct: 92,
      aptUpkeepHrsWk: 0.75,
      sharedIds: ["park", "cafe", "library", "patio"]
    }
  },
  {
    id: "hosting-family",
    label: "Honest Counter-Case: Family of 4 + Workshop",
    tagline: "When you genuinely use 88% of a house, suburban space wins big",
    cfg: {
      suburbMonthlyCost: 3150,
      suburbUpkeepHrsWk: 4.0,
      suburbUsedIds: ["kitchen", "living", "primary", "office", "formal", "guest", "garage"],
      aptSqft: 1150,
      aptMonthlyCost: 3550,
      aptUsedPct: 95,
      aptUpkeepHrsWk: 1.0,
      sharedIds: ["park", "library"]
    }
  },
  {
    id: "tight-studio",
    label: "Tiny 520 sq ft Studio Stretch",
    tagline: "Tests when an apartment gets too cramped even with great parks",
    cfg: {
      suburbMonthlyCost: 2450,
      suburbUpkeepHrsWk: 3.0,
      suburbUsedIds: ["kitchen", "living", "primary", "office", "guest"],
      aptSqft: 520,
      aptMonthlyCost: 2250,
      aptUsedPct: 96,
      aptUpkeepHrsWk: 0.5,
      sharedIds: ["park", "cafe", "library", "patio", "studio"]
    }
  }
];

export function computeLivingRoomAudit(cfg) {
  const usedSet = new Set(cfg.suburbUsedIds || ["kitchen", "living", "primary", "office"]);
  const sharedSet = new Set(cfg.sharedIds || ["park", "cafe", "library", "patio"]);

  const suburbTotalSqft = SUBURB_ROOMS.reduce((acc, r) => acc + r.sqft, 0); // 2,455 sq ft (NAHB Q3 2026 mean)
  const suburbUsedSqft = Math.max(
    250,
    SUBURB_ROOMS.filter(r => usedSet.has(r.id)).reduce((acc, r) => acc + r.sqft, 0)
  );
  const suburbUnusedSqft = suburbTotalSqft - suburbUsedSqft;
  const suburbUtilPct = Math.round((suburbUsedSqft / suburbTotalSqft) * 100);

  const suburbMonthly = Math.max(800, Number(cfg.suburbMonthlyCost) || 2750);
  const suburbStickerPerSqft = suburbMonthly / suburbTotalSqft;
  const suburbUsedPerSqft = suburbMonthly / suburbUsedSqft;
  const suburbUnusedMonthlyCost = Math.round(suburbMonthly * (suburbUnusedSqft / suburbTotalSqft));
  const suburbUpkeepHrsYr = Math.round((Number(cfg.suburbUpkeepHrsWk) || 0) * 52);

  // Urban Apartment + Shared Living Room
  const aptSqft = clamp(Number(cfg.aptSqft) || 760, 380, 1600);
  const aptUsedPct = clamp(Number(cfg.aptUsedPct) || 92, 65, 98);
  const aptUsedSqft = Math.round(aptSqft * (aptUsedPct / 100));
  const aptMonthly = Math.max(800, Number(cfg.aptMonthlyCost) || 2550);

  const activeShared = SHARED_CITY_ROOMS.filter(r => sharedSet.has(r.id));
  const sharedEquivSqft = activeShared.reduce((acc, r) => acc + r.equivSqft, 0);
  const sharedMonthlySpend = activeShared.reduce((acc, r) => acc + r.monthlySpend, 0);

  const aptTotalMonthly = aptMonthly + sharedMonthlySpend;
  const aptFunctionalSqft = aptUsedSqft + sharedEquivSqft;

  const aptStickerPerSqft = aptMonthly / aptSqft;
  const aptUsedPrivatePerSqft = aptMonthly / aptUsedSqft;
  const aptFunctionalPerSqft = aptTotalMonthly / Math.max(300, aptFunctionalSqft);
  const aptUpkeepHrsYr = Math.round((Number(cfg.aptUpkeepHrsWk) || 0) * 52);

  const upkeepDaysSavedYr = Number(((suburbUpkeepHrsYr - aptUpkeepHrsYr) / 16).toFixed(1));

  // Candid Verdict
  let verdictTone = "city";
  let headline = "";
  let summary = "";

  if (suburbUtilPct >= 78 && suburbUsedPerSqft <= aptFunctionalPerSqft * 1.15) {
    verdictTone = "suburb";
    headline = `Honest verdict: you actually use ${suburbUtilPct}% of the house—the suburban space wins.`;
    summary = `Because your household genuinely fills ${suburbUsedSqft.toLocaleString()} sq ft daily (just ${suburbUnusedSqft.toLocaleString()} sq ft idle), your cost per used sq ft drops to $${suburbUsedPerSqft.toFixed(2)}/sq ft. A ${aptSqft} sq ft apartment can't replace a daily workshop, playroom, or hosting kitchen.`;
  } else if (aptFunctionalPerSqft < suburbUsedPerSqft) {
    verdictTone = "city";
    headline = `Your neighborhood adds +${sharedEquivSqft.toLocaleString()} sq ft of shared living room—with zero mowing.`;
    summary = `On sticker price, the suburban house looks far cheaper ($${suburbStickerPerSqft.toFixed(2)} vs. $${aptStickerPerSqft.toFixed(2)}/sq ft). Strip out ${suburbUnusedSqft.toLocaleString()} sq ft of rarely used rooms (~$${suburbUnusedMonthlyCost}/mo of idle overhead) and count your ${activeShared.length} walkable shared rooms: your city life runs $${aptFunctionalPerSqft.toFixed(2)}/functional sq ft and saves ${Math.max(0, suburbUpkeepHrsYr - aptUpkeepHrsYr)} hours/yr of chores.`;
  } else {
    verdictTone = "warn";
    headline = `Tight trade-off: private elbow room vs. chore-free walkable living.`;
    summary = `The suburban house costs $${suburbUsedPerSqft.toFixed(2)} per actually-used sq ft (vs. $${aptFunctionalPerSqft.toFixed(2)} per functional city sq ft including ${sharedEquivSqft.toLocaleString()} sq ft of walkable spaces). Your call comes down to whether you'd rather spend ~${suburbUpkeepHrsYr} hrs/yr maintaining private space or live lighter in ${aptSqft} sq ft.`;
  }

  return {
    suburbTotalSqft,
    suburbUsedSqft,
    suburbUnusedSqft,
    suburbUtilPct,
    suburbMonthly,
    suburbStickerPerSqft,
    suburbUsedPerSqft,
    suburbUnusedMonthlyCost,
    suburbUpkeepHrsYr,
    aptSqft,
    aptUsedSqft,
    aptMonthly,
    sharedEquivSqft,
    sharedMonthlySpend,
    aptTotalMonthly,
    aptFunctionalSqft,
    aptStickerPerSqft,
    aptUsedPrivatePerSqft,
    aptFunctionalPerSqft,
    aptUpkeepHrsYr,
    upkeepDaysSavedYr,
    activeSharedCount: activeShared.length,
    verdictTone,
    headline,
    summary
  };
}
