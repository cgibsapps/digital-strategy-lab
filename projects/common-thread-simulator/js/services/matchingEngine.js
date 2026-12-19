import { QUESTIONS, DIMENSIONS } from "../data/questions.js";
import { DC_DATE_SPOTS } from "../data/dcWaitlist.js";

export function scoreUserProfile(answers) {
    const raw = { pace: 0, depth: 0, battery: 0, planning: 0, play: 0 };
    const maxAbs = { pace: 0, depth: 0, battery: 0, planning: 0, play: 0 };

    QUESTIONS.forEach((q) => {
        const chosen = q.options.find((o) => o.id === answers[q.id]);
        q.options[0] && Object.keys(q.options[0].weights).forEach((k) => {
            const m = Math.max(...q.options.map((o) => Math.abs(o.weights[k] || 0)));
            maxAbs[k] += m;
        });
        if (chosen) {
            Object.entries(chosen.weights).forEach(([k, v]) => {
                raw[k] += v;
            });
        }
    });

    const normalized = {};
    DIMENSIONS.forEach((d) => {
        const cap = maxAbs[d.id] || 2;
        normalized[d.id] = Math.round(((raw[d.id] + cap) / (2 * cap)) * 100);
    });
    return normalized;
}

export function computeCompatibility(profA, profB) {
    let totalDiff = 0;
    DIMENSIONS.forEach((d) => {
        totalDiff += Math.abs((profA[d.id] ?? 50) - (profB[d.id] ?? 50));
    });
    const avgDiff = totalDiff / DIMENSIONS.length;
    // Map distance cleanly into realistic 42% - 97% band
    const score = Math.round(Math.max(42, Math.min(97, 100 - avgDiff * 0.92)));
    return score;
}

export function simulatePools(userProfile, waitlist, poolSize = 16) {
    const partnerCount = poolSize / 2; // Number of opposite-track people you meet (8 or 12)
    const scored = waitlist.map((p) => ({
        ...p,
        scoreWithUser: computeCompatibility(userProfile, p.profile)
    }));

    // 1. Random Room: first `partnerCount` people from waitlist (unfiltered blind speed dating)
    const randomPartners = scored.slice(0, partnerCount);

    // 2. Common Thread Soft-75% Cluster: pick top compatible cohort around user's vector,
    // keeping natural neighborhood/quirk diversity while prioritizing >=75% target
    const sorted = [...scored].sort((a, b) => b.scoreWithUser - a.scoreWithUser);
    const clusteredPartners = sorted.slice(0, partnerCount);

    const summarize = (list) => {
        const scores = list.map((p) => p.scoreWithUser);
        const avg = scores.reduce((a, b) => a + b, 0) / scores.length;
        const min = Math.min(...scores);
        const max = Math.max(...scores);
        const above75 = scores.filter((s) => s >= 75).length;
        const buckets = [0, 0, 0, 0, 0]; // <60, 60-69, 70-74, 75-84, 85+
        scores.forEach((s) => {
            if (s < 60) buckets[0]++;
            else if (s < 70) buckets[1]++;
            else if (s < 75) buckets[2]++;
            else if (s < 85) buckets[3]++;
            else buckets[4]++;
        });
        return { avg, min, max, above75, total: scores.length, buckets };
    };

    return {
        poolSize,
        rounds: partnerCount,
        randomPartners,
        clusteredPartners,
        randomStats: summarize(randomPartners),
        clusteredStats: summarize(clusteredPartners)
    };
}

export function generateBondingPoints(userProfile, partner) {
    const diffs = DIMENSIONS.map((d) => ({
        dim: d,
        userVal: userProfile[d.id],
        partnerVal: partner.profile[d.id],
        diff: Math.abs(userProfile[d.id] - partner.profile[d.id]),
        avg: (userProfile[d.id] + partner.profile[d.id]) / 2
    })).sort((a, b) => a.diff - b.diff);

    const top3 = diffs.slice(0, 3);
    const pointMap = {
        pace: (avg) => avg >= 50
            ? "You both like weekends with momentum—ask what neighborhood walk, market, or trail they'd recommend first."
            : "You both fiercely protect unhurried weekend mornings—compare ideal slow-coffee rituals or Sunday reset playlists.",
        depth: (avg) => avg >= 50
            ? "You both love skipping surface small talk—ask what recent rabbit hole or surprising perspective changed their mind lately."
            : "You both click fastest through playful banter—trade your funniest DC neighborhood story or mild hot take.",
        battery: (avg) => avg >= 50
            ? "You both get energized by lively rooms—ask about their favorite group hang, trivia spot, or patio in DC."
            : "You both prefer cozy, hear-each-other spaces—swap your favorite quiet bar corner or neighborhood café.",
        planning: (avg) => avg >= 50
            ? "You both appreciate a thoughtful game plan—compare your go-to saved restaurant list or best-planned weekend trip."
            : "You both enjoy leaving room for spontaneous detours—ask about the best unplanned night they've stumbled into recently.",
        play: (avg) => avg >= 50
            ? "You both gravitate toward offbeat experiences—ask what quirky hobby, class, or weird event is next on their list."
            : "You both value timeless neighborhood classics—trade your undisputed #1 comfort-food spot in the District."
    };

    return top3.map((item) => pointMap[item.dim.id](item.avg));
}

export function suggestDcDateSpot(userProfile, partner) {
    const closest = DIMENSIONS.map((d) => ({
        id: d.id,
        diff: Math.abs(userProfile[d.id] - partner.profile[d.id]),
        avg: (userProfile[d.id] + partner.profile[d.id]) / 2
    })).sort((a, b) => a.diff - b.diff)[0];

    const key = `${closest.id}_${closest.avg >= 50 ? "high" : "low"}`;
    return DC_DATE_SPOTS[key] || DC_DATE_SPOTS.depth_high;
}

export function simulateMorningReveal(userProfile, clusteredPartners, votes) {
    const sparks = [];
    const friends = [];
    clusteredPartners.forEach((p) => {
        const myVote = votes[p.id];
        if (!myVote || myVote === "pass") return;
        // Deterministic realistic mutual probability weighted by actual compatibility
        const hash = p.id.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
        const mutualSpark = p.scoreWithUser >= 80 || (hash % 3 !== 0);
        const mutualFriend = p.scoreWithUser >= 72 || (hash % 2 === 0);

        if (myVote === "spark" && mutualSpark) {
            sparks.push({
                partner: p,
                dateIdea: suggestDcDateSpot(userProfile, p)
            });
        } else if (myVote === "friend" && mutualFriend) {
            friends.push({
                partner: p,
                groupIdea: "Thursday patio trivia or a Saturday morning coffee walk with 2 other mutual Friend overlaps."
            });
        }
    });
    return { sparks, friends };
}
