import { VIBE_QUESTIONS, DC_LOCALS_POOL, DC_DATE_NUDGES, ART_PAINTINGS } from "../data/appData.js";

const DIMS = ["pace", "depth", "battery", "planning", "play"];

export function extractUserTraits(answers) {
    const traits = {};
    VIBE_QUESTIONS.forEach((q) => {
        const picked = q.options.find((o) => o.id === answers[q.id]);
        if (picked && picked.tag) {
            traits[q.dim] = picked.tag;
        }
    });
    return traits;
}

export function scoreProfile(answers) {
    const raw = { pace: 0, depth: 0, battery: 0, planning: 0, play: 0 };
    const maxAbs = { pace: 0, depth: 0, battery: 0, planning: 0, play: 0 };

    VIBE_QUESTIONS.forEach((q) => {
        const allKeys = new Set();
        q.options.forEach((o) => Object.keys(o.weights || {}).forEach((k) => allKeys.add(k)));
        allKeys.forEach((k) => {
            maxAbs[k] += Math.max(...q.options.map((o) => Math.abs((o.weights && o.weights[k]) || 0)));
        });

        const picked = q.options.find((o) => o.id === answers[q.id]);
        if (picked && picked.weights) {
            Object.entries(picked.weights).forEach(([k, v]) => {
                raw[k] += v;
            });
        }
    });

    const out = {};
    DIMS.forEach((d) => {
        const cap = maxAbs[d] || 2;
        out[d] = Math.round(((raw[d] + cap) / (2 * cap)) * 100);
    });
    return out;
}

export function pairScore(userProfile, userTraits, partner) {
    let diff = 0;
    DIMS.forEach((d) => {
        diff += Math.abs((userProfile[d] ?? 50) - (partner.profile[d] ?? 50));
    });
    let base = 100 - (diff / DIMS.length) * 0.85;

    // Bonus / alignment adjustments from real life-values & interest answers
    const pt = partner.traits || {};
    if (userTraits.kids && pt.kids) {
        if (userTraits.kids === pt.kids) base += 6;
        else if (userTraits.kids === "open" || pt.kids === "open") base += 2;
        else base -= 8; // Strong divergence on kids vs. childfree
    }
    if (userTraits.politics && pt.politics && userTraits.politics === pt.politics) base += 3;
    if (userTraits.outdoors && pt.outdoors && userTraits.outdoors === pt.outdoors) base += 3;
    if (userTraits.sports && pt.sports && userTraits.sports === pt.sports) base += 3;
    if (userTraits.music && pt.music && userTraits.music === pt.music) base += 3;
    if (userTraits.art && pt.art && userTraits.art === pt.art) base += 4;
    if (userTraits.partnerStyle && pt.partnerStyle && userTraits.partnerStyle === pt.partnerStyle) base += 2;

    return Math.round(Math.max(58, Math.min(98, base)));
}

export function getClusteredPool(userProfile, poolSize = 16, answers = {}) {
    const count = poolSize === 24 ? 12 : 8;
    const userTraits = extractUserTraits(answers);
    return DC_LOCALS_POOL
        .map((p) => ({ ...p, hiddenScore: pairScore(userProfile, userTraits, p) }))
        .sort((a, b) => b.hiddenScore - a.hiddenScore)
        .slice(0, count);
}

