import { PLACES, PLACE_BY_ID, getAncestorIds } from '../data/placesData.js';
import { CURATED_LISTS } from '../data/curatedLists.js';
import { TRIP_COMBOS } from '../data/communityLists.js';

export const CONTINENT_IDS = ['cont-na', 'cont-sa', 'cont-eu', 'cont-af', 'cont-as', 'cont-oc', 'cont-an'];

/**
 * Normalize a curated or custom list into a unified item list:
 * [{ id, placeId, label, region, subregion, note, quickWin }]
 */
export function resolveListItems(list, settings = {}) {
    if (!list) return [];

    // Curated list (canonical itemIds)
    if (Array.isArray(list.itemIds)) {
        const ids = [...list.itemIds];
        if (list.optionalBonusId && settings.includeDcInStates !== false && !ids.includes(list.optionalBonusId)) {
            ids.push(list.optionalBonusId);
        }
        return ids.map(id => {
            const p = PLACE_BY_ID.get(id);
            return p ? {
                id: p.id,
                placeId: p.id,
                label: p.name,
                region: p.region,
                subregion: p.subregion || '',
                note: p.note || '',
                quickWin: Boolean(p.quickWin)
            } : { id, placeId: id, label: id, region: '', subregion: '', note: '', quickWin: false };
        });
    }

    // Custom (Private or Community Public) list
    return (list.items || []).map(it => {
        const p = it.placeId ? PLACE_BY_ID.get(it.placeId) : null;
        return {
            id: it.placeId || it.id,
            placeId: it.placeId || null,
            label: it.label || (p ? p.name : it.id),
            region: it.region || (p ? p.region : 'Custom'),
            subregion: p ? (p.subregion || '') : '',
            note: it.note || (p ? (p.note || '') : ''),
            quickWin: Boolean(p?.quickWin)
        };
    });
}

export function getAllTrackedLists(state, publicCommunityLists) {
    const activeSet = new Set(state.activeListIds || []);
    const adoptedSet = new Set(state.adoptedCommunityIds || []);

    const curated = CURATED_LISTS.filter(l => activeSet.has(l.id)).map(l => ({
        ...l,
        sourceType: 'curated',
        visibility: 'curated'
    }));

    const priv = (state.privateLists || []).map(l => ({
        ...l,
        sourceType: 'private',
        visibility: 'private'
    }));

    const adoptedPub = (publicCommunityLists || [])
        .filter(l => adoptedSet.has(l.id) || l.isOwnedByUser)
        .map(l => ({
            ...l,
            sourceType: 'community',
            visibility: 'public'
        }));

    return [...curated, ...priv, ...adoptedPub];
}

export function computeListProgress(list, state) {
    const items = resolveListItems(list, state.settings);
    const stamps = state.stamps || {};
    const wishlist = state.wishlist || {};

    let done = 0;
    let wishCount = 0;
    items.forEach(it => {
        if (stamps[it.id]) done += 1;
        else if (wishlist[it.id]) wishCount += 1;
    });

    const total = items.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    return { done, total, pct, wishCount, items };
}

/**
 * Cross-List Ripple Stamp Toggle:
 * - Marking an item as "Been There" automatically stamps canonical parent places
 *   (e.g., Zion National Park -> Utah -> United States -> North America) when autoRipple is ON.
 * - Unchecking an item ONLY removes that single item so you never accidentally erase
 *   other trips in the same state or country.
 */
export function togglePlaceStamp(state, itemId, allTrackedLists) {
    const stamps = { ...(state.stamps || {}) };
    const wishlist = { ...(state.wishlist || {}) };
    const isCurrentlyStamped = Boolean(stamps[itemId]);

    if (isCurrentlyStamped) {
        delete stamps[itemId];
        return {
            nextState: { ...state, stamps, wishlist },
            action: 'removed',
            unlockedIds: [],
            affectedListCount: 0,
            affectedListTitles: []
        };
    }

    const nowIso = new Date().toISOString();
    const toStamp = [itemId];
    if (state.settings?.autoRipple !== false && PLACE_BY_ID.has(itemId)) {
        const ancestors = getAncestorIds(itemId);
        ancestors.forEach(aid => {
            if (!stamps[aid]) toStamp.push(aid);
        });
    }

    const newlyUnlocked = [];
    toStamp.forEach((id, idx) => {
        if (!stamps[id]) {
            stamps[id] = {
                year: '',
                note: '',
                stampedAt: nowIso,
                rippledFrom: idx === 0 ? null : itemId
            };
            newlyUnlocked.push(id);
        }
        if (wishlist[id]) {
            delete wishlist[id];
        }
    });

    const unlockedSet = new Set(newlyUnlocked);
    const affectedTitles = [];
    (allTrackedLists || []).forEach(list => {
        const items = resolveListItems(list, state.settings);
        if (items.some(it => unlockedSet.has(it.id))) {
            affectedTitles.push(list.title);
        }
    });

    return {
        nextState: { ...state, stamps, wishlist },
        action: 'added',
        unlockedIds: newlyUnlocked,
        affectedListCount: affectedTitles.length,
        affectedListTitles: affectedTitles
    };
}

