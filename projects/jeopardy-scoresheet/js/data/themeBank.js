/**
 * Preloaded 30 Theme Trivia Bank (594 Hidden Categories, 5,940 Verified Clues)
 * Lazy loads individual theme JSON shards on demand from /projects/jeopardy-scoresheet/data/clues/
 * and tracks dealt categories in sessionStorage so new games during the same session never repeat them.
 */

import { getRandomFinalJeopardy } from './fallbackClues.js';

export const SESSION_USED_CATS_KEY = 'cgibsonlab_jeopardy_session_used_cats_v1';
export const SESSION_USED_CLUES_KEY = 'cgibsonlab_jeopardy_session_used_clues_v1';

export const DIFFICULTY_TIERS = ['easy', 'medium', 'hard', 'very hard'];

export const DIFFICULTY_LABELS = {
    mixed: 'Balanced Mix',
    easy: 'Easy',
    medium: 'Medium',
    hard: 'Hard',
    'very hard': 'Very Hard'
};

export const THEME_MANIFEST = [
    {
        "themeId": "theme-01",
        "number": 1,
        "name": "History, Power & Civics",
        "description": "Timelines, treaties, and courts alongside cabinet oddities, scandals, and bizarre laws.",
        "shardFile": "theme-01-history-power-civics.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-02",
        "number": 2,
        "name": "Screen & Stage",
        "description": "Actors, directors, and theater staples mixed with casting mishaps, props, and backstage lore.",
        "shardFile": "theme-02-screen-and-stage.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-03",
        "number": 3,
        "name": "Sound, Mic & Groove",
        "description": "Genres, charts, and legends paired with Lil rappers, one hit wonders, and misheard lyrics.",
        "shardFile": "theme-03-sound-mic-and-groove.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-04",
        "number": 4,
        "name": "World Map & Local Lore",
        "description": "Bodies of water, capitals, and borders alongside odd town names and roadside giants.",
        "shardFile": "theme-04-world-map-and-local-lore.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-05",
        "number": 5,
        "name": "Kitchen, Pantry & Pour",
        "description": "Sodas, cheeses, and sauces mixed with discontinued cereals, state fair fryers, and food lore.",
        "shardFile": "theme-05-kitchen-pantry-and-pour.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-06",
        "number": 6,
        "name": "Science, Sky & Stuff",
        "description": "Elements, space, and biology alongside lab mishaps, dream discoveries, and paradoxes.",
        "shardFile": "theme-06-science-sky-and-stuff.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-07",
        "number": 7,
        "name": "Play, Courts & Odds",
        "description": "Leagues, tournaments, and records mixed with mascots, superstitions, and rule oddities.",
        "shardFile": "theme-07-play-courts-and-odds.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-08",
        "number": 8,
        "name": "Pages, Quotes & Grammar",
        "description": "Authors, grammar, and classic lines paired with writer feuds, typos, and rejected hits.",
        "shardFile": "theme-08-pages-quotes-and-grammar.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-09",
        "number": 9,
        "name": "Wordplay & Brainteasers",
        "description": "Palindromes, roots, and puzzles mixed with 2014 slang, vanity plates, and word traps.",
        "shardFile": "theme-09-wordplay-and-brainteasers.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-10",
        "number": 10,
        "name": "Names, Labels & Identities",
        "description": "Mononyms, pen names, and royal houses alongside famous Christians and band misspellings.",
        "shardFile": "theme-10-names-labels-and-identities.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-11",
        "number": 11,
        "name": "Living Room & Everyday Life",
        "description": "Appliances, furniture, and home design mixed with junk drawers and thermostat wars.",
        "shardFile": "theme-11-living-room-and-everyday-life.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-12",
        "number": 12,
        "name": "Wildcards & Grab Bag",
        "description": "Records, shipwrecks, and time zones paired with elected animals and wild coincidences.",
        "shardFile": "theme-12-wildcards-and-grab-bag.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-13",
        "number": 13,
        "name": "Money, Markets & Fine Print",
        "description": "Currencies, central banks, and markets alongside tax write offs, scams, and loopholes.",
        "shardFile": "theme-13-money-markets-and-fine-print.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-14",
        "number": 14,
        "name": "Pixels, Consoles & Speedruns",
        "description": "Classic consoles, arcades, and speedruns mixed with boss tears and glitch lore.",
        "shardFile": "theme-14-pixels-consoles-and-speedruns.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-15",
        "number": 15,
        "name": "Web, Apps & Algorithms",
        "description": "Protocols, browsers, and cloud basics paired with dead apps and early internet chaos.",
        "shardFile": "theme-15-web-apps-and-algorithms.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-16",
        "number": 16,
        "name": "Fashion, Threads & Closets",
        "description": "Couture, denim, and textiles mixed with terrible trends, shoe hazards, and runway stunts.",
        "shardFile": "theme-16-fashion-threads-and-closets.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-17",
        "number": 17,
        "name": "Wheels, Rails & Runways",
        "description": "Muscle cars, jets, and rail lines paired with leaf delays, airline fees, and odd concepts.",
        "shardFile": "theme-17-wheels-rails-and-runways.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-18",
        "number": 18,
        "name": "Claws, Paws & Wild Things",
        "description": "Apex predators, marine mammals, and insects mixed with zoo escapes and thieving birds.",
        "shardFile": "theme-18-claws-paws-and-wild-things.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-19",
        "number": 19,
        "name": "Bones, Brains & Wellness",
        "description": "Anatomy, vaccines, and brain lobes paired with forgotten organs, reflexes, and humors.",
        "shardFile": "theme-19-bones-brains-and-wellness.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-20",
        "number": 20,
        "name": "Beliefs, Myths & Rituals",
        "description": "Olympians, sacred texts, and world myths mixed with patron saints and cheese rolling.",
        "shardFile": "theme-20-beliefs-myths-and-rituals.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-21",
        "number": 21,
        "name": "Canvas, Marble & Museums",
        "description": "Renaissance icons, museums, and movements paired with art heists and master forgers.",
        "shardFile": "theme-21-canvas-marble-and-museums.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-22",
        "number": 22,
        "name": "Blueprints, Bridges & Skylines",
        "description": "Skyscrapers, bridges, and architecture styles mixed with spite houses and leaning towers.",
        "shardFile": "theme-22-blueprints-bridges-and-skylines.json",
        "categoryCount": 19,
        "clueCount": 190,
        "difficultyCounts": {
            "easy": 5,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 9
        }
    },
    {
        "themeId": "theme-23",
        "number": 23,
        "name": "Time, Calendars & Eras",
        "description": "Calendars, eras, and horology paired with skipped days, Y2K panic, and ghost dates.",
        "shardFile": "theme-23-time-calendars-and-eras.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-24",
        "number": 24,
        "name": "Numbers, Shapes & Probability",
        "description": "Geometry, primes, and game theory mixed with probability paradoxes and casino math.",
        "shardFile": "theme-24-numbers-shapes-and-probability.json",
        "categoryCount": 17,
        "clueCount": 170,
        "difficultyCounts": {
            "easy": 4,
            "medium": 6,
            "hard": 4,
            "very hard": 3
        },
        "styleCounts": {
            "classic": 9,
            "wildcard": 8
        }
    },
    {
        "themeId": "theme-25",
        "number": 25,
        "name": "Crime, Heists & Courtrooms",
        "description": "Landmark cases, forensics, and trials paired with goofy getaway blunders and defenses.",
        "shardFile": "theme-25-crime-heists-and-courtrooms.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-26",
        "number": 26,
        "name": "Spies, Secrets & Codes",
        "description": "Ciphers, codebreakers, and Cold War agencies mixed with covert gadgets and spy slips.",
        "shardFile": "theme-26-spies-secrets-and-codes.json",
        "categoryCount": 18,
        "clueCount": 180,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 3,
            "very hard": 3
        },
        "styleCounts": {
            "classic": 9,
            "wildcard": 9
        }
    },
    {
        "themeId": "theme-27",
        "number": 27,
        "name": "Weather, Storms & Seasons",
        "description": "Hurricanes, clouds, and jet streams paired with frog rains, giant hail, and groundhogs.",
        "shardFile": "theme-27-weather-storms-and-seasons.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-28",
        "number": 28,
        "name": "Gardens, Dirt & Botany",
        "description": "Photosynthesis, soil, and forests mixed with corpse flowers, giant pumpkins, and kudzu.",
        "shardFile": "theme-28-gardens-dirt-and-botany.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-29",
        "number": 29,
        "name": "Space, Stars & Sci-Fi Realities",
        "description": "Apollo missions, telescopes, and black holes paired with zero gravity crumbs and space lore.",
        "shardFile": "theme-29-space-stars-and-sci-fi-realities.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    },
    {
        "themeId": "theme-30",
        "number": 30,
        "name": "Oceans, Coasts & Deep Blue",
        "description": "Oceans, reefs, and deep trenches mixed with rogue waves, ghost ships, and abyssal fish.",
        "shardFile": "theme-30-oceans-coasts-and-deep-blue.json",
        "categoryCount": 20,
        "clueCount": 200,
        "difficultyCounts": {
            "easy": 6,
            "medium": 6,
            "hard": 4,
            "very hard": 4
        },
        "styleCounts": {
            "classic": 10,
            "wildcard": 10
        }
    }
];

