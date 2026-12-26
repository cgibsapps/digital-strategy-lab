/**
 * Module 05: Screens vs. Sidewalks — Virtual Friends vs. Urban Presence
 * 1-Year Friendship, Weak-Ties & Serendipity Simulator.
 * Anchored in late-2026 social-connection findings (43.9% disagree virtual equals in-person;
 * distance + effort are top barriers; 25% remote-worker loneliness vs. recurring third-place regulars).
 */

import { clamp } from "./formatters.js";

export const SOCIAL_ARCHETYPES = [
  {
    id: "virtual-first",
    label: "Virtual-First (Discord / Gaming / Niche)",
    tagline: "High niche matching, zero commute—high unplug fragility",
    inputs: {
      thirdPlaceVisitsWk: 0.5,
      driveMinToFriend: 32,
      onlineCommunityHrsWk: 14,
      spontaneityRate: 15,
      workMode: "remote",
      localNicheMatch: 30
    }
  },
  {
    id: "urban-presence",
    label: "Walkable Urban Presence (Adams Morgan)",
    tagline: "Recurring cafes, parks & 8-min friend radius compound weak ties",
    inputs: {
      thirdPlaceVisitsWk: 5,
      driveMinToFriend: 8,
      onlineCommunityHrsWk: 4,
      spontaneityRate: 75,
      workMode: "hybrid",
      localNicheMatch: 82
    }
  },
  {
    id: "hybrid-bridge",
    label: "The Hybrid Bridge (Discover Online, Anchor Locally)",
    tagline: "Best of both worlds: online precision + walkable real-world roots",
    inputs: {
      thirdPlaceVisitsWk: 4,
      driveMinToFriend: 12,
      onlineCommunityHrsWk: 7,
      spontaneityRate: 68,
      workMode: "hybrid",
      localNicheMatch: 75
    }
  },
  {
    id: "rural-niche",
    label: "Honest Counter-Case: Rural Niche Hobbyist",
    tagline: "When local peer density is tiny, online communities are a real lifeline",
    inputs: {
      thirdPlaceVisitsWk: 1.5,
      driveMinToFriend: 28,
      onlineCommunityHrsWk: 11,
      spontaneityRate: 30,
      workMode: "remote",
      localNicheMatch: 18
    }
  }
];

