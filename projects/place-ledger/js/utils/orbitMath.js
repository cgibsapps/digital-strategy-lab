/**
 * Module 07: Third-Place & Orbit Diagnostic
 * Maps your 7-day Monday–Sunday routine across Home, Work, Errands & Third Places,
 * diagnoses "Closed Windshield Loop" vs. "Porous Walkable Orbit," and simulates 3 low-friction swaps.
 */

import { clamp } from "./formatters.js";

export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const DAY_PATTERNS = {
  "windshield-office": {
    id: "windshield-office",
    label: "Car Commute → Office → Home",
    short: "Windshield",
    color: "#C24E32",
    bg: "#FCEAE4",
    windshieldHrs: 1.6,
    thirdPlaceVisits: 0,
    walkMin: 8,
    weakTouchpoints: 1,
    orbitRadius: 0.28 // tight closed loop
  },
  "remote-hermit": {
    id: "remote-hermit",
    label: "WFH All Day (Desk → Couch)",
    short: "WFH Loop",
    color: "#6B7280",
    bg: "#ECEEF0",
    windshieldHrs: 0.1,
    thirdPlaceVisits: 0,
    walkMin: 10,
    weakTouchpoints: 0,
    orbitRadius: 0.16 // ultra-closed home capsule
  },
  "car-errands": {
    id: "car-errands",
    label: "Drive Errands / Big-Box Loop",
    short: "Car Errand",
    color: "#B87A1E",
    bg: "#FCF3E1",
    windshieldHrs: 1.4,
    thirdPlaceVisits: 0.3,
    walkMin: 12,
    weakTouchpoints: 2,
    orbitRadius: 0.42
  },
  "cafe-hybrid": {
    id: "cafe-hybrid",
    label: "Work + Walkable Café / Library",
    short: "3rd Place",
    color: "#236B59",
    bg: "#E3F2EC",
    windshieldHrs: 0.1,
    thirdPlaceVisits: 1.2,
    walkMin: 36,
    weakTouchpoints: 6,
    orbitRadius: 0.78
  },
  "porous-social": {
    id: "porous-social",
    label: "Walkable Transit + Evening Hang",
    short: "Porous Day",
    color: "#2E7D32",
    bg: "#E1F3E4",
    windshieldHrs: 0.0,
    thirdPlaceVisits: 1.8,
    walkMin: 54,
    weakTouchpoints: 10,
    orbitRadius: 0.94
  }
};

export const ORBIT_PRESETS = [
  {
    id: "closed-windshield",
    label: "Closed Windshield Loop",
    desc: "Garage → Highway → Office → Couch Mon–Fri, car errands Saturday",
    days: ["windshield-office", "windshield-office", "windshield-office", "windshield-office", "windshield-office", "car-errands", "remote-hermit"]
  },
  {
    id: "remote-capsule",
    label: "Remote Home Capsule",
    desc: "WFH 5 days straight, delivery dinners, 1 weekend outing",
    days: ["remote-hermit", "remote-hermit", "remote-hermit", "remote-hermit", "remote-hermit", "porous-social", "remote-hermit"]
  },
  {
    id: "porous-urban",
    label: "Porous Walkable Orbit",
    desc: "Walkable transit, 2 regular cafe/park stops & effortless Thu/Sat hangs",
    days: ["cafe-hybrid", "porous-social", "cafe-hybrid", "porous-social", "cafe-hybrid", "porous-social", "cafe-hybrid"]
  }
];

export const ROUTINE_SWAPS = [
  {
    id: "tuesday-anchor",
    title: "Anchor 1 Recurring Tuesday Third-Place Hour",
    detail: "Same neighborhood coffee shop, library, or park bench every Tuesday 4–6 PM. Repetition turns strangers into familiar nods within 4 weeks.",
    targetDayIdx: 1,
    newPattern: "cafe-hybrid"
  },
  {
    id: "thursday-walk-hang",
    title: "Convert Thursday Night to a Zero-Key Walkable Hang",
    detail: "Replace one screen-or-drive evening with a neighborhood trivia, run club, patio dinner, or standing 20-minute walk with a friend.",
    targetDayIdx: 3,
    newPattern: "porous-social"
  },
  {
    id: "saturday-foot-loop",
    title: "Swap Saturday Big-Box Driving for a Foot/Bike Errand Loop",
    detail: "Bundle coffee, farmers market/grocer, and a park loop on foot instead of 3 disconnected parking-lot trips.",
    targetDayIdx: 5,
    newPattern: "porous-social"
  }
];