export const BANK_TOTALS = {
    themeCount: 30,
    categoryCount: 594,
    clueCount: 5940
};

const shardCache = new Map();

function shuffleArray(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

/* ============================================================================
   SESSION HISTORY (NO REPEAT CATEGORIES DURING A SESSION)
   ============================================================================ */
export function getSessionUsedCategoryIds() {
    try {
        const raw = sessionStorage.getItem(SESSION_USED_CATS_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(arr) ? arr : []);
    } catch {
        return new Set();
    }
}

function saveSessionUsedCategoryIds(idSet) {
    try {
        sessionStorage.setItem(SESSION_USED_CATS_KEY, JSON.stringify([...idSet]));
    } catch {
        // Ignore storage restrictions
    }
}

export function getSessionUsedClueKeys() {
    try {
        const raw = sessionStorage.getItem(SESSION_USED_CLUES_KEY);
        const arr = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(arr) ? arr : []);
    } catch {
        return new Set();
    }
}

function saveSessionUsedClueKeys(keySet) {
    try {
        sessionStorage.setItem(SESSION_USED_CLUES_KEY, JSON.stringify([...keySet]));
    } catch {
        // Ignore storage restrictions
    }
}

export function markSessionUsed(categoryIds = [], clueKeys = []) {
    const catSet = getSessionUsedCategoryIds();
    categoryIds.forEach(id => { if (id) catSet.add(id); });
    saveSessionUsedCategoryIds(catSet);

    if (clueKeys.length) {
        const clueSet = getSessionUsedClueKeys();
        clueKeys.forEach(k => { if (k) clueSet.add(k); });
        saveSessionUsedClueKeys(clueSet);
    }
}

