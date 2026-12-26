/**
 * Module 01: Big City Worth-It Grader — Pure Math & Grading Engine
 * Grounded in the H+T (Housing + Transportation) framework + honest experiential fit scoring.
 */

import { CAR_PRESETS, getWalkableCity, getCarDependentCity } from "../../data/placeBenchmarks.js";
import { clamp, computeAfterTaxHourly } from "./formatters.js";

export const URBAN_PRIORITY_KEYS = [
  { key: "food", label: "Walkable Food & Coffee", hint: "Great restaurants, bakeries & cafes within 15 min on foot" },
  { key: "culture", label: "Live Music, Arts & Events", hint: "Concerts, museums, indie theaters & lectures without a 45-min drive" },
  { key: "friends", label: "Spontaneous Friend Run-Ins", hint: "Impromptu Tuesday hangs & casual neighborhood third places" },
  { key: "career", label: "Career & Idea Collisions", hint: "Dense employer network & face-to-face serendipity" },
  { key: "socialPool", label: "Dating & Diverse Social Pool", hint: "Broad mix of communities, hobbies & new people" },
  { key: "walkDaily", label: "Car-Free Daily Movement", hint: "Getting 7,000+ effortless steps just running normal errands" }
];

export const SPACE_PRIORITY_KEYS = [
  { key: "bigHome", label: "Large Home / Garage / Office", hint: "Extra bedrooms, dedicated workshop, storage & elbow room" },
  { key: "yardHost", label: "Private Yard & Hosting Space", hint: "Backyard, pets, kids' play space & big family cookouts" },
  { key: "quietNature", label: "Quiet Streets & Open Nature", hint: "Low street noise, easy trail access & starry nights" },
  { key: "lowOverhead", label: "Lower Fixed Overhead", hint: "Keeping base rent/mortgage low & avoiding high-COL prices" }
];

