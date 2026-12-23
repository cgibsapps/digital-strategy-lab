import { PLACES, PLACE_BY_ID, getAncestorIds } from '../data/placesData.js';
import { CURATED_LISTS } from '../data/curatedLists.js';
import { TRIP_COMBOS } from '../data/communityLists.js';

export const CONTINENT_IDS = ['cont-na', 'cont-sa', 'cont-eu', 'cont-af', 'cont-as', 'cont-oc', 'cont-an'];

export function resolveListItems(list, settings = {}) {
    if (!list) return [];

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

export function getAllCuratedDecorated(state) {
    const activeSet = new Set(state.activeListIds || []);
    return CURATED_LISTS.map(l => ({
        ...l,
        sourceType: 'curated',
        visibility: 'curated',
        isTracked: activeSet.has(l.id)
    }));
}

export function getAllTrackedLists(state, publicCommunityLists) {
    const activeSet = new Set(state.activeListIds || []);
    const adoptedSet = new Set(state.adoptedCommunityIds || []);

    const curated = CURATED_LISTS.filter(l => activeSet.has(l.id)).map(l => ({
        ...l,
        sourceType: 'curated',
        visibility: 'curated',
        isTracked: true
    }));

    const priv = (state.privateLists || []).map(l => ({
        ...l,
        theme: l.theme || l.category || 'Personal Goal',
        sourceType: 'private',
        visibility: 'private',
        isTracked: true
    }));

    const adoptedPub = (publicCommunityLists || [])
        .filter(l => adoptedSet.has(l.id) || l.isOwnedByUser)
        .map(l => ({
            ...l,
            theme: l.theme || l.category || 'Personal Goal',
            sourceType: 'community',
            visibility: 'public',
            isTracked: true
        }));

    return [...curated, ...priv, ...adoptedPub];
}

export function getAllInspectableLists(state, publicCommunityLists) {
    const map = new Map();
    getAllCuratedDecorated(state).forEach(l => map.set(l.id, l));
    (state.privateLists || []).forEach(l => map.set(l.id, { ...l, theme: l.theme || l.category || 'Personal Goal', sourceType: 'private', visibility: 'private', isTracked: true }));
    (publicCommunityLists || []).forEach(l => map.set(l.id, { ...l, theme: l.theme || l.category || 'Personal Goal', sourceType: 'community', visibility: 'public', isTracked: (state.adoptedCommunityIds || []).includes(l.id) || Boolean(l.isOwnedByUser) }));
    return map;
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
    if (state.stamps?.[itemId]) return state;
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
        return { ...r, visitedContinent, visitedCountries, totalCountries: countries.length, pct };
    });
}

