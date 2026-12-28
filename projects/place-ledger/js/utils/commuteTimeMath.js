/**
 * Module 09: The Commute & Errand Time Thief
 * Translates daily commuting & car errands into full 16-hour waking days lost per year
 * and recalculates your True Effective Hourly Wage after unpaid travel hours & transport spend.
 */

import { clamp } from "./formatters.js";

export const COMMUTE_PRESETS = [
  {
    id: "suburban-driver",
    label: "Suburban Car Commuter",
    tagline: "45-min highway drive 5x/wk + car errands + $820/mo vehicle cost",
    cfg: {
      oneWayMins: 42,
      officeDaysWk: 5,
      mode: "drive",
      errandHrsWk: 4.0,
      monthlyTransportCost: 820,
      reclaimablePct: 10
    }
  },
  {
    id: "hybrid-metro",
    label: "Hybrid Metro / Walkable",
    tagline: "32-min readable train 3x/wk + walkable errands + $195/mo transit",
    cfg: {
      oneWayMins: 32,
      officeDaysWk: 3,
      mode: "transit",
      errandHrsWk: 1.5,
      monthlyTransportCost: 195,
      reclaimablePct: 55
    }
  },
  {
    id: "remote-suburb",
    label: "Honest Counter-Case: 100% Remote",
    tagline: "Zero work commute beats the Time Thief, only car errands remain",
    cfg: {
      oneWayMins: 0,
      officeDaysWk: 0,
      mode: "drive",
      errandHrsWk: 3.0,
      monthlyTransportCost: 520,
      reclaimablePct: 15
    }
  },
  {
    id: "super-commuter",
    label: "Super-Commuter Trap (65m Drive)",
    tagline: "Chased cheaper housing 40 miles out, losing over a full waking month/yr",
    cfg: {
      oneWayMins: 65,
      officeDaysWk: 4,
      mode: "drive",
      errandHrsWk: 4.5,
      monthlyTransportCost: 1120,
      reclaimablePct: 8
    }
  }
];

export const MODE_INFO = {
  drive: {
    label: "Solo Driving (Windshield)",
    defaultReclaim: 10,
    stressFactor: 1.0,
    note: "Eyes & hands locked on traffic, podcasts help slightly, but ~90% is dead stress time."
  },
  transit: {
    label: "Train / Metro / Bus (Readable)",
    defaultReclaim: 55,
    stressFactor: 0.45,
    note: "Hands-free time to read, write, decompress, or answer messages, far lower dead-time drain."
  },
  active: {
    label: "Walk / Bike (Active)",
    defaultReclaim: 70,
    stressFactor: 0.30,
    note: "Doubles as daily cardio & sunlight, replacing gym time instead of stealing waking hours."
  }
};

