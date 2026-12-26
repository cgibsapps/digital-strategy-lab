/**
 * Module 10: The Relocation Reality Simulator ("Should I Actually Move?")
 * Synthesis Capstone pulling from Shared Place Profile + Modules 01-09:
 * 5-Year Cash/Tax Shift + Moving/Car Friction + Career Optionality + Social Rebuild Lag.
 */

import { CAR_PRESETS, getPlaceById } from "../../data/placeBenchmarks.js";
import { clamp, computeAfterTaxHourly } from "./formatters.js";

export const RELOCATION_SCENARIOS = [
  {
    id: "dc-to-dallas",
    label: "DC → North Dallas (Chasing 0% Tax)",
    tagline: "Tests whether 0% state income tax survives buying a car, property tax & starting cold",
    cfg: {
      originId: "dc",
      targetId: "dallas_exurb",
      years: 5,
      salaryChangePct: -5,
      workPortability: "hybrid",
      moveType: "renter",
      needBuyCarOnMove: true,
      targetRootsScore: 15,
      originRootsScore: 75,
      socialWeight: 4
    }
  },
  {
    id: "nyc-to-chicago",
    label: "NYC → Chicago (Walkable Arbitrage)",
    tagline: "Keep transit & career depth while slashing rent + city/state income tax",
    cfg: {
      originId: "nyc",
      targetId: "chicago",
      years: 5,
      salaryChangePct: -4,
      workPortability: "hybrid",
      moveType: "renter",
      needBuyCarOnMove: false,
      targetRootsScore: 35,
      originRootsScore: 65,
      socialWeight: 4
    }
  },
  {
    id: "dc-to-raleigh-family",
    label: "DC → Raleigh (Family + Roots)",
    tagline: "Honest MOVE win: keeping remote pay + family nearby makes relocation shine",
    cfg: {
      originId: "dc",
      targetId: "raleigh_suburb",
      years: 5,
      salaryChangePct: 0,
      workPortability: "remote",
      moveType: "renter",
      needBuyCarOnMove: false,
      targetRootsScore: 80,
      originRootsScore: 55,
      socialWeight: 4
    }
  },
  {
    id: "dallas-to-dc-upgrade",
    label: "Sunbelt Suburb → DC (Career + Urban Leap)",
    tagline: "Moving INTO a walkable metro with a career bump & dropping a car",
    cfg: {
      originId: "dallas_exurb",
      targetId: "dc",
      years: 5,
      salaryChangePct: 16,
      workPortability: "local",
      moveType: "renter",
      needBuyCarOnMove: false,
      targetRootsScore: 45,
      originRootsScore: 60,
      socialWeight: 4
    }
  }
];