export function resetSessionHistory() {
    try {
        sessionStorage.removeItem(SESSION_USED_CATS_KEY);
        sessionStorage.removeItem(SESSION_USED_CLUES_KEY);
    } catch {
        // Ignore storage errors
    }
}

export function getThemeUsedCount(themeId, usedSet = getSessionUsedCategoryIds()) {
    const num = Number(String(themeId || '').split('-')[1]);
    if (!Number.isFinite(num)) return 0;
    const prefix = `t${String(num).padStart(2, '0')}-`;
    let count = 0;
    for (const id of usedSet) {
        if (String(id).startsWith(prefix)) count++;
    }
    return count;
}

/* ============================================================================
   QUICK THEME PRESETS (NEVER REVEALS INDIVIDUAL CATEGORIES)
   ============================================================================ */
export function getPresetThemeIds(mode = 'random6') {
    const allIds = THEME_MANIFEST.map(t => t.themeId);
    if (mode === 'all30') return [...allIds];
    if (mode === 'pop') {
        return ['theme-02', 'theme-03', 'theme-05', 'theme-07', 'theme-09', 'theme-10', 'theme-11', 'theme-14', 'theme-16'];
    }
    if (mode === 'world') {
        return ['theme-01', 'theme-04', 'theme-06', 'theme-18', 'theme-22', 'theme-27', 'theme-28', 'theme-29', 'theme-30'];
    }
    if (mode === 'brainy') {
        return ['theme-01', 'theme-06', 'theme-08', 'theme-13', 'theme-15', 'theme-19', 'theme-21', 'theme-23', 'theme-24', 'theme-26'];
    }
    if (mode === 'random6') {
        return shuffleArray(allIds).slice(0, 6);
    }
    return shuffleArray(allIds).slice(0, 8);
}

