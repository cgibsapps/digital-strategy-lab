import { DIMENSIONS } from "../data/pilotSeedData.js";

const DC_SPOTS = {
    pace_low: "Sunday pastries at Yellow + a quiet Georgetown walk",
    pace_high: "Saturday coffee at The Wydown + Rock Creek trail stroll",
    depth_high: "Corner booth wine & conversation at The Royal in LeDroit Park",
    depth_low: "Playful patio pizzas at Sonny's Pizza in Park View",
    battery_low: "Books & coffee at Kramers in Dupont Circle",
    battery_high: "Lively shared plates & trivia at Tryst in Adams Morgan",
    planning_low: "Spontaneous taco & gelato walk down 14th Street",
    planning_high: "Booked seats at Dauphine's or Smithsonian late hours",
    play_high: "Indie film at Suns Cinema + dumplings in Mount Pleasant",
    play_low: "Neighborhood pasta & wine at Red Hen in Bloomingdale"
};

export function computePairScore(a, b) {
    let diff = 0;
    DIMENSIONS.forEach((d) => {
        diff += Math.abs((a.profile[d.id] ?? 50) - (b.profile[d.id] ?? 50));
    });
    const avg = diff / DIMENSIONS.length;
    return Math.round(Math.max(48, Math.min(97, 100 - avg * 0.92)));
}

export function buildBondingPoints(a, b) {
    const ranked = DIMENSIONS.map((d) => ({
        id: d.id,
        diff: Math.abs((a.profile[d.id] ?? 50) - (b.profile[d.id] ?? 50)),
        avg: ((a.profile[d.id] ?? 50) + (b.profile[d.id] ?? 50)) / 2
    })).sort((x, y) => x.diff - y.diff).slice(0, 3);

    const copy = {
        pace: (v) => v >= 50
            ? "Both of you like active weekends—swap your favorite DC walk, market, or day trip."
            : "Both of you protect slow weekend mornings—compare ideal cozy coffee rituals.",
        depth: (v) => v >= 50
            ? "Both of you love real conversation—ask what interesting rabbit hole they've been exploring lately."
            : "Both of you bond over quick wit—trade your funniest DC neighborhood story.",
        battery: (v) => v >= 50
            ? "Both of you enjoy lively group rooms—ask about their favorite patio or trivia spot."
            : "Both of you prefer cozy spots where you can hear each other—swap favorite hidden-gem bars.",
        planning: (v) => v >= 50
            ? "Both of you like thoughtful plans—compare your saved DC restaurant lists."
            : "Both of you love spontaneous detours—ask about the best unplanned evening they've had recently.",
        play: (v) => v >= 50
            ? "Both of you are drawn to offbeat experiences—ask what quirky class or weird hobby is next."
            : "Both of you love timeless local classics—trade your undisputed #1 comfort meal in DC."
    };
    return ranked.map((r) => copy[r.id](r.avg));
}

export function pickDcDateSpot(a, b) {
    const best = DIMENSIONS.map((d) => ({
        id: d.id,
        diff: Math.abs((a.profile[d.id] ?? 50) - (b.profile[d.id] ?? 50)),
        avg: ((a.profile[d.id] ?? 50) + (b.profile[d.id] ?? 50)) / 2
    })).sort((x, y) => x.diff - y.diff)[0];
    return DC_SPOTS[`${best.id}_${best.avg >= 50 ? "high" : "low"}`] || DC_SPOTS.depth_high;
}

// Zero-repeat bipartite cyclic rotation schedule across Track A & Track B
export function buildRoundRobinSchedule(roster, poolSize = 16) {
    const half = Math.floor(poolSize / 2);
    const trackA = roster.filter((r) => r.track === "A").slice(0, half);
    const trackB = roster.filter((r) => r.track === "B").slice(0, half);
    const roundsCount = Math.min(trackA.length, trackB.length);

    if (roundsCount === 0) return { rounds: [], roomAvg: 0, above75Pct: 0 };

    const rounds = [];
    let scoreSum = 0;
    let pairTotal = 0;
    let above75 = 0;

    for (let r = 0; r < roundsCount; r++) {
        const tables = [];
        for (let t = 0; t < roundsCount; t++) {
            const personA = trackA[t];
            const personB = trackB[(t + r) % roundsCount];
            const score = computePairScore(personA, personB);
            scoreSum += score;
            pairTotal++;
            if (score >= 75) above75++;
            tables.push({
                table: t + 1,
                aId: personA.id,
                bId: personB.id,
                score,
                bondingPoints: buildBondingPoints(personA, personB)
            });
        }
        rounds.push({ roundNumber: r + 1, tables });
    }

    return {
        rounds,
        roomAvg: pairTotal ? scoreSum / pairTotal : 0,
        above75Pct: pairTotal ? (above75 / pairTotal) * 100 : 0
    };
}

export function computeMutualMatches(roster, votesMap) {
    const byId = Object.fromEntries(roster.map((p) => [p.id, p]));
    const sparks = [];
    const friends = [];
    const seenPairs = new Set();

    roster.forEach((a) => {
        const aVotes = votesMap[a.id] || {};
        Object.entries(aVotes).forEach(([bId, signalA]) => {
            if (!signalA || signalA === "pass") return;
            const b = byId[bId];
            if (!b) return;
            const pairKey = [a.id, b.id].sort().join("__");
            if (seenPairs.has(pairKey)) return;
            const signalB = (votesMap[bId] || {})[a.id];
            if (!signalB || signalB === "pass") return;
            seenPairs.add(pairKey);

            if (signalA === "spark" && signalB === "spark") {
                sparks.push({
                    a,
                    b,
                    score: computePairScore(a, b),
                    dateSpot: pickDcDateSpot(a, b)
                });
            } else {
                // Both opted in (Friend+Friend or Spark+Friend gentle fallback to Friend if mutually open)
                friends.push({ a, b, score: computePairScore(a, b) });
            }
        });
    });

    const connectedIds = new Set();
    sparks.forEach((m) => { connectedIds.add(m.a.id); connectedIds.add(m.b.id); });
    friends.forEach((m) => { connectedIds.add(m.a.id); connectedIds.add(m.b.id); });

    return {
        sparks,
        friends,
        connectedCount: connectedIds.size,
        connectedPct: roster.length ? (connectedIds.size / roster.length) * 100 : 0
    };
}

export function simulateRealisticVotes(roster, schedule) {
    const votes = {};
    const byId = Object.fromEntries(roster.map((p) => [p.id, p]));
    roster.forEach((p) => { votes[p.id] = {}; });

    schedule.rounds.forEach((rnd) => {
        rnd.tables.forEach((tbl) => {
            const a = byId[tbl.aId];
            const b = byId[tbl.bId];
            if (!a || !b) return;
            const h1 = (a.name.charCodeAt(0) + b.name.charCodeAt(0) + tbl.table) % 10;
            const h2 = (a.name.charCodeAt(1 % a.name.length) + b.name.charCodeAt(0) + rnd.roundNumber) % 10;

            const pickSignal = (score, h, intent) => {
                if (intent === "Curious & Testing It Out") {
                    if (score >= 85 && h >= 5) return "spark";
                    if (score >= 76 && h >= 3) return "friend";
                    return "pass";
                }
                if (score >= 84 && h >= 3) return "spark";
                if (score >= 78 && h >= 6) return "spark";
                if (score >= 75 && h >= 4) return "friend";
                return "pass";
            };

            votes[a.id][b.id] = pickSignal(tbl.score, h1, a.intent);
            votes[b.id][a.id] = pickSignal(tbl.score, h2, b.intent);
        });
    });

    return votes;
}
