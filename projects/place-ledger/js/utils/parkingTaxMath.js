/**
 * Module 08: The Hidden Parking Tax & Sprawl X-Ray
 * 2D 4-Acre Commercial & Housing District Inspector grounded in Donald Shoup's
 * "The High Cost of Free Parking" + 2026 U.S. Parking Reform Network & 100-City Analysis benchmarks.
 */

import { clamp } from "./formatters.js";

export const PARKING_POLICIES = [
  {
    id: "reform-zero",
    label: "Reform-Leading Walkable (0.0 Min)",
    cities: "NYC / Philly CMX / Dallas 2025 / Denver 2025 / DC Core",
    spacesPerUnit: 0.25,
    retailSpacesPer1k: 0.5,
    structureType: "surface",
    unbundled: true
  },
  {
    id: "moderate-urban",
    label: "Moderate Urban Minimum (1.0 / Unit)",
    cities: "Older Streetcar Corridors / Mid-COL Ring",
    spacesPerUnit: 1.0,
    retailSpacesPer1k: 2.5,
    structureType: "structured",
    unbundled: false
  },
  {
    id: "traditional-sunbelt",
    label: "Traditional Mandate (2.0 / Unit + 4.0 Retail)",
    cities: "Typical Sunbelt Suburban Arterial / Strip Corridor",
    spacesPerUnit: 2.0,
    retailSpacesPer1k: 4.5,
    structureType: "surface",
    unbundled: false
  },
  {
    id: "bigbox-asphalt",
    label: "Big-Box Asphalt Sea (Peak Black-Friday Sizing)",
    cities: "Highway Power Center / Auto Exurb",
    spacesPerUnit: 2.4,
    retailSpacesPer1k: 6.0,
    structureType: "surface",
    unbundled: false
  }
];

export const STRUCTURE_COSTS = {
  surface: { label: "Surface Asphalt Lot (~$10k/space + massive land loss)", costPerSpace: 10500, landFactor: 1.0 },
  structured: { label: "Structured Concrete Garage (~$39k/space w/ soft costs)", costPerSpace: 39000, landFactor: 0.28 },
  underground: { label: "Underground Podium (~$56k/space)", costPerSpace: 56000, landFactor: 0.08 }
};