/**
 * Estimates available fresh (unplayed this session) hidden categories for the
 * currently selected themes and difficulty settings, without revealing category names.
 */
export function estimatePoolSummary(selectedThemeIds, globalDifficulty = 'mixed', themeOverrides = {}, boardVibe = 'all') {
    const usedSet = getSessionUsedCategoryIds();
    const chosen = THEME_MANIFEST.filter(t => selectedThemeIds.includes(t.themeId));
    let totalInThemes = 0;
    let freshInThemes = 0;
    let exactDiffTotal = 0;

    for (const theme of chosen) {
        const usedHere = getThemeUsedCount(theme.themeId, usedSet);
        const freshHere = Math.max(0, theme.categoryCount - usedHere);
        totalInThemes += theme.categoryCount;
        freshInThemes += freshHere;

        const targetDiff = themeOverrides[theme.themeId] || globalDifficulty;
        const styleFactor = boardVibe === 'all' ? 1 : 0.5;
        if (targetDiff === 'mixed') {
            exactDiffTotal += Math.round(freshHere * styleFactor);
        } else {
            const tierShare = (theme.difficultyCounts?.[targetDiff] || 0) / Math.max(1, theme.categoryCount);
            exactDiffTotal += Math.round(freshHere * tierShare * styleFactor);
        }
    }

    return {
        selectedThemeCount: chosen.length,
        totalInThemes,
        freshInThemes,
        estimatedExactMatch: exactDiffTotal,
        sessionUsedTotal: usedSet.size
    };
}

/* ============================================================================
   LAZY SHARD LOADER
   ============================================================================ */
export async function loadThemeShard(themeId) {
    if (shardCache.has(themeId)) return shardCache.get(themeId);
    const meta = THEME_MANIFEST.find(t => t.themeId === themeId);
    if (!meta) throw new Error(`Unknown theme: ${themeId}`);

    const url = `/projects/jeopardy-scoresheet/data/clues/${meta.shardFile}`;
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) {
        throw new Error(`Could not load trivia shard for ${meta.name} (HTTP ${res.status}).`);
    }
    const data = await res.json();
    shardCache.set(themeId, data);
    return data;
}

/* ============================================================================
   BOARD DEALER (RANDOM HIDDEN CATEGORIES + DIFFICULTY MATCHING + NO REPEATS)
   ============================================================================ */
function difficultyDistance(catDiff, targetDiff) {
    if (targetDiff === 'mixed') return 0;
    const a = DIFFICULTY_TIERS.indexOf(catDiff);
    const b = DIFFICULTY_TIERS.indexOf(targetDiff);
    if (a === -1 || b === -1) return 2;
    return Math.abs(a - b);
}