export function computeSocialSimulation(cfg) {
  const visits = clamp(Number(cfg.thirdPlaceVisitsWk) || 0, 0, 10);
  const travelMin = clamp(Number(cfg.driveMinToFriend) || 15, 3, 60);
  const onlineHrs = clamp(Number(cfg.onlineCommunityHrsWk) || 0, 0, 28);
  const spontaneity = clamp(Number(cfg.spontaneityRate) || 35, 0, 100);
  const workMode = cfg.workMode || "hybrid"; // remote | hybrid | in-person
  const localNiche = clamp(Number(cfg.localNicheMatch) || 60, 10, 100);

  // Friction penalty from physical distance to friends (10 min walk = low friction; 35 min drive = high flake/calendar barrier)
  const proximityFactor = clamp(1.18 - (travelMin / 48), 0.22, 1.08);
  const workPresenceBonus = workMode === "in-person" ? 1.18 : workMode === "hybrid" ? 1.05 : 0.84;

  // 12-month simulation
  const months = [];
  let weakTies = 6;
  let airportInnerCircle = 1.6;
  let cumulativeInPersonHrs = 0;
  let cumulativeOnlineHrs = 0;

  for (let m = 1; m <= 12; m++) {
    // New recurring physical weak ties compound when visits >= 2/wk & low travel friction
    const monthlyAmbientExposure = visits * 4.3 * proximityFactor * workPresenceBonus;
    const newWeakTies = (monthlyAmbientExposure * 0.16) * (0.65 + (spontaneity / 160));
    const weakDecay = weakTies * (0.045 + (1 - proximityFactor) * 0.04);
    weakTies = clamp(weakTies + newWeakTies - weakDecay, 2, 78);

    // In-person hours logged per month (planned + spontaneous Tuesday-night hangs)
    const plannedHangsMo = (1.5 + (spontaneity / 100) * 3.8) * proximityFactor;
    const spontaneousHangsMo = visits * (spontaneity / 100) * proximityFactor * 1.45;
    const inPersonHrsMo = (plannedHangsMo * 2.4) + (spontaneousHangsMo * 1.7) + (visits * 1.1);
    cumulativeInPersonHrs += inPersonHrsMo;

    const onlineHrsMo = onlineHrs * 4.33;
    cumulativeOnlineHrs += onlineHrsMo;

    // "Help-You-Move-a-Couch / Airport-Pickup" Inner Circle grows slowly through repeated physical hours (~45-50 hrs = casual friend, ~120 hrs = close friend)
    const realTrustBuild = (inPersonHrsMo / 44) * (0.6 + localNiche / 180);
    const onlineBridgeBonus = (onlineHrs > 2 && proximityFactor > 0.65) ? 0.12 : 0.02;
    const innerDecay = airportInnerCircle * 0.032;
    airportInnerCircle = clamp(airportInnerCircle + realTrustBuild * 0.28 + onlineBridgeBonus - innerDecay, 0.8, 12);

    months.push({
      month: m,
      weakTies: Math.round(weakTies),
      inPersonHrsCumulative: Math.round(cumulativeInPersonHrs),
      airportCircle: Number(airportInnerCircle.toFixed(1)),
      onlineHrsCumulative: Math.round(cumulativeOnlineHrs)
    });
  }

  const end = months[months.length - 1];

  // Four core diagnostic indices (0-100)
  const filterPrecision = clamp(
    Math.round(onlineHrs * 3.4 + (localNiche * 0.48) + (visits * 1.5)),
    20,
    99
  );
  const ambientPresence = clamp(
    Math.round(visits * 10.5 * proximityFactor + (workMode === "in-person" ? 14 : workMode === "hybrid" ? 7 : 0)),
    8,
    98
  );

  // Unplug Fragility: how much of your social life collapses if you log off apps for 30 days
  const totalSocialHrs = Math.max(1, end.inPersonHrsCumulative + end.onlineHrsCumulative);
  const onlineShare = end.onlineHrsCumulative / totalSocialHrs;
  const unplugFragility = clamp(
    Math.round(onlineShare * 82 + (1 - proximityFactor) * 26 - visits * 3.5),
    6,
    96
  );

  // Spontaneous Tuesday-Night Odds (% chance a last-minute text turns into an IRL hang)
  const tuesdayHangOdds = clamp(
    Math.round((spontaneity * 0.55) + (proximityFactor * 42) - (travelMin > 25 ? 14 : 0)),
    6,
    94
  );

  // Candid Archetype Diagnosis & Verdict
  let diagnosis = "Balanced Hybrid Bridge";
  let tone = "city";
  let headline = "";
  let summary = "";

  if (unplugFragility >= 65 && localNiche <= 32) {
    diagnosis = "Digital Lifeline (Low Local Density)";
    tone = "suburb";
    headline = "Honest verdict: online friends are doing real heavy lifting here.";
    summary = `When only ~${localNiche}% of your local area shares your interests and friends are ${travelMin} min away, virtual spaces deliver high Filter Precision (${filterPrecision}/100) that a small town can't match. The risk is Unplug Fragility (${unplugFragility}/100)—add just 1–2 recurring local third-place anchors so you also have someone physically nearby in a pinch.`;
  } else if (unplugFragility >= 62) {
    diagnosis = "High Unplug Fragility";
    tone = "warn";
    headline = "Active on screen—but fragile the moment you close the app.";
    summary = `You log ~${end.onlineHrsCumulative} hrs/yr online vs. ${end.inPersonHrsCumulative} hrs/yr in person. With ${travelMin}-minute travel friction and ${visits} weekly third-place visits, your spontaneous Tuesday-night odds sit at just ${tuesdayHangOdds}%. Moving even 2 online hours into one recurring walkable hangout shifts your real-world safety net sharply.`;
  } else if (ambientPresence >= 68 && filterPrecision >= 68) {
    diagnosis = "Hybrid Bridge (Optimal Mix)";
    tone = "city";
    headline = "Best of both worlds: online discovery anchored on real sidewalks.";
    summary = `You capture ${filterPrecision}/100 niche matching while compounding ${end.weakTies} active neighborhood weak ties and ~${end.airportCircle} close 'airport-pickup' friends over 12 months. Closing your apps for a month barely dents your belonging (Unplug Fragility: ${unplugFragility}/100).`;
  } else if (ambientPresence >= 65) {
    diagnosis = "High Ambient Urban Belonging";
    tone = "city";
    headline = "Sidewalks and recurring third places are compounding your social life.";
    summary = `Living ~${travelMin} minutes from friends with ${visits} weekly third-place visits drives ${tuesdayHangOdds}% spontaneous hangout odds and ~${end.inPersonHrsCumulative} real-world hours a year—building effortless belonging without constant calendar logistics.`;
  } else {
    diagnosis = "Calendar-Dependent Social Life";
    tone = "warn";
    headline = "Every hangout requires a calendar invite and a drive.";
    summary = `At ${travelMin} minutes of travel friction and ${visits} weekly third-place visits, social life depends almost entirely on scheduled weekends (~${end.inPersonHrsCumulative} in-person hrs/yr). Lowering travel distance or locking one recurring weekly neighborhood spot is the highest-leverage fix.`;
  }

  return {
    months,
    end,
    filterPrecision,
    ambientPresence,
    unplugFragility,
    tuesdayHangOdds,
    proximityFactor,
    diagnosis,
    tone,
    headline,
    summary
  };
}