export function computeParkingTaxXray(cfg) {
  const spacesPerUnit = clamp(Number(cfg.spacesPerUnit) ?? 1.5, 0, 2.5);
  const retailSpacesPer1k = clamp(Number(cfg.retailSpacesPer1k) ?? 3.5, 0, 6.5);
  const structureType = STRUCTURE_COSTS[cfg.structureType] ? cfg.structureType : "surface";
  const unbundled = Boolean(cfg.unbundled);
  const baseRent = clamp(Number(cfg.baseRent) || 2150, 1200, 4200);

  const struct = STRUCTURE_COSTS[structureType];
  // 4-acre district = 174,240 sq ft total site area; 20% reserved for streets/sidewalks/trees = 139,392 sq ft buildable
  const totalParcelSqft = 174240;
  const streetAndTreeSqft = 34848;
  const usableSiteSqft = totalParcelSqft - streetAndTreeSqft;

  // Each surface stall + drive aisle consumes ~330 sq ft
  const sqftPerStallFootprint = 330 * struct.landFactor;

  // Target mixed-use baseline before parking eats land: 180 apartments + 40,000 sq ft neighborhood shops/cafes
  // Solve how many units & shops actually fit inside usableSiteSqft once required parking footprint is carved out:
  // Footprints per unit (4-story mixed use): ~310 sq ft building ground footprint; per 1k SF retail: ~1,000 sq ft footprint
  const parkingFootprintPerUnit = spacesPerUnit * sqftPerStallFootprint;
  const parkingFootprintPer1kRetail = retailSpacesPer1k * sqftPerStallFootprint;

  // Allocate 68% of usable land to residential+its parking, 32% to retail+its parking
  const resBudgetSqft = usableSiteSqft * 0.68;
  const retBudgetSqft = usableSiteSqft * 0.32;

  const homesFit = Math.max(24, Math.round(resBudgetSqft / (320 + parkingFootprintPerUnit)));
  const retailKFit = Math.max(8, Number((retBudgetSqft / (950 + parkingFootprintPer1kRetail)).toFixed(1)));
  const storefrontsFit = Math.max(3, Math.round(retailKFit / 2.2));

  const totalParkingSpaces = Math.round(homesFit * spacesPerUnit + retailKFit * retailSpacesPer1k);
  const parkingLandSqft = Math.min(usableSiteSqft * 0.78, totalParkingSpaces * sqftPerStallFootprint);
  const buildingLandSqft = Math.max(usableSiteSqft * 0.14, usableSiteSqft - parkingLandSqft);

  const parkingLandPct = clamp(Math.round((parkingLandSqft / totalParcelSqft) * 100), 2, 64);
  const buildingLandPct = clamp(Math.round((buildingLandSqft / totalParcelSqft) * 100), 14, 76);
  const streetGreenPct = Math.max(10, 100 - parkingLandPct - buildingLandPct);

  // Compare against Reform Zero-Minimum Baseline (0.25 spaces/unit, 0.5 retail)
  const baselineHomes = Math.round(resBudgetSqft / (320 + 0.25 * 330));
  const homesLostToParking = Math.max(0, baselineHomes - homesFit);

  // Hidden Monthly Rent Surcharge from construction cost + lost land value
  // Amortized monthly financing/carrying cost (~0.82% of capex/month) + land opportunity share
  const monthlyCarryingPerSpace = (struct.costPerSpace * 0.0082) + (structureType === "surface" ? 48 : 18);
  const rawParkingCostPerApt = Math.round(spacesPerUnit * monthlyCarryingPerSpace);
  const hiddenRentTaxCarFree = unbundled ? 0 : rawParkingCostPerApt;
  const nonDriverRentWithTax = baseRent + hiddenRentTaxCarFree;

  // Grocery / Dining Hidden Surcharge (% embedded in commercial lease overhead)
  const retailOverheadPct = Number((retailSpacesPer1k * (structureType === "surface" ? 1.15 : 1.85)).toFixed(1));

  // Walk Gap Between Storefronts (feet)
  const walkGapFeet = Math.round(95 + parkingLandPct * 8.6);
  const walkMinAcrossDistrict = Number(((walkGapFeet * 2.4) / 264).toFixed(1));

  // Municipal Property + Sales Tax Revenue per Acre ($k/yr)
  // Taxable buildings yield high value; surface asphalt yields almost nothing
  const taxPerAcreK = Math.round((homesFit * 2.9 + retailKFit * 9.5) / 4);

  // Summer Urban Heat-Island Spike (°F above shaded street baseline)
  const heatSpikeDegF = Number((0.4 + (structureType === "surface" ? parkingLandPct * 0.11 : parkingLandPct * 0.04)).toFixed(1));

  let tone = "city";
  let verdictTitle = "";
  let verdictCopy = "";

  if (parkingLandPct <= 14 && unbundled) {
    tone = "city";
    verdictTitle = "People-First District (Zero Hidden Car-Free Subsidy)";
    verdictCopy = `Only ${parkingLandPct}% of this 4-acre district goes to car storage, leaving room for ${homesFit} homes and ${storefrontsFit} storefronts just ${walkGapFeet} ft apart. Because parking is unbundled, car-free renters pay $0 for spots they don't use.`;
  } else if (hiddenRentTaxCarFree >= 190 || parkingLandPct >= 38) {
    tone = "warn";
    verdictTitle = "Heavy Hidden Parking Tax & Asphalt Sprawl";
    verdictCopy = `"Free" parking here is silently costing every renter +$${hiddenRentTaxCarFree}/mo (even with zero cars), swallowing ${parkingLandPct}% of the district in parking, eliminating ~${homesLostToParking} potential homes, and stretching storefront walks to ${walkGapFeet} ft across +${heatSpikeDegF}°F hotter pavement.`;
  } else {
    tone = "suburb";
    verdictTitle = "Moderate Mandate Friction";
    verdictCopy = `Parking eats ${parkingLandPct}% of the site and adds ~+$${hiddenRentTaxCarFree}/mo in ${unbundled ? "optional user-paid" : "bundled hidden"} rent overhead. Unbundling spots or shifting to shared district parking immediately cuts costs for lower-car households.`;
  }

  return {
    homesFit,
    homesLostToParking,
    retailKFit,
    storefrontsFit,
    totalParkingSpaces,
    parkingLandPct,
    buildingLandPct,
    streetGreenPct,
    rawParkingCostPerApt,
    hiddenRentTaxCarFree,
    nonDriverRentWithTax,
    retailOverheadPct,
    walkGapFeet,
    walkMinAcrossDistrict,
    taxPerAcreK,
    heatSpikeDegF,
    structLabel: struct.label,
    tone,
    verdictTitle,
    verdictCopy
  };
}