function drawFiveClues(cat, usedClueKeys) {
    const allClues = Array.isArray(cat.clues) ? cat.clues : [];
    const fresh = [];
    const seen = [];
    allClues.forEach((item, idx) => {
        const key = `${cat.id}:${idx}`;
        const entry = { question: item.q, answer: item.a, clueKey: key };
        if (usedClueKeys.has(key)) seen.push(entry);
        else fresh.push(entry);
    });
    const pool = [...shuffleArray(fresh), ...shuffleArray(seen)];
    return pool.slice(0, 5);
}

/**
 * Picks items evenly across themes using randomized round robin so one theme
 * does not monopolize all 12 slots when several themes are selected.
 */
function pickBalancedAcrossThemes(candidates, needed) {
    if (candidates.length <= needed) return shuffleArray(candidates);
    const byTheme = new Map();
    for (const item of shuffleArray(candidates)) {
        if (!byTheme.has(item.themeId)) byTheme.set(item.themeId, []);
        byTheme.get(item.themeId).push(item);
    }
    const themeOrder = shuffleArray([...byTheme.keys()]);
    const picked = [];
    let progress = true;
    while (picked.length < needed && progress) {
        progress = false;
        for (const tid of themeOrder) {
            const bucket = byTheme.get(tid);
            if (bucket && bucket.length > 0 && picked.length < needed) {
                picked.push(bucket.pop());
                progress = true;
            }
        }
    }
    return picked;
}