export function toggleWishlistItem(state, itemId) {
    const wishlist = { ...(state.wishlist || {}) };
    if (state.stamps?.[itemId]) {
        return state; // Already visited
    }
    if (wishlist[itemId]) delete wishlist[itemId];
    else wishlist[itemId] = true;
    return { ...state, wishlist };
}

export function updateStampMetadata(state, itemId, { year, note }) {
    const stamps = { ...(state.stamps || {}) };
    if (!stamps[itemId]) {
        stamps[itemId] = { year: '', note: '', stampedAt: new Date().toISOString() };
    }
    stamps[itemId] = {
        ...stamps[itemId],
        year: String(year || '').trim().slice(0, 10),
        note: String(note || '').trim().slice(0, 200)
    };
    return { ...state, stamps };
}

/**
 * Per-continent progress for the Interactive World Atlas SVG
 */
export function computeRegionStats(state) {
    const stamps = state.stamps || {};
    const regions = [
        { id: 'cont-na', region: 'North America', label: 'North America' },
        { id: 'cont-sa', region: 'South America', label: 'South America' },
        { id: 'cont-eu', region: 'Europe', label: 'Europe' },
        { id: 'cont-af', region: 'Africa', label: 'Africa' },
        { id: 'cont-as', region: 'Asia', label: 'Asia' },
        { id: 'cont-oc', region: 'Oceania', label: 'Oceania' },
        { id: 'cont-an', region: 'Antarctica', label: 'Antarctica' }
    ];

    return regions.map(r => {
        const countries = PLACES.filter(p => p.type === 'country' && p.region === r.region);
        const visitedCountries = countries.filter(c => Boolean(stamps[c.id])).length;
        const visitedContinent = Boolean(stamps[r.id]) || visitedCountries > 0;
        const pct = countries.length
            ? Math.round((visitedCountries / countries.length) * 100)
            : (visitedContinent ? 100 : 0);
        return {
            ...r,
            visitedContinent,
            visitedCountries,
            totalCountries: countries.length,
            pct
        };
    });
}

/**
 * "Where Next?" Highest-Leverage Next Trip Recommender
 * Evaluates both curated single-trip clusters (TRIP_COMBOS) and individual
 * high-ripple destinations against the user's currently tracked lists.
 */