export function computeNextTripRecommendations(state, trackedLists, { quickWinOnly = false, regionFilter = 'ALL' } = {}) {
    const stamps = state.stamps || {};
    const wishlist = state.wishlist || {};

    const listsContainingPlace = new Map();
    trackedLists.forEach(list => {
        const items = resolveListItems(list, state.settings);
        items.forEach(it => {
            if (!listsContainingPlace.has(it.id)) listsContainingPlace.set(it.id, []);
            listsContainingPlace.get(it.id).push(list.title);
        });
    });

    const recs = [];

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

    const comboPrimaryIds = new Set(recs.flatMap(r => r.placeIds));
    const singleTypes = new Set([
        'natural_wonder', 'new_wonder', 'ancient_wonder', 'summit', 'us_park',
        'au_state', 'ca_province', 'museum', 'ski_resort', 'stadium_mlb',
        'stadium_nfl', 'arena_nba', 'stadium_soccer', 'castle', 'theme_park'
    ]);

    PLACES.filter(p => singleTypes.has(p.type)).forEach(p => {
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
            duration: p.quickWin ? '3–4 Days' : '6–10 Days',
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
    return recs.slice(0, 14);
}

export function computePassportSnapshot(state, trackedLists) {
    const stamps = state.stamps || {};
    const countType = type => PLACES.filter(p => p.type === type && stamps[p.id]).length;
    const countTypes = types => PLACES.filter(p => types.includes(p.type) && stamps[p.id]).length;

    const countries = countType('country');
    const continents = CONTINENT_IDS.filter(cid => stamps[cid]).length;
    const usStates = countType('us_state');
    const usParks = countType('us_park');
    const caProvinces = countType('ca_province');
    const auStates = countType('au_state');
    const naturalWonders = countType('natural_wonder');
    const newWonders = countType('new_wonder');
    const ancientWonders = countType('ancient_wonder');
    const totalWonders = naturalWonders + newWonders + ancientWonders;
    const summits = countType('summit');
    const museums = countType('museum');
    const skiResorts = countType('ski_resort');
    const sportsVenues = countTypes(['stadium_mlb', 'stadium_nfl', 'arena_nba', 'arena_nhl', 'stadium_soccer', 'stadium_cfb', 'sport_venue']);
    const totalStamps = Object.keys(stamps).length;
    const wishlistTotal = Object.keys(state.wishlist || {}).length;

    let archetype = {
        title: 'Blank Passport',
        subtitle: 'Check off your first hometown state, ballpark, museum, national park, or dream trip to bring your atlas to life.'
    };
    if (countries >= 50 || continents >= 6) {
        archetype = {
            title: 'World-Class Cartographer',
            subtitle: 'Six-continent energy. Your passport has serious ink across geography, culture, nature, and iconic arenas.'
        };
    } else if (countries >= 25 || continents >= 4 || totalWonders >= 8) {
        archetype = {
            title: 'Cross-Continent Wayfarer',
            subtitle: 'Seasoned global traveler knocking down wonders, museums, regions, and multi-continent milestones.'
        };
    } else if (countries >= 10 || usStates >= 20 || usParks >= 12 || sportsVenues >= 15) {
        archetype = {
            title: 'Regional Pathfinder',
            subtitle: 'Strong travel momentum — ripe for high-leverage combo trips that sweep 4–6 list milestones at once.'
        };
    } else if (totalStamps >= 1) {
        archetype = {
            title: 'Weekend Momentum Explorer',
            subtitle: 'Off the starting block! Mix doable long-weekend parks, ballparks, and cities with one flagship trip each year.'
        };
    }

    const badges = [];
    if (totalStamps >= 1) badges.push({ icon: '🛂', label: 'First Stamp' });
    if (continents >= 3) badges.push({ icon: '🌍', label: `${continents}/7 Continents` });
    if (countries >= 10) badges.push({ icon: '🧭', label: `${countries} Countries` });
    if (usStates >= 10) badges.push({ icon: '🇺🇸', label: `${usStates}/50 US States` });
    if (usParks >= 5) badges.push({ icon: '🌲', label: `${usParks}/63 US Parks` });
    if (totalWonders >= 2) badges.push({ icon: '🏛️', label: `${totalWonders}/21 Wonders` });
    if (sportsVenues >= 3) badges.push({ icon: '🏟️', label: `${sportsVenues} Sports Venues` });
    if (museums >= 2) badges.push({ icon: '🖼️', label: `${museums}/15 Top Museums` });
    if (skiResorts >= 1) badges.push({ icon: '🎿', label: `${skiResorts}/15 Ski Resorts` });
    if (caProvinces >= 2) badges.push({ icon: '🍁', label: `${caProvinces}/13 Canada` });
    if (auStates >= 2) badges.push({ icon: '🦘', label: `${auStates}/8 Australia` });
    if (summits >= 1) badges.push({ icon: '🏔️', label: `${summits}/7 Summits` });

    const completedLists = trackedLists
        .map(l => ({ title: l.title, icon: l.icon, ...computeListProgress(l, state) }))
        .filter(p => p.total > 0 && p.done === p.total);

    return {
        countries, continents, usStates, usParks, caProvinces, auStates,
        naturalWonders, newWonders, ancientWonders, totalWonders, summits,
        museums, skiResorts, sportsVenues, totalStamps, wishlistTotal,
        archetype, badges, completedLists
    };
}

export function buildSampleExplorerState() {
    const sampleIds = [
        'nw-grand-canyon', 'new7-colosseum', 'new7-chichen-itza', 'aw-giza',
        'np-shenandoah', 'np-acadia', 'np-zion', 'np-yosemite', 'np-great-smoky-mountains',
        'mlb-fenway-park', 'mlb-nationals-park', 'mlb-oriole-park-at-camden-yards', 'mlb-wrigley-field',
        'nfl-lambeau-field', 'nfl-m-t-bank-stadium', 'nba-madison-square-garden', 'nba-capital-one-arena',
        'soc-wembley-stadium', 'mus-the-louvre', 'mus-the-british-museum',
        'mus-smithsonian-national-museum-of-natural-history', 'mus-the-metropolitan-museum-of-art-the-met',
        'ski-vail-mountain', 'ski-banff-lake-louise-ski-resort',
        'us-va', 'us-dc', 'us-ny', 'us-ca', 'us-ut', 'us-me', 'us-co', 'us-fl', 'us-tx', 'us-wa', 'us-ma', 'us-il',
        'ctry-canada', 'ctry-united-kingdom', 'ctry-france', 'ctry-spain', 'ctry-portugal',
        'ctry-japan', 'ctry-costa-rica', 'ctry-iceland', 'ctry-morocco', 'ctry-colombia', 'au-nsw'
    ];
    const now = new Date().toISOString();
    const stamps = {};
    sampleIds.forEach(id => {
        if (!PLACE_BY_ID.has(id)) return;
        stamps[id] = { year: '2024', note: '', stampedAt: now };
        getAncestorIds(id).forEach(aid => {
            if (!stamps[aid]) stamps[aid] = { year: '', note: '', stampedAt: now, rippledFrom: id };
        });
    });
    if (stamps['new7-colosseum']) stamps['new7-colosseum'].note = 'Early-morning arena floor entry + espresso around the corner.';
    if (stamps['np-zion']) stamps['np-zion'].note = 'Hiked The Narrows at sunrise before the crowds arrived.';
    if (stamps['mlb-fenway-park']) stamps['mlb-fenway-park'].note = 'Green Monster seats on a warm summer night.';
    if (stamps['aw-giza']) { stamps['aw-giza'].year = '2025'; stamps['aw-giza'].note = 'Unreal standing in front of the only surviving Ancient Wonder.'; }

    return {
        version: 1,
        stamps,
        wishlist: {
            'new7-machu-picchu': true,
            'new7-petra': true,
            'nw-great-barrier-reef': true,
            'np-arches': true,
            'ski-niseko-united-hokkaido': true,
            'soc-spotify-camp-nou': true,
            'sum-kilimanjaro': true
        },
        activeListIds: [
            'curated-continents',
            'curated-all-countries',
            'curated-south-america',
            'curated-us-states',
            'curated-natural-wonders',
            'curated-new-wonders',
            'curated-world-museums',
            'curated-us-parks',
            'curated-mlb-ballparks',
            'curated-nfl-stadiums',
            'curated-nba-arenas',
            'curated-ski-resorts',
            'curated-quick-wins'
        ],
        privateLists: [
            {
                id: 'priv-2027-shortlist',
                title: 'My 2027 Shortlist (Private)',
                theme: 'Personal Goal',
                category: 'Personal Goal',
                icon: '✈️',
                creator: 'You',
                visibility: 'private',
                createdAt: '2026-12-20',
                description: 'Personal dream trips I am pricing out for next year.',
                items: [
                    { id: 'new7-machu-picchu', placeId: 'new7-machu-picchu', label: 'Machu Picchu' },
                    { id: 'np-arches', placeId: 'np-arches', label: 'Arches National Park' },
                    { id: 'ski-niseko-united-hokkaido', placeId: 'ski-niseko-united-hokkaido', label: 'Niseko United (Hokkaido)' },
                    { id: 'custom-aurora-cabin', placeId: null, label: 'Sleep in a glass-roof Northern Lights cabin', region: 'Europe' }
                ]
            }
        ],
        adoptedCommunityIds: ['comm-dc-daytrip-starter'],
        settings: {
            autoRipple: true,
            includeDcInStates: true
        }
    };
}