export async function dealBoardFromBank({
    selectedThemeIds = [],
    globalDifficulty = 'mixed',
    themeDifficultyOverrides = {},
    boardVibe = 'all'
}) {
    const themeIds = selectedThemeIds.length ? [...selectedThemeIds] : getPresetThemeIds('random6');
    const shards = await Promise.all(themeIds.map(id => loadThemeShard(id)));

    const usedCatIds = getSessionUsedCategoryIds();
    const usedClueKeys = getSessionUsedClueKeys();

    // Build annotated category pool from selected themes
    const allSelectedCats = [];
    for (const shard of shards) {
        const desired = themeDifficultyOverrides[shard.themeId] || globalDifficulty;
        for (const cat of shard.categories || []) {
            allSelectedCats.push({
                ...cat,
                themeId: shard.themeId,
                themeName: shard.themeName,
                desiredDifficulty: desired,
                dist: difficultyDistance(cat.difficulty, desired),
                vibeMatch: boardVibe === 'all' || cat.style === boardVibe,
                alreadyUsed: usedCatIds.has(cat.id)
            });
        }
    }

    const picked = [];
    const pickedIds = new Set();
    let widenedDifficulty = false;
    let recycledSession = false;

    const addFromBucket = (predicate, markWidened = false, markRecycled = false) => {
        if (picked.length >= 12) return;
        const pool = allSelectedCats.filter(c => !pickedIds.has(c.id) && predicate(c));
        if (!pool.length) return;
        const need = 12 - picked.length;
        const chosen = pickBalancedAcrossThemes(pool, need);
        for (const c of chosen) {
            picked.push(c);
            pickedIds.add(c.id);
        }
        if (chosen.length > 0 && markWidened) widenedDifficulty = true;
        if (chosen.length > 0 && markRecycled) recycledSession = true;
    };

    // Pass 1: Unused this session, exact desired difficulty, matching vibe
    if (globalDifficulty === 'mixed' && Object.keys(themeDifficultyOverrides).length === 0) {
        // Balanced Mix: aim for a realistic classic progression across all 4 tiers
        const freshVibe = allSelectedCats.filter(c => !c.alreadyUsed && c.vibeMatch);
        const targetQuota = [
            ['easy', 3],
            ['medium', 4],
            ['hard', 3],
            ['very hard', 2]
        ];
        for (const [tier, quota] of targetQuota) {
            const tierPool = freshVibe.filter(c => c.difficulty === tier && !pickedIds.has(c.id));
            const take = pickBalancedAcrossThemes(tierPool, Math.min(quota, 12 - picked.length));
            for (const c of take) {
                picked.push(c);
                pickedIds.add(c.id);
            }
        }
    } else {
        addFromBucket(c => !c.alreadyUsed && c.vibeMatch && c.dist === 0, false, false);
    }

    // Pass 2: Unused this session, adjacent difficulty tiers within chosen themes
    addFromBucket(c => !c.alreadyUsed && c.vibeMatch && c.dist <= 1, true, false);
    addFromBucket(c => !c.alreadyUsed && c.vibeMatch && c.dist <= 2, true, false);
    addFromBucket(c => !c.alreadyUsed && c.vibeMatch, true, false);

    // Pass 3: Unused this session, relax vibe filter inside chosen themes
    addFromBucket(c => !c.alreadyUsed && c.dist === 0, true, false);
    addFromBucket(c => !c.alreadyUsed, true, false);

    // Pass 4: If user selected very few themes and exhausted all unused categories in them this session,
    // gracefully recycle inside their chosen themes (drawing fresh clue subsets) so play never stalls
    if (picked.length < 12) {
        addFromBucket(c => c.dist === 0, false, true);
        addFromBucket(() => true, true, true);
    }

    // Order Round 1 vs Round 2 cleanly
    let ordered12;
    if (globalDifficulty === 'mixed') {
        const tierRank = d => Math.max(0, DIFFICULTY_TIERS.indexOf(d));
        const sorted = [...picked].sort((a, b) => (tierRank(a.difficulty) - tierRank(b.difficulty)) || (Math.random() - 0.5));
        const r1 = shuffleArray(sorted.slice(0, 6));
        const r2 = shuffleArray(sorted.slice(6, 12));
        ordered12 = [...r1, ...r2];
    } else {
        ordered12 = shuffleArray(picked);
    }

    const newClueKeys = [];
    const buildRound = (slice) => slice.map(cat => {
        const clues = drawFiveClues(cat, usedClueKeys);
        clues.forEach(cl => newClueKeys.push(cl.clueKey));
        return {
            id: cat.id,
            shortName: cat.shortName,
            fullName: cat.fullName,
            themeId: cat.themeId,
            themeName: cat.themeName,
            difficulty: cat.difficulty,
            style: cat.style,
            clues
        };
    });

    const round1 = buildRound(ordered12.slice(0, 6));
    const round2 = buildRound(ordered12.slice(6, 12));

    // Draw Final Jeopardy from a separate unused category in the loaded themes (not on the 12-slot board)
    let finalJeopardy = null;
    const fjCandidates = shuffleArray(
        allSelectedCats.filter(c => !pickedIds.has(c.id) && !c.alreadyUsed && Array.isArray(c.clues) && c.clues.length > 0)
    );
    const fjCat = fjCandidates[0] || shuffleArray(allSelectedCats.filter(c => !pickedIds.has(c.id) && c.clues?.length))[0];
    const usedIdsToMark = ordered12.map(c => c.id);

    if (fjCat) {
        const fjPick = fjCat.clues[Math.floor(Math.random() * fjCat.clues.length)];
        finalJeopardy = {
            category: fjCat.shortName.toUpperCase(),
            clueText: fjPick.q,
            answer: fjPick.a
        };
        usedIdsToMark.push(fjCat.id);
    } else {
        finalJeopardy = getRandomFinalJeopardy();
    }

    markSessionUsed(usedIdsToMark, newClueKeys);

    return {
        round1,
        round2,
        finalJeopardy,
        stats: {
            themesUsed: [...new Set(ordered12.map(c => c.themeName))],
            widenedDifficulty,
            recycledSession,
            sessionTotalPlayed: getSessionUsedCategoryIds().size
        }
    };
}