export function computeRelocationSimulation(state) {
  const { profile, relocation } = state;
  const origin = getPlaceById(relocation.originId || profile.walkableCityId);
  const target = getPlaceById(relocation.targetId || profile.carDependentCityId);

  const years = clamp(Math.round(Number(relocation.years) || 5), 2, 10);
  const baseIncome = Math.max(35000, Number(profile.grossIncome) || 105000);
  const adults = Math.max(1, Number(profile.householdAdults) || 1);
  const use2BR = adults >= 2;

  const salaryChangePct = clamp(Number(relocation.salaryChangePct) || 0, -25, 35);
  const targetIncome = Math.round(baseIncome * (1 + salaryChangePct / 100));

  // 1. State + Local Income Tax Shift (Annual)
  const originIncomeTaxYr = Math.round(baseIncome * ((origin.effectiveIncomeTaxPct || 4.5) / 100));
  const targetIncomeTaxYr = Math.round(targetIncome * ((target.effectiveIncomeTaxPct || 4.5) / 100));
  const annualTaxDelta = originIncomeTaxYr - targetIncomeTaxYr; // >0 means Target saves income tax

  // Net annual income change after state/local income tax (plus ~22% federal marginal on salary delta)
  const grossSalaryDiff = targetIncome - baseIncome;
  const netAfterTaxIncomeDiffYr = Math.round(grossSalaryDiff * 0.76 + annualTaxDelta);

  // 2. Housing + Transportation (H+T) Annual Comparison
  const originHousingMo = use2BR ? origin.rent2BR : origin.rent1BR;
  const targetHousingMo = use2BR ? target.rent2BR : target.rent1BR;

  const originNeedsCar = origin.walkScore < 65;
  const targetNeedsCar = target.walkScore < 65;

  const originCarMo = originNeedsCar
    ? Math.round((adults >= 2 ? CAR_PRESETS["two-mixed"].monthlyBase : CAR_PRESETS["one-new"].monthlyBase) * (0.78 + 0.22 * origin.carInsuranceMultiplier))
    : 0;
  const targetCarMo = targetNeedsCar
    ? Math.round((adults >= 2 ? CAR_PRESETS["two-mixed"].monthlyBase : CAR_PRESETS["one-new"].monthlyBase) * (0.78 + 0.22 * target.carInsuranceMultiplier))
    : 0;

  const originTransitMo = (origin.transitPassMonthly + origin.rideshareBaselineMonthly) * adults;
  const targetTransitMo = (target.transitPassMonthly + target.rideshareBaselineMonthly) * adults;

  // Factor higher property/home insurance pass-through in high-tax/storm states (subtle but real for renters & owners)
  const originHTMo = originHousingMo + originCarMo + originTransitMo;
  const targetHTMo = targetHousingMo + targetCarMo + targetTransitMo;
  const annualHTSavings = Math.round((originHTMo - targetHTMo) * 12); // >0 means Target has lower H+T

  const annualRecurringCashAdvantage = netAfterTaxIncomeDiffYr + annualHTSavings;

  // 3. Upfront Moving & Switching Friction (Year 0 Hit)
  const moveType = relocation.moveType || "renter"; // renter | homeowner
  const baseMovingCosts = moveType === "homeowner"
    ? Math.round(origin.medianHome * 0.075 + 9500) // ~7.5% selling/closing + movers
    : (adults >= 2 ? 9800 : 6800); // movers, deposits, overlap rent, furnishings

  // Vehicle transition shock (e.g., going car-free -> buying a car in a Sunbelt suburb)
  const carBuyFriction = (relocation.needBuyCarOnMove && !originNeedsCar && targetNeedsCar)
    ? 6500 // down payment / sales tax / registration friction
    : (originNeedsCar && !targetNeedsCar ? -3500 : 0); // selling an unneeded car returns equity

  const totalUpfrontFriction = Math.max(2500, baseMovingCosts + carBuyFriction);

  // 4. Commute Time Delta (Valued transparently at 50% of after-tax hourly wage)
  const hourly = computeAfterTaxHourly(baseIncome, adults);
  const annualCommuteHrsDiff = Math.round((origin.avgWeeklyCommuteHrs - target.avgWeeklyCommuteHrs) * 50 * adults);
  // >0 means Target saves commute hours; <0 means Target adds driving hours
  const annualTimeDollarDelta = Math.round(annualCommuteHrsDiff * hourly * 0.50);

  // 5. Career-Switching Optionality Risk
  const portability = relocation.workPortability || "hybrid"; // local | hybrid | remote
  const originCareer = origin.careerOptionality || 75;
  const targetCareer = target.careerOptionality || 70;
  const careerDeltaPts = targetCareer - originCareer; // >0 = stronger job market in Target
  // Risk multiplier: local/hybrid workers depend heavily on local employer density
  const portWeight = portability === "local" ? 1.0 : portability === "hybrid" ? 0.65 : 0.25;
  const careerScore = clamp(Math.round(60 + careerDeltaPts * 0.85 * portWeight + (salaryChangePct * 1.1)), 15, 98);

  // 6. Social Rebuild Lag (12-24 Months)
  const originRoots = clamp(Number(relocation.originRootsScore) ?? 70, 0, 100);
  const targetRoots = clamp(Number(relocation.targetRootsScore) ?? 20, 0, 100);
  const socialWeight = clamp(Number(relocation.socialWeight) ?? 4, 1, 5);
  const rootsGap = originRoots - targetRoots; // positive = leaving deeper roots behind

  // Months required to rebuild comparable local community (0 if roots already strong in Target)
  const rebuildLagMonths = targetRoots >= originRoots
    ? 0
    : Math.round(clamp((rootsGap / 100) * 22 + (target.walkScore < 45 ? 5 : 0), 3, 26));

  // Imputed non-financial social transition drag (only applied to Life-Adjusted curve, never to Pure Cash)
  const socialLagAnnualDragYr1 = Math.round(Math.max(0, rootsGap) * 42 * (socialWeight / 3));
  const socialLagAnnualDragYr2 = Math.round(socialLagAnnualDragYr1 * 0.45);

  // Year-by-year 0..N cumulative trajectories
  const series = [
    {
      year: 0,
      cumCashDelta: -totalUpfrontFriction,
      cumLifeDelta: -totalUpfrontFriction
    }
  ];

  let cashAcc = -totalUpfrontFriction;
  let lifeAcc = -totalUpfrontFriction;
  let cashBreakEvenMonths = null;

  for (let y = 1; y <= years; y++) {
    const prevCash = cashAcc;
    // Slight inflation drift (2.5%/yr)
    const infl = Math.pow(1.025, y - 1);
    const yrCash = Math.round(annualRecurringCashAdvantage * infl);
    cashAcc += yrCash;

    if (cashBreakEvenMonths === null && cashAcc >= 0 && yrCash > 0) {
      const frac = Math.abs(prevCash) / yrCash;
      cashBreakEvenMonths = Math.max(1, Math.round(((y - 1) + frac) * 12));
    }

    const socialDrag = y === 1 ? socialLagAnnualDragYr1 : y === 2 ? socialLagAnnualDragYr2 : 0;
    const careerDrag = Math.round(careerDeltaPts * 65 * portWeight);
    lifeAcc += yrCash + Math.round(annualTimeDollarDelta * infl) + careerDrag - socialDrag;

    series.push({
      year: y,
      cumCashDelta: Math.round(cashAcc),
      cumLifeDelta: Math.round(lifeAcc)
    });
  }

  const endCashDelta = series[series.length - 1].cumCashDelta;
  const endLifeDelta = series[series.length - 1].cumLifeDelta;

  // 4-Pillar Executive Scores (0-100 where >55 favors MOVE, <45 favors STAY)
  const pillarCash = clamp(Math.round(50 + (endCashDelta / 1600)), 10, 96);
  const pillarTime = clamp(Math.round(50 + (annualCommuteHrsDiff / 7)), 12, 96);
  const pillarCareer = careerScore;
  const pillarSocial = clamp(Math.round(62 - (rebuildLagMonths * 1.9) + (targetRoots - originRoots) * 0.25), 14, 96);

  const compositeMoveScore = Math.round(
    pillarCash * 0.34 +
    pillarTime * 0.20 +
    pillarCareer * 0.22 +
    pillarSocial * 0.24
  );

  let decision = "PILOT / NEGOTIATE FIRST";
  let tone = "warn";
  let headline = "";
  let summary = "";

  if (compositeMoveScore >= 63 && endLifeDelta > 15000) {
    decision = "MOVE WINS";
    tone = "city";
    headline = `Clear green light: moving to ${target.name} pays off over ${years} years.`;
    summary = `Even after absorbing $${totalUpfrontFriction.toLocaleString()} in upfront moving friction, ${target.name} puts you ${endCashDelta >= 0 ? `+$${endCashDelta.toLocaleString()} ahead in cash` : `$${Math.abs(endCashDelta).toLocaleString()} behind in cash`} (breaking even around ${cashBreakEvenMonths ? `Month ${cashBreakEvenMonths}` : "beyond horizon"}) with strong life-adjusted upside (${endLifeDelta >= 0 ? `+$${endLifeDelta.toLocaleString()}` : `-$${Math.abs(endLifeDelta).toLocaleString()}`}).`;
  } else if (compositeMoveScore <= 44 || endLifeDelta < -18000) {
    decision = "STAY PUT";
    tone = "suburb";
    headline = `Honest verdict: stay in ${origin.name}—this move leaks value once reality hits.`;
    summary = `After $${totalUpfrontFriction.toLocaleString()} in upfront moving friction, ${rebuildLagMonths > 0 ? `a ~${rebuildLagMonths}-month social rebuild lag,` : ""} and real car/commute shifts, staying in ${origin.name} beats moving by ~$${Math.abs(endLifeDelta).toLocaleString()} in life-adjusted value over ${years} years. ${cashBreakEvenMonths ? `Pure cash alone takes ${cashBreakEvenMonths} months just to break even.` : `Pure cash never even recovers the moving cost within ${years} years.`}`;
  } else {
    decision = "TEST / PILOT FIRST";
    tone = "warn";
    headline = `Genuine toss-up (${compositeMoveScore}/100): spend 3 weeks there before signing a lease.`;
    summary = `${target.name} delivers ${endCashDelta >= 0 ? `+$${endCashDelta.toLocaleString()}` : `-$${Math.abs(endCashDelta).toLocaleString()}`} in ${years}-year pure cash (${cashBreakEvenMonths ? `break-even at Month ${cashBreakEvenMonths}` : `no cash break-even in ${years} yrs`}), but ${rebuildLagMonths > 0 ? `rebuilding your local circle (~${rebuildLagMonths} mos)` : "commute & career trade-offs"} keep it razor-close. Negotiate remote permanence or a higher salary before pulling the trigger.`;
  }

  return {
    origin,
    target,
    years,
    baseIncome,
    targetIncome,
    originIncomeTaxYr,
    targetIncomeTaxYr,
    annualTaxDelta,
    netAfterTaxIncomeDiffYr,
    originHTMo,
    targetHTMo,
    annualHTSavings,
    annualRecurringCashAdvantage,
    totalUpfrontFriction,
    baseMovingCosts,
    carBuyFriction,
    annualCommuteHrsDiff,
    annualTimeDollarDelta,
    careerDeltaPts,
    rebuildLagMonths,
    series,
    endCashDelta,
    endLifeDelta,
    cashBreakEvenMonths,
    pillars: [
      { label: "5-Yr Net Cash & Taxes", score: pillarCash, detail: `${endCashDelta >= 0 ? "+" : "-"}$${Math.abs(endCashDelta).toLocaleString()} net after moving` },
      { label: "Career Optionality", score: pillarCareer, detail: `${originCareer} → ${targetCareer} employer density (${portability})` },
      { label: "Daily Time & Mobility", score: pillarTime, detail: `${annualCommuteHrsDiff >= 0 ? `+${annualCommuteHrsDiff} hrs/yr reclaimed` : `${Math.abs(annualCommuteHrsDiff)} extra drive hrs/yr`}` },
      { label: "Social Roots & Rebuild", score: pillarSocial, detail: rebuildLagMonths > 0 ? `~${rebuildLagMonths}-month local circle rebuild lag` : `Strong existing roots in ${target.name}` }
    ],
    compositeMoveScore,
    decision,
    tone,
    headline,
    summary
  };
}