export function computeWorthItAnalysis(state) {
  const { profile, worthIt } = state;
  const cityA = getWalkableCity(profile.walkableCityId);
  const cityB = getCarDependentCity(profile.carDependentCityId);

  const cityCarPreset = CAR_PRESETS[profile.cityCars] || CAR_PRESETS["none"];
  const subCarPreset = CAR_PRESETS[profile.suburbCars] || CAR_PRESETS["one-new"];

  // Car monthly cost adjusted for local insurance multiplier & city parking
  const cityACarCash = Math.round(
    cityCarPreset.monthlyBase * (0.78 + 0.22 * cityA.carInsuranceMultiplier) +
    cityCarPreset.count * cityA.parkingMonthly
  );
  const cityBCarCash = Math.round(
    subCarPreset.monthlyBase * (0.78 + 0.22 * cityB.carInsuranceMultiplier) +
    subCarPreset.count * cityB.parkingMonthly
  );

  const cityAHousing = Number(worthIt.cityAHousing) || 0;
  const cityBHousing = Number(worthIt.cityBHousing) || 0;
  const cityATransit = Number(worthIt.cityATransit) || 0;
  const cityBTransit = Number(worthIt.cityBTransit) || 0;

  // Sticker rent delta (positive = City A looks more expensive on sticker rent)
  const stickerRentDelta = cityAHousing - cityBHousing;

  // Pure cash H+T (Housing + Transportation cash out the door)
  const cityACashHT = cityAHousing + cityACarCash + cityATransit;
  const cityBCashHT = cityBHousing + cityBCarCash + cityBTransit;
  const cashHTDelta = cityACashHT - cityBCashHT;

  // Commute & errand time cost (valued transparently at user's chosen % of after-tax hourly wage)
  const afterTaxHourly = computeAfterTaxHourly(profile.grossIncome, profile.householdAdults);
  const timeRate = afterTaxHourly * (clamp(Number(worthIt.timeValuePct) || 0, 0, 100) / 100);
  const cityACommuteHrsWk = Number(worthIt.cityACommuteHrs) || 0;
  const cityBCommuteHrsWk = Number(worthIt.cityBCommuteHrs) || 0;
  const adults = Math.max(1, Number(profile.householdAdults) || 1);

  // Transit/walking commute time has 35% lower "dead-time" penalty (can read/walk/listen) vs windshield driving
  const cityATimeCostMonthly = Math.round(cityACommuteHrsWk * 4.33 * timeRate * 0.65 * adults);
  const cityBTimeCostMonthly = Math.round(cityBCommuteHrsWk * 4.33 * timeRate * 1.0 * adults);
  const extraDrivingHoursYr = Math.round((cityBCommuteHrsWk - cityACommuteHrsWk) * 50 * adults);

  // Event / airport / "drive to civilization" friction
  const cityAFriction = 25;
  const cityBFriction = Number(worthIt.cityBFrictionMonthly) || 0;

  const cityATrueTotal = cityACashHT + cityATimeCostMonthly + cityAFriction;
  const cityBTrueTotal = cityBCashHT + cityBTimeCostMonthly + cityBFriction;

  // Positive = City A costs MORE in true adjusted terms; Negative = City A is ACTUALLY CHEAPER!
  const trueNetDelta = cityATrueTotal - cityBTrueTotal;

  // Illusion Shrinkage: how much of the "sticker shock" disappeared once cars + time hit the scale
  const hiddenOffset = stickerRentDelta - trueNetDelta;

  // Experiential & Lifestyle Fit Score (weighted 0-100 for both Place A and Place B)
  const p = worthIt.priorities;
  let cityAWeightedSum = 0;
  let cityBWeightedSum = 0;
  let totalWeight = 0;

  URBAN_PRIORITY_KEYS.forEach(({ key }) => {
    const w = clamp(Number(p[key]) || 1, 1, 5);
    cityAWeightedSum += (cityA.urbanScores[key] || 50) * w;
    cityBWeightedSum += (cityB.urbanScores[key] || 50) * w;
    totalWeight += w;
  });

  SPACE_PRIORITY_KEYS.forEach(({ key }) => {
    const w = clamp(Number(p[key]) || 1, 1, 5);
    cityAWeightedSum += (cityA.spaceScores[key] || 50) * w;
    cityBWeightedSum += (cityB.spaceScores[key] || 50) * w;
    totalWeight += w;
  });

  const cityAFitScore = Math.round(cityAWeightedSum / Math.max(1, totalWeight));
  const cityBFitScore = Math.round(cityBWeightedSum / Math.max(1, totalWeight));
  const fitAdvantageCity = cityAFitScore - cityBFitScore; // >0 favors City A, <0 favors Place B

  // Estimate walkable touchpoints based on user's actual urban appetite
  const urbanAppetiteAvg =
    URBAN_PRIORITY_KEYS.reduce((acc, item) => acc + (Number(p[item.key]) || 3), 0) /
    URBAN_PRIORITY_KEYS.length;
  const appetiteFactor = 0.35 + (urbanAppetiteAvg / 5) * 0.85;
  const cityAUsedTouchpointsYr = Math.round(cityA.culturalTouchpointsYr * appetiteFactor);
  const cityBUsedTouchpointsYr = Math.round(cityB.culturalTouchpointsYr * appetiteFactor);
  const extraUrbanExperiencesYr = Math.max(1, cityAUsedTouchpointsYr - cityBUsedTouchpointsYr);

  const annualPremium = Math.max(0, trueNetDelta * 12);
  const effectiveCostPerExtraExp = annualPremium > 0 ? annualPremium / extraUrbanExperiencesYr : 0;

  // Determine Candid Grade & Quadrant
  // Quadrant axes:
  //   X: trueNetDelta (-1200 to +1600, where <= 150 is "Low/Negative Premium")
  //   Y: fitAdvantageCity (-45 to +45, where >= 4 favors City A)
  let quadrant = "";
  let grade = "";
  let winner = "";
  let headline = "";
  let summary = "";
  let tone = "city"; // 'city' | 'suburb' | 'warn'

  if (fitAdvantageCity >= 4 && trueNetDelta <= 150) {
    quadrant = "Urban Bargain";
    grade = trueNetDelta <= -100 ? "A+" : "A";
    winner = cityA.name;
    tone = "city";
    headline = `${cityA.name} is an outright bargain for your life.`;
    summary = trueNetDelta <= 0
      ? `The ${cityB.name} sticker rent looks $${Math.abs(stickerRentDelta).toLocaleString()}/mo cheaper on paper, but once car ownership and driving time hit the scale, ${cityA.name} actually costs ${Math.abs(trueNetDelta).toLocaleString()} less per month while delivering ~${extraUrbanExperiencesYr} more walkable social/cultural touchpoints a year.`
      : `After stripping away car and commute friction, your true urban premium shrinks to just +$${trueNetDelta.toLocaleString()}/mo for ~${extraUrbanExperiencesYr} extra walkable experiences/yr (~$${effectiveCostPerExtraExp.toFixed(1)} each).`;
  } else if (fitAdvantageCity >= 4 && trueNetDelta > 150 && trueNetDelta <= 950) {
    quadrant = "Earned Urban Premium";
    grade = effectiveCostPerExtraExp <= 45 ? "A-" : "B+";
    winner = cityA.name;
    tone = "city";
    headline = `Real premium, high return: ${cityA.name} earns its keep.`;
    summary = `You pay a true adjusted premium of +$${trueNetDelta.toLocaleString()}/mo (+$${cashHTDelta.toLocaleString()}/mo in pure H+T cash) over ${cityB.name}. Because you actually use walkable dining, culture, and spontaneous social life, that works out to ~$${Math.round(effectiveCostPerExtraExp)} per extra walkable outing—plus ${Math.max(0, extraDrivingHoursYr)} fewer hours stuck behind a windshield every year.`;
  } else if (fitAdvantageCity >= 4 && trueNetDelta > 950) {
    quadrant = "Steep Stretch Premium";
    grade = "B-";
    winner = "Trade-Off Zone";
    tone = "warn";
    headline = `${cityA.name} fits your vibe, but the cost gap is real.`;
    summary = `Even after accounting for cars and commute time, ${cityA.name} runs +$${trueNetDelta.toLocaleString()}/mo steeper than ${cityB.name}. It still matches your social/access priorities (+${fitAdvantageCity} fit pts), but consider a transit-rich Mid-COL city like Chicago, Philadelphia, or Pittsburgh to keep 90% of the walkability at a fraction of the rent.`;
  } else if (fitAdvantageCity < 0 && trueNetDelta >= 0) {
    quadrant = "Lower-COL / Suburb Win";
    grade = trueNetDelta >= 450 ? "A" : "A-";
    winner = cityB.name;
    tone = "suburb";
    headline = `Honest verdict: ${cityB.name} genuinely wins for your priorities.`;
    summary = `You value space, quiet, and lower overhead more than nightly urban density—so paying a +$${trueNetDelta.toLocaleString()}/mo city premium makes no sense. ${cityB.name} beats ${cityA.name} on both lifestyle fit (+${Math.abs(fitAdvantageCity)} pts) and total cost, even after paying for ${subCarPreset.label.toLowerCase()}.`;
  } else if (fitAdvantageCity < 0 && trueNetDelta < 0) {
    quadrant = "Quiet Space Premium";
    grade = "B+";
    winner = cityB.name;
    tone = "suburb";
    headline = `${cityB.name} fits your lifestyle better—watch the car bill.`;
    summary = `${cityB.name} aligns stronger with your space and quiet goals (+${Math.abs(fitAdvantageCity)} fit pts), though heavy car costs actually make ${cityA.name} slightly cheaper on paper by $${Math.abs(trueNetDelta).toLocaleString()}/mo. Dropping to a paid-off used car in ${cityB.name} flips both math and lifestyle cleanly in your favor.`;
  } else {
    quadrant = "Expensive Mismatch";
    grade = trueNetDelta > 500 ? "C" : "B";
    winner = trueNetDelta > 250 ? cityB.name : "Toss-Up";
    tone = "warn";
    headline = `Close call on lifestyle—don't overpay for amenities you won't use.`;
    summary = `Your priority mix scores nearly even between ${cityA.name} (${cityAFitScore}/100) and ${cityB.name} (${cityBFitScore}/100), while ${cityA.name} carries a ${trueNetDelta >= 0 ? `+$${trueNetDelta.toLocaleString()}` : `-$${Math.abs(trueNetDelta).toLocaleString()}`}/mo true ledger gap. Test a Mid-COL walkable neighborhood or downsize one vehicle before locking in a lease.`;
  }

  return {
    cityA,
    cityB,
    cityCarPreset,
    subCarPreset,
    cityAHousing,
    cityBHousing,
    cityACarCash,
    cityBCarCash,
    cityATransit,
    cityBTransit,
    cityACashHT,
    cityBCashHT,
    cityATimeCostMonthly,
    cityBTimeCostMonthly,
    cityAFriction,
    cityBFriction,
    cityATrueTotal,
    cityBTrueTotal,
    stickerRentDelta,
    cashHTDelta,
    trueNetDelta,
    hiddenOffset,
    afterTaxHourly,
    extraDrivingHoursYr,
    cityAFitScore,
    cityBFitScore,
    fitAdvantageCity,
    cityAUsedTouchpointsYr,
    cityBUsedTouchpointsYr,
    extraUrbanExperiencesYr,
    effectiveCostPerExtraExp,
    quadrant,
    grade,
    winner,
    headline,
    summary,
    tone
  };
}
