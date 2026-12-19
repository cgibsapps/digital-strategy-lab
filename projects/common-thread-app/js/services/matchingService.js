import { VIBE_QUESTIONS, DC_LOCALS_POOL, DC_DATE_NUDGES } from "../data/appData.js";

const DIMS = ["pace", "depth", "battery", "planning", "play"];

export function scoreProfile(answers) {
    const raw = { pace: 0, depth: 0, battery: 0, planning: 0, play: 0 };
    const maxAbs = { pace: 0, depth: 0, battery: 0, planning: 0, play: 0 };

    VIBE_QUESTIONS.forEach((q) => {
        Object.keys(q.options[0].weights).forEach((k) => {
            maxAbs[k] += Math.max(...q.options.map((o) => Math.abs(o.weights[k] || 0)));
        });
        const picked = q.options.find((o) => o.id === answers[q.id]);
        if (picked) {
            Object.entries(picked.weights).forEach(([k, v]) => { raw[k] += v; });
        }
    });

    const out = {};
    DIMS.forEach((d) => {
        const cap = maxAbs[d] || 2;
        out[d] = Math.round(((raw[d] + cap) / (2 * cap)) * 100);
    });
    return out;
}

export function pairScore(a, b) {
    let diff = 0;
    DIMS.forEach((d) => { diff += Math.abs((a[d] ?? 50) - (b[d] ?? 50)); });
    return Math.round(Math.max(58, Math.min(97, 100 - (diff / DIMS.length) * 0.85)));
}

export function getClusteredPool(userProfile, poolSize = 16) {
    const count = poolSize === 24 ? 12 : 8;
    return DC_LOCALS_POOL
        .map((p) => ({ ...p, hiddenScore: pairScore(userProfile, p.profile) }))
        .sort((a, b) => b.hiddenScore - a.hiddenScore)
        .slice(0, count);
}

export function getBondingPoints(userProfile, partner) {
    const ranked = DIMS.map((d) => ({
        dim: d,
        diff: Math.abs((userProfile[d] ?? 50) - (partner.profile[d] ?? 50)),
        avg: ((userProfile[d] ?? 50) + (partner.profile[d] ?? 50)) / 2
    })).sort((x, y) => x.diff - y.diff).slice(0, 3);

    const templates = {
        pace: (v) => v >= 50
            ? "You both like weekends with momentum—ask what DC walk, market, or trail they swear by."
            : "You both guard slow weekend mornings—swap your ideal unhurried coffee ritual.",
        depth: (v) => v >= 50
            ? "You both skip surface small talk fast—ask what recent rabbit hole or surprising book hooked them."
            : "You both click over quick wit—trade your funniest DC neighborhood story.",
        battery: (v) => v >= 50
            ? "You both come alive in lively neighborhood spots—compare favorite patios or trivia nights."
            : "You both love hear-each-other cozy corners—swap your #1 low-key bar or cafe in DC.",
        planning: (v) => v >= 50
            ? "You both appreciate a good game plan—compare your saved DC restaurant wishlists."
            : "You both love lucky spontaneous detours—ask about the best unplanned night they stumbled into.",
        play: (v) => v >= 50
            ? "You both lean into offbeat experiences—ask what quirky class or weird side quest is next."
            : "You both love timeless local classics—trade your undisputed #1 comfort meal in the District."
    };

    return ranked.map((r) => templates[r.dim](r.avg));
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
        // High-compatibility pool means strong realistic mutual overlap
        const isMutual = p.hiddenScore >= 76 || idx % 2 === 0;
        if (v === "spark" && isMutual) {
            sparks.push({ partner: p, dateSpot: getTailoredDateSpot(userProfile, p) });
        } else if (v === "friend" && isMutual) {
            friends.push({ partner: p });
        }
    });
    return { sparks, friends };
}