export function computeCommuteTimeThief(profile, cfg) {
  const grossIncome = Math.max(30000, Number(profile.grossIncome) || 105000);
  const adults = Math.max(1, Number(profile.householdAdults) || 1);
  // Per-worker income for individual hourly wage reality
  const workerGross = grossIncome / adults;
  const effTaxRate = clamp(0.18 + (grossIncome / 1_000_000) * 0.45, 0.20, 0.34);
  const workerNetAnnual = workerGross * (1 - effTaxRate);

  const workWeeks = 48; // 4 weeks vacation/holidays
  const baseWorkHrsWk = 40;
  const baseWorkHrsYr = baseWorkHrsWk * workWeeks; // 1,920 paid work hrs

  const oneWayMins = clamp(Number(cfg.oneWayMins) || 0, 0, 120);
  const officeDaysWk = clamp(Number(cfg.officeDaysWk) || 0, 0, 5);
  const errandHrsWk = clamp(Number(cfg.errandHrsWk) || 0, 0, 14);
  const monthlyTransport = Math.max(0, Number(cfg.monthlyTransportCost) || 0);
  const mode = MODE_INFO[cfg.mode] ? cfg.mode : "drive";
  const reclaimPct = clamp(Number(cfg.reclaimablePct) ?? MODE_INFO[mode].defaultReclaim, 0, 80);

  // Annual hours
  const workCommuteHrsWk = (oneWayMins * 2 * officeDaysWk) / 60;
  const workCommuteHrsYr = workCommuteHrsWk * workWeeks;
  const errandHrsYr = errandHrsWk * 50;
  const totalTravelHrsYr = workCommuteHrsYr + errandHrsYr;

  // Split into Dead Time vs Reclaimed (Readable / Active Exercise)
  const reclaimedHrsYr = totalTravelHrsYr * (reclaimPct / 100);
  const deadTimeHrsYr = totalTravelHrsYr - reclaimedHrsYr;

  // Full 16-Hour Waking Days Lost per Year
  const totalWakingDaysYr = totalTravelHrsYr / 16;
  const deadWakingDaysYr = deadTimeHrsYr / 16;
  const reclaimedWakingDaysYr = reclaimedHrsYr / 16;

  // Nominal vs. True Effective Hourly Wage (After-Tax)
  const nominalGrossHr = workerGross / baseWorkHrsYr;
  const nominalNetHr = workerNetAnnual / baseWorkHrsYr;

  // After-tax income left after paying transport/car costs (per adult share)
  const annualTransportPerWorker = (monthlyTransport * 12) / adults;
  const netAfterTransport = Math.max(0, workerNetAnnual - annualTransportPerWorker);

  // Step 1: Wage after adding dead-time travel hours to work year
  const wageAfterTimeOnly = workerNetAnnual / (baseWorkHrsYr + deadTimeHrsYr);
  // Step 2: True Effective Hourly Wage after BOTH dead-time hours AND transport cash
  const trueEffectiveWage = netAfterTransport / (baseWorkHrsYr + deadTimeHrsYr);

  const wageDropDollars = nominalNetHr - trueEffectiveWage;
  const wageDropPct = nominalNetHr > 0 ? (wageDropDollars / nominalNetHr) * 100 : 0;

  // Equivalent Hidden Annual Pay Cut (dollars of time + transport drain)
  const hiddenTimeValueYr = Math.round(deadTimeHrsYr * nominalNetHr * 0.55); // valued conservatively at 55% of net wage
  const combinedAnnualTax = Math.round(annualTransportPerWorker + hiddenTimeValueYr);
  const monthlyRentBreakEven = Math.round(combinedAnnualTax / 12);

  // Compare against a 15-min walkable/transit reference (120 dead hrs/yr, $220/mo transit)
  const walkableRefDeadDays = 7.5;
  const extraWakingDaysLost = Math.max(0, Number((deadWakingDaysYr - walkableRefDeadDays).toFixed(1)));

  let tone = "city";
  let headline = "";
  let summary = "";

  if (deadWakingDaysYr >= 22) {
    tone = "warn";
    headline = `You lose ${deadWakingDaysYr.toFixed(1)} full waking days a year, almost an entire unpaid month.`;
    summary = `Between ${Math.round(workCommuteHrsYr)} hrs of commuting, ${Math.round(errandHrsYr)} hrs of car errands, and $${Math.round(annualTransportPerWorker).toLocaleString()}/yr in transport cash, your real take-home wage drops ${wageDropPct.toFixed(1)}% (from $${nominalNetHr.toFixed(2)}/hr down to $${trueEffectiveWage.toFixed(2)}/hr). A closer or car-light neighborhood saving just half this drain is worth ~+$${Math.round(monthlyRentBreakEven * 0.55).toLocaleString()}/mo in rent.`;
  } else if (deadWakingDaysYr >= 11) {
    tone = "suburb";
    headline = `Moderate Time Tax: ${deadWakingDaysYr.toFixed(1)} full waking days/yr (~${Math.round(deadTimeHrsYr)} dead hours).`;
    summary = `Your effective hourly wage dips ${wageDropPct.toFixed(1)}% ($${nominalNetHr.toFixed(2)} → $${trueEffectiveWage.toFixed(2)}/hr). Dropping 1–2 office drive days or shifting to readable transit immediately reclaims ${Math.round(deadTimeHrsYr * 0.4)} hours a year.`;
  } else {
    tone = "city";
    headline = `Low Time Theft: only ${deadWakingDaysYr.toFixed(1)} dead waking days/yr.`;
    summary = `Whether through walkable/readable transit (${reclaimPct}% reclaimed as reading/exercise) or remote work, you protect ${reclaimedWakingDaysYr.toFixed(1)} waking days and keep ${(100 - wageDropPct).toFixed(1)}% of your nominal take-home hourly wage ($${trueEffectiveWage.toFixed(2)}/hr).`;
  }

  return {
    modeMeta: MODE_INFO[mode],
    workCommuteHrsYr: Math.round(workCommuteHrsYr),
    errandHrsYr: Math.round(errandHrsYr),
    totalTravelHrsYr: Math.round(totalTravelHrsYr),
    reclaimedHrsYr: Math.round(reclaimedHrsYr),
    deadTimeHrsYr: Math.round(deadTimeHrsYr),
    totalWakingDaysYr: Number(totalWakingDaysYr.toFixed(1)),
    deadWakingDaysYr: Number(deadWakingDaysYr.toFixed(1)),
    reclaimedWakingDaysYr: Number(reclaimedWakingDaysYr.toFixed(1)),
    extraWakingDaysLost,
    nominalGrossHr,
    nominalNetHr,
    wageAfterTimeOnly,
    trueEffectiveWage,
    wageDropDollars,
    wageDropPct,
    annualTransportPerWorker: Math.round(annualTransportPerWorker),
    hiddenTimeValueYr,
    combinedAnnualTax,
    monthlyRentBreakEven,
    tone,
    headline,
    summary
  };
}
