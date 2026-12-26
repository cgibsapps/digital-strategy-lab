/**
 * The Analog Button — Zero-Repeat Deck & Weighted Hamming Distance Matcher
 * Unpacks compact 21-char vectors, tracks seen IDs in localStorage,
 * shuffles via Fisher-Yates, and relaxes gracefully when strict filters hit 0 exact matches.
 */
import { QUALIFIERS } from "../data/qualifiers.js";

const SEEN_STORAGE_KEY = "cgibsonlab_analog_seen_v1";

export function unpackTupleCatalog(tuples) {
  return tuples.map(([id, title, prompt, durationMins, markers, category]) => ({
    id,
    title,
    prompt,
    durationMins,
    markers,
    category,
    source: "curated",
    author: "cgibsonlab"
  }));
}

export function loadSeenIds() {
  try {
    const raw = localStorage.getItem(SEEN_STORAGE_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function saveSeenIds(seenSet) {
  try {
    localStorage.setItem(SEEN_STORAGE_KEY, JSON.stringify([...seenSet]));
  } catch {
    // Ignore quota errors in restricted browsing modes
  }
}

export function clearSeenIds() {
  try {
    localStorage.removeItem(SEEN_STORAGE_KEY);
  } catch {
    // Ignore
  }
  return new Set();
}

/**
 * Unbiased Fisher-Yates in-place shuffle on a cloned array.
 */
export function fisherYatesShuffle(list) {
  const arr = list.slice();
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

/**
 * Evaluates a single activity against activeFilters (map of qualifierIndex -> choiceString).
 * Wildcard '*' in the activity's 21-char vector matches any selected value.
 */
export function scoreActivity(activity, activeFilters) {
  const entries = Object.entries(activeFilters);
  if (!entries.length) {
    return { exact: true, matchedCount: 0, totalActive: 0, penalty: 0, flexed: [] };
  }

  const vec = activity.markers || "";
  let matchedCount = 0;
  let penalty = 0;
  const flexed = [];

  for (const [idxStr, wantedVal] of entries) {
    const idx = Number(idxStr);
    const actualChar = vec[idx];
    if (actualChar === "*" || actualChar === String(wantedVal)) {
      matchedCount++;
    } else {
      const q = QUALIFIERS[idx];
      penalty += q ? q.weight : 1.0;
      flexed.push({
        idx,
        label: q.label,
        wanted: q.choices[Number(wantedVal)],
        actual: actualChar !== undefined && q.choices[Number(actualChar)] ? q.choices[Number(actualChar)] : "Flexible"
      });
    }
  }

  return {
    exact: flexed.length === 0,
    matchedCount,
    totalActive: entries.length,
    penalty,
    flexed
  };
}

/**
 * Filters the combined pool (curated + user-created) against activeFilters & seenIds.
 * Returns exact match counts and nearest-match candidates so no filter combo hits a dead end.
 */
export function analyzePool(allActivities, activeFilters, seenIds) {
  const unseen = allActivities.filter(a => !seenIds.has(a.id));
  const activeCount = Object.keys(activeFilters).length;

  let exactUnseen = [];
  let exactTotal = 0;
  const scoredUnseen = [];

  for (const act of allActivities) {
    const s = scoreActivity(act, activeFilters);
    if (s.exact) exactTotal++;
    if (!seenIds.has(act.id)) {
      if (s.exact) exactUnseen.push({ activity: act, score: s });
      scoredUnseen.push({ activity: act, score: s });
    }
  }

  // Sort nearest candidates by lowest weighted penalty, then highest matchedCount
  let nearestPool = [];
  if (!exactUnseen.length && scoredUnseen.length) {
    scoredUnseen.sort((a, b) => {
      if (a.score.penalty !== b.score.penalty) return a.score.penalty - b.score.penalty;
      return b.score.matchedCount - a.score.matchedCount;
    });
    const bestPenalty = scoredUnseen[0].score.penalty;
    // Group top tier within a tiny tie margin so shuffling still feels fresh
    nearestPool = scoredUnseen.filter(x => x.score.penalty <= bestPenalty + 0.5).slice(0, 25);
  }

  return {
    totalCatalog: allActivities.length,
    totalUnseen: unseen.length,
    activeFilterCount: activeCount,
    exactTotal,
    exactUnseenCount: exactUnseen.length,
    exactUnseen,
    nearestPool
  };
}

/**
 * Deals one unseen card (exact match first; weighted nearest match if exact slice is empty).
 */
export function dealNextActivity(allActivities, activeFilters, seenIds) {
  const analysis = analyzePool(allActivities, activeFilters, seenIds);

  if (analysis.exactUnseen.length > 0) {
    const picked = fisherYatesShuffle(analysis.exactUnseen)[0];
    return {
      status: "exact",
      activity: picked.activity,
      score: picked.score,
      remainingInSlice: analysis.exactUnseen.length - 1,
      analysis
    };
  }

  if (analysis.nearestPool.length > 0) {
    const picked = fisherYatesShuffle(analysis.nearestPool)[0];
    return {
      status: "nearest",
      activity: picked.activity,
      score: picked.score,
      remainingInSlice: 0,
      analysis
    };
  }

  return {
    status: "exhausted",
    activity: null,
    score: null,
    remainingInSlice: 0,
    analysis
  };
}

/**
 * Human-readable list of a card's 21 qualifier tags (Core 5 + highlighted extras).
 */
export function describeMarkers(markers21) {
  return QUALIFIERS.map(q => {
    const ch = markers21[q.idx];
    const value = ch === "*" ? "Flexible (Either)" : (q.choices[Number(ch)] || "Flexible");
    return {
      idx: q.idx,
      group: q.group,
      label: q.label,
      value,
      isWildcard: ch === "*"
    };
  });
}