export function getBondingPoints(userProfile, partner, answers = {}) {
    const userTraits = extractUserTraits(answers);
    const pt = partner.traits || {};
    const specific = [];

    // 1. Visual Art Painting match
    if (userTraits.art && pt.art === userTraits.art && ART_PAINTINGS[userTraits.art]) {
        specific.push(`You both picked "${ART_PAINTINGS[userTraits.art].title}" in the painting question. Ask what jumped out to them first.`);
    }

    // 2. Outdoors & Nature overlap
    if (userTraits.outdoors && pt.outdoors === userTraits.outdoors) {
        if (userTraits.outdoors === "outdoors") {
            specific.push("You both love getting outside for trails, water, or park cleanups. Ask for their favorite trail or getaway near DC.");
        } else {
            specific.push("You both lean toward cozy indoor weekends like museums, bakeries, and hosting dinner. Swap your go-to rainy-day spot.");
        }
    }

    // 3. Sports overlap
    if (userTraits.sports && pt.sports === userTraits.sports) {
        if (userTraits.sports === "diehard") {
            specific.push("You're both locked in on Sunday game days. Find out which team they actually suffer for and their favorite watch spot.");
        } else if (userTraits.sports === "social") {
            specific.push("You're both in it for stadium snacks and good energy over memorizing stats. Ask about the best live game they've been to.");
        } else {
            specific.push("Neither of you cares much about Sunday sports. Swap what you'd rather do instead, from live shows to bookstores.");
        }
    }

    // 4. Music overlap
    if (userTraits.music && pt.music === userTraits.music) {
        if (userTraits.music === "indie") {
            specific.push("You both love digging for indie, alt-R&B, or vinyl gems before they blow up. Trade a recent artist discovery.");
        } else if (userTraits.music === "hype") {
            specific.push("You both want sing-along throwbacks and high-energy playlists on the aux. Ask for their go-to Friday night track.");
        } else {
            specific.push("You both lean toward warm acoustic sets, jazz, or great podcasts over loud clubs. Ask what they've been listening to lately.");
        }
    }

    // 5. Politics / Civic vibe overlap
    if (userTraits.politics && pt.politics === userTraits.politics) {
        if (userTraits.politics === "engaged") {
            specific.push("You both actually enjoy following civic issues and trading sharp takes. Ask what local story has had their attention lately.");
        } else {
            specific.push("You both prefer keeping dinner talk off Capitol Hill news. Relief! Swap the last non-work rabbit hole you fell down.");
        }
    }

    // 6. Work life overlap
    if (userTraits.workStyle && pt.workStyle === userTraits.workStyle) {
        if (userTraits.workStyle === "mission") {
            specific.push("You both care deeply about your work and love trading ideas, without turning tonight into a networking happy hour.");
        } else {
            specific.push("You both love closing the laptop at 5 PM and letting life outside work take center stage. Ask what's been fun off the clock.");
        }
    }

    // Fallback to top-dimension overlap so we ALWAYS return 3 crisp, natural points
    const ranked = DIMS.map((d) => ({
        dim: d,
        diff: Math.abs((userProfile[d] ?? 50) - (partner.profile[d] ?? 50)),
        avg: ((userProfile[d] ?? 50) + (partner.profile[d] ?? 50)) / 2
    })).sort((x, y) => x.diff - y.diff);

    const templates = {
        pace: (v) => v >= 50
            ? "You both like weekends with momentum. Ask what neighborhood walk, market, or trail they swear by."
            : "You both guard slow weekend mornings. Swap your ideal unhurried coffee ritual.",
        depth: (v) => v >= 50
            ? "You both skip surface small talk fast. Ask what recent rabbit hole or book hooked them."
            : "You both click over quick wit. Trade your funniest DC neighborhood story.",
        battery: (v) => v >= 50
            ? "You both come alive in lively neighborhood spots. Compare favorite patios or trivia nights."
            : "You both love hear-each-other cozy corners. Swap your #1 low-key bar or cafe in DC.",
        planning: (v) => v >= 50
            ? "You both appreciate a good game plan. Compare your saved DC restaurant wishlists."
            : "You both love lucky spontaneous detours. Ask about the best unplanned night they stumbled into.",
        play: (v) => v >= 50
            ? "You both lean into offbeat plans. Ask what quirky class or weird side quest is next."
            : "You both love neighborhood classics. Trade your #1 comfort meal in the District."
    };

    const points = [...specific];
    for (const item of ranked) {
        if (points.length >= 3) break;
        points.push(templates[item.dim](item.avg));
    }

    return points.slice(0, 3);
}

export function getTailoredDateSpot(userProfile, partner) {
    const top = DIMS.map((d) => ({
        dim: d,
        diff: Math.abs((userProfile[d] ?? 50) - (partner.profile[d] ?? 50)),
        avg: ((userProfile[d] ?? 50) + (partner.profile[d] ?? 50)) / 2
    })).sort((x, y) => x.diff - y.diff)[0];

    return DC_DATE_NUDGES[`${top.dim}_${top.avg >= 50 ? "high" : "low"}`] || DC_DATE_NUDGES.depth_high;
}

export function computeReveal(userProfile, pool, votes) {
    const sparks = [];
    const friends = [];
    pool.forEach((p, idx) => {
        const v = votes[p.id];
        if (!v || v === "pass") return;
        const isMutual = p.hiddenScore >= 76 || idx % 2 === 0;
        if (v === "spark" && isMutual) {
            sparks.push({ partner: p, dateSpot: getTailoredDateSpot(userProfile, p) });
        } else if (v === "friend" && isMutual) {
            friends.push({ partner: p });
        }
    });
    return { sparks, friends };
}