export function computeNextTripRecommendations(state, trackedLists, { quickWinOnly = false, regionFilter = 'ALL' } = {}) {
    const stamps = state.stamps || {};
    const wishlist = state.wishlist || {};

    // Build reverse lookup: placeId -> list titles that include it
    const listsContainingPlace = new Map();
    trackedLists.forEach(list => {
        const items = resolveListItems(list, state.settings);
        items.forEach(it => {
            if (!listsContainingPlace.has(it.id)) listsContainingPlace.set(it.id, []);
            listsContainingPlace.get(it.id).push(list.title);
        });
    });

    const recs = [];

    // 1. Score curated multi-stop trip combos
    TRIP_COMBOS.forEach(combo => {
        if (quickWinOnly && !combo.quickWin) return;
        if (regionFilter !== 'ALL' && combo.region !== regionFilter) return;

        const expansion = new Set();
        combo.placeIds.forEach(pid => {
            if (!stamps[pid]) expansion.add(pid);
            getAncestorIds(pid).forEach(aid => {
                if (!stamps[aid]) expansion.add(aid);
            });
        });

        const trackedClears = [];
        const touchedLists = new Set();
        let wishlistHits = 0;

        expansion.forEach(pid => {
            const listNames = listsContainingPlace.get(pid);
            if (listNames && listNames.length) {
                trackedClears.push(pid);
                listNames.forEach(ln => touchedLists.add(ln));
                if (wishlist[pid]) wishlistHits += 1;
            }
        });

        if (trackedClears.length === 0) return;

        const score = trackedClears.length * 10 + touchedLists.size * 7 + wishlistHits * 5 + (combo.quickWin ? 4 : 0);
        recs.push({
            id: combo.id,
            kind: 'combo',
            title: combo.title,
            region: combo.region,
            duration: combo.duration,
            quickWin: combo.quickWin,
            pitch: combo.pitch,
            placeIds: combo.placeIds,
            clearsIds: trackedClears,
            clearsNames: trackedClears.map(id => PLACE_BY_ID.get(id)?.name || id),
            touchedLists: Array.from(touchedLists),
            wishlistHits,
            score
        });
    });

    // 2. Score single high-leverage destinations (wonders, summits, parks, landmarks)
    const comboPrimaryIds = new Set(recs.flatMap(r => r.placeIds));
    PLACES.filter(p => ['natural_wonder', 'new_wonder', 'ancient_wonder', 'summit', 'us_park', 'au_state'].includes(p.type))
        .forEach(p => {
            if (stamps[p.id]) return;
            if (quickWinOnly && !p.quickWin) return;
            if (regionFilter !== 'ALL' && p.region !== regionFilter) return;
            if (comboPrimaryIds.has(p.id)) return;

            const expansion = [p.id, ...getAncestorIds(p.id)].filter(id => !stamps[id]);
            const trackedClears = [];
            const touchedLists = new Set();
            let wishlistHits = 0;

            expansion.forEach(id => {
                const listNames = listsContainingPlace.get(id);
                if (listNames && listNames.length) {
                    trackedClears.push(id);
                    listNames.forEach(ln => touchedLists.add(ln));
                    if (wishlist[id]) wishlistHits += 1;
                }
            });

            if (touchedLists.size < 2 && trackedClears.length < 2) return;

            const score = trackedClears.length * 9 + touchedLists.size * 8 + wishlistHits * 6 + (p.quickWin ? 3 : 0);
            recs.push({
                id: `single-${p.id}`,
                kind: 'single',
                title: p.name,
                region: p.region,
                duration: p.quickWin ? '3–5 Days' : '6–10 Days',
                quickWin: Boolean(p.quickWin),
                pitch: p.note || `Visiting ${p.name} ripples across ${touchedLists.size} of your active bucket lists at once.`,
                placeIds: [p.id],
                clearsIds: trackedClears,
                clearsNames: trackedClears.map(id => PLACE_BY_ID.get(id)?.name || id),
                touchedLists: Array.from(touchedLists),
                wishlistHits,
                score
            });
        });

    recs.sort((a, b) => b.score - a.score || b.clearsIds.length - a.clearsIds.length);
    return recs.slice(0, 12);
}

/**
 * Passport Snapshot & Traveler Archetype Engine
 */
export function computePassportSnapshot(state, trackedLists) {
    const stamps = state.stamps || {};
    const countType = type => PLACES.filter(p => p.type === type && stamps[p.id]).length;

    const countries = countType('country');
    const continents = CONTINENT_IDS.filter(cid => stamps[cid]).length;
    const usStates = countType('us_state');
    const usParks = countType('us_park');
    const auStates = countType('au_state');
    const naturalWonders = countType('natural_wonder');
    const newWonders = countType('new_wonder');
    const ancientWonders = countType('ancient_wonder');
    const summits = countType('summit');
    const totalWonders = naturalWonders + newWonders + ancientWonders;
    const totalStamps = Object.keys(stamps).length;
    const wishlistTotal = Object.keys(state.wishlist || {}).length;

    let archetype = {
        title: 'Blank Passport',
        subtitle: 'Check off your first hometown state, national park, or dream trip to bring your atlas to life.'
    };
    if (countries >= 50 || continents >= 6) {
        archetype = {
            title: 'World-Class Cartographer',
            subtitle: 'Six-continent energy. Your passport has serious ink and you are hunting the rare corners of the globe.'
        };
    } else if (countries >= 25 || continents >= 4 || totalWonders >= 8) {
        archetype = {
            title: 'Cross-Continent Wayfarer',
            subtitle: 'Seasoned global traveler knocking down wonders, regions, and multi-continent milestones.'
        };
    } else if (countries >= 10 || usStates >= 20 || usParks >= 12) {
        archetype = {
            title: 'Regional Pathfinder',
            subtitle: 'Strong travel momentum — ripe for high-leverage combo trips that sweep 3–5 list milestones at once.'
        };
    } else if (totalStamps >= 1) {
        archetype = {
            title: 'Weekend Momentum Explorer',
            subtitle: 'Off the starting block! Mix doable long-weekend parks and states with one flagship international anchor each year.'
        };
    }

    // Earned badges
    const badges = [];
    if (totalStamps >= 1) badges.push({ icon: '🛂', label: 'First Stamp' });
    if (continents >= 3) badges.push({ icon: '🌍', label: `${continents}/7 Continents` });
    if (countries >= 10) badges.push({ icon: '🧭', label: `${countries} Countries` });
    if (usStates >= 10) badges.push({ icon: '🇺🇸', label: `${usStates}/50 US States` });
    if (usParks >= 5) badges.push({ icon: '🌲', label: `${usParks}/63 US Parks` });
    if (naturalWonders >= 1) badges.push({ icon: '🌋', label: `${naturalWonders}/7 Natural Wonders` });
    if (newWonders >= 1) badges.push({ icon: '🏛️', label: `${newWonders}/7 New Wonders` });
    if (ancientWonders >= 1) badges.push({ icon: '🏺', label: `${ancientWonders}/7 Ancient Sites` });
    if (summits >= 1) badges.push({ icon: '🏔️', label: `${summits}/7 Summits` });
    if (auStates >= 2) badges.push({ icon: '🦘', label: `${auStates}/8 Australia` });

    const completedLists = trackedLists
        .map(l => ({ title: l.title, icon: l.icon, ...computeListProgress(l, state) }))
        .filter(p => p.total > 0 && p.done === p.total);

    return {
        countries,
        continents,
        usStates,
        usParks,
        auStates,
        naturalWonders,
        newWonders,
        ancientWonders,
        totalWonders,
        summits,
        totalStamps,
        wishlistTotal,
        archetype,
        badges,
        completedLists
    };
}