export function evaluateOrbit(rawDays, activeSwapIds = []) {
  const swapSet = new Set(activeSwapIds || []);
  const effectiveDays = (Array.isArray(rawDays) && rawDays.length === 7
    ? [...rawDays]
    : [...ORBIT_PRESETS[0].days]);

  // Apply toggled low-friction swaps cleanly
  ROUTINE_SWAPS.forEach(sw => {
    if (swapSet.has(sw.id)) {
      effectiveDays[sw.targetDayIdx] = sw.newPattern;
    }
  });

  let windshieldHrsWk = 0;
  let thirdPlaceVisitsWk = 0;
  let walkMinWk = 0;
  let weakTouchpointsWk = 0;
  let radiusSum = 0;

  const dayNodes = effectiveDays.map((patId, idx) => {
    const p = DAY_PATTERNS[patId] || DAY_PATTERNS["remote-hermit"];
    windshieldHrsWk += p.windshieldHrs;
    thirdPlaceVisitsWk += p.thirdPlaceVisits;
    walkMinWk += p.walkMin;
    weakTouchpointsWk += p.weakTouchpoints;
    radiusSum += p.orbitRadius;
    return {
      day: DAYS[idx],
      idx,
      pattern: p,
      swapped: ROUTINE_SWAPS.some(sw => swapSet.has(sw.id) && sw.targetDayIdx === idx)
    };
  });

  const porosityScore = clamp(Math.round((radiusSum / 7) * 100), 10, 99);
  const wfhCount = effectiveDays.filter(d => d === "remote-hermit").length;
  const windshieldCount = effectiveDays.filter(d => d === "windshield-office" || d === "car-errands").length;

  let diagnosis = "Porous Walkable Orbit";
  let tone = "city";
  let headline = "";
  let summary = "";

  if (porosityScore >= 72) {
    diagnosis = "Porous Walkable Orbit";
    tone = "city";
    headline = "Your week naturally invites chance encounters and daily movement.";
    summary = `With ~${thirdPlaceVisitsWk.toFixed(1)} weekly third-place stops and ~${weakTouchpointsWk} casual human touchpoints, your routine generates belonging automatically—not just when you remember to plan a Saturday event.`;
  } else if (wfhCount >= 4 && porosityScore < 48) {
    diagnosis = "Remote Home Capsule";
    tone = "warn";
    headline = "Zero commute—but your walls are sealing out accidental life.";
    summary = `You spend ${wfhCount} days inside a tight desk-to-couch orbit (${weakTouchpointsWk} casual neighborhood touchpoints/wk). Toggle just 1 or 2 routine swaps below to watch your Porosity Score jump without giving up remote flexibility.`;
  } else if (windshieldCount >= 4 && porosityScore < 55) {
    diagnosis = "Closed Windshield Loop";
    tone = "warn";
    headline = "You're moving through the city inside a sealed glass box.";
    summary = `${windshieldHrsWk.toFixed(1)} hours/wk behind a windshield leaves almost no room for spontaneous stops (${thirdPlaceVisitsWk.toFixed(1)} third-place visits/wk). Even one recurring foot-level anchor breaks the isolation loop.`;
  } else {
    diagnosis = "Weekend-Only Breakout";
    tone = "suburb";
    headline = "Locked down Mon–Fri, cramming all connection into the weekend.";
    summary = `Your orbit hits ${porosityScore}/100 porosity—better than a pure closed loop, yet vulnerable to burnout whenever a busy weekend cancels plans. Adding one mid-week third-place anchor stabilizes your whole rhythm.`;
  }

  return {
    dayNodes,
    windshieldHrsWk: Number(windshieldHrsWk.toFixed(1)),
    thirdPlaceVisitsWk: Number(thirdPlaceVisitsWk.toFixed(1)),
    walkMinWk: Math.round(walkMinWk),
    weakTouchpointsWk: Math.round(weakTouchpointsWk),
    porosityScore,
    diagnosis,
    tone,
    headline,
    summary
  };
}