/**
 * Curated Sample Profile ("Demo Explorer") so first-time Lab visitors can test
 * ripple stats, recommendations, and passport cards in 1 click.
 */
export function buildSampleExplorerState() {
    const sampleIds = [
        'nw-grand-canyon', 'new7-colosseum', 'new7-chichen-itza', 'aw-giza',
        'np-shenandoah', 'np-acadia', 'np-zion', 'np-yosemite', 'np-great-smoky-mountains',
        'us-va', 'us-dc', 'us-ny', 'us-ca', 'us-ut', 'us-me', 'us-co', 'us-fl', 'us-tx', 'us-wa', 'us-ma', 'us-il',
        'ctry-canada', 'ctry-united-kingdom', 'ctry-france', 'ctry-spain', 'ctry-portugal',
        'ctry-japan', 'ctry-costa-rica', 'ctry-iceland', 'ctry-morocco', 'ctry-colombia',
        'au-nsw'
    ];
    const now = new Date().toISOString();
    const stamps = {};
    sampleIds.forEach(id => {
        stamps[id] = { year: '2024', note: '', stampedAt: now };
        getAncestorIds(id).forEach(aid => {
            if (!stamps[aid]) stamps[aid] = { year: '', note: '', stampedAt: now, rippledFrom: id };
        });
    });
    stamps['new7-colosseum'].note = 'Early-morning arena floor entry + espresso around the corner.';
    stamps['np-zion'].note = 'Hiked The Narrows at sunrise before the crowds arrived.';
    stamps['aw-giza'].year = '2025';
    stamps['aw-giza'].note = 'Unreal standing in front of the only surviving Ancient Wonder.';

    return {
        version: 1,
        stamps,
        wishlist: {
            'new7-machu-picchu': true,
            'new7-petra': true,
            'nw-great-barrier-reef': true,
            'np-arches': true,
            'np-bryce-canyon': true,
            'sum-kilimanjaro': true
        },
        activeListIds: [
            'curated-natural-wonders',
            'curated-new-wonders',
            'curated-ancient-wonders',
            'curated-continents',
            'curated-us-states',
            'curated-us-parks',
            'curated-all-countries',
            'curated-south-america',
            'curated-africa'
        ],
        privateLists: [
            {
                id: 'priv-2027-shortlist',
                title: 'My 2027 Shortlist (Private)',
                category: 'Personal Goal',
                icon: '✈️',
                creator: 'You',
                visibility: 'private',
                createdAt: '2026-12-20',
                description: 'Personal dream trips I am pricing out for next year.',
                items: [
                    { id: 'new7-machu-picchu', placeId: 'new7-machu-picchu', label: 'Machu Picchu' },
                    { id: 'np-arches', placeId: 'np-arches', label: 'Arches National Park' },
                    { id: 'stop-azores', placeId: 'stop-azores', label: 'The Azores (Portugal)' },
                    { id: 'custom-aurora-cabin', placeId: null, label: 'Sleep in a glass-roof Northern Lights cabin', region: 'Europe' }
                ]
            }
        ],
        adoptedCommunityIds: ['comm-street-food-capitals'],
        settings: {
            autoRipple: true,
            includeDcInStates: true
        }
    };
}
